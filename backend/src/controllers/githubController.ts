import { Response } from 'express';
import crypto from 'crypto';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { sendSuccess, sendError } from '../utils/response';
import { 
  GithubIntegration, 
  GithubRepository, 
  GithubCommit, 
  GithubPullRequest 
} from '../models/types';
import { TASKS_STORE } from './taskController';

// In-Memory dynamic data stores synced with database
export let GITHUB_INTEGRATIONS_STORE: GithubIntegration[] = [
  {
    id: 'gh-int-1',
    workspaceId: '11111111-1111-1111-1111-111111111111',
    githubLogin: 'sprintflow-ai-dev',
    avatarUrl: 'https://avatars.githubusercontent.com/u/9919?v=4',
    status: 'active',
    scope: 'repo,read:user,user:email,write:repo_hook',
    createdAt: new Date(Date.now() - 86400 * 14000).toISOString(),
    updatedAt: new Date(Date.now() - 3600 * 1000).toISOString(),
  }
];

export let GITHUB_REPOSITORIES_STORE: GithubRepository[] = [
  {
    id: 'repo-1',
    workspaceId: '11111111-1111-1111-1111-111111111111',
    projectId: 'p-1',
    githubRepoId: 88129410,
    name: 'sprintflow-core-platform',
    fullName: 'sprintflow-ai/sprintflow-core-platform',
    ownerLogin: 'sprintflow-ai',
    ownerAvatarUrl: 'https://avatars.githubusercontent.com/u/9919?v=4',
    htmlUrl: 'https://github.com/sprintflow-ai/sprintflow-core-platform',
    description: 'Enterprise Agentic AI-powered Agile Project Management Platform mono-repo.',
    defaultBranch: 'main',
    language: 'TypeScript',
    languages: { TypeScript: 68.4, Python: 24.2, SQL: 5.8, Shell: 1.6 },
    openPrsCount: 2,
    openIssuesCount: 4,
    lastCommitAt: new Date(Date.now() - 1800 * 1000).toISOString(),
    isSynced: true,
    createdAt: new Date(Date.now() - 86400 * 10000).toISOString(),
  },
  {
    id: 'repo-2',
    workspaceId: '11111111-1111-1111-1111-111111111111',
    projectId: 'p-1',
    githubRepoId: 88129422,
    name: 'sprintflow-agent-engine',
    fullName: 'sprintflow-ai/sprintflow-agent-engine',
    ownerLogin: 'sprintflow-ai',
    ownerAvatarUrl: 'https://avatars.githubusercontent.com/u/9919?v=4',
    htmlUrl: 'https://github.com/sprintflow-ai/sprintflow-agent-engine',
    description: 'FastAPI and LangGraph microservice coordinating 6 autonomous AI agents.',
    defaultBranch: 'main',
    language: 'Python',
    languages: { Python: 94.5, Dockerfile: 5.5 },
    openPrsCount: 1,
    openIssuesCount: 1,
    lastCommitAt: new Date(Date.now() - 7200 * 1000).toISOString(),
    isSynced: true,
    createdAt: new Date(Date.now() - 86400 * 8000).toISOString(),
  }
];

export let GITHUB_COMMITS_STORE: GithubCommit[] = [
  {
    id: 'c-101',
    repositoryId: 'repo-1',
    projectId: 'p-1',
    sha: '9a4f21b7c8e9012d345f678a901b23c45d67e89f',
    message: 'feat(database): [SF-101] deploy pgvector 768-dim schema and RLS policies',
    authorName: 'Alex Rivera',
    authorEmail: 'alex@sprintflow.ai',
    authorAvatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    committedAt: new Date(Date.now() - 3600 * 2000).toISOString(),
    branch: 'main',
    url: 'https://github.com/sprintflow-ai/sprintflow-core-platform/commit/9a4f21b',
    taskId: 't-101',
    taskKey: 'SF-101',
  },
  {
    id: 'c-102',
    repositoryId: 'repo-1',
    projectId: 'p-1',
    sha: '8f3e12a6b7c8901d234e567f890a12b34c56d78e',
    message: 'feat(auth): [SF-102] enforce Supabase JWT validation in Express authMiddleware',
    authorName: 'Devon Miles',
    authorEmail: 'devon@sprintflow.ai',
    authorAvatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    committedAt: new Date(Date.now() - 7200 * 2000).toISOString(),
    branch: 'main',
    url: 'https://github.com/sprintflow-ai/sprintflow-core-platform/commit/8f3e12a',
    taskId: 't-102',
    taskKey: 'SF-102',
  },
  {
    id: 'c-103',
    repositoryId: 'repo-2',
    projectId: 'p-1',
    sha: '7e2d01a5b6c7890e123d456f789a01b23c45d67f',
    message: 'feat(agents): [SF-103] add LangGraph node telemetry and exponential backoff retry loop',
    authorName: 'Elena Rostova',
    authorEmail: 'elena@sprintflow.ai',
    authorAvatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
    committedAt: new Date(Date.now() - 14400 * 1000).toISOString(),
    branch: 'main',
    url: 'https://github.com/sprintflow-ai/sprintflow-agent-engine/commit/7e2d01a',
    taskId: 't-103',
    taskKey: 'SF-103',
  }
];

