import { supabase } from '@/lib/supabase';

export interface CommunityPost {
  id: string;
  user_id: string;
  content: string;
  media_urls: string[];
  created_at: string;
  author?: {
    display_name: string;
    photo_url: string | null;
  };
  reactions?: PostReaction[];
  comments?: PostComment[];
  _count?: {
    reactions: number;
    comments: number;
  };
}

export interface PostReaction {
  id: string;
  post_id: string;
  user_id: string;
  type: 'like' | 'love' | 'celebrate';
  created_at: string;
}

export interface PostComment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  author?: {
    display_name: string;
    photo_url: string | null;
  };
}

export interface Group {
  id: string;
  name: string;
  description: string;
  cover_image: string | null;
  category: string;
  privacy: 'public' | 'private';
  created_by: string;
  created_at: string;
  member_count?: number;
  is_member?: boolean;
}

export interface GroupMember {
  id: string;
  group_id: string;
  user_id: string;
  role: 'admin' | 'moderator' | 'member';
  joined_at: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  location: string;
  event_date: string;
  cover_image: string | null;
  category: string;
  max_attendees: number | null;
  created_by: string;
  created_at: string;
  attendee_count?: number;
  is_attending?: boolean;
}

export const communityService = {
  // ===== POSTS =====
  
  async getPosts(userId: string, limit = 20, offset = 0): Promise<CommunityPost[]> {
    try {
      const { data, error } = await supabase
        .from('community_posts')
        .select(`
          *,
          author:profiles!community_posts_user_id_fkey(display_name, photo_url)
        `)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) throw error;

      // Get reactions and comments count for each post
      const postsWithCounts = await Promise.all(
        (data || []).map(async (post) => {
          const [reactions, comments] = await Promise.all([
            this.getPostReactions(post.id),
            this.getPostComments(post.id),
          ]);

          return {
            ...post,
            reactions,
            _count: {
              reactions: reactions.length,
              comments: comments.length,
            },
          };
        })
      );

      return postsWithCounts;
    } catch (error) {
      console.error('Get posts error:', error);
      return [];
    }
  },

  async createPost(userId: string, content: string, mediaUrls: string[] = []): Promise<CommunityPost | null> {
    try {
      const { data, error } = await supabase
        .from('community_posts')
        .insert({
          user_id: userId,
          content,
          media_urls: mediaUrls,
        })
        .select(`
          *,
          author:profiles!community_posts_user_id_fkey(display_name, photo_url)
        `)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Create post error:', error);
      return null;
    }
  },

  async deletePost(postId: string, userId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('community_posts')
        .delete()
        .eq('id', postId)
        .eq('user_id', userId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Delete post error:', error);
      return false;
    }
  },

  // ===== POST REACTIONS =====

  async getPostReactions(postId: string): Promise<PostReaction[]> {
    try {
      const { data, error } = await supabase
        .from('post_reactions')
        .select('*')
        .eq('post_id', postId);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Get post reactions error:', error);
      return [];
    }
  },

  async addReaction(postId: string, userId: string, type: 'like' | 'love' | 'celebrate'): Promise<boolean> {
    try {
      // Remove existing reaction first
      await supabase
        .from('post_reactions')
        .delete()
        .eq('post_id', postId)
        .eq('user_id', userId);

      // Add new reaction
      const { error } = await supabase
        .from('post_reactions')
        .insert({
          post_id: postId,
          user_id: userId,
          type,
        });

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Add reaction error:', error);
      return false;
    }
  },

  async removeReaction(postId: string, userId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('post_reactions')
        .delete()
        .eq('post_id', postId)
        .eq('user_id', userId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Remove reaction error:', error);
      return false;
    }
  },

  // ===== POST COMMENTS =====

  async getPostComments(postId: string): Promise<PostComment[]> {
    try {
      const { data, error } = await supabase
        .from('post_comments')
        .select(`
          *,
          author:profiles!post_comments_user_id_fkey(display_name, photo_url)
        `)
        .eq('post_id', postId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Get post comments error:', error);
      return [];
    }
  },

  async addComment(postId: string, userId: string, content: string): Promise<PostComment | null> {
    try {
      const { data, error } = await supabase
        .from('post_comments')
        .insert({
          post_id: postId,
          user_id: userId,
          content,
        })
        .select(`
          *,
          author:profiles!post_comments_user_id_fkey(display_name, photo_url)
        `)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Add comment error:', error);
      return null;
    }
  },

  // ===== GROUPS =====

  async getGroups(userId: string): Promise<Group[]> {
    try {
      const { data, error } = await supabase
        .from('groups')
        .select('*')
        .eq('privacy', 'public')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Get member counts and check if user is member
      const groupsWithDetails = await Promise.all(
        (data || []).map(async (group) => {
          const [memberCount, isMember] = await Promise.all([
            this.getGroupMemberCount(group.id),
            this.isGroupMember(group.id, userId),
          ]);

          return {
            ...group,
            member_count: memberCount,
            is_member: isMember,
          };
        })
      );

      return groupsWithDetails;
    } catch (error) {
      console.error('Get groups error:', error);
      return [];
    }
  },

  async createGroup(
    userId: string,
    name: string,
    description: string,
    category: string,
    privacy: 'public' | 'private',
    coverImage?: string
  ): Promise<Group | null> {
    try {
      const { data: group, error } = await supabase
        .from('groups')
        .insert({
          name,
          description,
          category,
          privacy,
          cover_image: coverImage,
          created_by: userId,
        })
        .select()
        .single();

      if (error) throw error;

      // Auto-join creator as admin
      await this.joinGroup(group.id, userId, 'admin');

      return group;
    } catch (error) {
      console.error('Create group error:', error);
      return null;
    }
  },

  async getGroupMemberCount(groupId: string): Promise<number> {
    try {
      const { count, error } = await supabase
        .from('group_members')
        .select('*', { count: 'exact', head: true })
        .eq('group_id', groupId);

      if (error) throw error;
      return count || 0;
    } catch (error) {
      console.error('Get group member count error:', error);
      return 0;
    }
  },

  async isGroupMember(groupId: string, userId: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('group_members')
        .select('id')
        .eq('group_id', groupId)
        .eq('user_id', userId)
        .single();

      if (error) return false;
      return !!data;
    } catch (error) {
      return false;
    }
  },

  async joinGroup(groupId: string, userId: string, role: 'admin' | 'moderator' | 'member' = 'member'): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('group_members')
        .insert({
          group_id: groupId,
          user_id: userId,
          role,
        });

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Join group error:', error);
      return false;
    }
  },

  async leaveGroup(groupId: string, userId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('group_members')
        .delete()
        .eq('group_id', groupId)
        .eq('user_id', userId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Leave group error:', error);
      return false;
    }
  },

  // ===== EVENTS =====

  async getEvents(): Promise<Event[]> {
    try {
      const now = new Date().toISOString();
      
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .gte('event_date', now)
        .order('event_date', { ascending: true });

      if (error) throw error;

      // Get attendee counts
      const eventsWithDetails = await Promise.all(
        (data || []).map(async (event) => {
          const count = await this.getEventAttendeeCount(event.id);
          return {
            ...event,
            attendee_count: count,
          };
        })
      );

      return eventsWithDetails;
    } catch (error) {
      console.error('Get events error:', error);
      return [];
    }
  },

  async createEvent(
    userId: string,
    title: string,
    description: string,
    location: string,
    eventDate: string,
    category: string,
    maxAttendees?: number,
    coverImage?: string
  ): Promise<Event | null> {
    try {
      const { data, error } = await supabase
        .from('events')
        .insert({
          title,
          description,
          location,
          event_date: eventDate,
          category,
          max_attendees: maxAttendees,
          cover_image: coverImage,
          created_by: userId,
        })
        .select()
        .single();

      if (error) throw error;

      // Auto-join creator as attendee
      await this.joinEvent(data.id, userId);

      return data;
    } catch (error) {
      console.error('Create event error:', error);
      return null;
    }
  },

  async getEventAttendeeCount(eventId: string): Promise<number> {
    try {
      const { count, error } = await supabase
        .from('event_attendees')
        .select('*', { count: 'exact', head: true })
        .eq('event_id', eventId);

      if (error) throw error;
      return count || 0;
    } catch (error) {
      console.error('Get event attendee count error:', error);
      return 0;
    }
  },

  async isEventAttendee(eventId: string, userId: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('event_attendees')
        .select('id')
        .eq('event_id', eventId)
        .eq('user_id', userId)
        .single();

      if (error) return false;
      return !!data;
    } catch (error) {
      return false;
    }
  },

  async joinEvent(eventId: string, userId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('event_attendees')
        .insert({
          event_id: eventId,
          user_id: userId,
        });

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Join event error:', error);
      return false;
    }
  },

  async leaveEvent(eventId: string, userId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('event_attendees')
        .delete()
        .eq('event_id', eventId)
        .eq('user_id', userId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Leave event error:', error);
      return false;
    }
  },

  // ===== REAL-TIME SUBSCRIPTIONS =====

  subscribeToPostComments(postId: string, callback: (comment: PostComment) => void) {
    return supabase
      .channel(`post-comments:${postId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'post_comments',
          filter: `post_id=eq.${postId}`,
        },
        async (payload) => {
          // Fetch the full comment with author info
          const { data } = await supabase
            .from('post_comments')
            .select(`
              *,
              author:profiles!post_comments_user_id_fkey(display_name, photo_url)
            `)
            .eq('id', payload.new.id)
            .single();

          if (data) {
            callback(data);
          }
        }
      )
      .subscribe();
  },
};
