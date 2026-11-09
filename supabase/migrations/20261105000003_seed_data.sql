-- ==============================================================================
-- SprintFlow AI: Phase 1 Seed Data
-- Migration: 20261105000003_seed_data.sql
-- Description: Seeds initial workspaces, projects, sprints, tasks, risk assessments
-- ==============================================================================

-- 1. Create or ensure default demo users in auth.users and profiles
DO $$
DECLARE
    admin_uuid UUID := '00000000-0000-0000-0000-000000000001';
    pm_uuid UUID := '00000000-0000-0000-0000-000000000002';
    dev_uuid UUID := '00000000-0000-0000-0000-000000000003';
    qa_uuid UUID := '00000000-0000-0000-0000-000000000004';
    ws_uuid UUID := '11111111-1111-1111-1111-111111111111';
    proj1_uuid UUID := '22222222-2222-2222-2222-222222222221';
    proj2_uuid UUID := '22222222-2222-2222-2222-222222222222';
    sprint_uuid UUID := '33333333-3333-3333-3333-333333333331';
BEGIN
    -- Seed profiles
    INSERT INTO public.profiles (id, email, full_name, avatar_url, role, title, status)
    VALUES
        (admin_uuid, 'admin@sprintflow.ai', 'Administrator', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80', 'admin', 'Platform Administrator', 'online'),
        (pm_uuid, 'pm@sprintflow.ai', 'Sarah Jenkins', 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&auto=format&fit=crop&q=80', 'project-manager', 'Staff Technical Program Manager', 'online'),
        (dev_uuid, 'dev@sprintflow.ai', 'Alex Rivera', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80', 'developer', 'Senior Full-Stack Engineer', 'busy'),
        (qa_uuid, 'qa@sprintflow.ai', 'Marcus Chen', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80', 'qa', 'Lead QA Automation Architect', 'online')
    ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name;

    -- Seed primary workspace
    INSERT INTO public.workspaces (id, name, slug, description, owner_id, status, default_sprint_cadence, allow_ai_autonomy, visibility)
    VALUES (
        ws_uuid,
        'SprintFlow AI HQ',
        'sprintflow-hq',
        'Flagship enterprise workspace for Autonomous Agile Engineering and multi-agent AI orchestration.',
        admin_uuid,
        'active',
        2,
        true,
        'team'
    )
    ON CONFLICT (slug) DO NOTHING;

    -- Seed workspace memberships
    INSERT INTO public.workspace_members (workspace_id, user_id, role, title, permissions, assigned_points, capacity_pct, availability)
    VALUES
        (ws_uuid, admin_uuid, 'admin', 'Platform Administrator', '["manage_workspace", "manage_projects", "create_tasks", "deploy_code", "risk_assessment"]'::jsonb, 0, 40, 'online'),
        (ws_uuid, pm_uuid, 'project-manager', 'Staff Technical Program Manager', '["manage_projects", "create_tasks", "sprint_estimation", "risk_assessment"]'::jsonb, 5, 65, 'online'),
        (ws_uuid, dev_uuid, 'developer', 'Senior Full-Stack Engineer', '["create_tasks", "code_review", "deploy_code"]'::jsonb, 13, 85, 'busy'),
        (ws_uuid, qa_uuid, 'qa', 'Lead QA Automation Architect', '["create_tasks", "code_review", "run_tests"]'::jsonb, 10, 90, 'online')
    ON CONFLICT (workspace_id, user_id) DO NOTHING;

    -- Seed projects
    INSERT INTO public.projects (id, workspace_id, key, name, description, status, health, visibility, lead_id, start_date, end_date, objectives, progress, tags)
    VALUES
        (
            proj1_uuid,
            ws_uuid,
            'SF',
            'SprintFlow AI Core Platform',
            'Autonomous AI-driven sprint execution engine with continuous risk intelligence and self-healing backlogs.',
            'active',
            'healthy',
            'team',
            pm_uuid,
            '2026-02-01',
            '2026-06-30',
            '["Achieve sub-50ms vector semantic search", "Integrate multi-agent LangGraph workflow", "Full RLS isolation on Supabase"]'::jsonb,
            68,
            ARRAY['AI', 'Core', 'LangGraph', 'Next.js']
        ),
        (
            proj2_uuid,
            ws_uuid,
            'AUTO',
            'Agentic DevOps & CI/CD Pipeline',
            'Automated code regression scanning, autonomous bug triage, and self-hosted test suites.',
            'active',
            'at_risk',
            'team',
            pm_uuid,
            '2026-03-01',
            '2026-07-31',
            '["Zero flaky tests", "PR review agent automated scoring", "Deploy webhooks"]'::jsonb,
            42,
            ARRAY['DevOps', 'Automation', 'QA']
        )
    ON CONFLICT (workspace_id, key) DO NOTHING;

    -- Seed project members
    INSERT INTO public.project_members (project_id, user_id, project_role, assigned_points)
    VALUES
        (proj1_uuid, pm_uuid, 'lead', 5),
        (proj1_uuid, dev_uuid, 'developer', 13),
        (proj1_uuid, qa_uuid, 'qa', 10),
        (proj2_uuid, pm_uuid, 'lead', 3),
        (proj2_uuid, dev_uuid, 'developer', 8)
    ON CONFLICT (project_id, user_id) DO NOTHING;

    -- Seed active sprint
    INSERT INTO public.sprints (id, project_id, number, name, goal, status, start_date, end_date, total_points, completed_points, velocity_forecast, risk_score)
    VALUES (
        sprint_uuid,
        proj1_uuid,
        14,
        'Sprint 14: Agentic AI Mesh & Supabase Integration',
        'Complete Supabase PostgreSQL RLS setup, deploy Node.js backend to Railway, and connect LangGraph agents.',
        'active',
        '2026-03-01 09:00:00+00',
        '2026-03-15 18:00:00+00',
        42,
        28,
        38,
        'low'
    )
    ON CONFLICT (id) DO NOTHING;

    -- Seed tasks
    INSERT INTO public.tasks (project_id, sprint_id, key, title, description, status, priority, story_points, assignee_id, reporter_id, agent_assigned, epic, tags)
    VALUES
        (proj1_uuid, sprint_uuid, 'SF-101', 'Supabase Database Schema & RLS Setup', 'Deploy tables and security policies for workspace-isolated multi-tenant data.', 'done', 'urgent', 8, dev_uuid, pm_uuid, 'Knowledge Agent', 'Database Architecture', ARRAY['backend', 'database']),
        (proj1_uuid, sprint_uuid, 'SF-102', 'Deploy Node.js Express Backend to Railway', 'Package containerized API service with JWT authentication and health checks.', 'in_progress', 'high', 5, dev_uuid, pm_uuid, 'Scrum Master Agent', 'Cloud Deployment', ARRAY['railway', 'devops']),
        (proj1_uuid, sprint_uuid, 'SF-103', 'LangGraph Multi-Agent Orchestrator', 'Construct Python StateGraph for PO, Scrum Master, QA, and Risk Analysis agents.', 'in_progress', 'urgent', 8, dev_uuid, pm_uuid, 'Product Owner Agent', 'AI Engine', ARRAY['langgraph', 'python', 'gemini']),
        (proj1_uuid, sprint_uuid, 'SF-104', 'E2E Regression Testing Suite', 'Validate automated test generation and verify zero false positives.', 'todo', 'medium', 5, qa_uuid, pm_uuid, 'QA Automation Agent', 'Quality Assurance', ARRAY['qa', 'testing']),
        (proj1_uuid, sprint_uuid, 'SF-105', 'Predictive Sprint Slippage Alerting', 'Configure telemetry monitoring to proactively detect milestone delays.', 'todo', 'high', 5, pm_uuid, pm_uuid, 'Risk Prediction Agent', 'AI Risk Radar', ARRAY['risk', 'telemetry'])
    ON CONFLICT (id) DO NOTHING;

    -- Seed AI Risk Assessments
    INSERT INTO public.risk_assessments (workspace_id, project_id, risk_type, severity, probability, title, description, impact_summary, mitigation_recommendations, status)
    VALUES
        (
            ws_uuid,
            proj1_uuid,
            'slippage',
            'high',
            0.65,
            'Sprint 14 Third-Party Auth Integration Delay',
            'Authentication token rotation flow dependencies may impact downstream webhook dispatching.',
            'Could delay Sprint 14 closure by up to 2.5 days if token handling is not stabilized.',
            '["Allocate Alex Rivera to assist with Supabase JWT verifier", "Pre-cache token validation middleware"]'::jsonb,
            'active'
        ),
        (
            ws_uuid,
            proj2_uuid,
            'dependency_block',
            'critical',
            0.82,
            'Test Container Resource Exhaustion',
            'Automated integration suites consume 85% of allocated runner memory during PR storms.',
            'Blocks CI pipeline merges for up to 45 minutes during peak developer review cycles.',
            '["Parallelize test runner containers in Railway", "Enable test case caching for unmodified modules"]'::jsonb,
            'active'
        )
    ON CONFLICT (id) DO NOTHING;

    -- Seed AI Agent Executions
    INSERT INTO public.ai_agent_executions (workspace_id, project_id, agent_id, agent_name, trigger_source, status, confidence_score, execution_duration_ms, input_payload, output_payload)
    VALUES
        (
            ws_uuid,
            proj1_uuid,
            'po',
            'Product Owner Agent',
            'manual',
            'completed',
            98.40,
            1420,
            '{"action": "refine_backlog", "target": "Sprint 14"}'::jsonb,
            '{"summary": "Refined 4 user stories and ranked by business ROI value", "stories_generated": 4}'::jsonb
        ),
        (
            ws_uuid,
            proj1_uuid,
            'sm',
            'Scrum Master Agent',
            'cron',
            'completed',
            99.10,
            890,
            '{"action": "daily_standup_summary"}'::jsonb,
            '{"blockers_found": 1, "velocity_trend": "positive", "completion_estimate": "On Schedule"}'::jsonb
        )
    ON CONFLICT (id) DO NOTHING;

    -- Seed Activity Log
    INSERT INTO public.activity_logs (workspace_id, project_id, user_id, user_name, user_avatar, action, target_type, target_name, details)
    VALUES
        (ws_uuid, proj1_uuid, admin_uuid, 'Administrator', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80', 'created', 'workspace', 'SprintFlow AI HQ', 'Initialized production workspace with Supabase database.'),
        (ws_uuid, proj1_uuid, pm_uuid, 'Sarah Jenkins', 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&auto=format&fit=crop&q=80', 'created', 'project', 'SprintFlow AI Core Platform', 'Configured active sprint cycle and added team engineers.')
    ON CONFLICT (id) DO NOTHING;
END $$;

