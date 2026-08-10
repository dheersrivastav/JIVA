import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useOnboardingStore } from '@/store/onboarding.store';
import { useAuthStore } from '@/store/auth.store';
import { profileService } from '@/services/profile.service';
import { storageService } from '@/services/storage.service';
import { CircularProgress } from '@/components/onboarding/CircularProgress';
import { colors } from '@/constants/colors';

export default function CompleteProfile() {
  const router = useRouter();
  const { data, reset } = useOnboardingStore();
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Preparing your profile...');

  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.8);
  const summaryOpacity = useSharedValue(0);

  useEffect(() => {
    useOnboardingStore.setState({ currentStep: 7 });
    
    // Log authentication state for debugging
    const currentUser = useAuthStore.getState().user;
    console.log('Complete screen loaded - User:', currentUser ? `${currentUser.id}` : 'NOT FOUND');
  }, []);

  useEffect(() => {
    useOnboardingStore.setState({ currentStep: 7 });
    
    // Log authentication state for debugging
    const currentUser = useAuthStore.getState().user;
    console.log('Complete screen loaded - User:', currentUser ? `${currentUser.id}` : 'NOT FOUND');
  }, []);

  useEffect(() => {
    if (progress > 30) {
      summaryOpacity.value = withTiming(1, { duration: 500 });
    }
  }, [progress]);

  useEffect(() => {
    // Wait a moment for everything to settle
    const timer = setTimeout(() => {
      const currentUser = useAuthStore.getState().user;
      
      if (!currentUser) {
        console.error('No user found after timeout');
        Alert.alert(
          'Authentication Error',
          'Please sign in again to continue',
          [{ text: 'OK', onPress: () => router.replace('/(auth)/login') }]
        );
        return;
      }
      
      // User exists, start the animation and profile creation
      startAnimation();
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  const startAnimation = () => {
    // Fade in animation
    opacity.value = withTiming(1, { duration: 500 });
    scale.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) });

    // Start profile creation
    createProfile();
  };

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const summaryAnimatedStyle = useAnimatedStyle(() => ({
    opacity: summaryOpacity.value,
  }));

  const captureLocation = async () => {
    try {
      // Don't request permission here - it will be requested on Discover tab
      const { status } = await Location.getForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        console.log('Location permission not granted, skipping');
        return null;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        city: null, // Will be null, geocoding removed in SDK 49
        country: null,
      };
    } catch (error) {
      console.error('Error getting location:', error);
      return null;
    }
  };

  const uploadPhotos = async (userId: string) => {
    if (!data.photos || data.photos.length === 0) {
      return [];
    }

    const uploadedPhotos: string[] = [];
    const totalPhotos = data.photos.length;
    
    for (let i = 0; i < totalPhotos; i++) {
      try {
        const photoUri = data.photos[i];
        console.log(`Uploading photo ${i + 1}/${totalPhotos}...`);
        
        setStatusText(`Uploading photos... (${i + 1}/${totalPhotos})`);
        setProgress(40 + (i / totalPhotos) * 30); // 40% to 70%
        
        const photoUrl = await storageService.uploadProfilePhoto(
          userId,
          photoUri,
          i
        );
        
        if (photoUrl) {
          uploadedPhotos.push(photoUrl);
        }
      } catch (error) {
        console.error(`Error uploading photo ${i + 1}:`, error);
      }
    }

    return uploadedPhotos;
  };

  const createProfile = async () => {
    const currentUser = useAuthStore.getState().user;
    
    if (!currentUser) {
      console.error('No user found in createProfile');
      setStatusText('Authentication error...');
      await new Promise(resolve => setTimeout(resolve, 2000));
      router.replace('/(auth)/login');
      return;
    }

    try {
      // Step 1: Check if profile already exists
      setProgress(5);
      setStatusText('Checking existing profile...');
      const existingProfile = await profileService.getProfile(currentUser.id);
      
      if (existingProfile) {
        console.log('Profile already exists, redirecting...');
        setProgress(100);
        setStatusText('Profile already complete! 🎉');
        await new Promise(resolve => setTimeout(resolve, 500));
        router.replace('/(tabs)/discover');
        return;
      }

      // Step 2: Initialize (5-20%)
      setProgress(10);
      setStatusText('Setting things up...');
      await new Promise(resolve => setTimeout(resolve, 500));

      // Step 3: Capture location (20-40%)
      setProgress(20);
      setStatusText('Getting your location...');
      const location = await captureLocation();
      setProgress(40);
      await new Promise(resolve => setTimeout(resolve, 300));

      // Step 4: Create profile FIRST (40-70%)
      setProgress(50);
      setStatusText('Creating your profile...');
      
      // Build profile data
      const profileData: any = {
        user_id: currentUser.id,
        display_name: data.displayName || currentUser.email?.split('@')[0] || 'User',
        date_of_birth: data.dateOfBirth,
        gender_identity: data.genderIdentity,
        pronouns: data.pronouns || null,
        bio: data.bio || null,
        interests: data.interests || [],
        age_min: data.ageMin || 18,
        age_max: data.ageMax || 100,
        distance_max_miles: data.distanceMaxMiles || 25,
        gender_preferences: data.genderPreferences || [],
        looking_for: data.lookingFor || [],
        is_complete: true,
        onboarding_step: 7,
      };

      // Add location as PostGIS point if available
      if (location) {
        profileData.location = `POINT(${location.longitude} ${location.latitude})`;
        profileData.city = location.city || null;
        profileData.country = location.country || null;
      }

      console.log('[Complete] Creating profile with data:', {
        user_id: profileData.user_id,
        display_name: profileData.display_name,
        has_location: !!location,
        interests_count: profileData.interests.length,
        photos_pending: data.photos?.length || 0,
      });

      const createdProfile = await profileService.createProfile(profileData);
      
      if (!createdProfile) {
        throw new Error('Profile creation returned no data');
      }

      console.log('[Complete] ✅ Profile created successfully:', {
        user_id: createdProfile.user_id,
        display_name: createdProfile.display_name,
        is_complete: createdProfile.is_complete,
      });
      
      setProgress(70);
      await new Promise(resolve => setTimeout(resolve, 500));

      // Step 5: Upload photos AFTER profile exists (70-90%)
      if (data.photos && data.photos.length > 0) {
        await uploadPhotos(currentUser.id);
      } else {
        setProgress(90);
      }

      // Step 6: Finalize (90-100%)
      setProgress(95);
      setStatusText('Almost there...');
      await new Promise(resolve => setTimeout(resolve, 400));

      setProgress(100);
      setStatusText('Profile complete! 🎉');
      
      console.log('[Complete] ✅ Profile creation complete, preparing navigation...');
      
      // Clear onboarding data
      reset();

      // Wait longer to ensure database writes are fully committed
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Verify profile exists before navigating
      const verifyProfile = await profileService.getProfile(currentUser.id);
      if (!verifyProfile) {
        console.error('[Complete] ❌ Profile verification failed after creation!');
        throw new Error('Profile was created but cannot be retrieved. Please refresh and try again.');
      }
      
      console.log('[Complete] ✅ Profile verified, navigating to discover...');
      
      // Navigate to discover
      router.replace('/(tabs)/discover');

    } catch (error: any) {
      console.error('Error creating profile:', error);
      console.error('Error details:', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });
      
      setStatusText('Something went wrong...');
      setProgress(0);
      
      // Show error alert
      Alert.alert(
        'Profile Creation Failed',
        error.message || 'There was an error creating your profile. Please try again or contact support.',
        [
          {
            text: 'Try Again',
            onPress: () => {
              setProgress(0);
              setStatusText('Preparing your profile...');
              setTimeout(() => createProfile(), 500);
            }
          },
          {
            text: 'Go to Profile',
            onPress: () => router.replace('/(tabs)/profile'),
          },
        ]
      );
    }
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.content, animatedStyle]}>
        {/* Circular Progress */}
        <View style={styles.progressContainer}>
          <CircularProgress
            size={240}
            strokeWidth={16}
            progress={progress}
            duration={800}
          />
          
          {/* Center Content */}
          <View style={styles.centerContent}>
            <Text style={styles.percentageText}>{Math.round(progress)}%</Text>
            <Text style={styles.statusText}>{statusText}</Text>
          </View>
        </View>

        {/* Welcome Message */}
        <View style={styles.messageContainer}>
          <Text style={styles.title}>
            {progress < 100 ? 'Creating Your Profile' : 'Welcome to ZIVA! 🎉'}
          </Text>
          <Text style={styles.subtitle}>
            {progress < 100 
              ? 'This will only take a moment...' 
              : 'Get ready to meet amazing people!'}
          </Text>
        </View>

        {/* Profile Summary (fades in as progress increases) */}
        {progress > 30 && (
          <Animated.View style={[styles.summaryContainer, summaryAnimatedStyle]}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>✨ Name:</Text>
              <Text style={styles.summaryValue}>{data.displayName}</Text>
            </View>
            {data.genderIdentity && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>👤 Gender:</Text>
                <Text style={styles.summaryValue}>{data.genderIdentity}</Text>
              </View>
            )}
            {data.interests && data.interests.length > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>💫 Interests:</Text>
                <Text style={styles.summaryValue}>{data.interests.length} selected</Text>
              </View>
            )}
            {data.photos && data.photos.length > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>📸 Photos:</Text>
                <Text style={styles.summaryValue}>{data.photos.length} uploaded</Text>
              </View>
            )}
          </Animated.View>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  progressContainer: {
    position: 'relative',
    marginBottom: 48,
  },
  centerContent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  percentageText: {
    fontSize: 56,
    fontWeight: 'bold',
    color: colors.primary[500],
    marginBottom: 8,
  },
  statusText: {
    fontSize: 14,
    color: colors.text.secondary,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  messageContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  summaryContainer: {
    backgroundColor: colors.background.secondary,
    paddingVertical: 20,
    paddingHorizontal: 24,
    borderRadius: 16,
    width: '100%',
    maxWidth: 400,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 15,
    color: colors.text.secondary,
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: 15,
    color: colors.text.primary,
    fontWeight: '600',
  },
});
