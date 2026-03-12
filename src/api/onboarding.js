const express = require('express');
const { db } = require('../config/database');
const EmissionEntry = require('../models/EmissionEntry');
const { authenticate, requireOrg } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

const router = express.Router();

router.use(authenticate, requireOrg);

/**
 * Guided onboarding: wizard-style questions that map to emission categories.
 * Instead of asking "what's your Scope 1 Category 4 fugitive emissions?",
 * we ask "Do you have company vehicles? What's your monthly fuel spend?"
 */
const WIZARD_STEPS = [
  {
    id: 'electricity',
    scope: 2,
    question: 'How much electricity does your business use?',
    helpText: 'Check your electricity bill or ask your landlord. This is your biggest Scope 2 source.',
    inputType: 'number',
    inputLabel: 'Monthly electricity usage',
    units: [
      { value: 'kWh', label: 'kWh (from bill)' },
      { value: 'USD', label: '$ (monthly cost)', conversionNote: 'We\'ll estimate ~$0.12/kWh' },
    ],
    categoryMatch: 'Purchased Electricity',
    subcategoryMatch: 'Grid Average',
    required: true,
  },
  {
    id: 'vehicles',
    scope: 1,
    question: 'Does your business own or lease any vehicles?',
    helpText: 'Include delivery vans, company cars, or any fleet vehicles.',
    inputType: 'conditional',
    yesFlow: {
      inputType: 'number',
      inputLabel: 'Monthly fuel usage',
      units: [
        { value: 'liters', label: 'Liters' },
        { value: 'gallons', label: 'Gallons' },
        { value: 'USD', label: '$ (monthly fuel cost)' },
      ],
    },
    categoryMatch: 'Mobile Combustion',
    required: false,
  },
  {
    id: 'natural_gas',
    scope: 1,
    question: 'Does your business use natural gas for heating?',
    helpText: 'Common in offices, restaurants, and manufacturing. Check your gas bill.',
    inputType: 'conditional',
    yesFlow: {
      inputType: 'number',
      inputLabel: 'Monthly natural gas usage',
      units: [
        { value: 'therms', label: 'Therms (from bill)' },
        { value: 'kWh', label: 'kWh' },
        { value: 'USD', label: '$ (monthly cost)' },
      ],
    },
    categoryMatch: 'Stationary Combustion',
    subcategoryMatch: 'Natural Gas',
    required: false,
  },
  {
    id: 'business_travel',
    scope: 3,
    question: 'How much does your team travel for business?',
    helpText: 'Include flights, train trips, and hotel stays for work purposes.',
    inputType: 'select',
    options: [
      { value: 'none', label: 'No business travel', factor: 0 },
      { value: 'minimal', label: 'Rarely (1-2 trips/year)', factor: 2000 }, // kg CO2e/employee/year
      { value: 'moderate', label: 'Moderate (monthly trips)', factor: 5000 },
      { value: 'heavy', label: 'Frequent (weekly travel)', factor: 12000 },
    ],
    categoryMatch: 'Business Travel',
    required: true,
  },
  {
    id: 'commuting',
    scope: 3,
    question: 'How do most of your employees commute?',
    helpText: 'Select the most common commute method across your team.',
    inputType: 'select',
    options: [
      { value: 'remote', label: 'Mostly remote/work from home', factor: 500 },
      { value: 'public_transit', label: 'Public transit (bus, metro)', factor: 1200 },
      { value: 'car', label: 'Drive personal cars', factor: 2500 },
      { value: 'mixed', label: 'Mix of methods', factor: 1800 },
    ],
    categoryMatch: 'Employee Commuting',
    required: true,
  },
  {
    id: 'procurement',
    scope: 3,
    question: 'What is your approximate annual spend on goods and services?',
    helpText: 'Include everything you buy to run the business: supplies, materials, software, services. Rough estimate is fine.',
    inputType: 'number',
    inputLabel: 'Annual procurement spend',
    units: [{ value: 'USD', label: 'USD' }],
    categoryMatch: 'Purchased Goods & Services',
    required: false,
  },
  {
    id: 'shipping',
    scope: 3,
    question: 'Do you ship physical products?',
    helpText: 'For e-commerce and product businesses. Include both inbound (from suppliers) and outbound (to customers).',
    inputType: 'conditional',
    yesFlow: {
      inputType: 'number',
      inputLabel: 'Annual shipping spend',
      units: [{ value: 'USD', label: 'USD' }],
    },
    categoryMatch: 'Upstream Transportation',
    required: false,
  },
];

// GET /api/onboarding/wizard
router.get('/wizard', (req, res) => {
  res.json({ steps: WIZARD_STEPS });
});

// POST /api/onboarding/wizard — Submit wizard answers, create emission entries
router.post('/wizard', async (req, res, next) => {
  try {
    const { answers } = req.body; // Array of { stepId, value, unit }
    if (!answers || !Array.isArray(answers)) {
      throw new AppError('Answers array required', 400);
    }

    const categories = await db('emission_categories');
    const created = [];
    const year = new Date().getFullYear();

    for (const answer of answers) {
      if (!answer.value || answer.value === 'none' || answer.value === 0) continue;

      const step = WIZARD_STEPS.find((s) => s.id === answer.stepId);
      if (!step) continue;

      const category = categories.find((c) =>
        c.category_name === step.categoryMatch &&
        (!step.subcategoryMatch || c.subcategory === step.subcategoryMatch)
      );
      if (!category) continue;

      let activityValue = parseFloat(answer.value);
      let activityUnit = answer.unit || category.default_unit;
      let emissionFactor = category.default_emission_factor;

      // Handle select-type answers (estimated factors per employee)
      if (step.inputType === 'select') {
        const option = step.options?.find((o) => o.value === answer.value);
        if (option) {
          activityValue = option.factor;
          activityUnit = 'kg'; // Pre-calculated kg CO2e
          emissionFactor = 1;
        }
      }

      // Handle USD-based inputs (cost → activity conversion)
      if (activityUnit === 'USD' && category.default_unit !== 'USD') {
        // Rough conversion based on category
        if (step.id === 'electricity') {
          activityValue = activityValue / 0.12; // ~$0.12/kWh
          activityUnit = 'kWh';
        } else if (step.id === 'vehicles') {
          activityValue = activityValue / 1.5; // ~$1.50/liter
          activityUnit = 'liters';
        } else if (step.id === 'natural_gas') {
          activityValue = activityValue / 1.2; // ~$1.20/therm
          activityUnit = 'therms';
        }
      }

      // Create 12 monthly entries for the year
      const monthlyValue = step.inputType === 'select'
        ? activityValue / 12 // Annual estimates divided by 12
        : activityValue; // Monthly input already

      for (let month = 0; month < 12; month++) {
        const periodStart = new Date(year, month, 1);
        const periodEnd = new Date(year, month + 1, 0);

        const entry = await EmissionEntry.create({
          organization_id: req.user.organizationId,
          category_id: category.id,
          created_by: req.user.userId,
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

    res.status(201).json({
      entriesCreated: created.length,
      totalCo2eKg,
      totalCo2eTonnes: totalCo2eKg / 1000,
      message: `Created ${created.length} emission entries from your answers. You can refine these with actual data later.`,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
