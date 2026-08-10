import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuthStore } from '@/store/auth.store';
import { profileService } from '@/services/profile.service';
import { storageService } from '@/services/storage.service';
import { LoadingSkeleton, EmptyState, ErrorState } from '@/components/ui';
import type { Profile } from '@/types/database.types';

export default function Profile() {
  const router = useRouter();
  const { user, signOut, isInitialized } = useAuthStore();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Check if user is authenticated before loading profile
  useEffect(() => {
    if (!isInitialized) {
      console.log('[ProfileTab] Waiting for auth initialization...');
      return;
    }

    if (!user) {
      console.log('[ProfileTab] No user found, redirecting to welcome');
      setIsLoading(false);
      router.replace('/(auth)/welcome');
      return;
    }

    loadProfile();
  }, [user, isInitialized]);

  const loadProfile = async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    try {
      setError(null);
      console.log('[ProfileTab] Loading profile for user:', user.id);
      
      const profileData = await profileService.getProfile(user.id);
      
      if (profileData) {
        console.log('[ProfileTab] Profile loaded successfully');
        setProfile(profileData);
      } else {
        console.log('[ProfileTab] No profile found for user');
        setError('Profile not found');
      }
    } catch (err: any) {
      console.error('[ProfileTab] Error loading profile:', err);
      setError(err.message || 'Failed to load profile');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadProfile();
  };

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            router.replace('/(auth)/welcome');
          },
        },
      ]
    );
  };

  const handleEditProfile = () => {
    router.push('/profile/edit' as any);
  };

  const handlePhotoUpload = async () => {
    try {
      // Request permission
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please grant photo library access to upload photos'
        );
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 5],
        quality: 0.8,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      const asset = result.assets[0];
      
      if (!user?.id) {
        Alert.alert('Error', 'User not found');
        return;
      }

      setUploadingPhoto(true);

      // Get current photo count
      const currentPhotoCount = profile?.photos?.length || 0;

      // Upload photo
      const photoUrl = await storageService.uploadProfilePhoto(
        user.id,
        asset.uri,
        currentPhotoCount
      );

      if (photoUrl) {
        // Reload profile to show new photo
        await loadProfile();
        Alert.alert('Success', 'Photo uploaded successfully!');
      } else {
        Alert.alert('Error', 'Failed to upload photo');
      }
    } catch (error: any) {
      console.error('Photo upload error:', error);
      Alert.alert('Error', error.message || 'Failed to upload photo');
    } finally {
      setUploadingPhoto(false);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>
        <ScrollView style={styles.content}>
          <View style={styles.profileHeader}>
            <LoadingSkeleton width={100} height={100} borderRadius="full" />
            <LoadingSkeleton width={150} height={24} borderRadius="sm" style={{ marginTop: 16 }} />
            <LoadingSkeleton width={200} height={16} borderRadius="sm" style={{ marginTop: 8 }} />
          </View>
          <View style={styles.section}>
            <LoadingSkeleton width={120} height={20} borderRadius="sm" />
            <LoadingSkeleton width="100%" height={200} borderRadius="md" style={{ marginTop: 12 }} />
          </View>
        </ScrollView>
      </View>
    );
  }

  // Error state
  if (error && !profile) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>
        <ErrorState
          type="generic"
          title="Failed to Load Profile"
          message={error}
          onRetry={loadProfile}
        />
      </View>
    );
  }

  // No profile state
  if (!profile) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>
        <EmptyState
          icon="👤"
          title="No Profile Found"
          message="Your profile was not created. Please complete onboarding."
          actionLabel="Complete Onboarding"
          onAction={() => router.push('/(onboarding)/basic-info' as any)}
        />
      </View>
    );
  }

  // Profile loaded successfully
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity onPress={() => router.push('/settings')} style={styles.settingsButton}>
            <Ionicons name="settings-outline" size={24} color="#737373" />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleEditProfile} style={styles.editButton}>
            <Text style={styles.editButtonText}>Edit</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#E94B98" />
        }
      >
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.photoContainer}>
            {profile.photos && profile.photos.length > 0 ? (
              <Image
                source={{ uri: profile.photos[0] }}
                style={styles.profilePhoto}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Text style={styles.photoPlaceholderText}>
                  {profile.display_name?.charAt(0)?.toUpperCase() || '?'}
                </Text>
              </View>
            )}
            <TouchableOpacity 
              style={styles.addPhotoButton}
              onPress={handlePhotoUpload}
              disabled={uploadingPhoto}
            >
              {uploadingPhoto ? (
                <Text style={styles.addPhotoButtonText}>⏳</Text>
              ) : (
                <Text style={styles.addPhotoButtonText}>📷</Text>
              )}
            </TouchableOpacity>
          </View>

          <Text style={styles.profileName}>{profile.display_name}</Text>
          
          {/* Show city and country if available */}
          {(profile.city || profile.country) && (
            <View style={styles.locationContainer}>
              <Ionicons name="location" size={14} color="#737373" />
              <Text style={styles.locationText}>
                {[profile.city, profile.country].filter(Boolean).join(', ')}
              </Text>
            </View>
          )}
          
          <Text style={styles.profileEmail}>{user?.email || ''}</Text>
        </View>

        {/* Photos Gallery */}
        {profile.photos && profile.photos.length > 1 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Photos</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.photosGallery}
            >
              {profile.photos.map((photoUrl, index) => (
                <View key={index} style={styles.galleryItem}>
                  <Image
                    source={{ uri: photoUrl }}
                    style={styles.galleryPhoto}
                    resizeMode="cover"
                  />
                  {index === 0 && (
                    <View style={styles.primaryBadge}>
                      <Text style={styles.primaryBadgeText}>Primary</Text>
                    </View>
                  )}
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Profile Info Cards */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About Me</Text>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Gender</Text>
              <Text style={styles.infoValue}>
                {profile.gender_identity || 'Not set'}
              </Text>
            </View>

            {profile.pronouns && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Pronouns</Text>
                <Text style={styles.infoValue}>{profile.pronouns}</Text>
              </View>
            )}

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Date of Birth</Text>
              <Text style={styles.infoValue}>
                {profile.date_of_birth || 'Not set'}
              </Text>
            </View>

            {profile.bio && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Bio</Text>
                <Text style={styles.infoValue}>{profile.bio}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Interests */}
        {profile.interests && profile.interests.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Interests</Text>
            <View style={styles.interestsContainer}>
              {profile.interests.map((interest: string, index: number) => (
                <View key={index} style={styles.interestPill}>
                  <Text style={styles.interestText}>{interest}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Dating Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dating Preferences</Text>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Age Range</Text>
              <Text style={styles.infoValue}>
                {profile.age_min || 18} - {profile.age_max || 100} years
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Distance</Text>
              <Text style={styles.infoValue}>
                Up to {profile.distance_max_miles || 25} miles
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Looking for</Text>
              <Text style={styles.infoValue}>
                {profile.gender_preferences?.join(', ') || 'Not set'}
              </Text>
            </View>

            {profile.looking_for && profile.looking_for.length > 0 && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Interested in</Text>
                <Text style={styles.infoValue}>
                  {profile.looking_for.join(', ')}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Settings Menu */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>

          <View style={styles.menuCard}>
            <TouchableOpacity style={styles.menuItem}>
              <Text style={styles.menuIcon}>🔔</Text>
              <Text style={styles.menuText}>Notifications</Text>
              <Text style={styles.menuChevron}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <Text style={styles.menuIcon}>🔒</Text>
              <Text style={styles.menuText}>Privacy & Safety</Text>
              <Text style={styles.menuChevron}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <Text style={styles.menuIcon}>❓</Text>
              <Text style={styles.menuText}>Help & Support</Text>
              <Text style={styles.menuChevron}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <Text style={styles.menuIcon}>📄</Text>
              <Text style={styles.menuText}>Terms & Privacy</Text>
              <Text style={styles.menuChevron}>›</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Sign Out Button */}
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <Text style={styles.signOutButtonText}>Sign Out</Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Version 1.0.0</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    backgroundColor: '#ffffff',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#171717',
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingsButton: {
    padding: 8,
  },
  editButton: {
    backgroundColor: '#E94B98',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
  content: {
    flex: 1,
  },
  profileHeader: {
    backgroundColor: '#ffffff',
    paddingVertical: 32,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  photoContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  profilePhoto: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E5E7EB',
  },
  photoPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E94B98',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPlaceholderText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  addPhotoButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  addPhotoButtonText: {
    fontSize: 16,
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#171717',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: '#737373',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  locationText: {
    fontSize: 14,
    color: '#737373',
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#171717',
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  infoRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  infoLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#737373',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 15,
    color: '#171717',
  },
  interestsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  interestPill: {
    backgroundColor: '#f5f3ff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e9d5ff',
  },
  interestText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#E94B98',
  },
  menuCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  menuIcon: {
    fontSize: 20,
    marginRight: 12,
    width: 28,
  },
  menuText: {
    flex: 1,
    fontSize: 15,
    color: '#171717',
  },
  menuChevron: {
    fontSize: 20,
    color: '#9ca3af',
  },
  signOutButton: {
    marginHorizontal: 24,
    marginTop: 24,
    backgroundColor: '#ffffff',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ef4444',
  },
  signOutButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ef4444',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  footerText: {
    fontSize: 13,
    color: '#9ca3af',
  },
  photosGallery: {
    paddingVertical: 8,
    gap: 12,
  },
  galleryItem: {
    position: 'relative',
  },
  galleryPhoto: {
    width: 120,
    height: 150,
    borderRadius: 12,
    backgroundColor: '#e5e7eb',
  },
  primaryBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#E94B98',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  primaryBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#ffffff',
  },
});
