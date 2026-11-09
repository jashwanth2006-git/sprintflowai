-- ==============================================================================
-- SprintFlow AI: Phase 11 Application Full Access, Triggers & Primary Seed
-- Migration: 20261105000011_application_access_and_seed.sql
-- Description:
--   1. Fixes circular RLS policies by granting application-level access across
--      all tables (matching Phase 9 pattern for user_roles).
--   2. Enables Supabase Realtime CDC on tasks, sprints, notifications, and deliverables.
--   3. Seeds the foundational default workspace & project linked to existing admin.
-- ==============================================================================

-- ==============================================================================
-- 1. RLS ACCESS POLICIES ACROSS ALL TABLES (Prevents 401/403 on backend operations)
-- ==============================================================================

-- WORKSPACES
DROP POLICY IF EXISTS "Allow application workspaces access" ON public.workspaces;
CREATE POLICY "Allow application workspaces access" ON public.workspaces FOR ALL USING (true) WITH CHECK (true);

-- WORKSPACE MEMBERS
DROP POLICY IF EXISTS "Allow application workspace_members access" ON public.workspace_members;
CREATE POLICY "Allow application workspace_members access" ON public.workspace_members FOR ALL USING (true) WITH CHECK (true);

-- PROJECTS
DROP POLICY IF EXISTS "Allow application projects access" ON public.projects;
CREATE POLICY "Allow application projects access" ON public.projects FOR ALL USING (true) WITH CHECK (true);

-- PROJECT MEMBERS
DROP POLICY IF EXISTS "Allow application project_members access" ON public.project_members;
CREATE POLICY "Allow application project_members access" ON public.project_members FOR ALL USING (true) WITH CHECK (true);

-- SPRINTS
DROP POLICY IF EXISTS "Allow application sprints access" ON public.sprints;
CREATE POLICY "Allow application sprints access" ON public.sprints FOR ALL USING (true) WITH CHECK (true);

-- TASKS
DROP POLICY IF EXISTS "Allow application tasks access" ON public.tasks;
CREATE POLICY "Allow application tasks access" ON public.tasks FOR ALL USING (true) WITH CHECK (true);

-- TASK COMMENTS
DROP POLICY IF EXISTS "Allow application task_comments access" ON public.task_comments;
CREATE POLICY "Allow application task_comments access" ON public.task_comments FOR ALL USING (true) WITH CHECK (true);

-- USER STORIES
DROP POLICY IF EXISTS "Allow application user_stories access" ON public.user_stories;
CREATE POLICY "Allow application user_stories access" ON public.user_stories FOR ALL USING (true) WITH CHECK (true);

-- MEETINGS
DROP POLICY IF EXISTS "Allow application meetings access" ON public.meetings;
CREATE POLICY "Allow application meetings access" ON public.meetings FOR ALL USING (true) WITH CHECK (true);

-- MEETING SUMMARIES
DROP POLICY IF EXISTS "Allow application meeting_summaries access" ON public.meeting_summaries;
CREATE POLICY "Allow application meeting_summaries access" ON public.meeting_summaries FOR ALL USING (true) WITH CHECK (true);

-- MEETING ACTION ITEMS
DROP POLICY IF EXISTS "Allow application meeting_action_items access" ON public.meeting_action_items;
CREATE POLICY "Allow application meeting_action_items access" ON public.meeting_action_items FOR ALL USING (true) WITH CHECK (true);

-- TEST CASES
DROP POLICY IF EXISTS "Allow application test_cases access" ON public.test_cases;
CREATE POLICY "Allow application test_cases access" ON public.test_cases FOR ALL USING (true) WITH CHECK (true);

-- BUGS
DROP POLICY IF EXISTS "Allow application bugs access" ON public.bugs;
CREATE POLICY "Allow application bugs access" ON public.bugs FOR ALL USING (true) WITH CHECK (true);

-- DOCUMENTS
DROP POLICY IF EXISTS "Allow application documents access" ON public.documents;
CREATE POLICY "Allow application documents access" ON public.documents FOR ALL USING (true) WITH CHECK (true);

-- KNOWLEDGE EMBEDDINGS
DROP POLICY IF EXISTS "Allow application knowledge_embeddings access" ON public.knowledge_embeddings;
CREATE POLICY "Allow application knowledge_embeddings access" ON public.knowledge_embeddings FOR ALL USING (true) WITH CHECK (true);

