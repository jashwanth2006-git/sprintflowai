-- ==============================================================================
-- SPRINTFLOW AI - MODULES 9, 10 & 11 SCHEMA MIGRATION
-- Migration: 20261105000005_ai_intelligence_suite.sql
-- Modules:
--   9: AI Meeting Intelligence Platform
--  10: Advanced RAG Knowledge Base
--  11: AI Agent Observability & Monitoring Center
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. MODULE 9: MEETINGS SCHEMA EXTENSIONS & NEW TABLES
-- ------------------------------------------------------------------------------

-- Update meetings table check constraints and columns
DO $$
BEGIN
    -- Drop old meeting_type constraint if exists and add extended one
    ALTER TABLE public.meetings DROP CONSTRAINT IF EXISTS meetings_meeting_type_check;
    ALTER TABLE public.meetings ADD CONSTRAINT meetings_meeting_type_check CHECK (
        meeting_type IN (
            'daily_standup', 'sprint_planning', 'retrospective', 'backlog_refinement', 
            'architecture_review', 'project_review', 'technical_discussion', 
            'client_meeting', 'team_meeting'
        )
    );

    -- Add missing columns to meetings
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'meetings' AND column_name = 'description') THEN
        ALTER TABLE public.meetings ADD COLUMN description TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'meetings' AND column_name = 'sprint_id') THEN
        ALTER TABLE public.meetings ADD COLUMN sprint_id UUID REFERENCES public.sprints(id) ON DELETE SET NULL;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'meetings' AND column_name = 'duration_minutes') THEN
        ALTER TABLE public.meetings ADD COLUMN duration_minutes INT DEFAULT 30;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'meetings' AND column_name = 'agenda') THEN
        ALTER TABLE public.meetings ADD COLUMN agenda TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'meetings' AND column_name = 'follow_up_required') THEN
        ALTER TABLE public.meetings ADD COLUMN follow_up_required BOOLEAN DEFAULT false;
    END IF;
END $$;

-- 1.1 Meeting Participants Table
CREATE TABLE IF NOT EXISTS public.meeting_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    meeting_id UUID NOT NULL REFERENCES public.meetings(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    email TEXT,
    role TEXT DEFAULT 'participant',
    attendance_status TEXT DEFAULT 'attended' CHECK (attendance_status IN ('attended', 'invited', 'declined', 'absent')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 1.2 Meeting Decisions Table
CREATE TABLE IF NOT EXISTS public.meeting_decisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    meeting_id UUID NOT NULL REFERENCES public.meetings(id) ON DELETE CASCADE,
    decision_text TEXT NOT NULL,
    category TEXT DEFAULT 'technical',
    decided_by TEXT,
    impact_level TEXT DEFAULT 'medium' CHECK (impact_level IN ('low', 'medium', 'high', 'critical')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 1.3 Meeting Action Items Table (with human approval & task conversion)
CREATE TABLE IF NOT EXISTS public.meeting_action_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    meeting_id UUID NOT NULL REFERENCES public.meetings(id) ON DELETE CASCADE,
    task_title TEXT NOT NULL,
    description TEXT,
    assignee_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    assignee_name TEXT,
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    deadline DATE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'converted')),
    converted_task_id UUID REFERENCES public.tasks(id) ON DELETE SET NULL,
    acceptance_criteria JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 1.4 Meeting Recordings & Transcripts Table
CREATE TABLE IF NOT EXISTS public.meeting_recordings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    meeting_id UUID NOT NULL REFERENCES public.meetings(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_size_bytes BIGINT DEFAULT 0,
    duration_seconds INT DEFAULT 0,
    mime_type TEXT DEFAULT 'audio/mp4',
    storage_path TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_meeting_participants_meeting ON public.meeting_participants(meeting_id);
CREATE INDEX IF NOT EXISTS idx_meeting_decisions_meeting ON public.meeting_decisions(meeting_id);
CREATE INDEX IF NOT EXISTS idx_meeting_action_items_meeting ON public.meeting_action_items(meeting_id);
CREATE INDEX IF NOT EXISTS idx_meeting_recordings_meeting ON public.meeting_recordings(meeting_id);

-- ------------------------------------------------------------------------------
-- 2. MODULE 10: ADVANCED RAG KNOWLEDGE BASE
-- ------------------------------------------------------------------------------

-- 2.1 Knowledge Collections
CREATE TABLE IF NOT EXISTS public.knowledge_collections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT DEFAULT 'BookOpen',
    color TEXT DEFAULT 'cyan',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Update documents table with file management & indexing status
DO $$
BEGIN
    ALTER TABLE public.documents DROP CONSTRAINT IF EXISTS documents_category_check;
    ALTER TABLE public.documents ADD CONSTRAINT documents_category_check CHECK (
        category IN ('prd', 'architecture', 'api_spec', 'runbook', 'notes', 'technical_design', 'meeting_notes', 'onboarding')
    );

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'collection_id') THEN
        ALTER TABLE public.documents ADD COLUMN collection_id UUID REFERENCES public.knowledge_collections(id) ON DELETE SET NULL;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'file_url') THEN
        ALTER TABLE public.documents ADD COLUMN file_url TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'file_type') THEN
        ALTER TABLE public.documents ADD COLUMN file_type TEXT DEFAULT 'markdown';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'file_size_bytes') THEN
        ALTER TABLE public.documents ADD COLUMN file_size_bytes BIGINT DEFAULT 0;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'indexing_status') THEN
        ALTER TABLE public.documents ADD COLUMN indexing_status TEXT NOT NULL DEFAULT 'pending' CHECK (indexing_status IN ('pending', 'processing', 'indexed', 'failed'));
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'chunks_count') THEN
        ALTER TABLE public.documents ADD COLUMN chunks_count INT DEFAULT 0;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'error_message') THEN
        ALTER TABLE public.documents ADD COLUMN error_message TEXT;
    END IF;
