import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { colors } from '@/constants/colors';
import { spacing, borderRadius, typography } from '@/constants/designSystem';

type BadgeVariant = 'primary' | 'secondary' | 'success' | 'error' | 'warning' | 'neutral';
type BadgeSize = 'sm' | 'md' | 'lg';

interface BadgeProps {
  count?: number;
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Badge({
  count,
  variant = 'primary',
  size = 'md',
  dot = false,
  style,
}: BadgeProps) {
  const showCount = !dot && count !== undefined && count > 0;
  const displayCount = count && count > 99 ? '99+' : count;

  if (dot) {
    return <View style={[styles.dot, styles[variant], style]} />;
  }

  if (!showCount) {
    return null;
  }

  return (
    <View style={[styles.badge, styles[variant], styles[`size_${size}`], style]}>
      <Text style={[styles.text, styles[`textSize_${size}`]]}>{displayCount}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 20,
    paddingHorizontal: spacing.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: borderRadius.full,
  },
  text: {
    color: colors.text.inverse,
    fontWeight: '600',
  },
  
  // Sizes
  size_sm: {
    minWidth: 16,
    height: 16,
    paddingHorizontal: spacing.xs,
  },
  size_md: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: spacing.xs + 2,
  },
  size_lg: {
    minWidth: 24,
    height: 24,
    paddingHorizontal: spacing.sm,
  },
  
  // Text sizes
  textSize_sm: {
    fontSize: typography.sizes.xs,
  },
  textSize_md: {
    fontSize: typography.sizes.sm,
  },
  textSize_lg: {
    fontSize: typography.sizes.base,
  },
  
  // Variants
  primary: {
    backgroundColor: colors.primary[500],
  },
  secondary: {
    backgroundColor: colors.secondary[500],
  },
  success: {
    backgroundColor: colors.success,
  },
  error: {
    backgroundColor: colors.error,
  },
  warning: {
    backgroundColor: colors.warning,
  },
  neutral: {
    backgroundColor: colors.neutral[600],
  },
});
