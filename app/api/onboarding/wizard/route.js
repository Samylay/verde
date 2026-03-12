import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import EmissionEntry from '@/src/models/EmissionEntry';
import { requireAuthWithOrg } from '@/lib/auth';
import { handler, parseBody, AppError } from '@/lib/api-utils';

const WIZARD_STEPS = [
  { id: 'electricity', scope: 2, question: 'How much electricity does your business use?', helpText: 'Check your electricity bill or ask your landlord.', inputType: 'number', inputLabel: 'Monthly electricity usage', units: [{ value: 'kWh', label: 'kWh (from bill)' }, { value: 'USD', label: '$ (monthly cost)' }], categoryMatch: 'Purchased Electricity', subcategoryMatch: 'Grid Average', required: true },
  { id: 'vehicles', scope: 1, question: 'Does your business own or lease any vehicles?', helpText: 'Include delivery vans, company cars, or any fleet vehicles.', inputType: 'conditional', yesFlow: { inputType: 'number', inputLabel: 'Monthly fuel usage', units: [{ value: 'liters', label: 'Liters' }, { value: 'gallons', label: 'Gallons' }, { value: 'USD', label: '$ (monthly fuel cost)' }] }, categoryMatch: 'Mobile Combustion', required: false },
  { id: 'natural_gas', scope: 1, question: 'Does your business use natural gas for heating?', helpText: 'Common in offices, restaurants, and manufacturing.', inputType: 'conditional', yesFlow: { inputType: 'number', inputLabel: 'Monthly natural gas usage', units: [{ value: 'therms', label: 'Therms (from bill)' }, { value: 'kWh', label: 'kWh' }, { value: 'USD', label: '$ (monthly cost)' }] }, categoryMatch: 'Stationary Combustion', subcategoryMatch: 'Natural Gas', required: false },
  { id: 'business_travel', scope: 3, question: 'How much does your team travel for business?', helpText: 'Include flights, train trips, and hotel stays.', inputType: 'select', options: [{ value: 'none', label: 'No business travel', factor: 0 }, { value: 'minimal', label: 'Rarely (1-2 trips/year)', factor: 2000 }, { value: 'moderate', label: 'Moderate (monthly trips)', factor: 5000 }, { value: 'heavy', label: 'Frequent (weekly travel)', factor: 12000 }], categoryMatch: 'Business Travel', required: true },
  { id: 'commuting', scope: 3, question: 'How do most of your employees commute?', helpText: 'Select the most common commute method.', inputType: 'select', options: [{ value: 'remote', label: 'Mostly remote', factor: 500 }, { value: 'public_transit', label: 'Public transit', factor: 1200 }, { value: 'car', label: 'Drive personal cars', factor: 2500 }, { value: 'mixed', label: 'Mix of methods', factor: 1800 }], categoryMatch: 'Employee Commuting', required: true },
  { id: 'procurement', scope: 3, question: 'What is your approximate annual spend on goods and services?', helpText: 'Rough estimate is fine.', inputType: 'number', inputLabel: 'Annual procurement spend', units: [{ value: 'USD', label: 'USD' }], categoryMatch: 'Purchased Goods & Services', required: false },
  { id: 'shipping', scope: 3, question: 'Do you ship physical products?', helpText: 'Include inbound and outbound shipping.', inputType: 'conditional', yesFlow: { inputType: 'number', inputLabel: 'Annual shipping spend', units: [{ value: 'USD', label: 'USD' }] }, categoryMatch: 'Upstream Transportation', required: false },
];

export const GET = handler(async (request) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;
  return NextResponse.json({ steps: WIZARD_STEPS });
});

export const POST = handler(async (request) => {
  const auth = requireAuthWithOrg(request);
  if (auth instanceof NextResponse) return auth;

  const { answers } = await parseBody(request);
  if (!answers || !Array.isArray(answers)) throw new AppError('Answers array required', 400);

  const categories = await db('emission_categories');
  const created = [];
  const year = new Date().getFullYear();

  for (const answer of answers) {
    if (!answer.value || answer.value === 'none' || answer.value === 0) continue;
    const step = WIZARD_STEPS.find((s) => s.id === answer.stepId);
    if (!step) continue;
    const category = categories.find((c) => c.category_name === step.categoryMatch && (!step.subcategoryMatch || c.subcategory === step.subcategoryMatch));
    if (!category) continue;

    let activityValue = parseFloat(answer.value);
    let activityUnit = answer.unit || category.default_unit;
    let emissionFactor = category.default_emission_factor;

    if (step.inputType === 'select') {
      const option = step.options?.find((o) => o.value === answer.value);
      if (option) { activityValue = option.factor; activityUnit = 'kg'; emissionFactor = 1; }
    }

    if (activityUnit === 'USD' && category.default_unit !== 'USD') {
      if (step.id === 'electricity') { activityValue = activityValue / 0.12; activityUnit = 'kWh'; }
      else if (step.id === 'vehicles') { activityValue = activityValue / 1.5; activityUnit = 'liters'; }
      else if (step.id === 'natural_gas') { activityValue = activityValue / 1.2; activityUnit = 'therms'; }
    }

    const monthlyValue = step.inputType === 'select' ? activityValue / 12 : activityValue;

    for (let month = 0; month < 12; month++) {
      const periodStart = new Date(year, month, 1);
      const periodEnd = new Date(year, month + 1, 0);
      const entry = await EmissionEntry.create({
        organization_id: auth.organizationId,
        category_id: category.id,
        created_by: auth.userId,
        period_start: periodStart.toISOString().split('T')[0],
        period_end: periodEnd.toISOString().split('T')[0],
        activity_value: monthlyValue,
        activity_unit: activityUnit,
        emission_factor: emissionFactor,
        emission_factor_source: category.emission_factor_source,
        data_quality: 'estimated',
        notes: `Auto-created from onboarding wizard (${step.question})`,
        source_type: 'manual',
        source_reference: 'onboarding-wizard',
      });
      created.push(entry);
    }
  }

  const totalCo2eKg = created.reduce((sum, e) => sum + (e.co2e_kg || 0), 0);
  return NextResponse.json({
    entriesCreated: created.length,
    totalCo2eKg,
    totalCo2eTonnes: totalCo2eKg / 1000,
    message: `Created ${created.length} emission entries from your answers.`,
  }, { status: 201 });
});
