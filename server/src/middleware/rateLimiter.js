import rateLimit from 'express-rate-limit';

export const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute window
  max: 15,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      error: {
        code: 'AI_RATE_LIMITED',
        message: 'Too many AI requests. Please wait a minute before asking again.',
      },
    });
  },
});