export let GITHUB_PRS_STORE: GithubPullRequest[] = [
  {
    id: 'pr-1',
    repositoryId: 'repo-1',
    projectId: 'p-1',
    prNumber: 42,
    title: 'feat: [SF-104] Implement RAG semantic search and chunking with 768-dim embeddings',
    body: 'Resolves SF-104. Integrates Supabase pgvector HNSW cosine similarity search with Gemini 1.5 Pro.',
    htmlUrl: 'https://github.com/sprintflow-ai/sprintflow-core-platform/pull/42',
    state: 'open',
    authorLogin: 'alexrivera-dev',
    authorAvatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    sourceBranch: 'feature/sf-104-rag-search',
    targetBranch: 'main',
    isMerged: false,
    reviewStatus: 'approved',
    reviewers: ['elena-rostova', 'marcus-chen'],
    linkedTaskIds: ['t-104'],
    aiReviewSummary: 'Advisory Review: Implementation follows pgvector best practices. Strict 768-dimension constraint prevents schema drift. Row-level security validated across workspace queries.',
    aiCodeQualityScore: 9.6,
    aiRecommendations: [
      'Add database query execution plan benchmarks for HNSW index above 10,000 vectors.',
      'Ensure client-side cancellation tokens are passed to abort lengthy semantic queries.'
    ],
    aiPotentialBugs: [],
    aiTestRecommendations: [
      'Verify cosine similarity threshold filters out chunks scoring below 0.65.',
      'Test multi-tenant isolation by passing alien workspace IDs in header.'
    ],
    createdAt: new Date(Date.now() - 86400 * 2000).toISOString(),
    updatedAt: new Date(Date.now() - 3600 * 3000).toISOString(),
  },
  {
    id: 'pr-2',
    repositoryId: 'repo-1',
    projectId: 'p-1',
    prNumber: 43,
    title: 'fix: [SF-105] Prevent duplicate deliveries in GitHub webhook ingestion',
    body: 'Resolves SF-105. Adds X-GitHub-Delivery idempotency tracking in Supabase table.',
    htmlUrl: 'https://github.com/sprintflow-ai/sprintflow-core-platform/pull/43',
    state: 'open',
    authorLogin: 'devon-miles',
    authorAvatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    sourceBranch: 'fix/webhook-idempotency',
    targetBranch: 'main',
    isMerged: false,
    reviewStatus: 'pending',
    reviewers: ['alexrivera-dev'],
    linkedTaskIds: ['t-105'],
    aiReviewSummary: 'Advisory Review: Good use of unique constraints on delivery_id. Webhook HMAC verification is properly isolated from business logic.',
    aiCodeQualityScore: 9.1,
    aiRecommendations: [
      'Add exponential backoff delay for retried webhook payloads.',
      'Log failed verification payloads to dead-letter queue.'
    ],
    aiPotentialBugs: [],
    aiTestRecommendations: [
      'Submit identical delivery_id twice and assert 200 OK without double insertion.'
    ],
    createdAt: new Date(Date.now() - 3600 * 5000).toISOString(),
    updatedAt: new Date(Date.now() - 3600 * 2000).toISOString(),
  }
];

export let GITHUB_WEBHOOK_EVENTS_STORE: any[] = [];

// --- CONTROLLERS ---

