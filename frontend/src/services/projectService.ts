import { Project, ProjectStatus } from '@/types';
import { apiFetch } from './apiClient';
import { workspaceService } from './workspaceService';

const STORAGE_KEY = 'sprintflow_projects';
const ACTIVE_PROJECT_KEY = 'sprintflow_active_project';

function getLocalProjects(): Project[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    if (raw.includes('Alex Rivera') || raw.includes('Elena Rostova') || raw.includes('ws-1')) {
      localStorage.removeItem(STORAGE_KEY);
      return [];
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveLocalProjects(projects: Project[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  } catch {
    // ignore
  }
}

export const projectService = {
  getActiveProjectId(): string {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem(ACTIVE_PROJECT_KEY) || '';
  },

  setActiveProjectId(id: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(ACTIVE_PROJECT_KEY, id);
    window.dispatchEvent(new CustomEvent('project-changed', { detail: { projectId: id } }));
  },

  async getProjects(workspaceId?: string): Promise<Project[]> {
    const wsId = workspaceId && workspaceId !== 'undefined' && workspaceId !== 'all' ? workspaceId : workspaceService.getActiveWorkspaceId();
    const query = wsId && wsId !== 'undefined' && wsId !== 'all' ? `?workspaceId=${wsId}` : '';
    const res = await apiFetch<Project[]>(`/projects${query}`);
    if (res.success && Array.isArray(res.data)) {
      saveLocalProjects(res.data);
      if (res.data.length > 0) {
        const currentActive = this.getActiveProjectId();
        if (!currentActive || !res.data.some((p) => p.id === currentActive)) {
          this.setActiveProjectId(res.data[0].id);
        }
      }
      return res.data;
    }
    const local = getLocalProjects();
    return local.filter((p) => !p.workspaceId || p.workspaceId === wsId);
  },

  async getProjectById(id: string): Promise<Project | undefined> {
    const res = await apiFetch<Project>(`/projects/${id}`);
    if (res.success && res.data) {
      return res.data;
    }
    return getLocalProjects().find((p) => p.id === id);
  },

  async createProject(data: {
    key: string;
    name: string;
    description: string;
    workspaceId?: string;
    status?: ProjectStatus;
    visibility?: 'public' | 'private' | 'internal' | 'team';
    startDate?: string;
    endDate?: string;
    objectives?: string[];
    manager?: {
      name: string;
      email?: string;
      avatar?: string;
      role?: string;
    };
    lead?: {
      name: string;
      email?: string;
      avatar: string;
      role: string;
    };
    tags?: string[];
  }): Promise<Project> {
    const wsId = data.workspaceId || workspaceService.getActiveWorkspaceId();
    const res = await apiFetch<Project>('/projects', {
      method: 'POST',
      body: JSON.stringify({ ...data, workspaceId: wsId }),
    });

    if (res.success && res.data) {
      const current = getLocalProjects();
      saveLocalProjects([res.data, ...current]);
      return res.data;
    }

    const newProject: Project = {
      id: `p-${Date.now()}`,
      workspaceId: wsId,
      key: data.key.toUpperCase(),
      name: data.name,
      description: data.description,
      status: data.status || 'planning',
      health: 'healthy',
      visibility: data.visibility || 'team',
      manager: data.manager || {
        name: 'Sarah Jenkins',
        email: 'pm@sprintflow.ai',
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100',
        role: 'Project Manager',
      },
      lead: data.lead || {
        name: 'Alex Rivera',
        email: 'lead@sprintflow.ai',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
        role: 'Team Leader',
      },
      startDate: data.startDate || new Date().toISOString().split('T')[0],
      endDate: data.endDate || new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0],
      objectives: data.objectives || [],
      activeSprint: 'Sprint 1',
      progress: 0,
      totalSprints: 6,
      membersCount: 1,
      members: [],
      totalTasks: 0,
      completedTasks: 0,
      pendingTasks: 0,
      overdueTasks: 0,
      updatedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      tags: data.tags || ['Agile'],
    };

    const current = getLocalProjects();
    saveLocalProjects([newProject, ...current]);
    return newProject;
  },

  async updateProject(id: string, updates: Partial<Project>): Promise<Project | undefined> {
    const res = await apiFetch<Project>(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });

    if (res.success && res.data) {
      const current = getLocalProjects().map((p) => (p.id === id ? res.data! : p));
      saveLocalProjects(current);
      return res.data;
    }

    const current = getLocalProjects();
    const idx = current.findIndex((p) => p.id === id);
    if (idx === -1) return undefined;

    const updated = { ...current[idx], ...updates, updatedAt: new Date().toISOString() };
    current[idx] = updated;
    saveLocalProjects(current);
    return updated;
  },

  async deleteProject(id: string): Promise<boolean> {
    const res = await apiFetch(`/projects/${id}`, { method: 'DELETE' });
    if (res.success) {
      const filtered = getLocalProjects().filter((p) => p.id !== id);
      saveLocalProjects(filtered);
      return true;
    }

    const current = getLocalProjects();
    const filtered = current.filter((p) => p.id !== id);
    saveLocalProjects(filtered);
    return true;
  },

  async archiveProject(id: string): Promise<Project | undefined> {
    const res = await this.updateProject(id, { status: 'archived' });
    return res;
  },


  async getProjectDashboard(id: string) {
    const res = await apiFetch<any>(`/projects/${id}/dashboard`);
    if (res.success && res.data) {
      return res.data;
    }

    const project = await this.getProjectById(id);
    if (!project) return null;

    return {
      project,
      metrics: {
        totalTasks: project.totalTasks || 0,
        completedTasks: project.completedTasks || 0,
        pendingTasks: project.pendingTasks || 0,
        overdueTasks: project.overdueTasks || 0,
        completionPct: project.progress || 0,
        activeSprint: project.activeSprint || 'Sprint 1',
        teamCount: project.members?.length || 1,
        daysRemaining: 14,
      },
      taskDistribution: [
        { status: 'Completed', count: project.completedTasks || 0, pct: 0, color: 'text-emerald-400 bg-emerald-500' },
        { status: 'In Progress', count: project.pendingTasks || 0, pct: 0, color: 'text-indigo-400 bg-indigo-500' },
        { status: 'To Do', count: 0, pct: 0, color: 'text-cyan-400 bg-cyan-500' },
      ],
      upcomingDeadlines: [],
      recentActivities: [],
      teamMembers: project.members || [],
    };
  },
};