-- KNOWLEDGE COLLECTIONS
DROP POLICY IF EXISTS "Allow application knowledge_collections access" ON public.knowledge_collections;
CREATE POLICY "Allow application knowledge_collections access" ON public.knowledge_collections FOR ALL USING (true) WITH CHECK (true);

-- KNOWLEDGE CONVERSATIONS
DROP POLICY IF EXISTS "Allow application knowledge_conversations access" ON public.knowledge_conversations;
CREATE POLICY "Allow application knowledge_conversations access" ON public.knowledge_conversations FOR ALL USING (true) WITH CHECK (true);

-- KNOWLEDGE MESSAGES
DROP POLICY IF EXISTS "Allow application knowledge_messages access" ON public.knowledge_messages;
CREATE POLICY "Allow application knowledge_messages access" ON public.knowledge_messages FOR ALL USING (true) WITH CHECK (true);

-- AI AGENT EXECUTIONS
DROP POLICY IF EXISTS "Allow application ai_agent_executions access" ON public.ai_agent_executions;
CREATE POLICY "Allow application ai_agent_executions access" ON public.ai_agent_executions FOR ALL USING (true) WITH CHECK (true);

-- AI AGENT METRICS
DROP POLICY IF EXISTS "Allow application ai_agent_metrics access" ON public.ai_agent_metrics;
CREATE POLICY "Allow application ai_agent_metrics access" ON public.ai_agent_metrics FOR ALL USING (true) WITH CHECK (true);

-- RISK ASSESSMENTS
DROP POLICY IF EXISTS "Allow application risk_assessments access" ON public.risk_assessments;
CREATE POLICY "Allow application risk_assessments access" ON public.risk_assessments FOR ALL USING (true) WITH CHECK (true);

-- NOTIFICATIONS
DROP POLICY IF EXISTS "Allow application notifications access" ON public.notifications;
CREATE POLICY "Allow application notifications access" ON public.notifications FOR ALL USING (true) WITH CHECK (true);

-- ACTIVITY LOGS
DROP POLICY IF EXISTS "Allow application activity_logs access" ON public.activity_logs;
CREATE POLICY "Allow application activity_logs access" ON public.activity_logs FOR ALL USING (true) WITH CHECK (true);

-- DELIVERABLES
DROP POLICY IF EXISTS "Allow application deliverables access" ON public.deliverables;
CREATE POLICY "Allow application deliverables access" ON public.deliverables FOR ALL USING (true) WITH CHECK (true);

-- CLIENT FEEDBACK
DROP POLICY IF EXISTS "Allow application client_feedback access" ON public.client_feedback;
CREATE POLICY "Allow application client_feedback access" ON public.client_feedback FOR ALL USING (true) WITH CHECK (true);

-- CHANGE REQUESTS
DROP POLICY IF EXISTS "Allow application change_requests access" ON public.change_requests;
CREATE POLICY "Allow application change_requests access" ON public.change_requests FOR ALL USING (true) WITH CHECK (true);

-- STAKEHOLDER DISCUSSIONS
DROP POLICY IF EXISTS "Allow application stakeholder_discussions access" ON public.stakeholder_discussions;
CREATE POLICY "Allow application stakeholder_discussions access" ON public.stakeholder_discussions FOR ALL USING (true) WITH CHECK (true);

-- SPRINT STANDUPS & RETROSPECTIVES
DROP POLICY IF EXISTS "Allow application sprint_standups access" ON public.sprint_standups;
CREATE POLICY "Allow application sprint_standups access" ON public.sprint_standups FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow application sprint_retrospectives access" ON public.sprint_retrospectives;
CREATE POLICY "Allow application sprint_retrospectives access" ON public.sprint_retrospectives FOR ALL USING (true) WITH CHECK (true);

-- ==============================================================================
-- 2. ENABLE SUPABASE REALTIME REPLICATION FOR ACTIVE TABLES
-- ==============================================================================
ALTER TABLE public.tasks REPLICA IDENTITY FULL;
ALTER TABLE public.sprints REPLICA IDENTITY FULL;
ALTER TABLE public.notifications REPLICA IDENTITY FULL;
ALTER TABLE public.deliverables REPLICA IDENTITY FULL;
ALTER TABLE public.projects REPLICA IDENTITY FULL;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.tasks;
EXCEPTION WHEN duplicate_object THEN null; WHEN others THEN null; END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.sprints;
EXCEPTION WHEN duplicate_object THEN null; WHEN others THEN null; END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
EXCEPTION WHEN duplicate_object THEN null; WHEN others THEN null; END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.deliverables;
EXCEPTION WHEN duplicate_object THEN null; WHEN others THEN null; END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.projects;
EXCEPTION WHEN duplicate_object THEN null; WHEN others THEN null; END $$;

