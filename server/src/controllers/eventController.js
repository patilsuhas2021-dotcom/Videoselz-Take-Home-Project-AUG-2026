const eventService = require('../services/eventService');

/**
 * Controller handling POST /api/events
 */
async function createEvent(req, res, next) {
  try {
    const { videoId, eventType } = req.validatedEvent || req.body;
    const newEvent = eventService.createEvent({ videoId, eventType });

    return res.status(201).json({
      message: 'Engagement event recorded successfully',
      data: newEvent
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createEvent
};
