import { NextResponse } from 'next/server';
import Organization from '@/src/models/Organization';
import { calculateVerdeScore } from '@/src/services/verdeScore';
import { handler, AppError } from '@/lib/api-utils';

export const GET = handler(async (request, { params }) => {
  const { slug } = await params;
  const org = await Organization.findBySlug(slug);
  if (!org) throw new AppError('Organization not found', 404);

  const settings = org.settings || {};
  if (!settings.publicProfile) throw new AppError('Public profile not enabled', 404);

  const result = await calculateVerdeScore(org.id);
  if (!result) throw new AppError('Score not available', 500);

  return NextResponse.json({
    organization: { name: org.name, industry: org.industry, sizeBand: org.size_band },
    score: result.score,
    rating: result.rating,
    color: result.color,
    breakdown: {
      completeness: result.breakdown.completeness.score,
      benchmark: result.breakdown.benchmark.score,
      trajectory: result.breakdown.trajectory.score,
      goals: result.breakdown.goals.score,
      dataQuality: result.breakdown.dataQuality.score,
    },
    totalEmissionsTco2e: result.metadata.totalEmissionsTco2e,
    calculatedAt: result.metadata.calculatedAt,
  });
});
