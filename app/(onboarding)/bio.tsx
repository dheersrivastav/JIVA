import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { useOnboardingStore } from '@/store/onboarding.store';

export default function Bio() {
  const router = useRouter();
  const { data, updateData } = useOnboardingStore();
  const [charCount, setCharCount] = useState(data.bio.length);

  useEffect(() => {
    useOnboardingStore.setState({ currentStep: 4 });
  }, []);

  const handleBioChange = (text: string) => {
    if (text.length <= 500) {
      updateData({ bio: text });
      setCharCount(text.length);
    }
  };

  const handleContinue = () => {
    // Bio is now optional, but if provided must be at least 20 chars
    if (data.bio.trim() && data.bio.trim().length < 20) {
      Alert.alert('Too Short', 'Please write at least 20 characters or skip this step');
      return;
    }
    
    router.push('./interests');
  };

  const handleSkip = () => {
    updateData({ bio: '' });
    router.push('./interests');
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <View style={styles.container}>
      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { width: '57%' }]} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.step}>Step 4 of 7</Text>
        <Text style={styles.title}>About me</Text>
        <Text style={styles.subtitle}>
          Share what makes you unique (optional - you can add this later)
        </Text>

        <View style={styles.textAreaContainer}>
          <TextInput
            style={styles.textArea}
            placeholder="Tell us about yourself, your interests, what makes you unique..."
            placeholderTextColor="#a3a3a3"
            multiline
            numberOfLines={8}
            maxLength={500}
            value={data.bio}
            onChangeText={handleBioChange}
            textAlignVertical="top"
          />
          <Text style={styles.charCount}>{charCount}/500</Text>
        </View>

        <View style={styles.examplesBox}>
          <Text style={styles.examplesTitle}>💡 Examples</Text>
          <Text style={styles.exampleText}>
            "Coffee addict ☕ and weekend hiker 🥾. Love trying new restaurants and having deep conversations about random topics. Looking for someone to explore the city with!"
          </Text>
          <Text style={[styles.exampleText, { marginTop: 12 }]}>
            "Software engineer by day, amateur chef by night 👨‍🍳. I speak three languages and I'm learning a fourth. Let's grab drinks and practice our terrible Spanish together 🇪🇸"
          </Text>
        </View>

        <View style={styles.tipBox}>
          <Text style={styles.tipTitle}>✍️ Bio Tips</Text>
          <Text style={styles.tipText}>• Be specific about your interests and hobbies</Text>
          <Text style={styles.tipText}>• Share what makes you unique</Text>
          <Text style={styles.tipText}>• Keep it positive and authentic</Text>
          <Text style={styles.tipText}>• Give people something to start a conversation about</Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.buttonRow}>
          <Button
            variant="outline"
            size="lg"
            onPress={handleBack}
            style={{ flex: 1, marginRight: 12 }}
          >
            Back
          </Button>
          <Button
            variant="ghost"
            size="lg"
            onPress={handleSkip}
            style={{ flex: 1, marginRight: 12 }}
          >
            Skip
          </Button>
          <Button
            size="lg"
            onPress={handleContinue}
            style={{ flex: 1 }}
          >
            Continue
          </Button>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  progressContainer: {
    height: 4,
    backgroundColor: '#e5e5e5',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#E94B98',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  step: {
    fontSize: 14,
    color: '#737373',
    marginBottom: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#171717',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#737373',
    marginBottom: 24,
    lineHeight: 24,
  },
  textAreaContainer: {
    marginBottom: 24,
  },
  textArea: {
    backgroundColor: '#f9fafb',
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
    color: '#171717',
    minHeight: 160,
  },
  charCount: {
    fontSize: 14,
    color: '#737373',
    textAlign: 'right',
    marginTop: 8,
  },
  examplesBox: {
    backgroundColor: '#fef3c7',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#fde68a',
    marginBottom: 16,
  },
  examplesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#92400e',
    marginBottom: 12,
  },
  exampleText: {
    fontSize: 14,
    color: '#78350f',
    lineHeight: 20,
    fontStyle: 'italic',
  },
  tipBox: {
    backgroundColor: '#f0fdf4',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    marginBottom: 24,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#166534',
    marginBottom: 8,
  },
  tipText: {
    fontSize: 14,
    color: '#15803d',
    lineHeight: 20,
    marginBottom: 4,
  },
  footer: {
    padding: 24,
    paddingBottom: 32,
  },
  buttonRow: {
    flexDirection: 'row',
  },
});
