import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, ViewStyle, StyleProp } from 'react-native';
import { colors } from '@/constants/colors';
import { borderRadius } from '@/constants/designSystem';

interface LoadingSkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: keyof typeof borderRadius;
  style?: StyleProp<ViewStyle>;
}

export function LoadingSkeleton({
  width = '100%',
  height = 20,
  borderRadius: radius = 'sm',
  style,
}: LoadingSkeletonProps) {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [animatedValue]);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius: borderRadius[radius],
          opacity,
        },
        style,
      ]}
    />
  );
}

// Preset skeleton layouts
export function ProfileCardSkeleton() {
  return (
    <View style={styles.profileCard}>
      <LoadingSkeleton width="100%" height={400} borderRadius="lg" />
      <View style={styles.profileInfo}>
        <LoadingSkeleton width={150} height={32} borderRadius="sm" />
        <LoadingSkeleton width={100} height={16} borderRadius="sm" style={{ marginTop: 8 }} />
        <View style={styles.row}>
          <LoadingSkeleton width={80} height={32} borderRadius="full" style={{ marginRight: 8 }} />
          <LoadingSkeleton width={80} height={32} borderRadius="full" style={{ marginRight: 8 }} />
          <LoadingSkeleton width={80} height={32} borderRadius="full" />
        </View>
      </View>
    </View>
  );
}

export function ListItemSkeleton() {
  return (
    <View style={styles.listItem}>
      <LoadingSkeleton width={48} height={48} borderRadius="full" />
      <View style={styles.listContent}>
        <LoadingSkeleton width="60%" height={16} borderRadius="sm" />
        <LoadingSkeleton width="80%" height={14} borderRadius="sm" style={{ marginTop: 8 }} />
      </View>
    </View>
  );
}

export function ChatMessageSkeleton() {
  return (
    <View style={styles.chatMessage}>
      <LoadingSkeleton width={32} height={32} borderRadius="full" />
      <View style={styles.messageBubble}>
        <LoadingSkeleton width={200} height={16} borderRadius="sm" />
        <LoadingSkeleton width={150} height={14} borderRadius="sm" style={{ marginTop: 4 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: colors.neutral[200],
  },
  profileCard: {
    padding: 16,
  },
  profileInfo: {
    marginTop: 16,
  },
  row: {
    flexDirection: 'row',
    marginTop: 12,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  listContent: {
    flex: 1,
    marginLeft: 12,
  },
  chatMessage: {
    flexDirection: 'row',
    padding: 16,
  },
  messageBubble: {
    flex: 1,
    marginLeft: 8,
  },
});
