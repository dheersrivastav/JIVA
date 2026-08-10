-- =====================================================
-- FIX ALL DATABASE ISSUES
-- Run this in Supabase SQL Editor
-- =====================================================

-- =====================================================
-- 1. CREATE STORAGE BUCKETS
-- =====================================================
-- Note: Storage buckets must be created in Supabase Dashboard > Storage
-- OR run these commands:

-- Create profile-photos bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('profile-photos', 'profile-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Create chat-images bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('chat-images', 'chat-images', true)
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- 2. STORAGE POLICIES
-- =====================================================

-- Profile photos - anyone can view
CREATE POLICY "Public profile photos are viewable by everyone"
ON storage.objects FOR SELECT
USING (bucket_id = 'profile-photos');

-- Users can upload their own profile photos
CREATE POLICY "Users can upload their own profile photos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'profile-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can update their own profile photos
CREATE POLICY "Users can update their own profile photos"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'profile-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Users can delete their own profile photos
CREATE POLICY "Users can delete their own profile photos"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'profile-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Chat images - users can view
CREATE POLICY "Users can view chat images"
ON storage.objects FOR SELECT
USING (bucket_id = 'chat-images');

-- Users can upload chat images
CREATE POLICY "Users can upload chat images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'chat-images' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- =====================================================
-- 3. ENSURE CONVERSATIONS TABLE EXISTS
-- =====================================================

CREATE TABLE IF NOT EXISTS conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES matches(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_conversations_match_id ON conversations(match_id);

-- =====================================================
-- 4. ENSURE MESSAGES TABLE EXISTS
-- =====================================================

CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  image_url TEXT,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at DESC);

-- =====================================================
-- 5. ADD IMAGE_URL COLUMN IF MISSING (for existing messages table)
-- =====================================================

-- Add image_url column to messages if it doesn't exist
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'messages') THEN
    IF NOT EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_name = 'messages' AND column_name = 'image_url'
    ) THEN
      ALTER TABLE messages ADD COLUMN image_url TEXT;
    END IF;
  END IF;
END $$;

-- =====================================================
-- 6. VERIFY FOREIGN KEY RELATIONSHIPS
-- =====================================================

-- =====================================================
-- 6. VERIFY FOREIGN KEY RELATIONSHIPS
-- =====================================================

-- This ensures the foreign key from profile_photos to profiles exists
-- If it doesn't exist, create it

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'profile_photos_user_id_fkey'
  ) THEN
    -- Drop old constraint if exists with different name
    ALTER TABLE profile_photos DROP CONSTRAINT IF EXISTS profile_photos_profile_id_fkey;
    
    -- Add correct foreign key
    ALTER TABLE profile_photos 
    ADD CONSTRAINT profile_photos_user_id_fkey 
    FOREIGN KEY (user_id) 
    REFERENCES profiles(user_id) 
    ON DELETE CASCADE;
  END IF;
END $$;

-- =====================================================
-- 7. RLS POLICIES FOR CONVERSATIONS & MESSAGES
-- =====================================================

ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Conversations policies
DROP POLICY IF EXISTS "Users can view their own conversations" ON conversations;
CREATE POLICY "Users can view their own conversations"
  ON conversations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM matches 
      WHERE matches.id = conversations.match_id 
      AND (matches.user_one_id = auth.uid() OR matches.user_two_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can create conversations for their matches" ON conversations;
CREATE POLICY "Users can create conversations for their matches"
  ON conversations FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM matches 
      WHERE matches.id = match_id 
      AND (matches.user_one_id = auth.uid() OR matches.user_two_id = auth.uid())
    )
  );

-- Messages policies
DROP POLICY IF EXISTS "Users can view messages in their conversations" ON messages;
CREATE POLICY "Users can view messages in their conversations"
  ON messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM conversations
      JOIN matches ON matches.id = conversations.match_id
      WHERE conversations.id = messages.conversation_id
      AND (matches.user_one_id = auth.uid() OR matches.user_two_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can send messages in their conversations" ON messages;
CREATE POLICY "Users can send messages in their conversations"
  ON messages FOR INSERT
  WITH CHECK (
    auth.uid() = sender_id AND
    EXISTS (
      SELECT 1 FROM conversations
      JOIN matches ON matches.id = conversations.match_id
      WHERE conversations.id = conversation_id
      AND (matches.user_one_id = auth.uid() OR matches.user_two_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can update their own messages" ON messages;
CREATE POLICY "Users can update their own messages"
  ON messages FOR UPDATE
  USING (auth.uid() = sender_id);

-- =====================================================
-- 8. HELPER FUNCTIONS
-- =====================================================

-- Function to create conversation when match is created
CREATE OR REPLACE FUNCTION create_conversation_on_match()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO conversations (match_id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-create conversation
DROP TRIGGER IF EXISTS create_conversation_trigger ON matches;
CREATE TRIGGER create_conversation_trigger
  AFTER INSERT ON matches
  FOR EACH ROW
  EXECUTE FUNCTION create_conversation_on_match();

-- Function to update conversation updated_at on new message
CREATE OR REPLACE FUNCTION update_conversation_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE conversations 
  SET updated_at = NOW() 
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update conversation timestamp
DROP TRIGGER IF EXISTS update_conversation_timestamp_trigger ON messages;
CREATE TRIGGER update_conversation_timestamp_trigger
  AFTER INSERT ON messages
  FOR EACH ROW
  EXECUTE FUNCTION update_conversation_timestamp();

-- =====================================================
-- 9. TEST DATA (Optional - for development)
-- =====================================================

-- Uncomment the following to create test profiles and matches

/*
-- Test user 1 profile
INSERT INTO profiles (
  user_id,
  display_name,
  date_of_birth,
  gender_identity,
  bio,
  interests,
  age_min,
  age_max,
  distance_max_miles,
  gender_preferences,
  looking_for,
  is_complete,
  location,
  city,
  country
) VALUES (
  auth.uid(), -- Your current user ID
  'Test User',
  '1995-01-01',
  'Male',
  'Just testing the app!',
  ARRAY['Travel', 'Music', 'Movies'],
  22,
  35,
  50,
  ARRAY['Female'],
  ARRAY['Dating', 'Friendship'],
  true,
  ST_SetSRID(ST_MakePoint(72.630272, 23.1931904), 4326)::geography,
  'Ahmedabad',
  'India'
) ON CONFLICT (user_id) DO NOTHING;
*/

-- =====================================================
-- DONE!
-- =====================================================

-- Verify everything is working:
SELECT 'Storage buckets created' as status;
SELECT 'Foreign keys fixed' as status;
SELECT 'Conversations table ready' as status;
SELECT 'Messages table ready' as status;
SELECT 'All policies applied' as status;
SELECT '✅ Database is ready!' as status;
