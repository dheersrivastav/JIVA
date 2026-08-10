import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Button } from '@/components/ui/Button';
import { useOnboardingStore } from '@/store/onboarding.store';

export default function Photos() {
  const router = useRouter();
  const { data, updateData } = useOnboardingStore();
  const [localPhotos, setLocalPhotos] = useState<string[]>(data.photos || []);

  useEffect(() => {
    useOnboardingStore.setState({ currentStep: 3 });
  }, []);

  const requestPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'We need permission to access your photos. Please enable it in your device settings.'
      );
      return false;
    }
    return true;
  };

  const pickImage = async () => {
    if (localPhotos.length >= 6) {
      Alert.alert('Maximum Reached', 'You can upload up to 6 photos');
      return;
    }

    const hasPermission = await requestPermission();
    if (!hasPermission) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const newPhotos = [...localPhotos, result.assets[0].uri];
      setLocalPhotos(newPhotos);
      updateData({ photos: newPhotos });
    }
  };

  const removePhoto = (index: number) => {
    const newPhotos = localPhotos.filter((_, i) => i !== index);
    setLocalPhotos(newPhotos);
    updateData({ photos: newPhotos });
  };

  const handleContinue = () => {
    if (localPhotos.length < 2) {
      Alert.alert('More Photos Needed', 'Please add at least 2 photos to continue');
      return;
    }
    
    router.push('/bio' as any);
  };

  const handleBack = () => {
    router.back();
  };

  const renderPhotoSlot = (index: number) => {
    const hasPhoto = localPhotos[index];

    return (
      <TouchableOpacity
        key={index}
        style={[styles.photoSlot, index === 0 && styles.primaryPhotoSlot]}
        onPress={hasPhoto ? () => removePhoto(index) : pickImage}
      >
        {hasPhoto ? (
          <>
            <Image source={{ uri: localPhotos[index] }} style={styles.photo} />
            {index === 0 && (
              <View style={styles.primaryBadge}>
                <Text style={styles.primaryBadgeText}>Primary</Text>
              </View>
            )}
            <View style={styles.removeButton}>
              <Text style={styles.removeButtonText}>✕</Text>
            </View>
          </>
        ) : (
          <View style={styles.emptySlot}>
            <Text style={styles.plusIcon}>+</Text>
            {index === 0 && (
              <Text style={styles.emptySlotText}>Add Primary Photo</Text>
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { width: '42%' }]} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.step}>Step 3 of 7</Text>
        <Text style={styles.title}>Add your photos</Text>
        <Text style={styles.subtitle}>
          Upload at least 2 photos. Your first photo will be your primary photo.
        </Text>

        <View style={styles.photosGrid}>
          {[0, 1, 2, 3, 4, 5].map(renderPhotoSlot)}
        </View>

        <View style={styles.tipBox}>
          <Text style={styles.tipTitle}>📸 Photo Tips</Text>
          <Text style={styles.tipText}>• Use recent, clear photos of yourself</Text>
          <Text style={styles.tipText}>• Show your face clearly in your primary photo</Text>
          <Text style={styles.tipText}>• Add variety - different settings and activities</Text>
          <Text style={styles.tipText}>• Avoid group photos where you're hard to identify</Text>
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
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  photoSlot: {
    width: '48%',
    aspectRatio: 3 / 4,
    borderRadius: 16,
    overflow: 'hidden',
  },
  primaryPhotoSlot: {
    width: '100%',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  emptySlot: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f5f5f5',
    borderWidth: 2,
    borderColor: '#e5e5e5',
    borderStyle: 'dashed',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plusIcon: {
    fontSize: 48,
    color: '#a3a3a3',
    fontWeight: '300',
  },
  emptySlotText: {
    fontSize: 14,
    color: '#737373',
    marginTop: 8,
  },
  primaryBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: '#E94B98',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  primaryBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
  },
  removeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    fontSize: 18,
    color: '#ffffff',
    fontWeight: '600',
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
