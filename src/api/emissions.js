const express = require('express');
const Joi = require('joi');
const { parse } = require('csv-parse/sync');
const multer = require('multer');
const EmissionEntry = require('../models/EmissionEntry');
const { authenticate, requireOrg } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

const router = express.Router();
const upload = multer({ limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB

router.use(authenticate, requireOrg);

const entrySchema = Joi.object({
  categoryId: Joi.string().uuid().required(),
  periodStart: Joi.date().iso().required(),
  periodEnd: Joi.date().iso().required(),
  activityValue: Joi.number().positive().required(),
  activityUnit: Joi.string().required(),
  emissionFactor: Joi.number().positive().required(),
  emissionFactorSource: Joi.string().allow(''),
  dataQuality: Joi.string().valid('measured', 'calculated', 'estimated'),
  notes: Joi.string().allow(''),
});

// GET /api/emissions
router.get('/', async (req, res, next) => {
  try {
    const { scope, startDate, endDate, category, page, limit } = req.query;
    const result = await EmissionEntry.listByOrg(req.user.organizationId, {
      scope: scope ? parseInt(scope) : undefined,
      startDate,
      endDate,
      category,
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 50,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/emissions
router.post('/', async (req, res, next) => {
  try {
    const { error, value } = entrySchema.validate(req.body);
    if (error) throw new AppError(error.details[0].message, 400, 'VALIDATION_ERROR');

    const entry = await EmissionEntry.create({
      organization_id: req.user.organizationId,
      category_id: value.categoryId,
      created_by: req.user.userId,
      period_start: value.periodStart,
      period_end: value.periodEnd,
      activity_value: value.activityValue,
      activity_unit: value.activityUnit,
      emission_factor: value.emissionFactor,
      emission_factor_source: value.emissionFactorSource,
      data_quality: value.dataQuality || 'estimated',
      notes: value.notes,
      source_type: 'manual',
    });

    res.status(201).json(entry);
  } catch (err) {
    next(err);
  }
});

// POST /api/emissions/import
router.post('/import', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) throw new AppError('CSV file required', 400);

    const records = parse(req.file.buffer.toString(), {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    if (records.length === 0) throw new AppError('CSV file is empty', 400);
    if (records.length > 1000) throw new AppError('Maximum 1000 rows per import', 400);

    const entries = records.map((row, i) => {
      const activityValue = parseFloat(row.activity_value);
      const emissionFactor = parseFloat(row.emission_factor);

      if (isNaN(activityValue) || isNaN(emissionFactor)) {
        throw new AppError(`Invalid numeric value in row ${i + 1}`, 400);
      }

      return {
        organization_id: req.user.organizationId,
        category_id: row.category_id,
        created_by: req.user.userId,
        period_start: row.period_start,
        period_end: row.period_end,
        activity_value: activityValue,
        activity_unit: row.activity_unit,
        emission_factor: emissionFactor,
        emission_factor_source: row.emission_factor_source || '',
        data_quality: row.data_quality || 'estimated',
        notes: row.notes || '',
        source_type: 'csv_import',
        source_reference: req.file.originalname,
      };
    });

    const created = await EmissionEntry.bulkCreate(entries);

    res.status(201).json({
      imported: created.length,
      totalCo2eKg: created.reduce((sum, e) => sum + e.co2e_kg, 0),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/emissions/aggregate
router.get('/aggregate', async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate) throw new AppError('startDate and endDate required', 400);

    const byScope = await EmissionEntry.aggregateByScope(req.user.organizationId, startDate, endDate);
    const byCategory = await EmissionEntry.categoryBreakdown(req.user.organizationId, startDate, endDate);

    res.json({ byScope, byCategory });
  } catch (err) {
    next(err);
  }
});

// GET /api/emissions/trend
router.get('/trend', async (req, res, next) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const trend = await EmissionEntry.monthlyTrend(req.user.organizationId, year);
    res.json({ year, trend });
  } catch (err) {
    next(err);
  }
});

// PUT /api/emissions/:id
router.put('/:id', async (req, res, next) => {
  try {
    const entry = await EmissionEntry.update(req.params.id, req.user.organizationId, {
      activity_value: req.body.activityValue,
      activity_unit: req.body.activityUnit,
      emission_factor: req.body.emissionFactor,
      data_quality: req.body.dataQuality,
      notes: req.body.notes,
    });
    if (!entry) throw new AppError('Entry not found', 404);
    res.json(entry);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/emissions/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await EmissionEntry.delete(req.params.id, req.user.organizationId);
    if (!deleted) throw new AppError('Entry not found', 404);
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
