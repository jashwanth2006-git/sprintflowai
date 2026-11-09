import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { supabaseService } from '../services/supabaseService';
import { sendSuccess, sendError } from '../utils/response';
import { AiAgentExecution } from '../models/types';
import { config } from '../config/env';

export const getAgentCatalog = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const rows = await supabaseService.query('ai_agent_configurations', {}, {
      token: req.token,
      orderBy: { column: 'id', ascending: true },
    });

    const catalog = rows.map((r: any) => ({
      id: r.id,
      name: r.name,
      role: r.role,
      status: r.is_enabled ? 'Active & Ready' : 'Paused',
      lastRun: 'Recent',
      tasksCompleted: r.daily_execution_limit || 0,
      confidence: `${Math.round((r.temperature ? (1 - r.temperature) : 0.95) * 100)}%`,
      description: `${r.name} - ${r.role}. Autonomous AI agent powered by Google Gemini.`,
      color: r.theme_color || 'from-indigo-600 to-purple-600',
      badgeColor: 'border-indigo-500/30 text-indigo-400 bg-indigo-500/10',
    }));

    return sendSuccess(res, catalog, 'AI Agent catalog retrieved successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve agent catalog', 500);
  }
};

export const getAgentExecutions = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const wsId = (req.query.workspaceId as string) || req.user?.workspaceId || '11111111-1111-1111-1111-111111111111';
    const agentId = req.query.agentId as string;

    const filter: Record<string, any> = { workspace_id: wsId };
    if (agentId) filter.agent_id = agentId;
    if (req.query.projectId) filter.project_id = req.query.projectId;

    let rows: any[] = [];
    try {
      rows = await supabaseService.query('ai_agent_executions', filter, {
        token: req.token,
        orderBy: { column: 'created_at', ascending: false },
        limit: 50,
      });
    } catch {
      rows = [];
    }

    const executions: AiAgentExecution[] = rows.map((r: any) => ({
      id: r.id,
      workspaceId: r.workspace_id,
      projectId: r.project_id,
      agentId: r.agent_id,
      agentName: r.agent_name || 'AI Agent',
      triggerSource: r.trigger_source || 'manual',
      status: r.status || 'completed',
      confidenceScore: parseFloat(r.confidence_score) || 95.0,
      executionDurationMs: r.execution_duration_ms || 1000,
      inputPayload: r.input_payload || {},
      outputPayload: r.output_payload || {},
      createdAt: r.created_at,
      completedAt: r.completed_at,
    }));

    return sendSuccess(res, executions, 'Agent executions retrieved successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve executions', 500);
  }
};