END $$;

-- 2.2 Knowledge Conversations (RAG chat sessions)
CREATE TABLE IF NOT EXISTS public.knowledge_conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 2.3 Knowledge Messages
CREATE TABLE IF NOT EXISTS public.knowledge_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES public.knowledge_conversations(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    citations JSONB DEFAULT '[]'::jsonb,
    feedback TEXT CHECK (feedback IN ('thumbs_up', 'thumbs_down', null)),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_knowledge_collections_ws ON public.knowledge_collections(workspace_id);
CREATE INDEX IF NOT EXISTS idx_documents_collection ON public.documents(collection_id);
CREATE INDEX IF NOT EXISTS idx_documents_status ON public.documents(indexing_status);
CREATE INDEX IF NOT EXISTS idx_knowledge_conv_ws ON public.knowledge_conversations(workspace_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_messages_conv ON public.knowledge_messages(conversation_id);

-- ------------------------------------------------------------------------------
-- 3. MODULE 11: AI AGENT OBSERVABILITY & MONITORING CENTER
-- ------------------------------------------------------------------------------

-- Update ai_agent_executions table with observability metrics
DO $$
BEGIN
    ALTER TABLE public.ai_agent_executions DROP CONSTRAINT IF EXISTS ai_agent_executions_status_check;
    ALTER TABLE public.ai_agent_executions ADD CONSTRAINT ai_agent_executions_status_check CHECK (
        status IN ('queued', 'running', 'completed', 'failed', 'cancelled', 'retrying')
    );

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'ai_agent_executions' AND column_name = 'prompt_tokens') THEN
        ALTER TABLE public.ai_agent_executions ADD COLUMN prompt_tokens INT DEFAULT 0;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'ai_agent_executions' AND column_name = 'completion_tokens') THEN
        ALTER TABLE public.ai_agent_executions ADD COLUMN completion_tokens INT DEFAULT 0;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'ai_agent_executions' AND column_name = 'total_tokens') THEN
        ALTER TABLE public.ai_agent_executions ADD COLUMN total_tokens INT DEFAULT 0;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'ai_agent_executions' AND column_name = 'estimated_cost_usd') THEN
        ALTER TABLE public.ai_agent_executions ADD COLUMN estimated_cost_usd NUMERIC(10, 6) DEFAULT 0;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'ai_agent_executions' AND column_name = 'model_name') THEN
        ALTER TABLE public.ai_agent_executions ADD COLUMN model_name TEXT DEFAULT 'gemini-1.5-pro';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'ai_agent_executions' AND column_name = 'workflow_id') THEN
        ALTER TABLE public.ai_agent_executions ADD COLUMN workflow_id UUID;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'ai_agent_executions' AND column_name = 'workflow_name') THEN
        ALTER TABLE public.ai_agent_executions ADD COLUMN workflow_name TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'ai_agent_executions' AND column_name = 'current_node') THEN
        ALTER TABLE public.ai_agent_executions ADD COLUMN current_node TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'ai_agent_executions' AND column_name = 'completed_nodes') THEN
        ALTER TABLE public.ai_agent_executions ADD COLUMN completed_nodes JSONB DEFAULT '[]'::jsonb;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'ai_agent_executions' AND column_name = 'failed_nodes') THEN
        ALTER TABLE public.ai_agent_executions ADD COLUMN failed_nodes JSONB DEFAULT '[]'::jsonb;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'ai_agent_executions' AND column_name = 'retry_count') THEN
        ALTER TABLE public.ai_agent_executions ADD COLUMN retry_count INT DEFAULT 0;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'ai_agent_executions' AND column_name = 'max_retries') THEN
        ALTER TABLE public.ai_agent_executions ADD COLUMN max_retries INT DEFAULT 3;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'ai_agent_executions' AND column_name = 'user_id') THEN
        ALTER TABLE public.ai_agent_executions ADD COLUMN user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL;
    END IF;
