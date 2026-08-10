import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated as RNAnimated, Easing } from 'react-native';
import { colors } from '@/constants/colors';

interface CircularProgressProps {
  size?: number;
  strokeWidth?: number;
  progress: number; // 0-100
  duration?: number;
}

export function CircularProgress({
  size = 200,
  strokeWidth = 12,
  progress,
  duration = 800,
}: CircularProgressProps) {
  const animatedValue = useRef(new RNAnimated.Value(0)).current;
  const circleRef = useRef<any>(null);

  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;

  useEffect(() => {
    RNAnimated.timing(animatedValue, {
      toValue: progress,
      duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [progress, duration]);

  const strokeDashoffset = animatedValue.interpolate({
    inputRange: [0, 100],
    outputRange: [circumference, 0],
  });

  const rotation = animatedValue.interpolate({
    inputRange: [0, 100],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Background Ring */}
      <View
        style={[
          styles.circle,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: strokeWidth,
            borderColor: '#f3f4f6',
          },
        ]}
      />

      {/* Animated Progress Ring */}
      <RNAnimated.View
        style={[
          styles.progressRing,
          {
            width: size,
            height: size,
            transform: [{ rotate: rotation }],
          },
        ]}
      >
        <View
          style={[
            styles.circle,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: strokeWidth,
              borderColor: 'transparent',
              borderTopColor: colors.primary[500],
              borderRightColor: colors.secondary[500],
              borderBottomColor: colors.accent[500],
              borderLeftColor: colors.primary[400],
            },
          ]}
        />
      </RNAnimated.View>

      {/* Shimmer effect overlay */}
      <RNAnimated.View
        style={[
          styles.shimmer,
          {
            width: size,
            height: size,
            transform: [{ rotate: rotation }],
          },
        ]}
      >
        <View
          style={[
            styles.circle,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: strokeWidth / 2,
              borderColor: 'transparent',
              borderTopColor: 'rgba(255, 255, 255, 0.5)',
            },
          ]}
        />
      </RNAnimated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  circle: {
    position: 'absolute',
  },
  progressRing: {
    position: 'absolute',
  },
  shimmer: {
    position: 'absolute',
  },
});
