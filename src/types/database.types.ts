export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

// Profile type with photos
export type Profile = Database['public']['Tables']['profiles']['Row'] & {
  photos?: string[];
  profile_photos?: Array<{
    id: string;
    storage_path: string;
    position: number;
    is_primary: boolean;
  }>;
};

// Convenience types for inserts and updates
export type ProfileInsert = Database['public']['Tables']['profiles']['Insert'];
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update'];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          user_id: string
          display_name: string
          date_of_birth: string
          gender_identity: string
          pronouns: string | null
          bio: string | null
          city: string | null
          country: string | null
          age_min: number
          age_max: number
          distance_max_miles: number
          gender_preferences: string[]
          looking_for: string[]
          interests: string[]
          is_verified: boolean
          is_active: boolean
          is_complete: boolean
          onboarding_step: number
          subscription_status: string
          last_active_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          display_name: string
          date_of_birth: string
          gender_identity: string
          pronouns?: string | null
          bio?: string | null
          city?: string | null
          country?: string | null
          age_min?: number
          age_max?: number
          distance_max_miles?: number
          gender_preferences: string[]
          looking_for: string[]
          interests?: string[]
          is_verified?: boolean
          is_active?: boolean
          is_complete?: boolean
          onboarding_step?: number
          subscription_status?: string
          last_active_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          display_name?: string
          date_of_birth?: string
          gender_identity?: string
          pronouns?: string | null
          bio?: string | null
          city?: string | null
          country?: string | null
          age_min?: number
          age_max?: number
          distance_max_miles?: number
          gender_preferences?: string[]
          looking_for?: string[]
          interests?: string[]
          is_verified?: boolean
          is_active?: boolean
          is_complete?: boolean
          onboarding_step?: number
          subscription_status?: string
          last_active_at?: string
          created_at?: string
          updated_at?: string
        }
      }
      profile_photos: {
        Row: {
          id: string
          user_id: string
          storage_path: string
          thumbnail_path: string | null
          position: number
          is_primary: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          storage_path: string
          thumbnail_path?: string | null
          position?: number
          is_primary?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          storage_path?: string
          thumbnail_path?: string | null
          position?: number
          is_primary?: boolean
          created_at?: string
        }
      }
    }
  }
}
