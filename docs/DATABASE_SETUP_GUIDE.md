# 🗄️ Complete Database Setup Guide

## Current Status
- ✅ App UI is complete
- ✅ All screens work with mock data
- ⏳ Need to connect to Supabase database
- ⏳ Need real data integration

---

## What You'll Achieve
After this setup:
- ✅ Real user profiles saved in database
- ✅ Profile creation during onboarding
- ✅ Real discovery based on location
- ✅ Like/Pass actions saved
- ✅ Match creation on mutual likes

---

## Step-by-Step Setup

### Step 1: Create Supabase Project

1. **Go to:** https://supabase.com
2. **Click:** "Start your project"
3. **Sign in** with GitHub or email
4. **Click:** "New Project"
5. **Fill in:**
   - Project name: `ziva-dating-app`
   - Database password: (save this!)
   - Region: Choose closest to you
6. **Click:** "Create new project"
7. **Wait** ~2 minutes for setup

---

### Step 2: Get Your Credentials

1. **In Supabase Dashboard:**
   - Click your project
   - Go to **Settings** (gear icon)
   - Click **API**

2. **Copy these values:**
   ```
   Project URL: https://xxxxxxxxxxxxx.supabase.co
   anon/public key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

3. **Important:** 
   - ✅ Use the key that starts with `eyJ...`
   - ❌ NOT the one that starts with `sb_publishable...`

---

### Step 3: Update .env File

1. **Open:** `social-dating-app/.env`

2. **Replace with your credentials:**
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRha2x5bXB6ZGpidnNhdnB1am95Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzYzMDgwMTYsImV4cCI6MjA1MTg4NDAxNn0.xxx
   ```

3. **Save the file**

---

### Step 4: Run Database Schema

1. **In Supabase Dashboard:**
   - Click **SQL Editor** (left sidebar)
   - Click **"New query"**

2. **Open this file:** `social-dating-app/supabase-schema-simple.sql`

3. **Copy ALL the SQL code**

4. **Paste into Supabase SQL Editor**

5. **Click "Run"** (or press Ctrl+Enter)

6. **Wait for success message:** "Success. No rows returned"

7. **Verify tables created:**
   - Click **Table Editor** (left sidebar)
   - You should see: `profiles`, `profile_photos`, `likes`, `passes`, `matches`

---

### Step 5: Enable Storage for Photos

1. **In Supabase Dashboard:**
   - Click **Storage** (left sidebar)
   - Click **"New bucket"**

2. **Create 3 buckets:**
   ```
   Bucket name: profile_photos
   Public: YES
   → Create bucket
   
   Bucket name: chat_images
   Public: NO
   → Create bucket
   
   Bucket name: community_images
   Public: NO
   → Create bucket
   ```

---

### Step 6: Set Storage Policies

1. **For each bucket, click the 3 dots → Policies**

2. **Add this policy for profile_photos:**
   ```sql
   Policy name: Users can upload their photos
   Policy: INSERT
   Target roles: authenticated
   
   USING expression:
   auth.uid() = (storage.foldername(name))[1]::uuid
   
   WITH CHECK expression:
   auth.uid() = (storage.foldername(name))[1]::uuid
   ```

3. **Add read policy:**
   ```sql
   Policy name: Anyone can view photos
   Policy: SELECT
   Target roles: public
   
   USING expression: true
   ```

---

### Step 7: Enable Profile Creation

1. **Open:** `app/(onboarding)/complete.tsx`

2. **Find this section** (around line 30):
   ```typescript
   // TODO: Uncomment this when database is set up
   /*
   await profileService.createProfile({
   ```

3. **Remove the `/*` and `*/` to uncomment:**
   ```typescript
   // Create profile in database
   await profileService.createProfile({
     user_id: user.id,
     display_name: data.displayName,
     date_of_birth: data.dateOfBirth,
     gender_identity: data.genderIdentity,
     pronouns: data.pronouns || null,
     bio: data.bio,
     interests: data.interests,
     age_min: data.ageMin,
     age_max: data.ageMax,
     distance_max_miles: data.distanceMaxMiles,
     gender_preferences: data.genderPreferences,
     looking_for: data.lookingFor,
     is_complete: true,
     onboarding_step: 14,
   });
   ```

