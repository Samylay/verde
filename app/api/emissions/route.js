import { NextResponse } from 'next/server';
import Joi from 'joi';
import EmissionEntry from '@/src/models/EmissionEntry';
import { requireAuthWithOrg } from '@/lib/auth';
import { handler, parseBody, getParams, AppError } from '@/lib/api-utils';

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

export const GET = handler(async (request) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;

  const { scope, startDate, endDate, category, page, limit } = getParams(request);
  const result = await EmissionEntry.listByOrg(auth.organizationId, {
    scope: scope ? parseInt(scope) : undefined,
    startDate,
    endDate,
    category,
    page: page ? parseInt(page) : 1,
    limit: limit ? parseInt(limit) : 50,
  });
  return NextResponse.json(result);
});

export const POST = handler(async (request) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;

  const body = await parseBody(request);
  const { error, value } = entrySchema.validate(body);
  if (error) throw new AppError(error.details[0].message, 400, 'VALIDATION_ERROR');

  const entry = await EmissionEntry.create({
    organization_id: auth.organizationId,
    category_id: value.categoryId,
    created_by: auth.userId,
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

  return NextResponse.json(entry, { status: 201 });
});
