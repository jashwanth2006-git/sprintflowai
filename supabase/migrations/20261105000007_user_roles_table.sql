-- ==============================================================================
-- SprintFlow AI: Phase 7 User Roles & Access Authorization Schema
-- Migration: 20261105000007_user_roles_table.sql
-- Description: Creates the dedicated `user_roles` table for strict role assignment,
--              ensuring unassigned users receive "No Role Assigned" on dashboard access.
-- ==============================================================================

-- 1. USER_ROLES TABLE
CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    role TEXT CHECK (
        role IN ('admin', 'project-manager', 'product-owner', 'scrum-master', 'team-lead', 'developer', 'qa', 'client')
    ), -- NULL when not yet assigned!
    status TEXT NOT NULL DEFAULT 'unassigned' CHECK (
        status IN ('unassigned', 'pending', 'assigned', 'revoked', 'suspended')
    ),
    assigned_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    assigned_by_name TEXT,
    assigned_at TIMESTAMPTZ,
    workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE,
    department TEXT DEFAULT 'Engineering',
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Indexes for lightning-fast email and user lookups
CREATE INDEX IF NOT EXISTS idx_user_roles_email ON public.user_roles(email);
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON public.user_roles(role);
CREATE INDEX IF NOT EXISTS idx_user_roles_status ON public.user_roles(status);

-- Enable RLS
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Users can view their own role record
CREATE POLICY "Users can view their own user_roles record"
    ON public.user_roles
    FOR SELECT
    USING (
        auth.uid() = user_id 
        OR auth.jwt() ->> 'email' = email
    );

-- Workspace Admins can view and manage all user_roles
CREATE POLICY "Admins have full access to user_roles"
    ON public.user_roles
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    );

-- Trigger to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_user_roles_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc', now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_user_roles_updated_at
    BEFORE UPDATE ON public.user_roles
    FOR EACH ROW
    EXECUTE FUNCTION update_user_roles_timestamp();

-- 2. SEED PRE-ASSIGNED ROLES FOR STANDARD ACCOUNTS
INSERT INTO public.user_roles (email, role, status, assigned_by_name, assigned_at, notes)
VALUES
    ('admin@sprintflow.ai', 'admin', 'assigned', 'System Root', timezone('utc', now()), 'Super Admin master account'),
    ('pm@sprintflow.ai', 'project-manager', 'assigned', 'System Root', timezone('utc', now()), 'Project Management Office'),
    ('po@sprintflow.ai', 'product-owner', 'assigned', 'System Root', timezone('utc', now()), 'Product Direction'),
    ('sm@sprintflow.ai', 'scrum-master', 'assigned', 'System Root', timezone('utc', now()), 'Agile Scrum Master'),
    ('lead@sprintflow.ai', 'team-lead', 'assigned', 'System Root', timezone('utc', now()), 'Engineering Tech Lead'),
    ('dev@sprintflow.ai', 'developer', 'assigned', 'System Root', timezone('utc', now()), 'Full-Stack Developer'),
    ('qa@sprintflow.ai', 'qa', 'assigned', 'System Root', timezone('utc', now()), 'QA Automation Lead'),
    ('client@sprintflow.ai', 'client', 'assigned', 'System Root', timezone('utc', now()), 'Stakeholder Client')
ON CONFLICT (email) DO UPDATE SET
    role = EXCLUDED.role,
    status = EXCLUDED.status,
    updated_at = timezone('utc', now());

