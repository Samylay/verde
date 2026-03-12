import { NextResponse } from 'next/server';
import Joi from 'joi';
import Goal from '@/src/models/Goal';
import { requireAuthWithOrg } from '@/lib/auth';
import { handler, parseBody, AppError } from '@/lib/api-utils';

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

export const GET = handler(async (request) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;
  const goals = await Goal.listByOrg(auth.organizationId);
  return NextResponse.json({ goals });
});

export const POST = handler(async (request) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;
  const body = await parseBody(request);
  const { error, value } = goalSchema.validate(body);
  if (error) throw new AppError(error.details[0].message, 400, 'VALIDATION_ERROR');

  const goal = await Goal.create({
    organization_id: auth.organizationId,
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
  return NextResponse.json(goal, { status: 201 });
});
