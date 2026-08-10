import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { useOnboardingStore } from '@/store/onboarding.store';

const GENDER_PREFERENCES = ['Women', 'Men', 'Non-binary', 'Everyone'];
const LOOKING_FOR_OPTIONS = ['Dating', 'Relationship', 'Friends', 'Networking', 'Open to Anything'];

export default function Preferences() {
  const router = useRouter();
  const { data, updateData } = useOnboardingStore();
  const [ageMin, setAgeMin] = useState(data.ageMin);
  const [ageMax, setAgeMax] = useState(data.ageMax);
  const [distance, setDistance] = useState(data.distanceMaxMiles);

  useEffect(() => {
    useOnboardingStore.setState({ currentStep: 6 });
  }, []);

  const toggleGenderPreference = (gender: string) => {
    const current = data.genderPreferences || [];
    
    if (gender === 'Everyone') {
      // Toggle everyone
      if (current.includes('Everyone')) {
        updateData({ genderPreferences: [] });
      } else {
        updateData({ genderPreferences: ['Everyone'] });
      }
    } else {
      // Remove "Everyone" if selecting specific genders
      let newPrefs = current.filter(g => g !== 'Everyone');
      
      if (newPrefs.includes(gender)) {
        newPrefs = newPrefs.filter(g => g !== gender);
      } else {
        newPrefs = [...newPrefs, gender];
      }
      
      updateData({ genderPreferences: newPrefs });
    }
  };

  const toggleLookingFor = (option: string) => {
    const current = data.lookingFor || [];
    
    if (current.includes(option)) {
      updateData({ lookingFor: current.filter(o => o !== option) });
    } else {
      updateData({ lookingFor: [...current, option] });
    }
  };

  const adjustAge = (type: 'min' | 'max', direction: 'up' | 'down') => {
    if (type === 'min') {
      const newMin = direction === 'up' 
        ? Math.min(ageMin + 1, ageMax - 1, 100)
        : Math.max(ageMin - 1, 18);
      setAgeMin(newMin);
      updateData({ ageMin: newMin });
    } else {
      const newMax = direction === 'up'
        ? Math.min(ageMax + 1, 100)
        : Math.max(ageMax - 1, ageMin + 1, 18);
      setAgeMax(newMax);
      updateData({ ageMax: newMax });
    }
  };

  const adjustDistance = (direction: 'up' | 'down') => {
    const newDistance = direction === 'up'
      ? Math.min(distance + 5, 100)
      : Math.max(distance - 5, 5);
    setDistance(newDistance);
    updateData({ distanceMaxMiles: newDistance });
  };

  const handleContinue = () => {
    if (!data.genderPreferences || data.genderPreferences.length === 0) {
      Alert.alert('Required', 'Please select who you want to meet');
      return;
    }

    if (!data.lookingFor || data.lookingFor.length === 0) {
      Alert.alert('Required', 'Please select what you\'re looking for');
      return;
    }
    
    router.push('/(onboarding)/complete');
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <View style={styles.container}>
      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { width: '85%' }]} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.step}>Step 6 of 7</Text>
        <Text style={styles.title}>Dating preferences</Text>
        <Text style={styles.subtitle}>
          Help us find the right matches for you
        </Text>

        {/* Gender Preferences */}
        <Text style={styles.sectionTitle}>I want to meet</Text>
        <View style={styles.optionsContainer}>
          {GENDER_PREFERENCES.map((gender) => (
            <TouchableOpacity
              key={gender}
              style={[
                styles.optionButton,
                data.genderPreferences?.includes(gender) && styles.optionButtonSelected
              ]}
              onPress={() => toggleGenderPreference(gender)}
            >
              <Text
                style={[
                  styles.optionText,
                  data.genderPreferences?.includes(gender) && styles.optionTextSelected
                ]}
              >
                {gender}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Age Range */}
        <Text style={[styles.sectionTitle, { marginTop: 32 }]}>Age range</Text>
        <View style={styles.rangeContainer}>
          <View style={styles.rangeControl}>
            <Text style={styles.rangeLabel}>Min</Text>
            <View style={styles.rangeButtons}>
              <TouchableOpacity 
                style={styles.rangeButton}
                onPress={() => adjustAge('min', 'down')}
              >
                <Text style={styles.rangeButtonText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.rangeValue}>{ageMin}</Text>
              <TouchableOpacity 
                style={styles.rangeButton}
                onPress={() => adjustAge('min', 'up')}
              >
                <Text style={styles.rangeButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.rangeControl}>
            <Text style={styles.rangeLabel}>Max</Text>
            <View style={styles.rangeButtons}>
              <TouchableOpacity 
                style={styles.rangeButton}
                onPress={() => adjustAge('max', 'down')}
              >
                <Text style={styles.rangeButtonText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.rangeValue}>{ageMax}</Text>
              <TouchableOpacity 
                style={styles.rangeButton}
                onPress={() => adjustAge('max', 'up')}
              >
                <Text style={styles.rangeButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Distance */}
        <Text style={[styles.sectionTitle, { marginTop: 32 }]}>Maximum distance</Text>
        <View style={styles.distanceContainer}>
          <TouchableOpacity 
            style={styles.rangeButton}
            onPress={() => adjustDistance('down')}
          >
            <Text style={styles.rangeButtonText}>-</Text>
          </TouchableOpacity>
          <Text style={styles.distanceValue}>{distance} miles</Text>
          <TouchableOpacity 
            style={styles.rangeButton}
            onPress={() => adjustDistance('up')}
          >
            <Text style={styles.rangeButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        {/* Looking For */}
        <Text style={[styles.sectionTitle, { marginTop: 32 }]}>I'm looking for</Text>
        <View style={styles.optionsContainer}>
          {LOOKING_FOR_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option}
              style={[
                styles.optionButton,
                data.lookingFor?.includes(option) && styles.optionButtonSelected
              ]}
              onPress={() => toggleLookingFor(option)}
            >
              <Text
                style={[
                  styles.optionText,
                  data.lookingFor?.includes(option) && styles.optionTextSelected
                ]}
              >
                {option}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 24 }} />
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
    marginBottom: 32,
    lineHeight: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#171717',
    marginBottom: 16,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  optionButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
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
  rangeContainer: {
    flexDirection: 'row',
    gap: 16,
  },
  rangeControl: {
    flex: 1,
    backgroundColor: '#f9fafb',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  rangeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#737373',
    marginBottom: 12,
  },
  rangeButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rangeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E94B98',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rangeButtonText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#ffffff',
  },
  rangeValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#171717',
  },
  distanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f9fafb',
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    gap: 24,
  },
  distanceValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#171717',
    minWidth: 120,
    textAlign: 'center',
  },
  footer: {
    padding: 24,
    paddingBottom: 32,
  },
  buttonRow: {
    flexDirection: 'row',
  },
});
