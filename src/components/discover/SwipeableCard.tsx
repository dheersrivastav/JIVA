import React from 'react';
import { View, Text, StyleSheet, Image, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import type { Profile } from '@/types/database.types';
import { shadows } from '@/constants/designSystem';
import { colors } from '@/constants/colors';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.3;
const ROTATION_ANGLE = 15;

interface SwipeableCardProps {
  profile: Profile;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  onSwipeUp: () => void;
  calculateAge: (dateOfBirth: string) => number;
  isTop?: boolean;
}

export function SwipeableCard({
  profile,
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  calculateAge,
  isTop = true,
}: SwipeableCardProps) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  const age = calculateAge(profile.date_of_birth);
  const profilePhotos = profile.photos || [];
  const primaryPhoto = profilePhotos[0] || 'https://via.placeholder.com/400x600?text=No+Photo';

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      if (!isTop) return;
      
      translateX.value = event.translationX;
      translateY.value = event.translationY;
    })
    .onEnd((event) => {
      if (!isTop) return;

      const velocity = event.velocityX;
      const absVelocityX = Math.abs(velocity);
      const absTranslateX = Math.abs(translateX.value);

      // Super like (swipe up)
      if (translateY.value < -150) {
        translateY.value = withSpring(-SCREEN_HEIGHT, {}, () => {
          runOnJS(onSwipeUp)();
        });
        translateX.value = withSpring(0);
        return;
      }

      // Swipe right (like)
      if (translateX.value > SWIPE_THRESHOLD || (velocity > 500 && translateX.value > 50)) {
        translateX.value = withSpring(SCREEN_WIDTH * 1.5, {
          velocity: absVelocityX,
        }, () => {
          runOnJS(onSwipeRight)();
        });
        return;
      }

      // Swipe left (pass)
      if (translateX.value < -SWIPE_THRESHOLD || (velocity < -500 && translateX.value < -50)) {
        translateX.value = withSpring(-SCREEN_WIDTH * 1.5, {
          velocity: absVelocityX,
        }, () => {
          runOnJS(onSwipeLeft)();
        });
        return;
      }

      // Return to center
      translateX.value = withSpring(0);
      translateY.value = withSpring(0);
    });

  const animatedCardStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
      [-ROTATION_ANGLE, 0, ROTATION_ANGLE],
      Extrapolate.CLAMP
    );

    const opacity = isTop ? 1 : 0.5;

    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
      opacity: withTiming(opacity),
    };
  });

  const likeOpacityStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [0, SWIPE_THRESHOLD],
      [0, 1],
      Extrapolate.CLAMP
    );

    return { opacity };
  });

  const nopeOpacityStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [-SWIPE_THRESHOLD, 0],
      [1, 0],
      Extrapolate.CLAMP
    );

    return { opacity };
  });

  const superLikeOpacityStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateY.value,
      [-150, 0],
      [1, 0],
      Extrapolate.CLAMP
    );

    return { opacity };
  });

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[styles.card, animatedCardStyle]}>
        {/* Card Image */}
        <Image
          source={{ uri: primaryPhoto }}
          style={styles.cardImage}
          resizeMode="cover"
        />

        {/* Like Indicator */}
        <Animated.View style={[styles.indicator, styles.likeIndicator, likeOpacityStyle]}>
          <Text style={styles.indicatorText}>LIKE</Text>
        </Animated.View>

        {/* Nope Indicator */}
        <Animated.View style={[styles.indicator, styles.nopeIndicator, nopeOpacityStyle]}>
          <Text style={styles.indicatorText}>NOPE</Text>
        </Animated.View>

        {/* Super Like Indicator */}
        <Animated.View style={[styles.indicator, styles.superLikeIndicator, superLikeOpacityStyle]}>
          <Text style={styles.indicatorText}>SUPER LIKE</Text>
        </Animated.View>

        {/* Card Gradient & Info */}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.8)']}
          style={styles.cardGradient}
        >
          <View style={styles.cardInfo}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardName}>
                {profile.display_name}, {age}
              </Text>
              <Text style={styles.cardDistance}>
                {profile.city || 'Nearby'}
              </Text>
            </View>

            {profile.bio && (
              <Text style={styles.cardBio} numberOfLines={2}>
                {profile.bio}
              </Text>
            )}

            {profile.interests && profile.interests.length > 0 && (
              <View style={styles.interestsContainer}>
                {profile.interests.slice(0, 3).map((interest: string, index: number) => (
                  <View key={index} style={styles.interestPill}>
                    <Text style={styles.interestText}>{interest}</Text>
                  </View>
                ))}
                {profile.interests.length > 3 && (
                  <View style={styles.interestPill}>
                    <Text style={styles.interestText}>
                      +{profile.interests.length - 3}
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>
        </LinearGradient>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  card: {
    width: SCREEN_WIDTH - 32,
    height: SCREEN_HEIGHT * 0.65,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#ffffff',
    position: 'absolute',
    ...shadows.large,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  indicator: {
    position: 'absolute',
    top: 50,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 4,
  },
  likeIndicator: {
    right: 30,
    borderColor: colors.secondary[500],
    transform: [{ rotate: '20deg' }],
  },
  nopeIndicator: {
    left: 30,
    borderColor: '#FF6B6B',
    transform: [{ rotate: '-20deg' }],
  },
  superLikeIndicator: {
    top: 100,
    alignSelf: 'center',
    borderColor: colors.accent[500],
  },
  indicatorText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  cardGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
    justifyContent: 'flex-end',
    paddingBottom: 24,
    paddingHorizontal: 24,
  },
  cardInfo: {
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  cardDistance: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  cardBio: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.95)',
    lineHeight: 22,
  },
  interestsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  interestPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  interestText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#ffffff',
  },
});