END $$;

-- 3.1 AI Agent Configurations Table
CREATE TABLE IF NOT EXISTS public.ai_agent_configurations (
    id TEXT PRIMARY KEY, -- 'po', 'sm', 'qa', 'knowledge', 'meeting', 'risk'
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    is_enabled BOOLEAN NOT NULL DEFAULT true,
    model_name TEXT NOT NULL DEFAULT 'gemini-1.5-pro',
    temperature NUMERIC(3, 2) DEFAULT 0.20,
    max_tokens INT DEFAULT 4096,
    daily_execution_limit INT DEFAULT 1000,
    max_retries INT DEFAULT 3,
    backoff_multiplier NUMERIC(3, 1) DEFAULT 2.0,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'degraded', 'disabled')),
    updated_at TIMESTAMPTZ DEFAULT timezone('utc', now())
);

-- 3.2 AI Workflow Executions (LangGraph State Monitoring)
CREATE TABLE IF NOT EXISTS public.ai_workflow_executions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
    workflow_name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'running' CHECK (status IN ('queued', 'running', 'completed', 'failed', 'cancelled')),
    nodes JSONB NOT NULL DEFAULT '[]'::jsonb,
    current_node TEXT,
    duration_ms INT DEFAULT 0,
    final_output JSONB,
    error_message TEXT,
    retry_count INT DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    completed_at TIMESTAMPTZ
);

-- 3.3 AI Agent Hourly / Aggregate Metrics Table
CREATE TABLE IF NOT EXISTS public.ai_agent_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id TEXT NOT NULL,
    period_start TIMESTAMPTZ NOT NULL,
    period_end TIMESTAMPTZ NOT NULL,
    total_executions INT DEFAULT 0,
    successful_executions INT DEFAULT 0,
    failed_executions INT DEFAULT 0,
    avg_latency_ms INT DEFAULT 0,
    total_tokens INT DEFAULT 0,
    estimated_cost_usd NUMERIC(10, 4) DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_workflow_exec_ws ON public.ai_workflow_executions(workspace_id);
CREATE INDEX IF NOT EXISTS idx_workflow_exec_status ON public.ai_workflow_executions(status);
CREATE INDEX IF NOT EXISTS idx_ai_metrics_agent ON public.ai_agent_metrics(agent_id);

-- ------------------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------

ALTER TABLE public.meeting_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meeting_decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meeting_action_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meeting_recordings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_agent_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_workflow_executions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_agent_metrics ENABLE ROW LEVEL SECURITY;

-- Meeting related RLS
CREATE POLICY "Workspace members can view meeting participants"
    ON public.meeting_participants FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM public.meetings m 
        WHERE m.id = meeting_participants.meeting_id AND is_workspace_member(m.workspace_id)
    ));

