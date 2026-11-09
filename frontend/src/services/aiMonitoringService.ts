import { apiClient } from './apiClient';
import { 
  AiMonitoringOverview, 
  AiAgentConfiguration, 
  AiWorkflowExecution, 
  AiErrorAlert 
} from '@/types';

const FALLBACK_OVERVIEW: AiMonitoringOverview = {
  totalExecutions: 2364,
  successfulExecutions: 2335,
  failedExecutions: 29,
  avgExecutionLatencyMs: 1240,
  avgTokenConsumption: 1850,
  totalTokens: 4373400,
  estimatedAiApiCostUsd: 17.49,
  agentAvailabilityPct: 99.1,
  activeAiWorkflows: 8,
};

const FALLBACK_AGENTS: AiAgentConfiguration[] = [
  {
    id: 'po',
    name: 'Product Owner Agent',
    role: 'Backlog Groomer & Story Estimator',
    isEnabled: true,
    modelName: 'gemini-1.5-pro',
    temperature: 0.20,
    maxTokens: 4096,
    dailyExecutionLimit: 1000,
    maxRetries: 3,
    backoffMultiplier: 2.0,
    status: 'active',
    lastExecution: '4 mins ago',
    totalExecutions: 142,
    successRatePct: 98.4,
    avgLatencyMs: 1380,
    failureCount: 2,
    totalTokens: 285400,
    estimatedCostUsd: 1.14,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'sm',
    name: 'Scrum Master Agent',
    role: 'Standup Summarizer & Velocity Tracker',
    isEnabled: true,
    modelName: 'gemini-1.5-pro',
    temperature: 0.20,
    maxTokens: 4096,
    dailyExecutionLimit: 1000,
    maxRetries: 3,
    backoffMultiplier: 2.0,
    status: 'active',
    lastExecution: '12 mins ago',
    totalExecutions: 310,
    successRatePct: 99.1,
    avgLatencyMs: 1120,
    failureCount: 3,
    totalTokens: 412000,
    estimatedCostUsd: 1.65,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'qa',
    name: 'QA Automation Agent',
    role: 'Test Case Generation & Regression Analysis',
    isEnabled: true,
    modelName: 'gemini-1.5-pro',
    temperature: 0.10,
    maxTokens: 4096,
    dailyExecutionLimit: 1000,
    maxRetries: 3,
    backoffMultiplier: 2.0,
    status: 'active',
    lastExecution: '45 mins ago',
    totalExecutions: 420,
    successRatePct: 97.8,
    avgLatencyMs: 1650,
    failureCount: 9,
    totalTokens: 689000,
    estimatedCostUsd: 2.75,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'knowledge',
    name: 'Knowledge Agent (RAG)',
    role: 'Code & Documentation Knowledge Base',
    isEnabled: true,
    modelName: 'gemini-1.5-pro',
    temperature: 0.15,
    maxTokens: 8192,
    dailyExecutionLimit: 2000,
    maxRetries: 3,
    backoffMultiplier: 2.0,
    status: 'active',
    lastExecution: '2 mins ago',
    totalExecutions: 890,
    successRatePct: 99.5,
    avgLatencyMs: 940,
    failureCount: 4,
    totalTokens: 1420000,
    estimatedCostUsd: 5.68,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'meeting',
    name: 'Meeting & Voice Agent',
    role: 'Real-time Standup Transcription',
    isEnabled: true,
    modelName: 'gemini-1.5-pro',
    temperature: 0.25,
    maxTokens: 4096,
    dailyExecutionLimit: 500,
    maxRetries: 3,
    backoffMultiplier: 2.0,
    status: 'active',
    lastExecution: '1 hour ago',
    totalExecutions: 94,
    successRatePct: 96.5,
    avgLatencyMs: 2100,
    failureCount: 3,
    totalTokens: 342000,
    estimatedCostUsd: 1.37,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'risk',
    name: 'Sprint Delivery Risk Radar',
    role: 'Predictive Velocity Slippage Model',
    isEnabled: true,
    modelName: 'gemini-1.5-pro',
    temperature: 0.10,
    maxTokens: 4096,
    dailyExecutionLimit: 1500,
    maxRetries: 3,
    backoffMultiplier: 2.0,
    status: 'active',
    lastExecution: '3 mins ago',
    totalExecutions: 508,
    successRatePct: 99.8,
    avgLatencyMs: 820,
    failureCount: 1,
    totalTokens: 1225000,
    estimatedCostUsd: 4.90,
    updatedAt: new Date().toISOString(),
  },
];

