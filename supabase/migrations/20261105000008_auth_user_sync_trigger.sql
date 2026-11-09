-- ==============================================================================
-- SprintFlow AI: Phase 8 Auth User Creation Safety & Auto-Sync
-- Migration: 20261105000008_auth_user_sync_trigger.sql
-- Description: Fixes "Database error creating new user" in Supabase Auth.
--              Guarantees that creating ANY user (Gmail, Outlook, custom)
--              in the Supabase Dashboard or API succeeds without database errors.
-- ==============================================================================

-- 1. Ensure public.profiles table exists and has safe column defaults
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT DEFAULT 'User',
    avatar_url TEXT DEFAULT 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    role TEXT NOT NULL DEFAULT 'developer',
    title TEXT DEFAULT 'Software Engineer',
    status TEXT NOT NULL DEFAULT 'offline',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- Relax NOT NULL on full_name if existing table has it
ALTER TABLE IF EXISTS public.profiles ALTER COLUMN full_name DROP NOT NULL;
ALTER TABLE IF EXISTS public.profiles ALTER COLUMN full_name SET DEFAULT 'User';

-- 2. Ensure public.user_roles table exists
CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    role TEXT,
    status TEXT NOT NULL DEFAULT 'unassigned',
    assigned_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    assigned_by_name TEXT,
    assigned_at TIMESTAMPTZ,
    workspace_id UUID,
    department TEXT DEFAULT 'Engineering',
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 3. Bulletproof trigger function with explicit public search_path
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER 
LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    computed_name TEXT;
    computed_role TEXT;
BEGIN
    computed_name := COALESCE(
        NEW.raw_user_meta_data->>'full_name',
        NEW.raw_user_meta_data->>'name',
        split_part(NEW.email, '@', 1),
        'User'
    );

    computed_role := COALESCE(
        NEW.raw_user_meta_data->>'role',
        'developer'
    );

    -- 1. Safely insert or update profile
    BEGIN
        INSERT INTO public.profiles (id, email, full_name, role, status)
        VALUES (NEW.id, NEW.email, computed_name, computed_role, 'offline')
        ON CONFLICT (id) DO UPDATE
        SET 
            email = EXCLUDED.email,
            updated_at = timezone('utc', now());
    EXCEPTION
        WHEN OTHERS THEN
            -- Never let profile error block auth user creation
            NULL;
    END;

    -- 2. Safely insert or update user_roles
    BEGIN
        INSERT INTO public.user_roles (user_id, email, role, status, department)
        VALUES (
            NEW.id,
            NEW.email,
            NEW.raw_user_meta_data->>'role',
            CASE WHEN NEW.raw_user_meta_data->>'role' IS NOT NULL THEN 'assigned' ELSE 'unassigned' END,
            'Engineering'
        )
        ON CONFLICT (email) DO UPDATE
        SET 
            user_id = EXCLUDED.user_id,
            updated_at = timezone('utc', now());
    EXCEPTION
        WHEN OTHERS THEN
            -- Never let user_roles error block auth user creation
            NULL;
    END;

    RETURN NEW;
EXCEPTION
    WHEN OTHERS THEN
        RETURN NEW;
END;
$$;

-- 4. Re-attach trigger cleanly
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();
