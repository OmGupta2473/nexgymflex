import { supabase } from '../lib/supabase';
import { User, Session, AuthError } from '@supabase/supabase-js';

export interface AuthErrorResponse {
  message: string;
  originalError: AuthError | Error | null;
}

const mapAuthError = (error: AuthError | Error | unknown): string => {
  if (!error) return 'An unknown error occurred.';
  
  const err = error as AuthError;
  const message = err.message || err.toString();

  if (message.includes('Invalid login credentials')) return 'Invalid login credentials.';
  if (message.includes('Email not confirmed')) return 'Please verify your email address.';
  if (message.includes('User already registered')) return 'This email is already registered.';
  if (message.includes('Password should be at least')) return 'Your password is too weak.';
  if (message.includes('Failed to fetch') || message.includes('Network Error')) return 'Network error. Please check your connection.';
  
  return message;
};

export const authService = {
  async signIn(email: string, password: string): Promise<{ data: { user: User | null; session: Session | null }; error: AuthErrorResponse | null }> {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: { user: null, session: null }, error: { message: mapAuthError(error), originalError: error as AuthError } };
    }
  },

  async signUp(email: string, password: string): Promise<{ data: { user: User | null; session: Session | null }; error: AuthErrorResponse | null }> {
    try {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: { user: null, session: null }, error: { message: mapAuthError(error), originalError: error as AuthError } };
    }
  },

  async signOut(): Promise<{ error: AuthErrorResponse | null }> {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error: { message: mapAuthError(error), originalError: error as AuthError } };
    }
  },

  async forgotPassword(email: string): Promise<{ error: AuthErrorResponse | null }> {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error: { message: mapAuthError(error), originalError: error as AuthError } };
    }
  },

  async resetPassword(password: string): Promise<{ error: AuthErrorResponse | null }> {
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error: { message: mapAuthError(error), originalError: error as AuthError } };
    }
  },

  async getCurrentUser(): Promise<User | null> {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  },

  async getSession(): Promise<Session | null> {
    const { data: { session } } = await supabase.auth.getSession();
    return session;
  },

  onAuthStateChange(callback: (event: string, session: Session | null) => void) {
    return supabase.auth.onAuthStateChange(callback);
  },

  async refreshSession(): Promise<{ data: { session: Session | null }; error: AuthErrorResponse | null }> {
    try {
      const { data, error } = await supabase.auth.refreshSession();
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: { session: null }, error: { message: mapAuthError(error), originalError: error as AuthError } };
    }
  }
};
