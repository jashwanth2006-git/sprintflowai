import { apiClient } from './apiClient';
import { 
  GithubIntegration, 
  GithubRepository, 
  GithubCommit, 
  GithubPullRequest 
} from '@/types';

export const githubService = {
  async connect(): Promise<{ authUrl: string; state: string }> {
    const res = await apiClient.get<{ authUrl: string; state: string }>('/github/connect');
    return res.data;
  },

  async getStatus(): Promise<{
    isConnected: boolean;
    integration: GithubIntegration | null;
    repositoriesCount: number;
    totalCommits: number;
    totalPullRequests: number;
  }> {
    const res = await apiClient.get<{
      isConnected: boolean;
      integration: GithubIntegration | null;
      repositoriesCount: number;
      totalCommits: number;
      totalPullRequests: number;
    }>('/github/status');
    return res.data;
  },

  async disconnect(): Promise<void> {
    await apiClient.post('/github/disconnect');
  },

  async getRepositories(projectId?: string): Promise<GithubRepository[]> {
    const query = projectId ? `?projectId=${projectId}` : '';
    const res = await apiClient.get<GithubRepository[]>(`/github/repositories${query}`);
    return res.data;
  },

  async importRepository(data: {
    name: string;
    fullName: string;
    htmlUrl?: string;
    description?: string;
    projectId?: string;
    defaultBranch?: string;
    language?: string;
  }): Promise<GithubRepository> {
    const res = await apiClient.post<GithubRepository>('/github/repositories', data);
    return res.data;
  },

  async removeRepository(id: string): Promise<void> {
    await apiClient.delete(`/github/repositories/${id}`);
  },

  async getCommits(params?: {
    repositoryId?: string;
    projectId?: string;
    taskId?: string;
    search?: string;
  }): Promise<GithubCommit[]> {
    const query = new URLSearchParams();
    if (params?.repositoryId) query.set('repositoryId', params.repositoryId);
    if (params?.projectId) query.set('projectId', params.projectId);
    if (params?.taskId) query.set('taskId', params.taskId);
    if (params?.search) query.set('search', params.search);

    const res = await apiClient.get<GithubCommit[]>(`/github/commits?${query.toString()}`);
    return res.data;
  },

  async getPullRequests(params?: {
    repositoryId?: string;
    state?: string;
    taskId?: string;
  }): Promise<GithubPullRequest[]> {
    const query = new URLSearchParams();
    if (params?.repositoryId) query.set('repositoryId', params.repositoryId);
    if (params?.state) query.set('state', params.state);
    if (params?.taskId) query.set('taskId', params.taskId);

    const res = await apiClient.get<GithubPullRequest[]>(`/github/pull-requests?${query.toString()}`);
    return res.data;
  },

  async getPullRequestById(id: string): Promise<GithubPullRequest> {
    const res = await apiClient.get<GithubPullRequest>(`/github/pull-requests/${id}`);
    return res.data;
  },

  /**
   * AI Code Review (Strictly advisory, never auto-merges)
   */
  async generateAiPrReview(id: string): Promise<GithubPullRequest> {
    const res = await apiClient.post<GithubPullRequest>(`/github/pull-requests/${id}/ai-review`);
    return res.data;
  },
};

