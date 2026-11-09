import { Request, Response, NextFunction } from 'express';
import { config } from '../config/env';

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

const rateLimitStore = new Map<string, RateLimitRecord>();

// Cleanup stale entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, record] of rateLimitStore.entries()) {
    if (record.resetTime < now) {
      rateLimitStore.delete(key);
    }
  }
}, 5 * 60 * 1000);

export const rateLimiter = (req: Request, res: Response, next: NextFunction) => {
  // Exempt health checks from rate limiting
  if (req.path === '/health' || req.path === '/api/health') {
    return next();
  }

  const clientIdentifier = (req.headers['x-forwarded-for'] as string) || req.ip || 'unknown';
  const now = Date.now();

  const record = rateLimitStore.get(clientIdentifier);

  if (!record || record.resetTime < now) {
    rateLimitStore.set(clientIdentifier, {
      count: 1,
      resetTime: now + config.rateLimitWindowMs,
    });
    return next();
  }

  record.count += 1;

  if (record.count > config.rateLimitMax) {
    const retryAfter = Math.ceil((record.resetTime - now) / 1000);
    res.setHeader('Retry-After', retryAfter);
    return res.status(429).json({
      success: false,
      error: 'Rate limit exceeded. Please try again later.',
      retryAfterSeconds: retryAfter,
    });
  }

  next();
};

