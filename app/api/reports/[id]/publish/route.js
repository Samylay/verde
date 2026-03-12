import { NextResponse } from 'next/server';
import Report from '@/src/models/Report';
import { requireAuthWithOrg } from '@/lib/auth';
import { handler, AppError } from '@/lib/api-utils';

export const POST = handler(async (request, { params }) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;
  const { id } = await params;
  const report = await Report.publish(id, auth.organizationId);
  if (!report) throw new AppError('Report not found', 404);
  return NextResponse.json(report);
});
