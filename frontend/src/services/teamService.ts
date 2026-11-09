import { WorkspaceMember } from '@/types';
import { apiFetch } from './apiClient';
import { workspaceService } from './workspaceService';

export const teamService = {
  async getTeam(workspaceId?: string): Promise<{
    members: WorkspaceMember[];
    totalMembers: number;
    totalAssignedPoints: number;
    averageCapacity: number;
    onlineCount: number;
  }> {
    const wsId = workspaceId || workspaceService.getActiveWorkspaceId();
    const res = await apiFetch<any>(`/team?workspaceId=${wsId}`);
    if (res.success && res.data) {
      return res.data;
    }

    const members = await workspaceService.getMembers(wsId);
    const totalPoints = members.reduce((sum, m) => sum + (m.assignedPoints || 0), 0);
    const avgCapacity = members.length > 0
      ? Math.round(members.reduce((sum, m) => sum + (m.capacityPct || 0), 0) / members.length)
      : 0;
    const onlineCount = members.filter((m) => m.availability === 'online').length;

    return {
      members,
      totalMembers: members.length,
      totalAssignedPoints: totalPoints,
      averageCapacity: avgCapacity,
      onlineCount,
    };
  },

  async inviteMember(data: {
    name: string;
    email: string;
    role: any;
    title?: string;
    permissions?: string[];
    workspaceId?: string;
  }): Promise<WorkspaceMember> {
    const wsId = data.workspaceId || workspaceService.getActiveWorkspaceId();
    const res = await apiFetch<WorkspaceMember>('/team/invite', {
      method: 'POST',
      body: JSON.stringify({ ...data, workspaceId: wsId }),
    });

    if (res.success && res.data) {
      return res.data;
    }

    return workspaceService.addMember(wsId, {
      ...data,
      title: data.title || 'Engineer',
      permissions: data.permissions || ['read', 'write'],
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
    });
  },

  async updateMember(memberId: string, updates: Partial<WorkspaceMember>, workspaceId?: string): Promise<WorkspaceMember | null> {
    const wsId = workspaceId || workspaceService.getActiveWorkspaceId();
    const res = await apiFetch<WorkspaceMember>(`/team/${memberId}`, {
      method: 'PUT',
      body: JSON.stringify({ ...updates, workspaceId: wsId }),
    });

    if (res.success && res.data) {
      return res.data;
    }

    return workspaceService.updateMember(wsId, memberId, updates);
  },

  async removeMember(memberId: string, workspaceId?: string): Promise<boolean> {
    const wsId = workspaceId || workspaceService.getActiveWorkspaceId();
    await apiFetch(`/team/${memberId}?workspaceId=${wsId}`, {
      method: 'DELETE',
    });
    return workspaceService.removeMember(wsId, memberId);
  },
};

