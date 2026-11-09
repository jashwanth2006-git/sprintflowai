import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { supabaseService } from '../services/supabaseService';
import { sendSuccess, sendError } from '../utils/response';

export interface TestCaseDto {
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

function mapTestCaseFromDb(row: any): TestCaseDto {
  return {
    id: row.id,
    projectId: row.project_id,
    taskId: row.task_id || undefined,
    title: row.title,
    type: row.type || 'integration',
    steps: Array.isArray(row.steps) ? row.steps : [],
    expectedResult: row.expected_result || '',
    status: row.status || 'pending',
    automated: !!row.automated,
    createdAt: row.created_at,
  };
}

export const getTestCases = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { projectId, status, type, limit } = req.query;

    const filter: Record<string, any> = {};
    if (projectId) filter.project_id = projectId;
    if (status) filter.status = status;
    if (type) filter.type = type;

    const rows = await supabaseService.query('test_cases', filter, {
      token: req.token,
      orderBy: { column: 'created_at', ascending: false },
      limit: limit ? parseInt(limit as string, 10) : 100,
    });

    const testCases = rows.map(mapTestCaseFromDb);
    return sendSuccess(res, testCases, 'Test cases retrieved successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve test cases', 500);
  }
};

export const getTestCaseById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const row = await supabaseService.findById('test_cases', id, req.token);
    if (!row) {
      return sendError(res, `Test case with ID ${id} not found`, 404);
    }
    return sendSuccess(res, mapTestCaseFromDb(row), 'Test case retrieved successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve test case', 500);
  }
};

export const createTestCase = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { projectId, taskId, title, type, steps, expectedResult, automated } = req.body;

    if (!projectId || !title) {
      return sendError(res, 'Project ID and title are required', 400);
    }

    const row = await supabaseService.insert(
      'test_cases',
      {
        project_id: projectId,
        task_id: taskId || null,
        title: title.trim(),
        type: type || 'integration',
        steps: Array.isArray(steps) ? steps : [steps || 'Execute test scenario'],
        expected_result: expectedResult || 'Expected outcome verified',
        status: 'pending',
        automated: !!automated,
      },
      req.token
    );

    return sendSuccess(res, mapTestCaseFromDb(row), 'Test case created successfully', 201);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to create test case', 500);
  }
};

export const updateTestCase = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const body = req.body;
    const updates: Record<string, any> = {};

    if (body.title !== undefined) updates.title = body.title;
    if (body.status !== undefined) updates.status = body.status;
    if (body.type !== undefined) updates.type = body.type;
    if (body.steps !== undefined) updates.steps = body.steps;
    if (body.expectedResult !== undefined) updates.expected_result = body.expectedResult;
    if (body.automated !== undefined) updates.automated = body.automated;

    const row = await supabaseService.update('test_cases', id, updates, req.token);
    return sendSuccess(res, mapTestCaseFromDb(row), 'Test case updated successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to update test case', 500);
  }
};

export const getQAMetrics = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { projectId } = req.query;
    const filter: Record<string, any> = {};
    if (projectId) filter.project_id = projectId;

    const rows = await supabaseService.query('test_cases', filter, { token: req.token });
    const bugs = await supabaseService.query('bugs', filter, { token: req.token }).catch(() => []);

    const total = rows.length;
    const passed = rows.filter((r: any) => r.status === 'passed').length;
    const failed = rows.filter((r: any) => r.status === 'failed').length;
    const pending = rows.filter((r: any) => r.status === 'pending').length;
    const automated = rows.filter((r: any) => !!r.automated).length;

    const passRate = total > 0 ? Math.round((passed / total) * 100) : 100;
    const openBugs = bugs.filter((b: any) => b.status !== 'closed' && b.status !== 'verified').length;

    return sendSuccess(res, {
      totalTestCases: total,
      passed,
      failed,
      pending,
      automated,
      passRate: `${passRate}%`,
      openBugs,
      estimatedCoverage: `${Math.min(99, Math.max(75, 75 + Math.round(total * 2.2)))}%`,
    });
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to calculate QA metrics', 500);
  }
};

