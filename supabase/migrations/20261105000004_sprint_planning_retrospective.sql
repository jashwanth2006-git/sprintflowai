-- ==============================================================================
-- SprintFlow AI: Phase 6 Database Migration
-- Migration: 20261105000004_sprint_planning_retrospective.sql
-- Description: Creates tables for Sprint Standups, Retrospectives, Action Items, and AI Planning Recommendations
-- ==============================================================================

-- 1. SPRINT STANDUPS (Daily Developer Check-ins & AI Digest)
CREATE TABLE IF NOT EXISTS public.sprint_standups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sprint_id UUID NOT NULL REFERENCES public.sprints(id) ON DELETE CASCADE,
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    user_name TEXT NOT NULL,
    user_avatar TEXT,
    yesterday_work TEXT NOT NULL,
    today_work TEXT NOT NULL,
    blockers TEXT DEFAULT '',
    ai_summary TEXT,
    ai_detected_blockers JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 2. SPRINT RETROSPECTIVES (Automated Sprint Closure Reports)
CREATE TABLE IF NOT EXISTS public.sprint_retrospectives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sprint_id UUID NOT NULL REFERENCES public.sprints(id) ON DELETE CASCADE UNIQUE,
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    what_went_well JSONB NOT NULL DEFAULT '[]'::jsonb,
    what_went_wrong JSONB NOT NULL DEFAULT '[]'::jsonb,
    what_can_be_improved JSONB NOT NULL DEFAULT '[]'::jsonb,
    team_performance_summary TEXT,
    sprint_blockers JSONB NOT NULL DEFAULT '[]'::jsonb,
    carryover_tasks JSONB NOT NULL DEFAULT '[]'::jsonb,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'archived')),
    approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    approved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 3. SPRINT ACTION ITEMS (Continuous Improvement Tasks)
CREATE TABLE IF NOT EXISTS public.sprint_action_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    retrospective_id UUID NOT NULL REFERENCES public.sprint_retrospectives(id) ON DELETE CASCADE,
    sprint_id UUID NOT NULL REFERENCES public.sprints(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    assignee_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    assignee_name TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 4. SPRINT PLANNING RECOMMENDATIONS (AI Scrum Master Proposals with Approval Guard)
CREATE TABLE IF NOT EXISTS public.sprint_planning_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sprint_id UUID NOT NULL REFERENCES public.sprints(id) ON DELETE CASCADE,
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    recommended_goal TEXT NOT NULL,
    recommended_tasks JSONB NOT NULL DEFAULT '[]'::jsonb,
    capacity_analysis JSONB NOT NULL DEFAULT '{}'::jsonb,
    status TEXT NOT NULL DEFAULT 'proposed' CHECK (status IN ('proposed', 'accepted', 'rejected')),
    explanation TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- ==============================================================================
-- INDEXES FOR QUERY OPTIMIZATION
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_sprint_standups_sprint ON public.sprint_standups(sprint_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sprint_standups_ws ON public.sprint_standups(workspace_id);
CREATE INDEX IF NOT EXISTS idx_sprint_retrospectives_sprint ON public.sprint_retrospectives(sprint_id);
CREATE INDEX IF NOT EXISTS idx_sprint_action_items_retro ON public.sprint_action_items(retrospective_id);
CREATE INDEX IF NOT EXISTS idx_sprint_planning_recs_sprint ON public.sprint_planning_recommendations(sprint_id);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.sprint_standups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sprint_retrospectives ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sprint_action_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sprint_planning_recommendations ENABLE ROW LEVEL SECURITY;

-- SPRINT STANDUPS POLICIES
CREATE POLICY "Workspace members can view standups"
ON public.sprint_standups FOR SELECT
TO authenticated
USING (public.is_workspace_member(workspace_id));

CREATE POLICY "Workspace members can submit standups"
ON public.sprint_standups FOR INSERT
TO authenticated
WITH CHECK (public.is_workspace_member(workspace_id));

-- SPRINT RETROSPECTIVES POLICIES
CREATE POLICY "Workspace members can view retrospectives"
ON public.sprint_retrospectives FOR SELECT
TO authenticated
USING (public.is_workspace_member(workspace_id));

CREATE POLICY "Scrum masters and PMs can manage retrospectives"
ON public.sprint_retrospectives FOR ALL
TO authenticated
USING (public.is_workspace_admin(workspace_id));

-- SPRINT ACTION ITEMS POLICIES
CREATE POLICY "Workspace members can view action items"
ON public.sprint_action_items FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.sprints s
        JOIN public.projects p ON p.id = s.project_id
        WHERE s.id = sprint_id AND public.is_workspace_member(p.workspace_id)
    )
);

-- SPRINT PLANNING RECOMMENDATIONS POLICIES
CREATE POLICY "Workspace members can view planning recommendations"
ON public.sprint_planning_recommendations FOR SELECT
TO authenticated
USING (public.is_workspace_member(workspace_id));

CREATE POLICY "Admins can update recommendation status"
ON public.sprint_planning_recommendations FOR ALL
TO authenticated
USING (public.is_workspace_admin(workspace_id));

