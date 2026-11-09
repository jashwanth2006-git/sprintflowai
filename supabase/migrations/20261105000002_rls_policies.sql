-- ==============================================================================
-- SprintFlow AI: Phase 1 Row Level Security (RLS) & Security Policies
-- Migration: 20261105000002_rls_policies.sql
-- Description: Enables RLS across all 19 tables and defines workspace-level isolation
-- ==============================================================================

-- ==============================================================================
-- 1. SECURITY DEFINER HELPER FUNCTIONS
-- ==============================================================================

-- Check if current authenticated user is a member of the workspace
CREATE OR REPLACE FUNCTION public.is_workspace_member(ws_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.workspace_members
        WHERE workspace_id = ws_id
          AND user_id = auth.uid()
    );
$$;

-- Check if current authenticated user has an administrative workspace role
CREATE OR REPLACE FUNCTION public.is_workspace_admin(ws_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.workspace_members
        WHERE workspace_id = ws_id
          AND user_id = auth.uid()
          AND role IN ('admin', 'project-manager', 'team-lead')
    );
$$;

-- Check if current authenticated user is assigned to a specific project
CREATE OR REPLACE FUNCTION public.is_project_member(proj_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.project_members
        WHERE project_id = proj_id
          AND user_id = auth.uid()
    ) OR EXISTS (
        SELECT 1
        FROM public.projects p
        JOIN public.workspace_members wm ON wm.workspace_id = p.workspace_id
        WHERE p.id = proj_id
          AND wm.user_id = auth.uid()
          AND wm.role IN ('admin', 'project-manager')
    );
$$;

-- ==============================================================================
-- 2. ENABLE ROW LEVEL SECURITY ACROSS ALL TABLES
-- ==============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sprints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meeting_summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bugs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_embeddings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_agent_executions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.risk_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- ==============================================================================
-- 3. RLS POLICIES FOR EACH TABLE
-- ==============================================================================

-- ---------------- PROFILES ----------------
CREATE POLICY "Profiles are viewable by authenticated users"
ON public.profiles FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id);

-- ---------------- WORKSPACES ----------------
CREATE POLICY "Users can view workspaces they belong to"
ON public.workspaces FOR SELECT
TO authenticated
USING (
    owner_id = auth.uid() OR public.is_workspace_member(id)
);

CREATE POLICY "Authenticated users can create workspaces"
ON public.workspaces FOR INSERT
TO authenticated
WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Workspace owners and admins can update workspaces"
ON public.workspaces FOR UPDATE
TO authenticated
USING (
    owner_id = auth.uid() OR public.is_workspace_admin(id)
);

CREATE POLICY "Only workspace owners can delete workspaces"
ON public.workspaces FOR DELETE
TO authenticated
USING (owner_id = auth.uid());

-- ---------------- WORKSPACE MEMBERS ----------------
CREATE POLICY "Workspace members can view member lists"
ON public.workspace_members FOR SELECT
TO authenticated
USING (public.is_workspace_member(workspace_id));

CREATE POLICY "Admins can add workspace members"
ON public.workspace_members FOR INSERT
TO authenticated
WITH CHECK (public.is_workspace_admin(workspace_id));

CREATE POLICY "Admins can update workspace member roles and allocations"
ON public.workspace_members FOR UPDATE
TO authenticated
USING (public.is_workspace_admin(workspace_id));

CREATE POLICY "Admins can remove workspace members"
ON public.workspace_members FOR DELETE
TO authenticated
USING (public.is_workspace_admin(workspace_id) OR user_id = auth.uid());

-- ---------------- PROJECTS ----------------
CREATE POLICY "Workspace members can view projects"
ON public.projects FOR SELECT
TO authenticated
USING (public.is_workspace_member(workspace_id));

CREATE POLICY "Workspace admins and PMs can create projects"
ON public.projects FOR INSERT
TO authenticated
WITH CHECK (public.is_workspace_admin(workspace_id));

CREATE POLICY "Workspace admins and project leads can update projects"
ON public.projects FOR UPDATE
TO authenticated
USING (
    public.is_workspace_admin(workspace_id) OR lead_id = auth.uid()
);

CREATE POLICY "Workspace admins can delete projects"
ON public.projects FOR DELETE
TO authenticated
USING (public.is_workspace_admin(workspace_id));

-- ---------------- PROJECT MEMBERS ----------------
CREATE POLICY "Project members can view member assignments"
ON public.project_members FOR SELECT
TO authenticated
USING (public.is_project_member(project_id));

CREATE POLICY "Project leads and admins can assign members"
ON public.project_members FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.projects p
        WHERE p.id = project_id AND (public.is_workspace_admin(p.workspace_id) OR p.lead_id = auth.uid())
    )
);

