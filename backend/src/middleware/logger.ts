// Placeholder for custom middleware functions (auth, validation, error handling)
import { Request, Response, NextFunction } from 'express';

export const loggerMiddleware = (req: Request, res: Response, next: NextFunction) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
};

export const requestLogger = loggerMiddleware;
