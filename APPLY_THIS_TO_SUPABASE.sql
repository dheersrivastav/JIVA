-- =====================================================
-- FIX: Add missing foreign key for profile_photos
-- This will allow Supabase to join profiles and profile_photos
-- =====================================================

-- Drop existing table if it exists and recreate with proper foreign keys
DROP TABLE IF EXISTS profile_photos CASCADE;

CREATE TABLE profile_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  thumbnail_path TEXT,
  position INTEGER NOT NULL DEFAULT 0,
  is_primary BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_profile_photos_user_id ON profile_photos(user_id);
CREATE INDEX idx_profile_photos_position ON profile_photos(user_id, position);

-- =====================================================
-- Enable RLS (Row Level Security) for profile_photos
-- =====================================================

ALTER TABLE profile_photos ENABLE ROW LEVEL SECURITY;

-- Users can read their own photos
CREATE POLICY "Users can view their own photos"
  ON profile_photos FOR SELECT
  USING (auth.uid()::text = user_id::text);

-- Users can read others' photos (for discovery)
CREATE POLICY "Users can view others' photos"
  ON profile_photos FOR SELECT
  USING (true);

-- Users can insert their own photos
CREATE POLICY "Users can insert their own photos"
  ON profile_photos FOR INSERT
  WITH CHECK (auth.uid()::text = user_id::text);

-- Users can update their own photos
CREATE POLICY "Users can update their own photos"
  ON profile_photos FOR UPDATE
  USING (auth.uid()::text = user_id::text);

-- Users can delete their own photos
CREATE POLICY "Users can delete their own photos"
  ON profile_photos FOR DELETE
  USING (auth.uid()::text = user_id::text);

-- =====================================================
-- Verify profiles table has proper structure
-- =====================================================

-- Add is_complete column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name='profiles' AND column_name='is_complete') THEN
    ALTER TABLE profiles ADD COLUMN is_complete BOOLEAN DEFAULT FALSE;
  END IF;
END $$;

-- Add onboarding_step column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name='profiles' AND column_name='onboarding_step') THEN
    ALTER TABLE profiles ADD COLUMN onboarding_step INTEGER DEFAULT 0;
  END IF;
END $$;

-- =====================================================
-- Test the relationship works
-- =====================================================

-- You can test with:
-- SELECT p.*, pp.storage_path 
-- FROM profiles p
-- LEFT JOIN profile_photos pp ON p.user_id = pp.user_id
-- WHERE p.user_id = 'YOUR_USER_ID';

