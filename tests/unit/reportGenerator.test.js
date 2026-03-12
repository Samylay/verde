const { generateGRISections } = require('../../src/services/reportGenerator');

describe('Report Generator', () => {
  describe('generateGRISections', () => {
    it('generates GRI 305 disclosures for all scopes', () => {
      const reportData = {
        scopes: {
          scope1: { total: 5000, co2eTonnes: 5, categories: [] },
          scope2: { total: 10000, co2eTonnes: 10, categories: [] },
          scope3: { total: 20000, co2eTonnes: 20, categories: [] },
        },
        goals: [{ title: 'Net Zero by 2050', targetType: 'net_zero', targetYear: 2050 }],
      };

      const sections = generateGRISections(reportData);

      // Should have GRI-302 and GRI-305
      expect(sections).toHaveLength(2);
      expect(sections[0].id).toBe('GRI-302');
      expect(sections[1].id).toBe('GRI-305');

      // GRI-305 should have disclosures for 305-1, 305-2, 305-3, 305-5
      const gri305 = sections[1];
      expect(gri305.disclosures).toHaveLength(4);
      expect(gri305.disclosures[0].ref).toBe('305-1');
      expect(gri305.disclosures[0].status).toBe('reported');
    });

    it('marks scopes as not_reported when no data', () => {
      const reportData = {
        scopes: {
          scope1: { total: 0, co2eTonnes: 0, categories: [] },
          scope2: { total: 0, co2eTonnes: 0, categories: [] },
          scope3: { total: 0, co2eTonnes: 0, categories: [] },
        },
        goals: [],
      };

      const sections = generateGRISections(reportData);
      const gri305 = sections[1];

      expect(gri305.disclosures[0].status).toBe('not_reported');
      expect(gri305.disclosures[3].status).toBe('not_reported'); // 305-5 (no goals)
    });
  });
});
