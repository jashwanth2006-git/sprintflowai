import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { supabaseService } from '../services/supabaseService';
import { sendSuccess, sendError } from '../utils/response';
import { ProjectStatus } from '../models/types';
import { mapProjectFromDb, toSnake } from '../utils/dbMappers';
import { config } from '../config/env';
import { aiPersistenceService } from '../services/aiPersistenceService';

/**
 * Executes the full LangGraph AI autonomous project initialization workflow
 * and bridges all generated artifacts directly into Supabase PostgreSQL.
 */
export async function triggerAiProjectInitialization(
  projectRow: any,
  workspaceId: string,
  userToken?: string,
  metadata?: { techStack?: string; targetAudience?: string; constraints?: string }
): Promise<any> {
  const startTime = Date.now();
  console.log(`[ProjectController] 🚀 Triggering autonomous LangGraph AI Project Initialization for ${projectRow.key} (${projectRow.id})`);

  try {
    const payload = {
      workspaceId,
      projectId: projectRow.id,
      workflowType: 'project_initialization',
      input: {
        name: projectRow.name,
        key: projectRow.key,
        description: projectRow.description || 'Enterprise agile project workspace.',
        objectives: Array.isArray(projectRow.objectives) ? projectRow.objectives : [],
        tags: Array.isArray(projectRow.tags) ? projectRow.tags : [],
        tech_stack: metadata?.techStack || 'Next.js 16, TypeScript, Supabase PostgreSQL, Tailwind CSS, Express Node.js',
        target_audience: metadata?.targetAudience || 'Enterprise agile cross-functional development teams',
        deadlines: projectRow.end_date || 'In 90 days',
        constraints: metadata?.constraints || 'Enterprise security, high availability, responsive modern UX',
      },
    };

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 90000);

    const response = await fetch(`${config.aiEngineUrl}/orchestrator/project-initialization`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const errText = await response.text();
      console.error(`[ProjectController] AI Engine returned error ${response.status}:`, errText);
      return { status: 'failed', error: errText };
    }

    const result = (await response.json()) as any;
    console.log(`[ProjectController] AI Engine completed in ${Date.now() - startTime}ms with status: ${result.status}`);

    if (result.artifacts) {
      const persistence = await aiPersistenceService.persistProjectInitialization(
        projectRow.id,
        workspaceId,
        projectRow.key,
        {
          ...result.artifacts,
          agent_executions: result.nodes_executed || result.history || [],
        },
        userToken
      );
      return { status: 'completed', persistence, result };
    }

    return { status: 'completed', result };
  } catch (err: any) {
    console.error(`[ProjectController] Error during AI Project Initialization for ${projectRow.key}:`, err.message);
    return { status: 'failed', error: err.message };
  }
}

export const getProjects = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const rawWsId = (req.query.workspaceId as string) || req.user?.workspaceId;
    const workspaceId =
      rawWsId && rawWsId !== 'undefined' && rawWsId !== 'null' && rawWsId !== 'all'
        ? rawWsId
        : undefined;
    const status = req.query.status as ProjectStatus;
    const managerId = req.query.managerId as string;
    const leadId = req.query.leadId as string;

    const filter: Record<string, any> = {};
    if (workspaceId) filter.workspace_id = workspaceId;
    if (status) filter.status = status;
    if (managerId) filter.manager_id = managerId;
    if (leadId) filter.lead_id = leadId;

    const rows = await supabaseService.query('projects', filter, {
      token: req.token,
      orderBy: { column: 'created_at', ascending: false },
    });

    let projects = rows.map(mapProjectFromDb);

    // Hierarchical role scoping - only filter strictly if ?myProjects=true is requested
    const userRole = (req.headers['x-user-role'] as string) || req.user?.role;
    const userEmail = (req.headers['x-user-email'] as string) || req.user?.email;

    if (req.query.myProjects === 'true') {
      if (userRole === 'project-manager' && userEmail) {
        projects = projects.filter(
          (p) => p.manager?.email === userEmail || p.manager?.id === req.user?.id || !p.manager?.email
        );
      } else if (userRole === 'team-lead' && userEmail) {
        projects = projects.filter(
          (p) => p.lead?.email === userEmail || p.lead?.id === req.user?.id || !p.lead?.email
        );
      }
    }

    return sendSuccess(res, projects, 'Projects retrieved successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve projects', 500);
  }
};

