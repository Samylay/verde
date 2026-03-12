/**
 * Verde Score — A 0-100 sustainability score for brands.
 *
 * This is the core differentiator. It abstracts tCO2e into a simple,
 * shareable number that brands can put on their website, packaging,
 * and investor decks.
 *
 * Scoring methodology (weighted composite):
 *   - Data completeness (25%): How thoroughly they track across scopes
 *   - Industry benchmark (30%): How they compare to peers
 *   - Reduction trajectory (25%): Are emissions trending down?
 *   - Goal commitment (10%): Have they set science-based targets?
 *   - Data quality (10%): Measured vs estimated data
 */

const EmissionEntry = require('../models/EmissionEntry');
const Goal = require('../models/Goal');
const Organization = require('../models/Organization');

const INDUSTRY_BENCHMARKS = {
  'retail': { median: 3.2, best: 1.2 },
  'food-beverage': { median: 8.5, best: 3.0 },
  'fashion-apparel': { median: 12.3, best: 5.0 },
  'technology': { median: 2.8, best: 0.8 },
  'manufacturing': { median: 15.7, best: 6.0 },
  'hospitality': { median: 5.1, best: 2.0 },
  'professional-services': { median: 1.9, best: 0.5 },
  'healthcare': { median: 4.6, best: 1.5 },
  'agriculture': { median: 22.4, best: 10.0 },
  'construction': { median: 11.2, best: 4.5 },
  'other': { median: 5.0, best: 1.5 },
};

const SIZE_BAND_EMPLOYEES = {
  '1-10': 5, '11-50': 30, '51-200': 100, '201-500': 300,
};

