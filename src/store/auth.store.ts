import { create } from 'zustand';
import { Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

interface AuthState {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  isInitialized: boolean;
  setSession: (session: Session | null) => void;
  setUser: (user: User | null) => void;
  signOut: () => Promise<void>;
  initialize: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  user: null,
  isLoading: true,
  isInitialized: false,

  setSession: (session) => set({ 
    session, 
    user: session?.user || null,
    isLoading: false 
  }),
  
  setUser: (user) => set({ user }),

  signOut: async () => {
    try {
      await supabase.auth.signOut();
      set({ session: null, user: null });
    } catch (error) {
      console.error('Sign out error:', error);
      // Clear local state even if server request fails
      set({ session: null, user: null });
    }
  },

  refreshSession: async () => {
    try {
      const { data: { session }, error } = await supabase.auth.refreshSession();
      
      if (error) {
        console.error('Session refresh error:', error);
        set({ session: null, user: null });
        return;
      }

      set({ session, user: session?.user || null });
    } catch (error) {
      console.error('Session refresh error:', error);
    }
  },

  initialize: async () => {
    if (!isSupabaseConfigured()) {
      console.warn('Supabase is not configured. Auth features will not work.');
      set({ isLoading: false, isInitialized: true });
      return;
    }

    try {
      // Get initial session
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error('Error getting session:', error);
      }

      set({ 
        session, 
        user: session?.user || null, 
        isLoading: false,
        isInitialized: true 
      });

      // Listen for auth state changes
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          console.log('Auth state changed:', event);
          
          // Handle different auth events
          switch (event) {
            case 'SIGNED_IN':
              set({ session, user: session?.user || null });
              break;
            case 'SIGNED_OUT':
              set({ session: null, user: null });
              break;
            case 'TOKEN_REFRESHED':
              set({ session, user: session?.user || null });
              break;
            case 'USER_UPDATED':
              set({ user: session?.user || null });
              break;
            default:
              set({ session, user: session?.user || null });
          }
        }
      );

      // Store subscription for cleanup
      return () => {
        subscription.unsubscribe();
      };
    } catch (error) {
      console.error('Auth initialization error:', error);
      set({ isLoading: false, isInitialized: true });
    }
  },
}));
