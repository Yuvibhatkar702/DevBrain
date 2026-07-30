import rateLimit from 'express-rate-limit';

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 1000, // Increased for smooth testing/usage
  message: 'Too many auth requests from this IP, please try again after 15 minutes',
});

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5000, // Increased for smooth testing/usage
  message: 'Too many API requests from this IP, please try again after 15 minutes',
});
