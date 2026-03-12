import { NextResponse } from 'next/server';
import Goal from '@/src/models/Goal';
import { requireAuthWithOrg } from '@/lib/auth';
import { handler, AppError } from '@/lib/api-utils';

export const GET = handler(async (request, { params }) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;
  const { id } = await params;
  const progress = await Goal.calculateProgress(id, auth.organizationId);
  if (!progress) throw new AppError('Goal not found', 404);
  return NextResponse.json(progress);
});
