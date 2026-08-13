/**
 * Express Application Setup for TaxTrail x402 Service
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const routes = require('./routes/verification.routes');
const { sendError } = require('./utils/response.util');

const app = express();

// Security and utility middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Register routes
app.use('/', routes);

// 404 Not Found Handler
app.use((req, res) => {
  return sendError(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[x402 Service Error]:', err);
  return sendError(res, 'Internal Server Error', err.status || 500, err.message);
});

module.exports = app;
