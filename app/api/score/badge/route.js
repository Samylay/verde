import { NextResponse } from 'next/server';
import { calculateVerdeScore, generateBadgeEmbed } from '@/src/services/verdeScore';
import { requireAuthWithOrg } from '@/lib/auth';
import { handler, AppError } from '@/lib/api-utils';

export const GET = handler(async (request) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;
  const result = await calculateVerdeScore(auth.organizationId);
  if (!result) throw new AppError('Could not calculate score', 500);
  const badge = generateBadgeEmbed(result.score, result.metadata.organizationName);
  return NextResponse.json(badge);
});
