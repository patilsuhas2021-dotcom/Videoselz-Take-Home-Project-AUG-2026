const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { validateAnalyticsQuery } = require('../middleware/validator');

/**
 * @route   GET /api/analytics/videos
 * @desc    Get aggregated engagement analytics for videos with pagination
 * @access  Public
 */
router.get('/videos', validateAnalyticsQuery, analyticsController.getVideoAnalytics);

module.exports = router;
