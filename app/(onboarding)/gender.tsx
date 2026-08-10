import { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { useOnboardingStore } from '@/store/onboarding.store';

const GENDER_OPTIONS = [
  'Woman',
  'Man',
  'Non-binary',
  'Genderfluid',
  'Agender',
  'Other',
];

const PRONOUN_OPTIONS = [
  'She/Her',
  'He/Him',
  'They/Them',
  'She/They',
  'He/They',
  'Any Pronouns',
  'Ask Me',
];

export default function Gender() {
  const router = useRouter();
  const { data, updateData } = useOnboardingStore();

  useEffect(() => {
    useOnboardingStore.setState({ currentStep: 2 });
  }, []);

  const handleContinue = () => {
    if (!data.genderIdentity) {
      Alert.alert('Required', 'Please select your gender identity');
      return;
    }
    
    router.push('/photos' as any);
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <View style={styles.container}>
      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { width: '28%' }]} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.step}>Step 2 of 7</Text>
        <Text style={styles.title}>I identify as</Text>
        <Text style={styles.subtitle}>
          This will be visible on your profile
        </Text>

        <View style={styles.optionsContainer}>
          {GENDER_OPTIONS.map((gender) => (
            <TouchableOpacity
              key={gender}
              style={[
                styles.optionButton,
                data.genderIdentity === gender && styles.optionButtonSelected
              ]}
              onPress={() => updateData({ genderIdentity: gender })}
            >
              <Text
                style={[
                  styles.optionText,
                  data.genderIdentity === gender && styles.optionTextSelected
                ]}
              >
                {gender}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.title, { marginTop: 40 }]}>My pronouns are</Text>
        <Text style={styles.subtitle}>
          Optional - this will be visible on your profile
        </Text>

        <View style={styles.optionsContainer}>
          {PRONOUN_OPTIONS.map((pronoun) => (
            <TouchableOpacity
              key={pronoun}
              style={[
                styles.optionButton,
                data.pronouns === pronoun && styles.optionButtonSelected
              ]}
              onPress={() => updateData({ pronouns: pronoun })}
            >
              <Text
                style={[
                  styles.optionText,
                  data.pronouns === pronoun && styles.optionTextSelected
                ]}
              >
                {pronoun}
              </Text>
            </TouchableOpacity>
          ))}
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
            size="lg"
            onPress={handleContinue}
            style={{ flex: 2 }}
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
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  optionButton: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#e5e5e5',
    backgroundColor: '#ffffff',
  },
  optionButtonSelected: {
    borderColor: '#E94B98',
    backgroundColor: '#f5f3ff',
  },
  optionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#737373',
  },
  optionTextSelected: {
    color: '#E94B98',
  },
  footer: {
    padding: 24,
    paddingBottom: 32,
  },
  buttonRow: {
    flexDirection: 'row',
  },
});