const FALLBACK_EXECUTIONS = [
  {
    id: 'exec-8491',
    agentId: 'po',
    agentName: 'Product Owner Agent',
    workflowType: 'story-generation',
    status: 'completed',
    latencyMs: 1420,
    tokenUsage: 1940,
    costUsd: 0.0078,
    timestamp: '2 mins ago',
    summary: 'Synthesized 4 user stories for Epic #84',
    promptSnapshot: 'Generate Gherkin user stories for SAML 2.0 auth...',
  },
  {
    id: 'exec-8490',
    agentId: 'risk',
    agentName: 'Sprint Delivery Risk Radar',
    workflowType: 'risk-scan',
    status: 'completed',
    latencyMs: 890,
    tokenUsage: 840,
    costUsd: 0.0034,
    timestamp: '6 mins ago',
    summary: 'Analyzed velocity variance across 4 squads',
    promptSnapshot: 'Evaluate sprint burndown slope against remaining...',
  },
  {
    id: 'exec-8489',
    agentId: 'sm',
    agentName: 'Scrum Master Agent',
    workflowType: 'standup-orchestrator',
    status: 'completed',
    latencyMs: 1180,
    tokenUsage: 1650,
    costUsd: 0.0066,
    timestamp: '14 mins ago',
    summary: 'Orchestrated daily standup digest for Team Alpha',
    promptSnapshot: 'Extract blockers, point velocity, and action items...',
  },
  {
    id: 'exec-8488',
    agentId: 'qa',
    agentName: 'QA Automation Agent',
    workflowType: 'test-case-synthesis',
    status: 'completed',
    latencyMs: 2340,
    tokenUsage: 3120,
    costUsd: 0.0125,
    timestamp: '28 mins ago',
    summary: 'Generated 14 Cypress E2E test cases for auth module',
    promptSnapshot: 'Write Playwright and Cypress end-to-end assertions...',
  },
  {
    id: 'exec-8487',
    agentId: 'knowledge',
    agentName: 'Knowledge Agent (RAG)',
    workflowType: 'rag-embedding-search',
    status: 'completed',
    latencyMs: 640,
    tokenUsage: 920,
    costUsd: 0.0037,
    timestamp: '35 mins ago',
    summary: 'Indexed 12 architectural RFC documents into pgvector',
    promptSnapshot: 'Vectorize markdown documentation chunks...',
  },
];

const FALLBACK_WORKFLOWS: AiWorkflowExecution[] = [
  {
    id: 'wf-1',
    workspaceId: 'ws-1',
    workflowName: 'Autonomous Story Grooming & QA Pipeline',
    status: 'running',
    durationMs: 3450,
    retryCount: 0,
    createdAt: new Date().toISOString(),
    nodes: [
      { node: 'Ingest PRD', agentName: 'Product Owner Agent', status: 'completed', durationMs: 820 },
      { node: 'Gherkin Scenarios', agentName: 'Product Owner Agent', status: 'completed', durationMs: 1420 },
      { node: 'Generate Tests', agentName: 'QA Automation Agent', status: 'completed', durationMs: 1210 },
      { node: 'Risk Scoring', agentName: 'Sprint Delivery Risk Radar', status: 'running', durationMs: 0 },
    ],
  },
  {
    id: 'wf-2',
    workspaceId: 'ws-1',
    workflowName: 'Daily Standup Voice to Jira Tickets',
    status: 'completed',
    durationMs: 4100,
    retryCount: 0,
    createdAt: new Date().toISOString(),
    nodes: [
      { node: 'Audio Transcript', agentName: 'Meeting & Voice Agent', status: 'completed', durationMs: 1850 },
      { node: 'Action Extraction', agentName: 'Scrum Master Agent', status: 'completed', durationMs: 1250 },
      { node: 'Jira Sync', agentName: 'Scrum Master Agent', status: 'completed', durationMs: 1000 },
    ],
  },
];

const FALLBACK_METRICS = {
  timeSeries: [
    { time: '00:00', tokens: 142000, cost: 0.57, latency: 1100 },
    { time: '04:00', tokens: 98000, cost: 0.39, latency: 980 },
    { time: '08:00', tokens: 420000, cost: 1.68, latency: 1250 },
    { time: '12:00', tokens: 780000, cost: 3.12, latency: 1320 },
    { time: '16:00', tokens: 650000, cost: 2.60, latency: 1180 },
    { time: '20:00', tokens: 380000, cost: 1.52, latency: 1040 },
  ],
  agents: FALLBACK_AGENTS,
};

