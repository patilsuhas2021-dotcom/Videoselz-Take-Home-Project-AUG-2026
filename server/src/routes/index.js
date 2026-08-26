const express = require('express');
const router = express.Router();
const eventRoutes = require('./eventRoutes');

// Mount domain routes
router.use('/events', eventRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

module.exports = router;
