import { apiClient } from './apiClient';
import { supabase } from '@/lib/supabase';
import { UserRoleRecord, RoleType } from '@/types';

export const userRoleService = {
  async getMyRole(email?: string): Promise<UserRoleRecord | null> {
    try {
      const query = email ? `?email=${encodeURIComponent(email)}` : '';
      const res = await apiClient.get<UserRoleRecord>(`/user-roles/my-role${query}`);
      if (res.data) return res.data;
    } catch {
      // Fallback to Supabase query
    }

    if (email) {
      try {
        const { data } = await supabase
          .from('user_roles')
          .select('*')
          .eq('email', email.trim().toLowerCase())
          .maybeSingle();

        if (data) {
          return {
            id: data.id,
            userId: data.user_id,
            user_id: data.user_id,
            email: data.email,
            role: data.role,
            status: data.status,
            is_blocked: data.is_blocked || false,
            isBlocked: data.is_blocked || false,
            block_type: data.block_type || 'none',
            blockType: data.block_type || 'none',
            blocked_by_name: data.blocked_by_name,
            blockedByName: data.blocked_by_name,
            blocked_by_role: data.blocked_by_role,
            blockedByRole: data.blocked_by_role,
            blocked_at: data.blocked_at,
            blockedAt: data.blocked_at,
            block_reason: data.block_reason,
            blockReason: data.block_reason,
            assignedByName: data.assigned_by_name,
            assignedAt: data.assigned_at,
            department: data.department,
            notes: data.notes,
            createdAt: data.created_at,
            updatedAt: data.updated_at,
          };
        }
      } catch (sbErr) {
        console.warn('[userRoleService.getMyRole] Supabase query notice:', sbErr);
      }
    }

    return null;
  },

  async getAllRoles(): Promise<UserRoleRecord[]> {
    let apiData: UserRoleRecord[] = [];
    try {
      const res = await apiClient.get<UserRoleRecord[]>('/user-roles');
      if (res.data && Array.isArray(res.data) && res.data.length > 0) {
        apiData = res.data;
      }
    } catch {
      // Fallback
    }

    // Always merge/verify with Supabase for real-time accurate blocking status
    try {
      const { data: sbRoles } = await supabase
        .from('user_roles')
        .select('*');

      if (sbRoles && sbRoles.length > 0) {
        const map = new Map<string, UserRoleRecord>();
        // Add API records first
        apiData.forEach((r) => map.set(r.email.toLowerCase(), r));

        // Overwrite or add Supabase live records
        sbRoles.forEach((r: any) => {
          const email = r.email.toLowerCase();
          const existing = map.get(email);
          map.set(email, {
            id: r.id,
            userId: r.user_id || existing?.userId,
            user_id: r.user_id || existing?.user_id,
            email: r.email,
            role: r.role || existing?.role || null,
            status: r.status || existing?.status || 'unassigned',
            is_blocked: r.is_blocked ?? existing?.is_blocked ?? false,
            isBlocked: r.is_blocked ?? existing?.isBlocked ?? false,
            block_type: r.block_type ?? existing?.block_type ?? 'none',
            blockType: r.block_type ?? existing?.blockType ?? 'none',
            blocked_by_name: r.blocked_by_name ?? existing?.blocked_by_name,
            blockedByName: r.blocked_by_name ?? existing?.blockedByName,
            blocked_by_role: r.blocked_by_role ?? existing?.blocked_by_role,
            blockedByRole: r.blocked_by_role ?? existing?.blockedByRole,
            blocked_at: r.blocked_at ?? existing?.blocked_at,
            blockedAt: r.blocked_at ?? existing?.blockedAt,
            block_reason: r.block_reason ?? existing?.block_reason,
            blockReason: r.block_reason ?? existing?.blockReason,
            assignedByName: r.assigned_by_name || existing?.assignedByName || 'System Administrator',
            assignedAt: r.assigned_at || existing?.assignedAt,
            department: r.department || existing?.department || 'Engineering',
            notes: r.notes || existing?.notes,
            name: existing?.name || r.name,
            createdAt: r.created_at || existing?.createdAt || new Date().toISOString(),
            updatedAt: r.updated_at || existing?.updatedAt || new Date().toISOString(),
          });
        });

        return Array.from(map.values());
      }
    } catch (sbErr) {
      console.warn('[userRoleService.getAllRoles] Supabase query notice:', sbErr);
    }

    return apiData;
  },

  async assignRole(data: {
    email: string;
    role: RoleType | null;
    department?: string;
    notes?: string;
    userId?: string;
    name?: string;
    workspaceId?: string;
    assignedByName?: string;
  }): Promise<UserRoleRecord | null> {
    try {
      const res = await apiClient.post<UserRoleRecord>('/user-roles/assign', data);
      return res.data || null;
    } catch (err: any) {
      console.error('[userRoleService.assignRole] Failed:', err);
      throw err;
    }
  },

  // Block a user login: Temporary Suspension or Permanent Ban
  async blockUser(params: {
    email: string;
    blockType: 'temporary' | 'permanent';
    reason?: string;
    adminName?: string;
    adminRole?: string;
    userId?: string;
  }): Promise<boolean> {
    const cleanEmail = params.email.trim().toLowerCase();
    const effectiveAdminName = params.adminName || 'System Administrator';
    const effectiveAdminRole = params.adminRole || 'admin';
    const effectiveReason =
      params.reason ||
      (params.blockType === 'permanent'
        ? 'Permanently banned by Administrator'
        : 'Temporarily suspended by Administrator');
    const now = new Date().toISOString();
    const targetStatus = params.blockType === 'permanent' ? 'revoked' : 'suspended';

    // 1. Direct Supabase stored procedure or table update
    let sbSuccess = false;
    try {
      const { error: rpcErr } = await supabase.rpc('admin_block_user', {
        p_email: cleanEmail,
        p_block_type: params.blockType,
        p_reason: effectiveReason,
        p_blocked_by_name: effectiveAdminName,
        p_blocked_by_role: effectiveAdminRole,
      });

      if (!rpcErr) {
        sbSuccess = true;
      } else {
        console.warn('[userRoleService.blockUser] RPC notice, falling back to direct table update:', rpcErr);
      }
    } catch {
      // Fallback
    }

    if (!sbSuccess) {
      try {
        await supabase
          .from('user_roles')
          .update({
            is_blocked: true,
            block_type: params.blockType,
            status: targetStatus,
            blocked_by_name: effectiveAdminName,
            blocked_by_role: effectiveAdminRole,
            blocked_at: now,
            block_reason: effectiveReason,
            updated_at: now,
          })
          .eq('email', cleanEmail);

        await supabase
          .from('profiles')
          .update({
            is_blocked: true,
            block_type: params.blockType,
            blocked_by_name: effectiveAdminName,
            blocked_by_role: effectiveAdminRole,
            blocked_at: now,
            block_reason: effectiveReason,
            status: 'offline',
            updated_at: now,
          })
          .eq('email', cleanEmail);
      } catch (sbErr) {
        console.warn('[userRoleService.blockUser] Direct Supabase update notice:', sbErr);
      }
    }

    // 2. Call backend API endpoint
    try {
      await apiClient.post('/user-roles/block', {
        email: cleanEmail,
        blockType: params.blockType,
        reason: effectiveReason,
        adminName: effectiveAdminName,
        adminRole: effectiveAdminRole,
        userId: params.userId,
      });
    } catch (apiErr) {
      console.warn('[userRoleService.blockUser] Backend API notice:', apiErr);
    }

    return true;
  },

  // Unblock a user login and restore active status
  async unblockUser(email: string): Promise<boolean> {
    const cleanEmail = email.trim().toLowerCase();
    const now = new Date().toISOString();

    // 1. Direct Supabase stored procedure or table update
    let sbSuccess = false;
    try {
      const { error: rpcErr } = await supabase.rpc('admin_unblock_user', {
        p_email: cleanEmail,
      });
      if (!rpcErr) sbSuccess = true;
    } catch {
      // Fallback
    }

    if (!sbSuccess) {
      try {
        await supabase
          .from('user_roles')
          .update({
            is_blocked: false,
            block_type: 'none',
            status: 'assigned',
            blocked_by_name: null,
            blocked_by_role: null,
            blocked_at: null,
            block_reason: null,
            updated_at: now,
          })
          .eq('email', cleanEmail);

        await supabase
          .from('profiles')
          .update({
            is_blocked: false,
            block_type: 'none',
            blocked_by_name: null,
            blocked_by_role: null,
            blocked_at: null,
            block_reason: null,
            updated_at: now,
          })
          .eq('email', cleanEmail);
      } catch (sbErr) {
        console.warn('[userRoleService.unblockUser] Direct Supabase update notice:', sbErr);
      }
    }

    // 2. Call backend API endpoint
    try {
      await apiClient.post('/user-roles/unblock', { email: cleanEmail });
    } catch (apiErr) {
      console.warn('[userRoleService.unblockUser] Backend API notice:', apiErr);
    }

    return true;
  },

  // Permanently delete a user across all DB tables (tasks, members, roles, profiles, and auth.users)
  async deleteUser(email: string, userId?: string): Promise<boolean> {
    const cleanEmail = email.trim().toLowerCase();

    // 1. Call atomic database RPC function `admin_delete_user`
    let rpcSuccess = false;
    try {
      const { data, error } = await supabase.rpc('admin_delete_user', {
        target_user_id: userId || null,
        target_email: cleanEmail || null,
      });

      if (!error && data?.success) {
        rpcSuccess = true;
      } else {
        console.warn('[userRoleService.deleteUser] RPC admin_delete_user notice:', error);
      }
    } catch (err) {
      console.warn('[userRoleService.deleteUser] RPC error:', err);
    }

    // 2. Direct cascading deletions fallback across user_roles, profiles, workspace_members
    if (!rpcSuccess) {
      try {
        if (userId) {
          await supabase.from('workspace_members').delete().eq('user_id', userId);
          await supabase.from('project_members').delete().eq('user_id', userId);
          await supabase.from('profiles').delete().eq('id', userId);
          await supabase.from('user_roles').delete().eq('user_id', userId);
        }
        await supabase.from('profiles').delete().eq('email', cleanEmail);
        await supabase.from('user_roles').delete().eq('email', cleanEmail);
      } catch (tableErr) {
        console.warn('[userRoleService.deleteUser] Direct table delete notice:', tableErr);
      }
    }

    // 3. Call backend API delete endpoint (which handles auth.users deletion with service role)
    try {
      await apiClient.post('/user-roles/delete', {
        email: cleanEmail,
        userId: userId,
      });
    } catch (apiErr) {
      console.warn('[userRoleService.deleteUser] Backend API notice:', apiErr);
    }

    return true;
  },
};