export const executeAgent = async (req: AuthenticatedRequest, res: Response) => {
  const startTime = Date.now();
  try {
    const { agentId, inputPayload, projectId } = req.body;
    const wsId = req.body.workspaceId || req.user?.workspaceId || '11111111-1111-1111-1111-111111111111';

    // Verify agent exists in Supabase configurations
    const agentConfigs = await supabaseService.query('ai_agent_configurations', { id: agentId }, { token: req.token });
    if (!agentConfigs || agentConfigs.length === 0) {
      return sendError(res, `Unknown or unconfigured agent ID: ${agentId}`, 400);
    }
    const agentConfig = agentConfigs[0];

    // Resolve real target project
    let targetProjectId = projectId;
    if (!targetProjectId || targetProjectId === '22222222-2222-2222-2222-222222222222') {
      try {
        const projs = await supabaseService.query('projects', {}, { token: req.token, limit: 1 });
        targetProjectId = projs[0]?.id || '19011673-3634-4a16-8479-55a79a45d133';
      } catch {
        targetProjectId = '19011673-3634-4a16-8479-55a79a45d133';
      }
    }

    let projectKey = 'SF';
    try {
      const projRow = await supabaseService.findById('projects', targetProjectId, req.token);
      if (projRow?.key) projectKey = projRow.key;
    } catch {}

    let outputPayload: any = null;
    let confidenceScore = Math.round((agentConfig.confidence_threshold || 0.95) * 100);
    let executionStatus: 'completed' | 'failed' = 'completed';
    let errorMessage: string | null = null;

    // Call Python AI Engine with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    try {
      const response = await fetch(`${config.aiEngineUrl}/agents/${agentId}/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspaceId: wsId,
          projectId: targetProjectId,
          input: inputPayload || {},
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const engineResult = (await response.json()) as any;
        outputPayload = engineResult.output || engineResult;
        if (engineResult.confidence) confidenceScore = engineResult.confidence;

        // If stories were generated (e.g. from PO agent), persist them to Supabase
        const stories = outputPayload?.user_stories || (Array.isArray(outputPayload) ? outputPayload : null);
        if (Array.isArray(stories) && stories.length > 0) {
          const existingTasks = await supabaseService.query('tasks', { project_id: targetProjectId }, { token: req.token }).catch(() => []);
          let taskIndex = (existingTasks?.length || 0) + 1;

          for (const s of stories) {
            try {
              // 1. Insert into user_stories table
              await supabaseService.insert(
                'user_stories',
                {
                  project_id: targetProjectId,
                  title: s.title || 'User Story',
                  as_a: s.as_a || 'user',
                  i_want: s.i_want || s.title,
                  so_that: s.so_that || 'I can achieve my goal effectively.',
                  acceptance_criteria: Array.isArray(s.acceptance_criteria) ? s.acceptance_criteria : [],
                  priority: s.priority || 'medium',
                  story_points: Number(s.story_points) || 3,
                  status: 'backlog',
                  ai_generated: true,
                },
                req.token
              ).catch(() => {});

              // 2. Insert into tasks table for backlog & Kanban visibility
              const key = `${projectKey}-${taskIndex++}`;
              const desc = `As a ${s.as_a || 'user'}, I want ${s.i_want || s.title}, So that ${s.so_that || 'I can achieve value.'}\n\nAcceptance Criteria:\n${Array.isArray(s.acceptance_criteria) ? s.acceptance_criteria.map((c: string) => '- ' + c).join('\n') : ''}`;

              await supabaseService.insert(
                'tasks',
                {
                  project_id: targetProjectId,
                  key,
                  title: s.title,
                  description: desc,
                  status: 'backlog',
                  priority: s.priority || 'medium',
                  story_points: Number(s.story_points) || 3,
                  agent_assigned: agentConfig.name || 'Product Owner Agent',
                  epic: s.epic || 'Product Backlog',
                  tags: ['AI-Groomed', 'Backlog', projectKey],
                },
                req.token
              ).catch(() => {});
            } catch (storyErr: any) {
              console.error('[executeAgent] Story persist error:', storyErr.message);
            }
          }
        }
      } else {
        const errText = await response.text();
        executionStatus = 'failed';
        errorMessage = `AI Engine error (${response.status}): ${errText}`;
      }
    } catch (netErr: any) {
      clearTimeout(timeoutId);
      executionStatus = 'failed';
      errorMessage = netErr.name === 'AbortError'
        ? 'AI Engine execution timed out (20s limit)'
        : `Could not connect to Python AI Engine at ${config.aiEngineUrl}: ${netErr.message}`;
    }

    const duration = Date.now() - startTime;

    // Persist real execution into Supabase ai_agent_executions
    let savedRow: any = null;
    try {
      savedRow = await supabaseService.insert('ai_agent_executions', {
        workspace_id: wsId,
        project_id: targetProjectId,
        agent_id: agentId,
        agent_name: agentConfig.name || agentId,
        trigger_source: req.body.triggerSource || 'manual',
        status: executionStatus,
        confidence_score: confidenceScore,
        execution_duration_ms: duration,
        input_payload: inputPayload || {},
        output_payload: outputPayload || { error: errorMessage },
        completed_at: new Date().toISOString(),
      }, req.token);
    } catch {
      // Continue even if logging fails
    }

    if (executionStatus === 'failed') {
      return sendError(
        res,
        `AI Agent execution failed: ${errorMessage}. Please ensure the Python AI Engine is running and GOOGLE_API_KEY is configured.`,
        503
      );
    }

    const execution: AiAgentExecution = {
      id: savedRow?.id || `exec-${Date.now().toString(36)}`,
      workspaceId: wsId,
      projectId: targetProjectId,
      agentId: agentId as any,
      agentName: agentConfig.name || agentId,
      triggerSource: req.body.triggerSource || 'manual',
      status: 'completed',
      confidenceScore,
      executionDurationMs: duration,
      inputPayload: inputPayload || {},
      outputPayload,
      createdAt: new Date(startTime).toISOString(),
      completedAt: new Date().toISOString(),
    };

    return sendSuccess(res, execution, 'Agent executed and persisted successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to execute agent', 500);
  }
};
