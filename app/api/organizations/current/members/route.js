import { NextResponse } from 'next/server';
import User from '@/src/models/User';
import { requireAuthWithOrg } from '@/lib/auth';
import { handler } from '@/lib/api-utils';

export const GET = handler(async (request) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;
  const members = await User.listByOrg(auth.organizationId);
  return NextResponse.json({ members });
});