4. **Make it async again:**
   ```typescript
   const handleFinish = async () => {  // Add 'async'
     console.log('Creating profile...');
     
     try {
       // Create profile
       await profileService.createProfile({...});
       
       console.log('Profile created!');
       router.push('/(tabs)/discover');
     } catch (error) {
       console.error('Error:', error);
       Alert.alert('Error', 'Failed to create profile');
     }
   };
   ```

---

### Step 8: Test Database Connection

1. **Restart your app:**
   ```bash
   npx expo start --clear
   ```

2. **Test flow:**
   - Sign up with new email
   - Complete all onboarding steps
   - Click "Start Discovering"
   - Check console for "Profile created!"

3. **Verify in Supabase:**
   - Go to **Table Editor**
   - Click **profiles** table
   - You should see your new profile!

---

## Troubleshooting

### Error: "Failed to create profile"

**Check:**
1. ✅ .env has correct URL and key
2. ✅ Key starts with `eyJ` not `sb_`
3. ✅ SQL schema ran successfully
4. ✅ All tables exist in Table Editor

**Solution:**
```bash
# Restart app with clear cache
npx expo start --clear
```

### Error: "Invalid JWT"

**Problem:** Wrong anon key

**Solution:**
- Go to Supabase → Settings → API
- Copy the `anon` key (the long one starting with `eyJ`)
- Update .env file
- Restart app

### Error: "relation 'profiles' does not exist"

**Problem:** SQL schema not run

**Solution:**
- Go to SQL Editor
- Run `supabase-schema-simple.sql` again
- Check Table Editor to verify tables exist

---

## Verification Checklist

Before testing:
- [ ] Supabase project created
- [ ] URL copied to .env
- [ ] Anon key copied to .env (starts with eyJ)
- [ ] SQL schema run successfully
- [ ] Tables visible in Table Editor
- [ ] Storage buckets created
- [ ] Profile creation code uncommented
- [ ] App restarted with --clear

During test:
- [ ] Sign up with NEW email
- [ ] Complete onboarding
- [ ] Click "Start Discovering"
- [ ] Check console for logs
- [ ] No errors in console

After test:
- [ ] Profile appears in Supabase Table Editor
- [ ] All fields populated correctly
- [ ] Navigate to Discover tab successfully

---

## What Happens After Setup

### With Database Connected:
- ✅ User profiles saved permanently
- ✅ Can see real users in Discovery
- ✅ Like/Pass actions save to database
- ✅ Matches created on mutual likes
- ✅ Data persists between sessions

### Still Using Mock Data:
- ⚠️ Profile cards in Discover (until we add discovery service)
- ⚠️ Matches list (until we add match service)
- ⚠️ Chat messages (until we add chat service)

---

## Next Steps After Database Setup

1. **Discovery Service** - Show real profiles based on location
2. **Match Service** - Handle likes/passes and create matches
3. **Photo Upload** - Upload real photos to Supabase Storage
4. **Chat Service** - Real-time messaging between matches

---

## Quick Reference

### Important Files:
- `.env` - Supabase credentials
- `supabase-schema-simple.sql` - Database structure
- `app/(onboarding)/complete.tsx` - Profile creation
- `src/services/profile.service.ts` - Profile operations

### Supabase Dashboard Links:
- SQL Editor: Create tables
- Table Editor: View data
- Storage: Manage photos
- Settings → API: Get credentials

---

## Need Help?

**If you get stuck:**
1. Check console for error messages
2. Verify .env file has correct credentials
3. Confirm tables exist in Supabase
4. Try restarting with `npx expo start --clear`
5. Share the exact error message

**The error message will tell us exactly what's wrong!**

---

**Ready to connect to Supabase? Follow these steps and let me know when you're ready for the next feature!** 🚀
