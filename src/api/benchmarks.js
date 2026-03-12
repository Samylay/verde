const express = require('express');
const EmissionEntry = require('../models/EmissionEntry');
const Organization = require('../models/Organization');
const { authenticate, requireOrg } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

const router = express.Router();

router.use(authenticate, requireOrg);

/**
 * Industry benchmark data (would be sourced from real datasets in production)
 * Values in tCO2e per employee per year
 */
const INDUSTRY_BENCHMARKS = {
  'retail': { median: 3.2, p25: 2.1, p75: 5.8, source: 'CDP 2024' },
  'food-beverage': { median: 8.5, p25: 5.2, p75: 14.1, source: 'CDP 2024' },
  'fashion-apparel': { median: 12.3, p25: 7.8, p75: 19.6, source: 'CDP 2024' },
  'technology': { median: 2.8, p25: 1.5, p75: 4.9, source: 'CDP 2024' },
  'manufacturing': { median: 15.7, p25: 9.4, p75: 24.2, source: 'EPA 2024' },
  'hospitality': { median: 5.1, p25: 3.2, p75: 8.7, source: 'CDP 2024' },
  'professional-services': { median: 1.9, p25: 1.0, p75: 3.4, source: 'CDP 2024' },
  'healthcare': { median: 4.6, p25: 2.8, p75: 7.3, source: 'NHS Carbon' },
  'agriculture': { median: 22.4, p25: 14.1, p75: 35.8, source: 'FAO 2024' },
  'construction': { median: 11.2, p25: 6.9, p75: 18.5, source: 'RICS 2024' },
  'other': { median: 5.0, p25: 2.5, p75: 9.0, source: 'EPA Average' },
};

const SIZE_BAND_EMPLOYEES = {
  '1-10': 5,
  '11-50': 30,
  '51-200': 100,
  '201-500': 300,
};

// GET /api/benchmarks
router.get('/', async (req, res, next) => {
  try {
    const org = await Organization.findById(req.user.organizationId);
    if (!org) throw new AppError('Organization not found', 404);

    const benchmark = INDUSTRY_BENCHMARKS[org.industry] || INDUSTRY_BENCHMARKS['other'];
    const estEmployees = SIZE_BAND_EMPLOYEES[org.size_band] || 50;

    // Get current year emissions
    const year = new Date().getFullYear();
    const emissions = await EmissionEntry.aggregateByScope(
      req.user.organizationId,
      `${year}-01-01`,
      `${year}-12-31`
    );

    const totalKg = emissions.reduce((sum, s) => sum + parseFloat(s.total_co2e_kg || 0), 0);
    const totalTonnesPerEmployee = totalKg / 1000 / estEmployees;

    let percentile = 'above_p75';
    if (totalTonnesPerEmployee <= benchmark.p25) percentile = 'below_p25';
    else if (totalTonnesPerEmployee <= benchmark.median) percentile = 'p25_to_median';
    else if (totalTonnesPerEmployee <= benchmark.p75) percentile = 'median_to_p75';

    res.json({
      industry: org.industry,
      sizeBand: org.size_band,
      estimatedEmployees: estEmployees,
      yourEmissions: {
        totalTco2e: totalKg / 1000,
        perEmployee: Math.round(totalTonnesPerEmployee * 100) / 100,
      },
      benchmark: {
        ...benchmark,
        percentile,
        rating: percentile === 'below_p25' ? 'Excellent' :
                percentile === 'p25_to_median' ? 'Good' :
                percentile === 'median_to_p75' ? 'Average' : 'Needs Improvement',
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
