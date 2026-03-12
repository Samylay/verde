const express = require('express');
const { calculateVerdeScore, generateBadgeEmbed } = require('../services/verdeScore');
const Organization = require('../models/Organization');
const { authenticate, requireOrg } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

const router = express.Router();

// GET /api/score — Get Verde Score for authenticated org
router.get('/', authenticate, requireOrg, async (req, res, next) => {
  try {
    const result = await calculateVerdeScore(req.user.organizationId);
    if (!result) throw new AppError('Could not calculate score', 500);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/score/badge — Get embeddable badge code
router.get('/badge', authenticate, requireOrg, async (req, res, next) => {
  try {
    const result = await calculateVerdeScore(req.user.organizationId);
    if (!result) throw new AppError('Could not calculate score', 500);

    const badge = generateBadgeEmbed(result.score, result.metadata.organizationName);
    res.json(badge);
  } catch (err) {
    next(err);
  }
});

// GET /api/score/public/:slug — Public brand profile (no auth)
router.get('/public/:slug', async (req, res, next) => {
  try {
    const org = await Organization.findBySlug(req.params.slug);
    if (!org) throw new AppError('Organization not found', 404);

    // Check if org allows public profile
    const settings = org.settings || {};
    if (!settings.publicProfile) {
      throw new AppError('Public profile not enabled', 404);
    }

    const result = await calculateVerdeScore(org.id);
    if (!result) throw new AppError('Score not available', 500);

    // Return sanitized public data (no sensitive info)
    res.json({
      organization: {
        name: org.name,
        industry: org.industry,
        sizeBand: org.size_band,
      },
      score: result.score,
      rating: result.rating,
      color: result.color,
      breakdown: {
        completeness: result.breakdown.completeness.score,
        benchmark: result.breakdown.benchmark.score,
        trajectory: result.breakdown.trajectory.score,
        goals: result.breakdown.goals.score,
        dataQuality: result.breakdown.dataQuality.score,
      },
      totalEmissionsTco2e: result.metadata.totalEmissionsTco2e,
      calculatedAt: result.metadata.calculatedAt,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
