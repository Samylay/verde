import { NextResponse } from 'next/server';
import Report from '@/src/models/Report';
import EmissionEntry from '@/src/models/EmissionEntry';
import { requireAuthWithOrg } from '@/lib/auth';
import { handler, parseBody, AppError } from '@/lib/api-utils';

export const GET = handler(async (request, { params }) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;
  const { id } = await params;
  const report = await Report.findById(id, auth.organizationId);
  if (!report) throw new AppError('Report not found', 404);

  let emissionData = null;
  if (report.period_start && report.period_end) {
    const [byScope, byCategory] = await Promise.all([
      EmissionEntry.aggregateByScope(auth.organizationId, report.period_start, report.period_end),
      EmissionEntry.categoryBreakdown(auth.organizationId, report.period_start, report.period_end),
    ]);
    emissionData = { byScope, byCategory };
  }
  return NextResponse.json({ report, emissionData });
});

export const PUT = handler(async (request, { params }) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;
  const { id } = await params;
  const body = await parseBody(request);
  const report = await Report.update(id, auth.organizationId, body);
  if (!report) throw new AppError('Report not found', 404);
  return NextResponse.json(report);
});

export const DELETE = handler(async (request, { params }) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;
  const { id } = await params;
  const deleted = await Report.delete(id, auth.organizationId);
  if (!deleted) throw new AppError('Report not found', 404);
  return NextResponse.json({ deleted: true });
});
