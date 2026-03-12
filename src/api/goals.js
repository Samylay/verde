const express = require('express');
const Joi = require('joi');
const Goal = require('../models/Goal');
const { authenticate, requireOrg } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

const router = express.Router();

router.use(authenticate, requireOrg);

const goalSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().allow(''),
  targetType: Joi.string().valid('absolute_reduction', 'intensity_reduction', 'net_zero').required(),
  scope: Joi.number().integer().min(1).max(3).allow(null),
  baselineValue: Joi.number().positive().required(),
  baselineYear: Joi.number().integer().min(2015).max(2030).required(),
  targetValue: Joi.number().min(0).required(),
  targetYear: Joi.number().integer().min(2025).max(2060).required(),
  framework: Joi.string().valid('SBTi', 'custom', 'Paris-aligned').allow(''),
});

// GET /api/goals
router.get('/', async (req, res, next) => {
  try {
    const goals = await Goal.listByOrg(req.user.organizationId);
    res.json({ goals });
  } catch (err) {
    next(err);
  }
});

// POST /api/goals
router.post('/', async (req, res, next) => {
  try {
    const { error, value } = goalSchema.validate(req.body);
    if (error) throw new AppError(error.details[0].message, 400, 'VALIDATION_ERROR');

    const goal = await Goal.create({
      organization_id: req.user.organizationId,
      title: value.title,
      description: value.description,
      target_type: value.targetType,
      scope: value.scope,
      baseline_value: value.baselineValue,
      baseline_year: value.baselineYear,
      target_value: value.targetValue,
      target_year: value.targetYear,
      framework: value.framework,
    });

    res.status(201).json(goal);
  } catch (err) {
    next(err);
  }
});

// GET /api/goals/:id/progress
router.get('/:id/progress', async (req, res, next) => {
  try {
    const progress = await Goal.calculateProgress(req.params.id, req.user.organizationId);
    if (!progress) throw new AppError('Goal not found', 404);
    res.json(progress);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
