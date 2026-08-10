/**
 * Design System Foundation
 * Central source of truth for typography, spacing, shadows, and animations
 */

// ============================================
// TYPOGRAPHY
// ============================================

export const typography = {
  sizes: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 32,
    '4xl': 48,
  },
  weights: {
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
} as const;

// ============================================
// SPACING
// ============================================

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
} as const;

// ============================================
// BORDER RADIUS
// ============================================

export const borderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  full: 9999,
} as const;

// ============================================
// SHADOWS
// ============================================

export const shadows = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
} as const;

// ============================================
// ANIMATIONS
// ============================================

export const animations = {
  duration: {
    fast: 150,
    normal: 250,
    slow: 350,
  },
  timing: {
    easeIn: 'ease-in' as const,
    easeOut: 'ease-out' as const,
    easeInOut: 'ease-in-out' as const,
  },
  scale: {
    press: 0.95,
    bounce: 1.05,
  },
} as const;

// ============================================
// OPACITY
// ============================================

export const opacity = {
  disabled: 0.5,
  overlay: 0.6,
  subtle: 0.8,
  full: 1,
} as const;

// ============================================
// LAYOUT
// ============================================

export const layout = {
  screenPadding: spacing.xl,
  cardPadding: spacing.base,
  listItemHeight: 72,
  avatarSizes: {
    xs: 24,
    sm: 32,
    md: 48,
    lg: 64,
    xl: 100,
  },
  iconSizes: {
    sm: 16,
    md: 24,
    lg: 32,
  },
} as const;

// ============================================
// HELPER TYPES
// ============================================

export type TypographySize = keyof typeof typography.sizes;
export type TypographyWeight = keyof typeof typography.weights;
export type Spacing = keyof typeof spacing;
export type BorderRadius = keyof typeof borderRadius;
export type Shadow = keyof typeof shadows;
export type AnimationDuration = keyof typeof animations.duration;