export const getProjectById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const projectRow = await supabaseService.findById('projects', id, req.token);
    if (!projectRow) {
      return sendError(res, `Project with ID ${id} not found`, 404);
    }
    return sendSuccess(res, mapProjectFromDb(projectRow), 'Project retrieved successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve project', 500);
  }
};

export const createProject = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      name,
      key,
      description,
      workspaceId,
      status,
      health,
      visibility,
      startDate,
      endDate,
      objectives,
      manager,
      lead,
      tags,
    } = req.body;

    if (!name || !key) {
      return sendError(res, 'Project name and unique key are required', 400);
    }

    const targetWorkspaceId = workspaceId || req.user?.workspaceId;

    const insertData: Record<string, any> = {
      name: name.trim(),
      key: key.toUpperCase().trim(),
      description: description || '',
      workspace_id: targetWorkspaceId,
      status: status || 'planning',
      health: health || 'healthy',
      visibility: visibility || 'team',
      start_date: startDate || new Date().toISOString().split('T')[0],
      end_date: endDate || new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0],
      objectives: Array.isArray(objectives) ? objectives : [],
      tags: Array.isArray(tags) ? tags : ['Agile'],
      progress: 0,
      // Project Manager pointer
      manager_id: manager?.id || req.body.managerId || req.body.projectManagerId || null,
      manager_name: manager?.name || 'Sarah Jenkins',
      manager_email: manager?.email || 'pm@sprintflow.ai',
      manager_avatar: manager?.avatar || 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&auto=format&fit=crop&q=80',
      // Team Leader pointer
      lead_id: lead?.id || req.body.leadId || req.body.teamLeadId || null,
      lead_name: lead?.name || 'Alex Rivera',
      lead_email: lead?.email || 'lead@sprintflow.ai',
      lead_avatar: lead?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    };

    const createdRow = await supabaseService.insert('projects', insertData, req.token);

    // Asynchronously trigger autonomous LangGraph AI multi-agent project initialization in the background
    triggerAiProjectInitialization(createdRow, targetWorkspaceId, req.token, {
      techStack: req.body.techStack || req.body.tech_stack,
      targetAudience: req.body.targetAudience || req.body.target_audience,
      constraints: req.body.constraints,
    }).catch((bgErr) => {
      console.error('[ProjectController] Background AI initialization error:', bgErr);
    });

    return sendSuccess(
      res,
      mapProjectFromDb(createdRow),
      'Project created successfully. Autonomous AI multi-agent initialization started in background.',
      201
    );
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to create project', 500);
  }
};

/**
 * Manually trigger or re-run AI autonomous project initialization on-demand.
 */
export const initializeProjectAi = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const projectRow = await supabaseService.findById('projects', id, req.token);
    if (!projectRow) {
      return sendError(res, `Project with ID ${id} not found`, 404);
    }

    const targetWorkspaceId = projectRow.workspace_id || req.user?.workspaceId || '11111111-1111-1111-1111-111111111111';

    const result = await triggerAiProjectInitialization(projectRow, targetWorkspaceId, req.token, {
      techStack: req.body.techStack || req.body.tech_stack,
      targetAudience: req.body.targetAudience || req.body.target_audience,
      constraints: req.body.constraints,
    });

    return sendSuccess(res, result, 'AI Autonomous Project Initialization completed successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to execute project AI initialization', 500);
  }
};

export const updateProject = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const body = req.body;
    const updates: Record<string, any> = {};

    if (body.name) updates.name = body.name;
    if (body.description !== undefined) updates.description = body.description;
    if (body.status) updates.status = body.status;
    if (body.health) updates.health = body.health;
    if (body.visibility) updates.visibility = body.visibility;
    if (body.progress !== undefined) updates.progress = body.progress;
    if (body.startDate) updates.start_date = body.startDate;
    if (body.endDate) updates.end_date = body.endDate;
    if (body.objectives) updates.objectives = body.objectives;
    if (body.tags) updates.tags = body.tags;

    // Project Manager assignment updates
    if (body.managerId !== undefined) updates.manager_id = body.managerId;
    if (body.manager) {
      if (body.manager.id !== undefined) updates.manager_id = body.manager.id;
      if (body.manager.name !== undefined) updates.manager_name = body.manager.name;
      if (body.manager.email !== undefined) updates.manager_email = body.manager.email;
      if (body.manager.avatar !== undefined) updates.manager_avatar = body.manager.avatar;
    }

    // Team Leader assignment updates
    if (body.teamLeadId !== undefined) updates.lead_id = body.teamLeadId;
    if (body.leadId !== undefined) updates.lead_id = body.leadId;
    if (body.lead) {
      if (body.lead.id !== undefined) updates.lead_id = body.lead.id;
      if (body.lead.name !== undefined) updates.lead_name = body.lead.name;
      if (body.lead.email !== undefined) updates.lead_email = body.lead.email;
      if (body.lead.avatar !== undefined) updates.lead_avatar = body.lead.avatar;
    }

    if (Object.keys(updates).length === 0) {
      const existing = await supabaseService.findById('projects', id, req.token);
      return sendSuccess(res, mapProjectFromDb(existing), 'No updates provided');
    }

    const updatedRow = await supabaseService.update('projects', id, updates, req.token);
    return sendSuccess(res, mapProjectFromDb(updatedRow), 'Project updated successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to update project', 500);
  }
};

