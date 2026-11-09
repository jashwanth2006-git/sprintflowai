-- ==============================================================================
-- SPRINTFLOW AI - MODULES 12, 13 & 14 SCHEMA MIGRATION
-- Migration: 20261105000006_github_analytics_client_suite.sql
-- Modules:
--   12: GitHub Integration & Developer Intelligence
--   13: Advanced Reports & Business Analytics
--   14: Client Portal & Stakeholder Collaboration
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. MODULE 12: GITHUB INTEGRATION & DEVELOPER INTELLIGENCE
-- ------------------------------------------------------------------------------

-- 1.1 GitHub Integrations Table (Workspace level OAuth / App connection)
CREATE TABLE IF NOT EXISTS public.github_integrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    installed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    github_user_id TEXT NOT NULL,
    github_login TEXT NOT NULL,
    avatar_url TEXT,
    access_token TEXT NOT NULL, -- Stored encrypted server-side, never returned to client
    installation_id TEXT,
    scope TEXT DEFAULT 'repo,read:user,user:email',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'expired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    UNIQUE(workspace_id, github_login)
);

-- 1.2 GitHub Repositories Table (Project mapping)
CREATE TABLE IF NOT EXISTS public.github_repositories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
    github_repo_id BIGINT NOT NULL,
    name TEXT NOT NULL,
    full_name TEXT NOT NULL,
    owner_login TEXT NOT NULL,
    owner_avatar_url TEXT,
    html_url TEXT NOT NULL,
    description TEXT,
    default_branch TEXT NOT NULL DEFAULT 'main',
    language TEXT,
    languages JSONB NOT NULL DEFAULT '{}'::jsonb,
    open_prs_count INT DEFAULT 0,
    open_issues_count INT DEFAULT 0,
    last_commit_at TIMESTAMPTZ,
    webhook_id BIGINT,
    webhook_secret TEXT,
    is_synced BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    UNIQUE(workspace_id, full_name)
);

-- 1.3 GitHub Commits Table (Linked to Tasks via Task Key e.g. SF-101)
CREATE TABLE IF NOT EXISTS public.github_commits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    repository_id UUID NOT NULL REFERENCES public.github_repositories(id) ON DELETE CASCADE,
    project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
    sha TEXT NOT NULL UNIQUE,
    message TEXT NOT NULL,
    author_name TEXT NOT NULL,
    author_email TEXT,
    author_avatar_url TEXT,
    committed_at TIMESTAMPTZ NOT NULL,
    branch TEXT DEFAULT 'main',
    url TEXT NOT NULL,
    task_id UUID REFERENCES public.tasks(id) ON DELETE SET NULL,
    task_key TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 1.4 GitHub Pull Requests Table (With AI Code Review & Task Links)
CREATE TABLE IF NOT EXISTS public.github_pull_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    repository_id UUID NOT NULL REFERENCES public.github_repositories(id) ON DELETE CASCADE,
    project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
    pr_number INT NOT NULL,
    title TEXT NOT NULL,
    body TEXT,
    html_url TEXT NOT NULL,
    state TEXT NOT NULL CHECK (state IN ('open', 'closed', 'merged')),
    author_login TEXT NOT NULL,
    author_avatar_url TEXT,
    source_branch TEXT NOT NULL,
    target_branch TEXT NOT NULL,
    is_merged BOOLEAN DEFAULT false,
    merged_at TIMESTAMPTZ,
    review_status TEXT NOT NULL DEFAULT 'pending' CHECK (review_status IN ('pending', 'approved', 'changes_requested', 'reviewed')),
    reviewers JSONB NOT NULL DEFAULT '[]'::jsonb,
    linked_task_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
    ai_review_summary TEXT,
    ai_code_quality_score NUMERIC(3, 1),
    ai_recommendations JSONB NOT NULL DEFAULT '[]'::jsonb,
    ai_potential_bugs JSONB NOT NULL DEFAULT '[]'::jsonb,
    ai_test_recommendations JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    UNIQUE(repository_id, pr_number)
);

