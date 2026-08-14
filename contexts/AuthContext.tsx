import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService, AuthUser } from '@/services/firebase/auth';

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  isSetupComplete: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  reloadUser: () => Promise<void>;
  markSetupComplete: () => Promise<void>;
  checkSetupComplete: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSetupComplete, setIsSetupComplete] = useState(false);

  useEffect(() => {
    // Subscribe to auth changes
    const unsubscribe = authService.onAuthStateChanged(async (authUser) => {
      setUser(authUser);
      if (authUser) {
        // Fetch setup status
        const complete = await authService.isUserSetupComplete(authUser.uid);
        setIsSetupComplete(complete);
      } else {
        setIsSetupComplete(false);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signUp = async (email: string, password: string, fullName: string) => {
    setLoading(true);
    try {
      await authService.signUp(email, password, fullName);
    } catch (e) {
      setLoading(false);
      throw e;
    }
  };

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    try {
      const authed = await authService.login(email, password);
      const complete = await authService.isUserSetupComplete(authed.uid);
      setIsSetupComplete(complete);
    } catch (e) {
      setLoading(false);
      throw e;
    }
  };

  const signOut = async () => {
    setLoading(true);
    try {
      await authService.logout();
      setUser(null);
      setIsSetupComplete(false);
    } finally {
      setLoading(false);
    }
  };

  const sendPasswordReset = async (email: string) => {
    await authService.resetPassword(email);
  };

  const reloadUser = async () => {
    if (user) {
      const updatedUser = await authService.reloadUser();
      if (updatedUser) {
        setUser(updatedUser);
      }
    }
  };

  const checkSetupComplete = async (): Promise<boolean> => {
    if (!user) return false;
    const complete = await authService.isUserSetupComplete(user.uid);
    setIsSetupComplete(complete);
    return complete;
  };

  const markSetupComplete = async () => {
    if (user) {
      await authService.markUserSetupComplete(user.uid);
      setIsSetupComplete(true);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isSetupComplete,
        signUp,
        signIn,
        signOut,
        sendPasswordReset,
        reloadUser,
        markSetupComplete,
        checkSetupComplete,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