export const archiveProject = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updatedRow = await supabaseService.update('projects', id, { status: 'archived' }, req.token);
    return sendSuccess(res, mapProjectFromDb(updatedRow), 'Project archived successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to archive project', 500);
  }
};

export const deleteProject = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    await supabaseService.delete('projects', id, req.token);
    return sendSuccess(res, { id }, 'Project deleted successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to delete project', 500);
  }
};

export const getProjectDashboard = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const projectRow = await supabaseService.findById('projects', id, req.token);
    if (!projectRow) {
      return sendError(res, `Project with ID ${id} not found`, 404);
    }
    const project = mapProjectFromDb(projectRow);

    // Dynamic calculations from Supabase tasks
    const taskRows = await supabaseService.query('tasks', { project_id: id }, { token: req.token });
    const totalTasks = taskRows.length;
    const completedTasks = taskRows.filter((t: any) => t.status === 'done').length;
    const inProgressTasks = taskRows.filter((t: any) => t.status === 'in_progress').length;
    const reviewTasks = taskRows.filter((t: any) => t.status === 'in_review').length;
    const pendingTasks = taskRows.filter((t: any) => t.status === 'todo').length;
    const overdueTasks = taskRows.filter((t: any) => t.due_date && new Date(t.due_date) < new Date() && t.status !== 'done').length;
    const completionPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // Upcoming deadlines from Sprints and Deliverables in Supabase
    const sprintRows = await supabaseService.query('sprints', { project_id: id }, { token: req.token });
    const deliverableRows = await supabaseService.query('deliverables', { project_id: id }, { token: req.token });

    const upcomingDeadlines = [
      ...sprintRows
        .filter((s: any) => s.end_date && new Date(s.end_date) >= new Date())
        .map((s: any) => ({
          id: s.id,
          title: `${s.name} Sprint Closeout`,
          date: s.end_date.split('T')[0],
          urgency: 'high',
          category: 'Sprint Deadline',
        })),
      ...deliverableRows
        .filter((d: any) => d.due_date && new Date(d.due_date) >= new Date())
        .map((d: any) => ({
          id: d.id,
          title: `Deliverable: ${d.title}`,
          date: d.due_date.split('T')[0],
          urgency: 'medium',
          category: 'Milestone',
        })),
    ];

    const taskDistribution = [
      { status: 'Completed', count: completedTasks, pct: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0, color: 'text-emerald-400 bg-emerald-500' },
      { status: 'In Progress / Review', count: inProgressTasks + reviewTasks, pct: totalTasks > 0 ? Math.round(((inProgressTasks + reviewTasks) / totalTasks) * 100) : 0, color: 'text-indigo-400 bg-indigo-500' },
      { status: 'To Do', count: pendingTasks, pct: totalTasks > 0 ? Math.round((pendingTasks / totalTasks) * 100) : 0, color: 'text-cyan-400 bg-cyan-500' },
      { status: 'Overdue / Blocked', count: overdueTasks, pct: totalTasks > 0 ? Math.round((overdueTasks / totalTasks) * 100) : 0, color: 'text-rose-400 bg-rose-500' },
    ];

    const dashboardData = {
      project,
      metrics: {
        totalTasks,
        completedTasks,
        pendingTasks,
        overdueTasks,
        completionPct,
        activeSprint: project.activeSprint,
        teamCount: project.members?.length || 1,
        daysRemaining: project.endDate ? Math.max(0, Math.ceil((new Date(project.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))) : 0,
      },
      taskDistribution,
      upcomingDeadlines,
      recentActivities: [],
      teamMembers: project.members || [],
    };

    return sendSuccess(res, dashboardData, 'Project dashboard retrieved successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve project dashboard', 500);
  }
};
