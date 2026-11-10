import { apiClient } from './apiClient';
import { UserRoleRecord, RoleType } from '@/types';

export const userRoleService = {
  async getMyRole(email?: string): Promise<UserRoleRecord | null> {
    try {
      const query = email ? `?email=${encodeURIComponent(email)}` : '';
      const res = await apiClient.get<UserRoleRecord>(`/user-roles/my-role${query}`);
      return res.data || null;
    } catch {
      return null;
    }
  },

  async getAllRoles(): Promise<UserRoleRecord[]> {
    try {
      const res = await apiClient.get<UserRoleRecord[]>('/user-roles');
      return res.data || [];
    } catch {
      return [];
    }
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
};

