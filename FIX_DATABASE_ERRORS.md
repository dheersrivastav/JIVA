# Fix Database Errors - URGENT

## Problem
The app shows these errors:
- ❌ "Failed to Load Profile - Profile not found"  
- ❌ "Could not find a relationship between 'matches' and 'profiles'"
- ❌ "Could not find a relationship between 'profiles' and 'profile_photos'"

## Solution

### Step 1: Go to Supabase Dashboard
1. Open https://supabase.com
2. Go to your project
3. Click on **SQL Editor** in the left sidebar

### Step 2: Run the Fix Script
1. Open the file: `APPLY_THIS_TO_SUPABASE.sql`
2. Copy **ALL** the content
3. Paste it into the Supabase SQL Editor
4. Click **Run** button

### Step 3: Verify It Worked
Run this test query in SQL Editor:
```sql
SELECT 
  p.user_id,
  p.display_name,
  pp.storage_path
FROM profiles p
LEFT JOIN profile_photos pp ON p.user_id = pp.user_id
LIMIT 5;
```

If you see results without errors, it's fixed! ✅

### Step 4: Restart Your App
1. Stop the Expo server (Ctrl+C)
2. Clear cache: `npm start -- --clear`
3. Reload the app in your browser

## What This Fixes
- ✅ Creates proper foreign key between `profiles` and `profile_photos`
- ✅ Adds missing `is_complete` and `onboarding_step` columns
- ✅ Sets up proper Row Level Security (RLS) policies
- ✅ Allows Supabase to properly join tables in queries

## If Problems Persist
Check the browser console for specific errors and share them.
