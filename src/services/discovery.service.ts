import { supabase } from '@/lib/supabase';

export const discoveryService = {
  async getDiscoverProfiles(userId: string, limit = 50) {
    try {
      // Get current user's profile and preferences
      const { data: currentUser } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (!currentUser) {
        console.log('User profile not found, returning empty profiles');
        return [];
      }

      // Calculate age range dates
      const today = new Date();
      const maxDOB = new Date(today.getFullYear() - currentUser.age_min, today.getMonth(), today.getDate());
      const minDOB = new Date(today.getFullYear() - currentUser.age_max, today.getMonth(), today.getDate());

      // Get profiles that match preferences
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select(`
          *,
          profile_photos (
            id,
            storage_path,
            position,
            is_primary
          )
        `)
        .neq('user_id', userId)
        .eq('is_active', true)
        .eq('is_complete', true)
        .gte('date_of_birth', minDOB.toISOString())
        .lte('date_of_birth', maxDOB.toISOString())
        .limit(limit);

      if (error) throw error;

      // Filter out already liked/passed profiles
      const { data: likes } = await supabase
        .from('likes')
        .select('to_user_id')
        .eq('from_user_id', userId);

      const { data: passes } = await supabase
        .from('passes')
        .select('to_user_id')
        .eq('from_user_id', userId)
        .gt('expires_at', new Date().toISOString());

      const likedIds = new Set(likes?.map(l => l.to_user_id) || []);
      const passedIds = new Set(passes?.map(p => p.to_user_id) || []);

      const filteredProfiles = profiles?.filter(
        p => !likedIds.has(p.user_id) && !passedIds.has(p.user_id)
      ) || [];

      return filteredProfiles;
    } catch (error) {
      console.error('Discovery error:', error);
      return [];
    }
  },

  async likeProfile(fromUserId: string, toUserId: string) {
    try {
      // Insert like
      const { error: likeError } = await supabase
        .from('likes')
        .insert({ from_user_id: fromUserId, to_user_id: toUserId });

      if (likeError) throw likeError;

      // Check for mutual like
      const { data: mutualLike } = await supabase
        .from('likes')
        .select()
        .eq('from_user_id', toUserId)
        .eq('to_user_id', fromUserId)
        .single();

      return {
        success: true,
        isMatch: !!mutualLike,
      };
    } catch (error) {
      console.error('Like error:', error);
      return { success: false, isMatch: false };
    }
  },

  async passProfile(fromUserId: string, toUserId: string) {
    try {
      await supabase
        .from('passes')
        .insert({ from_user_id: fromUserId, to_user_id: toUserId });
      return true;
    } catch (error) {
      console.error('Pass error:', error);
      return false;
    }
  },

  async superLikeProfile(fromUserId: string, toUserId: string) {
    try {
      // Insert like with super_like flag
      const { error: likeError } = await supabase
        .from('likes')
        .insert({ 
          from_user_id: fromUserId, 
          to_user_id: toUserId,
          is_super_like: true 
        });

      if (likeError) throw likeError;

      // Check for mutual like
      const { data: mutualLike } = await supabase
        .from('likes')
        .select()
        .eq('from_user_id', toUserId)
        .eq('to_user_id', fromUserId)
        .single();

      return {
        success: true,
        isMatch: !!mutualLike,
      };
    } catch (error) {
      console.error('Super like error:', error);
      return { success: false, isMatch: false };
    }
  },
};
