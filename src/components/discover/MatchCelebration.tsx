import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Modal } from '@/components/ui';
import { colors } from '@/constants/colors';
import { spacing, borderRadius, shadows } from '@/constants/designSystem';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface MatchCelebrationProps {
  visible: boolean;
  currentUserPhoto?: string;
  matchedUserPhoto?: string;
  matchedUserName: string;
  onSendMessage: () => void;
  onKeepDiscovering: () => void;
}

export function MatchCelebration({
  visible,
  currentUserPhoto,
  matchedUserPhoto,
  matchedUserName,
  onSendMessage,
  onKeepDiscovering,
}: MatchCelebrationProps) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const photoLeftAnim = useRef(new Animated.Value(-200)).current;
  const photoRightAnim = useRef(new Animated.Value(200)).current;
  const buttonsAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Reset animations
      scaleAnim.setValue(0);
      photoLeftAnim.setValue(-200);
      photoRightAnim.setValue(200);
      buttonsAnim.setValue(0);

      // Start animation sequence
      Animated.sequence([
        // Scale in the text
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        // Slide in photos
        Animated.parallel([
          Animated.spring(photoLeftAnim, {
            toValue: 0,
            tension: 50,
            friction: 7,
            useNativeDriver: true,
          }),
          Animated.spring(photoRightAnim, {
            toValue: 0,
            tension: 50,
            friction: 7,
            useNativeDriver: true,
          }),
        ]),
        // Fade in buttons
        Animated.timing(buttonsAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Modal visible={visible} onClose={onKeepDiscovering}>
      <LinearGradient
        colors={['#E94B98', '#FF6B6B', '#00BFA6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        {/* Match Text */}
        <Animated.View
          style={[
            styles.textContainer,
            {
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <Text style={styles.matchText}>IT'S A MATCH!</Text>
          <Text style={styles.subtitle}>
            You and {matchedUserName} like each other
          </Text>
        </Animated.View>

        {/* Profile Photos */}
        <View style={styles.photosContainer}>
          <Animated.View
            style={[
              styles.photoWrapper,
              {
                transform: [{ translateX: photoLeftAnim }],
              },
            ]}
          >
            <View style={styles.photoContainer}>
              {currentUserPhoto ? (
                <Image
                  source={{ uri: currentUserPhoto }}
                  style={styles.photo}
                  resizeMode="cover"
                />
              ) : (
                <View style={[styles.photo, styles.photoPlaceholder]}>
                  <Text style={styles.placeholderText}>You</Text>
                </View>
              )}
            </View>
          </Animated.View>

          <View style={styles.heartContainer}>
            <Text style={styles.heart}>💗</Text>
          </View>

          <Animated.View
            style={[
              styles.photoWrapper,
              {
                transform: [{ translateX: photoRightAnim }],
              },
            ]}
          >
            <View style={styles.photoContainer}>
              {matchedUserPhoto ? (
                <Image
                  source={{ uri: matchedUserPhoto }}
                  style={styles.photo}
                  resizeMode="cover"
                />
              ) : (
                <View style={[styles.photo, styles.photoPlaceholder]}>
                  <Text style={styles.placeholderText}>
                    {matchedUserName.charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
            </View>
          </Animated.View>
        </View>

        {/* Action Buttons */}
        <Animated.View
          style={[
            styles.buttonsContainer,
            {
              opacity: buttonsAnim,
            },
          ]}
        >
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={onSendMessage}
            activeOpacity={0.8}
          >
            <Text style={styles.primaryButtonText}>Send Message</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={onKeepDiscovering}
            activeOpacity={0.8}
          >
            <Text style={styles.secondaryButtonText}>Keep Discovering</Text>
          </TouchableOpacity>
        </Animated.View>
      </LinearGradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  matchText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: spacing.md,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 18,
    color: '#ffffff',
    textAlign: 'center',
    opacity: 0.95,
  },
  photosContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 60,
  },
  photoWrapper: {
    marginHorizontal: spacing.sm,
  },
  photoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: '#ffffff',
    overflow: 'hidden',
    backgroundColor: '#ffffff',
    ...shadows.large,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  photoPlaceholder: {
    backgroundColor: colors.primary[500],
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  heartContainer: {
    marginHorizontal: spacing.md,
  },
  heart: {
    fontSize: 40,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  buttonsContainer: {
    width: '100%',
    maxWidth: 320,
  },
  primaryButton: {
    backgroundColor: '#ffffff',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: borderRadius['2xl'],
    marginBottom: spacing.md,
    ...shadows.medium,
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.primary[500],
    textAlign: 'center',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: borderRadius['2xl'],
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    textAlign: 'center',
  },
});
