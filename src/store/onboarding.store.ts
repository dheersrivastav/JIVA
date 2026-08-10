import { create } from 'zustand';

export interface OnboardingData {
  // Step 1: Basic Info
  displayName: string;
  dateOfBirth: string;
  
  // Step 2: Gender & Pronouns
  genderIdentity: string;
  pronouns: string;
  
  // Step 3: Photos (will be stored as storage paths)
  photos: string[];
  
  // Step 4: Bio
  bio: string;
  
  // Step 5: Interests
  interests: string[];
  
  // Step 6: Dating Preferences
  ageMin: number;
  ageMax: number;
  distanceMaxMiles: number;
  genderPreferences: string[];
  lookingFor: string[];
  
  // Step 7: Location (will be set from device)
  location: {
    latitude: number;
    longitude: number;
    city: string;
    country: string;
  } | null;
}

interface OnboardingState {
  currentStep: number;
  data: OnboardingData;
  updateData: (updates: Partial<OnboardingData>) => void;
  nextStep: () => void;
  previousStep: () => void;
  reset: () => void;
}

const initialData: OnboardingData = {
  displayName: '',
  dateOfBirth: '',
  genderIdentity: '',
  pronouns: '',
  photos: [],
  bio: '',
  interests: [],
  ageMin: 18,
  ageMax: 35,
  distanceMaxMiles: 25,
  genderPreferences: [],
  lookingFor: [],
  location: null,
};

export const useOnboardingStore = create<OnboardingState>((set) => ({
  currentStep: 1,
  data: initialData,
  
  updateData: (updates) => 
    set((state) => ({
      data: { ...state.data, ...updates }
    })),
  
  nextStep: () => 
    set((state) => ({
      currentStep: Math.min(state.currentStep + 1, 7)
    })),
  
  previousStep: () => 
    set((state) => ({
      currentStep: Math.max(state.currentStep - 1, 1)
    })),
  
  reset: () => 
    set({
      currentStep: 1,
      data: initialData
    }),
}));
