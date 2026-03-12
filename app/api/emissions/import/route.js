import { NextResponse } from 'next/server';
import { parse } from 'csv-parse/sync';
import EmissionEntry from '@/src/models/EmissionEntry';
import { requireAuthWithOrg } from '@/lib/auth';
import { handler, AppError } from '@/lib/api-utils';

export const POST = handler(async (request) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;

  const formData = await request.formData();
  const file = formData.get('file');
  if (!file) throw new AppError('CSV file required', 400);

  const text = await file.text();
  const records = parse(text, { columns: true, skip_empty_lines: true, trim: true });

  if (records.length === 0) throw new AppError('CSV file is empty', 400);
  if (records.length > 1000) throw new AppError('Maximum 1000 rows per import', 400);

  const entries = records.map((row, i) => {
    const activityValue = parseFloat(row.activity_value);
    const emissionFactor = parseFloat(row.emission_factor);
    if (isNaN(activityValue) || isNaN(emissionFactor)) {
      throw new AppError(`Invalid numeric value in row ${i + 1}`, 400);
    }
    return {
      organization_id: auth.organizationId,
      category_id: row.category_id,
      created_by: auth.userId,
      period_start: row.period_start,
      period_end: row.period_end,
      activity_value: activityValue,
      activity_unit: row.activity_unit,
      emission_factor: emissionFactor,
      emission_factor_source: row.emission_factor_source || '',
      data_quality: row.data_quality || 'estimated',
      notes: row.notes || '',
      source_type: 'csv_import',
      source_reference: file.name,
    };
  });

  const created = await EmissionEntry.bulkCreate(entries);
  return NextResponse.json({ imported: created.length, totalCo2eKg: created.reduce((sum, e) => sum + e.co2e_kg, 0) }, { status: 201 });
});
