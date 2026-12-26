import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';
import { DEFAULT_WEBSITE_SETTINGS } from '../lib/defaults';
import type { WebsiteSettings } from '../types/insurance';

const BOOTSTRAPPED_ADMIN_EMAIL = 'tandonsoumya5@gmail.com';

interface AppContextValue {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  adminChecking: boolean;
  settings: WebsiteSettings;
  settingsLoaded: boolean;
  refreshSettings: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  sendResetEmail: (email: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  getWhatsAppUrl: (customMessage?: string) => string;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecking, setAdminChecking] = useState(true);
  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_WEBSITE_SETTINGS);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  const checkAdminRole = useCallback(async (currentUser: User | null) => {
    if (!currentUser || !currentUser.emailVerified) {
      setIsAdmin(false);
      setAdminChecking(false);
      return;
    }

    if (currentUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL) {
      setIsAdmin(true);
      setAdminChecking(false);
      return;
    }

    try {
      const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
      setIsAdmin(adminSnap.exists());
    } catch {
      setIsAdmin(false);
    } finally {
      setAdminChecking(false);
    }
  }, []);

  const refreshSettings = useCallback(async () => {
    try {
      const snap = await getDoc(doc(db, 'websiteSettings', 'main'));
      if (snap.exists()) {
        const data = snap.data() as WebsiteSettings;
        setSettings({
          ...DEFAULT_WEBSITE_SETTINGS,
          ...data,
        });
      }
    } catch {
      // Fallback gracefully to DEFAULT_WEBSITE_SETTINGS if not yet seeded
    } finally {
      setSettingsLoaded(true);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      setAdminChecking(true);
      void checkAdminRole(nextUser);
    });
    return unsubscribe;
  }, [checkAdminRole]);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  }, []);

  const sendResetEmail = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const getWhatsAppUrl = useCallback(
    (customMessage?: string) => {
      const digits = (settings.whatsappNumber || '910000000000').replace(/[^0-9]/g, '');
      const text = encodeURIComponent(
        customMessage || settings.whatsappDefaultMessage || DEFAULT_WEBSITE_SETTINGS.whatsappDefaultMessage
      );
      return `https://wa.me/${digits}?text=${text}`;
    },
    [settings.whatsappDefaultMessage, settings.whatsappNumber]
  );

  return (
    <AppContext.Provider
      value={{
        authReady,
        user,
        isAdmin,
        adminChecking,
        settings,
        settingsLoaded,
        refreshSettings,
        signInWithGoogle,
        signInWithEmail,
        sendResetEmail,
        signOutUser,
        getWhatsAppUrl,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
