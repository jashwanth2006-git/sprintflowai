import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { supabaseService } from '../services/supabaseService';
import { sendSuccess, sendError } from '../utils/response';
import { RiskAssessment } from '../models/types';
import { mapRiskFromDb, toSnake } from '../utils/dbMappers';

export const getRisks = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { workspaceId, projectId, status, severity, riskType } = req.query;

    const filter: Record<string, any> = {};
    if (workspaceId) filter.workspace_id = workspaceId;
    if (projectId) filter.project_id = projectId;
    if (status) filter.status = status;
    if (severity) filter.severity = severity;
    if (riskType) filter.risk_type = riskType;

    const rows = await supabaseService.query('risk_assessments', filter, {
      token: req.token,
      orderBy: { column: 'created_at', ascending: false },
    });

    const risks = rows.map(mapRiskFromDb);
    return sendSuccess(res, risks, 'Risks retrieved successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve risks', 500);
  }
};

export const getRiskById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const row = await supabaseService.findById('risk_assessments', id, req.token);
    if (!row) {
      return sendError(res, `Risk with ID ${id} not found`, 404);
    }
    return sendSuccess(res, mapRiskFromDb(row), 'Risk retrieved successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve risk', 500);
  }
};

export const createRisk = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      workspaceId,
      projectId,
      riskType,
      severity,
      probability,
      title,
      description,
      impactSummary,
      mitigationRecommendations,
    } = req.body;

    if (!title || !title.trim()) {
      return sendError(res, 'Risk title is required', 400);
    }

    const insertData = {
      workspace_id: workspaceId || '11111111-1111-1111-1111-111111111111',
      project_id: projectId || '22222222-2222-2222-2222-222222222222',
      risk_type: riskType || 'slippage',
      severity: severity || 'medium',
      probability: typeof probability === 'number' ? probability : 0.5,
      title: title.trim(),
      description: description || '',
      impact_summary: impactSummary || '',
      mitigation_recommendations: Array.isArray(mitigationRecommendations) ? mitigationRecommendations : [],
      status: 'active',
    };

    const row = await supabaseService.insert('risk_assessments', insertData, req.token);
    return sendSuccess(res, mapRiskFromDb(row), 'Risk assessment created successfully', 201);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to create risk', 500);
  }
};

export const updateRisk = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updates = toSnake(req.body);
    delete updates.id;
    delete updates.created_at;

    const row = await supabaseService.update('risk_assessments', id, updates, req.token);
    return sendSuccess(res, mapRiskFromDb(row), 'Risk assessment updated successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to update risk', 500);
  }
};

export const resolveRisk = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const row = await supabaseService.update('risk_assessments', id, { status: 'mitigated' }, req.token);
    return sendSuccess(res, mapRiskFromDb(row), 'Risk resolved successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to resolve risk', 500);
  }
};

export const mitigateRisk = resolveRisk;
export const triggerRiskAssessment = createRisk;

