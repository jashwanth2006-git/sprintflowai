-- ==============================================================================
-- SprintFlow AI: Company Hierarchy & Project Assignment Migration
-- Migration: 20261109000001_project_manager_hierarchy.sql
-- Description: Adds Project Manager fields (manager_id, manager_name, manager_email)
--              to public.projects, establishing clean 4-tier delegation:
--              Platform Admin -> Project Manager -> Team Leader -> Team Members.
-- ==============================================================================

-- 1. ADD PROJECT MANAGER COLUMNS TO PROJECTS
ALTER TABLE public.projects 
    ADD COLUMN IF NOT EXISTS manager_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS manager_name TEXT,
    ADD COLUMN IF NOT EXISTS manager_email TEXT,
    ADD COLUMN IF NOT EXISTS manager_avatar TEXT DEFAULT 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&auto=format&fit=crop&q=80',
    ADD COLUMN IF NOT EXISTS lead_name TEXT,
    ADD COLUMN IF NOT EXISTS lead_email TEXT,
    ADD COLUMN IF NOT EXISTS lead_avatar TEXT DEFAULT 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80';

-- 2. CREATE PERFORMANCE INDEXES
CREATE INDEX IF NOT EXISTS idx_projects_manager_id ON public.projects(manager_id);
CREATE INDEX IF NOT EXISTS idx_projects_manager_email ON public.projects(manager_email);
CREATE INDEX IF NOT EXISTS idx_projects_lead_id ON public.projects(lead_id);
CREATE INDEX IF NOT EXISTS idx_projects_lead_email ON public.projects(lead_email);

-- 3. UPDATE EXISTING PROJECTS TO POPULATE DEFAULT MANAGER (IF NULL)
UPDATE public.projects
SET 
    manager_name = COALESCE(manager_name, 'Sarah Jenkins'),
    manager_email = COALESCE(manager_email, 'pm@sprintflow.ai'),
    lead_name = COALESCE(lead_name, 'Alex Rivera'),
    lead_email = COALESCE(lead_email, 'lead@sprintflow.ai')
WHERE manager_email IS NULL OR lead_email IS NULL;

-- 4. PROJECT MANAGER & TEAM LEADER RLS POLICIES
-- Drop potentially conflicting old policies if needed
DROP POLICY IF EXISTS "Project managers can view their assigned projects" ON public.projects;
DROP POLICY IF EXISTS "Project managers can update their assigned projects" ON public.projects;
DROP POLICY IF EXISTS "Team leaders can view their assigned projects" ON public.projects;

-- Project Managers can view projects assigned to them or unassigned in their workspace
CREATE POLICY "Project managers can view their assigned projects"
    ON public.projects
    FOR SELECT
    USING (
        manager_id = auth.uid() 
        OR manager_email = auth.jwt() ->> 'email'
        OR lead_id = auth.uid()
        OR lead_email = auth.jwt() ->> 'email'
        OR EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'project-manager')
        )
    );

-- Project Managers can update projects assigned to them (assign Team Lead, change status)
CREATE POLICY "Project managers can update their assigned projects"
    ON public.projects
    FOR UPDATE
    USING (
        manager_id = auth.uid() 
        OR manager_email = auth.jwt() ->> 'email'
        OR EXISTS (
            SELECT 1 FROM public.profiles 
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    );

-- Team Leaders can view projects assigned to them
CREATE POLICY "Team leaders can view their assigned projects"
    ON public.projects
    FOR SELECT
    USING (
        lead_id = auth.uid() 
        OR lead_email = auth.jwt() ->> 'email'
    );

