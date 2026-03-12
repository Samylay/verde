import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { handler, getParams } from '@/lib/api-utils';

export const GET = handler(async (request) => {
  const auth = requireAuth(request);
  if (auth instanceof NextResponse) return auth;

  const { scope } = getParams(request);
  let query = db('emission_categories').orderBy('scope').orderBy('category_name');
  if (scope) query = query.where({ scope: parseInt(scope) });

  const categories = await query;
  const grouped = { 1: [], 2: [], 3: [] };
  categories.forEach((cat) => { if (grouped[cat.scope]) grouped[cat.scope].push(cat); });

  return NextResponse.json({ categories, grouped });
});
