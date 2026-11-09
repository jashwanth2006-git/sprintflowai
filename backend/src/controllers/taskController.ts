import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { supabaseService } from '../services/supabaseService';
import { sendSuccess, sendError } from '../utils/response';
import { Task, TaskStatus } from '../models/types';
import { mapTaskFromDb, toSnake } from '../utils/dbMappers';

export const getTasks = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { projectId, sprintId, status, priority, assigneeId, agentAssigned } = req.query;

    const filter: Record<string, any> = {};
    if (projectId) filter.project_id = projectId;
    if (sprintId) {
      if (sprintId === 'backlog' || sprintId === 'null') {
        filter.sprint_id = null;
      } else {
        filter.sprint_id = sprintId;
      }
    }
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assigneeId) filter.assignee_id = assigneeId;
    if (agentAssigned) filter.agent_assigned = agentAssigned;

    const rows = await supabaseService.query('tasks', filter, {
      token: req.token,
      orderBy: { column: 'created_at', ascending: false },
    });

    const tasks = rows.map(mapTaskFromDb);
    return sendSuccess(res, tasks, 'Tasks retrieved successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve tasks', 500);
  }
};

export const getTaskById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const row = await supabaseService.findById('tasks', id, req.token);
    if (!row) {
      return sendError(res, `Task with ID ${id} not found`, 404);
    }
    return sendSuccess(res, mapTaskFromDb(row), 'Task retrieved successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve task', 500);
  }
};

export const createTask = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      projectId,
      sprintId,
      title,
      description,
      priority,
      storyPoints,
      assignee,
      tags,
      agentAssigned,
      epic,
      startDate,
      dueDate,
      subtasks,
    } = req.body;

    if (!title || !title.trim()) {
      return sendError(res, 'Task title is required', 400);
    }

    const targetProjectId = projectId || '22222222-2222-2222-2222-222222222222';
    const key = `SF-${Math.floor(100 + Math.random() * 900)}`;

    const insertData: Record<string, any> = {
      project_id: targetProjectId,
      sprint_id: sprintId || null,
      key,
      title: title.trim(),
      description: description || '',
      status: 'todo',
      priority: priority || 'medium',
      story_points: Number(storyPoints) || 3,
      assignee_id: assignee?.id || null,
      tags: Array.isArray(tags) ? tags : [],
      agent_assigned: agentAssigned || null,
      epic: epic || null,
    };

    const row = await supabaseService.insert('tasks', insertData, req.token);
    return sendSuccess(res, mapTaskFromDb(row), 'Task created successfully', 201);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to create task', 500);
  }
};

export const updateTask = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updates = toSnake(req.body);
    delete updates.id;
    delete updates.created_at;

    const row = await supabaseService.update('tasks', id, updates, req.token);
    return sendSuccess(res, mapTaskFromDb(row), 'Task updated successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to update task', 500);
  }
};

export const updateTaskStatus = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!status) {
      return sendError(res, 'Status is required', 400);
    }

    const row = await supabaseService.update('tasks', id, { status }, req.token);
    return sendSuccess(res, mapTaskFromDb(row), `Task status updated to ${status}`);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to update task status', 500);
  }
};

export const deleteTask = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    await supabaseService.delete('tasks', id, req.token);
    return sendSuccess(res, { id }, 'Task deleted successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to delete task', 500);
  }
};

export const getTaskComments = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    let comments: any[] = [];
    try {
      comments = await supabaseService.query('task_comments', { task_id: id }, {
        token: req.token,
        orderBy: { column: 'created_at', ascending: true },
      });
    } catch {
      comments = [];
    }
    return sendSuccess(res, comments, 'Task comments retrieved');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve comments', 500);
  }
};

export const addTaskComment = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    if (!content || !content.trim()) {
      return sendError(res, 'Comment content is required', 400);
    }

    const newComment = await supabaseService.insert('task_comments', {
      task_id: id,
      user_id: req.user?.id || '9cc2019c-8151-454f-be80-7a49eafb55a8',
      author_name: req.user?.name || 'Engineer',
      author_avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      content: content.trim(),
    }, req.token);

    return sendSuccess(res, newComment, 'Comment added successfully', 201);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to add comment', 500);
  }
};

export const addComment = addTaskComment;
export let TASKS_STORE: any[] = [];