-- 1.5 GitHub Webhook Events Table (Idempotency & Audit)
CREATE TABLE IF NOT EXISTS public.github_webhook_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type TEXT NOT NULL,
    delivery_id TEXT NOT NULL UNIQUE,
    repository_name TEXT NOT NULL,
    payload JSONB NOT NULL,
    processed BOOLEAN DEFAULT false,
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 1.6 GitHub Task Links Table
CREATE TABLE IF NOT EXISTS public.github_task_links (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    repository_id UUID NOT NULL REFERENCES public.github_repositories(id) ON DELETE CASCADE,
    entity_type TEXT NOT NULL CHECK (entity_type IN ('commit', 'pull_request', 'branch', 'issue')),
    entity_id TEXT NOT NULL,
    entity_url TEXT NOT NULL,
    title TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_gh_repos_ws ON public.github_repositories(workspace_id);
CREATE INDEX IF NOT EXISTS idx_gh_commits_repo ON public.github_commits(repository_id);
CREATE INDEX IF NOT EXISTS idx_gh_commits_task ON public.github_commits(task_id);
CREATE INDEX IF NOT EXISTS idx_gh_prs_repo ON public.github_pull_requests(repository_id);
CREATE INDEX IF NOT EXISTS idx_gh_events_delivery ON public.github_webhook_events(delivery_id);

-- ------------------------------------------------------------------------------
-- 2. MODULE 13: ADVANCED REPORTS & BUSINESS ANALYTICS
-- ------------------------------------------------------------------------------

-- 2.1 Analytics Reports Table
CREATE TABLE IF NOT EXISTS public.analytics_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    report_type TEXT NOT NULL CHECK (report_type IN ('executive', 'project_health', 'sprint_velocity', 'team_productivity', 'risk_forecast', 'custom')),
    format TEXT NOT NULL CHECK (format IN ('pdf', 'excel', 'csv', 'json')),
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    data JSONB NOT NULL DEFAULT '{}'::jsonb,
    ai_executive_summary TEXT,
    file_url TEXT,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 2.2 Scheduled Report Configurations Table
CREATE TABLE IF NOT EXISTS public.scheduled_report_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    report_type TEXT NOT NULL,
    frequency TEXT NOT NULL CHECK (frequency IN ('weekly', 'monthly', 'sprint_end')),
    recipients JSONB NOT NULL DEFAULT '[]'::jsonb,
    format TEXT NOT NULL DEFAULT 'pdf',
    is_active BOOLEAN NOT NULL DEFAULT true,
    last_run_at TIMESTAMPTZ,
    next_run_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_reports_ws ON public.analytics_reports(workspace_id);
CREATE INDEX IF NOT EXISTS idx_sched_reports_ws ON public.scheduled_report_configs(workspace_id);

-- ------------------------------------------------------------------------------
-- 3. MODULE 14: CLIENT PORTAL & STAKEHOLDER COLLABORATION
-- ------------------------------------------------------------------------------

-- 3.1 Client Project Access (Client-to-Project assignment mapping)
CREATE TABLE IF NOT EXISTS public.client_project_access (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    can_view_deliverables BOOLEAN DEFAULT true,
    can_approve_deliverables BOOLEAN DEFAULT true,
    can_submit_feedback BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    UNIQUE(client_user_id, project_id)
);

-- 3.2 Deliverables Table (Client-facing deliverables with approval workflows)
CREATE TABLE IF NOT EXISTS public.deliverables (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    milestone_name TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'changes_requested')),
    version TEXT NOT NULL DEFAULT 'v1.0',
    file_url TEXT NOT NULL,
    file_size_bytes BIGINT DEFAULT 0,
    mime_type TEXT DEFAULT 'application/pdf',
    is_approved_for_client BOOLEAN DEFAULT false, -- Internal gate: true if client is permitted to view
    client_feedback TEXT,
    approved_by UUID REFERENCES public.profiles(id),
    approved_at TIMESTAMPTZ,
    due_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 3.3 Client Feedback Table