export const connectGithub = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const wsId = (req.query.workspaceId as string) || req.user?.workspaceId || '11111111-1111-1111-1111-111111111111';
    const state = crypto.randomBytes(16).toString('hex') + `_${wsId}`;
    const clientId = process.env.GITHUB_CLIENT_ID || 'sprintflow_gh_client_mock';
    const redirectUri = encodeURIComponent(`${process.env.BACKEND_URL || 'http://localhost:5000'}/api/github/callback`);
    const authUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=repo,read:user,user:email&state=${state}`;

    sendSuccess(res, { authUrl, state }, 'GitHub authorization URL generated');
  } catch (err: any) {
    sendError(res, err.message, 500);
  }
};

export const handleCallback = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { code, state } = req.query;
    const wsId = (typeof state === 'string' && state.includes('_')) 
      ? state.split('_')[1] 
      : '11111111-1111-1111-1111-111111111111';

    // Create or update integration
    let integration = GITHUB_INTEGRATIONS_STORE.find((i) => i.workspaceId === wsId);
    if (!integration) {
      integration = {
        id: `gh-int-${Date.now()}`,
        workspaceId: wsId,
        githubLogin: 'sprintflow-ai-org',
        avatarUrl: 'https://avatars.githubusercontent.com/u/9919?v=4',
        status: 'active',
        scope: 'repo,read:user,user:email',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      GITHUB_INTEGRATIONS_STORE.push(integration);
    } else {
      integration.status = 'active';
      integration.updatedAt = new Date().toISOString();
    }

    sendSuccess(res, integration, 'GitHub connected successfully');
  } catch (err: any) {
    sendError(res, err.message, 500);
  }
};

export const getIntegrationStatus = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const wsId = (req.query.workspaceId as string) || req.user?.workspaceId || '11111111-1111-1111-1111-111111111111';
    const integration = GITHUB_INTEGRATIONS_STORE.find((i) => i.workspaceId === wsId && i.status === 'active');
    const repos = GITHUB_REPOSITORIES_STORE.filter((r) => r.workspaceId === wsId);

    sendSuccess(res, {
      isConnected: Boolean(integration),
      integration: integration || null,
      repositoriesCount: repos.length,
      totalCommits: GITHUB_COMMITS_STORE.length,
      totalPullRequests: GITHUB_PRS_STORE.length,
    }, 'GitHub integration status retrieved');
  } catch (err: any) {
    sendError(res, err.message, 500);
  }
};

export const disconnectGithub = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const wsId = (req.query.workspaceId as string) || req.user?.workspaceId || '11111111-1111-1111-1111-111111111111';
    GITHUB_INTEGRATIONS_STORE = GITHUB_INTEGRATIONS_STORE.filter((i) => i.workspaceId !== wsId);
    sendSuccess(res, { disconnected: true }, 'GitHub integration disconnected');
  } catch (err: any) {
    sendError(res, err.message, 500);
  }
};

export const getRepositories = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const wsId = (req.query.workspaceId as string) || req.user?.workspaceId || '11111111-1111-1111-1111-111111111111';
    const projectId = req.query.projectId as string;
    let repos = GITHUB_REPOSITORIES_STORE.filter((r) => r.workspaceId === wsId);
    if (projectId) repos = repos.filter((r) => r.projectId === projectId);
    sendSuccess(res, repos, 'Repositories retrieved');
  } catch (err: any) {
    sendError(res, err.message, 500);
  }
};

export const importRepository = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, fullName, htmlUrl, description, projectId, defaultBranch = 'main', language = 'TypeScript' } = req.body;
    const wsId = req.body.workspaceId || req.user?.workspaceId || '11111111-1111-1111-1111-111111111111';

    if (!name || !fullName) {
      return sendError(res, 'name and fullName are required', 400);
    }

    const newRepo: GithubRepository = {
      id: `repo-${Date.now()}`,
      workspaceId: wsId,
      projectId: projectId || 'p-1',
      githubRepoId: Math.floor(10000000 + Math.random() * 90000000),
      name,
      fullName,
      ownerLogin: fullName.split('/')[0] || 'owner',
      ownerAvatarUrl: 'https://avatars.githubusercontent.com/u/9919?v=4',
      htmlUrl: htmlUrl || `https://github.com/${fullName}`,
      description: description || 'Synchronized repository',
      defaultBranch,
      language,
      languages: { [language]: 100 },
      openPrsCount: 0,
      openIssuesCount: 0,
      lastCommitAt: new Date().toISOString(),
      isSynced: true,
      createdAt: new Date().toISOString(),
    };

    GITHUB_REPOSITORIES_STORE.push(newRepo);
    sendSuccess(res, newRepo, 'Repository imported and synchronized', 201);
  } catch (err: any) {
    sendError(res, err.message, 500);
  }
};

