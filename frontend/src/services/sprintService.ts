import {
  Sprint,
  SprintStandup,
  SprintRetrospective,
  SprintPlanningRecommendation,
} from '@/types';
import { apiFetch } from './apiClient';

export interface SprintAnalyticsData {
  sprintId: string;
  sprintName: string;
  plannedStoryPoints: number;
  completedStoryPoints: number;
  completionRatePct: number;
  historicalVelocity: number;
  currentForecastVelocity: number;
  predictabilityScore: number;
  carryoverTasksCount: number;
  capacityUtilizationPct: number;
  burndown: { day: string; ideal: number; actual: number }[];
}

export const sprintService = {
  async getSprints(projectId?: string): Promise<Sprint[]> {
    const query =
      projectId && projectId !== '22222222-2222-2222-2222-222222222222'
        ? `?projectId=${projectId}`
        : '';
    const res = await apiFetch<Sprint[]>(`/sprints${query}`);
    return res.data || [];
  },

  async getSprintById(id: string): Promise<Sprint | null> {
    const res = await apiFetch<Sprint>(`/sprints/${id}`);
    return res.data || null;
  },

  async createSprint(data: {
    projectId: string;
    name: string;
    goal: string;
    startDate: string;
    endDate: string;
    totalPoints: number;
  }): Promise<Sprint | null> {
    const res = await apiFetch<Sprint>('/sprints', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.data || null;
  },

  async updateSprint(id: string, updates: Partial<Sprint>): Promise<Sprint | null> {
    const res = await apiFetch<Sprint>(`/sprints/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    return res.data || null;
  },

  async startSprint(id: string): Promise<Sprint | null> {
    const res = await apiFetch<Sprint>(`/sprints/${id}/start`, {
      method: 'POST',
    });
    return res.data || null;
  },

  async completeSprint(id: string): Promise<{ sprint: Sprint; retrospective: SprintRetrospective } | null> {
    const res = await apiFetch<{ sprint: Sprint; retrospective: SprintRetrospective }>(`/sprints/${id}/complete`, {
      method: 'POST',
    });
    return res.data || null;
  },

  // Module 2: AI Sprint Planning
  async planSprintWithAi(sprintId: string): Promise<SprintPlanningRecommendation | null> {
    const res = await apiFetch<SprintPlanningRecommendation>(`/sprints/${sprintId}/plan`, {
      method: 'POST',
    });
    return res.data || null;
  },

  async commitSprintPlan(sprintId: string, goal: string, totalPoints: number): Promise<Sprint | null> {
    const res = await apiFetch<Sprint>(`/sprints/${sprintId}/plan/commit`, {
      method: 'POST',
      body: JSON.stringify({ goal, totalPoints }),
    });
    return res.data || null;
  },

  // Module 5: Sprint Analytics
  async getSprintAnalytics(sprintId: string): Promise<SprintAnalyticsData | null> {
    const res = await apiFetch<SprintAnalyticsData>(`/sprints/${sprintId}/analytics`);
    return res.data || null;
  },

  // Module 3: Daily Standup
  async submitStandup(
    sprintId: string,
    yesterdayWork: string,
    todayWork: string,
    blockers = ''
  ): Promise<SprintStandup | null> {
    const res = await apiFetch<SprintStandup>(`/sprints/${sprintId}/standups`, {
      method: 'POST',
      body: JSON.stringify({ yesterdayWork, todayWork, blockers }),
    });
    return res.data || null;
  },

  async getSprintStandups(sprintId: string): Promise<SprintStandup[]> {
    const res = await apiFetch<SprintStandup[]>(`/sprints/${sprintId}/standups`);
    return res.data || [];
  },

  // Module 4: Sprint Retrospective
  async getSprintRetrospective(sprintId: string): Promise<SprintRetrospective | null> {
    const res = await apiFetch<SprintRetrospective>(`/sprints/${sprintId}/retrospective`);
    return res.data || null;
  },

  async updateRetrospective(
    sprintId: string,
    updates: Partial<SprintRetrospective>
  ): Promise<SprintRetrospective | null> {
    const res = await apiFetch<SprintRetrospective>(`/sprints/${sprintId}/retrospective`, {
      method: 'POST',
      body: JSON.stringify(updates),
    });
    return res.data || null;
  },

  async approveRetrospective(sprintId: string): Promise<SprintRetrospective | null> {
    const res = await apiFetch<SprintRetrospective>(`/sprints/${sprintId}/retrospective/approve`, {
      method: 'PATCH',
    });
    return res.data || null;
  },
};

