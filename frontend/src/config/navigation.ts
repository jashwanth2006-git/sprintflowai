import {
  LayoutDashboard,
  FolderKanban,
  ListTodo,
  Layers,
  Kanban,
  Video,
  ShieldCheck,
  BarChart3,
  FileSpreadsheet,
  FileText,
  Bot,
  Bell,
  Users,
  Settings,
  Sparkles,
  Activity,
  GitPullRequest,
  Briefcase,
  Shield,
  ShieldAlert,
  Code2,
  Bug,
  LucideIcon,
  UserPlus,
} from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
  badgeVariant?: 'default' | 'cyan' | 'emerald' | 'purple' | 'amber';
  description?: string;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export interface RoleNavigationMeta {
  id: string;
  name: string;
  path: string;
  statusNote: string;
  badgeBg: string;
  iconColor: string;
  icon: LucideIcon;
}

export const ROLE_NAVIGATION_META: Record<string, RoleNavigationMeta> = {
  admin: {
    id: 'admin',
    name: 'Platform Admin',
    path: '/dashboard/admin',
    statusNote: 'Platform Infrastructure • Root Access',
    badgeBg: 'border-rose-500/20 bg-rose-950/20',
    iconColor: 'text-rose-400',
    icon: Shield,
  },
  'project-manager': {
    id: 'project-manager',
    name: 'Project Manager',
    path: '/dashboard/project-manager',
    statusNote: 'Team & Project Allocation • Real-time Portfolio Health',
    badgeBg: 'border-indigo-500/20 bg-indigo-950/20',
    iconColor: 'text-indigo-400',
    icon: FolderKanban,
  },
  'product-owner': {
    id: 'product-owner',
    name: 'Product Owner',
    path: '/dashboard/product-owner',
    statusNote: 'Requirements AI • Backlog Groomed',
    badgeBg: 'border-cyan-500/20 bg-cyan-950/20',
    iconColor: 'text-cyan-400',
    icon: ListTodo,
  },
  'scrum-master': {
    id: 'scrum-master',
    name: 'Scrum Master',
    path: '/dashboard/scrum-master',
    statusNote: 'Sprint Operations • Velocity 46.5 pts',
    badgeBg: 'border-purple-500/20 bg-purple-950/20',
    iconColor: 'text-purple-400',
    icon: Layers,
  },
  'team-lead': {
    id: 'team-lead',
    name: 'Team Leader',
    path: '/dashboard/team-lead',
    statusNote: 'Project Lead • Member Role Allocation',
    badgeBg: 'border-blue-500/20 bg-blue-950/20',
    iconColor: 'text-blue-400',
    icon: Users,
  },
  developer: {
    id: 'developer',
    name: 'Developer',
    path: '/dashboard/developer',
    statusNote: 'Developer Focus • Active Tasks',
    badgeBg: 'border-emerald-500/20 bg-emerald-950/20',
    iconColor: 'text-emerald-400',
    icon: Code2,
  },
  qa: {
    id: 'qa',
    name: 'QA Engineer',
    path: '/dashboard/qa',
    statusNote: 'Quality Automation • 98.4% Passing',
    badgeBg: 'border-amber-500/20 bg-amber-950/20',
    iconColor: 'text-amber-400',
    icon: ShieldCheck,
  },
  client: {
    id: 'client',
    name: 'Client Stakeholder',
    path: '/dashboard/client',
    statusNote: 'Protected Gateway • Verified Portal',
    badgeBg: 'border-cyan-500/20 bg-cyan-950/20',
    iconColor: 'text-cyan-400',
    icon: Briefcase,
  },
  unassigned: {
    id: 'unassigned',
    name: 'Unassigned Account',
    path: '/dashboard/unassigned',
    statusNote: 'Access Restricted • Role Required in user_roles',
    badgeBg: 'border-amber-500/20 bg-amber-950/20',
    iconColor: 'text-amber-400',
    icon: ShieldAlert,
  },
};

