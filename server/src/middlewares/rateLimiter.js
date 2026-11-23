const rateLimit = require('express-rate-limit');

/**
 * Global rate limiter: 200 requests per 15 minutes per IP
 */
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP address. Please try again after 15 minutes.',
  },
});

/**
 * Stricter Auth limiter: 20 login/refresh attempts per 15 minutes per IP
 * Protects against brute-force attacks
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please wait 15 minutes before trying again.',
  },
});

/**
 * AI endpoint limiter: 15 requests per minute per IP
 * Protects LLM token usage and prevents spamming Gemini
 */
const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'AI assistant rate limit reached. Please wait a moment before sending another prompt.',
  },
});

module.exports = {
  globalLimiter,
  authLimiter,
  aiLimiter,
};
