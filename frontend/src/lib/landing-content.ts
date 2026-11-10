/**
 * SprintFlow AI — Mission Control Landing Content & Copy
 * Single source of truth for all landing data.
 */

export interface AgentInfo {
  id: string;
  name: string;
  shortName: string;
  role: string;
  color: string;
  capabilities: string[];
}

export const AGENTS: Record<string, AgentInfo> = {
  po: {
    id: 'po',
    name: 'Product Owner Agent',
    shortName: 'PO',
    role: 'Backlog Refinement',
    color: '#7DD3FC',
    capabilities: [
      'Decomposes epics into Gherkin user stories',
      'Calculates business ROI & urgency priority',
      'Validates acceptance criteria coverage',
    ],
  },
  sm: {
    id: 'sm',
    name: 'Scrum Master Agent',
    shortName: 'SM',
    role: 'Sprint Orchestration',
    color: '#C4B5FD',
    capabilities: [
      'Conducts automated async standup digests',
      'Forecasts velocity & balances capacity',
      'Rebalances tickets to prevent sprint spillover',
    ],
  },
  qa: {
    id: 'qa',
    name: 'QA Engineer Agent',
    shortName: 'QA',
    role: 'Test Scenario Generation',
    color: '#FCA5A5',
    capabilities: [
      'Parses criteria to Playwright e2e suites',
      'Detects edge cases & negative testing paths',
      'Maps regression risks for active PRs',
    ],
  },
  meeting: {
    id: 'meeting',
    name: 'Meeting Agent',
    shortName: 'Meeting',
    role: 'Voice & Standup Intelligence',
    color: '#FDE68A',
    capabilities: [
      'Transcribes meetings to action items',
      'Auto-links discussions to Jira/GitHub issues',
      'Generates daily Slack & Email executive digests',
    ],
  },
  knowledge: {
    id: 'knowledge',
    name: 'Knowledge Agent',
    shortName: 'Knowledge',
    role: 'Codebase RAG & Architecture',
    color: '#86EFAC',
    capabilities: [
      'Semantic codebase & PR vector search',
      'Prevents duplicate architectural implementations',
      'Answers developer inquiries in sub-second SLA',
    ],
  },
  risk: {
    id: 'risk',
    name: 'Risk Agent',
    shortName: 'Risk',
    role: 'Bottleneck & Slippage Radar',
    color: '#FDBA74',
    capabilities: [
      'Monitors PR review latency & commit churn',
      'Flags cross-ticket dependency deadlocks',
      'Warns of delivery slippage 3 days early',
    ],
  },
};

export const HERO_CONTENT = {
  eyebrow: '6 AGENTS ONLINE · SPRINT 14 RUNNING',
  h1: 'Describe the feature. Your agents plan the sprint.',
  sub: "SprintFlow's six AI agents turn a one-line idea into scoped stories, estimates, tests and a balanced sprint plan — while your team keeps shipping.",
  primaryCta: 'Start free',
  secondaryCta: 'Watch the agents work ↓',
  trustRow: ['No credit card', 'SOC 2-ready', 'Live in 2 minutes'],
  defaultPrompt: 'Add SSO login with Okta for enterprise workspaces',
  simulationLogs: [
    { agent: 'PO', color: '#7DD3FC', text: 'Split into 4 stories · wrote acceptance criteria (Gherkin)' },
    { agent: 'Knowledge', color: '#86EFAC', text: 'Found existing auth module: /lib/auth/session.ts' },
    { agent: 'SM', color: '#C4B5FD', text: 'Estimated 13 pts · fits Sprint 15 at 82% capacity' },
    { agent: 'QA', color: '#FCA5A5', text: 'Generated 11 test scenarios · 3 edge cases flagged' },
    { agent: 'Risk', color: '#FDBA74', text: 'Medium risk: depends on SF-101 (in review)' },
    { agent: 'Meeting', color: '#FDE68A', text: "Added to tomorrow's standup agenda" },
  ],
  simulationStories: [
    { id: 'SF-142', title: 'Okta SAML 2.0 IdP handshake & metadata parsing', points: '5 pts', agent: 'PO' },
    { id: 'SF-143', title: 'Tenant workspace domain routing middleware', points: '3 pts', agent: 'SM' },
    { id: 'SF-144', title: 'Automated Playwright SSO redirect & session test suite', points: '5 pts', agent: 'QA' },
  ],
};

export const PARTNER_LOGOS = [
  { name: 'AeroTech Systems', placeholder: 'AEROTECH' },
  { name: 'KiteScale Labs', placeholder: 'KITESCALE' },
  { name: 'HyperGrid Cloud', placeholder: 'HYPERGRID' },
  { name: 'VectorMesh AI', placeholder: 'VECTORMESH' },
  { name: 'OmniFlow Data', placeholder: 'OMNIFLOW' },
  { name: 'SignalPeak Eng', placeholder: 'SIGNALPEAK' },
];

