import { apiFetch } from './apiClient';

export interface UserStory {
  id: string;
  projectId: string;
  title: string;
  asA: string;
  iWant: string;
  soThat: string;
  acceptanceCriteria: string[];
  priority: 'urgent' | 'high' | 'medium' | 'low';
  storyPoints: number;
  status: 'draft' | 'backlog' | 'ready' | 'in_sprint' | 'completed';
  aiGenerated: boolean;
  createdAt: string;
  updatedAt: string;
}

export const userStoryService = {
  async getUserStories(projectId?: string, status?: string): Promise<UserStory[]> {
    const params = new URLSearchParams();
    if (projectId) params.set('projectId', projectId);
    if (status) params.set('status', status);

    const query = params.toString() ? `?${params.toString()}` : '';
    const res = await apiFetch<UserStory[]>(`/user-stories${query}`);
    return res.data || [];
  },

  async getUserStoryById(id: string): Promise<UserStory | null> {
    const res = await apiFetch<UserStory>(`/user-stories/${id}`);
    return res.data || null;
  },

  async createUserStory(story: Partial<UserStory>): Promise<UserStory | null> {
    const res = await apiFetch<UserStory>('/user-stories', {
      method: 'POST',
      body: JSON.stringify(story),
    });
    return res.data || null;
  },

  async updateUserStory(id: string, updates: Partial<UserStory>): Promise<UserStory | null> {
    const res = await apiFetch<UserStory>(`/user-stories/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    return res.data || null;
  },
};

