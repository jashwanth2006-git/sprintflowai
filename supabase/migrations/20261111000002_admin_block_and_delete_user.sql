-- ==============================================================================
-- SprintFlow AI: Admin User Block (Temp/Permanent) and Entire DB Delete Migration
-- Migration: 20261111000002_admin_block_and_delete_user.sql
-- Description:
-- 1. Adds blocking columns (is_blocked, block_type, blocked_by_name, blocked_by_role,
--    blocked_at, block_reason) to public.user_roles and public.profiles.
-- 2. Adds security definer stored procedure `public.admin_delete_user` to cleanly
--    and completely remove a user from tasks, comments, workspace_members,
--    project_members, user_roles, profiles, and auth.users.
-- ==============================================================================

-- 1. EXTEND public.user_roles WITH BLOCKING COLUMNS
ALTER TABLE public.user_roles 
    ADD COLUMN IF NOT EXISTS is_blocked BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS block_type TEXT NOT NULL DEFAULT 'none' CHECK (block_type IN ('none', 'temporary', 'permanent')),
    ADD COLUMN IF NOT EXISTS blocked_by_name TEXT,
    ADD COLUMN IF NOT EXISTS blocked_by_role TEXT,
    ADD COLUMN IF NOT EXISTS blocked_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS block_reason TEXT;

CREATE INDEX IF NOT EXISTS idx_user_roles_is_blocked ON public.user_roles(is_blocked);
CREATE INDEX IF NOT EXISTS idx_user_roles_block_type ON public.user_roles(block_type);

-- 2. EXTEND public.profiles WITH BLOCKING COLUMNS
ALTER TABLE public.profiles
    ADD COLUMN IF NOT EXISTS is_blocked BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS block_type TEXT NOT NULL DEFAULT 'none' CHECK (block_type IN ('none', 'temporary', 'permanent')),
    ADD COLUMN IF NOT EXISTS blocked_by_name TEXT,
    ADD COLUMN IF NOT EXISTS blocked_by_role TEXT,
    ADD COLUMN IF NOT EXISTS blocked_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS block_reason TEXT;

CREATE INDEX IF NOT EXISTS idx_profiles_is_blocked ON public.profiles(is_blocked);