export const LIFECYCLE_PHASES = [
  {
    step: '01',
    phase: 'Idea',
    title: 'PRD & Feature Ingestion',
    leadAgent: 'Knowledge Agent',
    leadColor: '#86EFAC',
    desc: 'One-line feature prompts, customer notes, or Jira tickets are ingested into the live project context.',
  },
  {
    step: '02',
    phase: 'Backlog',
    title: 'Story Decomposition & Acceptance',
    leadAgent: 'Product Owner Agent',
    leadColor: '#7DD3FC',
    desc: 'Features are split into granular user stories with Gherkin scenarios and value priority rankings.',
  },
  {
    step: '03',
    phase: 'Planning',
    title: 'Capacity & Velocity Math',
    leadAgent: 'Scrum Master Agent',
    leadColor: '#C4B5FD',
    desc: 'Calculates team velocity, points capacity, and balances workload in under 40 seconds.',
  },
  {
    step: '04',
    phase: 'Build',
    title: 'Contextual Development & PR Tracking',
    leadAgent: 'Knowledge Agent',
    leadColor: '#86EFAC',
    desc: 'Engineers receive instant semantic architecture decisions with bi-directional GitHub PR synchronization.',
  },
  {
    step: '05',
    phase: 'Test',
    title: 'Autonomous QA Verification',
    leadAgent: 'QA Engineer Agent',
    leadColor: '#FCA5A5',
    desc: 'Acceptance criteria translate into Playwright test scripts, edge case tests, and regression maps.',
  },
  {
    step: '06',
    phase: 'Ship',
    title: 'Release & Dependency Clearance',
    leadAgent: 'Risk Agent',
    leadColor: '#FDBA74',
    desc: 'Continuous bottleneck radar clears blockers and verifies zero regression slippage prior to deploy.',
  },
  {
    step: '07',
    phase: 'Learn',
    title: 'Retrospective & Metric Optimization',
    leadAgent: 'Meeting Agent',
    leadColor: '#FDE68A',
    desc: 'Standup digests, velocity variance, and retrospective learnings feed automatically into the next sprint.',
  },
];

export interface RoleShowcaseData {
  id: string;
  label: string;
  title: string;
  badge: string;
  bullets: string[];
}

export const ROLE_SHOWCASE: Record<string, RoleShowcaseData> = {
  po: {
    id: 'po',
    label: 'Product Owner',
    title: 'Eliminate backlog refinement drag',
    badge: 'Backlog ROI Matrix',
    bullets: [
      'Autonomous feature-to-story decomposition with Gherkin criteria',
      'Value-driven story prioritization based on strategic objectives',
      'Continuous dependency validation against active engineering sprints',
    ],
  },
  sm: {
    id: 'sm',
    label: 'Scrum Master',
    title: 'Autonomous standups & velocity balance',
    badge: 'Sprint Load Balancer',
    bullets: [
      'Async voice & Slack standups synthesized into sprint blockers',
      'Predictive burndown trajectories flagging capacity crunches',
      'Auto-reallocation of tickets to keep team sprint commitment on track',
    ],
  },
  dev: {
    id: 'dev',
    label: 'Developer',
    title: 'Focus view & sub-second code context',
    badge: 'Codebase RAG Index',
    bullets: [
      'Semantic search across repository architecture and previous PRs',
      'Auto-linking of commits and PR statuses directly to Kanban tickets',
      'Zero context switching with inline acceptance criteria and test mocks',
    ],
  },
  qa: {
    id: 'qa',
    label: 'QA Engineer',
    title: 'Zero-touch test scenario generation',
    badge: 'Playwright Generator',
    bullets: [
      'Specs morph into executable end-to-end Playwright code snippets',
      'Automated boundary condition and security edge case synthesis',
      'Real-time regression risk radar mapped to every incoming pull request',
    ],
  },
  pm: {
    id: 'pm',
    label: 'Project Manager',
    title: 'Portfolio health & delivery confidence',
    badge: 'Cross-Squad Radar',
    bullets: [
      'Live visibility across all workspaces, squads, and milestones',
      'Early warning notifications on PR review lag and dependency blocks',
      'One-click client deliverable approval portal and executive exports',
    ],
  },
  lead: {
    id: 'lead',
    label: 'Team Lead',
    title: 'Engineering workload & architectural gates',
    badge: 'Capacity Heatmap',
    bullets: [
      'Live engineer capacity visualizer preventing developer burnout',
      'Automated PR review assignment based on architectural expertise',
      'Strict quality gates ensuring zero unverified code hits production',
    ],
  },
};

export const PROOF_CONTENT = {
  // TODO: replace with verified numbers prior to broad public announcement
  metrics: [
    { value: '99.9%', label: 'Uptime SLA', desc: 'Enterprise cloud infrastructure' },
    { value: '40s', label: 'Average Sprint Plan', desc: 'Down from 4-hour meetings' },
    { value: '3 Days', label: 'Earlier Risk Warnings', desc: 'Proactive slippage detection' },
    { value: '500+', label: 'Projects Managed', desc: 'Autonomous delivery lifecycle' },
  ],
  testimonial: {
    quote:
      'SprintFlow AI transformed our two-week sprint cycle. The agents scope features, surface dependency risks, and write our test specs before standup even begins.',
    author: 'Engineering Director [PLACEHOLDER]',
    role: 'Head of Core Infrastructure [PLACEHOLDER]',
    company: 'Enterprise Cloud Squad [PLACEHOLDER]',
  },
};

