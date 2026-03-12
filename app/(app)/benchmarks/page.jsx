'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api-client';
import { BarChart3 } from 'lucide-react';

export default function Benchmarks() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/benchmarks').then(setData).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-verde-600" /></div>;
  if (!data) return <div className="text-center py-20 text-gray-500">Failed to load benchmarks</div>;

  const ratingColor = { Excellent: 'badge-green', Good: 'badge-green', Average: 'badge-yellow', 'Needs Improvement': 'badge-red' };

  return (
    <div>
      <div className="mb-8"><h1 className="text-2xl font-bold">Industry Benchmarks</h1><p className="text-gray-600 text-sm">See how your emissions compare to industry peers</p></div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="card p-6">
          <h3 className="font-semibold mb-4">Your Emissions</h3>
          <div className="space-y-4">
            <div><span className="text-sm text-gray-500">Total Emissions</span><p className="text-2xl font-bold">{data.yourEmissions.totalTco2e.toFixed(1)} <span className="text-sm font-normal text-gray-500">tCO2e</span></p></div>
            <div><span className="text-sm text-gray-500">Per Employee</span><p className="text-2xl font-bold">{data.yourEmissions.perEmployee} <span className="text-sm font-normal text-gray-500">tCO2e/employee</span></p></div>
            <div><span className="text-sm text-gray-500">Estimated Team Size</span><p className="text-lg font-medium">{data.estimatedEmployees} employees ({data.sizeBand})</p></div>
          </div>
        </div>
        <div className="card p-6">
          <h3 className="font-semibold mb-4">Industry: {data.industry}</h3>
          <div className="mb-4"><span className={ratingColor[data.benchmark.rating] || 'badge-gray'}>{data.benchmark.rating}</span></div>
          <div className="space-y-3">
            <div className="flex justify-between text-sm"><span className="text-gray-500">25th Percentile (Best)</span><span className="font-medium">{data.benchmark.p25} tCO2e/emp</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">Median</span><span className="font-medium">{data.benchmark.median} tCO2e/emp</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">75th Percentile</span><span className="font-medium">{data.benchmark.p75} tCO2e/emp</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">Your Position</span><span className="font-medium">{data.yourEmissions.perEmployee} tCO2e/emp</span></div>
          </div>
          <div className="mt-4 relative h-4 bg-gray-100 rounded-full overflow-hidden">
            <div className="absolute inset-y-0 left-0 bg-verde-200" style={{ width: `${(data.benchmark.p25 / data.benchmark.p75) * 100}%` }} />
            <div className="absolute inset-y-0 left-0 bg-verde-400" style={{ width: `${(data.benchmark.median / data.benchmark.p75) * 100}%`, opacity: 0.5 }} />
            <div className="absolute top-0 bottom-0 w-1 bg-verde-700 rounded" style={{ left: `${Math.min((data.yourEmissions.perEmployee / data.benchmark.p75) * 100, 100)}%` }} />
          </div>
          <p className="text-xs text-gray-500 mt-2">Source: {data.benchmark.source}</p>
        </div>
      </div>
    </div>
  );
}
