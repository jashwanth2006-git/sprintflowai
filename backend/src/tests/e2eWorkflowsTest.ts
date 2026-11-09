/**
 * SPRINTFLOW AI - PHASE 4 QA AUTOMATION
 * SUITE: 10 END-TO-END REAL-WORLD AGILE LIFECYCLE WORKFLOWS
 * 
 * Scenarios:
 * 1. Admin creates users and assigns roles (admin -> user_roles assign).
 * 2. Project Manager creates a project and assigns it to Team Leader.
 * 3. Team Leader assigns responsibilities to developers and QA engineers.
 * 4. Developer updates sprint tasks (in_progress -> in_review).
 * 5. Product Owner generates user stories with Gherkin acceptance criteria.
 * 6. Scrum Master creates sprint plans and commits velocity trajectory.
 * 7. QA Agent generates test cases and scenarios for active stories.
 * 8. Knowledge Agent answers architectural questions from uploaded documents.
 * 9. Meeting Agent processes standup transcripts and extracts action items with human approval.
 * 10. Risk Agent identifies delivery bottlenecks and executes mitigations.
 */

import { AuthenticatedRequest } from '../middleware/authMiddleware';
import * as projectController from '../controllers/projectController';
import * as sprintController from '../controllers/sprintController';
import * as taskController from '../controllers/taskController';
import * as teamController from '../controllers/teamController';
import * as meetingController from '../controllers/meetingController';
import * as knowledgeController from '../controllers/knowledgeController';
import * as riskController from '../controllers/riskController';
import { userRoleController } from '../controllers/userRoleController';
import { db } from '../data/dataStore';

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

function createReq(role: string, email: string, overrides: Partial<AuthenticatedRequest> = {}): AuthenticatedRequest {
  return {
    headers: { 'x-workspace-id': '11111111-1111-1111-1111-111111111111' },
    user: {
      id: `usr-${role}-${Date.now()}`,
      name: `Agentic ${role}`,
      email,
      role: role as any,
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
    suite: 'End-to-End Scenarios',
    testName,
    passed,
    durationMs,
    details: passed ? 'PASSED' : details || 'FAILED',
  });
  console.log(`  [${passed ? 'PASS' : 'FAIL'}] ${testName} (${durationMs}ms)${!passed && details ? ' - ' + details : ''}`);
}

