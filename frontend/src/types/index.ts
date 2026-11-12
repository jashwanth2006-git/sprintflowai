export type RoleType =
  | 'admin'
  | 'project-manager'
  | 'product-owner'
  | 'scrum-master'
  | 'team-lead'
  | 'developer'
  | 'qa'
  | 'client';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: RoleType;
  title: string;
  workspace: string;
  status: 'online' | 'offline' | 'busy' | 'away';
}

export type PriorityLevel = 'urgent' | 'high' | 'medium' | 'low';
export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'in_review' | 'done';

export interface TaskItem {
  id: string;
  key: string; // e.g. "SF-104"
  projectId?: string;
  sprintId?: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: PriorityLevel;
  storyPoints: number;
  assignee?: {
    id?: string;
    name: string;
    avatar: string;
    role: string;
    email?: string;
  };
  reporter?: {
    id?: string;
    name: string;
    avatar: string;
  };
  tags: string[];
  agentAssigned?: string; // e.g. "Product Owner Agent"
  pullRequest?: string;
  epic?: string;
  dueDate?: string;
  startDate?: string;
  subtasks?: { id: string; title: string; completed: boolean }[];
  attachments?: { id: string; name: string; url: string; size?: string }[];
  commentsCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface TaskComment {
  id: string;
  taskId: string;
  author: {
    id: string;
    name: string;
    avatar: string;
    role?: string;
  };
  authorType: 'user' | 'ai_agent';
  agentName?: string;
  content: string;
  createdAt: string;
}

export interface PresenceUser {
  userId: string;
  name: string;
  avatar: string;
  role: string;
  status: 'online' | 'busy' | 'away' | 'offline';
  activeTaskId?: string;
  lastSeen: string;
}

export interface Sprint {
  id: string;
  number: number;
  name: string;
  goal: string;
  startDate: string;
  endDate: string;
  status: 'planned' | 'active' | 'completed';
  totalPoints: number;
  completedPoints: number;
  tasksCount: number;
  velocityForecast: number;
  riskScore: 'low' | 'medium' | 'high';
}

export type ProjectStatus = 'planning' | 'active' | 'on_hold' | 'completed' | 'archived';
export type ProjectVisibility = 'public' | 'private' | 'internal' | 'team';
export type ProjectHealth = 'healthy' | 'at_risk' | 'critical';

export interface ProjectMember {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
  projectRole: 'lead' | 'developer' | 'qa' | 'scrum_master' | 'product_owner' | 'contributor';
  assignedPoints: number;
}

export interface Project {
  id: string;
  workspaceId?: string;
  key: string;
  name: string;
  description: string;
  status: ProjectStatus;
  health: ProjectHealth;
  visibility?: ProjectVisibility;
  manager?: {
    id?: string;
    name: string;
    email?: string;
    avatar?: string;
    role?: string;
  };
  lead: {
    id?: string;
    name: string;
    email?: string;
    avatar: string;
    role: string;
  };
  startDate?: string;
  endDate?: string;
  objectives?: string[];
  activeSprint: string;
  progress: number;
  totalSprints: number;
  membersCount: number;
  members?: ProjectMember[];
  totalTasks?: number;
  completedTasks?: number;
  pendingTasks?: number;
  overdueTasks?: number;
  updatedAt: string;
  createdAt?: string;
  tags: string[];
}

export interface WorkspaceMember {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: RoleType;
  title: string;
  permissions: string[];
  assignedPoints: number;
  capacityPct: number;
  availability: 'online' | 'busy' | 'away' | 'offline';
  joinedAt: string;
}

export interface WorkspaceSettings {
  defaultSprintCadence: number; // in weeks
  allowAiAutonomy: boolean;
  visibility: 'private' | 'team' | 'public';
  requirePrReview: boolean;
  notifyOnSlippage: boolean;
}

export interface ActivityLog {
  id: string;
  workspaceId: string;
  projectId?: string;
  userId: string;
  userName: string;
  userAvatar: string;
  action: 'created' | 'updated' | 'archived' | 'deleted' | 'invited' | 'assigned' | 'completed';
  targetType: 'workspace' | 'project' | 'member' | 'sprint' | 'task';
  targetName: string;
  details: string;
  timestamp: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  description: string;
  owner: {
    id: string;
    name: string;
    email: string;
    avatar: string;
  };
  status: 'active' | 'archived' | 'suspended';
  members: WorkspaceMember[];
  projectsCount: number;
  createdAt: string;
  updatedAt: string;
  settings: WorkspaceSettings;
}

export interface AIAgent {
  id: string;
  name: string;
  role: string;
  tagline: string;
  description: string;
  avatarIcon: string;
  gradient: string;
  status: 'active' | 'processing' | 'idle' | 'warning';
  activeTasksCount: number;
  completedActions: number;
  confidenceScore: number;
  capabilities: string[];
  lastAction: string;
}

export interface MeetingDigest {
  id: string;
  title: string;
  date: string;
  duration: string;
  type: 'standup' | 'retrospective' | 'planning' | 'backlog_refinement';
  attendeesCount: number;
  keyDecisions: string[];
  actionItems: {
    id: string;
    task: string;
    assignee: string;
    status: 'pending' | 'created';
  }[];
  sentiment: 'positive' | 'neutral' | 'concerned';
  summary: string;
}

export interface QATestScenario {
  id: string;
  testId: string;
  title: string;
  category: 'unit' | 'integration' | 'e2e' | 'security' | 'regression';
  status: 'passed' | 'failed' | 'running' | 'queued';
  duration: string;
  coveragePct: number;
  generatedBy: string;
  lastRun: string;
  errorLog?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'agent' | 'task' | 'risk' | 'system';
  read: boolean;
  agentName?: string;
  actionUrl?: string;
}

export interface DocumentItem {
  id: string;
  title: string;
  type: 'prd' | 'architecture' | 'retrospective' | 'release_notes';
  author: string;
  updatedAt: string;
  status: 'draft' | 'review' | 'approved';
  tags: string[];
  summary: string;
}

export interface FilterOption {
  label: string;
  value: string;
}

export type RiskSeverity = 'critical' | 'high' | 'medium' | 'low';
export type RiskCategory =
  | 'sprint_slippage'
  | 'resource_burnout'
  | 'security_compliance'
  | 'ai_bottleneck'
  | 'budget_overrun';
export type RiskStatus = 'active' | 'mitigating' | 'resolved';

export interface RiskItem {
  id: string;
  key: string;
  title: string;
  description: string;
  category: RiskCategory;
  severity: RiskSeverity;
  score: number; // 0 - 100
  likelihood: 'high' | 'medium' | 'low';
  impact: 'critical' | 'high' | 'medium' | 'low';
  affectedEntity: {
    name: string;
    type: 'project' | 'sprint' | 'team' | 'agent' | 'infrastructure';
  };
  aiPrediction: string;
  aiMitigationPlan: string;
  status: RiskStatus;
  detectedAt: string;
  resolvedAt?: string;
  confidenceScore: number;
}

export interface SprintStandup {
  id: string;
  sprintId: string;
  workspaceId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  yesterdayWork: string;
  todayWork: string;
  blockers: string;
  aiSummary?: string;
  aiDetectedBlockers?: string[];
  createdAt: string;
}

export interface SprintRetrospective {
  id: string;
  sprintId: string;
  workspaceId: string;
  whatWentWell: string[];
  whatWentWrong: string[];
  whatCanBeImproved: string[];
  teamPerformanceSummary: string;
  sprintBlockers: string[];
  carryoverTasks: { id: string; key: string; title: string; points: number }[];
  status: 'draft' | 'approved' | 'archived';
  approvedBy?: string;
  approvedAt?: string;
  actionItems: SprintActionItem[];
  createdAt: string;
  updatedAt: string;
}

export interface SprintActionItem {
  id: string;
  retrospectiveId: string;
  sprintId: string;
  title: string;
  assigneeName: string;
  status: 'pending' | 'in_progress' | 'completed';
  createdAt: string;
}

export interface SprintPlanningRecommendation {
  id: string;
  sprintId: string;
  recommendedGoal: string;
  recommendedTaskIds: string[];
  capacityAnalysis: {
    totalTeamCapacity: number;
    recommendedPoints: number;
    developerAllocation: { name: string; allocatedPoints: number; capacityPct: number }[];
    overloadWarnings: string[];
  };
  explanation: string;
  status: 'proposed' | 'accepted' | 'rejected';
  createdAt: string;
}


// ==============================================================================
// MODULE 9: AI MEETING INTELLIGENCE TYPES
// ==============================================================================

export type MeetingCategoryType = 
  | 'daily_standup'
  | 'sprint_planning'
  | 'retrospective'
  | 'backlog_refinement'
  | 'architecture_review'
  | 'project_review'
  | 'technical_discussion'
  | 'client_meeting'
  | 'team_meeting';

export interface MeetingParticipant {
  id: string;
  meetingId: string;
  userId?: string;
  name: string;
  email?: string;
  role: string;
  attendanceStatus: 'attended' | 'invited' | 'declined' | 'absent';
  createdAt?: string;
}

export interface MeetingDecision {
  id: string;
  meetingId: string;
  decisionText: string;
  category: string;
  decidedBy?: string;
  impactLevel: 'low' | 'medium' | 'high' | 'critical';
  createdAt: string;
}

export interface MeetingActionItem {
  id: string;
  meetingId: string;
  taskTitle: string;
  description?: string;
  assigneeId?: string;
  assigneeName: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  deadline?: string;
  status: 'pending' | 'approved' | 'rejected' | 'converted';
  convertedTaskId?: string;
  acceptanceCriteria: string[];
  createdAt: string;
}

export interface MeetingRecording {
  id: string;
  meetingId: string;
  fileName: string;
  fileUrl: string;
  fileSizeBytes: number;
  durationSeconds: number;
  mimeType: string;
  createdAt: string;
}

export interface Meeting {
  id: string;
  workspaceId: string;
  projectId?: string;
  sprintId?: string;
  title: string;
  description?: string;
  meetingType: MeetingCategoryType;
  scheduledAt: string;
  durationMinutes?: number;
  agenda?: string;
  followUpRequired?: boolean;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  recordingUrl?: string;
  rawTranscript?: string;
  participants?: MeetingParticipant[];
  decisions?: MeetingDecision[];
  actionItems?: MeetingActionItem[];
  recordings?: MeetingRecording[];
  summary?: MeetingSummary;
  participantsCount?: number;
  actionItemsCount?: number;
  decisionsCount?: number;
  hasSummary?: boolean;
  createdAt: string;
}

export interface MeetingSummary {
  id: string;
  meetingId: string;
  executiveSummary: string;
  detailedSummary?: string;
  keyDecisions: string[] | MeetingDecision[];
  actionItems: any[];
  blockers: string[];
  risks?: string[];
  followUpRecommendations?: string[];
  sentiment: 'positive' | 'neutral' | 'concerned';
  generatedByAgent: string;
  createdAt: string;
}

export interface MeetingAnalyticsOverview {
  totalMeetings: number;
  upcomingMeetings: number;
  completedMeetings: number;
  pendingActionItems: number;
  decisionsMade: number;
  meetingsRequiringFollowUp: number;
  averageDurationMinutes: number;
  actionItemCompletionRatePct: number;
  unresolvedBlockers: number;
}

// ==============================================================================
// MODULE 10: ADVANCED RAG KNOWLEDGE BASE TYPES
// ==============================================================================

export type KnowledgeCategory = 
  | 'prd'
  | 'architecture'
  | 'api_spec'
  | 'runbook'
  | 'notes'
  | 'technical_design'
  | 'meeting_notes'
  | 'onboarding';

export interface KnowledgeDocument {
  id: string;
  workspaceId: string;
  projectId?: string;
  collectionId?: string;
  title: string;
  category: KnowledgeCategory;
  content: string;
  fileUrl?: string;
  fileType: string;
  fileSizeBytes: number;
  indexingStatus: 'pending' | 'processing' | 'indexed' | 'failed';
  chunksCount: number;
  errorMessage?: string;
  authorId?: string;
  authorName?: string;
  version: number;
  createdAt: string;
  updatedAt: string;
  chunks?: KnowledgeChunk[];
}

export interface KnowledgeCollection {
  id: string;
  workspaceId: string;
  projectId?: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  documentCount?: number;
  createdAt: string;
}

export interface KnowledgeChunk {
  id: string;
  documentId: string;
  workspaceId: string;
  chunkIndex: number;
  content: string;
  metadata: Record<string, any>;
  similarityScore?: number;
  documentTitle?: string;
  category?: string;
}

export interface KnowledgeConversation {
  id: string;
  workspaceId: string;
  projectId?: string;
  userId?: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages?: KnowledgeMessage[];
  messageCount?: number;
}

export interface KnowledgeMessage {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  citations: {
    documentTitle: string;
    chunkIndex: number;
    relevance: number;
  }[];
  feedback?: 'thumbs_up' | 'thumbs_down' | null;
  createdAt: string;
}

export interface KnowledgeAnalytics {
  totalDocuments: number;
  indexedDocuments: number;
  processingDocuments: number;
  failedDocuments: number;
  totalStorageBytes: number;
  totalChunks: number;
  collectionsCount: number;
}

// ==============================================================================
// MODULE 11: AI OBSERVABILITY & MONITORING TYPES
// ==============================================================================

export interface AiAgentConfiguration {
  id: string;
  name: string;
  role: string;
  isEnabled: boolean;
  modelName: string;
  temperature: number;
  maxTokens: number;
  dailyExecutionLimit: number;
  maxRetries: number;
  backoffMultiplier: number;
  status: 'active' | 'degraded' | 'disabled';
  lastExecution?: string;
  totalExecutions?: number;
  successRatePct?: number;
  avgLatencyMs?: number;
  failureCount?: number;
  totalTokens?: number;
  estimatedCostUsd?: number;
  updatedAt: string;
}

export interface AiWorkflowExecution {
  id: string;
  workspaceId: string;
  projectId?: string;
  workflowName: string;
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  nodes: {
    node: string;
    status: 'completed' | 'failed' | 'running';
    durationMs: number;
    agentName: string;
    confidence?: number;
    error?: string;
  }[];
  currentNode?: string;
  durationMs: number;
  finalOutput?: any;
  errorMessage?: string;
  retryCount: number;
  createdAt: string;
  completedAt?: string;
}

export interface AiAgentMetric {
  id: string;
  agentId: string;
  periodStart: string;
  periodEnd: string;
  totalExecutions: number;
  successfulExecutions: number;
  failedExecutions: number;
  avgLatencyMs: number;
  totalTokens: number;
  estimatedCostUsd: number;
  createdAt: string;
}

export interface AiMonitoringOverview {
  totalExecutions: number;
  successfulExecutions: number;
  failedExecutions: number;
  avgExecutionLatencyMs: number;
  avgTokenConsumption: number;
  totalTokens: number;
  estimatedAiApiCostUsd: number;
  agentAvailabilityPct: number;
  activeAiWorkflows: number;
}

export interface AiErrorAlert {
  id: string;
  agentId: string;
  agentName: string;
  errorCategory: string;
  errorMessage: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  status: 'active' | 'resolved' | 'investigating';
  retryAttempted: boolean;
}


// ==============================================================================
// MODULE 12: GITHUB INTEGRATION & DEVELOPER INTELLIGENCE
// ==============================================================================

export interface GithubIntegration {
  id: string;
  workspaceId: string;
  githubLogin: string;
  avatarUrl?: string;
  status: 'active' | 'revoked' | 'expired';
  scope: string;
  createdAt: string;
  updatedAt: string;
}

export interface GithubRepository {
  id: string;
  workspaceId: string;
  projectId?: string;
  githubRepoId: number;
  name: string;
  fullName: string;
  ownerLogin: string;
  ownerAvatarUrl?: string;
  htmlUrl: string;
  description?: string;
  defaultBranch: string;
  language?: string;
  languages: Record<string, number>;
  openPrsCount: number;
  openIssuesCount: number;
  lastCommitAt?: string;
  isSynced: boolean;
  createdAt: string;
}

export interface GithubCommit {
  id: string;
  repositoryId: string;
  projectId?: string;
  sha: string;
  message: string;
  authorName: string;
  authorEmail?: string;
  authorAvatarUrl?: string;
  committedAt: string;
  branch: string;
  url: string;
  taskId?: string;
  taskKey?: string;
}

export interface GithubPullRequest {
  id: string;
  repositoryId: string;
  projectId?: string;
  prNumber: number;
  title: string;
  body?: string;
  htmlUrl: string;
  state: 'open' | 'closed' | 'merged';
  authorLogin: string;
  authorAvatarUrl?: string;
  sourceBranch: string;
  targetBranch: string;
  isMerged: boolean;
  mergedAt?: string;
  reviewStatus: 'pending' | 'approved' | 'changes_requested' | 'reviewed';
  reviewers: string[];
  linkedTaskIds: string[];
  aiReviewSummary?: string;
  aiCodeQualityScore?: number;
  aiRecommendations?: string[];
  aiPotentialBugs?: string[];
  aiTestRecommendations?: string[];
  createdAt: string;
  updatedAt: string;
}

// ==============================================================================
// MODULE 13: ADVANCED REPORTS & BUSINESS ANALYTICS
// ==============================================================================

export interface ExecutiveAnalytics {
  workspaceId: string;
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  delayedProjects: number;
  overallCompletionRatePct: number;
  activeSprintsCount: number;
  teamProductivityScore: number;
  projectHealthScore: number;
  riskDistribution: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  period: string;
}

export interface ProjectAnalytics {
  projectId: string;
  projectName: string;
  completionRatePct: number;
  healthScore: number;
  milestones: { name: string; targetDate: string; isCompleted: boolean }[];
  plannedVsActual: { plannedDays: number; actualDays: number; varianceDays: number };
  taskDistribution: { backlog: number; todo: number; inProgress: number; inReview: number; done: number };
}

export interface SprintAnalyticsBreakdown {
  sprintId: string;
  sprintName: string;
  velocity: number;
  plannedPoints: number;
  completedPoints: number;
  carryoverTasksCount: number;
  historicalVelocityAverage: number;
  burndown: { day: string; remainingPoints: number; idealPoints: number }[];
}

export interface TeamAnalyticsData {
  memberId: string;
  memberName: string;
  avatar: string;
  role: string;
  assignedTasksCount: number;
  completedTasksCount: number;
  capacityUtilizationPct: number;
  avgCycleTimeDays: number;
  blockerResolutionHours: number;
}

export interface AnalyticsReport {
  id: string;
  workspaceId: string;
  projectId?: string;
  title: string;
  reportType: 'executive' | 'project_health' | 'sprint_velocity' | 'team_productivity' | 'risk_forecast' | 'custom';
  format: 'pdf' | 'excel' | 'csv' | 'json';
  periodStart: string;
  periodEnd: string;
  data: any;
  aiExecutiveSummary: string;
  fileUrl?: string;
  createdAt: string;
}

export interface ScheduledReportConfig {
  id: string;
  workspaceId: string;
  projectId?: string;
  name: string;
  reportType: string;
  frequency: 'weekly' | 'monthly' | 'sprint_end';
  recipients: string[];
  format: 'pdf' | 'excel' | 'csv';
  isActive: boolean;
  lastRunAt?: string;
  nextRunAt?: string;
  createdAt: string;
}

// ==============================================================================
// MODULE 14: CLIENT PORTAL & STAKEHOLDER COLLABORATION
// ==============================================================================

export interface ClientProjectAccess {
  id: string;
  clientUserId: string;
  projectId: string;
  workspaceId: string;
  canViewDeliverables: boolean;
  canApproveDeliverables: boolean;
  canSubmitFeedback: boolean;
  createdAt: string;
}

export interface Deliverable {
  id: string;
  projectId: string;
  workspaceId: string;
  title: string;
  description?: string;
  milestoneName?: string;
  status: 'pending' | 'approved' | 'rejected' | 'changes_requested';
  version: string;
  fileUrl: string;
  fileSizeBytes: number;
  mimeType: string;
  isApprovedForClient: boolean;
  clientFeedback?: string;
  approvedBy?: string;
  approvedAt?: string;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClientFeedback {
  id: string;
  projectId: string;
  clientId: string;
  clientName?: string;
  deliverableId?: string;
  feedbackType: 'general' | 'deliverable_review' | 'milestone_signoff' | 'blocker';
  subject: string;
  message: string;
  rating?: number;
  status: 'submitted' | 'under_review' | 'resolved' | 'closed';
  createdAt: string;
}

export interface ChangeRequest {
  id: string;
  projectId: string;
  clientId: string;
  clientName?: string;
  title: string;
  description: string;
  impactUrgency: 'low' | 'medium' | 'high' | 'critical';
  estimatedEffortPoints?: number;
  status: 'pending' | 'approved_by_pm' | 'rejected' | 'in_sprint' | 'completed';
  convertedTaskId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StakeholderDiscussion {
  id: string;
  projectId: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  topic: string;
  content: string;
  isPublicToClient: boolean;
  createdAt: string;
}

export interface ClientDashboardData {
  assignedProjects: {
    id: string;
    name: string;
    key: string;
    description?: string;
    completionRatePct: number;
    currentMilestone: string;
    status: string;
    targetDeadline: string;
    approvedDeliverablesCount: number;
    pendingApprovalsCount: number;
  }[];
  deliverables: Deliverable[];
  recentUpdates: {
    id: string;
    title: string;
    date: string;
    type: 'milestone' | 'deliverable' | 'announcement';
    description: string;
  }[];
  pendingApprovalsCount: number;
}

export interface UserRoleRecord {
  id: string;
  userId?: string;
  user_id?: string;
  email: string;
  role: RoleType | null;
  status: 'unassigned' | 'pending' | 'assigned' | 'revoked' | 'suspended';
  is_blocked?: boolean;
  isBlocked?: boolean;
  block_type?: 'none' | 'temporary' | 'permanent';
  blockType?: 'none' | 'temporary' | 'permanent';
  blocked_by_name?: string;
  blockedByName?: string;
  blocked_by_role?: string;
  blockedByRole?: string;
  blocked_at?: string;
  blockedAt?: string;
  block_reason?: string;
  blockReason?: string;
  assignedBy?: string;
  assignedByName?: string;
  assigned_by_name?: string;
  assignedAt?: string;
  assigned_at?: string;
  workspaceId?: string;
  workspace_id?: string;
  department?: string;
  notes?: string;
  name?: string;
  createdAt: string;
  updatedAt: string;
}

