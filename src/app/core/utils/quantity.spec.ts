import { MAX_QUANTITY } from '../constants/app.constants';
import { applyQuantityDelta, clampQuantity } from './quantity';

describe('quantity utils', () => {
  describe('applyQuantityDelta', () => {
    it('increases the quantity by one', () => {
      expect(applyQuantityDelta(3, 1)).toBe(4);
    });

    it('decreases the quantity by one', () => {
      expect(applyQuantityDelta(3, -1)).toBe(2);
    });

    it('never goes below zero', () => {
      expect(applyQuantityDelta(0, -1)).toBe(0);
    });

    it('never exceeds the maximum', () => {
      expect(applyQuantityDelta(MAX_QUANTITY, 1)).toBe(MAX_QUANTITY);
    });
  });

  describe('clampQuantity', () => {
    it('raises negative values to zero', () => {
      expect(clampQuantity(-5)).toBe(0);
    });

    it('drops fractions', () => {
      expect(clampQuantity(2.9)).toBe(2);
    });

    it('treats NaN as zero', () => {
      expect(clampQuantity(Number.NaN)).toBe(0);
    });
  });
});
