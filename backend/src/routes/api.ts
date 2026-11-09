import { Router, Request, Response } from 'express';
import { getHealthStatus } from '../controllers/healthController';
import authRoutes from './authRoutes';
import workspaceRoutes from './workspaceRoutes';
import projectRoutes from './projectRoutes';
import teamRoutes from './teamRoutes';
import sprintRoutes from './sprintRoutes';
import taskRoutes from './taskRoutes';
import meetingRoutes from './meetingRoutes';
import aiAgentRoutes from './aiAgentRoutes';
import riskRoutes from './riskRoutes';
import notificationRoutes from './notificationRoutes';
import analyticsRoutes from './analyticsRoutes';
import knowledgeRoutes from './knowledgeRoutes';
import aiMonitoringRoutes from './aiMonitoringRoutes';
import githubRoutes from './githubRoutes';
import clientRoutes from './clientRoutes';
import userRoleRoutes from './userRoleRoutes';
import userStoryRoutes from './userStoryRoutes';
import qaRoutes from './qaRoutes';

const router = Router();

// Health Check
router.get('/health', getHealthStatus);

// API Documentation Endpoint
router.get('/docs', (req: Request, res: Response) => {
  res.json({
    platform: 'SprintFlow AI Backend API',
    version: '1.0.0',
    documentation: 'https://docs.sprintflow.ai',
    database: 'Supabase PostgreSQL + pgvector',
    aiEngine: 'Python LangGraph + Gemini API',
    endpoints: {
      auth: ['GET /api/auth/me', 'POST /api/auth/verify'],
      workspaces: ['GET /api/workspaces', 'POST /api/workspaces', 'GET /api/workspaces/:id', 'PUT /api/workspaces/:id', 'DELETE /api/workspaces/:id'],
      projects: ['GET /api/projects', 'POST /api/projects', 'GET /api/projects/:id', 'PUT /api/projects/:id', 'PATCH /api/projects/:id/archive', 'DELETE /api/projects/:id', 'GET /api/projects/:id/dashboard'],
      team: ['GET /api/team', 'POST /api/team/invite', 'PUT /api/team/:memberId', 'DELETE /api/team/:memberId'],
      sprints: ['GET /api/sprints', 'GET /api/sprints/:id', 'POST /api/sprints', 'PUT /api/sprints/:id', 'POST /api/sprints/:id/start', 'POST /api/sprints/:id/complete', 'POST /api/sprints/:id/ai-plan', 'POST /api/sprints/:id/commit-plan'],
      tasks: ['GET /api/tasks', 'GET /api/tasks/:id', 'POST /api/tasks', 'PATCH /api/tasks/:id/status', 'DELETE /api/tasks/:id'],
      meetings: ['GET /api/meetings', 'POST /api/meetings', 'GET /api/meetings/:id', 'POST /api/meetings/:id/upload', 'POST /api/meetings/:id/process', 'POST /api/meetings/:id/action-items/:actionId/approve', 'GET /api/meetings/analytics/overview'],
      knowledge: ['GET /api/knowledge/documents', 'POST /api/knowledge/documents', 'POST /api/knowledge/documents/:id/index', 'POST /api/knowledge/search', 'POST /api/knowledge/chat', 'GET /api/knowledge/collections', 'GET /api/knowledge/analytics'],
      aiMonitoring: ['GET /api/admin/ai-monitoring/overview', 'GET /api/admin/ai-monitoring/agents', 'GET /api/admin/ai-monitoring/executions', 'POST /api/admin/ai-monitoring/executions/:id/retry', 'PATCH /api/admin/ai-monitoring/agents/:id/config', 'GET /api/admin/ai-monitoring/workflows'],
      github: ['GET /api/github/connect', 'GET /api/github/status', 'POST /api/github/disconnect', 'GET /api/github/repositories', 'POST /api/github/repositories', 'GET /api/github/commits', 'GET /api/github/pull-requests', 'POST /api/github/pull-requests/:id/ai-review', 'POST /api/github/webhooks'],
      analytics: ['GET /api/analytics/executive', 'GET /api/analytics/projects', 'GET /api/analytics/sprints', 'GET /api/analytics/team', 'GET /api/analytics/productivity', 'GET /api/analytics/risks', 'POST /api/analytics/reports/generate', 'GET /api/analytics/reports'],
      client: ['GET /api/client/dashboard', 'GET /api/client/projects', 'GET /api/client/deliverables', 'POST /api/client/deliverables/:id/approve', 'POST /api/client/deliverables/:id/reject', 'POST /api/client/feedback', 'POST /api/client/change-requests', 'GET /api/client/discussions'],
      aiAgents: ['GET /api/ai-agents/catalog', 'GET /api/ai-agents/executions', 'POST /api/ai-agents/execute'],
      risks: ['GET /api/risks', 'PATCH /api/risks/:id/mitigate', 'POST /api/risks/assess'],
      notifications: ['GET /api/notifications', 'PATCH /api/notifications/:id/read'],
    },
  });
});

// Mounted API Modules
router.use('/auth', authRoutes);
router.use('/workspaces', workspaceRoutes);
router.use('/projects', projectRoutes);
router.use('/team', teamRoutes);
router.use('/sprints', sprintRoutes);
router.use('/tasks', taskRoutes);
router.use('/meetings', meetingRoutes);
router.use('/knowledge', knowledgeRoutes);
router.use('/admin/ai-monitoring', aiMonitoringRoutes);
router.use('/github', githubRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/client', clientRoutes);
router.use('/user-roles', userRoleRoutes);
router.use('/user-stories', userStoryRoutes);
router.use('/qa', qaRoutes);
router.use('/ai-agents', aiAgentRoutes);
router.use('/risks', riskRoutes);
router.use('/notifications', notificationRoutes);

export default router;
