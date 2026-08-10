import { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { useOnboardingStore } from '@/store/onboarding.store';

const INTEREST_CATEGORIES = {
  'Activities': ['Hiking', 'Yoga', 'Running', 'Cycling', 'Swimming', 'Dancing', 'Gym', 'Rock Climbing'],
  'Food & Drink': ['Cooking', 'Wine', 'Coffee', 'Craft Beer', 'Foodie', 'Baking', 'Vegan', 'BBQ'],
  'Entertainment': ['Movies', 'Netflix', 'Gaming', 'Board Games', 'Music', 'Concerts', 'Theater', 'Comedy'],
  'Creative': ['Photography', 'Art', 'Writing', 'Music Production', 'Drawing', 'Crafts', 'Fashion', 'Design'],
  'Intellectual': ['Reading', 'Politics', 'Philosophy', 'Science', 'History', 'Podcasts', 'Languages', 'Learning'],
  'Social': ['Volunteering', 'Activism', 'Networking', 'Parties', 'Karaoke', 'Trivia', 'Social Justice', 'Community'],
  'Travel': ['Travel', 'Road Trips', 'Backpacking', 'Beach', 'Mountains', 'Camping', 'Adventure', 'Culture'],
  'Pets': ['Dogs', 'Cats', 'Pet Lover', 'Animal Rights', 'Wildlife'],
  'Other': ['Astrology', 'Meditation', 'Sustainability', 'Entrepreneurship', 'Tech', 'Sports', 'Nature', 'DIY'],
};

export default function Interests() {
  const router = useRouter();
  const { data, updateData } = useOnboardingStore();

  useEffect(() => {
    useOnboardingStore.setState({ currentStep: 5 });
  }, []);

  const toggleInterest = (interest: string) => {
    const currentInterests = data.interests || [];
    
    if (currentInterests.includes(interest)) {
      // Remove interest
      updateData({ interests: currentInterests.filter(i => i !== interest) });
    } else {
      // Add interest (max 10)
      if (currentInterests.length >= 10) {
        Alert.alert('Maximum Reached', 'You can select up to 10 interests');
        return;
      }
      updateData({ interests: [...currentInterests, interest] });
    }
  };

  const handleContinue = () => {
    // Interests now optional, but recommend at least 3
    if (data.interests && data.interests.length > 0 && data.interests.length < 3) {
      Alert.alert('Add More?', 'We recommend adding at least 3 interests for better matches', [
        { text: 'Add More', style: 'cancel' },
        { text: 'Continue Anyway', onPress: () => router.push('./preferences') }
      ]);
      return;
    }
    
    router.push('./preferences');
  };

  const handleSkip = () => {
    updateData({ interests: [] });
    router.push('./preferences');
  };

  const handleBack = () => {
    router.back();
  };

  const isSelected = (interest: string) => {
    return data.interests?.includes(interest) || false;
  };

  return (
    <View style={styles.container}>
      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { width: '71%' }]} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.step}>Step 5 of 7</Text>
        <Text style={styles.title}>Your interests</Text>
        <Text style={styles.subtitle}>
          Select interests that match your personality (optional - can add later)
        </Text>

        <View style={styles.selectionCounter}>
          <Text style={styles.counterText}>
            {data.interests?.length || 0} / 10 selected
          </Text>
        </View>

        {Object.entries(INTEREST_CATEGORIES).map(([category, interests]) => (
          <View key={category} style={styles.categorySection}>
            <Text style={styles.categoryTitle}>{category}</Text>
            <View style={styles.interestsContainer}>
              {interests.map((interest) => (
                <TouchableOpacity
                  key={interest}
                  style={[
                    styles.interestButton,
                    isSelected(interest) && styles.interestButtonSelected
                  ]}
                  onPress={() => toggleInterest(interest)}
                >
                  <Text
                    style={[
                      styles.interestText,
                      isSelected(interest) && styles.interestTextSelected
                    ]}
                  >
                    {interest}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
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
    marginBottom: 16,
    lineHeight: 24,
  },
  selectionCounter: {
    backgroundColor: '#f3f4f6',
    padding: 12,
    borderRadius: 8,
    marginBottom: 24,
  },
  counterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4b5563',
    textAlign: 'center',
  },
  categorySection: {
    marginBottom: 24,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#171717',
    marginBottom: 12,
  },
  interestsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  interestButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#e5e5e5',
    backgroundColor: '#ffffff',
  },
  interestButtonSelected: {
    borderColor: '#E94B98',
    backgroundColor: '#f5f3ff',
  },
  interestText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#737373',
  },
  interestTextSelected: {
    color: '#E94B98',
    fontWeight: '600',
  },
  footer: {
    padding: 24,
    paddingBottom: 32,
  },
  buttonRow: {
    flexDirection: 'row',
  },
});
