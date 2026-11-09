import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './authMiddleware';
import { RoleType } from '../models/types';
import { sendError } from '../utils/response';

export const requireRole = (allowedRoles: RoleType[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return sendError(res, 'Authentication required to perform this action', 401);
    }

    if (!allowedRoles.includes(req.user.role)) {
      return sendError(
        res,
        `Forbidden: Role '${req.user.role}' is not authorized to perform this operation. Required: [${allowedRoles.join(', ')}]`,
        403
      );
    }

    next();
  };
};

