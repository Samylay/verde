import { NextResponse } from 'next/server';
import EmissionEntry from '@/src/models/EmissionEntry';
import { requireAuthWithOrg } from '@/lib/auth';
import { handler, parseBody, AppError } from '@/lib/api-utils';

export const PUT = handler(async (request, { params }) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;
  const body = await parseBody(request);
  const entry = await EmissionEntry.update(id, auth.organizationId, {
    activity_value: body.activityValue,
    activity_unit: body.activityUnit,
    emission_factor: body.emissionFactor,
    data_quality: body.dataQuality,
    notes: body.notes,
  });
  if (!entry) throw new AppError('Entry not found', 404);
  return NextResponse.json(entry);
});

export const DELETE = handler(async (request, { params }) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;

  const { id } = await params;
  const deleted = await EmissionEntry.delete(id, auth.organizationId);
  if (!deleted) throw new AppError('Entry not found', 404);
  return NextResponse.json({ deleted: true });
});