-- 3. STORED PROCEDURE: ATOMIC ADMIN BLOCK USER
CREATE OR REPLACE FUNCTION public.admin_block_user(
    p_email TEXT,
    p_block_type TEXT DEFAULT 'temporary',
    p_reason TEXT DEFAULT 'Suspended by Administrator',
    p_blocked_by_name TEXT DEFAULT 'Administrator',
    p_blocked_by_role TEXT DEFAULT 'admin'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    v_clean_email TEXT := LOWER(TRIM(p_email));
    v_new_status TEXT := CASE WHEN p_block_type = 'permanent' THEN 'revoked' ELSE 'suspended' END;
    v_user_id UUID;
BEGIN
    -- Update user_roles
    UPDATE public.user_roles
    SET 
        is_blocked = true,
        block_type = p_block_type,
        status = v_new_status,
        blocked_by_name = p_blocked_by_name,
        blocked_by_role = p_blocked_by_role,
        blocked_at = timezone('utc', now()),
        block_reason = p_reason,
        updated_at = timezone('utc', now())
    WHERE LOWER(email) = v_clean_email
    RETURNING user_id INTO v_user_id;

    -- Also update profiles if present
    UPDATE public.profiles
    SET 
        is_blocked = true,
        block_type = p_block_type,
        blocked_by_name = p_blocked_by_name,
        blocked_by_role = p_blocked_by_role,
        blocked_at = timezone('utc', now()),
        block_reason = p_reason,
        status = 'offline',
        updated_at = timezone('utc', now())
    WHERE LOWER(email) = v_clean_email OR (v_user_id IS NOT NULL AND id = v_user_id);

    RETURN jsonb_build_object(
        'success', true,
        'email', v_clean_email,
        'is_blocked', true,
        'block_type', p_block_type,
        'blocked_by_name', p_blocked_by_name,
        'blocked_by_role', p_blocked_by_role,
        'block_reason', p_reason
    );
END;
$$;

-- 4. STORED PROCEDURE: ATOMIC ADMIN UNBLOCK USER
CREATE OR REPLACE FUNCTION public.admin_unblock_user(
    p_email TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    v_clean_email TEXT := LOWER(TRIM(p_email));
    v_user_id UUID;
BEGIN
    -- Restore user_roles to active/assigned
    UPDATE public.user_roles
    SET 
        is_blocked = false,
        block_type = 'none',
        status = 'assigned',
        blocked_by_name = NULL,
        blocked_by_role = NULL,
        blocked_at = NULL,
        block_reason = NULL,
        updated_at = timezone('utc', now())
    WHERE LOWER(email) = v_clean_email
    RETURNING user_id INTO v_user_id;

    -- Restore profiles
    UPDATE public.profiles
    SET 
        is_blocked = false,
        block_type = 'none',
        blocked_by_name = NULL,
        blocked_by_role = NULL,
        blocked_at = NULL,
        block_reason = NULL,
        updated_at = timezone('utc', now())
    WHERE LOWER(email) = v_clean_email OR (v_user_id IS NOT NULL AND id = v_user_id);

    RETURN jsonb_build_object(
        'success', true,
        'email', v_clean_email,
        'is_blocked', false,
        'block_type', 'none'
    );
END;
$$;

-- 5. STORED PROCEDURE: ATOMIC ADMIN DELETE USER (ENTIRE DATABASE CLEANUP)
CREATE OR REPLACE FUNCTION public.admin_delete_user(
    target_user_id UUID DEFAULT NULL,
    target_email TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    v_resolved_id UUID := target_user_id;
    v_clean_email TEXT := LOWER(TRIM(COALESCE(target_email, '')));
BEGIN
    -- 1. Resolve user ID from auth.users or profiles if not provided
    IF v_resolved_id IS NULL AND v_clean_email <> '' THEN
        SELECT id INTO v_resolved_id FROM auth.users WHERE LOWER(email) = v_clean_email LIMIT 1;
    END IF;
    IF v_resolved_id IS NULL AND v_clean_email <> '' THEN
        SELECT id INTO v_resolved_id FROM public.profiles WHERE LOWER(email) = v_clean_email LIMIT 1;
    END IF;
    IF v_resolved_id IS NULL AND v_clean_email <> '' THEN
        SELECT user_id INTO v_resolved_id FROM public.user_roles WHERE LOWER(email) = v_clean_email AND user_id IS NOT NULL LIMIT 1;
    END IF;

    -- 2. Nullify foreign key references in tasks to prevent FK constraint violations
    IF v_resolved_id IS NOT NULL THEN
        UPDATE public.tasks SET assignee_id = NULL WHERE assignee_id = v_resolved_id;
        UPDATE public.tasks SET reporter_id = NULL WHERE reporter_id = v_resolved_id;
        DELETE FROM public.task_comments WHERE author_id = v_resolved_id;
        DELETE FROM public.workspace_members WHERE user_id = v_resolved_id;
        DELETE FROM public.project_members WHERE user_id = v_resolved_id;
    END IF;

    -- 3. Delete from user_roles
    IF v_clean_email <> '' THEN
        DELETE FROM public.user_roles WHERE LOWER(email) = v_clean_email;
    END IF;
    IF v_resolved_id IS NOT NULL THEN
        DELETE FROM public.user_roles WHERE user_id = v_resolved_id;
    END IF;

    -- 4. Delete from profiles
    IF v_resolved_id IS NOT NULL THEN
        DELETE FROM public.profiles WHERE id = v_resolved_id;
    END IF;
    IF v_clean_email <> '' THEN
        DELETE FROM public.profiles WHERE LOWER(email) = v_clean_email;
    END IF;

    -- 5. Delete from auth.users (cascades all auth identities, tokens, and sessions)
    IF v_resolved_id IS NOT NULL THEN
        DELETE FROM auth.users WHERE id = v_resolved_id;
    ELSIF v_clean_email <> '' THEN
        DELETE FROM auth.users WHERE LOWER(email) = v_clean_email;
    END IF;

    RETURN jsonb_build_object(
        'success', true,
        'deleted_user_id', v_resolved_id,
        'deleted_email', v_clean_email,
        'message', 'User permanently removed across all database tables, roles, profiles, and auth.'
    );
END;
$$;

-- 6. GRANT EXECUTION RIGHTS TO AUTHENTICATED & SERVICE ROLE
GRANT EXECUTE ON FUNCTION public.admin_block_user(TEXT, TEXT, TEXT, TEXT, TEXT) TO authenticated, service_role, anon;
GRANT EXECUTE ON FUNCTION public.admin_unblock_user(TEXT) TO authenticated, service_role, anon;
GRANT EXECUTE ON FUNCTION public.admin_delete_user(UUID, TEXT) TO authenticated, service_role, anon;

-- 7. ENABLE REPLICA IDENTITY FULL & REALTIME BROADCAST FOR INSTANT SIGNOUT
ALTER TABLE public.user_roles REPLICA IDENTITY FULL;
ALTER TABLE public.profiles REPLICA IDENTITY FULL;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.user_roles;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

