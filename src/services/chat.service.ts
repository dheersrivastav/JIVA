import { supabase } from '@/lib/supabase';

export const chatService = {
  async getMessages(conversationId: string) {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Get messages error:', error);
      return [];
    }
  },

  async sendMessage(conversationId: string, senderId: string, content: string) {
    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversationId,
          sender_id: senderId,
          content,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Send message error:', error);
      throw error;
    }
  },

  subscribeToMessages(conversationId: string, callback: (message: any) => void) {
    const channel = supabase
      .channel(`conversation:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          callback(payload.new);
        }
      )
      .subscribe();

    return channel;
  },

  async markAsRead(messageId: string) {
    try {
      await supabase
        .from('messages')
        .update({ read_at: new Date().toISOString() })
        .eq('id', messageId);
    } catch (error) {
      console.error('Mark as read error:', error);
    }
  },

  async markConversationAsRead(conversationId: string, userId: string) {
    try {
      // Mark all messages in conversation as read (except sender's own messages)
      await supabase
        .from('messages')
        .update({ read_at: new Date().toISOString() })
        .eq('conversation_id', conversationId)
        .neq('sender_id', userId)
        .is('read_at', null);
    } catch (error) {
      console.error('Mark conversation as read error:', error);
    }
  },

  async getConversation(matchId: string) {
    try {
      // Get or create conversation for this match
      const { data: existingConv } = await supabase
        .from('conversations')
        .select('id')
        .eq('match_id', matchId)
        .single();

      if (existingConv) {
        return existingConv.id;
      }

      // Create conversation if it doesn't exist
      const { data: newConv, error } = await supabase
        .from('conversations')
        .insert({ match_id: matchId })
        .select('id')
        .single();

      if (error) throw error;
      return newConv.id;
    } catch (error) {
      console.error('Get conversation error:', error);
      return null;
    }
  },

  async deleteMessage(messageId: string) {
    try {
      const { error } = await supabase
        .from('messages')
        .delete()
        .eq('id', messageId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Delete message error:', error);
      return false;
    }
  },
};