CREATE TABLE IF NOT EXISTS public.client_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    deliverable_id UUID REFERENCES public.deliverables(id) ON DELETE SET NULL,
    feedback_type TEXT NOT NULL CHECK (feedback_type IN ('general', 'deliverable_review', 'milestone_signoff', 'blocker')),
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'under_review', 'resolved', 'closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 3.4 Change Requests Table
CREATE TABLE IF NOT EXISTS public.change_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    impact_urgency TEXT NOT NULL DEFAULT 'medium' CHECK (impact_urgency IN ('low', 'medium', 'high', 'critical')),
    estimated_effort_points INT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved_by_pm', 'rejected', 'in_sprint', 'completed')),
    converted_task_id UUID REFERENCES public.tasks(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 3.5 Stakeholder Discussions Feed (Client-visible communications)
CREATE TABLE IF NOT EXISTS public.stakeholder_discussions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    author_name TEXT NOT NULL,
    author_role TEXT NOT NULL,
    topic TEXT NOT NULL,
    content TEXT NOT NULL,
    is_public_to_client BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_client_access_user ON public.client_project_access(client_user_id);
CREATE INDEX IF NOT EXISTS idx_deliverables_proj ON public.deliverables(project_id);
CREATE INDEX IF NOT EXISTS idx_client_fb_proj ON public.client_feedback(project_id);
CREATE INDEX IF NOT EXISTS idx_change_req_proj ON public.change_requests(project_id);

-- ------------------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------

ALTER TABLE public.github_integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.github_repositories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.github_commits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.github_pull_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.github_webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.github_task_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheduled_report_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_project_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliverables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.change_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stakeholder_discussions ENABLE ROW LEVEL SECURITY;

-- 4.1 GitHub Security Policies
CREATE POLICY "Workspace members can view github integrations"
    ON public.github_integrations FOR SELECT
    USING (is_workspace_member(workspace_id));

CREATE POLICY "Workspace admins can manage github integrations"
    ON public.github_integrations FOR ALL
    USING (is_workspace_admin(workspace_id));

CREATE POLICY "Workspace members can view github repos"
    ON public.github_repositories FOR SELECT
    USING (is_workspace_member(workspace_id));

CREATE POLICY "Workspace members can view github commits"
    ON public.github_commits FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM public.github_repositories r 
        WHERE r.id = github_commits.repository_id AND is_workspace_member(r.workspace_id)
    ));

CREATE POLICY "Workspace members can view github pull requests"
    ON public.github_pull_requests FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM public.github_repositories r 
        WHERE r.id = github_pull_requests.repository_id AND is_workspace_member(r.workspace_id)
    ));

-- 4.2 Analytics Reports Policies
CREATE POLICY "Workspace members can view analytics reports"
    ON public.analytics_reports FOR SELECT
    USING (is_workspace_member(workspace_id));

CREATE POLICY "Workspace members can create analytics reports"
    ON public.analytics_reports FOR INSERT
    WITH CHECK (is_workspace_member(workspace_id));

CREATE POLICY "Workspace members can view scheduled report configs"
    ON public.scheduled_report_configs FOR SELECT
    USING (is_workspace_member(workspace_id));

-- 4.3 Client Portal Strict Isolation Policies
-- Internal team members can view all deliverables; Clients can ONLY view approved deliverables for their assigned projects
CREATE POLICY "Client and team access to deliverables"
    ON public.deliverables FOR SELECT
    USING (
        -- Internal team members of the workspace
        is_workspace_member(workspace_id)
        OR
        -- Client has assigned access AND deliverable is approved for client viewing
        (
            is_approved_for_client = true 
            AND EXISTS (
                SELECT 1 FROM public.client_project_access cpa 
                WHERE cpa.project_id = deliverables.project_id 
                AND cpa.client_user_id = auth.uid()
            )
        )
    );

CREATE POLICY "Clients can update approval status on their deliverables"
    ON public.deliverables FOR UPDATE
    USING (
        is_approved_for_client = true 
        AND EXISTS (
            SELECT 1 FROM public.client_project_access cpa 
            WHERE cpa.project_id = deliverables.project_id 
            AND cpa.client_user_id = auth.uid()
            AND cpa.can_approve_deliverables = true
        )
    );

CREATE POLICY "Team can manage all deliverables"
    ON public.deliverables FOR ALL
    USING (is_workspace_member(workspace_id));

CREATE POLICY "Clients can view their feedback"
    ON public.client_feedback FOR SELECT
    USING (client_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.projects p WHERE p.id = client_feedback.project_id AND is_workspace_member(p.workspace_id)
    ));

CREATE POLICY "Clients can submit feedback"
    ON public.client_feedback FOR INSERT
    WITH CHECK (client_id = auth.uid());

CREATE POLICY "Clients can view their change requests"
    ON public.change_requests FOR SELECT
    USING (client_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.projects p WHERE p.id = change_requests.project_id AND is_workspace_member(p.workspace_id)
    ));

CREATE POLICY "Clients can submit change requests"
    ON public.change_requests FOR INSERT
    WITH CHECK (client_id = auth.uid());

CREATE POLICY "Client and team access to discussions"
    ON public.stakeholder_discussions FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.projects p WHERE p.id = stakeholder_discussions.project_id AND is_workspace_member(p.workspace_id)
        )
        OR
        (
            is_public_to_client = true
            AND EXISTS (
                SELECT 1 FROM public.client_project_access cpa 
                WHERE cpa.project_id = stakeholder_discussions.project_id 
                AND cpa.client_user_id = auth.uid()
            )
        )
    );

CREATE POLICY "Authorized users can post stakeholder discussions"
    ON public.stakeholder_discussions FOR INSERT
    WITH CHECK (auth.uid() = author_id);

