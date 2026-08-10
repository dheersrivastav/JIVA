/**
 * Theme Configuration
 * 
 * NOTE: This file is kept for backward compatibility.
 * New code should import from:
 * - @/constants/colors
 * - @/constants/designSystem
 * 
 * These provide a more comprehensive and type-safe design system.
 */

import { colors as newColors } from './colors';
import { typography as newTypography, spacing as newSpacing, borderRadius as newBorderRadius } from './designSystem';

// Re-export new design system with legacy format for backward compatibility
export const colors = {
  // Primary (Warm Pink)
  primary: {
    DEFAULT: newColors.primary[500],
    light: newColors.primary[300],
    dark: newColors.primary[700],
  },
  
  // Secondary (Vibrant Coral)
  secondary: {
    DEFAULT: newColors.secondary[500],
    light: newColors.secondary[300],
    dark: newColors.secondary[700],
  },
  
  // Accent (Teal)
  accent: {
    DEFAULT: newColors.accent[500],
    light: newColors.accent[300],
    dark: newColors.accent[700],
  },
  
  // Neutrals (Clean backgrounds)
  gray: newColors.neutral,
  
  // Status Colors
  success: newColors.success,
  error: newColors.error,
  warning: newColors.warning,
  info: newColors.info,
  
  // Backgrounds
  background: newColors.background.primary,
  backgroundSecondary: newColors.background.secondary,
  backgroundTertiary: newColors.background.tertiary,
  
  // Text
  text: newColors.text,
};

export const typography = {
  fonts: {
    heading: 'System',
    body: 'System',
  },
  
  sizes: newTypography.sizes,
  weights: newTypography.weights,
  lineHeights: newTypography.lineHeights,
};

export const spacing = newSpacing;
export const borderRadius = newBorderRadius;