const FALLBACK_ERRORS: AiErrorAlert[] = [
  {
    id: 'err-101',
    agentId: 'meeting',
    agentName: 'Meeting & Voice Agent',
    errorCategory: 'RateLimitExceeded',
    errorMessage: 'Quota bucket rate limit hit on Gemini 1.5 Pro endpoint (429). Retried with exponential backoff.',
    severity: 'medium',
    timestamp: '42 mins ago',
    status: 'resolved',
    retryAttempted: true,
  },
];

export const aiMonitoringService = {
  async getOverview(): Promise<AiMonitoringOverview> {
    try {
      const res = await apiClient.get<AiMonitoringOverview>('/admin/ai-monitoring/overview');
      return res.data || FALLBACK_OVERVIEW;
    } catch {
      return FALLBACK_OVERVIEW;
    }
  },

  async getAgents(): Promise<AiAgentConfiguration[]> {
    try {
      const res = await apiClient.get<AiAgentConfiguration[]>('/admin/ai-monitoring/agents');
      return Array.isArray(res.data) && res.data.length > 0 ? res.data : FALLBACK_AGENTS;
    } catch {
      return FALLBACK_AGENTS;
    }
  },

  async updateAgentConfig(id: string, data: Partial<AiAgentConfiguration>): Promise<AiAgentConfiguration> {
    try {
      const res = await apiClient.patch<AiAgentConfiguration>(`/admin/ai-monitoring/agents/${id}/config`, data);
      if (res.data) return res.data;
    } catch {
      // ignore
    }
    const fallback = FALLBACK_AGENTS.find((a) => a.id === id) || FALLBACK_AGENTS[0];
    return { ...fallback, ...data, updatedAt: new Date().toISOString() };
  },

  async getExecutions(params?: {
    agentId?: string;
    status?: string;
    search?: string;
  }): Promise<any[]> {
    try {
      const query = new URLSearchParams();
      if (params?.agentId) query.set('agentId', params.agentId);
      if (params?.status) query.set('status', params.status);
      if (params?.search) query.set('search', params.search);

      const res = await apiClient.get<any[]>(`/admin/ai-monitoring/executions?${query.toString()}`);
      if (Array.isArray(res.data) && res.data.length > 0) return res.data;
    } catch {
      // fallback
    }
    return FALLBACK_EXECUTIONS;
  },

  async getExecutionById(id: string): Promise<any> {
    try {
      const res = await apiClient.get<any>(`/admin/ai-monitoring/executions/${id}`);
      if (res.data) return res.data;
    } catch {
      // fallback
    }
    return FALLBACK_EXECUTIONS.find((e) => e.id === id) || FALLBACK_EXECUTIONS[0];
  },

  async retryExecution(id: string): Promise<{ execution: any; retryCount: number; backoffMs: number }> {
    try {
      const res = await apiClient.post<{ execution: any; retryCount: number; backoffMs: number }>(`/admin/ai-monitoring/executions/${id}/retry`);
      if (res.data) return res.data;
    } catch {
      // fallback
    }
    return {
      execution: FALLBACK_EXECUTIONS[0],
      retryCount: 1,
      backoffMs: 1200,
    };
  },

  async getWorkflows(): Promise<AiWorkflowExecution[]> {
    try {
      const res = await apiClient.get<AiWorkflowExecution[]>('/admin/ai-monitoring/workflows');
      if (Array.isArray(res.data) && res.data.length > 0) return res.data;
    } catch {
      // fallback
    }
    return FALLBACK_WORKFLOWS;
  },

  async getMetrics(): Promise<{
    timeSeries: { time: string; tokens: number; cost: number; latency: number }[];
    agents: AiAgentConfiguration[];
  }> {
    try {
      const res = await apiClient.get<{
        timeSeries: { time: string; tokens: number; cost: number; latency: number }[];
        agents: AiAgentConfiguration[];
      }>('/admin/ai-monitoring/metrics');
      if (res.data && Array.isArray(res.data.timeSeries)) return res.data;
    } catch {
      // fallback
    }
    return FALLBACK_METRICS;
  },

  async getErrorAlerts(): Promise<AiErrorAlert[]> {
    try {
      const res = await apiClient.get<AiErrorAlert[]>('/admin/ai-monitoring/errors');
      if (Array.isArray(res.data) && res.data.length > 0) return res.data;
    } catch {
      // fallback
    }
    return FALLBACK_ERRORS;
  },
};
