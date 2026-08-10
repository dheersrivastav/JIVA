import { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Alert,
  ActivityIndicator,
  Image 
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LoadingSkeleton, ErrorState } from '@/components/ui';
import { useAuthStore } from '@/store/auth.store';
import { profileService } from '@/services/profile.service';
import { storageService } from '@/services/storage.service';
import type { Profile } from '@/types/database.types';

const GENDER_OPTIONS = [
  'Woman',
  'Man',
  'Non-binary',
  'Genderfluid',
  'Agender',
  'Other',
];

const PRONOUN_OPTIONS = [
  'She/Her',
  'He/Him',
  'They/Them',
  'She/They',
  'He/They',
  'Any Pronouns',
  'Ask Me',
];

const INTEREST_OPTIONS = [
  'Hiking', 'Coffee', 'Travel', 'Cooking', 'Music',
  'Reading', 'Fitness', 'Art', 'Movies', 'Photography',
  'Gaming', 'Yoga', 'Dancing', 'Wine', 'Dogs',
  'Cats', 'Writing', 'Sports', 'Fashion', 'Technology',
];

export default function EditProfile() {
  const router = useRouter();
  const { user } = useAuthStore();
  
  // State
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  
  // Profile data
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [genderIdentity, setGenderIdentity] = useState('');
  const [pronouns, setPronouns] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [ageMin, setAgeMin] = useState(18);
  const [ageMax, setAgeMax] = useState(100);
  const [distanceMaxMiles, setDistanceMaxMiles] = useState(25);
  const [genderPreferences, setGenderPreferences] = useState<string[]>([]);
  const [lookingFor, setLookingFor] = useState<string[]>([]);
  
  // Original profile for comparison
  const [originalProfile, setOriginalProfile] = useState<Profile | null>(null);

  useEffect(() => {
    loadProfile();
  }, [user]);

  useEffect(() => {
    // Check if any changes were made
    if (originalProfile) {
      const changed = 
        displayName !== originalProfile.display_name ||
        bio !== (originalProfile.bio || '') ||
        genderIdentity !== originalProfile.gender_identity ||
        pronouns !== (originalProfile.pronouns || '') ||
        JSON.stringify(interests) !== JSON.stringify(originalProfile.interests || []) ||
        ageMin !== originalProfile.age_min ||
        ageMax !== originalProfile.age_max ||
        distanceMaxMiles !== originalProfile.distance_max_miles ||
        JSON.stringify(genderPreferences) !== JSON.stringify(originalProfile.gender_preferences || []) ||
        JSON.stringify(lookingFor) !== JSON.stringify(originalProfile.looking_for || []);
      
      setHasChanges(changed);
    }
  }, [displayName, bio, genderIdentity, pronouns, interests, ageMin, ageMax, distanceMaxMiles, genderPreferences, lookingFor, originalProfile]);

  const loadProfile = async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    try {
      setError(null);
      const profileData = await profileService.getProfile(user.id);
      
      if (profileData) {
        setOriginalProfile(profileData);
        setDisplayName(profileData.display_name);
        setBio(profileData.bio || '');
        setGenderIdentity(profileData.gender_identity);
        setPronouns(profileData.pronouns || '');
        setInterests(profileData.interests || []);
        setAgeMin(profileData.age_min);
        setAgeMax(profileData.age_max);
        setDistanceMaxMiles(profileData.distance_max_miles);
        setGenderPreferences(profileData.gender_preferences || []);
        setLookingFor(profileData.looking_for || []);
      } else {
        setError('Profile not found');
      }
    } catch (err: any) {
      console.error('Error loading profile:', err);
      setError(err.message || 'Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user) {
      Alert.alert('Error', 'No user found');
      return;
    }

    // Validation
    if (!displayName.trim()) {
      Alert.alert('Required', 'Please enter your name');
      return;
    }

    if (!genderIdentity) {
      Alert.alert('Required', 'Please select your gender identity');
      return;
    }

    if (ageMin < 18 || ageMax > 100 || ageMin > ageMax) {
      Alert.alert('Invalid', 'Please enter valid age preferences');
      return;
    }

    if (genderPreferences.length === 0) {
      Alert.alert('Required', 'Please select at least one gender preference');
      return;
    }

    setIsSaving(true);

    try {
      await profileService.updateProfile(user.id, {
        display_name: displayName,
        bio: bio || null,
        gender_identity: genderIdentity,
        pronouns: pronouns || null,
        interests,
        age_min: ageMin,
        age_max: ageMax,
        distance_max_miles: distanceMaxMiles,
        gender_preferences: genderPreferences,
        looking_for: lookingFor,
      });

      console.log('Profile updated successfully');
      
      // Important: Force profile page to reload by navigating with a flag
      // This ensures the profile page fetches fresh data
      router.back();
      
    } catch (error: any) {
      console.error('Error saving profile:', error);
      Alert.alert('Error', error.message || 'Failed to save profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (hasChanges) {
      Alert.alert(
        'Discard Changes?',
        'You have unsaved changes. Are you sure you want to discard them?',
        [
          { text: 'Keep Editing', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: () => router.back() },
        ]
      );
    } else {
      router.back();
    }
  };

  const toggleInterest = (interest: string) => {
    if (interests.includes(interest)) {
      setInterests(interests.filter(i => i !== interest));
    } else {
      if (interests.length >= 10) {
        Alert.alert('Limit Reached', 'You can select up to 10 interests');
        return;
      }
      setInterests([...interests, interest]);
    }
  };

  const toggleGenderPreference = (gender: string) => {
    if (genderPreferences.includes(gender)) {
      setGenderPreferences(genderPreferences.filter(g => g !== gender));
    } else {
      setGenderPreferences([...genderPreferences, gender]);
    }
  };

  const toggleLookingFor = (option: string) => {
    if (lookingFor.includes(option)) {
      setLookingFor(lookingFor.filter(o => o !== option));
    } else {
      setLookingFor([...lookingFor, option]);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleCancel}>
            <Text style={styles.cancelButton}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <View style={{ width: 60 }} />
        </View>
        <ScrollView style={styles.content}>
          <LoadingSkeleton width="100%" height={100} borderRadius="md" />
          <LoadingSkeleton width="100%" height={60} borderRadius="md" style={{ marginTop: 20 }} />
          <LoadingSkeleton width="100%" height={200} borderRadius="md" style={{ marginTop: 20 }} />
        </ScrollView>
      </View>
    );
  }

  // Error state
  if (error && !originalProfile) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.cancelButton}>Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <View style={{ width: 60 }} />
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

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleCancel} disabled={isSaving}>
          <Text style={styles.cancelButton}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <TouchableOpacity onPress={handleSave} disabled={isSaving || !hasChanges}>
          <Text style={[styles.saveButton, (!hasChanges || isSaving) && styles.saveButtonDisabled]}>
            {isSaving ? 'Saving...' : 'Save'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Basic Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Basic Info</Text>
          
          <Input
            label="Display Name"
            placeholder="Enter your name"
            value={displayName}
            onChangeText={setDisplayName}
            autoCapitalize="words"
          />

          <Input
            label="Bio"
            placeholder="Tell us about yourself..."
            value={bio}
            onChangeText={setBio}
            multiline
            numberOfLines={4}
            maxLength={500}
            style={{ height: 100 }}
          />
          <Text style={styles.charCount}>{bio.length}/500</Text>
        </View>

        {/* Gender Identity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Gender Identity</Text>
          <View style={styles.optionsContainer}>
            {GENDER_OPTIONS.map((gender) => (
              <TouchableOpacity
                key={gender}
                style={[
                  styles.optionButton,
                  genderIdentity === gender && styles.optionButtonSelected
                ]}
                onPress={() => setGenderIdentity(gender)}
              >
                <Text
                  style={[
                    styles.optionText,
                    genderIdentity === gender && styles.optionTextSelected
                  ]}
                >
                  {gender}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Pronouns */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pronouns (Optional)</Text>
          <View style={styles.optionsContainer}>
            {PRONOUN_OPTIONS.map((pronoun) => (
              <TouchableOpacity
                key={pronoun}
                style={[
                  styles.optionButton,
                  pronouns === pronoun && styles.optionButtonSelected
                ]}
                onPress={() => setPronouns(pronoun)}
              >
                <Text
                  style={[
                    styles.optionText,
                    pronouns === pronoun && styles.optionTextSelected
                  ]}
                >
                  {pronoun}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Interests */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Interests ({interests.length}/10)
          </Text>
          <View style={styles.optionsContainer}>
            {INTEREST_OPTIONS.map((interest) => (
              <TouchableOpacity
                key={interest}
                style={[
                  styles.optionButton,
                  interests.includes(interest) && styles.optionButtonSelected
                ]}
                onPress={() => toggleInterest(interest)}
              >
                <Text
                  style={[
                    styles.optionText,
                    interests.includes(interest) && styles.optionTextSelected
                  ]}
                >
                  {interest}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Dating Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dating Preferences</Text>
          
          <Text style={styles.label}>Age Range</Text>
          <View style={styles.rangeContainer}>
            <Input
              placeholder="Min"
              value={ageMin.toString()}
              onChangeText={(value) => setAgeMin(parseInt(value) || 18)}
              keyboardType="number-pad"
              style={styles.rangeInput}
            />
            <Text style={styles.rangeSeparator}>to</Text>
            <Input
              placeholder="Max"
              value={ageMax.toString()}
              onChangeText={(value) => setAgeMax(parseInt(value) || 100)}
              keyboardType="number-pad"
              style={styles.rangeInput}
            />
          </View>

          <Text style={styles.label}>Maximum Distance</Text>
          <Input
            placeholder="Miles"
            value={distanceMaxMiles.toString()}
            onChangeText={(value) => setDistanceMaxMiles(parseInt(value) || 25)}
            keyboardType="number-pad"
          />

          <Text style={styles.label}>Interested In</Text>
          <View style={styles.optionsContainer}>
            {GENDER_OPTIONS.map((gender) => (
              <TouchableOpacity
                key={gender}
                style={[
                  styles.optionButton,
                  genderPreferences.includes(gender) && styles.optionButtonSelected
                ]}
                onPress={() => toggleGenderPreference(gender)}
              >
                <Text
                  style={[
                    styles.optionText,
                    genderPreferences.includes(gender) && styles.optionTextSelected
                  ]}
                >
                  {gender}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Looking For</Text>
          <View style={styles.optionsContainer}>
            {['Relationship', 'Dating', 'Friends', 'Networking'].map((option) => (
              <TouchableOpacity
                key={option}
                style={[
                  styles.optionButton,
                  lookingFor.includes(option) && styles.optionButtonSelected
                ]}
                onPress={() => toggleLookingFor(option)}
              >
                <Text
                  style={[
                    styles.optionText,
                    lookingFor.includes(option) && styles.optionTextSelected
                  ]}
                >
                  {option}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Bottom spacing */}
        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Loading overlay */}
      {isSaving && (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#E94B98" />
            <Text style={styles.loadingText}>Saving changes...</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 16,
    paddingHorizontal: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#171717',
  },
  cancelButton: {
    fontSize: 16,
    color: '#737373',
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#E94B98',
  },
  saveButtonDisabled: {
    color: '#d1d5db',
  },
  content: {
    flex: 1,
  },
  section: {
    backgroundColor: '#ffffff',
    padding: 20,
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#171717',
    marginBottom: 16,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#171717',
    marginTop: 16,
    marginBottom: 8,
  },
  charCount: {
    fontSize: 13,
    color: '#737373',
    textAlign: 'right',
    marginTop: 4,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  optionButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#e5e5e5',
    backgroundColor: '#ffffff',
  },
  optionButtonSelected: {
    borderColor: '#E94B98',
    backgroundColor: '#f5f3ff',
  },
  optionText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#737373',
  },
  optionTextSelected: {
    color: '#E94B98',
  },
  rangeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  rangeInput: {
    flex: 1,
  },
  rangeSeparator: {
    fontSize: 16,
    color: '#737373',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    backgroundColor: '#ffffff',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    minWidth: 200,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#171717',
  },
});