// ROLE-SPECIFIC NAVIGATION CONFIGURATIONS
export function getNavSectionsForRole(roleId: string): NavSection[] {
  switch (roleId) {
    case 'unassigned':
      return [
        {
          title: 'Access Restricted',
          items: [
            {
              label: 'No Role Assigned',
              href: '/dashboard/unassigned',
              icon: ShieldAlert,
              badge: 'Restricted',
              badgeVariant: 'amber',
              description: 'Pending role assignment in user_roles table',
            },
            {
              label: 'Public Website',
              href: '/',
              icon: LayoutDashboard,
              description: 'Return to public home page',
            },
          ],
        },
      ];
    case 'developer':
      return [
        {
          title: 'My Work & Agile',
          items: [
            {
              label: 'Dashboard',
              href: '/dashboard/developer',
              icon: LayoutDashboard,
              description: 'Assigned tasks & sprint progress',
            },
            {
              label: 'Kanban Board',
              href: '/dashboard/developer/kanban',
              icon: Kanban,
              badge: 'My Tasks',
              badgeVariant: 'cyan',
              description: 'Active task workflow & status moves',
            },
            {
              label: 'Sprints',
              href: '/dashboard/developer/sprints',
              icon: Layers,
              badge: 'Sprint 14',
              badgeVariant: 'purple',
              description: 'Active sprint timeline & committed points',
            },
            {
              label: 'Backlog',
              href: '/dashboard/developer/backlog',
              icon: ListTodo,
              description: 'User stories & acceptance criteria',
            },
          ],
        },
        {
          title: 'Code & Execution',
          items: [
            {
              label: 'GitHub Intelligence',
              href: '/dashboard/github',
              icon: GitPullRequest,
              badge: 'Commits',
              badgeVariant: 'purple',
              description: 'Commits, PRs & automated task links',
            },
            {
              label: 'Meetings',
              href: '/dashboard/meetings',
              icon: Video,
              badge: 'Standup',
              badgeVariant: 'cyan',
              description: 'Daily standups & extracted action items',
            },
          ],
        },
        {
          title: 'Knowledge & System',
          items: [
            {
              label: 'Documents',
              href: '/dashboard/documents',
              icon: FileText,
              badge: 'Specs',
              badgeVariant: 'cyan',
              description: 'Architecture specs & technical notes',
            },
            {
              label: 'AI Assistant',
              href: '/dashboard/ai-agents',
              icon: Bot,
              badge: 'Copilot',
              badgeVariant: 'cyan',
              description: 'AI code assistant & agent mesh',
            },
            {
              label: 'Notifications',
              href: '/dashboard/notifications',
              icon: Bell,
              badge: '3 New',
              badgeVariant: 'amber',
              description: 'Real-time assignments & PR alerts',
            },
            {
              label: 'Settings',
              href: '/dashboard/settings',
              icon: Settings,
              description: 'Profile & personal preferences',
            },
          ],
        },
      ];

    case 'qa':
      return [
        {
          title: 'Quality & Defect Tracking',
          items: [
            {
              label: 'Dashboard',
              href: '/dashboard/qa',
              icon: LayoutDashboard,
              description: 'Test health & bug distribution',
            },
            {
              label: 'QA Automation',
              href: '/dashboard/qa/automation',
              icon: ShieldCheck,
              badge: '98.4%',
              badgeVariant: 'emerald',
              description: 'Test suites, Gherkin criteria & runs',
            },
            {
              label: 'Kanban (In Review)',
              href: '/dashboard/qa/kanban',
              icon: Kanban,
              badge: 'Review',
              badgeVariant: 'amber',
              description: 'Verify tasks ready for verification',
            },
            {
              label: 'Defect & Bug Tracker',
              href: '/dashboard/qa/bugs',
              icon: Bug,
              badge: 'Bugs',
              badgeVariant: 'amber',
              description: 'Live defect logging, severity & triaging',
            },
            {
              label: 'GitHub PR Reviews',
              href: '/dashboard/github',
              icon: GitPullRequest,
              badge: 'PR Diffs',
              badgeVariant: 'purple',
              description: 'Advisory AI review & test coverage',
            },
          ],
        },
        {
          title: 'Agile Alignment',
          items: [
            {
              label: 'Sprints',
              href: '/dashboard/sprints',
              icon: Layers,
              description: 'Sprint commitments & QA sign-off',
            },
            {
              label: 'Backlog Stories',
              href: '/dashboard/backlog',
              icon: ListTodo,
              description: 'User story acceptance criteria',
            },
            {
              label: 'Meetings',
              href: '/dashboard/meetings',
              icon: Video,
              description: 'Sprint planning & bug triage meetings',
            },
          ],
        },
        {
          title: 'Knowledge & System',
          items: [
            {
              label: 'Documents',
              href: '/dashboard/documents',
              icon: FileText,
              badge: 'RAG',
              badgeVariant: 'cyan',
              description: 'Specifications & test plans',
            },
            {
              label: 'AI Assistant',
              href: '/dashboard/ai-agents',
              icon: Bot,
              badge: 'QA Agent',
              badgeVariant: 'cyan',
              description: 'Automated test generator agent',
            },
            {
              label: 'Notifications',
              href: '/dashboard/notifications',
              icon: Bell,
              badge: '3 New',
              badgeVariant: 'amber',
              description: 'Bug alerts & sprint test notifications',
            },
            {
              label: 'Settings',
              href: '/dashboard/settings',
              icon: Settings,
              description: 'Account settings',
            },
          ],
        },
      ];

    case 'product-owner':
      return [
        {
          title: 'Product Backlog & Agile',
          items: [
            {
              label: 'Dashboard',
              href: '/dashboard/product-owner',
              icon: LayoutDashboard,
              description: 'Product health & release milestones',
            },
            {
              label: 'Backlog Refinement',
              href: '/dashboard/product-owner/backlog',
              icon: ListTodo,
              badge: 'AI Stories',
              badgeVariant: 'cyan',
              description: 'Epics, user stories & INVEST breakdown',
            },
            {
              label: 'Projects Portfolio',
              href: '/dashboard/product-owner/roadmap',
              icon: FolderKanban,
              badge: '4 Active',
              badgeVariant: 'cyan',
              description: 'Project goals & roadmaps',
            },
            {
              label: 'Sprints Overview',
              href: '/dashboard/sprints',
              icon: Layers,
              description: 'Sprint goals & backlog priority',
            },
            {
              label: 'Kanban Board',
              href: '/dashboard/kanban',
              icon: Kanban,
              description: 'Story progression & done validation',
            },
          ],
        },
        {
          title: 'Requirements & Stakeholders',
          items: [
            {
              label: 'Documents & PRDs',
              href: '/dashboard/documents',
              icon: FileText,
              badge: 'PRD RAG',
              badgeVariant: 'cyan',
              description: 'Product specs & customer research',
            },
            {
              label: 'Meetings Intelligence',
              href: '/dashboard/meetings',
              icon: Video,
              description: 'Stakeholder discovery & backlog sync',
            },
            {
              label: 'Client Feedback Hub',
              href: '/dashboard/product-owner/feedback',
              icon: Briefcase,
              badge: 'Feedback',
              badgeVariant: 'purple',
              description: 'Change requests & client feedback',
            },
            {
              label: 'AI Assistant',
              href: '/dashboard/ai-agents',
              icon: Bot,
              badge: 'PO Agent',
              badgeVariant: 'cyan',
              description: 'Autonomous user story generation',
            },
          ],
        },
        {
          title: 'Reports & Organization',
          items: [
            {
              label: 'Reports',
              href: '/dashboard/reports',
              icon: FileSpreadsheet,
              description: 'Sprint summaries & delivery metrics',
            },
            {
              label: 'Notifications',
              href: '/dashboard/notifications',
              icon: Bell,
              badge: '3 New',
              badgeVariant: 'amber',
              description: 'Feature sign-offs & change requests',
            },
            {
              label: 'Settings',
              href: '/dashboard/settings',
              icon: Settings,
              description: 'Workspace configuration',
            },
          ],
        },
      ];

    case 'scrum-master':
      return [
        {
          title: 'Sprint Operations & Agile',
          items: [
            {
              label: 'Dashboard',
              href: '/dashboard/scrum-master',
              icon: LayoutDashboard,
              description: 'Sprint burndown & team health',
            },
            {
              label: 'Sprint Planning',
              href: '/dashboard/scrum-master/planning',
              icon: Layers,
              badge: 'Planning',
              badgeVariant: 'purple',
              description: 'Capacity calculation & sprint goals',
            },
            {
              label: 'Interactive Kanban',
              href: '/dashboard/scrum-master/kanban',
              icon: Kanban,
              description: 'Identify bottlenecks & in-flight tasks',
            },
            {
              label: 'Product Backlog',
              href: '/dashboard/backlog',
              icon: ListTodo,
              description: 'Story estimation & priority queue',
            },
            {
              label: 'Projects',
              href: '/dashboard/projects',
              icon: FolderKanban,
              description: 'Project timelines & milestones',
            },
          ],
        },
        {
          title: 'Ceremonies & Velocity',
          items: [
            {
              label: 'Ceremonies & Standups',
              href: '/dashboard/meetings',
              icon: Video,
              badge: 'Standups',
              badgeVariant: 'cyan',
              description: 'Standups, retros & automated action items',
            },
            {
              label: 'Sprint Velocity & Burndown',
              href: '/dashboard/scrum-master/velocity',
              icon: BarChart3,
              badge: 'Velocity',
              badgeVariant: 'emerald',
              description: 'Velocity trends & cycle time metrics',
            },
            {
              label: 'Retrospectives & Reports',
              href: '/dashboard/scrum-master/retros',
              icon: FileSpreadsheet,
              badge: 'Retros',
              badgeVariant: 'cyan',
              description: 'Sprint retrospective generation',
            },
            {
              label: 'Team Capacity',
              href: '/dashboard/team',
              icon: Users,
              badge: 'Capacity',
              badgeVariant: 'purple',
              description: 'Member point limits & allocation',
            },
          ],
        },
        {
          title: 'AI Tools & Settings',
          items: [
            {
              label: 'Scrum AI Agent',
              href: '/dashboard/ai-agents',
              icon: Bot,
              badge: 'Scrum Master',
              badgeVariant: 'cyan',
              description: 'Autonomous sprint optimization',
            },
            {
              label: 'Documents',
              href: '/dashboard/documents',
              icon: FileText,
              description: 'Agile charters & team agreements',
            },
            {
              label: 'Notifications',
              href: '/dashboard/notifications',
              icon: Bell,
              badge: '3 New',
              badgeVariant: 'amber',
              description: 'Blocker warnings & sprint status',
            },
            {
              label: 'Settings',
              href: '/dashboard/settings',
              icon: Settings,
              description: 'Sprint parameters & working hours',
            },
          ],
        },
      ];

    case 'team-lead':
      return [
        {
          title: 'Leadership & Agile Delivery',
          items: [
            {
              label: 'Dashboard',
              href: '/dashboard/team-lead',
              icon: LayoutDashboard,
              description: 'Team velocity, blockers & PR flow',
            },
            {
              label: 'Projects Portfolio',
              href: '/dashboard/projects',
              icon: FolderKanban,
              badge: '4 Active',
              badgeVariant: 'cyan',
              description: 'Architecture health & milestones',
            },
            {
              label: 'Kanban Board',
              href: '/dashboard/kanban',
              icon: Kanban,
              description: 'Task distribution & workflow health',
            },
            {
              label: 'Sprints',
              href: '/dashboard/sprints',
              icon: Layers,
              description: 'Commitments & delivery pace',
            },
            {
              label: 'Backlog',
              href: '/dashboard/backlog',
              icon: ListTodo,
              description: 'Technical debt & story feasibility',
            },
          ],
        },
        {
          title: 'Engineering & Code Health',
          items: [
            {
              label: 'GitHub Intelligence',
              href: '/dashboard/github',
              icon: GitPullRequest,
              badge: 'PR Reviews',
              badgeVariant: 'purple',
              description: 'Code review mesh & commit stream',
            },
            {
              label: 'Technical Standups',
              href: '/dashboard/meetings',
              icon: Video,
              description: 'Architecture syncs & design reviews',
            },
          ],
        },
        {
          title: 'Team Workload & Intelligence',
          items: [
            {
              label: 'Team Allocation',
              href: '/dashboard/team-lead/workload',
              icon: Users,
              badge: 'Workload',
              badgeVariant: 'cyan',
              description: 'Balance workloads across engineers',
            },
            {
              label: 'Analytics & Insights',
              href: '/dashboard/analytics',
              icon: BarChart3,
              description: 'Team productivity & burndown',
            },
            {
              label: 'Architecture Specs',
              href: '/dashboard/team-lead/architecture',
              icon: FileText,
              badge: 'Specs',
              badgeVariant: 'cyan',
              description: 'System designs & API documentation',
            },
            {
              label: 'AI Copilot Force',
              href: '/dashboard/ai-agents',
              icon: Bot,
              badge: '6 Mesh',
              badgeVariant: 'cyan',
              description: 'Autonomous engineering agents',
            },
            {
              label: 'Notifications',
              href: '/dashboard/notifications',
              icon: Bell,
              badge: '3 New',
              badgeVariant: 'amber',
              description: 'PR reviews & blocker alerts',
            },
            {
              label: 'Settings',
              href: '/dashboard/settings',
              icon: Settings,
              description: 'Team rules & repository configs',
            },
          ],
        },
      ];

    case 'project-manager':
      return [
        {
          title: 'Teams & Project Allocation',
          items: [
            {
              label: 'Dashboard',
              href: '/dashboard/project-manager',
              icon: LayoutDashboard,
              description: 'Teams allocation, portfolio health & delivery',
            },
            {
              label: 'Teams & Team Leads',
              href: '/dashboard/team',
              icon: Users,
              badge: '4 Teams',
              badgeVariant: 'cyan',
              description: 'Organization teams & assigned team leads',
            },
            {
              label: 'Projects Portfolio',
              href: '/dashboard/projects',
              icon: FolderKanban,
              badge: '4 Active',
              badgeVariant: 'cyan',
              description: 'Project goals, budgets & team assignments',
            },
            {
              label: 'Sprints Tracking',
              href: '/dashboard/sprints',
              icon: Layers,
              badge: 'Sprint 14',
              badgeVariant: 'purple',
              description: 'Cross-team delivery commitments & milestones',
            },
          ],
        },
        {
          title: 'Governance & Alignment',
          items: [
            {
              label: 'Meetings Intelligence',
              href: '/dashboard/meetings',
              icon: Video,
              description: 'Leadership standups & executive action items',
            },
            {
              label: 'Business Analytics',
              href: '/dashboard/analytics',
              icon: BarChart3,
              description: 'Cross-project velocity & delivery burnup',
            },
            {
              label: 'Reports & Exports',
              href: '/dashboard/reports',
              icon: FileSpreadsheet,
              badge: 'Exports',
              badgeVariant: 'emerald',
              description: 'PDF, CSV & Excel portfolio reports',
            },
            {
              label: 'Notifications',
              href: '/dashboard/notifications',
              icon: Bell,
              badge: '3 New',
              badgeVariant: 'amber',
              description: 'Milestone & schedule alerts',
            },
            {
              label: 'Settings',
              href: '/dashboard/settings',
              icon: Settings,
              description: 'Workspace & team configurations',
            },
          ],
        },
      ];

    case 'client':
      return [
        {
          title: 'Stakeholder Portal',
          items: [
            {
              label: 'Dashboard',
              href: '/dashboard/client',
              icon: LayoutDashboard,
              description: 'Executive project overview, deliverables sign-off & change requests',
            },
            {
              label: 'Reports & Analytics',
              href: '/dashboard/reports',
              icon: FileSpreadsheet,
              badge: 'Exports',
              badgeVariant: 'emerald',
              description: 'Milestone summaries & performance exports',
            },
            {
              label: 'Notifications',
              href: '/dashboard/notifications',
              icon: Bell,
              badge: '3 New',
              badgeVariant: 'amber',
              description: 'Deliverable ready & milestone alerts',
            },
            {
              label: 'Settings',
              href: '/dashboard/settings',
              icon: Settings,
              description: 'Account security & notification preferences',
            },
          ],
        },
      ];

    case 'admin':
    default:
      return [
        {
          title: 'Platform Infrastructure',
          items: [
            {
              label: 'Dashboard',
              href: '/dashboard/admin',
              icon: LayoutDashboard,
              description: 'Server health, compute & telemetry radar',
            },
            {
              label: 'User Provisioning & Roles',
              href: '/dashboard/admin/users',
              icon: UserPlus,
              badge: 'Root Access',
              badgeVariant: 'amber',
              description: 'Create accounts & assign 8 roles',
            },
            {
              label: 'AI Monitoring Center',
              href: '/dashboard/admin/ai-monitoring',
              icon: Activity,
              badge: 'Live',
              badgeVariant: 'emerald',
              description: '6-agent health, LangGraph DAGs & telemetry',
            },
            {
              label: 'Risk Telemetry Radar',
              href: '/dashboard/admin#risk-analysis',
              icon: ShieldAlert,
              badge: 'System Guard',
              badgeVariant: 'purple',
              description: 'Platform delivery risks & threat analysis',
            },
          ],
        },
        {
          title: 'System & Governance',
          items: [
            {
              label: 'Audit & Notifications',
              href: '/dashboard/notifications',
              icon: Bell,
              badge: 'System',
              badgeVariant: 'cyan',
              description: 'System-wide event alerts & logs',
            },
            {
              label: 'Platform Settings',
              href: '/dashboard/settings',
              icon: Settings,
              description: 'Workspace configuration & API models',
            },
          ],
        },
      ];
  }
}

// Fallback exports for backward compatibility
export const MAIN_NAV_ITEMS: NavItem[] = getNavSectionsForRole('admin').flatMap((s) => s.items);
export const NAV_SECTIONS: NavSection[] = getNavSectionsForRole('admin');
export const CLIENT_NAV_SECTIONS: NavSection[] = getNavSectionsForRole('client');
