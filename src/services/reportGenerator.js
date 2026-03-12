/**
 * Report generation service
 *
 * Generates structured sustainability reports aligned with
 * GRI Standards, CSRD, and CDP frameworks.
 */

const EmissionEntry = require('../models/EmissionEntry');
const Goal = require('../models/Goal');
const Organization = require('../models/Organization');

/**
 * Generate a complete report data package
 */
async function generateReportData(organizationId, periodStart, periodEnd) {
  const [org, byScope, byCategory, goals] = await Promise.all([
    Organization.findById(organizationId),
    EmissionEntry.aggregateByScope(organizationId, periodStart, periodEnd),
    EmissionEntry.categoryBreakdown(organizationId, periodStart, periodEnd),
    Goal.listByOrg(organizationId),
  ]);

  const totalCo2eKg = byScope.reduce((sum, s) => sum + parseFloat(s.total_co2e_kg || 0), 0);

  // Structure by scope
  const scopes = {
    scope1: { total: 0, categories: [] },
    scope2: { total: 0, categories: [] },
    scope3: { total: 0, categories: [] },
  };

  byCategory.forEach((cat) => {
    const scopeKey = `scope${cat.scope}`;
    if (scopes[scopeKey]) {
      const amount = parseFloat(cat.total_co2e_kg || 0);
      scopes[scopeKey].total += amount;
      scopes[scopeKey].categories.push({
        name: cat.category_name,
        co2eKg: amount,
        co2eTonnes: amount / 1000,
        entryCount: parseInt(cat.entry_count),
        percentOfScope: 0, // calculated below
      });
    }
  });

  // Calculate percentages
  Object.values(scopes).forEach((scope) => {
    scope.categories.forEach((cat) => {
      cat.percentOfScope = scope.total > 0
        ? Math.round((cat.co2eKg / scope.total) * 1000) / 10
        : 0;
    });
    scope.co2eTonnes = scope.total / 1000;
  });

  return {
    organization: {
      name: org.name,
      industry: org.industry,
      sizeBand: org.size_band,
      country: org.country,
    },
    reportingPeriod: { start: periodStart, end: periodEnd },
    summary: {
      totalCo2eKg,
      totalCo2eTonnes: totalCo2eKg / 1000,
      scope1Pct: totalCo2eKg > 0 ? Math.round((scopes.scope1.total / totalCo2eKg) * 1000) / 10 : 0,
      scope2Pct: totalCo2eKg > 0 ? Math.round((scopes.scope2.total / totalCo2eKg) * 1000) / 10 : 0,
      scope3Pct: totalCo2eKg > 0 ? Math.round((scopes.scope3.total / totalCo2eKg) * 1000) / 10 : 0,
    },
    scopes,
    goals: goals.map((g) => ({
      title: g.title,
      targetType: g.target_type,
      baselineYear: g.baseline_year,
      targetYear: g.target_year,
      baselineValue: g.baseline_value,
      targetValue: g.target_value,
      framework: g.framework,
      status: g.status,
    })),
  };
}

/**
 * Generate GRI-aligned disclosure sections
 */
function generateGRISections(reportData) {
  return [
    {
      id: 'GRI-302',
      title: 'GRI 302: Energy',
      disclosures: [
        {
          ref: '302-1',
          title: 'Energy consumption within the organization',
          status: reportData.scopes.scope1.total > 0 || reportData.scopes.scope2.total > 0
            ? 'reported' : 'not_applicable',
          content: `Total energy-related emissions: ${(reportData.scopes.scope1.co2eTonnes + reportData.scopes.scope2.co2eTonnes).toFixed(1)} tCO2e`,
        },
      ],
    },
    {
      id: 'GRI-305',
      title: 'GRI 305: Emissions',
      disclosures: [
        {
          ref: '305-1',
          title: 'Direct (Scope 1) GHG emissions',
          status: reportData.scopes.scope1.total > 0 ? 'reported' : 'not_reported',
          content: `Scope 1 emissions: ${reportData.scopes.scope1.co2eTonnes.toFixed(1)} tCO2e`,
        },
        {
          ref: '305-2',
          title: 'Energy indirect (Scope 2) GHG emissions',
          status: reportData.scopes.scope2.total > 0 ? 'reported' : 'not_reported',
          content: `Scope 2 emissions: ${reportData.scopes.scope2.co2eTonnes.toFixed(1)} tCO2e`,
        },
        {
          ref: '305-3',
          title: 'Other indirect (Scope 3) GHG emissions',
          status: reportData.scopes.scope3.total > 0 ? 'reported' : 'not_reported',
          content: `Scope 3 emissions: ${reportData.scopes.scope3.co2eTonnes.toFixed(1)} tCO2e`,
        },
        {
          ref: '305-5',
          title: 'Reduction of GHG emissions',
          status: reportData.goals.length > 0 ? 'reported' : 'not_reported',
          content: reportData.goals.map((g) => `${g.title}: ${g.targetType} target for ${g.targetYear}`).join('; '),
        },
      ],
    },
  ];
}

module.exports = { generateReportData, generateGRISections };
