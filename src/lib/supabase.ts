import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { config } from '@/constants/config';
import { Platform } from 'react-native';

const supabaseUrl = config.supabase.url || 'https://placeholder.supabase.co';
const supabaseAnonKey = config.supabase.anonKey || 'placeholder-anon-key';

// Check if Supabase is properly configured
export const isSupabaseConfigured = () => {
  return supabaseUrl !== 'https://placeholder.supabase.co' && 
         supabaseAnonKey !== 'placeholder-anon-key' &&
         supabaseUrl.includes('supabase.co');
};

// Note: To enable authentication and database features, add your Supabase credentials to .env:
// EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
// EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true, // Important for OAuth callbacks
    flowType: 'pkce', // More secure for web & mobile
  },
});

// Handle OAuth callback on web
if (Platform.OS === 'web') {
  // Listen for hash changes (OAuth redirect)
  const handleAuthCallback = async () => {
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const accessToken = hashParams.get('access_token');
    
    if (accessToken) {
      console.log('OAuth callback detected, processing...');
      // Supabase will automatically handle the session
      // The callback page will redirect appropriately
    }
  };

  // Check on load
  if (window.location.hash) {
    handleAuthCallback();
  }
}
