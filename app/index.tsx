import { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/auth.store';
import { profileService } from '@/services/profile.service';

export default function Index() {
  const router = useRouter();
  const { user, isInitialized } = useAuthStore();
  const [hasNavigated, setHasNavigated] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    // Add timeout to prevent infinite loading (increased to 5 seconds)
    const timeout = setTimeout(() => {
      if (!hasNavigated && !isChecking) {
        console.log('Navigation timeout, forcing redirect to welcome');
        router.replace('/(auth)/welcome');
        setHasNavigated(true);
      }
    }, 5000);

    return () => clearTimeout(timeout);
  }, [hasNavigated, isChecking]);

  useEffect(() => {
    if (isInitialized && !hasNavigated && !isChecking) {
      checkAuthAndRoute();
    }
  }, [isInitialized, hasNavigated, isChecking]);

  const checkAuthAndRoute = async () => {
    if (isChecking) {
      console.log('[Index] Already checking, skipping...');
      return; // Prevent multiple simultaneous checks
    }
    
    setIsChecking(true);
    
    try {
      console.log('=== INDEX.TSX: Starting auth check ===');
      console.log('User ID:', user?.id || 'NO USER');
      console.log('Is Initialized:', isInitialized);

      // Not logged in -> go to welcome
      if (!user) {
        console.log('[Index] No user found, redirecting to welcome');
        router.replace('/(auth)/welcome');
        setHasNavigated(true);
        return;
      }

      // User is logged in -> check if profile exists
      console.log('[Index] User logged in, fetching profile...');
      
      // Add small delay to ensure database write has completed
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const profile = await profileService.getProfile(user.id);
      
      console.log('[Index] Profile fetched:', {
        exists: !!profile,
        is_complete: profile?.is_complete,
        display_name: profile?.display_name,
      });

      if (!profile) {
        // No profile -> go to onboarding
        console.log('[Index] No profile found, redirecting to onboarding');
        router.replace('/(onboarding)/basic-info');
        setHasNavigated(true);
      } else if (!profile.is_complete) {
        // Profile incomplete -> go to onboarding
        console.log('[Index] Profile incomplete, redirecting to onboarding');
        router.replace('/(onboarding)/basic-info');
        setHasNavigated(true);
      } else {
        // Profile complete -> go to discover
        console.log('[Index] Profile complete, redirecting to discover');
        router.replace('/(tabs)/discover');
        setHasNavigated(true);
      }
    } catch (error) {
      console.error('=== INDEX.TSX: Error in checkAuthAndRoute ===', error);
      // On error, go to welcome screen
      router.replace('/(auth)/welcome');
      setHasNavigated(true);
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="white" />
      <Text style={styles.text}>ZIVA</Text>
      <Text style={styles.subtext}>Loading...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E94B98',
  },
  text: {
    color: '#ffffff',
    fontSize: 32,
    marginTop: 16,
    fontWeight: 'bold',
  },
  subtext: {
    color: '#ffffff',
    fontSize: 14,
    marginTop: 8,
    opacity: 0.8,
  },
});