CREATE POLICY "Workspace members can view meeting decisions"
    ON public.meeting_decisions FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM public.meetings m 
        WHERE m.id = meeting_decisions.meeting_id AND is_workspace_member(m.workspace_id)
    ));

CREATE POLICY "Workspace members can view meeting action items"
    ON public.meeting_action_items FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM public.meetings m 
        WHERE m.id = meeting_action_items.meeting_id AND is_workspace_member(m.workspace_id)
    ));

CREATE POLICY "Workspace members can manage meeting action items"
    ON public.meeting_action_items FOR ALL
    USING (EXISTS (
        SELECT 1 FROM public.meetings m 
        WHERE m.id = meeting_action_items.meeting_id AND is_workspace_member(m.workspace_id)
    ));

CREATE POLICY "Workspace members can view meeting recordings"
    ON public.meeting_recordings FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM public.meetings m 
        WHERE m.id = meeting_recordings.meeting_id AND is_workspace_member(m.workspace_id)
    ));

-- Knowledge RLS
CREATE POLICY "Workspace members can view collections"
    ON public.knowledge_collections FOR SELECT
    USING (is_workspace_member(workspace_id));

CREATE POLICY "Workspace members can manage collections"
    ON public.knowledge_collections FOR ALL
    USING (is_workspace_member(workspace_id));

CREATE POLICY "Workspace members can view knowledge conversations"
    ON public.knowledge_conversations FOR SELECT
    USING (is_workspace_member(workspace_id));

CREATE POLICY "Workspace members can manage knowledge conversations"
    ON public.knowledge_conversations FOR ALL
    USING (is_workspace_member(workspace_id));

CREATE POLICY "Users can view knowledge messages"
    ON public.knowledge_messages FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM public.knowledge_conversations c
        WHERE c.id = knowledge_messages.conversation_id AND is_workspace_member(c.workspace_id)
    ));

CREATE POLICY "Users can insert knowledge messages"
    ON public.knowledge_messages FOR INSERT
    WITH CHECK (EXISTS (
        SELECT 1 FROM public.knowledge_conversations c
        WHERE c.id = knowledge_messages.conversation_id AND is_workspace_member(c.workspace_id)
    ));

-- Observability RLS
CREATE POLICY "Workspace members can view workflow executions"
    ON public.ai_workflow_executions FOR SELECT
    USING (is_workspace_member(workspace_id));

CREATE POLICY "Admins can view and edit agent configurations"
    ON public.ai_agent_configurations FOR ALL
    USING (true);

CREATE POLICY "Admins can view AI metrics"
    ON public.ai_agent_metrics FOR SELECT
    USING (true);

-- ------------------------------------------------------------------------------
-- 5. SEED CONFIGURATIONS FOR ALL 6 AGENTS
-- ------------------------------------------------------------------------------

INSERT INTO public.ai_agent_configurations (id, name, role, is_enabled, model_name, temperature, max_tokens, daily_execution_limit, max_retries, backoff_multiplier, status)
VALUES
('po', 'Product Owner Agent', 'Backlog Refinement & User Story Generation', true, 'gemini-1.5-pro', 0.20, 4096, 1000, 3, 2.0, 'active'),
('sm', 'Scrum Master Agent', 'Standup Summarizer & Velocity Tracker', true, 'gemini-1.5-pro', 0.20, 4096, 1000, 3, 2.0, 'active'),
('qa', 'QA Automation Agent', 'Test Case Generation & Regression Analysis', true, 'gemini-1.5-pro', 0.10, 4096, 1000, 3, 2.0, 'active'),
('knowledge', 'Knowledge Agent (RAG)', 'Code & Documentation Knowledge Base', true, 'gemini-1.5-pro', 0.15, 8192, 2000, 3, 2.0, 'active'),
('meeting', 'Meeting & Voice Agent', 'Transcription & Action Item Extraction', true, 'gemini-1.5-pro', 0.20, 4096, 1000, 3, 2.0, 'active'),
('risk', 'Risk Prediction Agent', 'Slippage Forecasting & Vulnerability Radar', true, 'gemini-1.5-pro', 0.25, 4096, 1000, 3, 2.0, 'active')
ON CONFLICT (id) DO UPDATE SET
    updated_at = timezone('utc', now());

