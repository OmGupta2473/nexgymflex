import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { authService, AuthErrorResponse } from '../services/authService';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<{ error: AuthErrorResponse | null }>;
  signUp: (email: string, password: string) => Promise<{ error: AuthErrorResponse | null }>;
  signOut: () => Promise<{ error: AuthErrorResponse | null }>;
  forgotPassword: (email: string) => Promise<{ error: AuthErrorResponse | null }>;
  resetPassword: (password: string) => Promise<{ error: AuthErrorResponse | null }>;
  refreshSession: () => Promise<{ error: AuthErrorResponse | null }>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  isLoading: true,
  isAuthenticated: false,
  signIn: async () => ({ error: null }),
  signUp: async () => ({ error: null }),
  signOut: async () => ({ error: null }),
  forgotPassword: async () => ({ error: null }),
  resetPassword: async () => ({ error: null }),
  refreshSession: async () => ({ error: null }),
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Restore session on startup
    authService.getSession().then((activeSession) => {
      setSession(activeSession);
      setUser(activeSession?.user ?? null);
      setIsLoading(false);
    });

    // Listen for auth state changes (handles automatic refresh)
    const { data: { subscription } } = authService.onAuthStateChange((_event, activeSession) => {
      setSession(activeSession);
      setUser(activeSession?.user ?? null);
      setIsLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await authService.signIn(email, password);
    return { error };
  };

  const signUp = async (email: string, password: string) => {
    const { error } = await authService.signUp(email, password);
    return { error };
  };

  const signOut = async () => {
    const { error } = await authService.signOut();
    if (!error) {
      setUser(null);
      setSession(null);
    }
    return { error };
  };

  const forgotPassword = async (email: string) => {
    return authService.forgotPassword(email);
  };

  const resetPassword = async (password: string) => {
    return authService.resetPassword(password);
  };

  const refreshSession = async () => {
    const { error } = await authService.refreshSession();
    return { error };
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{
      user,
      session,
      isLoading,
      isAuthenticated,
      signIn,
      signUp,
      signOut,
      forgotPassword,
      resetPassword,
      refreshSession
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
