import { NextResponse } from 'next/server';
import EmissionEntry from '@/src/models/EmissionEntry';
import Goal from '@/src/models/Goal';
import Organization from '@/src/models/Organization';
import { requireAuthWithOrg } from '@/lib/auth';
import { handler, getParams } from '@/lib/api-utils';

export const GET = handler(async (request) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;

  const orgId = auth.organizationId;
  const { year: yearParam } = getParams(request);
  const year = parseInt(yearParam) || new Date().getFullYear();
  const startDate = `${year}-01-01`;
  const endDate = `${year}-12-31`;

  const [byScope, byCategory, trend, goals, org] = await Promise.all([
    EmissionEntry.aggregateByScope(orgId, startDate, endDate),
    EmissionEntry.categoryBreakdown(orgId, startDate, endDate),
    EmissionEntry.monthlyTrend(orgId, year),
    Goal.listByOrg(orgId),
    Organization.findById(orgId),
  ]);

  const totalCo2eKg = byScope.reduce((sum, s) => sum + parseFloat(s.total_co2e_kg || 0), 0);

  const prevByScope = await EmissionEntry.aggregateByScope(orgId, `${year - 1}-01-01`, `${year - 1}-12-31`);
  const prevTotalKg = prevByScope.reduce((sum, s) => sum + parseFloat(s.total_co2e_kg || 0), 0);
  const yoyChange = prevTotalKg > 0 ? ((totalCo2eKg - prevTotalKg) / prevTotalKg) * 100 : null;

  return NextResponse.json({
    year,
    summary: {
      totalCo2eKg,
      totalCo2eTonnes: totalCo2eKg / 1000,
      entryCount: byScope.reduce((sum, s) => sum + parseInt(s.entry_count || 0), 0),
      yearOverYearChange: yoyChange !== null ? Math.round(yoyChange * 10) / 10 : null,
    },
    byScope: byScope.map((s) => ({
      scope: s.scope,
      totalCo2eKg: parseFloat(s.total_co2e_kg),
      totalCo2eTonnes: parseFloat(s.total_co2e_kg) / 1000,
      entryCount: parseInt(s.entry_count),
    })),
    byCategory,
    monthlyTrend: trend,
    goals: goals.slice(0, 5),
    organization: { name: org.name, plan: org.plan, industry: org.industry },
  });
});
