const express = require('express');
const cors = require('cors');
const apiRoutes = require('./routes');
const { errorHandler, AppError } = require('./middleware/errorHandler');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Catch invalid JSON syntax in request bodies
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: {
        message: 'Malformed JSON payload in request body.',
        statusCode: 400
      }
    });
  }
  next(err);
});

// API Routes
app.use('/api', apiRoutes);

// Catch 404 for undefined API endpoints
app.use((req, res, next) => {
  next(new AppError(`Resource not found: ${req.method} ${req.originalUrl}`, 404));
});

// Global Error Handler Middleware
app.use(errorHandler);

module.exports = app;
