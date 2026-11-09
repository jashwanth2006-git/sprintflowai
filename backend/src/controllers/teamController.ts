import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { supabaseService } from '../services/supabaseService';
import { sendSuccess, sendError } from '../utils/response';
import { WorkspaceMember } from '../models/types';
import { toSnake } from '../utils/dbMappers';

export const getTeam = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const workspaceId = (req.query.workspaceId as string) || req.user?.workspaceId || '11111111-1111-1111-1111-111111111111';
    const rows = await supabaseService.query('workspace_members', { workspace_id: workspaceId }, {
      token: req.token,
      orderBy: { column: 'joined_at', ascending: true },
    });

    const members: WorkspaceMember[] = rows.map((r: any) => ({
      id: r.id,
      name: r.name || 'Team Member',
      email: r.email || `${r.role || 'dev'}@sprintflow.ai`,
      avatar: r.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      role: r.role || 'developer',
      title: r.title || 'Engineer',
      permissions: Array.isArray(r.permissions) ? r.permissions : ['read:all'],
      assignedPoints: r.assigned_points || 0,
      capacityPct: r.capacity_pct || 100,
      availability: r.availability || 'online',
      joinedAt: r.joined_at || new Date().toISOString(),
    }));

    // Compute team workload metrics
    const totalPoints = members.reduce((sum, m) => sum + (m.assignedPoints || 0), 0);
    const avgCapacity = members.length > 0
      ? Math.round(members.reduce((sum, m) => sum + (m.capacityPct || 0), 0) / members.length)
      : 100;
    const onlineCount = members.filter((m) => m.availability === 'online').length;

    const summary = {
      totalMembers: members.length,
      totalAssignedPoints: totalPoints,
      averageCapacity: avgCapacity,
      onlineCount,
      members,
    };

    return sendSuccess(res, summary, 'Team members and workload retrieved successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve team members', 500);
  }
};

export const inviteMember = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const workspaceId = (req.body.workspaceId as string) || req.user?.workspaceId || '11111111-1111-1111-1111-111111111111';
    const { name, email, role, title, permissions } = req.body;

    if (!email || !name) {
      return sendError(res, 'Member name and email are required', 400);
    }

    const insertData = {
      workspace_id: workspaceId,
      user_id: req.user?.id || '9cc2019c-8151-454f-be80-7a49eafb55a8',
      role: role || 'developer',
      title: title || 'Software Engineer',
      permissions: Array.isArray(permissions) ? permissions : ['read:all', 'write:projects'],
      assigned_points: 0,
      capacity_pct: 100,
      availability: 'online',
    };

    const row = await supabaseService.insert('workspace_members', insertData, req.token);

    const newMember: WorkspaceMember = {
      id: row.id,
      name: name.trim(),
      email: email.trim(),
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      role: role || 'developer',
      title: title || 'Software Engineer',
      permissions: Array.isArray(permissions) ? permissions : ['read:all', 'write:projects'],
      assignedPoints: 0,
      capacityPct: 100,
      availability: 'online',
      joinedAt: row.joined_at || new Date().toISOString(),
    };

    return sendSuccess(res, newMember, 'Team invitation sent successfully', 201);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to invite team member', 500);
  }
};

export const updateMember = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { memberId } = req.params;
    const updates = toSnake(req.body);
    delete updates.id;

    const row = await supabaseService.update('workspace_members', memberId, updates, req.token);
    return sendSuccess(res, row, 'Member updated successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to update member', 500);
  }
};

export const removeMember = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { memberId } = req.params;
    await supabaseService.delete('workspace_members', memberId, req.token);
    return sendSuccess(res, { memberId }, 'Member removed from team');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to remove member', 500);
  }
};
