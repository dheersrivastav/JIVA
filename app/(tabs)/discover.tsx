import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useAuthStore } from '@/store/auth.store';
import { discoveryService } from '@/services/discovery.service';
import { LoadingSkeleton, EmptyState, ErrorState } from '@/components/ui';
import { MatchCelebration } from '@/components/discover/MatchCelebration';
import { SwipeableCard } from '@/components/discover/SwipeableCard';
import { DistanceFilter } from '@/components/discover/DistanceFilter';
import type { Profile } from '@/types/database.types';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function Discover() {
  const router = useRouter();
  const { user, signOut } = useAuthStore();
  
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [isLoadingLocation, setIsLoadingLocation] = useState(true);
  const [isLoadingProfiles, setIsLoadingProfiles] = useState(false);
  const [profilesError, setProfilesError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{ city: string; country: string } | null>(null);
  const [maxDistance, setMaxDistance] = useState(25); // Default 25km
  
  // Match celebration state
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [matchedProfile, setMatchedProfile] = useState<Profile | null>(null);
  const [currentUserPhoto, setCurrentUserPhoto] = useState<string | undefined>(undefined);

  useEffect(() => {
    requestLocationPermission();
    loadCurrentUserPhoto();
  }, []);

  const loadCurrentUserPhoto = async () => {
    if (!user) return;
    
    try {
      const { profileService } = await import('@/services/profile.service');
      const profile = await profileService.getProfile(user.id);
      if (profile && profile.photos && profile.photos.length > 0) {
        setCurrentUserPhoto(profile.photos[0]);
      }
    } catch (error) {
      console.error('Error loading current user photo:', error);
    }
  };

  useEffect(() => {
    if (locationEnabled && user) {
      loadProfiles();
    }
  }, [locationEnabled, user]);

  const loadProfiles = async () => {
    if (!user) return;

    setIsLoadingProfiles(true);
    setProfilesError(null);

    try {
      console.log('Loading discovery profiles...');
      const discoveredProfiles = await discoveryService.getDiscoverProfiles(user.id);
      console.log(`Loaded ${discoveredProfiles.length} profiles`);
      setProfiles(discoveredProfiles);
    } catch (error: any) {
      console.error('Error loading profiles:', error);
      setProfilesError(error.message || 'Failed to load profiles');
    } finally {
      setIsLoadingProfiles(false);
    }
  };

  const calculateAge = (dateOfBirth: string): number => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };

  const requestLocationPermission = async () => {
    try {
      console.log('Requesting location permission...');
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      console.log('Permission status:', status);
      
      if (status !== 'granted') {
        console.log('Location permission denied');
        setIsLoadingLocation(false);
        setLocationEnabled(false);
        return;
      }

      console.log('Getting current position...');
      // Get current location
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      console.log('Location obtained:', location.coords);

      // Try reverse geocoding with error handling
      try {
        console.log('Attempting reverse geocode...');
        const addresses = await Location.reverseGeocodeAsync({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });

        console.log('Geocode response:', addresses);

        if (addresses && addresses.length > 0) {
          const address = addresses[0];
          const locationData = {
            city: address?.city || address?.subregion || address?.region || 'Your City',
            country: address?.country || 'Your Country',
          };

          console.log('Parsed location:', locationData);
          setUserLocation(locationData);
        } else {
          // Fallback if geocoding returns no results
          console.log('No geocoding results, using fallback');
          setUserLocation({
            city: 'Your City',
            country: 'Your Country',
          });
        }
      } catch (geocodeError) {
        console.error('Geocoding failed:', geocodeError);
        // Use fallback location if geocoding fails
        setUserLocation({
          city: 'Your City',
          country: 'Your Country',
        });
      }

      setLocationEnabled(true);
      setIsLoadingLocation(false);
      
      // TODO: Update profile with location in Supabase
      
    } catch (error) {
      console.error('Location permission error:', error);
      setIsLoadingLocation(false);
      setLocationEnabled(false);
      // Show user-friendly alert
      Alert.alert(
        'Location Error',
        'Unable to get your location. You can still use the app with limited features.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleLike = async () => {
    if (!user || !currentProfile) return;

    try {
      console.log(`Liking profile: ${currentProfile.user_id}`);
      const result = await discoveryService.likeProfile(user.id, currentProfile.user_id);
      
      if (result.isMatch) {
        // Show match celebration modal
        setMatchedProfile(currentProfile);
        setShowMatchModal(true);
      }
      
      // Move to next profile after a short delay to allow animation
      setTimeout(() => {
        if (currentIndex < profiles.length - 1) {
          setCurrentIndex(currentIndex + 1);
        } else {
          setCurrentIndex(profiles.length);
        }
      }, 300);
    } catch (error) {
      console.error('Error liking profile:', error);
      Alert.alert('Error', 'Failed to like profile. Please try again.');
    }
  };

  const handlePass = async () => {
    if (!user || !currentProfile) return;

    try {
      console.log(`Passing profile: ${currentProfile.user_id}`);
      await discoveryService.passProfile(user.id, currentProfile.user_id);
      
      // Move to next profile after a short delay to allow animation
      setTimeout(() => {
        if (currentIndex < profiles.length - 1) {
          setCurrentIndex(currentIndex + 1);
        } else {
          setCurrentIndex(profiles.length);
        }
      }, 300);
    } catch (error) {
      console.error('Error passing profile:', error);
      // Still move to next profile even if API fails
      setTimeout(() => {
        if (currentIndex < profiles.length - 1) {
          setCurrentIndex(currentIndex + 1);
        } else {
          setCurrentIndex(profiles.length);
        }
      }, 300);
    }
  };

  const handleSuperLike = async () => {
    if (!user || !currentProfile) return;

    try {
      console.log(`Super liking profile: ${currentProfile.user_id}`);
      const result = await discoveryService.superLikeProfile(user.id, currentProfile.user_id);
      
      if (result.isMatch) {
        // Show match celebration modal
        setMatchedProfile(currentProfile);
        setShowMatchModal(true);
      } else {
        Alert.alert('Super Like!', '✨ They\'ll know you really like them!');
      }
      
      // Move to next profile after a short delay to allow animation
      setTimeout(() => {
        if (currentIndex < profiles.length - 1) {
          setCurrentIndex(currentIndex + 1);
        } else {
          setCurrentIndex(profiles.length);
        }
      }, 300);
    } catch (error) {
      console.error('Error super liking profile:', error);
      Alert.alert('Error', 'Failed to super like profile. Please try again.');
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/welcome');
  };

  const handleMatchSendMessage = () => {
    setShowMatchModal(false);
    if (matchedProfile) {
      // Navigate to chat with matched profile
      router.push(`/chat/${matchedProfile.user_id}` as any);
    }
  };

  const handleMatchKeepDiscovering = () => {
    setShowMatchModal(false);
    setMatchedProfile(null);
  };

  const handleDistanceChange = (distance: number) => {
    setMaxDistance(distance);
    // Reload profiles with new distance
    loadProfiles();
  };

  if (isLoadingLocation) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E94B98" />
        <Text style={styles.loadingText}>Setting up your location...</Text>
      </View>
    );
  }

  if (!locationEnabled) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Discover</Text>
        </View>

        <View style={styles.locationPromptContainer}>
          <Text style={styles.locationIcon}>📍</Text>
          <Text style={styles.locationTitle}>Enable Location</Text>
          <Text style={styles.locationSubtitle}>
            We need your location to show you people nearby
          </Text>

          <View style={styles.privacyBox}>
            <Text style={styles.privacyTitle}>🔒 Your privacy matters</Text>
            <Text style={styles.privacyText}>• Others only see approximate distance</Text>
            <Text style={styles.privacyText}>• Your exact location is never shared</Text>
            <Text style={styles.privacyText}>• Used only for matching</Text>
          </View>

          <TouchableOpacity
            style={styles.enableButton}
            onPress={requestLocationPermission}
          >
            <Text style={styles.enableButtonText}>Enable Location</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleSignOut} style={styles.signOutLink}>
            <Text style={styles.signOutLinkText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Loading profiles
  if (isLoadingProfiles) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Discover</Text>
          {userLocation && (
            <Text style={styles.headerLocation}>
              📍 {userLocation.city}
            </Text>
          )}
        </View>
        <View style={styles.cardContainer}>
          <LoadingSkeleton width="100%" height={SCREEN_HEIGHT * 0.65} borderRadius="lg" />
        </View>
      </View>
    );
  }

  // Error loading profiles
  if (profilesError) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Discover</Text>
        </View>
        <ErrorState
          type="generic"
          title="Failed to Load Profiles"
          message={profilesError}
          onRetry={loadProfiles}
        />
      </View>
    );
  }

  const currentProfile = profiles[currentIndex];

  if (!currentProfile || currentIndex >= profiles.length) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Discover</Text>
          {userLocation && (
            <Text style={styles.headerLocation}>
              📍 {userLocation.city}, {userLocation.country}
            </Text>
          )}
        </View>

        <EmptyState
          icon="🎉"
          title="You're all caught up!"
          message="Check back later for new people to discover"
          actionLabel="Reload"
          onAction={loadProfiles}
        />
      </View>
    );
  }

  // Prepare cards for stack effect (current + next 2)
  const cardsToShow = profiles.slice(currentIndex, currentIndex + 3);

  return (
    <GestureHandlerRootView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Discover</Text>
            {userLocation && (
              <Text style={styles.headerLocation}>
                📍 {userLocation.city}
              </Text>
            )}
          </View>
          <DistanceFilter 
            currentDistance={maxDistance}
            onDistanceChange={handleDistanceChange}
          />
        </View>
      </View>

      {/* Card Stack */}
      <View style={styles.cardContainer}>
        {cardsToShow.reverse().map((profile, index) => {
          const reverseIndex = cardsToShow.length - 1 - index;
          const isTop = reverseIndex === 0;
          
          return (
            <View
              key={profile.user_id}
              style={[
                styles.cardWrapper,
                {
                  transform: [
                    { scale: 1 - reverseIndex * 0.03 },
                    { translateY: -reverseIndex * 10 },
                  ],
                  zIndex: -reverseIndex,
                },
              ]}
            >
              <SwipeableCard
                profile={profile}
                onSwipeLeft={handlePass}
                onSwipeRight={handleLike}
                onSwipeUp={handleSuperLike}
                calculateAge={calculateAge}
                isTop={isTop}
              />
            </View>
          );
        })}
      </View>

      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={[styles.actionButton, styles.passButton]}
          onPress={handlePass}
        >
          <Text style={styles.actionIcon}>✕</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.superLikeButton]}
          onPress={handleSuperLike}
        >
          <Text style={styles.actionIcon}>⭐</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.likeButton]}
          onPress={handleLike}
        >
          <Text style={styles.actionIcon}>♥</Text>
        </TouchableOpacity>
      </View>

      {/* Profile Counter */}
      <Text style={styles.counter}>
        {currentIndex + 1} / {profiles.length}
      </Text>

      {/* Match Celebration Modal */}
      <MatchCelebration
        visible={showMatchModal}
        currentUserPhoto={currentUserPhoto}
        matchedUserPhoto={matchedProfile?.photos?.[0]}
        matchedUserName={matchedProfile?.display_name || 'Someone'}
        onSendMessage={handleMatchSendMessage}
        onKeepDiscovering={handleMatchKeepDiscovering}
      />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#737373',
    marginTop: 16,
  },
  header: {
    backgroundColor: '#ffffff',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#E94B98',
  },
  headerLocation: {
    fontSize: 14,
    color: '#737373',
    marginTop: 4,
  },
  locationPromptContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  locationIcon: {
    fontSize: 80,
    marginBottom: 24,
  },
  locationTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#171717',
    marginBottom: 12,
    textAlign: 'center',
  },
  locationSubtitle: {
    fontSize: 16,
    color: '#737373',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  privacyBox: {
    backgroundColor: '#f0f9ff',
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#bae6fd',
    marginBottom: 32,
    width: '100%',
  },
  privacyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0c4a6e',
    marginBottom: 12,
  },
  privacyText: {
    fontSize: 14,
    color: '#075985',
    marginBottom: 6,
    lineHeight: 20,
  },
  enableButton: {
    backgroundColor: '#E94B98',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 28,
    marginBottom: 16,
  },
  enableButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  signOutLink: {
    paddingVertical: 12,
  },
  signOutLinkText: {
    fontSize: 14,
    color: '#737373',
    textDecorationLine: 'underline',
  },
  cardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 140,
  },
  cardWrapper: {
    position: 'absolute',
  },
  actionsContainer: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
    paddingHorizontal: 32,
  },
  actionButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  passButton: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#FF6B6B',
  },
  superLikeButton: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#00BFA6',
    transform: [{ scale: 0.85 }],
  },
  likeButton: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#E94B98',
  },
  actionIcon: {
    fontSize: 28,
  },
  counter: {
    position: 'absolute',
    top: 140,
    alignSelf: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: '#737373',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
});
