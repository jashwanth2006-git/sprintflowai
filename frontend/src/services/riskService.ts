import { apiFetch } from './apiClient';
import { workspaceService } from './workspaceService';

export interface ThreatSummary {
  totalActive: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  threatIndexScore: number;
  threatLevel: 'low' | 'medium' | 'high' | 'critical';
}

export const riskService = {
  async getRisks(workspaceId?: string) {
    const wsId = workspaceId || workspaceService.getActiveWorkspaceId();
    const res = await apiFetch<{ risks: any[]; threatSummary: ThreatSummary }>(`/risks?workspaceId=${wsId}`);
    return res.data;
  },

  async mitigateRisk(riskId: string) {
    const res = await apiFetch(`/risks/${riskId}/mitigate`, {
      method: 'PATCH',
    });
    return res.success;
  },

  async triggerAssessment(workspaceId?: string) {
    const wsId = workspaceId || workspaceService.getActiveWorkspaceId();
    const res = await apiFetch<{ message: string; threatScore: number; status: string }>(`/risks/assess`, {
      method: 'POST',
      body: JSON.stringify({ workspaceId: wsId }),
    });
    return res.data;
  },
};

