import rateLimit from 'express-rate-limit';

const make = (windowMs, limit, msg) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => res.status(429).json({ error: msg, message: msg }),
  });

const MIN = 60 * 1000;
export const apiLimiter = make(15 * MIN, 300, 'Too many requests. Please slow down.');
export const otpSendLimiter = make(10 * MIN, 5, 'Too many code requests. Try again in a few minutes.');
export const otpVerifyLimiter = make(10 * MIN, 10, 'Too many attempts. Try again in a few minutes.');
export const loginLimiter = make(15 * MIN, 10, 'Too many login attempts. Try again later.');
