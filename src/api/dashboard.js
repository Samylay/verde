const express = require('express');
const EmissionEntry = require('../models/EmissionEntry');
const Goal = require('../models/Goal');
const Organization = require('../models/Organization');
const { authenticate, requireOrg } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, requireOrg);

// GET /api/dashboard
router.get('/', async (req, res, next) => {
  try {
    const orgId = req.user.organizationId;
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const startDate = `${year}-01-01`;
    const endDate = `${year}-12-31`;

    // Parallel data fetching
    const [byScope, byCategory, trend, goals, org] = await Promise.all([
      EmissionEntry.aggregateByScope(orgId, startDate, endDate),
      EmissionEntry.categoryBreakdown(orgId, startDate, endDate),
      EmissionEntry.monthlyTrend(orgId, year),
      Goal.listByOrg(orgId),
      Organization.findById(orgId),
    ]);

    const totalCo2eKg = byScope.reduce((sum, s) => sum + parseFloat(s.total_co2e_kg || 0), 0);

    // Year-over-year comparison
    const prevStartDate = `${year - 1}-01-01`;
    const prevEndDate = `${year - 1}-12-31`;
    const prevByScope = await EmissionEntry.aggregateByScope(orgId, prevStartDate, prevEndDate);
    const prevTotalKg = prevByScope.reduce((sum, s) => sum + parseFloat(s.total_co2e_kg || 0), 0);

    const yoyChange = prevTotalKg > 0
      ? ((totalCo2eKg - prevTotalKg) / prevTotalKg) * 100
      : null;

    res.json({
      year,
      summary: {
        totalCo2eKg,
        totalCo2eTonnes: totalCo2eKg / 1000,
        entryCount: byScope.reduce((sum, s) => sum + parseInt(s.entry_count || 0), 0),
        yearOverYearChange: yoyChange !== null ? Math.round(yoyChange * 10) / 10 : null,
      },
      byScope: byScope.map((s) => ({
        scope: s.scope,
        totalCo2eKg: parseFloat(s.total_co2e_kg),
        totalCo2eTonnes: parseFloat(s.total_co2e_kg) / 1000,
        entryCount: parseInt(s.entry_count),
      })),
      byCategory,
      monthlyTrend: trend,
      goals: goals.slice(0, 5),
      organization: {
        name: org.name,
        plan: org.plan,
        industry: org.industry,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
