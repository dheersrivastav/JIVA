# Fix Photo Upload Issue

## Problem
Photo upload is failing with "StorageApiError" because the storage buckets don't have proper policies set up.

## Solution - 3 Steps

### Step 1: Apply Storage Policies

1. Go to Supabase Dashboard → SQL Editor
2. Copy and paste the contents of `STORAGE_POLICIES.sql`
3. Click "Run"

This will create the necessary policies to allow:
- Users to upload their own photos
- Users to update their own photos
- Users to delete their own photos
- Everyone to view photos (public)

### Step 2: Verify Bucket Settings

Go to Storage → profile-photos bucket and verify:

1. **Public bucket**: Should be enabled (toggle ON)
2. **File size limit**: Set to "Unset (50 MB)"
3. **Allowed MIME types**: Set to "Any" or specifically:
   - image/jpeg
   - image/jpg
   - image/png

### Step 3: Test the Upload

1. Restart your app
2. Go to Profile page
3. Click the camera icon
4. Select a photo
5. Check the console for detailed logs

## Expected Console Output

If working correctly, you should see:
```
Starting photo upload: { userId: 'xxx', position: 0 }
Image compressed: file://xxx
Blob created, size: 123456
Uploading to storage: userId/timestamp_0.jpg
Upload successful: { path: 'userId/timestamp_0.jpg' }
Public URL: https://xxx.supabase.co/storage/v1/object/public/profile-photos/userId/timestamp_0.jpg
Photo saved to database
```

## Common Issues

### Issue 1: "new row violates row-level security policy"
**Solution**: Run the STORAGE_POLICIES.sql file

### Issue 2: "Bucket not found"
**Solution**: 
- Check bucket name is `profile-photos` (with hyphen)
- Code has been updated to use `profile-photos`

### Issue 3: "Permission denied"
**Solution**: 
- Make sure bucket is set to PUBLIC
- Check RLS policies are created

### Issue 4: "File size too large"
**Solution**:
- Image is automatically compressed to 1080px width
- If still too large, increase bucket size limit

## Code Changes Made

✅ Updated storage service to use `profile-photos` (correct bucket name)
✅ Added detailed console logging
✅ Better error messages
✅ Proper error handling

## Testing Checklist

- [ ] Bucket policies applied
- [ ] Bucket is PUBLIC
- [ ] App restarted
- [ ] Photo upload works
- [ ] Photo appears in profile
- [ ] Multiple photos can be uploaded
- [ ] Photos appear in gallery

## Need Help?

Check the browser/app console for error messages. The detailed logs will show exactly where the upload is failing.
