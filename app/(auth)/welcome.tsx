import { useState } from 'react';
import { View, Text, StyleSheet, ImageBackground, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function Welcome() {
  const router = useRouter();

  // Beautiful background image (you can replace with your own or add video)
  const backgroundImage = 'https://images.unsplash.com/photo-1522543558187-768b6df7c25c?w=800';

  return (
    <View style={styles.container}>
      {/* Background Image */}
      <ImageBackground
        source={{ uri: backgroundImage }}
        style={styles.backgroundImage}
        blurRadius={2}
      />

      {/* Gradient Overlay */}
      <LinearGradient
        colors={['rgba(168, 85, 247, 0.4)', 'rgba(244, 63, 94, 0.6)', 'rgba(0, 0, 0, 0.8)']}
        style={styles.gradient}
      />

      {/* Content */}
      <View style={styles.content}>
        {/* Top Section - Logo */}
        <View style={styles.topSection}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoIcon}>💜</Text>
            <Text style={styles.appName}>ZIVA</Text>
          </View>
          <Text style={styles.tagline}>
            Real connections.{'\n'}Real people.{'\n'}Real stories.
          </Text>
        </View>

        {/* Bottom Section - Actions */}
        <View style={styles.bottomSection}>
          <Text style={styles.welcomeText}>
            Ready to find your person?
          </Text>

          <Button
            size="lg"
            onPress={() => router.push('/(auth)/signup')}
            style={styles.primaryButton}
          >
            Create Account
          </Button>

          <Button
            variant="outline"
            size="lg"
            onPress={() => router.push('/(auth)/login')}
            style={styles.secondaryButton}
          >
            Sign In
          </Button>

          <Text style={styles.termsText}>
            By signing up, you agree to our{' '}
            <Text style={styles.termsLink}>Terms</Text> and{' '}
            <Text style={styles.termsLink}>Privacy Policy</Text>
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  gradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: 80,
    paddingBottom: 50,
    paddingHorizontal: 32,
  },
  topSection: {
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoIcon: {
    fontSize: 60,
    marginBottom: 12,
  },
  appName: {
    fontSize: 48,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 4,
    fontFamily: 'System',
  },
  tagline: {
    fontSize: 22,
    fontWeight: '600',
    color: '#ffffff',
    textAlign: 'center',
    lineHeight: 32,
    letterSpacing: 0.5,
  },
  bottomSection: {
    gap: 16,
  },
  welcomeText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  primaryButton: {
    width: '100%',
    backgroundColor: '#E94B98',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  secondaryButton: {
    width: '100%',
    backgroundColor: 'transparent',
    borderColor: '#ffffff',
    borderWidth: 2,
  },
  termsText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 18,
  },
  termsLink: {
    color: '#ffffff',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
