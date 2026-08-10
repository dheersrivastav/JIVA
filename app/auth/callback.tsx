import { useEffect } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/auth.store';

export default function AuthCallback() {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);

  useEffect(() => {
    handleCallback();
  }, []);

  const handleCallback = async () => {
    try {
      // Get the current session after OAuth redirect
      const { data: { session }, error } = await supabase.auth.getSession();

      if (error) {
        console.error('OAuth callback error:', error);
        router.replace('/(auth)/login');
        return;
      }

      if (session) {
        // Set session in auth store
        setSession(session);
        
        // Successfully authenticated
        console.log('OAuth successful, user:', session.user.email);
        console.log('User ID:', session.user.id);
        
        // Check if profile exists
        const { data: profile } = await supabase
          .from('profiles')
          .select('is_complete')
          .eq('user_id', session.user.id)
          .single();

        if (profile?.is_complete) {
          router.replace('/(tabs)/discover');
        } else {
          router.replace('/(onboarding)/basic-info');
        }
      } else {
        // No session, redirect to login
        router.replace('/(auth)/login');
      }
    } catch (error) {
      console.error('Callback handling error:', error);
      router.replace('/(auth)/login');
    }
  };

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#E94B98" />
      <Text style={styles.text}>Completing sign in...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  text: {
    marginTop: 16,
    fontSize: 16,
    color: '#737373',
  },
});
