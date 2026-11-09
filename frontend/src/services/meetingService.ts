import { apiClient } from './apiClient';
import { 
  Meeting, 
  MeetingSummary, 
  MeetingActionItem, 
  MeetingAnalyticsOverview 
} from '@/types';

export const meetingService = {
  async getMeetings(params?: {
    workspaceId?: string;
    projectId?: string;
    meetingType?: string;
    status?: string;
    search?: string;
  }): Promise<Meeting[]> {
    const query = new URLSearchParams();
    if (params?.workspaceId) query.set('workspaceId', params.workspaceId);
    if (params?.projectId) query.set('projectId', params.projectId);
    if (params?.meetingType) query.set('meetingType', params.meetingType);
    if (params?.status) query.set('status', params.status);
    if (params?.search) query.set('search', params.search);

    const res = await apiClient.get<Meeting[]>(`/meetings?${query.toString()}`);
    return res.data;
  },

  async getMeetingById(id: string): Promise<Meeting> {
    const res = await apiClient.get<Meeting>(`/meetings/${id}`);
    return res.data;
  },

  async createMeeting(data: Partial<Meeting>): Promise<Meeting> {
    const res = await apiClient.post<Meeting>('/meetings', data);
    return res.data;
  },

  async updateMeeting(id: string, data: Partial<Meeting>): Promise<Meeting> {
    const res = await apiClient.put<Meeting>(`/meetings/${id}`, data);
    return res.data;
  },

  async deleteMeeting(id: string): Promise<void> {
    await apiClient.delete(`/meetings/${id}`);
  },

  async uploadArtifact(id: string, data: {
    fileName?: string;
    fileUrl?: string;
    fileSizeBytes?: number;
    durationSeconds?: number;
    mimeType?: string;
    rawTranscript?: string;
  }): Promise<any> {
    const res = await apiClient.post<any>(`/meetings/${id}/upload`, data);
    return res.data;
  },

  async processWithAI(id: string, transcript?: string): Promise<{
    meeting: Meeting;
    summary: MeetingSummary;
    decisions: any[];
    actionItems: MeetingActionItem[];
  }> {
    const res = await apiClient.post<{
      meeting: Meeting;
      summary: MeetingSummary;
      decisions: any[];
      actionItems: MeetingActionItem[];
    }>(`/meetings/${id}/process`, { transcript });
    return res.data;
  },

  async getSummary(id: string): Promise<MeetingSummary> {
    const res = await apiClient.get<MeetingSummary>(`/meetings/${id}/summary`);
    return res.data;
  },

  async getActionItems(id: string): Promise<MeetingActionItem[]> {
    const res = await apiClient.get<MeetingActionItem[]>(`/meetings/${id}/action-items`);
    return res.data;
  },

  /**
   * Human Approval Gate: Converts an AI-recommended action item into a real backlog task.
   */
  async approveActionItem(id: string, actionId: string): Promise<{
    actionItem: MeetingActionItem;
    createdTask: any;
  }> {
    const res = await apiClient.post<{
      actionItem: MeetingActionItem;
      createdTask: any;
    }>(`/meetings/${id}/action-items/${actionId}/approve`);
    return res.data;
  },

  async getAnalytics(workspaceId?: string): Promise<MeetingAnalyticsOverview> {
    const query = workspaceId ? `?workspaceId=${workspaceId}` : '';
    const res = await apiClient.get<MeetingAnalyticsOverview>(`/meetings/analytics/overview${query}`);
    return res.data;
  },
};
