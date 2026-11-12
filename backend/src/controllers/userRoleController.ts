import { Request, Response } from 'express';
import { supabaseService } from '../services/supabaseService';
import { UserRoleRecord, RoleType } from '../models/types';

// Pre-seeded database state matching migration 20261105000007_user_roles_table.sql
const SEEDED_USER_ROLES: UserRoleRecord[] = [
  {
    id: 'ur-1',
    email: 'admin@sprintflow.ai',
    role: 'admin',
    status: 'assigned',
    assignedByName: 'System Root',
    assignedAt: new Date().toISOString(),
    department: 'Executive Leadership',
    notes: 'Super Admin master account',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'ur-2',
    email: 'pm@sprintflow.ai',
    role: 'project-manager',
    status: 'assigned',
    assignedByName: 'System Root',
    assignedAt: new Date().toISOString(),
    department: 'Project Management Office',
    notes: 'Project Management Lead',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'ur-3',
    email: 'po@sprintflow.ai',
    role: 'product-owner',
    status: 'assigned',
    assignedByName: 'System Root',
    assignedAt: new Date().toISOString(),
    department: 'Product Strategy',
    notes: 'Product Owner & Backlog Lead',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'ur-4',
    email: 'sm@sprintflow.ai',
    role: 'scrum-master',
    status: 'assigned',
    assignedByName: 'System Root',
    assignedAt: new Date().toISOString(),
    department: 'Agile Delivery',
    notes: 'Scrum Master & Facilitator',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'ur-5',
    email: 'lead@sprintflow.ai',
    role: 'team-lead',
    status: 'assigned',
    assignedByName: 'System Root',
    assignedAt: new Date().toISOString(),
    department: 'Engineering',
    notes: 'Engineering Tech Lead',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'ur-6',
    email: 'dev@sprintflow.ai',
    role: 'developer',
    status: 'assigned',
    assignedByName: 'System Root',
    assignedAt: new Date().toISOString(),
    department: 'Engineering',
    notes: 'Full-Stack Developer',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'ur-7',
    email: 'qa@sprintflow.ai',
    role: 'qa',
    status: 'assigned',
    assignedByName: 'System Root',
    assignedAt: new Date().toISOString(),
    department: 'Quality Assurance',
    notes: 'QA Automation Lead',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'ur-8',
    email: 'client@sprintflow.ai',
    role: 'client',
    status: 'assigned',
    assignedByName: 'System Root',
    assignedAt: new Date().toISOString(),
    department: 'Client Stakeholder Group',
    notes: 'Enterprise Client Representative',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

let USER_ROLES_STORE: UserRoleRecord[] = [...SEEDED_USER_ROLES];

export const userRoleController = {
  // GET /api/user-roles/my-role
  getMyRole: async (req: Request, res: Response): Promise<void> => {
    try {
      const email =
        (req as any).user?.email ||
        (req.headers['x-user-email'] as string) ||
        (req.query.email as string) ||
        '';

      if (!email) {
        // Default unassigned guest
        res.status(200).json({
          success: true,
          data: {
            id: 'guest',
            email: 'unauthenticated',
            role: null,
            status: 'unassigned',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        });
        return;
      }

      // Try Supabase first if available
      try {
        const rows = await supabaseService.query<UserRoleRecord>('user_roles', {
          select: '*',
          email: `ilike.${email.trim()}`,
        });

        if (rows && rows.length > 0) {
          const r = rows[0];
          res.status(200).json({
            success: true,
            data: {
              ...r,
              isBlocked: r.is_blocked ?? r.isBlocked ?? false,
              is_blocked: r.is_blocked ?? r.isBlocked ?? false,
              blockType: r.block_type ?? r.blockType ?? 'none',
              block_type: r.block_type ?? r.blockType ?? 'none',
              blockedByName: r.blocked_by_name ?? r.blockedByName,
              blocked_by_name: r.blocked_by_name ?? r.blockedByName,
              blockedByRole: r.blocked_by_role ?? r.blockedByRole,
              blocked_by_role: r.blocked_by_role ?? r.blockedByRole,
              blockedAt: r.blocked_at ?? r.blockedAt,
              blocked_at: r.blocked_at ?? r.blockedAt,
              blockReason: r.block_reason ?? r.blockReason,
              block_reason: r.block_reason ?? r.blockReason,
            },
          });
          return;
        }
      } catch {
        // Fallback to local store
      }

      let existing = USER_ROLES_STORE.find(
        (u) => u.email.toLowerCase() === email.toLowerCase()
      );

      // If user exists and is not assigned, return unassigned
      if (!existing) {
        // New user has NO role assigned!
        existing = {
          id: `ur-${Date.now()}`,
          email,
          role: null,
          status: 'unassigned',
          department: 'Pending Onboarding',
          notes: 'Awaiting administrator role assignment in user_roles table',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        USER_ROLES_STORE.push(existing);
      }

      res.status(200).json({
        success: true,
        data: existing,
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: err.message,
      });
    }
  },

  // GET /api/user-roles
  getAllUserRoles: async (req: Request, res: Response): Promise<void> => {
    try {
      try {
        const rows = await supabaseService.query<any>('user_roles', {
          select: '*',
        });

        if (rows && rows.length > 0) {
          const normalized = rows.map((r: any) => ({
            id: r.id,
            userId: r.user_id || r.userId,
            user_id: r.user_id || r.userId,
            email: r.email,
            role: r.role,
            status: r.status,
            isBlocked: r.is_blocked ?? r.isBlocked ?? false,
            is_blocked: r.is_blocked ?? r.isBlocked ?? false,
            blockType: r.block_type ?? r.blockType ?? 'none',
            block_type: r.block_type ?? r.blockType ?? 'none',
            blockedByName: r.blocked_by_name || r.blockedByName,
            blocked_by_name: r.blocked_by_name || r.blockedByName,
            blockedByRole: r.blocked_by_role || r.blockedByRole,
            blocked_by_role: r.blocked_by_role || r.blockedByRole,
            blockedAt: r.blocked_at || r.blockedAt,
            blocked_at: r.blocked_at || r.blockedAt,
            blockReason: r.block_reason || r.blockReason,
            block_reason: r.block_reason || r.blockReason,
            assignedByName: r.assigned_by_name || r.assignedByName || 'Project Manager',
            assigned_by_name: r.assigned_by_name || r.assignedByName || 'Project Manager',
            assignedAt: r.assigned_at || r.assignedAt || r.created_at,
            assigned_at: r.assigned_at || r.assignedAt || r.created_at,
            workspaceId: r.workspace_id || r.workspaceId,
            workspace_id: r.workspace_id || r.workspaceId,
            department: r.department,
            notes: r.notes,
            name: r.name,
            createdAt: r.created_at || r.createdAt,
            updatedAt: r.updated_at || r.updatedAt,
          }));
          res.status(200).json({ success: true, data: normalized });
          return;
        }
      } catch {
        // Fallback
      }

      res.status(200).json({
        success: true,
        data: USER_ROLES_STORE,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  // POST /api/user-roles/assign
  assignRole: async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, role, department, notes, userId, name, workspaceId, assignedByName } = req.body;

      if (!email) {
        res.status(400).json({ success: false, error: 'Email is required' });
        return;
      }

      const validRoles: (RoleType | null)[] = [
        'admin',
        'project-manager',
        'product-owner',
        'scrum-master',
        'team-lead',
        'developer',
        'qa',
        'client',
        null,
      ];

      if (role !== undefined && !validRoles.includes(role)) {
        res.status(400).json({ success: false, error: `Invalid role: ${role}` });
        return;
      }

      const adminName =
        assignedByName ||
        (req as any).user?.name ||
        (req as any).user?.email ||
        'Project Manager';

      let record = USER_ROLES_STORE.find(
        (u) => u.email.toLowerCase() === email.toLowerCase()
      );

      if (record) {
        record.role = role || null;
        record.status = role ? 'assigned' : 'unassigned';
        record.assignedByName = role ? adminName : undefined;
        record.assignedAt = role ? new Date().toISOString() : undefined;
        if (department) record.department = department;
        if (notes) record.notes = notes;
        if (userId) record.userId = userId;
        record.updatedAt = new Date().toISOString();
      } else {
        record = {
          id: `ur-${Date.now()}`,
          userId: userId || undefined,
          email,
          role: role || null,
          status: role ? 'assigned' : 'unassigned',
          assignedByName: role ? adminName : undefined,
          assignedAt: role ? new Date().toISOString() : undefined,
          department: department || 'Engineering',
          notes: notes || 'Assigned by Administrator',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        USER_ROLES_STORE.push(record);
      }

      // Resolve user_id from existing records if not explicitly passed
      let effectiveUserId = userId;
      if (!effectiveUserId) {
        try {
          const existingUr = await supabaseService.query('user_roles', { email: record.email.toLowerCase() });
          if (existingUr?.[0]?.user_id) effectiveUserId = existingUr[0].user_id;
        } catch {}
      }
      if (!effectiveUserId) {
        try {
          const existingProf = await supabaseService.query('profiles', { email: record.email.toLowerCase() });
          if (existingProf?.[0]?.id) effectiveUserId = existingProf[0].id;
        } catch {}
      }

      if (effectiveUserId) {
        record.userId = effectiveUserId;
      }

      // Sync with Supabase user_roles
      try {
        const payload: Record<string, any> = {
          email: record.email.toLowerCase(),
          role: record.role,
          status: record.status,
          assigned_by_name: record.assignedByName,
          assigned_at: record.assignedAt,
          department: record.department,
          notes: record.notes,
        };
        if (effectiveUserId) payload.user_id = effectiveUserId;
        await supabaseService.upsert('user_roles', payload, 'email');
      } catch (urErr) {
        console.warn('[userRoleController] user_roles upsert notice:', urErr);
      }

      // Sync with profiles table
      if (effectiveUserId) {
        try {
          await supabaseService.upsert('profiles', {
            id: effectiveUserId,
            email: record.email.toLowerCase(),
            full_name: name || record.email.split('@')[0],
            role: record.role || 'developer',
            status: 'online',
          }, 'id');
        } catch (profErr) {
          console.warn('[userRoleController] profiles upsert notice:', profErr);
        }
      }

      // Sync with workspace_members table
      if (effectiveUserId) {
        try {
          const targetWsId =
            workspaceId ||
            (req as any).user?.workspaceId ||
            '11111111-1111-1111-1111-111111111111';
          await supabaseService.upsert('workspace_members', {
            workspace_id: targetWsId,
            user_id: effectiveUserId,
            role: record.role || 'developer',
            title: record.department ? `${record.department} Specialist` : 'Engineer',
            availability: 'online',
          }, 'workspace_id,user_id');
        } catch (wsErr) {
          console.warn('[userRoleController] workspace_members upsert notice:', wsErr);
        }
      }

      res.status(200).json({
        success: true,
        data: record,
        message: role
          ? `Role '${role}' successfully assigned to ${email}`
          : `Role unassigned for ${email}`,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  // POST /api/user-roles/block
  blockUser: async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, blockType = 'temporary', reason, adminName, adminRole, userId } = req.body;
      if (!email) {
        res.status(400).json({ success: false, error: 'Email is required to block user' });
        return;
      }

      const cleanEmail = email.trim().toLowerCase();
      const effectiveAdminName = adminName || (req as any).user?.name || (req as any).user?.email || 'Administrator';
      const effectiveAdminRole = adminRole || (req as any).user?.role || 'admin';
      const effectiveReason = reason || (blockType === 'permanent' ? 'Permanently banned by Administrator' : 'Temporarily suspended by Administrator');
      const now = new Date().toISOString();
      const targetStatus = blockType === 'permanent' ? 'revoked' : 'suspended';

      // 1. Update in-memory store
      let record = USER_ROLES_STORE.find(u => u.email.toLowerCase() === cleanEmail);
      if (record) {
        record.status = targetStatus;
        record.is_blocked = true;
        record.isBlocked = true;
        record.block_type = blockType;
        record.blockType = blockType;
        record.blocked_by_name = effectiveAdminName;
        record.blockedByName = effectiveAdminName;
        record.blocked_by_role = effectiveAdminRole;
        record.blockedByRole = effectiveAdminRole;
        record.blocked_at = now;
        record.blockedAt = now;
        record.block_reason = effectiveReason;
        record.blockReason = effectiveReason;
        record.updatedAt = now;
      }

      // 2. Try stored procedure or direct update in Supabase
      try {
        await supabaseService.rpc('admin_block_user', {
          p_email: cleanEmail,
          p_block_type: blockType,
          p_reason: effectiveReason,
          p_blocked_by_name: effectiveAdminName,
          p_blocked_by_role: effectiveAdminRole,
        });
      } catch {
        // Fallback to direct table updates
        try {
          await supabaseService.update('user_roles', { email: cleanEmail }, {
            is_blocked: true,
            block_type: blockType,
            status: targetStatus,
            blocked_by_name: effectiveAdminName,
            blocked_by_role: effectiveAdminRole,
            blocked_at: now,
            block_reason: effectiveReason,
          });
          await supabaseService.update('profiles', { email: cleanEmail }, {
            is_blocked: true,
            block_type: blockType,
            blocked_by_name: effectiveAdminName,
            blocked_by_role: effectiveAdminRole,
            blocked_at: now,
            block_reason: effectiveReason,
            status: 'offline',
          });
        } catch (dbErr) {
          console.warn('[userRoleController.blockUser] DB update notice:', dbErr);
        }
      }

      res.status(200).json({
        success: true,
        message: `User ${cleanEmail} has been ${blockType === 'permanent' ? 'permanently banned' : 'temporarily blocked'} by ${effectiveAdminName} (${effectiveAdminRole}).`,
        data: {
          email: cleanEmail,
          isBlocked: true,
          blockType,
          blockedByName: effectiveAdminName,
          blockedByRole: effectiveAdminRole,
          blockReason: effectiveReason,
          blockedAt: now,
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  // POST /api/user-roles/unblock
  unblockUser: async (req: Request, res: Response): Promise<void> => {
    try {
      const { email } = req.body;
      if (!email) {
        res.status(400).json({ success: false, error: 'Email is required to unblock user' });
        return;
      }

      const cleanEmail = email.trim().toLowerCase();
      const now = new Date().toISOString();

      // 1. In-memory store
      let record = USER_ROLES_STORE.find(u => u.email.toLowerCase() === cleanEmail);
      if (record) {
        record.status = 'assigned';
        record.is_blocked = false;
        record.isBlocked = false;
        record.block_type = 'none';
        record.blockType = 'none';
        record.blocked_by_name = undefined;
        record.blockedByName = undefined;
        record.blocked_by_role = undefined;
        record.blockedByRole = undefined;
        record.blocked_at = undefined;
        record.blockedAt = undefined;
        record.block_reason = undefined;
        record.blockReason = undefined;
        record.updatedAt = now;
      }

      // 2. Try stored procedure or direct update in Supabase
      try {
        await supabaseService.rpc('admin_unblock_user', {
          p_email: cleanEmail,
        });
      } catch {
        try {
          await supabaseService.update('user_roles', { email: cleanEmail }, {
            is_blocked: false,
            block_type: 'none',
            status: 'assigned',
            blocked_by_name: null,
            blocked_by_role: null,
            blocked_at: null,
            block_reason: null,
          });
          await supabaseService.update('profiles', { email: cleanEmail }, {
            is_blocked: false,
            block_type: 'none',
            blocked_by_name: null,
            blocked_by_role: null,
            blocked_at: null,
            block_reason: null,
          });
        } catch (dbErr) {
          console.warn('[userRoleController.unblockUser] DB update notice:', dbErr);
        }
      }

      res.status(200).json({
        success: true,
        message: `User ${cleanEmail} has been unblocked. Full dashboard access restored.`,
        data: {
          email: cleanEmail,
          isBlocked: false,
          blockType: 'none',
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  },

  // DELETE /api/user-roles/:email or POST /api/user-roles/delete
  deleteUser: async (req: Request, res: Response): Promise<void> => {
    try {
      const email = req.params.email || req.body.email;
      const userId = req.body.userId;
      if (!email && !userId) {
        res.status(400).json({ success: false, error: 'Email or userId is required to delete user' });
        return;
      }

      const cleanEmail = (email || '').trim().toLowerCase();

      // 1. Remove from in-memory store
      USER_ROLES_STORE = USER_ROLES_STORE.filter(
        u => u.email.toLowerCase() !== cleanEmail && (!userId || u.userId !== userId)
      );

      // 2. Call RPC admin_delete_user to cleanly remove across ALL tables & auth.users
      let rpcSucceeded = false;
      try {
        await supabaseService.rpc('admin_delete_user', {
          target_user_id: userId || null,
          target_email: cleanEmail || null,
        });
        rpcSucceeded = true;
      } catch (rpcErr) {
        console.warn('[userRoleController.deleteUser] RPC admin_delete_user fallback:', rpcErr);
      }

      // 3. Fallback direct table deletions if RPC wasn't available
      if (!rpcSucceeded) {
        try {
          if (userId) {
            await supabaseService.delete('workspace_members', { user_id: userId }).catch(() => {});
            await supabaseService.delete('project_members', { user_id: userId }).catch(() => {});
            await supabaseService.delete('profiles', { id: userId }).catch(() => {});
            await supabaseService.delete('user_roles', { user_id: userId }).catch(() => {});
          }
          if (cleanEmail) {
            await supabaseService.delete('profiles', { email: cleanEmail }).catch(() => {});
            await supabaseService.delete('user_roles', { email: cleanEmail }).catch(() => {});
          }
        } catch (dbErr) {
          console.warn('[userRoleController.deleteUser] Direct delete notice:', dbErr);
        }
      }

      res.status(200).json({
        success: true,
        message: `User ${cleanEmail || userId} and all associated records have been permanently deleted from the database.`,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  },
};
