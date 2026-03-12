import { NextResponse } from 'next/server';
import User from '@/src/models/User';
import Organization from '@/src/models/Organization';
import { requireAuth } from '@/lib/auth';
import { handler, AppError } from '@/lib/api-utils';

export const GET = handler(async (request) => {
  const auth = requireAuth(request);
  if (auth instanceof NextResponse) return auth;

  const user = await User.findById(auth.userId);
  if (!user) throw new AppError('User not found', 404);

  const org = await Organization.findById(user.organization_id);

  return NextResponse.json({ user, organization: org });
});
