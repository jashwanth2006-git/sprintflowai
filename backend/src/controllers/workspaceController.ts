import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { supabaseService } from '../services/supabaseService';
import { sendSuccess, sendError } from '../utils/response';
import { mapWorkspaceFromDb, mapProjectFromDb, toSnake } from '../utils/dbMappers';
import { WorkspaceMember } from '../models/types';

export const getWorkspaces = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const rows = await supabaseService.query('workspaces', {}, {
      token: req.token,
      orderBy: { column: 'created_at', ascending: true },
    });
    const workspaces = rows.map(mapWorkspaceFromDb);
    return sendSuccess(res, workspaces, 'Workspaces retrieved successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve workspaces', 500);
  }
};

export const getWorkspaceById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const wsRow = await supabaseService.findById('workspaces', id, req.token);
    if (!wsRow) {
      return sendError(res, `Workspace with ID ${id} not found`, 404);
    }
    const workspace = mapWorkspaceFromDb(wsRow);

    const projectRows = await supabaseService.query('projects', { workspace_id: id }, { token: req.token });
    const projects = projectRows.map(mapProjectFromDb);

    return sendSuccess(res, {
      ...workspace,
      projects,
      recentActivities: [],
    });
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve workspace', 500);
  }
};

export const createWorkspace = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, description, settings } = req.body;
    if (!name || typeof name !== 'string' || !name.trim()) {
      return sendError(res, 'Workspace name is required', 400);
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const ownerId = req.user?.id || '9cc2019c-8151-454f-be80-7a49eafb55a8';

    const insertData = {
      name: name.trim(),
      slug: slug || `ws-${Date.now()}`,
      description: description || 'SprintFlow AI engineering workspace.',
      owner_id: ownerId,
      status: 'active',
      default_sprint_cadence: settings?.defaultSprintCadence || 2,
      allow_ai_autonomy: settings?.allowAiAutonomy ?? true,
      visibility: settings?.visibility || 'team',
      require_pr_review: settings?.requirePrReview ?? true,
      notify_on_slippage: settings?.notifyOnSlippage ?? true,
    };

    const createdRow = await supabaseService.insert('workspaces', insertData, req.token);

    // Also add creator as workspace member
    try {
      await supabaseService.insert('workspace_members', {
        workspace_id: createdRow.id,
        user_id: ownerId,
        role: req.user?.role || 'admin',
        title: 'Workspace Owner',
        permissions: ['admin:all', 'write:projects', 'manage:team'],
        assigned_points: 0,
        capacity_pct: 100,
        availability: 'online',
      }, req.token);
    } catch {
      // Continue even if member auto-provisioning was already handled by trigger
    }

    return sendSuccess(res, mapWorkspaceFromDb(createdRow), 'Workspace created successfully', 201);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to create workspace', 500);
  }
};

export const updateWorkspace = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updates = toSnake(req.body);
    delete updates.id;
    delete updates.created_at;

    const updatedRow = await supabaseService.update('workspaces', id, updates, req.token);
    return sendSuccess(res, mapWorkspaceFromDb(updatedRow), 'Workspace updated successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to update workspace', 500);
  }
};

export const deleteWorkspace = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    await supabaseService.delete('workspaces', id, req.token);
    return sendSuccess(res, { id }, 'Workspace deleted successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to delete workspace', 500);
  }
};

export const getWorkspaceMembers = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const rows = await supabaseService.query('workspace_members', { workspace_id: id }, { token: req.token });
    
    // Map to frontend WorkspaceMember type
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

    return sendSuccess(res, members, 'Workspace members retrieved');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve workspace members', 500);
  }
};

export const addWorkspaceMember = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, email, role, title, permissions } = req.body;
    if (!email || !name) {
      return sendError(res, 'Member name and email are required', 400);
    }

    const newMemberRow = await supabaseService.insert('workspace_members', {
      workspace_id: id,
      user_id: req.user?.id || '9cc2019c-8151-454f-be80-7a49eafb55a8',
      role: role || 'developer',
      title: title || 'Engineer',
      permissions: permissions || ['read:all', 'write:projects'],
      assigned_points: 0,
      capacity_pct: 100,
      availability: 'online',
    }, req.token);

    const member: WorkspaceMember = {
      id: newMemberRow.id,
      name: name.trim(),
      email: email.trim(),
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      role: role || 'developer',
      title: title || 'Engineer',
      permissions: permissions || ['read:all', 'write:projects'],
      assignedPoints: 0,
      capacityPct: 100,
      availability: 'online',
      joinedAt: newMemberRow.joined_at || new Date().toISOString(),
    };

    return sendSuccess(res, member, 'Member added to workspace', 201);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to add workspace member', 500);
  }
};

export const updateWorkspaceMember = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id, memberId } = req.params;
    const updates = toSnake(req.body);
    delete updates.id;

    const updatedRow = await supabaseService.update('workspace_members', memberId, updates, req.token);
    return sendSuccess(res, updatedRow, 'Member updated successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to update member', 500);
  }
};

export const removeWorkspaceMember = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id, memberId } = req.params;
    await supabaseService.delete('workspace_members', memberId, req.token);
    return sendSuccess(res, { memberId }, 'Member removed from workspace');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to remove member', 500);
  }
};

export const getWorkspaceActivities = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    let rows: any[] = [];
    try {
      rows = await supabaseService.query('audit_logs', { workspace_id: id }, {
        token: req.token,
        orderBy: { column: 'created_at', ascending: false },
        limit: 20,
      });
    } catch {
      rows = [];
    }
    return sendSuccess(res, rows, 'Workspace activity history retrieved');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve activities', 500);
  }
};
