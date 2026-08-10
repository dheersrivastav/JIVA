import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useOnboardingStore } from '@/store/onboarding.store';

export default function BasicInfo() {
  const router = useRouter();
  const { data, updateData } = useOnboardingStore();
  
  // Separate date fields
  const [month, setMonth] = useState('');
  const [day, setDay] = useState('');
  const [year, setYear] = useState('');
  
  // Refs for auto-focus
  const dayRef = useRef<TextInput>(null);
  const yearRef = useRef<TextInput>(null);

  useEffect(() => {
    useOnboardingStore.setState({ currentStep: 1 });
  }, []);

  const handleMonthChange = (value: string) => {
    // Only allow numbers
    const numbers = value.replace(/[^0-9]/g, '');
    
    if (numbers.length <= 2) {
      setMonth(numbers);
      
      // Auto-focus to day when month is complete
      if (numbers.length === 2) {
        const monthNum = parseInt(numbers);
        if (monthNum >= 1 && monthNum <= 12) {
          dayRef.current?.focus();
        }
      }
    }
  };

  const handleDayChange = (value: string) => {
    const numbers = value.replace(/[^0-9]/g, '');
    
    if (numbers.length <= 2) {
      setDay(numbers);
      
      // Auto-focus to year when day is complete
      if (numbers.length === 2) {
        const dayNum = parseInt(numbers);
        if (dayNum >= 1 && dayNum <= 31) {
          yearRef.current?.focus();
        }
      }
    }
  };

  const handleYearChange = (value: string) => {
    const numbers = value.replace(/[^0-9]/g, '');
    
    if (numbers.length <= 4) {
      setYear(numbers);
    }
  };

  const handleContinue = () => {
    if (!data.displayName.trim()) {
      Alert.alert('Required', 'Please enter your name');
      return;
    }
    
    if (!month || !day || !year) {
      Alert.alert('Required', 'Please enter your complete date of birth');
      return;
    }

    const monthNum = parseInt(month);
    const dayNum = parseInt(day);
    const yearNum = parseInt(year);

    // Validate ranges
    if (monthNum < 1 || monthNum > 12) {
      Alert.alert('Invalid Month', 'Month must be between 01 and 12');
      return;
    }

    if (dayNum < 1 || dayNum > 31) {
      Alert.alert('Invalid Day', 'Day must be between 01 and 31');
      return;
    }

    if (yearNum < 1900 || yearNum > new Date().getFullYear()) {
      Alert.alert('Invalid Year', 'Please enter a valid year');
      return;
    }

    // Calculate age
    const birthDate = new Date(yearNum, monthNum - 1, dayNum);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    if (age < 18) {
      Alert.alert('Age Requirement', 'You must be at least 18 years old');
      return;
    }

    // Convert to YYYY-MM-DD format for storage
    const paddedMonth = monthNum.toString().padStart(2, '0');
    const paddedDay = dayNum.toString().padStart(2, '0');
    const isoDate = `${yearNum}-${paddedMonth}-${paddedDay}`;
    
    // Update with proper format for database
    updateData({ dateOfBirth: isoDate });
    
    // Navigate to next step
    router.push('./gender');
  };

  return (
    <View style={styles.container}>
      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { width: '14%' }]} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.step}>Step 1 of 7</Text>
        <Text style={styles.title}>What's your name?</Text>
        <Text style={styles.subtitle}>
          This is how you'll appear on ZIVA
        </Text>

        <Input
          label="First Name"
          placeholder="Enter your first name"
          value={data.displayName}
          onChangeText={(value) => updateData({ displayName: value })}
          autoCapitalize="words"
        />

        <View style={styles.dateContainer}>
          <Text style={styles.dateLabel}>Date of Birth</Text>
          <View style={styles.dateInputRow}>
            <View style={styles.dateBox}>
              <TextInput
                style={styles.dateInput}
                placeholder="MM"
                placeholderTextColor="#9ca3af"
                value={month}
                onChangeText={handleMonthChange}
                keyboardType="number-pad"
                maxLength={2}
                returnKeyType="next"
              />
            </View>
            
            <Text style={styles.dateSeparator}>/</Text>
            
            <View style={styles.dateBox}>
              <TextInput
                ref={dayRef}
                style={styles.dateInput}
                placeholder="DD"
                placeholderTextColor="#9ca3af"
                value={day}
                onChangeText={handleDayChange}
                keyboardType="number-pad"
                maxLength={2}
                returnKeyType="next"
              />
            </View>
            
            <Text style={styles.dateSeparator}>/</Text>
            
            <View style={[styles.dateBox, styles.yearBox]}>
              <TextInput
                ref={yearRef}
                style={styles.dateInput}
                placeholder="YYYY"
                placeholderTextColor="#9ca3af"
                value={year}
                onChangeText={handleYearChange}
                keyboardType="number-pad"
                maxLength={4}
                returnKeyType="done"
              />
            </View>
          </View>
        </View>

        <Text style={styles.hint}>
          You must be 18+ to use this app
        </Text>
      </ScrollView>

      <View style={styles.footer}>
        <Button size="lg" onPress={handleContinue}>
          Continue
        </Button>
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
  hint: {
    fontSize: 14,
    color: '#737373',
    marginTop: 16,
    lineHeight: 20,
  },
  dateContainer: {
    marginBottom: 20,
  },
  dateLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#171717',
    marginBottom: 12,
  },
  dateInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dateBox: {
    flex: 1,
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 12,
  },
  yearBox: {
    flex: 1.5, // Wider for 4 digits
  },
  dateInput: {
    fontSize: 16,
    fontWeight: '600',
    color: '#171717',
    textAlign: 'center',
  },
  dateSeparator: {
    fontSize: 20,
    fontWeight: '500',
    color: '#9ca3af',
  },
  footer: {
    padding: 24,
    paddingBottom: 32,
  },
});
