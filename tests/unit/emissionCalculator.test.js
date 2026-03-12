const {
  calculateEmissions,
  calculateSpendBased,
  UNIT_CONVERSIONS,
  SPEND_FACTORS,
} = require('../../src/services/emissionCalculator');

describe('Emission Calculator', () => {
  describe('calculateEmissions', () => {
    it('calculates CO2e from activity data and emission factor', () => {
      // 1000 kWh * 0.417 kg CO2e/kWh = 417 kg
      const result = calculateEmissions(1000, 'kWh', 0.417);
      expect(result.co2eKg).toBeCloseTo(417, 0);
      expect(result.co2eTonnes).toBeCloseTo(0.417, 3);
    });

    it('handles liters of diesel', () => {
      // 100 liters * 2.68 kg/liter = 268 kg
      const result = calculateEmissions(100, 'liters', 2.68);
      expect(result.co2eKg).toBeCloseTo(268, 0);
    });

    it('returns methodology as activity-based', () => {
      const result = calculateEmissions(50, 'km', 0.171);
      expect(result.methodology).toBe('activity-based');
    });

    it('handles zero activity', () => {
      const result = calculateEmissions(0, 'kWh', 0.417);
      expect(result.co2eKg).toBe(0);
    });
  });

  describe('calculateSpendBased', () => {
    it('calculates emissions from spend with default category', () => {
      const result = calculateSpendBased(10000);
      expect(result.co2eKg).toBe(10000 * SPEND_FACTORS['general']);
      expect(result.methodology).toBe('spend-based');
    });

    it('uses specific category factors', () => {
      const result = calculateSpendBased(5000, 'it-equipment');
      expect(result.co2eKg).toBe(5000 * SPEND_FACTORS['it-equipment']);
      expect(result.category).toBe('it-equipment');
    });

    it('falls back to general for unknown categories', () => {
      const result = calculateSpendBased(1000, 'nonexistent');
      expect(result.factor).toBe(SPEND_FACTORS['general']);
    });

    it('includes uncertainty note', () => {
      const result = calculateSpendBased(1000);
      expect(result.note).toContain('higher uncertainty');
    });
  });

  describe('Unit Conversions', () => {
    it('has conversion for common energy units', () => {
      expect(UNIT_CONVERSIONS.kWh).toBeDefined();
      expect(UNIT_CONVERSIONS.MWh.factor).toBe(1000);
      expect(UNIT_CONVERSIONS.therms).toBeDefined();
    });

    it('has conversion for distance units', () => {
      expect(UNIT_CONVERSIONS.km.factor).toBe(1);
      expect(UNIT_CONVERSIONS.miles.factor).toBeCloseTo(1.609, 2);
    });

    it('has conversion for mass units', () => {
      expect(UNIT_CONVERSIONS.tonnes.factor).toBe(1000);
      expect(UNIT_CONVERSIONS.lbs.factor).toBeCloseTo(0.4536, 3);
    });
  });
});
