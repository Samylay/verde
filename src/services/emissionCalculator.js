/**
 * Emission calculation engine
 *
 * Handles unit conversions, factor lookups, and calculation methodologies
 * aligned with GHG Protocol Corporate Standard.
 */

// Unit conversion factors to normalize to base units
const UNIT_CONVERSIONS = {
  // Energy
  kWh: { base: 'kWh', factor: 1 },
  MWh: { base: 'kWh', factor: 1000 },
  GJ: { base: 'kWh', factor: 277.78 },
  therms: { base: 'kWh', factor: 29.3 },
  BTU: { base: 'kWh', factor: 0.000293 },

  // Volume (fuel)
  liters: { base: 'liters', factor: 1 },
  gallons: { base: 'liters', factor: 3.785 },
  'US gallons': { base: 'liters', factor: 3.785 },

  // Distance
  km: { base: 'km', factor: 1 },
  miles: { base: 'km', factor: 1.609 },
  'passenger-km': { base: 'passenger-km', factor: 1 },
  'passenger-miles': { base: 'passenger-km', factor: 1.609 },

  // Mass
  kg: { base: 'kg', factor: 1 },
  tonnes: { base: 'kg', factor: 1000 },
  'metric tons': { base: 'kg', factor: 1000 },
  lbs: { base: 'kg', factor: 0.4536 },
  'tonne-km': { base: 'tonne-km', factor: 1 },

  // Currency
  USD: { base: 'USD', factor: 1 },
  EUR: { base: 'USD', factor: 1.08 },
  GBP: { base: 'USD', factor: 1.27 },
};

/**
 * Calculate CO2e emissions from activity data
 */
function calculateEmissions(activityValue, activityUnit, emissionFactor, factorUnit) {
  // Normalize units if needed
  let normalizedValue = activityValue;
  const conversion = UNIT_CONVERSIONS[activityUnit];

  if (conversion && factorUnit && UNIT_CONVERSIONS[factorUnit]) {
    const factorConversion = UNIT_CONVERSIONS[factorUnit];
    if (conversion.base === factorConversion.base) {
      normalizedValue = activityValue * conversion.factor / factorConversion.factor;
    }
  }

  const co2eKg = normalizedValue * emissionFactor;

  return {
    co2eKg,
    co2eTonnes: co2eKg / 1000,
    activityValueNormalized: normalizedValue,
    methodology: 'activity-based',
  };
}

/**
 * Spend-based emission estimation
 * Uses EEIO (Environmentally-Extended Input-Output) factors
 */
const SPEND_FACTORS = {
  'office-supplies': 0.42, // kg CO2e per USD
  'it-equipment': 0.38,
  'professional-services': 0.18,
  'marketing': 0.22,
  'travel-hotels': 0.31,
  'food-catering': 0.68,
  'logistics': 0.55,
  'raw-materials': 0.85,
  'packaging': 0.72,
  'general': 0.40,
};

function calculateSpendBased(spendUSD, category = 'general') {
  const factor = SPEND_FACTORS[category] || SPEND_FACTORS['general'];
  const co2eKg = spendUSD * factor;

  return {
    co2eKg,
    co2eTonnes: co2eKg / 1000,
    factor,
    category,
    methodology: 'spend-based',
    note: 'Spend-based estimates have higher uncertainty than activity-based calculations',
  };
}

/**
 * Estimate Scope 3 emissions from financial data (for integrations)
 */
function estimateFromFinancials(transactions) {
  return transactions.map((txn) => {
    const category = mapTransactionCategory(txn.category);
    const result = calculateSpendBased(Math.abs(txn.amount), category);
    return {
      ...result,
      sourceTransaction: txn.id,
      vendor: txn.vendor,
      date: txn.date,
    };
  });
}

function mapTransactionCategory(rawCategory) {
  const mapping = {
    'Office Expenses': 'office-supplies',
    'Computer & Internet': 'it-equipment',
    'Legal & Professional': 'professional-services',
    'Advertising': 'marketing',
    'Travel': 'travel-hotels',
    'Meals & Entertainment': 'food-catering',
    'Shipping': 'logistics',
    'Cost of Goods Sold': 'raw-materials',
  };
  return mapping[rawCategory] || 'general';
}

module.exports = {
  calculateEmissions,
  calculateSpendBased,
  estimateFromFinancials,
  UNIT_CONVERSIONS,
  SPEND_FACTORS,
};
