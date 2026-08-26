import { describe, it, expect } from 'vitest';
import {
  calculateConversionRate,
  formatPercentage,
  formatCurrency,
  calculateSummaryTotals
} from '../utils/analytics';

describe('Analytics Calculations & Formatters (Frontend Logic)', () => {
  describe('calculateConversionRate', () => {
    it('Test 6: calculates conversion rate correctly: (addToCart / views) * 100', () => {
      // 10 addToCart / 100 views = 10%
      const rate1 = calculateConversionRate(10, 100);
      expect(rate1).toBe(10);

      // 7 addToCart / 42 views = 16.666...%
      const rate2 = calculateConversionRate(7, 42);
      expect(rate2).toBeCloseTo(16.666, 2);
    });

    it('Test 7: handles zero views safely without NaN, Infinity, or errors', () => {
      expect(calculateConversionRate(0, 0)).toBe(0);
      expect(calculateConversionRate(5, 0)).toBe(0);
      expect(calculateConversionRate(0, -10)).toBe(0);
      expect(calculateConversionRate(null, undefined)).toBe(0);
    });
  });

  describe('formatPercentage', () => {
    it('formats percentages to 1 decimal place with % symbol', () => {
      expect(formatPercentage(10)).toBe('10.0%');
      expect(formatPercentage(16.666)).toBe('16.7%');
      expect(formatPercentage(0)).toBe('0.0%');
      expect(formatPercentage(NaN)).toBe('0.0%');
      expect(formatPercentage(Infinity)).toBe('0.0%');
    });
  });

  describe('formatCurrency', () => {
    it('formats numeric amounts to USD currency', () => {
      expect(formatCurrency(249.99)).toBe('$249.99');
      expect(formatCurrency(0)).toBe('$0.00');
      expect(formatCurrency('invalid')).toBe('$0.00');
    });
  });

  describe('calculateSummaryTotals', () => {
    it('computes summary totals across all video records accurately', () => {
      const sampleVideos = [
        { id: 1, views: 100, clicks: 40, addToCart: 10 },
        { id: 2, views: 50, clicks: 10, addToCart: 5 },
        { id: 3, views: 0, clicks: 0, addToCart: 0 } // Zero-event video
      ];

      const totals = calculateSummaryTotals(sampleVideos);
      expect(totals.totalVideos).toBe(3);
      expect(totals.totalViews).toBe(150);
      expect(totals.totalClicks).toBe(50);
      expect(totals.totalAddToCart).toBe(15);
      // Overall rate: 15 / 150 * 100 = 10.0%
      expect(totals.overallConversionRate).toBe(10);
    });

    it('handles empty video array gracefully', () => {
      const totals = calculateSummaryTotals([]);
      expect(totals).toEqual({
        totalVideos: 0,
        totalViews: 0,
        totalClicks: 0,
        totalAddToCart: 0,
        overallConversionRate: 0
      });
    });
  });
});
