const { AppError } = require('./errorHandler');

const VALID_EVENT_TYPES = ['view', 'click', 'add_to_cart'];

/**
 * Middleware to validate POST /api/events request body
 */
function validateCreateEvent(req, res, next) {
  const { videoId, eventType } = req.body || {};

  // Check if body is an object
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return next(new AppError('Request body must be a valid JSON object.', 400));
  }

  // Validate videoId existence
  if (videoId === undefined || videoId === null || videoId === '') {
    return next(new AppError('The "videoId" field is required.', 400));
  }

  // Validate videoId is a valid positive integer
  const parsedVideoId = Number(videoId);
  if (!Number.isInteger(parsedVideoId) || parsedVideoId <= 0 || typeof videoId === 'boolean') {
    return next(new AppError('The "videoId" must be a positive integer.', 400));
  }

  // Validate eventType existence
  if (!eventType || typeof eventType !== 'string') {
    return next(new AppError('The "eventType" field is required and must be a string.', 400));
  }

  // Validate eventType allowed values
  const normalizedEventType = eventType.trim().toLowerCase();
  if (!VALID_EVENT_TYPES.includes(normalizedEventType)) {
    return next(
      new AppError(
        `Invalid "eventType": "${eventType}". Allowed values are: ${VALID_EVENT_TYPES.join(', ')}.`,
        400
      )
    );
  }

  // Attach sanitized fields to req
  req.validatedEvent = {
    videoId: parsedVideoId,
    eventType: normalizedEventType
  };

  next();
}

/**
 * Middleware to validate GET /api/analytics/videos query parameters
 */
function validateAnalyticsQuery(req, res, next) {
  const { page = '1', limit = '10' } = req.query;

  // Validate page
  const parsedPage = Number(page);
  if (!Number.isInteger(parsedPage) || parsedPage < 1 || isNaN(parsedPage)) {
    return next(new AppError('Query parameter "page" must be a positive integer >= 1.', 400));
  }

  // Validate limit
  const parsedLimit = Number(limit);
  if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100 || isNaN(parsedLimit)) {
    return next(
      new AppError('Query parameter "limit" must be a positive integer between 1 and 100.', 400)
    );
  }

  req.validatedPagination = {
    page: parsedPage,
    limit: parsedLimit,
    offset: (parsedPage - 1) * parsedLimit
  };

  next();
}

module.exports = {
  validateCreateEvent,
  validateAnalyticsQuery,
  VALID_EVENT_TYPES
};

