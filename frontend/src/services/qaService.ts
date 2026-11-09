import { apiFetch } from './apiClient';

export interface TestCase {
  id: string;
  projectId: string;
  taskId?: string;
  title: string;
  type: 'unit' | 'integration' | 'e2e' | 'regression' | 'security';
  steps: string[];
  expectedResult: string;
  status: 'passed' | 'failed' | 'blocked' | 'pending';
  automated: boolean;
  createdAt: string;
}

export interface QAMetrics {
  totalTestCases: number;
  passed: number;
  failed: number;
  pending: number;
  automated: number;
  passRate: string;
  openBugs: number;
  estimatedCoverage: string;
}

export const qaService = {
  async getTestCases(projectId?: string, status?: string): Promise<TestCase[]> {
    const params = new URLSearchParams();
    if (projectId) params.set('projectId', projectId);
    if (status) params.set('status', status);

    const query = params.toString() ? `?${params.toString()}` : '';
    const res = await apiFetch<TestCase[]>(`/qa/test-cases${query}`);
    return res.data || [];
  },

  async getTestCaseById(id: string): Promise<TestCase | null> {
    const res = await apiFetch<TestCase>(`/qa/test-cases/${id}`);
    return res.data || null;
  },

  async createTestCase(data: Partial<TestCase>): Promise<TestCase | null> {
    const res = await apiFetch<TestCase>('/qa/test-cases', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.data || null;
  },

  async updateTestCase(id: string, updates: Partial<TestCase>): Promise<TestCase | null> {
    const res = await apiFetch<TestCase>(`/qa/test-cases/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    return res.data || null;
  },

  async getQAMetrics(projectId?: string): Promise<QAMetrics> {
    const params = new URLSearchParams();
    if (projectId) params.set('projectId', projectId);

    const query = params.toString() ? `?${params.toString()}` : '';
    const res = await apiFetch<QAMetrics>(`/qa/metrics${query}`);
    return (
      res.data || {
        totalTestCases: 0,
        passed: 0,
        failed: 0,
        pending: 0,
        automated: 0,
        passRate: '100%',
        openBugs: 0,
        estimatedCoverage: '85%',
      }
    );
  },
};

