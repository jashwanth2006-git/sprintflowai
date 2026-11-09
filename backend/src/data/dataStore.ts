import fs from 'fs';
import path from 'path';
import { Workspace, Project, WorkspaceMember, ActivityLog } from '../models/types';

interface StoreData {
  workspaces: Workspace[];
  projects: Project[];
  activities: ActivityLog[];
}

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'store.json');

const INITIAL_MEMBERS: WorkspaceMember[] = [
  {
    id: 'm-1',
    name: 'Alex Rivera',
    email: 'alex@sprintflow.ai',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    role: 'team-lead',
    title: 'Staff AI Engineer & Tech Lead',
    permissions: ['admin:all', 'write:projects', 'manage:team', 'manage:sprints'],
    assignedPoints: 13,
    capacityPct: 85,
    availability: 'online',
    joinedAt: '2026-01-15',
  },
  {
    id: 'm-2',
    name: 'Elena Rostova',
    email: 'elena@sprintflow.ai',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&auto=format&fit=crop&q=80',
    role: 'developer',
    title: 'Principal Frontend Architect',
    permissions: ['write:projects', 'manage:sprints'],
    assignedPoints: 11,
    capacityPct: 75,
    availability: 'online',
    joinedAt: '2026-01-20',
  },
  {
    id: 'm-3',
    name: 'Marcus Chen',
    email: 'marcus@sprintflow.ai',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    role: 'qa',
    title: 'QA Lead & Security Auditor',
    permissions: ['write:qa', 'read:all'],
    assignedPoints: 10,
    capacityPct: 90,
    availability: 'busy',
    joinedAt: '2026-02-01',
  },
  {
    id: 'm-4',
    name: 'Devon Vance',
    email: 'devon@sprintflow.ai',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
    role: 'developer',
    title: 'Cloud & Infrastructure Lead',
    permissions: ['write:projects', 'read:all'],
    assignedPoints: 8,
    capacityPct: 60,
    availability: 'away',
    joinedAt: '2026-02-15',
  },
  {
    id: 'm-5',
    name: 'Sarah Jenkins',
    email: 'sarah@sprintflow.ai',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80',
    role: 'project-manager',
    title: 'Senior Technical Project Manager',
    permissions: ['write:projects', 'manage:team', 'manage:sprints'],
    assignedPoints: 6,
    capacityPct: 50,
    availability: 'online',
    joinedAt: '2026-01-10',
  },
];

const INITIAL_WORKSPACES: Workspace[] = [
  {
    id: 'ws-1',
    name: 'SprintFlow Core AI Lab',
    slug: 'sprintflow-core',
    description: 'Primary engineering workspace for multi-agent autonomous framework development and LLM runtime.',
    owner: {
      id: 'usr-1',
      name: 'Alex Rivera',
      email: 'admin@sprintflow.ai',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    },
    status: 'active',
    projectsCount: 4,
    createdAt: '2026-01-15T09:00:00Z',
    updatedAt: '2026-11-05T09:00:00Z',
    settings: {
      defaultSprintCadence: 2,
      allowAiAutonomy: true,
      visibility: 'team',
      requirePrReview: true,
      notifyOnSlippage: true,
    },
    members: INITIAL_MEMBERS,
  },
  {
    id: 'ws-2',
    name: 'Acme Enterprise Solutions',
    slug: 'acme-enterprise',
    description: 'Client-facing production systems, enterprise SAML integrations, and multi-tenant billing suites.',
    owner: {
      id: 'usr-2',
      name: 'Sarah Jenkins',
      email: 'sarah@acme.com',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&auto=format&fit=crop&q=80',
    },
    status: 'active',
    projectsCount: 2,
    createdAt: '2026-03-01T10:00:00Z',
    updatedAt: '2026-11-04T12:00:00Z',
    settings: {
      defaultSprintCadence: 3,
      allowAiAutonomy: false,
      visibility: 'private',
      requirePrReview: true,
      notifyOnSlippage: true,
    },
    members: [INITIAL_MEMBERS[0], INITIAL_MEMBERS[4]],
  },
  {
    id: 'ws-3',
    name: 'CyberSec Innovations Lab',
    slug: 'cybersec-lab',
    description: 'Zero-trust security verification, automated penetration tests, and vulnerability audit suites.',
    owner: {
      id: 'usr-3',
      name: 'Marcus Chen',
      email: 'marcus@global.org',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    },
    status: 'active',
    projectsCount: 1,
    createdAt: '2026-04-10T14:30:00Z',
    updatedAt: '2026-11-03T18:00:00Z',
    settings: {
      defaultSprintCadence: 2,
      allowAiAutonomy: true,
      visibility: 'team',
      requirePrReview: true,
      notifyOnSlippage: true,
    },
    members: [INITIAL_MEMBERS[2], INITIAL_MEMBERS[3]],
  },
];

