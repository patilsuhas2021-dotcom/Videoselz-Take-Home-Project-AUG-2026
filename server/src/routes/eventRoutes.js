const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const { validateCreateEvent } = require('../middleware/validator');

/**
 * @route   POST /api/events
 * @desc    Ingest a new video engagement event
 * @access  Public
 */
router.post('/', validateCreateEvent, eventController.createEvent);

module.exports = router;
