import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { colors } from '@/constants/colors';
import { spacing, borderRadius, shadows, layout } from '@/constants/designSystem';

type IconButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline';
type IconButtonSize = 'sm' | 'md' | 'lg';

interface IconButtonProps {
  icon: string;
  onPress: () => void;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function IconButton({
  icon,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  style,
}: IconButtonProps) {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        styles[variant],
        styles[`size_${size}`],
        disabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <Text style={[styles.icon, styles[`iconSize_${size}`]]}>{icon}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: borderRadius.full,
  },
  icon: {
    textAlign: 'center',
  },
  
  // Sizes
  size_sm: {
    width: 36,
    height: 36,
  },
  size_md: {
    width: 48,
    height: 48,
  },
  size_lg: {
    width: 64,
    height: 64,
  },
  
  // Icon sizes
  iconSize_sm: {
    fontSize: layout.iconSizes.sm,
  },
  iconSize_md: {
    fontSize: layout.iconSizes.md,
  },
  iconSize_lg: {
    fontSize: layout.iconSizes.lg,
  },
  
  // Variants
  primary: {
    backgroundColor: colors.primary[500],
    ...shadows.medium,
  },
  secondary: {
    backgroundColor: colors.secondary[500],
    ...shadows.medium,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  outline: {
    backgroundColor: colors.background.primary,
    borderWidth: 2,
    borderColor: colors.border.strong,
  },
  
  // States
  disabled: {
    opacity: 0.5,
  },
});
