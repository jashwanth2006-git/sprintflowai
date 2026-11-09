/**
 * SPRINTFLOW AI - PHASE 4 QA AUTOMATION
 * SUITE: BACKEND API ENDPOINTS & CONTROLLERS MATRIX TEST
 * 
 * Tests complete API controller catalog:
 * - Admin AI Monitoring
 * - User Role Governance
 * - Workspace Management
 * - Project Portfolio
 * - Team & Capacity
 * - Sprint Planning & Lifecycle
 * - Task Kanban & Sub-resources
 * - Meeting Intelligence
 * - Knowledge RAG Search & Chat
 * - Risk Assessment & Mitigation
 * - AI Agent Orchestration
 */

import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import * as projectController from '../controllers/projectController';
import * as sprintController from '../controllers/sprintController';
import * as taskController from '../controllers/taskController';
import * as teamController from '../controllers/teamController';
import * as riskController from '../controllers/riskController';
import * as meetingController from '../controllers/meetingController';
import * as knowledgeController from '../controllers/knowledgeController';
import * as aiAgentController from '../controllers/aiAgentController';
import * as aiMonitoringController from '../controllers/aiMonitoringController';
import { userRoleController } from '../controllers/userRoleController';

interface TestResult {
  suite: string;
  testName: string;
  passed: boolean;
  durationMs: number;
  details?: string;
}

export const results: TestResult[] = [];

function createMockRes() {
  const res: any = {
    statusCode: 200,
    data: null,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: any) {
      this.data = payload;
      return this;
    },
  };
  return res;
}

function createReq(userRole: string, overrides: Partial<AuthenticatedRequest> = {}): AuthenticatedRequest {
  return {
    headers: { 'x-workspace-id': '11111111-1111-1111-1111-111111111111' },
    user: {
      id: `usr-${userRole}-1`,
      name: `Test ${userRole}`,
      email: `${userRole}@sprintflow.ai`,
      role: userRole as any,
      workspaceId: '11111111-1111-1111-1111-111111111111',
    },
    query: {},
    params: {},
    body: {},
    ...overrides,
  } as any;
}

function record(testName: string, passed: boolean, startTime: number, details?: string) {
  const durationMs = Date.now() - startTime;
  results.push({
    suite: 'Backend API Matrix',
    testName,
    passed,
    durationMs,
    details: passed ? 'PASSED' : details || 'FAILED',
  });
  console.log(`  [${passed ? 'PASS' : 'FAIL'}] ${testName} (${durationMs}ms)${!passed && details ? ' - ' + details : ''}`);
}

