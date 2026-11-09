import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { sendSuccess, sendError } from '../utils/response';
import { supabaseService } from '../services/supabaseService';

export const getMe = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      return sendError(res, 'Unauthenticated', 401);
    }

    sendSuccess(res, {
      user: req.user,
      session: {
        authenticated: true,
        source: 'supabase_auth',
        workspaceId: req.user.workspaceId,
      },
    });
  } catch (err: any) {
    sendError(res, err.message, 500);
  }
};

export const verifySession = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendSuccess(res, { valid: false, message: 'Missing Bearer token' });
    }

    const token = authHeader.substring(7);
    const verified = await supabaseService.verifyUser(token);

    if (verified) {
      sendSuccess(res, { valid: true, user: verified });
    } else {
      sendSuccess(res, { valid: false, message: 'Token invalid or expired' });
    }
  } catch (err: any) {
    sendError(res, err.message, 500);
  }
};

