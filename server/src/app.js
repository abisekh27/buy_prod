require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { globalLimiter } = require('./middlewares/rateLimiter');

const routes = require('./routes');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// ── Middlewares ────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api', globalLimiter);

// ── Health check ───────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── API Routes ─────────────────────────────────────────────────
app.use('/api', routes);

// ── 404 handler ────────────────────────────────────────────────
app.use(notFound);

// ── Error handler ──────────────────────────────────────────────
app.use(errorHandler);

module.exports = app;
