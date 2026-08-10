import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { Platform } from 'react-native';

export class AuthService {
  /**
   * Sign up a new user with email and password
   */
  async signUp(email: string, password: string, dateOfBirth?: string) {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase is not configured. Please add your credentials to .env file.');
    }

    // Validate age if provided
    if (dateOfBirth) {
      const age = this.calculateAge(dateOfBirth);
      if (age < 18) {
        throw new Error('You must be at least 18 years old to use this app');
      }
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: dateOfBirth ? {
          date_of_birth: dateOfBirth,
        } : undefined,
        emailRedirectTo: Platform.OS === 'web' 
          ? `${window.location.origin}/auth/callback`
          : undefined,
      },
    });

    if (error) {
      // Provide user-friendly error messages
      if (error.message.includes('already registered')) {
        throw new Error('This email is already registered. Please sign in instead.');
      }
      throw new Error(error.message);
    }

    return data;
  }

  /**
   * Sign in with email and password
   */
  async signIn(email: string, password: string) {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase is not configured. Please add your credentials to .env file.');
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      // Provide user-friendly error messages
      if (error.message.includes('Invalid login credentials')) {
        throw new Error('Invalid email or password. Please try again.');
      }
      if (error.message.includes('Email not confirmed')) {
        throw new Error('Please verify your email address before signing in.');
      }
      throw new Error(error.message);
    }

    return data;
  }

  /**
   * Sign in with Google OAuth
   */
  async signInWithGoogle() {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase is not configured. Please add your credentials to .env file.');
    }

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: Platform.OS === 'web' 
          ? `${window.location.origin}/auth/callback`
          : 'socialconnect://auth/callback',
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  /**
   * Sign out the current user
   */
  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(error.message);
  }

  /**
   * Send password reset email
   */
  async resetPassword(email: string) {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase is not configured. Please add your credentials to .env file.');
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: Platform.OS === 'web' 
        ? `${window.location.origin}/auth/reset-password`
        : 'socialconnect://auth/reset-password',
    });

    if (error) throw new Error(error.message);
  }

  /**
   * Update user password
   */
  async updatePassword(newPassword: string) {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) throw new Error(error.message);
  }

  /**
   * Get current session
   */
  async getSession() {
    const { data: { session }, error } = await supabase.auth.getSession();
    
    if (error) {
      console.error('Error getting session:', error);
      return null;
    }

    return session;
  }

  /**
   * Refresh the current session
   */
  async refreshSession() {
    const { data: { session }, error } = await supabase.auth.refreshSession();
    
    if (error) {
      console.error('Error refreshing session:', error);
      return null;
    }

    return session;
  }

  /**
   * Calculate age from date of birth
   */
  private calculateAge(dateOfBirth: string): number {
    const today = new Date();
    const birth = new Date(dateOfBirth);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  }
}

export const authService = new AuthService();