const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    workspaceId: 'ws-1',
    key: 'SFA',
    name: 'SprintFlow Core AI Engine',
    description: 'LangGraph multi-agent orchestration framework for autonomous sprint refinement.',
    status: 'active',
    health: 'healthy',
    visibility: 'team',
    lead: {
      id: 'm-1',
      name: 'Alex Rivera',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      role: 'Staff AI Engineer',
      email: 'alex@sprintflow.ai',
    },
    startDate: '2026-08-01',
    endDate: '2026-11-30',
    objectives: [
      'Deploy autonomous LangGraph multi-agent pipeline',
      'Reduce sprint backlog refinement time by 80%',
      'Achieve 98% test coverage with automated QA synthesis',
    ],
    activeSprint: 'Sprint 14',
    progress: 78,
    totalSprints: 18,
    membersCount: 12,
    totalTasks: 48,
    completedTasks: 36,
    pendingTasks: 10,
    overdueTasks: 2,
    updatedAt: '10 mins ago',
    createdAt: '2026-08-01',
    tags: ['AI Agent', 'FastAPI', 'LangGraph'],
    members: [
      {
        id: 'm-1',
        name: 'Alex Rivera',
        email: 'alex@sprintflow.ai',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
        role: 'Staff AI Engineer',
        projectRole: 'lead',
        assignedPoints: 13,
      },
      {
        id: 'm-2',
        name: 'Elena Rostova',
        email: 'elena@sprintflow.ai',
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&auto=format&fit=crop&q=80',
        role: 'Principal Frontend Architect',
        projectRole: 'developer',
        assignedPoints: 11,
      },
      {
        id: 'm-3',
        name: 'Marcus Chen',
        email: 'marcus@sprintflow.ai',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
        role: 'QA Lead',
        projectRole: 'qa',
        assignedPoints: 8,
      },
    ],
  },
  {
    id: 'proj-2',
    workspaceId: 'ws-1',
    key: 'NEX',
    name: 'Next-Gen SaaS Web Workspace',
    description: 'Modern Next.js 15 enterprise dark mode interface with interactive real-time canvas.',
    status: 'active',
    health: 'healthy',
    visibility: 'team',
    lead: {
      id: 'm-2',
      name: 'Elena Rostova',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&auto=format&fit=crop&q=80',
      role: 'Principal Frontend Architect',
      email: 'elena@sprintflow.ai',
    },
    startDate: '2026-08-15',
    endDate: '2026-12-15',
    objectives: [
      'Design tokenized glassmorphism design system',
      'Implement real-time role-based navigation with 8 dashboards',
      'Optimize Web Vitals to 100 on desktop & mobile',
    ],
    activeSprint: 'Sprint 14',
    progress: 92,
    totalSprints: 14,
    membersCount: 8,
    totalTasks: 34,
    completedTasks: 31,
    pendingTasks: 3,
    overdueTasks: 0,
    updatedAt: '25 mins ago',
    createdAt: '2026-08-15',
    tags: ['Next.js 15', 'Tailwind', 'TypeScript'],
    members: [
      {
        id: 'm-2',
        name: 'Elena Rostova',
        email: 'elena@sprintflow.ai',
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&auto=format&fit=crop&q=80',
        role: 'Principal Frontend Architect',
        projectRole: 'lead',
        assignedPoints: 11,
      },
      {
        id: 'm-4',
        name: 'Devon Vance',
        email: 'devon@sprintflow.ai',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
        role: 'Infrastructure Lead',
        projectRole: 'developer',
        assignedPoints: 6,
      },
    ],
  },
  {
    id: 'proj-3',
    workspaceId: 'ws-1',
    key: 'SEC',
    name: 'Zero-Trust Supabase Auth & RBAC',
    description: 'Enterprise security layer with role-based policies, audit logs, and row-level security.',
    status: 'active',
    health: 'healthy',
    visibility: 'private',
    lead: {
      id: 'm-3',
      name: 'Marcus Chen',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
      role: 'Security Lead',
      email: 'marcus@sprintflow.ai',
    },
    startDate: '2026-09-01',
    endDate: '2026-11-20',
    objectives: [
      'Enforce row-level security (RLS) across all tenant tables',
      'Automate session revocation and biometric OAuth passkeys',
      'Pass SOC2 Type II compliance audit',
    ],
    activeSprint: 'Sprint 12',
    progress: 85,
    totalSprints: 12,
    membersCount: 6,
    totalTasks: 26,
    completedTasks: 22,
    pendingTasks: 4,
    overdueTasks: 0,
    updatedAt: '1 hour ago',
    createdAt: '2026-09-01',
    tags: ['Supabase', 'Security', 'PostgreSQL'],
    members: [
      {
        id: 'm-3',
        name: 'Marcus Chen',
        email: 'marcus@sprintflow.ai',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
        role: 'Security Lead',
        projectRole: 'lead',
        assignedPoints: 10,
      },
    ],
  },
  {
    id: 'proj-4',
    workspaceId: 'ws-1',
    key: 'DAT',
    name: 'Realtime WebSocket Event Mesh',
    description: 'Cloudflare R2 event distribution and Supabase Realtime pub/sub synchronization pipeline.',
    status: 'planning',
    health: 'at_risk',
    visibility: 'internal',
    lead: {
      id: 'm-4',
      name: 'Devon Vance',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
      role: 'Infrastructure Lead',
      email: 'devon@sprintflow.ai',
    },
    startDate: '2026-10-01',
    endDate: '2026-12-30',
    objectives: [
      'Build low-latency WebSocket gateway on Cloudflare Workers',
      'Stream real-time task modifications to connected dashboard clients',
      'Maintain sub-50ms round-trip latency at 10,000 req/sec',
    ],
    activeSprint: 'Sprint 8',
    progress: 42,
    totalSprints: 16,
    membersCount: 5,
    totalTasks: 22,
    completedTasks: 9,
    pendingTasks: 11,
    overdueTasks: 2,
    updatedAt: '3 hours ago',
    createdAt: '2026-10-01',
    tags: ['Realtime', 'Cloudflare', 'WebSockets'],
    members: [
      {
        id: 'm-4',
        name: 'Devon Vance',
        email: 'devon@sprintflow.ai',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
        role: 'Infrastructure Lead',
        projectRole: 'lead',
        assignedPoints: 8,
      },
    ],
  },
];

