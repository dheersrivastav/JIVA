# 🔧 Database Fix Guide

## Issues Found:

1. ❌ **Storage buckets missing** → Photos can't upload
2. ❌ **Wrong location format** → Using latitude/longitude instead of PostGIS location
3. ❌ **Foreign key errors** → Relationships not found
4. ❌ **Profile not found** → No profile exists for user

---

## ✅ Quick Fix (2 minutes):

### Step 1: Run SQL Fix
1. Go to **Supabase Dashboard**
2. Click **SQL Editor** (left sidebar)
3. Click **"New query"**
4. **Copy ALL content** from `FIX_ALL_DATABASE_ISSUES.sql`
5. **Paste** into SQL editor
6. Click **"Run"** button
7. Wait for "✅ Database is ready!" message

### Step 2: Create Storage Buckets (IF STEP 1 FAILS)
If Step 1 gives storage errors, do this manually:

1. Go to **Storage** in Supabase Dashboard
2. Click **"New bucket"**
3. Create bucket:
   - Name: `profile-photos`
   - Public: ✅ **YES**
   - Click "Create"
4. Repeat for second bucket:
   - Name: `chat-images`
   - Public: ✅ **YES**
   - Click "Create"

### Step 3: Restart App
```bash
# In terminal, press Ctrl+C to stop
# Then restart:
npm start
```

---

## What Was Fixed:

### ✅ Location Format
**Before (WRONG):**
```typescript
{
  latitude: 23.1931904,
  longitude: 72.630272
}
```

**After (CORRECT):**
```typescript
{
  location: 'POINT(72.630272 23.1931904)', // PostGIS format
  city: 'Ahmedabad',
  country: 'India'
}
```

### ✅ Storage Buckets
- Created `profile-photos` bucket for profile pictures
- Created `chat-images` bucket for chat photos
- Added public access policies
- Added user upload/delete policies

### ✅ Foreign Keys
- Fixed `profile_photos.user_id` → `profiles.user_id`
- Added proper CASCADE delete
- Fixed relationship names

### ✅ Messages Table
- Added `image_url` column for photo messages
- Added proper indexes
- Added RLS policies

### ✅ Conversations
- Auto-create conversation when match happens
- Update timestamp on new messages
- Proper access control

---

## Expected Result After Fix:

1. ✅ **Onboarding completes** without errors
2. ✅ **Photos upload** successfully
3. ✅ **Profile is created** in database
4. ✅ **Circular progress** reaches 100%
5. ✅ **Redirects to Discover** tab automatically
6. ✅ **No more database errors** in console

---

## If Still Having Issues:

### Check Profile Was Created:
1. Go to Supabase Dashboard
2. Click **Table Editor**
3. Select **profiles** table
4. Look for your user_id: `5525588e-7dc0-42e1-852e-66802ad0773d`
5. If not there, profile creation failed

### Check Storage Buckets:
1. Go to **Storage** in Supabase
2. You should see:
   - `profile-photos` (public)
   - `chat-images` (public)
3. If not there, create them manually (see Step 2 above)

### Check Tables Exist:
Run this query in SQL Editor:
```sql
SELECT 
  'profiles' as table_name, COUNT(*) as rows FROM profiles
UNION ALL
SELECT 'matches', COUNT(*) FROM matches
UNION ALL
SELECT 'conversations', COUNT(*) FROM conversations
UNION ALL
SELECT 'messages', COUNT(*) FROM messages;
```

---

## Common Errors & Solutions:

### Error: "Bucket not found"
**Solution:** Create storage buckets manually (Step 2 above)

### Error: "Could not find the 'latitude' column"
**Solution:** Already fixed! Now uses `location` column with PostGIS

### Error: "Could not find a relationship"
**Solution:** Already fixed! Foreign keys are now correct

### Error: "Profile not found"
**Solution:** Complete onboarding again after running SQL fix

---

## File Changes Made:

1. ✅ **`complete.tsx`** - Now saves location as PostGIS POINT
2. ✅ **`FIX_ALL_DATABASE_ISSUES.sql`** - Complete database fix
3. ✅ **`DATABASE_FIX_GUIDE.md`** - This guide

---

## Test After Fix:

1. **Clear browser** (Ctrl+Shift+R or Cmd+Shift+R)
2. **Sign out** and **sign in again**
3. **Complete onboarding** with 2 photos
4. **Watch circular progress** go 0% → 100%
5. **Should redirect** to Discover tab
6. **Check console** - no errors!

---

🎯 **Run `FIX_ALL_DATABASE_ISSUES.sql` in Supabase SQL Editor NOW!**
