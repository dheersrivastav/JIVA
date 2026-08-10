import React from 'react';
import { View, Image, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { colors } from '@/constants/colors';
import { layout, borderRadius } from '@/constants/designSystem';

type AvatarSize = keyof typeof layout.avatarSizes;

interface AvatarProps {
  source?: string;
  size?: AvatarSize;
  fallback?: string;
  badge?: React.ReactNode;
  showOnline?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Avatar({
  source,
  size = 'md',
  fallback,
  badge,
  showOnline = false,
  style,
}: AvatarProps) {
  const avatarSize = layout.avatarSizes[size];
  const onlineSize = avatarSize * 0.25;

  return (
    <View style={[styles.container, { width: avatarSize, height: avatarSize }, style]}>
      {source ? (
        <Image
          source={{ uri: source }}
          style={[styles.image, { width: avatarSize, height: avatarSize, borderRadius: avatarSize / 2 }]}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.fallback, { width: avatarSize, height: avatarSize, borderRadius: avatarSize / 2 }]}>
          <Text style={[styles.fallbackText, { fontSize: avatarSize * 0.4 }]}>
            {fallback?.charAt(0)?.toUpperCase() || '?'}
          </Text>
        </View>
      )}

      {showOnline && (
        <View
          style={[
            styles.onlineIndicator,
            {
              width: onlineSize,
              height: onlineSize,
              borderRadius: onlineSize / 2,
              borderWidth: avatarSize * 0.05,
            },
          ]}
        />
      )}

      {badge && (
        <View style={[styles.badge, { bottom: -avatarSize * 0.1, right: -avatarSize * 0.1 }]}>
          {badge}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  image: {
    backgroundColor: colors.neutral[100],
  },
  fallback: {
    backgroundColor: colors.primary[500],
    justifyContent: 'center',
    alignItems: 'center',
  },
  fallbackText: {
    color: colors.text.inverse,
    fontWeight: '600',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.success,
    borderColor: colors.background.primary,
  },
  badge: {
    position: 'absolute',
  },
});