async function calculateVerdeScore(organizationId) {
  const org = await Organization.findById(organizationId);
  if (!org) return null;

  const year = new Date().getFullYear();
  const prevYear = year - 1;

  const [currentByScope, prevByScope, goals, currentEntries] = await Promise.all([
    EmissionEntry.aggregateByScope(organizationId, `${year}-01-01`, `${year}-12-31`),
    EmissionEntry.aggregateByScope(organizationId, `${prevYear}-01-01`, `${prevYear}-12-31`),
    Goal.listByOrg(organizationId),
    EmissionEntry.listByOrg(organizationId, {
      startDate: `${year}-01-01`,
      endDate: `${year}-12-31`,
      limit: 10000,
    }),
  ]);

  const currentTotal = currentByScope.reduce((s, e) => s + parseFloat(e.total_co2e_kg || 0), 0);
  const prevTotal = prevByScope.reduce((s, e) => s + parseFloat(e.total_co2e_kg || 0), 0);
  const employees = SIZE_BAND_EMPLOYEES[org.size_band] || 50;
  const perEmployee = currentTotal / 1000 / employees;

  // 1. Data Completeness Score (0-25)
  const scopesCovered = new Set(currentByScope.map((s) => s.scope)).size;
  const entryCount = currentEntries.total || 0;
  const completenessScore = Math.min(25,
    (scopesCovered / 3) * 15 + // up to 15 pts for covering all 3 scopes
    Math.min(10, entryCount / 5) // up to 10 pts for having 50+ entries
  );

  // 2. Industry Benchmark Score (0-30)
  const bench = INDUSTRY_BENCHMARKS[org.industry] || INDUSTRY_BENCHMARKS['other'];
  let benchmarkScore = 0;
  if (currentTotal > 0) {
    if (perEmployee <= bench.best) benchmarkScore = 30;
    else if (perEmployee <= bench.median) {
      benchmarkScore = 15 + (1 - (perEmployee - bench.best) / (bench.median - bench.best)) * 15;
    } else {
      benchmarkScore = Math.max(0, 15 * (1 - (perEmployee - bench.median) / bench.median));
    }
  }

  // 3. Reduction Trajectory Score (0-25)
  let trajectoryScore = 12.5; // neutral start
  if (prevTotal > 0 && currentTotal > 0) {
    const changePercent = ((currentTotal - prevTotal) / prevTotal) * 100;
    if (changePercent <= -10) trajectoryScore = 25; // >10% reduction
    else if (changePercent <= -5) trajectoryScore = 20;
    else if (changePercent <= 0) trajectoryScore = 15;
    else if (changePercent <= 5) trajectoryScore = 10;
    else trajectoryScore = 5; // emissions growing
  }

  // 4. Goal Commitment Score (0-10)
  const activeGoals = goals.filter((g) => g.status === 'active');
  const hasSBTi = activeGoals.some((g) => g.framework === 'SBTi');
  const goalScore = Math.min(10,
    (activeGoals.length > 0 ? 5 : 0) +
    (hasSBTi ? 3 : 0) +
    (activeGoals.length >= 2 ? 2 : 0)
  );

  // 5. Data Quality Score (0-10)
  const entries = currentEntries.entries || [];
  const measuredCount = entries.filter((e) => e.data_quality === 'measured').length;
  const calculatedCount = entries.filter((e) => e.data_quality === 'calculated').length;
  const qualityRatio = entries.length > 0
    ? (measuredCount * 1.0 + calculatedCount * 0.7) / entries.length
    : 0;
  const qualityScore = qualityRatio * 10;

  const totalScore = Math.round(
    completenessScore + benchmarkScore + trajectoryScore + goalScore + qualityScore
  );
  const clampedScore = Math.max(0, Math.min(100, totalScore));

  // Generate rating label
  let rating, color;
  if (clampedScore >= 80) { rating = 'Leader'; color = '#16a34a'; }
  else if (clampedScore >= 60) { rating = 'Strong'; color = '#22c55e'; }
  else if (clampedScore >= 40) { rating = 'Progressing'; color = '#eab308'; }
  else if (clampedScore >= 20) { rating = 'Starting'; color = '#f97316'; }
  else { rating = 'Getting Started'; color = '#6b7280'; }

  return {
    score: clampedScore,
    rating,
    color,
    breakdown: {
      completeness: { score: Math.round(completenessScore * 10) / 10, max: 25, detail: `${scopesCovered}/3 scopes, ${entryCount} entries` },
      benchmark: { score: Math.round(benchmarkScore * 10) / 10, max: 30, detail: `${perEmployee.toFixed(1)} tCO2e/emp vs ${bench.median} median` },
      trajectory: { score: Math.round(trajectoryScore * 10) / 10, max: 25, detail: prevTotal > 0 ? `${(((currentTotal - prevTotal) / prevTotal) * 100).toFixed(1)}% YoY` : 'No prior year data' },
      goals: { score: Math.round(goalScore * 10) / 10, max: 10, detail: `${activeGoals.length} active goals${hasSBTi ? ' (SBTi)' : ''}` },
      dataQuality: { score: Math.round(qualityScore * 10) / 10, max: 10, detail: `${((measuredCount / Math.max(entries.length, 1)) * 100).toFixed(0)}% measured` },
    },
    metadata: {
      totalEmissionsTco2e: currentTotal / 1000,
      emissionsPerEmployee: Math.round(perEmployee * 100) / 100,
      industry: org.industry,
      organizationName: org.name,
      calculatedAt: new Date().toISOString(),
    },
  };
}

/**
 * Generate embeddable badge HTML
 */
function generateBadgeEmbed(score, orgName) {
  const { rating, color } = getScoreVisuals(score);

  return {
    html: `<a href="VERDE_PUBLIC_URL" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:8px;padding:8px 16px;border-radius:8px;background:#f0fdf4;border:1px solid #dcfce7;text-decoration:none;font-family:sans-serif">
  <svg width="24" height="24" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="15" fill="${color}"/><path d="M16 6C16 6 10 12 10 18C10 21.3 12.7 24 16 24C19.3 24 22 21.3 22 18C22 12 16 6 16 6Z" fill="#fff" opacity="0.9"/></svg>
  <span style="font-size:14px;color:#166534"><strong>${score}/100</strong> Verde Score</span>
</a>`,
    markdown: `[![Verde Score: ${score}/100](VERDE_PUBLIC_URL/badge/${encodeURIComponent(orgName)})](VERDE_PUBLIC_URL)`,
    score,
    rating,
  };
}

function getScoreVisuals(score) {
  if (score >= 80) return { rating: 'Leader', color: '#16a34a' };
  if (score >= 60) return { rating: 'Strong', color: '#22c55e' };
  if (score >= 40) return { rating: 'Progressing', color: '#eab308' };
  if (score >= 20) return { rating: 'Starting', color: '#f97316' };
  return { rating: 'Getting Started', color: '#6b7280' };
}

module.exports = { calculateVerdeScore, generateBadgeEmbed, getScoreVisuals };