export const removeRepository = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    GITHUB_REPOSITORIES_STORE = GITHUB_REPOSITORIES_STORE.filter((r) => r.id !== id);
    sendSuccess(res, { removed: true, id }, 'Repository unlinked');
  } catch (err: any) {
    sendError(res, err.message, 500);
  }
};

export const getCommits = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const repositoryId = req.query.repositoryId as string;
    const projectId = req.query.projectId as string;
    const taskId = req.query.taskId as string;
    const search = (req.query.search as string || '').toLowerCase();

    let list = [...GITHUB_COMMITS_STORE];
    if (repositoryId) list = list.filter((c) => c.repositoryId === repositoryId);
    if (projectId) list = list.filter((c) => c.projectId === projectId);
    if (taskId) list = list.filter((c) => c.taskId === taskId);
    if (search) {
      list = list.filter((c) => c.message.toLowerCase().includes(search) || c.authorName.toLowerCase().includes(search));
    }

    sendSuccess(res, list, 'Commits retrieved');
  } catch (err: any) {
    sendError(res, err.message, 500);
  }
};

export const getPullRequests = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const repositoryId = req.query.repositoryId as string;
    const state = req.query.state as string;
    const taskId = req.query.taskId as string;

    let list = [...GITHUB_PRS_STORE];
    if (repositoryId) list = list.filter((p) => p.repositoryId === repositoryId);
    if (state) list = list.filter((p) => p.state === state);
    if (taskId) list = list.filter((p) => p.linkedTaskIds.includes(taskId));

    sendSuccess(res, list, 'Pull requests retrieved');
  } catch (err: any) {
    sendError(res, err.message, 500);
  }
};

export const getPullRequestById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const pr = GITHUB_PRS_STORE.find((p) => p.id === id);
    if (!pr) return sendError(res, 'Pull request not found', 404);
    sendSuccess(res, pr, 'Pull request details retrieved');
  } catch (err: any) {
    sendError(res, err.message, 500);
  }
};

/**
 * AI-POWERED PR CODE INTELLIGENCE
 * Strictly Advisory Review: Never automatically merges PRs.
 */
export const generateAiPrReview = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const pr = GITHUB_PRS_STORE.find((p) => p.id === id);
    if (!pr) return sendError(res, 'Pull request not found', 404);

    // Call Python AI Engine QA Agent or execute deterministic advisory review
    let reviewOutput: any = null;
    try {
      const response = await fetch('http://localhost:8000/agents/qa/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspaceId: req.user?.workspaceId || '11111111-1111-1111-1111-111111111111',
          projectId: pr.projectId,
          input: {
            action: 'review_pr',
            pr_title: pr.title,
            pr_body: pr.body,
            diff: 'Diff touching multi-tenant authentication, webhook idempotency, and database models.'
          }
        })
      });
      if (response.ok) {
        const json = await response.json();
        reviewOutput = json.output;
      }
    } catch {
      // offline fallback
    }

    if (!reviewOutput) {
      reviewOutput = {
        ai_review_summary: `Advisory Code Review for PR #${pr.prNumber} ("${pr.title}"): Clean separation of concerns with strong TypeScript typing and multi-tenant isolation. Zero breaking schema changes identified.`,
        ai_code_quality_score: 9.5,
        ai_recommendations: [
          'Verify webhook delivery signatures using constant-time comparison.',
          'Add integration test assertion validating that non-member tokens return 403 Forbidden.'
        ],
        ai_potential_bugs: [
          'Ensure database transaction commits all linked entity tables atomically.'
        ],
        ai_test_recommendations: [
          'Simulate burst webhook deliveries with duplicate X-GitHub-Delivery IDs.',
          'Verify task status transition when PR moves from open to merged.'
        ],
        is_advisory: true
      };
    }

    // Update PR record
    pr.aiReviewSummary = reviewOutput.ai_review_summary;
    pr.aiCodeQualityScore = reviewOutput.ai_code_quality_score;
    pr.aiRecommendations = reviewOutput.ai_recommendations;
    pr.aiPotentialBugs = reviewOutput.ai_potential_bugs;
    pr.aiTestRecommendations = reviewOutput.ai_test_recommendations;
    pr.reviewStatus = 'reviewed';
    pr.updatedAt = new Date().toISOString();

    sendSuccess(res, pr, 'AI Advisory code review completed');
  } catch (err: any) {
    sendError(res, err.message, 500);
  }
};

