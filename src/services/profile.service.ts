import { supabase } from '@/lib/supabase';
import type { Profile, ProfileInsert, ProfileUpdate } from '@/types/database.types';

export const profileService = {
  async getProfile(userId: string, retryCount = 0): Promise<Profile | null> {
    try {
      console.log(`[ProfileService] Fetching profile for user: ${userId} (attempt ${retryCount + 1})`);
      
      // First get the profile - add timestamp to bust any caching
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle(); // Use maybeSingle() instead of single() to handle 0 rows

      if (profileError) {
        console.error('[ProfileService] Profile query error:', profileError);
        
        // Retry once if it's a network/transient error
        if (retryCount === 0 && (profileError.message?.includes('FetchError') || profileError.message?.includes('fetch'))) {
          console.log('[ProfileService] Retrying due to network error...');
          await new Promise(resolve => setTimeout(resolve, 1000));
          return this.getProfile(userId, retryCount + 1);
        }
        
        throw profileError;
      }
      
      if (!profileData) {
        console.log(`[ProfileService] No profile found for user: ${userId}`);
        console.log('[ProfileService] This could mean:');
        console.log('  1. Profile was not created');
        console.log('  2. RLS policy is blocking access');
        console.log('  3. user_id mismatch');
        return null;
      }

      console.log('[ProfileService] Profile found:', {
        user_id: profileData.user_id,
        display_name: profileData.display_name,
        is_complete: profileData.is_complete,
      });

      // Then get profile photos separately
      const { data: photos, error: photosError } = await supabase
        .from('profile_photos')
        .select('id, storage_path, position, is_primary')
        .eq('user_id', userId)
        .order('position', { ascending: true });

      // Don't throw error if photos don't exist, just use empty array
      const photoArray = photos && !photosError 
        ? photos.map(photo => photo.storage_path)
        : [];

      console.log(`[ProfileService] Profile loaded with ${photoArray.length} photos`);

      return {
        ...profileData,
        photos: photoArray,
      } as Profile;
    } catch (error) {
      console.error('[ProfileService] Get profile error:', error);
      return null;
    }
  },

  async updateProfile(userId: string, updates: Partial<ProfileUpdate>) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  },

  async createProfile(profileData: ProfileInsert) {
    try {
      console.log('Creating profile for user:', profileData.user_id);
      
      const { data, error } = await supabase
        .from('profiles')
        .insert(profileData)
        .select()
        .single();

      if (error) {
        console.error('Supabase error creating profile:', {
          message: error.message,
          code: error.code,
          details: error.details,
          hint: error.hint,
        });
        throw error;
      }
      
      if (!data) {
        throw new Error('No data returned from profile creation');
      }
      
      console.log('Profile created successfully');
      return data;
    } catch (error: any) {
      console.error('Create profile error:', error);
      throw error;
    }
  },

  async updateBio(userId: string, bio: string) {
    try {
      return await this.updateProfile(userId, { bio });
    } catch (error) {
      console.error('Update bio error:', error);
      throw error;
    }
  },

  async updateInterests(userId: string, interests: string[]) {
    try {
      return await this.updateProfile(userId, { interests });
    } catch (error) {
      console.error('Update interests error:', error);
      throw error;
    }
  },

  async updatePreferences(userId: string, preferences: Partial<ProfileUpdate>) {
    try {
      return await this.updateProfile(userId, preferences);
    } catch (error) {
      console.error('Update preferences error:', error);
      throw error;
    }
  },

  async toggleActive(userId: string, isActive: boolean) {
    try {
      return await this.updateProfile(userId, { is_active: isActive });
    } catch (error) {
      console.error('Toggle active error:', error);
      throw error;
    }
  },

  async deleteProfile(userId: string) {
    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('user_id', userId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Delete profile error:', error);
      return false;
    }
  },
};
