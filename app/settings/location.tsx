import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  ScrollView,
  Alert,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/colors';
import { spacing, typography, borderRadius } from '@/constants/designSystem';
import { locationService } from '@/services/location.service';
import { useAuthStore } from '@/store/auth.store';

export default function LocationSettingsScreen() {
  const { user } = useAuthStore();
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [currentCity, setCurrentCity] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    checkLocationStatus();
  }, []);

  const checkLocationStatus = async () => {
    setIsLoading(true);
    try {
      const hasPermission = await locationService.checkLocationPermission();
      setLocationEnabled(hasPermission);

      if (hasPermission) {
        const location = await locationService.getCurrentLocation();
        if (location) {
          setCurrentCity(`${location.city}, ${location.country}`);
        }
      }
    } catch (error) {
      console.error('Check location status error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleLocation = async (value: boolean) => {
    if (value) {
      // Request permission
      const granted = await locationService.requestPermission();
      if (granted) {
        setLocationEnabled(true);
        await updateLocation();
      } else {
        Alert.alert(
          'Permission Denied',
          'Please enable location permissions in your device settings to use this feature.',
          [{ text: 'OK' }]
        );
      }
    } else {
      setLocationEnabled(false);
      Alert.alert(
        'Location Disabled',
        'You won\'t be able to discover people nearby without location access.',
        [{ text: 'OK' }]
      );
    }
  };

  const updateLocation = async () => {
    if (!user?.id) return;

    setIsUpdating(true);
    try {
      const location = await locationService.getCurrentLocation();
      if (location) {
        const success = await locationService.updateProfileLocation(user.id, location);
        if (success) {
          setCurrentCity(`${location.city}, ${location.country}`);
          Alert.alert('Success', 'Location updated successfully!');
        } else {
          Alert.alert('Error', 'Failed to update location. Please try again.');
        }
      }
    } catch (error) {
      console.error('Update location error:', error);
      Alert.alert('Error', 'Failed to update location. Please try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Stack.Screen
          options={{
            title: 'Location Settings',
            headerShown: true,
          }}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary[500]} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Location Settings',
          headerShown: true,
        }}
      />

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Location Toggle */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.iconContainer}>
              <Ionicons name="location" size={24} color={colors.primary[500]} />
            </View>
            <View style={styles.headerText}>
              <Text style={styles.sectionTitle}>Enable Location</Text>
              <Text style={styles.sectionSubtitle}>
                Find people nearby and show your city
              </Text>
            </View>
            <Switch
              value={locationEnabled}
              onValueChange={handleToggleLocation}
              trackColor={{ false: colors.gray[300], true: colors.primary[500] + '50' }}
              thumbColor={locationEnabled ? colors.primary[500] : colors.gray[100]}
            />
          </View>
        </View>

        {locationEnabled && (
          <>
            {/* Current Location */}
            <View style={styles.section}>
              <Text style={styles.label}>Current Location</Text>
              <View style={styles.locationCard}>
                <Ionicons name="location-outline" size={20} color={colors.gray[600]} />
                <Text style={styles.locationText}>
                  {currentCity || 'Getting location...'}
                </Text>
              </View>
            </View>

            {/* Update Location Button */}
            <View style={styles.section}>
              <Pressable
                style={[
                  styles.updateButton,
                  isUpdating && styles.updateButtonDisabled
                ]}
                onPress={updateLocation}
                disabled={isUpdating}
              >
                <Ionicons name="refresh" size={18} color={colors.primary[500]} />
                <Text style={styles.updateButtonText}>
                  {isUpdating ? 'Updating...' : 'Update Location Now'}
                </Text>
              </Pressable>
              <Text style={styles.helperText}>
                Location updates automatically every 15 minutes when you use the app
              </Text>
            </View>
          </>
        )}

        {/* Privacy Information */}
        <View style={styles.privacySection}>
          <View style={styles.privacyHeader}>
            <Ionicons name="shield-checkmark" size={22} color={colors.success} />
            <Text style={styles.privacyTitle}>Your Privacy</Text>
          </View>

          <View style={styles.privacyPoints}>
            <View style={styles.privacyPoint}>
              <Ionicons name="checkmark-circle" size={18} color={colors.success} />
              <Text style={styles.privacyText}>
                Your exact coordinates are never shown to others
              </Text>
            </View>
            <View style={styles.privacyPoint}>
              <Ionicons name="checkmark-circle" size={18} color={colors.success} />
              <Text style={styles.privacyText}>
                Only your city name is visible on your profile
              </Text>
            </View>
            <View style={styles.privacyPoint}>
              <Ionicons name="checkmark-circle" size={18} color={colors.success} />
              <Text style={styles.privacyText}>
                Distance shown to others is approximate (e.g., "5 km away")
              </Text>
            </View>
            <View style={styles.privacyPoint}>
              <Ionicons name="checkmark-circle" size={18} color={colors.success} />
              <Text style={styles.privacyText}>
                You can disable location access anytime
              </Text>
            </View>
          </View>
        </View>

        {/* How It Works */}
        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>How Location Works</Text>
          <Text style={styles.infoText}>
            We use your location to help you discover people nearby and show relevant profiles
            based on your distance preferences. Your location is updated automatically when you
            use the app, but never more than once every 15 minutes to preserve battery life.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  section: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary[500] + '10',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerText: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    lineHeight: typography.sizes.lg * typography.lineHeights.normal,
    color: colors.gray[900],
    marginBottom: spacing.xs,
  },
  sectionSubtitle: {
    fontSize: typography.sizes.sm,
    lineHeight: typography.sizes.sm * typography.lineHeights.normal,
    color: colors.gray[600],
  },
  label: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    lineHeight: typography.sizes.base * typography.lineHeights.normal,
    color: colors.gray[700],
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.gray[50],
    borderRadius: borderRadius.md,
  },
  locationText: {
    fontSize: typography.sizes.base,
    lineHeight: typography.sizes.base * typography.lineHeights.normal,
    color: colors.gray[900],
    flex: 1,
  },
  helperText: {
    fontSize: typography.sizes.sm,
    lineHeight: typography.sizes.sm * typography.lineHeights.normal,
    color: colors.gray[600],
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  privacySection: {
    backgroundColor: colors.success + '05',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.success + '20',
  },
  privacyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  privacyTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    lineHeight: typography.sizes.lg * typography.lineHeights.normal,
    color: colors.gray[900],
  },
  privacyPoints: {
    gap: spacing.sm,
  },
  privacyPoint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  privacyText: {
    fontSize: typography.sizes.base,
    lineHeight: 20,
    color: colors.gray[700],
    flex: 1,
  },
  infoSection: {
    gap: spacing.sm,
  },
  infoTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    lineHeight: typography.sizes.lg * typography.lineHeights.normal,
    color: colors.gray[900],
  },
  infoText: {
    fontSize: typography.sizes.base,
    lineHeight: 22,
    color: colors.gray[600],
  },
  updateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.white,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.primary[500],
  },
  updateButtonDisabled: {
    opacity: 0.5,
  },
  updateButtonText: {
    fontSize: typography.sizes.base,
    lineHeight: typography.sizes.base * typography.lineHeights.normal,
    color: colors.primary[500],
    fontWeight: '600',
  },
});
