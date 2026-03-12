import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAuthWithOrg } from '@/lib/auth';
import { handler, AppError } from '@/lib/api-utils';

export const DELETE = handler(async (request, { params }) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;
  const { id } = await params;
  const deleted = await db('integrations')
    .where({ id, organization_id: auth.organizationId })
    .delete();
  if (!deleted) throw new AppError('Integration not found', 404);
  return NextResponse.json({ deleted: true });
});
