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

const server = app.listen(PORT, () => {
  console.log(`Videoselz Analytics Server running on port ${PORT}`);
  console.log(`- Health Check: http://localhost:${PORT}/api/health`);
  console.log(`- Events API:   http://localhost:${PORT}/api/events`);
});

module.exports = server;
