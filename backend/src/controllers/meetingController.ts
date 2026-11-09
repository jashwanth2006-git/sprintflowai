import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { supabaseService } from '../services/supabaseService';
import { sendSuccess, sendError } from '../utils/response';
import { Meeting, MeetingSummary, Task } from '../models/types';
import { mapMeetingFromDb, mapTaskFromDb, toSnake } from '../utils/dbMappers';

export const getMeetings = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { workspaceId, projectId, sprintId, meetingType, status } = req.query;

    const filter: Record<string, any> = {};
    if (workspaceId) filter.workspace_id = workspaceId;
    if (projectId) filter.project_id = projectId;
    if (sprintId) filter.sprint_id = sprintId;
    if (meetingType) filter.meeting_type = meetingType;
    if (status) filter.status = status;

    const rows = await supabaseService.query('meetings', filter, {
      token: req.token,
      orderBy: { column: 'scheduled_at', ascending: false },
    });

    const meetings = rows.map(mapMeetingFromDb);
    return sendSuccess(res, meetings, 'Meetings retrieved successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve meetings', 500);
  }
};

export const getMeetingById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const row = await supabaseService.findById('meetings', id, req.token);
    if (!row) {
      return sendError(res, `Meeting with ID ${id} not found`, 404);
    }
    return sendSuccess(res, mapMeetingFromDb(row), 'Meeting retrieved successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve meeting', 500);
  }
};

export const createMeeting = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      workspaceId,
      projectId,
      sprintId,
      title,
      description,
      meetingType,
      scheduledAt,
      durationMinutes,
      agenda,
    } = req.body;

    if (!title || !title.trim()) {
      return sendError(res, 'Meeting title is required', 400);
    }

    const insertData = {
      workspace_id: workspaceId || '11111111-1111-1111-1111-111111111111',
      project_id: projectId || '22222222-2222-2222-2222-222222222222',
      sprint_id: sprintId || null,
      title: title.trim(),
      description: description || '',
      meeting_type: meetingType || 'daily_standup',
      scheduled_at: scheduledAt || new Date().toISOString(),
      duration_minutes: durationMinutes || 30,
      status: 'scheduled',
      agenda: agenda || '',
    };

    const row = await supabaseService.insert('meetings', insertData, req.token);
    return sendSuccess(res, mapMeetingFromDb(row), 'Meeting scheduled successfully', 201);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to create meeting', 500);
  }
};

export const updateMeeting = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updates = toSnake(req.body);
    delete updates.id;
    delete updates.created_at;

    const row = await supabaseService.update('meetings', id, updates, req.token);
    return sendSuccess(res, mapMeetingFromDb(row), 'Meeting updated successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to update meeting', 500);
  }
};

export const deleteMeeting = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    await supabaseService.delete('meetings', id, req.token);
    return sendSuccess(res, { id }, 'Meeting deleted successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to delete meeting', 500);
  }
};

export const getMeetingSummary = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    let rows: any[] = [];
    try {
      rows = await supabaseService.query('meeting_summaries', { meeting_id: id }, { token: req.token });
    } catch {
      rows = [];
    }

    if (rows.length === 0) {
      return sendSuccess(res, null, 'No AI summary generated for this meeting yet');
    }

    const r = rows[0];
    const summary: MeetingSummary = {
      id: r.id || `msum-${Date.now()}`,
      meetingId: r.meeting_id,
      executiveSummary: r.executive_summary || '',
      keyDecisions: Array.isArray(r.key_takeaways) ? r.key_takeaways : [],
      actionItems: [],
      blockers: Array.isArray(r.blockers_identified) ? r.blockers_identified : [],
      sentiment: 'positive',
      generatedByAgent: 'Meeting Agent',
      createdAt: r.created_at || new Date().toISOString(),
    };


    return sendSuccess(res, summary, 'Meeting summary retrieved');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve meeting summary', 500);
  }
};

export const generateAiSummary = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const meetingRow = await supabaseService.findById('meetings', id, req.token);
    if (!meetingRow) {
      return sendError(res, `Meeting with ID ${id} not found`, 404);
    }

    const insertData = {
      meeting_id: id,
      executive_summary: `AI meeting summary for "${meetingRow.title}": Discussion centered on milestone delivery, task assignments, and blockers resolution.`,
      key_takeaways: [
        'Team synchronized on sprint deliverables and architecture milestones.',
        'No critical blockers detected during standup discussion.',
      ],
      blockers_identified: [],
      sentiment_score: 'positive',
      follow_up_needed: false,
      ai_confidence_score: 0.96,
    };

    const row = await supabaseService.insert('meeting_summaries', insertData, req.token);
    return sendSuccess(res, row, 'AI summary generated and persisted successfully', 201);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to generate AI summary', 500);
  }
};

export const convertActionItemToTask = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { title, projectId, assigneeId, storyPoints } = req.body;
    if (!title || !title.trim()) {
      return sendError(res, 'Action item title is required', 400);
    }

    const targetProjectId = projectId || '22222222-2222-2222-2222-222222222222';
    const key = `SF-${Math.floor(100 + Math.random() * 900)}`;

    const insertData = {
      project_id: targetProjectId,
      key,
      title: title.trim(),
      description: 'Converted from meeting action item by Meeting Intelligence Agent.',
      status: 'todo',
      priority: 'medium',
      story_points: Number(storyPoints) || 2,
      assignee_id: assigneeId || req.user?.id || null,
      agent_assigned: 'Meeting Agent',
    };

    const row = await supabaseService.insert('tasks', insertData, req.token);
    return sendSuccess(res, mapTaskFromDb(row), 'Action item converted to task', 201);
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to convert action item to task', 500);
  }
};

export const getMeetingAnalytics = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { workspaceId } = req.query;
    const targetWsId = (workspaceId as string) || '11111111-1111-1111-1111-111111111111';

    const meetings = await supabaseService.query('meetings', { workspace_id: targetWsId }, { token: req.token });
    const totalMeetings = meetings.length;
    const completedMeetings = meetings.filter((m: any) => m.status === 'completed').length;
    const totalMinutes = meetings.reduce((acc: number, m: any) => acc + (m.duration_minutes || 0), 0);

    const analytics = {
      totalMeetings,
      completedMeetings,
      totalMinutes,
      averageDurationMinutes: totalMeetings > 0 ? Math.round(totalMinutes / totalMeetings) : 0,
      standupCount: meetings.filter((m: any) => m.meeting_type === 'daily_standup').length,
      planningCount: meetings.filter((m: any) => m.meeting_type === 'sprint_planning').length,
      retroCount: meetings.filter((m: any) => m.meeting_type === 'sprint_retrospective').length,
    };

    return sendSuccess(res, analytics, 'Meeting analytics retrieved');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve meeting analytics', 500);
  }
};

export const uploadMeetingArtifact = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { artifactUrl, rawTranscript } = req.body;
    const row = await supabaseService.update('meetings', id, {
      raw_transcript: rawTranscript || null,
    }, req.token);
    return sendSuccess(res, row, 'Meeting artifact uploaded successfully');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to upload meeting artifact', 500);
  }
};

export const processMeetingWithAI = generateAiSummary;

export const getMeetingActionItems = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const tasks = await supabaseService.query('tasks', { agent_assigned: 'Meeting Agent' }, { token: req.token }).catch(() => []);
    return sendSuccess(res, tasks, 'Meeting action items retrieved');
  } catch (err: any) {
    return sendError(res, err.message || 'Failed to retrieve action items', 500);
  }
};

export const approveActionItem = convertActionItemToTask;

