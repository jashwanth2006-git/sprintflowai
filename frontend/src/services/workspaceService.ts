import { Workspace, WorkspaceMember, ActivityLog } from '@/types';
import { apiFetch } from './apiClient';
import { getAccountAvatar } from '@/lib/avatarHelper';

const STORAGE_KEY = 'sprintflow_workspaces';
const ACTIVE_WS_KEY = 'sprintflow_active_workspace';
const ACTIVITIES_KEY = 'sprintflow_workspace_activities';

function getLocalWorkspaces(): Workspace[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    if (raw.includes('Alex Rivera') || raw.includes('ws-1')) {
      localStorage.removeItem(STORAGE_KEY);
      return [];
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveLocalWorkspaces(workspaces: Workspace[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workspaces));
  } catch {
    // ignore
  }
}

function getLocalActivities(workspaceId?: string): ActivityLog[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ACTIVITIES_KEY);
    const list: ActivityLog[] = raw ? JSON.parse(raw) : [];
    if (workspaceId) {
      return list.filter((a) => a.workspaceId === workspaceId);
    }
    return list;
  } catch {
    return [];
  }
}

function addLocalActivity(activity: Omit<ActivityLog, 'id' | 'timestamp'>) {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(ACTIVITIES_KEY);
    const list: ActivityLog[] = raw ? JSON.parse(raw) : [];
    const newAct: ActivityLog = {
      ...activity,
      id: `act-${Date.now()}`,
      timestamp: 'Just now',
    };
    list.unshift(newAct);
    localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(list.slice(0, 100)));
  } catch {
    // ignore
  }
}

const DEFAULT_TEAM_MEMBERS: WorkspaceMember[] = [
  {
    id: 'usr-deepshika',
    name: 'Kalathingal Deepshika',
    email: 'deepshika@sprintflow.ai',
    role: 'team-lead',
    title: 'Lead AI & Full Stack Engineer',
    avatar: getAccountAvatar('deepshika@sprintflow.ai', 'Kalathingal Deepshika'),
    assignedPoints: 12,
    capacityPct: 85,
    availability: 'online',
    joinedAt: '2026-08-15T00:00:00Z',
    permissions: ['manage_projects', 'code_review', 'deploy_code'],
  },
  {
    id: 'usr-jashwanth',
    name: 'Beeravolu Jashwanth Reddy',
    email: 'admin@gmail.com',
    role: 'project-manager',
    title: 'Project Lead & System Architect',
    avatar: getAccountAvatar('admin@gmail.com', 'Beeravolu Jashwanth Reddy'),
    assignedPoints: 14,
    capacityPct: 90,
    availability: 'online',
    joinedAt: '2026-08-15T00:00:00Z',
    permissions: ['manage_projects', 'create_tasks', 'sprint_estimation', 'deploy_code'],
  },
  {
    id: 'usr-tejaswini',
    name: 'Gundela Tejaswini',
    email: 'tejaswini@sprintflow.ai',
    role: 'developer',
    title: 'Frontend & UI/UX Specialist',
    avatar: getAccountAvatar('tejaswini@sprintflow.ai', 'Gundela Tejaswini'),
    assignedPoints: 9,
    capacityPct: 80,
    availability: 'online',
    joinedAt: '2026-08-20T00:00:00Z',
    permissions: ['create_tasks', 'code_review'],
  },
  {
    id: 'usr-kalyani',
    name: 'Adepally Kalyani',
    email: 'kalyani@sprintflow.ai',
    role: 'qa',
    title: 'QA Engineer & Test Automation',
    avatar: getAccountAvatar('kalyani@sprintflow.ai', 'Adepally Kalyani'),
    assignedPoints: 8,
    capacityPct: 75,
    availability: 'online',
    joinedAt: '2026-08-20T00:00:00Z',
    permissions: ['create_tasks', 'risk_assessment'],
  },
];