const INITIAL_ACTIVITIES: ActivityLog[] = [
  {
    id: 'act-1',
    workspaceId: 'ws-1',
    projectId: 'proj-1',
    userId: 'm-1',
    userName: 'Alex Rivera',
    userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    action: 'created',
    targetType: 'project',
    targetName: 'SprintFlow Core AI Engine',
    details: 'Initialized project repository and assigned 4 multi-agent workers.',
    timestamp: '15 mins ago',
  },
  {
    id: 'act-2',
    workspaceId: 'ws-1',
    projectId: 'proj-1',
    userId: 'm-2',
    userName: 'Elena Rostova',
    userAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&auto=format&fit=crop&q=80',
    action: 'completed',
    targetType: 'sprint',
    targetName: 'Sprint 13 Burndown',
    details: 'Completed 42 story points with zero regressions.',
    timestamp: '2 hours ago',
  },
  {
    id: 'act-3',
    workspaceId: 'ws-1',
    userId: 'm-5',
    userName: 'Sarah Jenkins',
    userAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80',
    action: 'invited',
    targetType: 'member',
    targetName: 'Marcus Chen',
    details: 'Added as QA Lead with security policy write permissions.',
    timestamp: '1 day ago',
  },
];

class DataStore {
  private data: StoreData;

  constructor() {
    this.data = this.loadData();
  }

