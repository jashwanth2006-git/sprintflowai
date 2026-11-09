import {
  Project,
  Workspace,
  WorkspaceMember,
  Task,
  Sprint,
  Meeting,
  RiskAssessment,
  Deliverable,
  Notification,
  AiAgentExecution,
  ActivityLog,
  UserStory,
} from '../models/types';

// ==============================================================================
// BIDIRECTIONAL REPOSITORIES: POSTGRESQL (snake_case) <-> FRONTEND (camelCase)
// ==============================================================================

export const toCamel = (obj: any): any => {
  if (Array.isArray(obj)) {
    return obj.map(toCamel);
  }
  if (obj !== null && typeof obj === 'object') {
    const n: Record<string, any> = {};
    for (const key of Object.keys(obj)) {
      const camelKey = key.replace(/_([a-z0-9])/g, (_, letter) => letter.toUpperCase());
      n[camelKey] = toCamel(obj[key]);
    }
    return n;
  }
  return obj;
};

export const toSnake = (obj: any): any => {
  if (Array.isArray(obj)) {
    return obj.map(toSnake);
  }
  if (obj !== null && typeof obj === 'object') {
    const n: Record<string, any> = {};
    for (const key of Object.keys(obj)) {
      const snakeKey = key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
      n[snakeKey] = toSnake(obj[key]);
    }
    return n;
  }
  return obj;
};

export function mapProjectFromDb(row: any): Project {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    key: row.key || 'PRJ',
    name: row.name,
    description: row.description || '',
    status: row.status || 'planning',
    health: row.health || 'healthy',
    visibility: row.visibility || 'team',
    manager: {
      id: row.manager_id,
      name: row.manager_name || 'Sarah Jenkins',
      email: row.manager_email || 'pm@sprintflow.ai',
      avatar: row.manager_avatar || 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&auto=format&fit=crop&q=80',
      role: 'Project Manager',
    },
    lead: {
      id: row.lead_id,
      name: row.lead_name || 'Alex Rivera',
      email: row.lead_email || 'lead@sprintflow.ai',
      avatar: row.lead_avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      role: 'Team Leader',
    },
    startDate: row.start_date || new Date().toISOString().split('T')[0],
    endDate: row.end_date || new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0],
    objectives: Array.isArray(row.objectives) ? row.objectives : [],
    activeSprint: row.active_sprint || 'Sprint 1',
    progress: row.progress || 0,
    totalSprints: row.total_sprints || 1,
    membersCount: row.members_count || 1,
    members: row.members || [],
    totalTasks: row.total_tasks || 0,
    completedTasks: row.completed_tasks || 0,
    pendingTasks: row.pending_tasks || 0,
    overdueTasks: row.overdue_tasks || 0,
    updatedAt: row.updated_at || new Date().toISOString(),
    createdAt: row.created_at || new Date().toISOString(),
    tags: Array.isArray(row.tags) ? row.tags : ['Agile'],
  };
}

export function mapWorkspaceFromDb(row: any): Workspace {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description || '',
    owner: {
      id: row.owner_id || 'usr-root',
      name: row.owner_name || 'Administrator',
      email: row.owner_email || 'admin@sprintflow.ai',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    },
    status: row.status || 'active',
    membersCount: row.members_count || 1,
    projectsCount: row.projects_count || 1,
    settings: {
      defaultSprintCadence: row.default_sprint_cadence || 2,
      allowAiAutonomy: row.allow_ai_autonomy ?? true,
      visibility: row.visibility || 'team',
      requirePrReview: true,
      notifyOnSlippage: true,
    },
    members: row.members || [],
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}

export function mapTaskFromDb(row: any): Task {
  return {
    id: row.id,
    projectId: row.project_id,
    sprintId: row.sprint_id || undefined,
    key: row.key || `SF-${row.id.slice(0, 4)}`,
    title: row.title,
    description: row.description || '',
    status: row.status || 'todo',
    priority: row.priority || 'medium',
    storyPoints: row.story_points || 3,
    assignee: row.assignee_id
      ? {
          id: row.assignee_id,
          name: row.assignee_name || 'Team Member',
          avatar: row.assignee_avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
          role: row.assignee_role || 'Developer',
        }
      : undefined,
    tags: Array.isArray(row.tags) ? row.tags : [],
    agentAssigned: row.agent_assigned || undefined,
    epic: row.epic || undefined,
    startDate: row.start_date || undefined,
    dueDate: row.due_date || undefined,
    subtasks: Array.isArray(row.subtasks) ? row.subtasks : [],
    commentsCount: row.comments_count || 0,
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}

export function mapSprintFromDb(row: any): Sprint {
  return {
    id: row.id,
    projectId: row.project_id,
    number: row.number || 1,
    name: row.name,
    goal: row.goal || '',
    status: row.status || 'planning',
    startDate: row.start_date || new Date().toISOString(),
    endDate: row.end_date || new Date(Date.now() + 14 * 86400000).toISOString(),
    totalPoints: row.total_points || 0,
    completedPoints: row.completed_points || 0,
    velocityForecast: row.velocity_forecast || 0,
    riskScore: row.risk_score || 'low',
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}

export function mapMeetingFromDb(row: any): Meeting {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    projectId: row.project_id,
    sprintId: row.sprint_id,
    title: row.title,
    description: row.description || '',
    meetingType: row.meeting_type || 'daily_standup',
    scheduledAt: row.scheduled_at || new Date().toISOString(),
    durationMinutes: row.duration_minutes || 30,
    status: row.status || 'scheduled',
    agenda: row.agenda || '',
    followUpRequired: false,
    rawTranscript: row.raw_transcript,
    createdAt: row.created_at || new Date().toISOString(),
  };
}

export function mapDeliverableFromDb(row: any): Deliverable {
  return {
    id: row.id,
    projectId: row.project_id,
    workspaceId: row.workspace_id,
    title: row.title,
    description: row.description || '',
    milestoneName: row.milestone_name || 'Milestone',
    status: row.status || 'pending',
    version: row.version || 'v1.0.0',
    fileUrl: row.file_url,
    fileSizeBytes: row.file_size_bytes || 0,
    mimeType: row.mime_type || 'application/pdf',
    isApprovedForClient: row.is_approved_for_client ?? true,
    approvedAt: row.approved_at,
    dueDate: row.due_date || new Date().toISOString().split('T')[0],
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}

export function mapRiskFromDb(row: any): RiskAssessment {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    projectId: row.project_id,
    riskType: row.risk_type || 'slippage',
    severity: row.severity || 'medium',
    probability: parseFloat(row.probability) || 0.5,
    title: row.title,
    description: row.description || '',
    impactSummary: row.impact_summary || '',
    mitigationRecommendations: Array.isArray(row.mitigation_recommendations) ? row.mitigation_recommendations : [],
    status: row.status || 'active',
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}

export function mapNotificationFromDb(row: any): Notification {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    userId: row.user_id,
    title: row.title,
    message: row.message,
    type: row.type || 'info',
    link: row.link || '/dashboard',
    read: row.read || false,
    createdAt: row.created_at || new Date().toISOString(),
  };
}