export const workspaceService = {
  getActiveWorkspaceId(): string {
    if (typeof window === 'undefined') return '11111111-1111-1111-1111-111111111111';
    const saved = localStorage.getItem(ACTIVE_WS_KEY);
    if (!saved || saved === 'ws-1') {
      localStorage.setItem(ACTIVE_WS_KEY, '11111111-1111-1111-1111-111111111111');
      return '11111111-1111-1111-1111-111111111111';
    }
    return saved;
  },

  setActiveWorkspaceId(id: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(ACTIVE_WS_KEY, id);
    window.dispatchEvent(new CustomEvent('workspace-changed', { detail: { workspaceId: id } }));
  },

  async getWorkspaces(): Promise<Workspace[]> {
    const res = await apiFetch<Workspace[]>('/workspaces');
    if (res.success && Array.isArray(res.data)) {
      saveLocalWorkspaces(res.data);
      return res.data;
    }
    return getLocalWorkspaces();
  },

  async getWorkspaceById(id: string): Promise<Workspace | undefined> {
    const res = await apiFetch<Workspace>(`/workspaces/${id}`);
    if (res.success && res.data) {
      return res.data;
    }
    return getLocalWorkspaces().find((w) => w.id === id);
  },

  async createWorkspace(data: {
    name: string;
    description?: string;
    visibility?: 'private' | 'team' | 'public';
    defaultSprintCadence?: number;
  }): Promise<Workspace> {
    const res = await apiFetch<Workspace>('/workspaces', {
      method: 'POST',
      body: JSON.stringify({
        ...data,
        settings: {
          defaultSprintCadence: data.defaultSprintCadence || 2,
          allowAiAutonomy: true,
          visibility: data.visibility || 'team',
          requirePrReview: true,
          notifyOnSlippage: true,
        },
      }),
    });

    if (res.success && res.data) {
      const current = getLocalWorkspaces();
      saveLocalWorkspaces([res.data, ...current]);
      return res.data;
    }

    const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const newWs: Workspace = {
      id: `ws-${Date.now()}`,
      name: data.name,
      slug: slug || `ws-${Date.now()}`,
      description: data.description || 'SprintFlow AI engineering workspace.',
      owner: {
        id: 'usr-admin',
        name: 'Platform Admin',
        email: 'admin@sprintflow.ai',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
      },
      status: 'active',
      projectsCount: 0,
      settings: {
        defaultSprintCadence: data.defaultSprintCadence || 2,
        allowAiAutonomy: true,
        visibility: data.visibility || 'team',
        requirePrReview: true,
        notifyOnSlippage: true,
      },
      members: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const current = getLocalWorkspaces();
    saveLocalWorkspaces([newWs, ...current]);
    return newWs;
  },

  async updateWorkspace(id: string, updates: Partial<Workspace>): Promise<Workspace | undefined> {
    const res = await apiFetch<Workspace>(`/workspaces/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });

    if (res.success && res.data) {
      const current = getLocalWorkspaces().map((w) => (w.id === id ? res.data! : w));
      saveLocalWorkspaces(current);
      return res.data;
    }

    const current = getLocalWorkspaces();
    const idx = current.findIndex((w) => w.id === id);
    if (idx === -1) return undefined;

    const updated = { ...current[idx], ...updates, updatedAt: new Date().toISOString() };
    current[idx] = updated;
    saveLocalWorkspaces(current);
    return updated;
  },

  async deleteWorkspace(id: string): Promise<boolean> {
    const res = await apiFetch(`/workspaces/${id}`, { method: 'DELETE' });
    if (res.success) {
      const filtered = getLocalWorkspaces().filter((w) => w.id !== id);
      saveLocalWorkspaces(filtered);
      return true;
    }

    const current = getLocalWorkspaces();
    const filtered = current.filter((w) => w.id !== id);
    saveLocalWorkspaces(filtered);
    return true;
  },

  async getMembers(workspaceId: string): Promise<WorkspaceMember[]> {
    const res = await apiFetch<WorkspaceMember[]>(`/workspaces/${workspaceId}/members`);
    if (res.success && Array.isArray(res.data) && res.data.length > 0) {
      return res.data.map((m) => {
        const cleanAvatar = getAccountAvatar(m.email, m.name, m.avatar);
        return { ...m, avatar: cleanAvatar };
      });
    }
    const ws = await this.getWorkspaceById(workspaceId);
    if (ws?.members && ws.members.length > 0) {
      return ws.members.map((m) => {
        const cleanAvatar = getAccountAvatar(m.email, m.name, m.avatar);
        return { ...m, avatar: cleanAvatar };
      });
    }
    return DEFAULT_TEAM_MEMBERS;
  },

  async addMember(
    workspaceId: string,
    member: Omit<WorkspaceMember, 'id' | 'joinedAt' | 'assignedPoints' | 'capacityPct' | 'availability'>
  ): Promise<WorkspaceMember> {
    const res = await apiFetch<WorkspaceMember>(`/workspaces/${workspaceId}/members`, {
      method: 'POST',
      body: JSON.stringify(member),
    });

    if (res.success && res.data) {
      return res.data;
    }

    const newMember: WorkspaceMember = {
      ...member,
      id: `usr-${Date.now()}`,
      assignedPoints: 0,
      capacityPct: 100,
      availability: 'online',
      joinedAt: new Date().toISOString(),
    };

    return newMember;
  },

  async updateMember(
    workspaceId: string,
    memberId: string,
    updates: Partial<WorkspaceMember>
  ): Promise<WorkspaceMember | null> {
    const res = await apiFetch<WorkspaceMember>(`/workspaces/${workspaceId}/members/${memberId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });

    if (res.success && res.data) {
      return res.data;
    }

    return null;
  },

  async removeMember(workspaceId: string, memberId: string): Promise<boolean> {
    const res = await apiFetch(`/workspaces/${workspaceId}/members/${memberId}`, {
      method: 'DELETE',
    });
    return !!res.success;
  },

  async getActivities(workspaceId?: string): Promise<ActivityLog[]> {
    const wsId = workspaceId || this.getActiveWorkspaceId();
    const res = await apiFetch<ActivityLog[]>(`/workspaces/${wsId}/activities`);
    if (res.success && Array.isArray(res.data)) {
      return res.data;
    }
    return getLocalActivities(wsId);
  },
};