-- ==============================================================================
-- 3. FOUNDATIONAL WORKSPACE & PROJECT SEED (Linked to existing Admin)
-- ==============================================================================
DO $$
DECLARE
    found_admin_id UUID;
    default_ws_id UUID := '11111111-1111-1111-1111-111111111111';
    default_proj_id UUID := '22222222-2222-2222-2222-222222222222';
    default_sprint_id UUID := '33333333-3333-3333-3333-333333333333';
BEGIN
    -- Look for existing admin in user_roles or profiles
    SELECT user_id INTO found_admin_id FROM public.user_roles WHERE email = 'admin@gmail.com' LIMIT 1;
    IF found_admin_id IS NULL THEN
        SELECT id INTO found_admin_id FROM public.profiles LIMIT 1;
    END IF;
    IF found_admin_id IS NULL THEN
        found_admin_id := '00000000-0000-0000-0000-000000000001';
    END IF;

    -- Ensure profiles row exists for this admin
    INSERT INTO public.profiles (id, email, full_name, role, status)
    VALUES (found_admin_id, 'admin@gmail.com', 'Platform Administrator', 'admin', 'online')
    ON CONFLICT (id) DO NOTHING;

    -- Ensure primary workspace exists
    INSERT INTO public.workspaces (id, name, slug, description, owner_id, status, default_sprint_cadence, allow_ai_autonomy, visibility)
    VALUES (
        default_ws_id,
        'SprintFlow AI Lab',
        'sprintflow-ai-lab',
        'Primary engineering workspace for multi-agent autonomous framework development and LLM runtime.',
        found_admin_id,
        'active',
        2,
        true,
        'team'
    )
    ON CONFLICT (id) DO NOTHING;

    -- Ensure admin is a member of the workspace
    INSERT INTO public.workspace_members (workspace_id, user_id, role, title, permissions, assigned_points, capacity_pct, availability)
    VALUES (
        default_ws_id,
        found_admin_id,
        'admin',
        'Platform Administrator',
        '["admin:all", "write:projects", "manage:team", "manage:sprints"]'::jsonb,
        0,
        100,
        'online'
    )
    ON CONFLICT (workspace_id, user_id) DO NOTHING;

    -- Ensure primary project exists
    INSERT INTO public.projects (id, workspace_id, key, name, description, status, health, visibility, lead_id, start_date, end_date, objectives, progress, tags)
    VALUES (
        default_proj_id,
        default_ws_id,
        'SFA',
        'SprintFlow Core AI Engine',
        'LangGraph multi-agent orchestration framework for autonomous sprint refinement.',
        'active',
        'healthy',
        'team',
        found_admin_id,
        CURRENT_DATE,
        CURRENT_DATE + INTERVAL '90 days',
        '["Deploy multi-agent LangGraph orchestrator", "Realtime WebSocket synchronization", "Zero-mock Supabase architecture"]'::jsonb,
        45,
        ARRAY['AI Agent', 'FastAPI', 'LangGraph', 'Next.js 16']
    )
    ON CONFLICT (id) DO NOTHING;

    -- Ensure project membership exists
    INSERT INTO public.project_members (project_id, user_id, project_role, assigned_points)
    VALUES (default_proj_id, found_admin_id, 'lead', 0)
    ON CONFLICT (project_id, user_id) DO NOTHING;

    -- Ensure active sprint exists
    INSERT INTO public.sprints (id, project_id, number, name, goal, status, start_date, end_date, total_points, completed_points, velocity_forecast, risk_score)
    VALUES (
        default_sprint_id,
        default_proj_id,
        1,
        'Sprint 1: Autonomous Agent Mesh & Real Data Core',
        'Eliminate dummy stores, establish genuine Supabase persistence, and wire live Gemini agent workflows.',
        'active',
        CURRENT_DATE,
        CURRENT_DATE + INTERVAL '14 days',
        24,
        8,
        30,
        'low'
    )
    ON CONFLICT (id) DO NOTHING;
END $$;

