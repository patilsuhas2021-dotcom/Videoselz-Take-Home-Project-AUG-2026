/**
 * Analytics calculation and formatting utilities
 */

/**
 * Calculates the Add-to-Cart conversion rate as a percentage: (addToCart / views) * 100
 * Handles the edge case of 0 views safely to avoid NaN and Infinity.
 * 
 * @param {number} addToCart - Total add to cart conversion count
 * @param {number} views - Total view count
 * @returns {number} Conversion rate as a floating number (e.g., 12.5 for 12.5%)
 */
export function calculateConversionRate(addToCart = 0, views = 0) {
  const numViews = Number(views) || 0;
  const numAddToCart = Number(addToCart) || 0;

  if (numViews <= 0) {
    return 0;
  }

  const rate = (numAddToCart / numViews) * 100;
  return isFinite(rate) ? rate : 0;
}

/**
 * Formats a numeric percentage with 1 decimal place (e.g., 15.0%, 0.0%)
 * 
 * @param {number} value - Percentage numeric value
 * @returns {string} Formatted string
 */
export function formatPercentage(value) {
  const num = Number(value);
  if (isNaN(num) || !isFinite(num)) {
    return '0.0%';
  }
  return `${num.toFixed(1)}%`;
}

/**
 * Formats numeric price into standard USD currency string ($XX.XX)
 * 
 * @param {number} amount - Price amount
 * @returns {string} Formatted currency string
 */
export function formatCurrency(amount) {
  const num = Number(amount);
  if (isNaN(num)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2
  }).format(num);
}

/**
 * Computes aggregate summary totals across an array of video analytics records
 * 
 * @param {Array} videos - Array of video records
 * @returns {object} { totalVideos, totalViews, totalClicks, totalAddToCart, overallConversionRate }
 */
export function calculateSummaryTotals(videos = []) {
  if (!Array.isArray(videos) || videos.length === 0) {
    return {
      totalVideos: 0,
      totalViews: 0,
      totalClicks: 0,
      totalAddToCart: 0,
      overallConversionRate: 0
    };
  }

  const totalViews = videos.reduce((sum, v) => sum + (Number(v.views) || 0), 0);
  const totalClicks = videos.reduce((sum, v) => sum + (Number(v.clicks) || 0), 0);
  const totalAddToCart = videos.reduce((sum, v) => sum + (Number(v.addToCart) || 0), 0);
  const overallConversionRate = calculateConversionRate(totalAddToCart, totalViews);

  return {
    totalVideos: videos.length,
    totalViews,
    totalClicks,
    totalAddToCart,
    overallConversionRate
  };
}