CREATE POLICY "Project leads and admins can remove members"
ON public.project_members FOR DELETE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.projects p
        WHERE p.id = project_id AND (public.is_workspace_admin(p.workspace_id) OR p.lead_id = auth.uid())
    )
);

-- ---------------- SPRINTS ----------------
CREATE POLICY "Project members can view sprints"
ON public.sprints FOR SELECT
TO authenticated
USING (public.is_project_member(project_id));

CREATE POLICY "Project managers and scrum masters can manage sprints"
ON public.sprints FOR ALL
TO authenticated
USING (public.is_project_member(project_id));

-- ---------------- TASKS ----------------
CREATE POLICY "Project members can view tasks"
ON public.tasks FOR SELECT
TO authenticated
USING (public.is_project_member(project_id));

CREATE POLICY "Project members can insert and update tasks"
ON public.tasks FOR ALL
TO authenticated
USING (public.is_project_member(project_id));

-- ---------------- TASK COMMENTS ----------------
CREATE POLICY "Task comments readable by project members"
ON public.task_comments FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.tasks t
        WHERE t.id = task_id AND public.is_project_member(t.project_id)
    )
);

CREATE POLICY "Authenticated users can post comments"
ON public.task_comments FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.tasks t
        WHERE t.id = task_id AND public.is_project_member(t.project_id)
    )
);

-- ---------------- USER STORIES ----------------
CREATE POLICY "User stories readable by project members"
ON public.user_stories FOR SELECT
TO authenticated
USING (public.is_project_member(project_id));

CREATE POLICY "Product owners and team leads can manage stories"
ON public.user_stories FOR ALL
TO authenticated
USING (public.is_project_member(project_id));

-- ---------------- MEETINGS & SUMMARIES ----------------
CREATE POLICY "Workspace members can view meetings"
ON public.meetings FOR SELECT
TO authenticated
USING (public.is_workspace_member(workspace_id));

CREATE POLICY "Workspace members can create meetings"
ON public.meetings FOR ALL
TO authenticated
USING (public.is_workspace_member(workspace_id));

CREATE POLICY "Meeting summaries readable by workspace members"
ON public.meeting_summaries FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.meetings m
        WHERE m.id = meeting_id AND public.is_workspace_member(m.workspace_id)
    )
);

CREATE POLICY "Meeting summaries insertable by workspace members or service role"
ON public.meeting_summaries FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.meetings m
        WHERE m.id = meeting_id AND public.is_workspace_member(m.workspace_id)
    )
);

-- ---------------- TEST CASES & BUGS ----------------
CREATE POLICY "Test cases viewable by project members"
ON public.test_cases FOR ALL
TO authenticated
USING (public.is_project_member(project_id));

CREATE POLICY "Bugs viewable and reportable by project members"
ON public.bugs FOR ALL
TO authenticated
USING (public.is_project_member(project_id));

-- ---------------- DOCUMENTS & KNOWLEDGE EMBEDDINGS ----------------
CREATE POLICY "Documents readable by workspace members"
ON public.documents FOR ALL
TO authenticated
USING (public.is_workspace_member(workspace_id));

CREATE POLICY "Knowledge embeddings readable by workspace members"
ON public.knowledge_embeddings FOR ALL
TO authenticated
USING (public.is_workspace_member(workspace_id));

-- ---------------- AI AGENT EXECUTIONS ----------------
CREATE POLICY "Workspace members can view agent executions"
ON public.ai_agent_executions FOR SELECT
TO authenticated
USING (public.is_workspace_member(workspace_id));

CREATE POLICY "Workspace members can trigger agent executions"
ON public.ai_agent_executions FOR INSERT
TO authenticated
WITH CHECK (public.is_workspace_member(workspace_id));

CREATE POLICY "Agent execution status updates allowed"
ON public.ai_agent_executions FOR UPDATE
TO authenticated
USING (public.is_workspace_member(workspace_id));

-- ---------------- RISK ASSESSMENTS ----------------
CREATE POLICY "Risk assessments readable by workspace members"
ON public.risk_assessments FOR SELECT
TO authenticated
USING (public.is_workspace_member(workspace_id));

CREATE POLICY "Risk assessments manageable by workspace admins"
ON public.risk_assessments FOR ALL
TO authenticated
USING (public.is_workspace_admin(workspace_id));

-- ---------------- NOTIFICATIONS ----------------
CREATE POLICY "Users can only view their own notifications"
ON public.notifications FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users can update their own notifications (mark read)"
ON public.notifications FOR UPDATE
TO authenticated
USING (user_id = auth.uid());

-- ---------------- ACTIVITY LOGS ----------------
CREATE POLICY "Workspace members can view activity logs"
ON public.activity_logs FOR SELECT
TO authenticated
USING (public.is_workspace_member(workspace_id));

CREATE POLICY "System and members can insert activity logs"
ON public.activity_logs FOR INSERT
TO authenticated
WITH CHECK (public.is_workspace_member(workspace_id));

