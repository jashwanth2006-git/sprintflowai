import { apiClient } from './apiClient';
import { 
  ClientDashboardData, 
  Deliverable, 
  ClientFeedback, 
  ChangeRequest, 
  StakeholderDiscussion 
} from '@/types';

export const clientService = {
  async getClientDashboardData(): Promise<ClientDashboardData> {
    const res = await apiClient.get<ClientDashboardData>('/client/dashboard');
    return res.data;
  },

  async getClientProjects(): Promise<any[]> {
    const res = await apiClient.get<any[]>('/client/projects');
    return res.data;
  },

  async getClientProjectById(id: string): Promise<any> {
    const res = await apiClient.get<any>(`/client/projects/${id}`);
    return res.data;
  },

  async getDeliverables(projectId?: string): Promise<Deliverable[]> {
    const query = projectId ? `?projectId=${projectId}` : '';
    const res = await apiClient.get<Deliverable[]>(`/client/deliverables${query}`);
    return res.data;
  },

  async approveDeliverable(id: string, feedback?: string): Promise<Deliverable> {
    const res = await apiClient.post<Deliverable>(`/client/deliverables/${id}/approve`, { feedback });
    return res.data;
  },

  async rejectDeliverable(id: string, feedback?: string): Promise<Deliverable> {
    const res = await apiClient.post<Deliverable>(`/client/deliverables/${id}/reject`, { feedback });
    return res.data;
  },

  async getFeedback(projectId?: string): Promise<ClientFeedback[]> {
    const query = projectId ? `?projectId=${projectId}` : '';
    const res = await apiClient.get<ClientFeedback[]>(`/client/feedback${query}`);
    return res.data;
  },

  async submitFeedback(data: {
    projectId?: string;
    deliverableId?: string;
    feedbackType?: string;
    subject: string;
    message: string;
    rating?: number;
  }): Promise<ClientFeedback> {
    const res = await apiClient.post<ClientFeedback>('/client/feedback', data);
    return res.data;
  },

  async getChangeRequests(projectId?: string): Promise<ChangeRequest[]> {
    const query = projectId ? `?projectId=${projectId}` : '';
    const res = await apiClient.get<ChangeRequest[]>(`/client/change-requests${query}`);
    return res.data;
  },

  async submitChangeRequest(data: {
    projectId?: string;
    title: string;
    description: string;
    impactUrgency?: string;
  }): Promise<ChangeRequest> {
    const res = await apiClient.post<ChangeRequest>('/client/change-requests', data);
    return res.data;
  },

  async getDiscussions(projectId?: string): Promise<StakeholderDiscussion[]> {
    const query = projectId ? `?projectId=${projectId}` : '';
    const res = await apiClient.get<StakeholderDiscussion[]>(`/client/discussions${query}`);
    return res.data;
  },

  async postDiscussion(data: {
    projectId?: string;
    topic: string;
    content: string;
  }): Promise<StakeholderDiscussion> {
    const res = await apiClient.post<StakeholderDiscussion>('/client/discussions', data);
    return res.data;
  },
};

