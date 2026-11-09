import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { supabaseService } from '../services/supabaseService';
import { sendSuccess, sendError } from '../utils/response';

export interface UserStoryDto {
  id: string;
  projectId: string;
  title: string;
  asA: string;
  iWant: string;
  soThat: string;
  acceptanceCriteria: string[];
  priority: 'urgent' | 'high' | 'medium' | 'low';
  storyPoints: number;
  status: 'draft' | 'backlog' | 'ready' | 'in_sprint' | 'completed';
  aiGenerated: boolean;
  createdAt: string;
  updatedAt: string;
}

function mapStoryFromDb(row: any): UserStoryDto {
  return {
    id: row.id,
    projectId: row.project_id,
    title: row.title,
    asA: row.as_a || '',
    iWant: row.i_want || '',
    soThat: row.so_that || '',
    acceptanceCriteria: Array.isArray(row.acceptance_criteria)
      ? row.acceptance_criteria
      : [],
    priority: row.priority || 'medium',
    storyPoints: row.story_points || 0,
    status: row.status || 'backlog',
    aiGenerated: !!row.ai_generated,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const getUserStories = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { projectId, status, priority, limit } = req.query;

    const filter: Record<string, any> = {};
    if (projectId) filter.project_id = projectId;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const rows = await supabaseService.query('user_stories', filter, {
      token: req.token,
      orderBy: { column: 'created_at', ascending: false },
      limit: limit ? parseInt(limit as string, 10) : 100,
    });

    const stories = rows.map(mapStoryFromDb);
    return sendSuccess(res, stories, 'User stories retrieved successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve user stories', 500);
  }
};

export const getUserStoryById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const row = await supabaseService.findById('user_stories', id, req.token);
    if (!row) {
      return sendError(res, `User story with ID ${id} not found`, 404);
    }
    return sendSuccess(res, mapStoryFromDb(row), 'User story retrieved successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve user story', 500);
  }
};

export const createUserStory = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      projectId,
      title,
      asA,
      iWant,
      soThat,
      acceptanceCriteria,
      priority,
      storyPoints,
      status,
    } = req.body;

    if (!projectId || !title) {
      return sendError(res, 'Project ID and title are required', 400);
    }

    const row = await supabaseService.insert(
      'user_stories',
      {
        project_id: projectId,
        title: title.trim(),
        as_a: asA || 'user',
        i_want: iWant || title,
        so_that: soThat || '',
        acceptance_criteria: Array.isArray(acceptanceCriteria) ? acceptanceCriteria : [],
        priority: priority || 'medium',
        story_points: storyPoints || 3,
        status: status || 'backlog',
        ai_generated: false,
      },
      req.token
    );

    return sendSuccess(res, mapStoryFromDb(row), 'User story created successfully', 201);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to create user story', 500);
  }
};

export const updateUserStory = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const body = req.body;
    const updates: Record<string, any> = {};

    if (body.title !== undefined) updates.title = body.title;
    if (body.asA !== undefined) updates.as_a = body.asA;
    if (body.iWant !== undefined) updates.i_want = body.iWant;
    if (body.soThat !== undefined) updates.so_that = body.soThat;
    if (body.acceptanceCriteria !== undefined) updates.acceptance_criteria = body.acceptanceCriteria;
    if (body.priority !== undefined) updates.priority = body.priority;
    if (body.storyPoints !== undefined) updates.story_points = body.storyPoints;
    if (body.status !== undefined) updates.status = body.status;

    const row = await supabaseService.update('user_stories', id, updates, req.token);
    return sendSuccess(res, mapStoryFromDb(row), 'User story updated successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to update user story', 500);
  }
};

