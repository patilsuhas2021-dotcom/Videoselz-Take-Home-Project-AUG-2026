require('dotenv').config();
const app = require('./app');
const { getDbInstance } = require('../db/database');
const { migrate } = require('../db/migrate');

const PORT = process.env.PORT || 5000;

// Ensure database schema is initialized on startup
try {
  migrate();
  getDbInstance();
  console.log('Database initialized successfully.');
} catch (err) {
  console.error('Failed to initialize database on startup:', err.message);
  process.exit(1);
}

// Root route handler - FIX for 404 error
app.get('/', (req, res) => {
  res.json({
    message: 'Videoselz Analytics Server',
    version: '1.0.0',
    status: 'running',
    uptime: process.uptime(),
    endpoints: {
      health: '/api/health',
      events: '/api/events'
    }
  });
});

const server = app.listen(PORT, () => {
  console.log(`Videoselz Analytics Server running on port ${PORT}`);
  console.log(`- Root URL:     http://localhost:${PORT}/`);
  console.log(`- Health Check: http://localhost:${PORT}/api/health`);
  console.log(`- Events API:   http://localhost:${PORT}/api/events`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
  });
});

module.exports = server;