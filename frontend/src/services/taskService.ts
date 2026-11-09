import { TaskItem, TaskStatus, TaskComment } from '@/types';
import { apiFetch } from './apiClient';
import { aiAgentService } from './aiAgentService';

export const taskService = {
  async getTasks(projectId?: string, sprintId?: string): Promise<TaskItem[]> {
    const query = new URLSearchParams();
    if (projectId && projectId !== '22222222-2222-2222-2222-222222222222') {
      query.append('projectId', projectId);
    }
    if (sprintId) query.append('sprintId', sprintId);

    const queryString = query.toString();
    const res = await apiFetch<TaskItem[]>(`/tasks${queryString ? `?${queryString}` : ''}`);
    if (res.success && res.data) {
      return res.data;
    }
    return [];
  },

  async getTaskById(id: string): Promise<TaskItem | null> {
    const res = await apiFetch<TaskItem>(`/tasks/${id}`);
    return res.data || null;
  },

  async createTask(data: Partial<TaskItem> & { projectId: string; title: string }): Promise<TaskItem | null> {
    const res = await apiFetch<TaskItem>('/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.data || null;
  },

  async updateTask(id: string, updates: Partial<TaskItem>): Promise<TaskItem | null> {
    const res = await apiFetch<TaskItem>(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    return res.data || null;
  },

  async updateTaskStatus(id: string, status: TaskStatus): Promise<TaskItem | null> {
    const res = await apiFetch<TaskItem>(`/tasks/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    return res.data || null;
  },

  async deleteTask(id: string): Promise<boolean> {
    const res = await apiFetch(`/tasks/${id}`, {
      method: 'DELETE',
    });
    return res.success;
  },

  async getComments(taskId: string): Promise<TaskComment[]> {
    const res = await apiFetch<TaskComment[]>(`/tasks/${taskId}/comments`);
    return res.data || [];
  },

  async addComment(
    taskId: string,
    content: string,
    authorType: 'user' | 'ai_agent' = 'user',
    agentName?: string
  ): Promise<TaskComment | null> {
    const res = await apiFetch<TaskComment>(`/tasks/${taskId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content, authorType, agentName }),
    });
    return res.data || null;
  },

  /**
   * AI-Powered Assistance Calling Railway AI Engine
   */
  async requestAiTaskAssistance(
    task: TaskItem,
    agentId: 'po' | 'sm' | 'risk',
    action: 'refine_description' | 'generate_acceptance_criteria' | 'recommend_points' | 'detect_blockers' | 'assess_slippage'
  ): Promise<any> {
    const result = await aiAgentService.executeAgent(agentId, {
      action,
      task: {
        id: task.id,
        key: task.key,
        title: task.title,
        description: task.description,
        status: task.status,
        storyPoints: task.storyPoints,
        priority: task.priority,
      },
    }, task.projectId);

    return result?.outputPayload || null;
  },
};

