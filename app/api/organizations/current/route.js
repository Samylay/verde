import { NextResponse } from 'next/server';
import Organization from '@/src/models/Organization';
import { requireAuthWithOrg } from '@/lib/auth';
import { handler, parseBody, AppError } from '@/lib/api-utils';

export const GET = handler(async (request) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;
  const org = await Organization.findById(auth.organizationId);
  if (!org) throw new AppError('Organization not found', 404);
  const usage = await Organization.getUsageStats(auth.organizationId);
  return NextResponse.json({ ...org, usage });
});

export const PUT = handler(async (request) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;
  const { name, industry, sizeBand, country, currency, settings } = await parseBody(request);
  const org = await Organization.update(auth.organizationId, {
    ...(name && { name }),
    ...(industry && { industry }),
    ...(sizeBand && { size_band: sizeBand }),
    ...(country && { country }),
    ...(currency && { currency }),
    ...(settings && { settings }),
  });
  return NextResponse.json(org);
});
