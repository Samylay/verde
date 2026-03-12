const express = require('express');
const Joi = require('joi');
const Report = require('../models/Report');
const EmissionEntry = require('../models/EmissionEntry');
const { authenticate, requireOrg } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

const router = express.Router();

router.use(authenticate, requireOrg);

const reportSchema = Joi.object({
  title: Joi.string().required(),
  reportType: Joi.string().valid('annual', 'quarterly', 'custom', 'csrd', 'gri').required(),
  reportingYear: Joi.number().integer(),
  periodStart: Joi.date().iso(),
  periodEnd: Joi.date().iso(),
  framework: Joi.string().valid('GRI', 'CSRD', 'CDP', 'custom').allow(''),
});

// GET /api/reports
router.get('/', async (req, res, next) => {
  try {
    const result = await Report.listByOrg(req.user.organizationId, {
      status: req.query.status,
      type: req.query.type,
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 20,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/reports
router.post('/', async (req, res, next) => {
  try {
    const { error, value } = reportSchema.validate(req.body);
    if (error) throw new AppError(error.details[0].message, 400, 'VALIDATION_ERROR');

    const report = await Report.create({
      organization_id: req.user.organizationId,
      created_by: req.user.userId,
      title: value.title,
      report_type: value.reportType,
      reporting_year: value.reportingYear,
      period_start: value.periodStart,
      period_end: value.periodEnd,
      framework: value.framework,
      status: 'draft',
    });

    res.status(201).json(report);
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/:id
router.get('/:id', async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id, req.user.organizationId);
    if (!report) throw new AppError('Report not found', 404);

    // Include emission data for the reporting period
    let emissionData = null;
    if (report.period_start && report.period_end) {
      const byScope = await EmissionEntry.aggregateByScope(
        req.user.organizationId,
        report.period_start,
        report.period_end
      );
      const byCategory = await EmissionEntry.categoryBreakdown(
        req.user.organizationId,
        report.period_start,
        report.period_end
      );
      emissionData = { byScope, byCategory };
    }

    res.json({ report, emissionData });
  } catch (err) {
    next(err);
  }
});

// PUT /api/reports/:id
router.put('/:id', async (req, res, next) => {
  try {
    const report = await Report.update(req.params.id, req.user.organizationId, req.body);
    if (!report) throw new AppError('Report not found', 404);
    res.json(report);
  } catch (err) {
    next(err);
  }
});

// POST /api/reports/:id/publish
router.post('/:id/publish', async (req, res, next) => {
  try {
    const report = await Report.publish(req.params.id, req.user.organizationId);
    if (!report) throw new AppError('Report not found', 404);
    res.json(report);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/reports/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Report.delete(req.params.id, req.user.organizationId);
    if (!deleted) throw new AppError('Report not found', 404);
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
