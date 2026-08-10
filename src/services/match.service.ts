import { supabase } from '@/lib/supabase';

export const matchService = {
  async getMatches(userId: string) {
    try {
      const { data, error } = await supabase
        .from('matches')
        .select(`
          id,
          matched_at,
          user_one:profiles!matches_user_one_id_fkey (
            user_id,
            display_name,
            date_of_birth,
            bio,
            profile_photos (storage_path, is_primary)
          ),
          user_two:profiles!matches_user_two_id_fkey (
            user_id,
            display_name,
            date_of_birth,
            bio,
            profile_photos (storage_path, is_primary)
          ),
          conversation:conversations (
            id,
            messages (
              content,
              created_at,
              sender_id
            )
          )
        `)
        .or(`user_one_id.eq.${userId},user_two_id.eq.${userId}`)
        .eq('status', 'active')
        .order('matched_at', { ascending: false });

      if (error) throw error;

      // Format matches to always show the other user
      const formattedMatches = data?.map(match => {
        const isUserOne = match.user_one.user_id === userId;
        const otherUser = isUserOne ? match.user_two : match.user_one;
        
        // Get last message from conversation
        const messages = match.conversation?.[0]?.messages || [];
        const lastMessage = messages.length > 0 
          ? messages.sort((a: any, b: any) => 
              new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
            )[0]
          : null;

        // Calculate age from date of birth
        const age = otherUser.date_of_birth 
          ? new Date().getFullYear() - new Date(otherUser.date_of_birth).getFullYear()
          : null;

        // Get primary photo
        const primaryPhoto = otherUser.profile_photos?.find((p: any) => p.is_primary);
        const photoUrl = primaryPhoto?.storage_path || otherUser.profile_photos?.[0]?.storage_path;

        return {
          id: match.id,
          matchedAt: match.matched_at,
          user: {
            id: otherUser.user_id,
            name: otherUser.display_name,
            age,
            bio: otherUser.bio,
            photo: photoUrl,
          },
          lastMessage: lastMessage?.content || null,
          lastMessageTime: lastMessage?.created_at || null,
          lastMessageSenderId: lastMessage?.sender_id || null,
          conversationId: match.conversation?.[0]?.id || null,
        };
      }) || [];

      return formattedMatches;
    } catch (error) {
      console.error('Get matches error:', error);
      return [];
    }
  },

  async getMatchById(matchId: string, userId: string) {
    try {
      const { data, error } = await supabase
        .from('matches')
        .select(`
          id,
          matched_at,
          user_one:profiles!matches_user_one_id_fkey (
            user_id,
            display_name,
            date_of_birth,
            bio,
            gender_identity,
            interests,
            profile_photos (storage_path, position, is_primary)
          ),
          user_two:profiles!matches_user_two_id_fkey (
            user_id,
            display_name,
            date_of_birth,
            bio,
            gender_identity,
            interests,
            profile_photos (storage_path, position, is_primary)
          )
        `)
        .eq('id', matchId)
        .single();

      if (error) throw error;

      const isUserOne = data.user_one.user_id === userId;
      const otherUser = isUserOne ? data.user_two : data.user_one;

      // Calculate age
      const age = otherUser.date_of_birth 
        ? new Date().getFullYear() - new Date(otherUser.date_of_birth).getFullYear()
        : null;

      // Sort photos by position
      const photos = otherUser.profile_photos?.sort((a: any, b: any) => a.position - b.position);

      return {
        id: data.id,
        matchedAt: data.matched_at,
        user: {
          id: otherUser.user_id,
          name: otherUser.display_name,
          age,
          bio: otherUser.bio,
          gender: otherUser.gender_identity,
          interests: otherUser.interests,
          photos: photos?.map((p: any) => p.storage_path) || [],
        },
      };
    } catch (error) {
      console.error('Get match by ID error:', error);
      return null;
    }
  },

  async unmatch(matchId: string) {
    try {
      const { error } = await supabase
        .from('matches')
        .update({ status: 'unmatched' })
        .eq('id', matchId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Unmatch error:', error);
      return false;
    }
  },
};
