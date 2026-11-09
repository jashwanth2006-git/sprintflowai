import { apiFetch } from './apiClient';
import { workspaceService } from './workspaceService';

export interface AgentMetadata {
  id: string;
  name: string;
  role: string;
  status: string;
  lastRun: string;
  tasksCompleted: number;
  confidence: string;
  description: string;
  color: string;
  badgeColor: string;
}

export interface AgentExecutionRecord {
  id: string;
  workspaceId: string;
  projectId?: string;
  agentId: string;
  agentName: string;
  triggerSource: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  confidenceScore: number;
  executionDurationMs: number;
  inputPayload: any;
  outputPayload: any;
  createdAt: string;
  completedAt?: string;
}

export const aiAgentService = {
  async getCatalog(): Promise<AgentMetadata[]> {
    const res = await apiFetch<AgentMetadata[]>('/ai-agents/catalog');
    if (res.success && res.data) {
      return res.data;
    }
    // Fallback to default catalog
    return [
      {
        id: 'po',
        name: 'Product Owner Agent',
        role: 'Backlog Refinement & User Story Generation',
        status: 'Active & Listening',
        lastRun: '2 mins ago',
        tasksCompleted: 142,
        confidence: '98.4%',
        description: 'Automatically analyzes customer tickets, ranks user stories by ROI, and writes Gherkin acceptance criteria.',
        color: 'from-blue-600 to-indigo-600',
        badgeColor: 'border-blue-500/30 text-blue-400 bg-blue-500/10',
      },
      {
        id: 'sm',
        name: 'Scrum Master Agent',
        role: 'Standup Summarizer & Velocity Tracker',
        status: 'Active & Listening',
        lastRun: '15 mins ago',
        tasksCompleted: 310,
        confidence: '99.1%',
        description: 'Orchestrates daily standup audio/text summaries, tracks burndown velocity, and auto-assigns clear blockers.',
        color: 'from-indigo-600 to-purple-600',
        badgeColor: 'border-purple-500/30 text-purple-400 bg-purple-500/10',
      },
      {
        id: 'qa',
        name: 'QA Automation Agent',
        role: 'Test Case Generation & Regression Analysis',
        status: 'Active & Listening',
        lastRun: '1 hour ago',
        tasksCompleted: 420,
        confidence: '97.8%',
        description: 'Scans pull requests, generates end-to-end integration test scenarios, and checks regression coverage.',
        color: 'from-amber-600 to-orange-600',
        badgeColor: 'border-amber-500/30 text-amber-400 bg-amber-500/10',
      },
      {
        id: 'knowledge',
        name: 'Knowledge Agent (RAG)',
        role: 'Code & Documentation Knowledge Base',
        status: 'Active & Listening',
        lastRun: '5 mins ago',
        tasksCompleted: 890,
        confidence: '99.5%',
        description: 'Indexes codebase architecture, API endpoints, and team documentation for instant semantic retrieval.',
        color: 'from-cyan-600 to-blue-600',
        badgeColor: 'border-cyan-500/30 text-cyan-400 bg-cyan-500/10',
      },
      {
        id: 'meeting',
        name: 'Meeting & Voice Agent',
        role: 'Transcription & Action Item Extraction',
        status: 'Active & Listening',
        lastRun: '3 hours ago',
        tasksCompleted: 195,
        confidence: '96.9%',
        description: 'Transcribes Zoom & Google Meet calls, extracts key technical decisions, and posts Jira tickets automatically.',
        color: 'from-emerald-600 to-teal-600',
        badgeColor: 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10',
      },
      {
        id: 'risk',
        name: 'Risk Prediction Agent',
        role: 'Slippage Forecasting & Vulnerability Radar',
        status: 'Active & Listening',
        lastRun: '30 mins ago',
        tasksCompleted: 184,
        confidence: '95.2%',
        description: 'Predicts sprint delay risks, flags PR bottlenecks, and alerts project managers before deadlines slip.',
        color: 'from-rose-600 to-pink-600',
        badgeColor: 'border-rose-500/30 text-rose-400 bg-rose-500/10',
      },
    ];
  },

  async getExecutions(workspaceId?: string, agentId?: string): Promise<AgentExecutionRecord[]> {
    const wsId = workspaceId || workspaceService.getActiveWorkspaceId();
    const endpoint = `/ai-agents/executions?workspaceId=${wsId}${agentId ? `&agentId=${agentId}` : ''}`;
    const res = await apiFetch<AgentExecutionRecord[]>(endpoint);
    return res.data || [];
  },

  async executeAgent(
    agentId: string,
    inputPayload: any = {},
    projectId?: string
  ): Promise<AgentExecutionRecord | null> {
    const wsId = workspaceService.getActiveWorkspaceId();
    const res = await apiFetch<AgentExecutionRecord>('/ai-agents/execute', {
      method: 'POST',
      body: JSON.stringify({
        agentId,
        inputPayload,
        workspaceId: wsId,
        projectId,
        triggerSource: 'frontend_manual',
      }),
    });

    return res.data || null;
  },
};

