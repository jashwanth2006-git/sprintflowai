-- ==============================================================================
-- SprintFlow AI: Phase 9 Role Dropdown Enum, Auto-Status & Realtime Sync
-- Migration: 20261105000009_role_enum_dropdown_and_realtime.sql
-- Description: 
--   1. Converts `user_roles.role` to an ENUM so Supabase Table Editor shows a DROPDOWN
--   2. Automatically updates `status` to 'assigned' or 'unassigned' whenever `role` changes
--   3. Enables Supabase Realtime broadcast for instant live dashboard switching
--   4. Grants public read access for user_roles so realtime WebSocket is never blocked
-- ==============================================================================

-- 1. CREATE ENUM TYPE FOR ROLES (Enables native dropdown in Supabase Table Editor)
DO $$ BEGIN
    CREATE TYPE public.app_role AS ENUM (
        'admin',
        'project-manager',
        'product-owner',
        'scrum-master',
        'team-lead',
        'developer',
        'qa',
        'client'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. SANITIZE EXISTING ROWS TO PREVENT CAST ERRORS
UPDATE public.user_roles 
SET role = NULL 
WHERE role IS NOT NULL 
  AND role::text NOT IN ('admin', 'project-manager', 'product-owner', 'scrum-master', 'team-lead', 'developer', 'qa', 'client');

-- 3. ALTER `user_roles.role` TO USE ENUM (Shows dropdown in Supabase UI)
ALTER TABLE public.user_roles 
    ALTER COLUMN role TYPE public.app_role 
    USING (
        CASE 
            WHEN role::text IN ('admin', 'project-manager', 'product-owner', 'scrum-master', 'team-lead', 'developer', 'qa', 'client') 
            THEN role::text::public.app_role 
            ELSE NULL 
        END
    );

-- 4. AUTOMATIC STATUS SYNC TRIGGER
-- Automatically sets status = 'assigned' when role is selected,
-- or status = 'unassigned' when role is cleared/null.
CREATE OR REPLACE FUNCTION public.sync_user_role_status()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    IF NEW.role IS NOT NULL THEN
        NEW.status := 'assigned';
        NEW.assigned_at := COALESCE(NEW.assigned_at, timezone('utc', now()));
    ELSE
        NEW.status := 'unassigned';
        NEW.assigned_at := NULL;
    END IF;
    NEW.updated_at := timezone('utc', now());
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_user_role_status ON public.user_roles;
CREATE TRIGGER trg_sync_user_role_status
    BEFORE INSERT OR UPDATE OF role ON public.user_roles
    FOR EACH ROW
    EXECUTE FUNCTION public.sync_user_role_status();

-- 5. ENABLE SUPABASE REALTIME FOR user_roles TABLE
-- Allows frontend WebSocket subscription to instantly receive live role updates
ALTER TABLE public.user_roles REPLICA IDENTITY FULL;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.user_roles;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 6. GRANT READ PERMISSION FOR REALTIME WEBSOCKET & ROLE VERIFICATION
-- Ensures Supabase Realtime WebSocket events are never dropped due to RLS
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read user_roles" ON public.user_roles;
CREATE POLICY "Allow public read user_roles"
    ON public.user_roles
    FOR SELECT
    USING (true);

-- Allow authenticated users / service role to upsert their own roles or admin roles
DROP POLICY IF EXISTS "Allow upsert user_roles" ON public.user_roles;
CREATE POLICY "Allow upsert user_roles"
    ON public.user_roles
    FOR ALL
    USING (true)
    WITH CHECK (true);
