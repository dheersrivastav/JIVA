import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Stack, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/constants/colors';
import { spacing, typography, borderRadius } from '@/constants/designSystem';
import { useAuthStore } from '@/store/auth.store';

export default function SettingsScreen() {
  const { user, signOut } = useAuthStore();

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

  const settingsSections = [
    {
      title: 'Account',
      items: [
        {
          icon: 'person-outline',
          label: 'Edit Profile',
          onPress: () => router.push('/profile/edit'),
          showChevron: true,
          destructive: false,
        },
        {
          icon: 'notifications-outline',
          label: 'Notifications',
          onPress: () => Alert.alert('Coming Soon', 'Notification settings will be available soon'),
          showChevron: true,
          destructive: false,
        },
        {
          icon: 'lock-closed-outline',
          label: 'Privacy',
          onPress: () => Alert.alert('Coming Soon', 'Privacy settings will be available soon'),
          showChevron: true,
          destructive: false,
        },
      ],
    },
    {
      title: 'Preferences',
      items: [
        {
          icon: 'location-outline',
          label: 'Location',
          onPress: () => router.push('/settings/location'),
          showChevron: true,
          destructive: false,
        },
        {
          icon: 'filter-outline',
          label: 'Discovery Preferences',
          onPress: () => router.push('/(onboarding)/preferences'),
          showChevron: true,
          destructive: false,
        },
      ],
    },
    {
      title: 'Support',
      items: [
        {
          icon: 'help-circle-outline',
          label: 'Help & Support',
          onPress: () => Alert.alert('Help', 'Contact us at support@zivaapp.com'),
          showChevron: true,
          destructive: false,
        },
        {
          icon: 'document-text-outline',
          label: 'Terms of Service',
          onPress: () => Alert.alert('Terms', 'View terms at zivaapp.com/terms'),
          showChevron: true,
          destructive: false,
        },
        {
          icon: 'shield-checkmark-outline',
          label: 'Privacy Policy',
          onPress: () => Alert.alert('Privacy', 'View privacy policy at zivaapp.com/privacy'),
          showChevron: true,
          destructive: false,
        },
      ],
    },
    {
      title: 'Account Actions',
      items: [
        {
          icon: 'log-out-outline',
          label: 'Sign Out',
          onPress: handleSignOut,
          showChevron: false,
          destructive: true,
        },
      ],
    },
  ];

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Settings',
          headerShown: true,
        }}
      />

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* User Info */}
        {user && (
          <View style={styles.userSection}>
            <View style={styles.avatarPlaceholder}>
              <Ionicons name="person" size={32} color={colors.primary[500]} />
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user.email}</Text>
              <Text style={styles.userEmail}>Tap to edit profile</Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push('/profile/edit')}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
            </TouchableOpacity>
          </View>
        )}

        {/* Settings Sections */}
        {settingsSections.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionContent}>
              {section.items.map((item, itemIndex) => (
                <TouchableOpacity
                  key={itemIndex}
                  style={[
                    styles.settingItem,
                    itemIndex !== section.items.length - 1 && styles.settingItemBorder,
                  ]}
                  onPress={item.onPress}
                  activeOpacity={0.7}
                >
                  <View style={styles.settingItemLeft}>
                    <View style={[
                      styles.iconContainer,
                      item.destructive && styles.iconContainerDestructive,
                    ]}>
                      <Ionicons
                        name={item.icon as any}
                        size={20}
                        color={item.destructive ? colors.error : colors.gray[600]}
                      />
                    </View>
                    <Text style={[
                      styles.settingLabel,
                      item.destructive && styles.settingLabelDestructive,
                    ]}>
                      {item.label}
                    </Text>
                  </View>
                  {item.showChevron && (
                    <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* App Version */}
        <Text style={styles.versionText}>Version 1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  userSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    gap: spacing.md,
  },
  avatarPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary[500] + '10',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    lineHeight: typography.sizes.lg * typography.lineHeights.normal,
    color: colors.gray[900],
    marginBottom: spacing.xs,
  },
  userEmail: {
    fontSize: typography.sizes.sm,
    lineHeight: typography.sizes.sm * typography.lineHeights.normal,
    color: colors.gray[600],
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    lineHeight: typography.sizes.sm * typography.lineHeights.normal,
    color: colors.gray[600],
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: spacing.sm,
  },
  sectionContent: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
  },
  settingItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[100],
  },
  settingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainerDestructive: {
    backgroundColor: colors.error + '10',
  },
  settingLabel: {
    fontSize: typography.sizes.base,
    lineHeight: typography.sizes.base * typography.lineHeights.normal,
    color: colors.gray[900],
  },
  settingLabelDestructive: {
    color: colors.error,
  },
  versionText: {
    fontSize: typography.sizes.sm,
    lineHeight: typography.sizes.sm * typography.lineHeights.normal,
    color: colors.gray[500],
    textAlign: 'center',
    marginTop: spacing.md,
  },
});