export async function runBackendApiTests(): Promise<TestResult[]> {
  console.log('\n===============================================================');
  console.log('   SUITE: BACKEND REST API ENDPOINTS & CONTROLLERS MATRIX      ');
  console.log('===============================================================');

  // 1. PROJECTS API
  {
    const start = Date.now();
    const req = createReq('project-manager');
    const res = createMockRes();
    await projectController.getProjects(req, res);
    record(
      'GET /api/projects returns 200 and array of workspace projects',
      res.statusCode === 200 && Array.isArray(res.data?.data) && res.data.success === true,
      start,
      `Status: ${res.statusCode}`
    );
  }

  {
    const start = Date.now();
    const req = createReq('project-manager', {
      body: {
        name: 'New Mobile Client Portal',
        key: 'MCP',
        description: 'Native mobile client application',
        workspaceId: 'ws-1'
      }
    });
    const res = createMockRes();
    await projectController.createProject(req, res);
    record(
      'POST /api/projects creates new project with valid payload (HTTP 201)',
      res.statusCode === 201 && res.data?.data?.name === 'New Mobile Client Portal',
      start,
      `Status: ${res.statusCode}, Body: ${JSON.stringify(res.data)}`
    );
  }

  {
    const start = Date.now();
    const req = createReq('project-manager', {
      body: { name: '', key: '' } // Invalid input
    });
    const res = createMockRes();
    await projectController.createProject(req, res);
    record(
      'POST /api/projects rejects missing required fields with HTTP 400',
      res.statusCode === 400 && res.data.success === false,
      start,
      `Status: ${res.statusCode}`
    );
  }

  // 2. SPRINTS API
  {
    const start = Date.now();
    const req = createReq('scrum-master');
    const res = createMockRes();
    await sprintController.getSprints(req, res);
    record(
      'GET /api/sprints returns 200 and list of active/backlog sprints',
      res.statusCode === 200 && Array.isArray(res.data?.data),
      start,
      `Status: ${res.statusCode}`
    );
  }

  {
    const start = Date.now();
    const req = createReq('scrum-master', {
      body: {
        name: 'Sprint 15 - Vector Search Stabilization',
        projectId: 'p-1',
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 86400 * 14000).toISOString(),
        capacityPoints: 45
      }
    });
    const res = createMockRes();
    await sprintController.createSprint(req, res);
    record(
      'POST /api/sprints creates sprint with target capacity (HTTP 201)',
      res.statusCode === 201 && res.data?.data?.name?.includes('Sprint 15'),
      start,
      `Status: ${res.statusCode}`
    );
  }

  // 3. TASKS & KANBAN API
  {
    const start = Date.now();
    const req = createReq('developer');
    const res = createMockRes();
    await taskController.getTasks(req, res);
    record(
      'GET /api/tasks returns Kanban tasks filtered by workspace',
      res.statusCode === 200 && Array.isArray(res.data?.data),
      start,
      `Status: ${res.statusCode}`
    );
  }

  {
    const start = Date.now();
    const req = createReq('developer', {
      body: {
        title: 'Optimize HNSW cosine distance queries',
        projectId: 'p-1',
        type: 'task',
        priority: 'high',
        storyPoints: 5
      }
    });
    const res = createMockRes();
    await taskController.createTask(req, res);
    const createdId = res.data?.data?.id;
    record(
      'POST /api/tasks creates task ticket in backlog (HTTP 201)',
      res.statusCode === 201 && createdId,
      start,
      `Status: ${res.statusCode}`
    );

    // Patch status
    if (createdId) {
      const patchStart = Date.now();
      const patchReq = createReq('developer', {
        params: { id: createdId },
        body: { status: 'in_progress' }
      });
      const patchRes = createMockRes();
      await taskController.updateTaskStatus(patchReq, patchRes);
      record(
        'PATCH /api/tasks/:id/status updates Kanban column to in_progress (HTTP 200)',
        patchRes.statusCode === 200 && patchRes.data?.data?.status === 'in_progress',
        patchStart,
        `Status: ${patchRes.statusCode}`
      );
    }
  }

  // 4. TEAM & CAPACITY API
  {
    const start = Date.now();
    const req = createReq('team-lead');
    const res = createMockRes();
    await teamController.getTeam(req, res);
    record(
      'GET /api/team returns team roster with role and capacity allocation',
      res.statusCode === 200 && Array.isArray(res.data?.data?.members),
      start,
      `Status: ${res.statusCode}`
    );
  }

  // 5. USER ROLES GOVERNANCE API
  {
    const start = Date.now();
    const req = createReq('admin');
    const res = createMockRes();
    await userRoleController.getAllUserRoles(req, res);
    record(
      'GET /api/user-roles (Admin Only) returns system user role assignments',
      res.statusCode === 200 && Array.isArray(res.data?.data),
      start,
      `Status: ${res.statusCode}`
    );
  }

  {
    const start = Date.now();
    const req = createReq('developer', {
      user: {
        id: 'usr-dev-1',
        name: 'Alex Rivera',
        email: 'dev@sprintflow.ai',
        role: 'developer' as any,
        workspaceId: 'ws-1'
      }
    });
    const res = createMockRes();
    await userRoleController.getMyRole(req, res);
    record(
      'GET /api/user-roles/my-role returns authenticated user active role',
      res.statusCode === 200 && res.data?.data?.role === 'developer',
      start,
      `Status: ${res.statusCode}, Role: ${res.data?.data?.role}`
    );
  }

  // 6. MEETING INTELLIGENCE API
  {
    const start = Date.now();
    const req = createReq('scrum-master');
    const res = createMockRes();
    await meetingController.getMeetings(req, res);
    record(
      'GET /api/meetings returns meeting sessions list',
      res.statusCode === 200 && Array.isArray(res.data?.data),
      start,
      `Status: ${res.statusCode}`
    );
  }

  {
    const start = Date.now();
    const req = createReq('scrum-master', {
      body: {
        title: 'Sprint 15 Planning & Architectural Review',
        projectId: 'p-1',
        meetingType: 'planning',
        scheduledAt: new Date().toISOString()
      }
    });
    const res = createMockRes();
    await meetingController.createMeeting(req, res);
    record(
      'POST /api/meetings creates new meeting record (HTTP 201)',
      res.statusCode === 201 && res.data?.data?.title?.includes('Sprint 15 Planning'),
      start,
      `Status: ${res.statusCode}`
    );
  }

  // 7. KNOWLEDGE BASE & RAG API
  {
    const start = Date.now();
    const req = createReq('developer');
    const res = createMockRes();
    await knowledgeController.getDocuments(req, res);
    record(
      'GET /api/knowledge/documents returns indexed technical documentation',
      res.statusCode === 200 && Array.isArray(res.data?.data) && res.data.data.length > 0,
      start,
      `Status: ${res.statusCode}`
    );
  }

  {
    const start = Date.now();
    const req = createReq('developer', {
      body: {
        query: 'pgvector 768 dimension',
        projectId: 'p-1',
        threshold: 0.50
      }
    });
    const res = createMockRes();
    await knowledgeController.searchKnowledge(req, res);
    record(
      'POST /api/knowledge/search retrieves semantic vector matches',
      res.statusCode === 200 && Array.isArray(res.data?.data) && res.data.data.length > 0,
      start,
      `Status: ${res.statusCode}, Matches: ${res.data?.data?.length}`
    );
  }

  // 8. RISK ANALYSIS API
  {
    const start = Date.now();
    const req = createReq('project-manager');
    const res = createMockRes();
    await riskController.getRisks(req, res);
    record(
      'GET /api/risks returns delivery risk radar items',
      res.statusCode === 200 && Array.isArray(res.data?.data?.risks),
      start,
      `Status: ${res.statusCode}`
    );
  }

  {
    const start = Date.now();
    const req = createReq('project-manager', {
      body: {
        projectId: 'p-1',
        context: 'High carryover from Sprint 14'
      }
    });
    const res = createMockRes();
    await riskController.triggerRiskAssessment(req, res);
    record(
      'POST /api/risks/assess executes AI risk analysis engine (HTTP 200)',
      res.statusCode === 200 && res.data?.data?.threatScore !== undefined,
      start,
      `Status: ${res.statusCode}`
    );
  }

  // 9. AI MONITORING (ADMIN ONLY) API
  {
    const start = Date.now();
    const req = createReq('admin');
    const res = createMockRes();
    await aiMonitoringController.getMonitoringOverview(req, res);
    record(
      'GET /api/admin/ai-monitoring/overview returns agent health and token telemetry',
      res.statusCode === 200 && res.data?.data?.totalExecutions !== undefined,
      start,
      `Status: ${res.statusCode}`
    );
  }

  // 10. AI AGENTS CATALOG API
  {
    const start = Date.now();
    const req = createReq('developer');
    const res = createMockRes();
    await aiAgentController.getAgentCatalog(req, res);
    record(
      'GET /api/ai-agents/catalog returns 6 autonomous agents registry',
      res.statusCode === 200 && Array.isArray(res.data?.data) && res.data.data.length >= 6,
      start,
      `Status: ${res.statusCode}, Agents: ${res.data?.data?.length}`
    );
  }

  return results;
}

if (require.main === module) {
  runBackendApiTests()
    .then((res) => {
      const passed = res.filter((r) => r.passed).length;
      console.log('---------------------------------------------------------------');
      console.log(`TOTAL: ${res.length} | PASSED: ${passed} | FAILED: ${res.length - passed}`);
      console.log('===============================================================\n');
      process.exit(res.length === passed ? 0 : 1);
    })
    .catch((err) => {
      console.error('Test execution fatal error:', err);
      process.exit(1);
    });
}
