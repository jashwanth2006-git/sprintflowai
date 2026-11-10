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
          res.status(200).json({
            success: true,
            data: rows[0],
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
};
