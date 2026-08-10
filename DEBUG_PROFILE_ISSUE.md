# Debug: Profile Not Found After Reload

## Step-by-Step Debugging Guide

### STEP 1: Check Browser Console During Profile Creation

When you complete onboarding, watch for these logs in order:

```
[Complete] Creating profile with data: {user_id: "xxx", ...}
[ProfileService] Fetching profile for user: xxx (attempt 1)
[Complete] ✅ Profile created successfully
[Complete] ✅ Profile verified, navigating to discover...
```

**Questions:**
1. Do you see ALL of these logs?
2. Does it say "Profile verified" or does it fail?
3. Do you see any error messages?

### STEP 2: Check if Profile Exists in Database

1. Open Supabase Dashboard
2. Go to **Table Editor** → **profiles**
3. Look for a row with your `user_id`

**Check these fields:**
- [ ] Row exists?
- [ ] `user_id` = your auth user ID?
- [ ] `display_name` = what you entered?
- [ ] `is_complete` = `true`?
- [ ] `gender_identity` has a value?
- [ ] `date_of_birth` has a value?

**If profile does NOT exist in database:**
- Check console for errors during creation
- Check Supabase logs for database errors
- Check RLS policies on profiles table

**If profile DOES exist in database:**
- Continue to Step 3

### STEP 3: Check Browser Console During Reload

After you reload the browser (F5), watch for these logs:

```
=== INDEX.TSX: Starting auth check ===
User ID: xxx
Is Initialized: true
[Index] User logged in, fetching profile...
[ProfileService] Fetching profile for user: xxx (attempt 1)
[ProfileService] Profile found: {display_name: "xxx", is_complete: true}
[Index] Profile complete, redirecting to discover
```

**Questions:**
1. Do you see "INDEX.TSX: Starting auth check"?
2. Does it find the profile?
3. Does it say "redirecting to discover"?
4. Or does it say "No profile found, redirecting to onboarding"?

### STEP 4: Check When/Where "No Profile Found" Appears

**When do you see "No Profile Found"?**
- [ ] Immediately after reload (before tabs load)?
- [ ] After clicking on Profile tab?
- [ ] Both?

**Where does it appear?**
- [ ] Full screen message?
- [ ] In the Profile tab content?

### STEP 5: Check Profile Tab Logs

If you click on Profile tab and see "No Profile Found", check console for:

```
[ProfileTab] Loading profile for user: xxx
[ProfileService] Fetching profile for user: xxx (attempt 1)
[ProfileService] No profile found for user: xxx
```

OR

```
[ProfileTab] Loading profile for user: xxx
[ProfileService] Profile query error: {...}
```

**Questions:**
1. Does ProfileTab try to load?
2. What error does it show?
3. Is the user_id correct?

### STEP 6: Check Network Tab

1. Open DevTools → Network tab
2. Filter by "profiles"
3. Look for requests to Supabase

**Check:**
- [ ] Is there a GET request to `/profiles?user_id=eq.xxx`?
- [ ] What status code? (200 = success, 406 = not acceptable, 401 = unauthorized)
- [ ] What response body?
- [ ] Any failed requests?

### STEP 7: Check RLS Policies

Run this SQL in Supabase SQL Editor:

```sql
-- Check if your user can read their own profile
SELECT * FROM profiles WHERE user_id = auth.uid();
```

**Questions:**
1. Does this return your profile?
2. If NO, then RLS policy is blocking you

**Fix RLS if needed:**
```sql
-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Allow users to read their own profile
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile"
ON profiles FOR SELECT
USING (auth.uid() = user_id);

-- Allow users to insert their own profile
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
CREATE POLICY "Users can insert own profile"
ON profiles FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Allow users to update their own profile
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
USING (auth.uid() = user_id);
```

### STEP 8: Manual Profile Fetch Test

In browser console, run this:

```javascript
// Get current user
const user = await (await fetch('https://YOUR_SUPABASE_URL/auth/v1/user', {
  headers: {
    'apikey': 'YOUR_ANON_KEY',
    'Authorization': `Bearer ${localStorage.getItem('supabase.auth.token')}`
  }
})).json();

console.log('User:', user);

// Try to fetch profile
const profile = await (await fetch(`https://YOUR_SUPABASE_URL/rest/v1/profiles?user_id=eq.${user.id}`, {
  headers: {
    'apikey': 'YOUR_ANON_KEY',
    'Authorization': `Bearer ${localStorage.getItem('supabase.auth.token')}`
  }
})).json();

console.log('Profile:', profile);
```

**Replace:**
- `YOUR_SUPABASE_URL` with your Supabase project URL
- `YOUR_ANON_KEY` with your anon key from .env

**Questions:**
1. Does it return your profile?
2. Or does it return an empty array `[]`?
3. Or an error?

### COMMON ISSUES AND SOLUTIONS

#### Issue 1: Profile Created But Can't Be Read
**Symptoms:** Profile exists in database, but GET request returns empty
**Cause:** RLS policy blocking SELECT
**Solution:** Apply RLS policies from Step 7

#### Issue 2: Profile Creation Fails Silently
**Symptoms:** "Profile complete" shows, but no row in database
**Cause:** INSERT blocked by RLS or constraint violation
**Solution:** Check Supabase logs, check console errors, verify RLS INSERT policy

#### Issue 3: Auth User ID Mismatch
**Symptoms:** Profile has different user_id than auth.uid()
**Cause:** Multiple accounts or stale data
**Solution:** Delete test profiles, use one account

#### Issue 4: Race Condition Still Occurring
**Symptoms:** Sometimes works, sometimes doesn't
**Cause:** Timing issue with navigation
**Solution:** Increase delays in index.tsx (already at 500ms)

#### Issue 5: Browser Cache
**Symptoms:** Old data showing
**Cause:** Cached responses
**Solution:** Hard refresh (Ctrl+Shift+R) or clear cache

### WHAT TO REPORT

After running through these steps, report:

1. **Profile in database?** YES/NO
   - If YES, what is `is_complete` value?

2. **Console logs during creation:** (paste here)

3. **Console logs during reload:** (paste here)

4. **When does "No Profile Found" appear?**
   - Immediately after reload?
   - Only in Profile tab?

5. **Network requests:** 
   - Status codes?
   - Response bodies?

6. **RLS test result:** Does `SELECT * FROM profiles WHERE user_id = auth.uid()` work?

7. **Any error messages?** (paste here)

### EXPECTED VS ACTUAL

**Expected Flow:**
1. Create profile → Success
2. Navigate to Discover → Success
3. Reload browser → index.tsx checks profile → Finds it → Routes to Discover
4. Click Profile tab → Loads profile data → Shows profile

**Your Actual Flow:** (describe what's different)
1. 
2. 
3. 
4. 

---

## Quick Diagnostic Commands

Run these in Supabase SQL Editor:

```sql
-- 1. Check if profiles table has your profile
SELECT user_id, display_name, is_complete, created_at 
FROM profiles 
ORDER BY created_at DESC 
LIMIT 5;

-- 2. Check RLS policies on profiles table
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE tablename = 'profiles';

-- 3. Check if auth user can see their profile
SELECT * FROM profiles WHERE user_id = auth.uid();

-- 4. Count total profiles
SELECT COUNT(*) FROM profiles;
```

Paste results here:
```
1. Recent profiles:


2. RLS policies:


3. My profile (as auth user):


4. Total profiles:

```
