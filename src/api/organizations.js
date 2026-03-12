const express = require('express');
const Organization = require('../models/Organization');
const User = require('../models/User');
const { authenticate, requireOrg, authorize } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

const router = express.Router();

router.use(authenticate, requireOrg);

// GET /api/organizations/current
router.get('/current', async (req, res, next) => {
  try {
    const org = await Organization.findById(req.user.organizationId);
    if (!org) throw new AppError('Organization not found', 404);
    const usage = await Organization.getUsageStats(req.user.organizationId);
    res.json({ ...org, usage });
  } catch (err) {
    next(err);
  }
});

// PUT /api/organizations/current
router.put('/current', authorize('owner', 'admin'), async (req, res, next) => {
  try {
    const { name, industry, sizeBand, country, currency, settings } = req.body;
    const org = await Organization.update(req.user.organizationId, {
      ...(name && { name }),
      ...(industry && { industry }),
      ...(sizeBand && { size_band: sizeBand }),
      ...(country && { country }),
      ...(currency && { currency }),
      ...(settings && { settings }),
    });
    res.json(org);
  } catch (err) {
    next(err);
  }
});

// GET /api/organizations/current/members
router.get('/current/members', async (req, res, next) => {
  try {
    const members = await User.listByOrg(req.user.organizationId);
    res.json({ members });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
