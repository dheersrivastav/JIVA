import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '@/constants/colors';
import { spacing, typography } from '@/constants/designSystem';

type ErrorType = 'network' | 'permission' | 'notFound' | 'server' | 'generic';

interface ErrorStateProps {
  type?: ErrorType;
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

const errorConfig: Record<ErrorType, { icon: string; title: string; message: string }> = {
  network: {
    icon: '📡',
    title: 'No Connection',
    message: 'Check your internet connection and try again.',
  },
  permission: {
    icon: '🔒',
    title: 'Permission Required',
    message: 'Please grant the necessary permissions to continue.',
  },
  notFound: {
    icon: '🔍',
    title: 'Not Found',
    message: 'The content you\'re looking for doesn\'t exist.',
  },
  server: {
    icon: '⚠️',
    title: 'Server Error',
    message: 'Something went wrong on our end. Please try again.',
  },
  generic: {
    icon: '😕',
    title: 'Something Went Wrong',
    message: 'An unexpected error occurred. Please try again.',
  },
};

export function ErrorState({
  type = 'generic',
  title,
  message,
  onRetry,
  retryLabel = 'Try Again',
}: ErrorStateProps) {
  const config = errorConfig[type];

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>{config.icon}</Text>
      <Text style={styles.title}>{title || config.title}</Text>
      <Text style={styles.message}>{message || config.message}</Text>

      {onRetry && (
        <TouchableOpacity style={styles.button} onPress={onRetry}>
          <Text style={styles.buttonText}>{retryLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing['2xl'],
  },
  icon: {
    fontSize: 80,
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  message: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: spacing.xl,
  },
  button: {
    backgroundColor: colors.primary[500],
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: 24,
  },
  buttonText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.inverse,
  },
});
