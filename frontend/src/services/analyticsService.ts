import { apiClient } from './apiClient';
import { 
  ExecutiveAnalytics, 
  ProjectAnalytics, 
  SprintAnalyticsBreakdown, 
  TeamAnalyticsData, 
  AnalyticsReport, 
  ScheduledReportConfig 
} from '@/types';

export const analyticsService = {
  async getExecutiveAnalytics(workspaceId?: string): Promise<ExecutiveAnalytics> {
    const query = workspaceId ? `?workspaceId=${workspaceId}` : '';
    const res = await apiClient.get<ExecutiveAnalytics>(`/analytics/executive${query}`);
    return res.data;
  },

  async getProjectAnalytics(projectId?: string): Promise<ProjectAnalytics> {
    const query = projectId ? `?projectId=${projectId}` : '';
    const res = await apiClient.get<ProjectAnalytics>(`/analytics/projects${query}`);
    return res.data;
  },

  async getSprintAnalytics(sprintId?: string): Promise<SprintAnalyticsBreakdown> {
    const query = sprintId ? `?sprintId=${sprintId}` : '';
    const res = await apiClient.get<SprintAnalyticsBreakdown>(`/analytics/sprints${query}`);
    return res.data;
  },

  async getTeamAnalytics(): Promise<TeamAnalyticsData[]> {
    const res = await apiClient.get<TeamAnalyticsData[]>('/analytics/team');
    return res.data;
  },

  async getProductivityAnalytics(): Promise<any> {
    const res = await apiClient.get<any>('/analytics/productivity');
    return res.data;
  },

  async getRiskAnalytics(): Promise<any> {
    const res = await apiClient.get<any>('/analytics/risks');
    return res.data;
  },

  async generateReport(data: {
    title: string;
    reportType: string;
    format?: string;
    periodStart?: string;
    periodEnd?: string;
    projectId?: string;
  }): Promise<AnalyticsReport> {
    const res = await apiClient.post<AnalyticsReport>('/analytics/reports/generate', data);
    return res.data;
  },

  async getReports(workspaceId?: string): Promise<AnalyticsReport[]> {
    const query = workspaceId ? `?workspaceId=${workspaceId}` : '';
    const res = await apiClient.get<AnalyticsReport[]>(`/analytics/reports${query}`);
    return res.data;
  },

  async getReportById(id: string): Promise<AnalyticsReport> {
    const res = await apiClient.get<AnalyticsReport>(`/analytics/reports/${id}`);
    return res.data;
  },

  async getScheduledReports(workspaceId?: string): Promise<ScheduledReportConfig[]> {
    const query = workspaceId ? `?workspaceId=${workspaceId}` : '';
    const res = await apiClient.get<ScheduledReportConfig[]>(`/analytics/scheduled${query}`);
    return res.data;
  },

  async createScheduledReport(data: Partial<ScheduledReportConfig>): Promise<ScheduledReportConfig> {
    const res = await apiClient.post<ScheduledReportConfig>('/analytics/scheduled', data);
    return res.data;
  },
};