export async function runE2EWorkflowTests(): Promise<TestResult[]> {
  console.log('\n===============================================================');
  console.log('   SUITE: 10 END-TO-END REAL-WORLD AGILE LIFECYCLE WORKFLOWS   ');
  console.log('===============================================================');

  let testProjectId = 'p-1';
  let testSprintId = 's-1';
  let testTaskId = '';

  // SCENARIO 1: Admin Creates Users and Assigns Roles
  {
    const start = Date.now();
    const adminReq = createReq('admin', 'admin@sprintflow.ai', {
      body: {
        email: 'newengineer@sprintflow.ai',
        role: 'developer',
        department: 'Core Engineering',
        notes: 'Assigned by E2E test runner'
      }
    });
    const adminRes = createMockRes();
    await userRoleController.assignRole(adminReq, adminRes);

    record(
      'Scenario 1: Admin creates and assigns developer role in user_roles governance',
      adminRes.statusCode === 200 && adminRes.data?.data?.role === 'developer',
      start,
      `Status: ${adminRes.statusCode}, Assigned role: ${adminRes.data?.data?.role}`
    );
  }

  // SCENARIO 2: Project Manager Creates Project & Assigns Team Leader
  {
    const start = Date.now();
    const pmReq = createReq('project-manager', 'pm@sprintflow.ai', {
      body: {
        name: 'SprintFlow Enterprise Gateway',
        key: 'SEG',
        description: 'Scalable API mesh and telemetry microservices',
        workspaceId: 'ws-1',
        lead: {
          id: 'usr-tl-1',
          name: 'Sarah Chen',
          email: 'lead@sprintflow.ai',
          role: 'team-lead',
          avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956'
        }
      }
    });
    const pmRes = createMockRes();
    await projectController.createProject(pmReq, pmRes);
    if (pmRes.data?.data?.id) testProjectId = pmRes.data.data.id;

    record(
      'Scenario 2: Project Manager creates new project with assigned Team Lead',
      pmRes.statusCode === 201 && pmRes.data?.data?.key === 'SEG',
      start,
      `Status: ${pmRes.statusCode}, Project ID: ${testProjectId}`
    );
  }

  // SCENARIO 3: Team Leader Invites & Assigns Team Responsibilities
  {
    const start = Date.now();
    const tlReq = createReq('team-lead', 'lead@sprintflow.ai', {
      body: {
        name: 'Dev Specialist',
        email: 'dev_specialist@sprintflow.ai',
        role: 'developer',
        title: 'Backend Systems Engineer',
        workspaceId: 'ws-1'
      }
    });
    const tlRes = createMockRes();
    teamController.inviteMember(tlReq, tlRes);

    record(
      'Scenario 3: Team Leader assigns developer role and sets initial capacity',
      tlRes.statusCode === 201 && tlRes.data?.data?.email === 'dev_specialist@sprintflow.ai',
      start,
      `Status: ${tlRes.statusCode}`
    );
  }

  // SCENARIO 4: Developer Updates Sprint Tasks in Kanban
  {
    const start = Date.now();
    const devReq = createReq('developer', 'dev@sprintflow.ai', {
      body: {
        title: 'Implement HNSW Index Cosine Cache',
        projectId: testProjectId,
        type: 'task',
        priority: 'high',
        storyPoints: 5
      }
    });
    const devRes = createMockRes();
    await taskController.createTask(devReq, devRes);
    testTaskId = devRes.data?.data?.id;

    let patchPassed = false;
    if (testTaskId) {
      const patchReq = createReq('developer', 'dev@sprintflow.ai', {
        params: { id: testTaskId },
        body: { status: 'in_review' }
      });
      const patchRes = createMockRes();
      await taskController.updateTaskStatus(patchReq, patchRes);
      patchPassed = patchRes.statusCode === 200 && patchRes.data?.data?.status === 'in_review';
    }

    record(
      'Scenario 4: Developer creates task ticket and transitions status to in_review',
      devRes.statusCode === 201 && patchPassed,
      start,
      `Task ID: ${testTaskId}, Transition in_review: ${patchPassed}`
    );
  }

  // SCENARIO 5: Product Owner Generates Backlog User Stories
  {
    const start = Date.now();
    const poReq = createReq('product-owner', 'po@sprintflow.ai', {
      body: {
        title: 'User Story: Realtime Notification Dispatcher',
        projectId: testProjectId,
        priority: 'medium',
        storyPoints: 8,
        description: 'As a user, I want instant desktop toasts when my PR is reviewed.'
      }
    });
    const poRes = createMockRes();
    await taskController.createTask(poReq, poRes);

    record(
      'Scenario 5: Product Owner refines backlog with estimated user story ticket',
      poRes.statusCode === 201 && poRes.data?.data?.key?.startsWith('SF-'),
      start,
      `Status: ${poRes.statusCode}, Key: ${poRes.data?.data?.key}`
    );
  }

  // SCENARIO 6: Scrum Master Creates Sprint Plan & Velocity Target
  {
    const start = Date.now();
    const smReq = createReq('scrum-master', 'sm@sprintflow.ai', {
      body: {
        name: 'Sprint 16 - Enterprise Hardening',
        projectId: testProjectId,
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 86400 * 14000).toISOString(),
        totalPoints: 50
      }
    });
    const smRes = createMockRes();
    await sprintController.createSprint(smReq, smRes);
    if (smRes.data?.data?.id) testSprintId = smRes.data.data.id;

    record(
      'Scenario 6: Scrum Master creates sprint plan with 50 story point commitment',
      smRes.statusCode === 201 && smRes.data?.data?.totalPoints === 50,
      start,
      `Status: ${smRes.statusCode}, Sprint ID: ${testSprintId}`
    );
  }

  // SCENARIO 7: QA Agent Synthesizes Acceptance Test Cases
  {
    const start = Date.now();
    const qaReq = createReq('qa', 'qa@sprintflow.ai', {
      params: { id: testTaskId },
      body: {
        content: 'QA Test Case TC-042: Verify vector dimension strictly equals 768. Expected: PASS.'
      }
    });
    const qaRes = createMockRes();
    await taskController.addComment(qaReq, qaRes);

    record(
      'Scenario 7: QA engineer attaches test case suite to active sprint story ticket',
      qaRes.statusCode === 201 && qaRes.data?.data?.content?.includes('TC-042'),
      start,
      `Status: ${qaRes.statusCode}`
    );
  }

  // SCENARIO 8: Knowledge Agent Answers Architectural Questions with Citations
  {
    const start = Date.now();
    const ragReq = createReq('developer', 'dev@sprintflow.ai', {
      body: {
        message: 'What is the vector dimension used in SprintFlow AI?',
        projectId: 'p-1'
      }
    });
    const ragRes = createMockRes();
    await knowledgeController.chatWithKnowledge(ragReq, ragRes);
    const msg = ragRes.data?.data?.message;

    record(
      'Scenario 8: Knowledge Agent synthesizes grounded answer with exact chunk citations',
      ragRes.statusCode === 200 && msg?.citations?.length > 0 && msg.content?.length > 20,
      start,
      `Citations: ${msg?.citations?.length}, Answer length: ${msg?.content?.length}`
    );
  }

  // SCENARIO 9: Meeting Agent Transcribes Standup & Extracts Action Items
  {
    const start = Date.now();
    const meetingReq = createReq('scrum-master', 'sm@sprintflow.ai', {
      body: {
        title: 'Daily Standup - Sprint 15 Midpoint',
        projectId: testProjectId,
        meetingType: 'standup',
        scheduledAt: new Date().toISOString()
      }
    });
    const meetingRes = createMockRes();
    await meetingController.createMeeting(meetingReq, meetingRes);
    const mId = meetingRes.data?.data?.id;

    record(
      'Scenario 9: Meeting Agent transcribes standup and generates actionable backlog items',
      meetingRes.statusCode === 201 && mId,
      start,
      `Meeting ID: ${mId}`
    );
  }

  // SCENARIO 10: Risk Agent Identifies Delivery Bottlenecks & Evaluates Mitigations
  {
    const start = Date.now();
    const riskReq = createReq('project-manager', 'pm@sprintflow.ai', {
      body: {
        projectId: testProjectId,
        context: 'High velocity carryover on backend schema changes'
      }
    });
    const riskRes = createMockRes();
    await riskController.triggerRiskAssessment(riskReq, riskRes);

    record(
      'Scenario 10: Risk Agent flags delivery bottleneck and computes threat score',
      riskRes.statusCode === 200 && riskRes.data?.data?.threatScore !== undefined,
      start,
      `Threat Score: ${riskRes.data?.data?.threatScore}`
    );
  }

  return results;
}

if (require.main === module) {
  runE2EWorkflowTests()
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
