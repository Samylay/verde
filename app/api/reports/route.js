import { NextResponse } from 'next/server';
import Joi from 'joi';
import Report from '@/src/models/Report';
import { requireAuthWithOrg } from '@/lib/auth';
import { handler, parseBody, getParams, AppError } from '@/lib/api-utils';

const reportSchema = Joi.object({
  title: Joi.string().required(),
  reportType: Joi.string().valid('annual', 'quarterly', 'custom', 'csrd', 'gri').required(),
  reportingYear: Joi.number().integer(),
  periodStart: Joi.date().iso(),
  periodEnd: Joi.date().iso(),
  framework: Joi.string().valid('GRI', 'CSRD', 'CDP', 'custom').allow(''),
});

export const GET = handler(async (request) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;
  const { status, type, page, limit } = getParams(request);
  const result = await Report.listByOrg(auth.organizationId, {
    status, type, page: parseInt(page) || 1, limit: parseInt(limit) || 20,
  });
  return NextResponse.json(result);
});

export const POST = handler(async (request) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;
  const body = await parseBody(request);
  const { error, value } = reportSchema.validate(body);
  if (error) throw new AppError(error.details[0].message, 400, 'VALIDATION_ERROR');

  const report = await Report.create({
    organization_id: auth.organizationId,
    created_by: auth.userId,
    title: value.title,
    report_type: value.reportType,
    reporting_year: value.reportingYear,
    period_start: value.periodStart,
    period_end: value.periodEnd,
    framework: value.framework,
    status: 'draft',
  });
  return NextResponse.json(report, { status: 201 });
});
