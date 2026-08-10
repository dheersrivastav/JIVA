# Testing Guide: Profile Reload Fix

## What Was Fixed
The issue where reloading the browser after profile creation showed "No Profile Found" has been resolved.

## How to Test

### Test 1: Fresh Profile Creation
1. **Clear existing data** (if any):
   - Open browser DevTools (F12)
   - Go to Application tab → Storage → Clear site data
   - Or use Incognito/Private mode

2. **Create a new account**:
   - Sign up with a new email
   - Complete all onboarding steps
   - Upload at least 1 photo
   - Complete the profile

3. **Watch the console logs**:
   - You should see: `[Complete] ✅ Profile created successfully`
   - Then: `[Complete] ✅ Profile verified, navigating to discover...`
   - Should redirect to Discover tab

4. **Check Profile tab**:
   - Navigate to Profile tab
   - Should show your profile data (not "No Profile Found")
   - Should show your photo and information

### Test 2: Browser Reload (Critical Test)
1. **After creating profile** (from Test 1):
   - Press F5 or Ctrl+R to reload
   - **OR** close tab and open app again

2. **Expected behavior**:
   - Loading screen shows briefly
   - Console shows: `=== INDEX.TSX: Starting auth check ===`
   - Console shows: `Profile complete, redirecting to discover`
   - Redirects to Discover tab (NOT onboarding)

3. **Navigate to Profile tab**:
   - Click Profile tab
   - Should show your profile (NOT "No Profile Found")
   - Photo should be visible
   - All data should be correct

### Test 3: Multiple Quick Reloads
1. **Reload 3-5 times quickly** (F5, F5, F5...)
2. **Each time should**:
   - Show loading briefly
   - Land on Discover tab
   - Profile tab works correctly

### Test 4: Slow Network Simulation
1. **Open DevTools** → Network tab
2. **Throttle network**: Select "Slow 3G" or "Fast 3G"
3. **Reload the browser**
4. **Should still work** (just slower):
   - May take longer to load
   - Should see retry logic if network fails
   - Should still show profile correctly

### Test 5: Profile Edit and Reload
1. **Edit your profile**: Profile tab → Edit button
2. **Make changes** (change bio, add interest, etc.)
3. **Save changes**
4. **Reload browser immediately**
5. **Check if changes persisted**:
   - Navigate to Profile tab
   - Changes should be visible

## What to Look For in Console

### ✅ Good Signs (Success)
```
[Complete] Creating profile with data: {...}
[Complete] ✅ Profile created successfully
[Complete] ✅ Profile verified, navigating to discover...
=== INDEX.TSX: Starting auth check ===
[ProfileService] Fetching profile for user: xxx (attempt 1)
[ProfileService] Profile found: {...}
Profile complete, redirecting to discover
[ProfileTab] Loading profile for user: xxx
[ProfileTab] Profile loaded successfully
```

### ❌ Bad Signs (Errors to Report)
```
[Complete] ❌ Profile verification failed after creation!
ERROR: Profile query error: ...
No profile found for user: xxx
Error checking profile in tabs: ...
```

### ⚠️ Warning Signs (Network issues, may self-resolve)
```
[ProfileService] Retrying due to network error...
Navigation timeout, forcing redirect to welcome
```

## Common Issues and Solutions

### Issue: Still shows "No Profile Found" after reload
**Check:**
1. Open Supabase dashboard
2. Go to Table Editor → profiles
3. Verify your profile row exists
4. Check `is_complete` column = true
5. Check `user_id` matches your auth user

**If profile exists in DB:**
- Check RLS policies (see STORAGE_POLICIES.sql)
- Clear browser cache and try again
- Check console for specific errors

### Issue: Photos not showing
**Check:**
1. Supabase Storage → profile-photos bucket
2. Verify bucket is PUBLIC
3. Check RLS policies are applied
4. Check profile_photos table has rows

### Issue: Stuck on loading screen
**Check:**
1. Console for errors
2. Network tab for failed requests
3. Wait for 5-second timeout (will redirect to welcome)
4. Check Supabase credentials in .env

### Issue: Redirects to onboarding instead of discover
**Check:**
1. Database: `is_complete` field = true
2. Console logs: what does profile check return?
3. All required fields filled (name, DOB, gender)

## Files That Were Changed
If you need to review the changes:
- ✅ `/app/index.tsx` - Main routing with better checks
- ✅ `/app/(tabs)/_layout.tsx` - Removed redundant checks  
- ✅ `/src/services/profile.service.ts` - Added retry logic
- ✅ `/app/(onboarding)/complete.tsx` - Added verification step
- ✅ `/app/(tabs)/profile.tsx` - Better logging

## Success Criteria
✅ Profile creation completes without errors
✅ Browser reload shows profile (not "No Profile Found")
✅ Multiple reloads work consistently
✅ Slow network doesn't break it
✅ Changes persist after reload
✅ No navigation loops or stuck loading screens

## If All Tests Pass
Congratulations! The reload issue is fixed. You can now:
- Create profiles reliably
- Reload without losing state
- Trust that data persists correctly

## If Tests Fail
1. **Capture console logs** (right-click in console → Save as...)
2. **Note which test failed** and at what step
3. **Check Supabase dashboard** for data
4. **Review RELOAD_FIX_SUMMARY.md** for technical details
5. **Check database schema** matches expected structure

## Next Steps After Testing
Once all tests pass:
- Delete test accounts if needed
- Update documentation
- Test on different browsers (Chrome, Firefox, Safari)
- Test on mobile devices
- Consider adding automated tests
