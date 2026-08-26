const analyticsService = require('../services/analyticsService');

/**
 * Controller handling GET /api/analytics/videos
 */
async function getVideoAnalytics(req, res, next) {
  try {
    const { page, limit, offset } = req.validatedPagination;
    const result = analyticsService.getVideoAnalytics({ page, limit, offset });

    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getVideoAnalytics
};
