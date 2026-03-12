const { getScoreVisuals } = require('../../src/services/verdeScore');

describe('Verde Score', () => {
  describe('getScoreVisuals', () => {
    it('returns Leader for scores >= 80', () => {
      expect(getScoreVisuals(80).rating).toBe('Leader');
      expect(getScoreVisuals(100).rating).toBe('Leader');
    });

    it('returns Strong for scores 60-79', () => {
      expect(getScoreVisuals(60).rating).toBe('Strong');
      expect(getScoreVisuals(79).rating).toBe('Strong');
    });

    it('returns Progressing for scores 40-59', () => {
      expect(getScoreVisuals(40).rating).toBe('Progressing');
      expect(getScoreVisuals(59).rating).toBe('Progressing');
    });

    it('returns Starting for scores 20-39', () => {
      expect(getScoreVisuals(20).rating).toBe('Starting');
      expect(getScoreVisuals(39).rating).toBe('Starting');
    });

    it('returns Getting Started for scores < 20', () => {
      expect(getScoreVisuals(0).rating).toBe('Getting Started');
      expect(getScoreVisuals(19).rating).toBe('Getting Started');
    });

    it('returns appropriate colors', () => {
      expect(getScoreVisuals(85).color).toBe('#16a34a'); // green for leader
      expect(getScoreVisuals(15).color).toBe('#6b7280'); // gray for getting started
    });
  });
});
