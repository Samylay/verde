import { NextResponse } from 'next/server';
import EmissionEntry from '@/src/models/EmissionEntry';
import { requireAuthWithOrg } from '@/lib/auth';
import { handler, getParams } from '@/lib/api-utils';

export const GET = handler(async (request) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;
  const { startDate, endDate, scope } = getParams(request);
  const data = await EmissionEntry.listByOrg(auth.organizationId, {
    startDate, endDate, scope: scope ? parseInt(scope) : undefined, limit: 10000,
  });

  const header = 'scope,category,subcategory,period_start,period_end,activity_value,activity_unit,emission_factor,co2e_kg,data_quality,notes';
  const rows = data.entries.map((e) =>
    [e.scope, e.category_name, e.subcategory || '', e.period_start, e.period_end, e.activity_value, e.activity_unit, e.emission_factor, e.co2e_kg, e.data_quality, `"${(e.notes || '').replace(/"/g, '""')}"`].join(',')
  );
  const csv = [header, ...rows].join('\n');

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="verde-emissions-${new Date().toISOString().split('T')[0]}.csv"`,
    },
  });
});
