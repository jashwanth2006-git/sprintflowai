import { Request, Response } from 'express';

export const getHealthStatus = (req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    uptime: process.uptime(),
    service: 'SprintFlow AI Backend',
    timestamp: new Date().toISOString(),
  });
};
