import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { supabaseService } from '../services/supabaseService';
import { sendSuccess, sendError } from '../utils/response';
import { Notification } from '../models/types';
import { mapNotificationFromDb } from '../utils/dbMappers';

export const getNotifications = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const filter: Record<string, any> = {};
    if (userId) filter.user_id = userId;

    let rows: any[] = [];
    try {
      rows = await supabaseService.query('notifications', filter, {
        token: req.token,
        orderBy: { column: 'created_at', ascending: false },
        limit: 50,
      });
    } catch {
      rows = [];
    }

    const notifications: Notification[] = rows.map(mapNotificationFromDb);
    const unreadCount = notifications.filter((n) => !n.read).length;

    return sendSuccess(res, {
      notifications,
      unreadCount,
    }, 'Notifications retrieved successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve notifications', 500);
  }
};

export const markNotificationRead = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    try {
      await supabaseService.update('notifications', id, { read: true }, req.token);
    } catch {
      // Continue
    }
    return sendSuccess(res, { marked: true }, 'Notification marked as read');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to mark notification as read', 500);
  }
};