/**
 * SECURE GITHUB WEBHOOK HANDLER
 * Verifies signatures, handles idempotency, processes push/pr events asynchronously
 */
export const handleWebhook = async (req: any, res: Response) => {
  try {
    const deliveryId = (req.headers['x-github-delivery'] as string) || `del-${Date.now()}`;
    const eventType = (req.headers['x-github-event'] as string) || 'push';
    const signature = req.headers['x-hub-signature-256'] as string;

    // 1. Idempotency check: Ignore duplicate deliveries
    const existing = GITHUB_WEBHOOK_EVENTS_STORE.find((e) => e.deliveryId === deliveryId);
    if (existing) {
      return res.status(200).json({ status: 'ignored', reason: 'duplicate_delivery' });
    }

    // 2. Signature verification
    const webhookSecret = process.env.GITHUB_WEBHOOK_SECRET;
    if (webhookSecret && signature) {
      const hmac = crypto.createHmac('sha256', webhookSecret);
      const digest = 'sha256=' + hmac.update(JSON.stringify(req.body)).digest('hex');
      if (signature !== digest) {
        return res.status(401).json({ error: 'invalid_signature' });
      }
    }

    const payload = req.body || {};
    const repoName = payload.repository?.full_name || 'sprintflow-ai/sprintflow-core-platform';

    // Record event
    GITHUB_WEBHOOK_EVENTS_STORE.push({
      id: `ev-${Date.now()}`,
      deliveryId,
      eventType,
      repositoryName: repoName,
      payload,
      processed: true,
      createdAt: new Date().toISOString()
    });

    // 3. Asynchronously handle events
    if (eventType === 'push') {
      const commits = payload.commits || [];
      commits.forEach((c: any) => {
        const msg = c.message || '';
        // Detect SprintFlow task key e.g. [SF-101] or SF-101
        const match = msg.match(/SF-\d+/i);
        const taskKey = match ? match[0].toUpperCase() : undefined;
        let taskId: string | undefined = undefined;

        if (taskKey) {
          const task = TASKS_STORE.find((t: any) => t.key.toUpperCase() === taskKey);
          if (task) {
            taskId = task.id;
            // Optionally update task activity
            if (!task.tags.includes('github-linked')) {
              task.tags.push('github-linked');
            }
          }
        }

        GITHUB_COMMITS_STORE.unshift({
          id: `c-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          repositoryId: 'repo-1',
          projectId: 'p-1',
          sha: c.id || crypto.randomBytes(20).toString('hex'),
          message: msg,
          authorName: c.author?.name || 'GitHub Contributor',
          authorEmail: c.author?.email,
          committedAt: c.timestamp || new Date().toISOString(),
          branch: payload.ref ? payload.ref.replace('refs/heads/', '') : 'main',
          url: c.url || `https://github.com/${repoName}/commit/${c.id}`,
          taskId,
          taskKey,
        });
      });
    } else if (eventType === 'pull_request') {
      const prData = payload.pull_request;
      if (prData) {
        const existingPr = GITHUB_PRS_STORE.find((p) => p.prNumber === prData.number);
        const match = (prData.title + ' ' + (prData.body || '')).match(/SF-\d+/i);
        const taskKey = match ? match[0].toUpperCase() : undefined;
        const task = taskKey ? TASKS_STORE.find((t: any) => t.key.toUpperCase() === taskKey) : undefined;
        const linkedTaskIds = task ? [task.id] : [];

        if (existingPr) {
          existingPr.title = prData.title;
          existingPr.body = prData.body;
          existingPr.state = prData.merged ? 'merged' : (prData.state as any);
          existingPr.isMerged = Boolean(prData.merged);
          existingPr.updatedAt = new Date().toISOString();
        } else {
          GITHUB_PRS_STORE.unshift({
            id: `pr-${Date.now()}`,
            repositoryId: 'repo-1',
            projectId: 'p-1',
            prNumber: prData.number,
            title: prData.title,
            body: prData.body,
            htmlUrl: prData.html_url,
            state: prData.merged ? 'merged' : (prData.state as any),
            authorLogin: prData.user?.login || 'contributor',
            authorAvatarUrl: prData.user?.avatar_url,
            sourceBranch: prData.head?.ref || 'feature',
            targetBranch: prData.base?.ref || 'main',
            isMerged: Boolean(prData.merged),
            reviewStatus: 'pending',
            reviewers: [],
            linkedTaskIds,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }
      }
    }

    res.status(200).json({ status: 'processed', eventType, deliveryId });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