  private loadData(): StoreData {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        try {
          fs.mkdirSync(DATA_DIR, { recursive: true });
        } catch {
          // Read-only or sandbox environment
        }
      }
      if (fs.existsSync(DATA_FILE)) {
        const fileContent = fs.readFileSync(DATA_FILE, 'utf-8');
        return JSON.parse(fileContent);
      }
    } catch {
      // Ignore and use defaults
    }

    const defaultData: StoreData = {
      workspaces: INITIAL_WORKSPACES,
      projects: INITIAL_PROJECTS,
      activities: INITIAL_ACTIVITIES,
    };
    try {
      this.saveData(defaultData);
    } catch {
      // Ignore
    }
    return defaultData;
  }

  private saveData(dataToSave?: StoreData): void {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        try {
          fs.mkdirSync(DATA_DIR, { recursive: true });
        } catch {
          return;
        }
      }
      fs.writeFileSync(DATA_FILE, JSON.stringify(dataToSave || this.data, null, 2), 'utf-8');
    } catch {
      // In-memory fallback
    }
  }

  // Workspaces
  public getWorkspaces(): Workspace[] {
    return this.data.workspaces;
  }

  public getWorkspaceById(id: string): Workspace | undefined {
    return this.data.workspaces.find((w) => w.id === id);
  }

  public createWorkspace(ws: Omit<Workspace, 'id' | 'createdAt' | 'updatedAt' | 'projectsCount'>): Workspace {
    const newWs: Workspace = {
      ...ws,
      id: `ws-${Date.now()}`,
      projectsCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.data.workspaces.unshift(newWs);
    this.logActivity({
      workspaceId: newWs.id,
      userId: ws.owner.id,
      userName: ws.owner.name,
      userAvatar: ws.owner.avatar,
      action: 'created',
      targetType: 'workspace',
      targetName: newWs.name,
      details: `Created workspace "${newWs.name}"`,
    });
    this.saveData();
    return newWs;
  }

  public updateWorkspace(id: string, updates: Partial<Workspace>): Workspace | null {
    const idx = this.data.workspaces.findIndex((w) => w.id === id);
    if (idx === -1) return null;

    this.data.workspaces[idx] = {
      ...this.data.workspaces[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.logActivity({
      workspaceId: id,
      userId: 'system',
      userName: 'Administrator',
      userAvatar: '',
      action: 'updated',
      targetType: 'workspace',
      targetName: this.data.workspaces[idx].name,
      details: 'Updated workspace configuration settings',
    });
    this.saveData();
    return this.data.workspaces[idx];
  }

  public deleteWorkspace(id: string): boolean {
    const idx = this.data.workspaces.findIndex((w) => w.id === id);
    if (idx === -1) return false;

    const [deleted] = this.data.workspaces.splice(idx, 1);
    // Cascade delete projects belonging to this workspace
    this.data.projects = this.data.projects.filter((p) => p.workspaceId !== id);
    this.data.activities = this.data.activities.filter((a) => a.workspaceId !== id);
    this.saveData();
    return true;
  }

  // Workspace Members
  public getWorkspaceMembers(workspaceId: string): WorkspaceMember[] {
    const ws = this.getWorkspaceById(workspaceId);
    return ws ? ws.members : [];
  }

  public addWorkspaceMember(workspaceId: string, memberData: Omit<WorkspaceMember, 'id' | 'joinedAt'>): WorkspaceMember | null {
    const ws = this.getWorkspaceById(workspaceId);
    if (!ws) return null;

    const newMember: WorkspaceMember = {
      ...memberData,
      id: `m-${Date.now()}`,
      joinedAt: new Date().toISOString().split('T')[0],
    };
    ws.members.push(newMember);
    this.logActivity({
      workspaceId,
      userId: 'system',
      userName: 'Workspace Admin',
      userAvatar: '',
      action: 'invited',
      targetType: 'member',
      targetName: newMember.name,
      details: `Invited ${newMember.name} (${newMember.email}) as ${newMember.role}`,
    });
    this.saveData();
    return newMember;
  }

  public updateWorkspaceMember(workspaceId: string, memberId: string, updates: Partial<WorkspaceMember>): WorkspaceMember | null {
    const ws = this.getWorkspaceById(workspaceId);
    if (!ws) return null;

    const memberIdx = ws.members.findIndex((m) => m.id === memberId);
    if (memberIdx === -1) return null;

    ws.members[memberIdx] = {
      ...ws.members[memberIdx],
      ...updates,
    };
    this.saveData();
    return ws.members[memberIdx];
  }

  public removeWorkspaceMember(workspaceId: string, memberId: string): boolean {
    const ws = this.getWorkspaceById(workspaceId);
    if (!ws) return false;

    const memberIdx = ws.members.findIndex((m) => m.id === memberId);
    if (memberIdx === -1) return false;

    const [removed] = ws.members.splice(memberIdx, 1);
    this.logActivity({
      workspaceId,
      userId: 'system',
      userName: 'Workspace Admin',
      userAvatar: '',
      action: 'deleted',
      targetType: 'member',
      targetName: removed.name,
      details: `Removed member ${removed.name} from workspace`,
    });
    this.saveData();
    return true;
  }

  // Projects
  public getProjects(workspaceId?: string): Project[] {
    if (workspaceId) {
      return this.data.projects.filter((p) => p.workspaceId === workspaceId);
    }
    return this.data.projects;
  }

  public getProjectById(id: string): Project | undefined {
    return this.data.projects.find((p) => p.id === id);
  }

  public createProject(proj: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Project {
    const newProj: Project = {
      ...proj,
      id: `proj-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: 'Just now',
    };
    this.data.projects.unshift(newProj);

    // Update projectsCount on workspace
    const ws = this.getWorkspaceById(newProj.workspaceId);
    if (ws) {
      ws.projectsCount = (ws.projectsCount || 0) + 1;
    }

    this.logActivity({
      workspaceId: newProj.workspaceId,
      projectId: newProj.id,
      userId: 'system',
      userName: newProj.lead.name || 'Project Lead',
      userAvatar: newProj.lead.avatar || '',
      action: 'created',
      targetType: 'project',
      targetName: newProj.name,
      details: `Created new project ${newProj.name} (${newProj.key})`,
    });

    this.saveData();
    return newProj;
  }

  public updateProject(id: string, updates: Partial<Project>): Project | null {
    const idx = this.data.projects.findIndex((p) => p.id === id);
    if (idx === -1) return null;

    this.data.projects[idx] = {
      ...this.data.projects[idx],
      ...updates,
      updatedAt: 'Just now',
    };

    this.logActivity({
      workspaceId: this.data.projects[idx].workspaceId,
      projectId: id,
      userId: 'system',
      userName: 'Project Manager',
      userAvatar: '',
      action: 'updated',
      targetType: 'project',
      targetName: this.data.projects[idx].name,
      details: `Updated details for project ${this.data.projects[idx].name}`,
    });

    this.saveData();
    return this.data.projects[idx];
  }

  public archiveProject(id: string): Project | null {
    const proj = this.getProjectById(id);
    if (!proj) return null;

    proj.status = 'archived';
    proj.updatedAt = 'Just now';

    this.logActivity({
      workspaceId: proj.workspaceId,
      projectId: id,
      userId: 'system',
      userName: 'Project Manager',
      userAvatar: '',
      action: 'archived',
      targetType: 'project',
      targetName: proj.name,
      details: `Archived project ${proj.name} (${proj.key})`,
    });

    this.saveData();
    return proj;
  }

  public deleteProject(id: string): boolean {
    const idx = this.data.projects.findIndex((p) => p.id === id);
    if (idx === -1) return false;

    const [deleted] = this.data.projects.splice(idx, 1);
    const ws = this.getWorkspaceById(deleted.workspaceId);
    if (ws && ws.projectsCount > 0) {
      ws.projectsCount -= 1;
    }

    this.logActivity({
      workspaceId: deleted.workspaceId,
      userId: 'system',
      userName: 'Project Manager',
      userAvatar: '',
      action: 'deleted',
      targetType: 'project',
      targetName: deleted.name,
      details: `Deleted project ${deleted.name} (${deleted.key})`,
    });

    this.saveData();
    return true;
  }

  // Activities
  public getActivities(workspaceId?: string): ActivityLog[] {
    if (workspaceId) {
      return this.data.activities.filter((a) => a.workspaceId === workspaceId);
    }
    return this.data.activities;
  }

  public logActivity(activityData: Omit<ActivityLog, 'id' | 'timestamp'>): ActivityLog {
    const newAct: ActivityLog = {
      ...activityData,
      id: `act-${Date.now()}`,
      timestamp: 'Just now',
    };
    this.data.activities.unshift(newAct);
    // keep max 100 activities
    if (this.data.activities.length > 100) {
      this.data.activities = this.data.activities.slice(0, 100);
    }
    this.saveData();
    return newAct;
  }
}

export const db = new DataStore();
export const dataStore = db;

