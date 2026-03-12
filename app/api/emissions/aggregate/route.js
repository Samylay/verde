import { NextResponse } from 'next/server';
import EmissionEntry from '@/src/models/EmissionEntry';
import { requireAuthWithOrg } from '@/lib/auth';
import { handler, getParams, AppError } from '@/lib/api-utils';

export const GET = handler(async (request) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;

  const { startDate, endDate } = getParams(request);
  if (!startDate || !endDate) throw new AppError('startDate and endDate required', 400);

  const byScope = await EmissionEntry.aggregateByScope(auth.organizationId, startDate, endDate);
  const byCategory = await EmissionEntry.categoryBreakdown(auth.organizationId, startDate, endDate);

  return NextResponse.json({ byScope, byCategory });
});
