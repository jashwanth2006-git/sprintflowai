-- ==============================================================================
-- SprintFlow AI: Avatars Storage Bucket & Access Control Policies
-- Description: Creates the 'avatars' storage bucket in Supabase Storage with
--              public read access and policies for profile photo uploads.
-- ==============================================================================

-- 1. Create the 'avatars' storage bucket if it does not already exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  10485760, -- 10 MB maximum avatar size
  ARRAY['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif']::text[]
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif']::text[];

-- 2. Allow public read access to all avatars so they display across all clients & web browsers
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'objects' 
      AND schemaname = 'storage' 
      AND policyname = 'Public Access Avatars'
  ) THEN
    CREATE POLICY "Public Access Avatars"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'avatars');
  END IF;
END $$;

-- 3. Allow authenticated & anon users to upload avatars
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'objects' 
      AND schemaname = 'storage' 
      AND policyname = 'Allow Upload Avatars'
  ) THEN
    CREATE POLICY "Allow Upload Avatars"
    ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'avatars');
  END IF;
END $$;

-- 4. Allow updating / overwriting existing avatars
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'objects' 
      AND schemaname = 'storage' 
      AND policyname = 'Allow Update Avatars'
  ) THEN
    CREATE POLICY "Allow Update Avatars"
    ON storage.objects FOR UPDATE
    USING (bucket_id = 'avatars');
  END IF;
END $$;

