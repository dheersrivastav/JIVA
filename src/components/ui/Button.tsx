import React from 'react';
import { Pressable, Text, ActivityIndicator, PressableProps, StyleSheet } from 'react-native';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<PressableProps, 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: string;
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  variant = 'primary', 
  size = 'md', 
  children,
  loading,
  disabled,
  style,
  ...props
}) => {
  const isDisabled = disabled || loading;

  const textStyles = [
    styles.text,
    styles[`textSize_${size}`],
    styles[`textColor_${variant}`],
  ];

  return (
    <Pressable
      {...props}
      disabled={isDisabled}
      style={(state) => {
        const baseStyles = [
          styles.base,
          styles[`size_${size}`],
          styles[`variant_${variant}`],
          isDisabled && styles.disabled,
          state.pressed && styles[`pressed_${variant}`],
        ];
        
        // Handle style prop if it's a function or static
        if (typeof style === 'function') {
          return [...baseStyles, style(state)];
        }
        
        return [...baseStyles, style];
      }}
    >
      {loading ? (
        <ActivityIndicator 
          color={variant === 'outline' || variant === 'ghost' ? '#E94B98' : '#ffffff'} 
        />
      ) : (
        <Text style={textStyles}>
          {children}
        </Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Sizes
  size_sm: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  size_md: {
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  size_lg: {
    paddingHorizontal: 32,
    paddingVertical: 16,
  },
  // Variants
  variant_primary: {
    backgroundColor: '#E94B98',
  },
  variant_secondary: {
    backgroundColor: '#f43f5e',
  },
  variant_outline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#E94B98',
  },
  variant_ghost: {
    backgroundColor: 'transparent',
  },
  // Pressed states
  pressed_primary: {
    backgroundColor: '#9333ea',
  },
  pressed_secondary: {
    backgroundColor: '#e11d48',
  },
  pressed_outline: {
    backgroundColor: 'rgba(168, 85, 247, 0.1)',
  },
  pressed_ghost: {
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  // Disabled
  disabled: {
    opacity: 0.5,
  },
  // Text
  text: {
    fontWeight: '600',
  },
  textSize_sm: {
    fontSize: 14,
  },
  textSize_md: {
    fontSize: 16,
  },
  textSize_lg: {
    fontSize: 18,
  },
  textColor_primary: {
    color: '#ffffff',
  },
  textColor_secondary: {
    color: '#ffffff',
  },
  textColor_outline: {
    color: '#E94B98',
  },
  textColor_ghost: {
    color: '#E94B98',
  },
});
