import { NextResponse } from 'next/server';
import EmissionEntry from '@/src/models/EmissionEntry';
import { requireAuthWithOrg } from '@/lib/auth';
import { handler, getParams } from '@/lib/api-utils';

export const GET = handler(async (request) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;

  const { year: yearParam } = getParams(request);
  const year = parseInt(yearParam) || new Date().getFullYear();
  const trend = await EmissionEntry.monthlyTrend(auth.organizationId, year);
  return NextResponse.json({ year, trend });
});
