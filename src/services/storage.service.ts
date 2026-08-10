import { supabase } from '@/lib/supabase';
import * as ImageManipulator from 'expo-image-manipulator';

export const storageService = {
  async uploadProfilePhoto(userId: string, uri: string, position: number) {
    try {
      console.log('Starting photo upload:', { userId, position });
      
      // Compress image
      const manipResult = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 1080 } }],
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
      );

      console.log('Image compressed:', manipResult.uri);

      // Convert to blob
      const response = await fetch(manipResult.uri);
      const blob = await response.blob();
      
      console.log('Blob created, size:', blob.size);

      // Upload to Supabase Storage
      const fileName = `${userId}/${Date.now()}_${position}.jpg`;
      console.log('Uploading to storage:', fileName);
      
      const { data, error } = await supabase.storage
        .from('profile-photos')
        .upload(fileName, blob, {
          contentType: 'image/jpeg',
          upsert: false,
        });

      if (error) {
        console.error('Storage upload error:', {
          message: error.message,
          statusCode: error.statusCode,
          error: error.error,
        });
        throw new Error(error.message || 'Failed to upload to storage');
      }

      console.log('Upload successful:', data);

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('profile-photos')
        .getPublicUrl(fileName);

      console.log('Public URL:', publicUrl);

      // Save to database
      const { error: dbError } = await supabase.from('profile_photos').insert({
        user_id: userId,
        storage_path: publicUrl,
        position,
        is_primary: position === 0,
      });

      if (dbError) {
        console.error('Database insert error:', dbError);
        throw new Error(dbError.message || 'Failed to save photo to database');
      }

      console.log('Photo saved to database');
      return publicUrl;
    } catch (error: any) {
      console.error('Upload photo error:', error);
      throw error;
    }
  },

  async deleteProfilePhoto(photoId: string, storagePath: string) {
    try {
      // Extract path from URL
      const path = storagePath.split('/').slice(-2).join('/');
      
      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from('profile-photos')
        .remove([path]);

      if (storageError) {
        console.error('Storage delete error:', storageError);
      }

      // Delete from database
      const { error: dbError } = await supabase
        .from('profile_photos')
        .delete()
        .eq('id', photoId);

      if (dbError) throw dbError;

      return true;
    } catch (error) {
      console.error('Delete photo error:', error);
      return false;
    }
  },

  async updatePhotoPosition(photoId: string, newPosition: number) {
    try {
      const { error } = await supabase
        .from('profile_photos')
        .update({ position: newPosition })
        .eq('id', photoId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Update photo position error:', error);
      return false;
    }
  },

  async setPrimaryPhoto(photoId: string, userId: string) {
    try {
      // Remove primary flag from all photos
      await supabase
        .from('profile_photos')
        .update({ is_primary: false })
        .eq('user_id', userId);

      // Set new primary photo
      const { error } = await supabase
        .from('profile_photos')
        .update({ is_primary: true })
        .eq('id', photoId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Set primary photo error:', error);
      return false;
    }
  },

  async getProfilePhotos(userId: string) {
    try {
      const { data, error } = await supabase
        .from('profile_photos')
        .select('*')
        .eq('user_id', userId)
        .order('position', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Get profile photos error:', error);
      return [];
    }
  },
};
