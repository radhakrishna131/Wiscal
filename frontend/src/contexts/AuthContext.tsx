import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, LanguageCode } from '../types';
import { api, getAuthToken, setAuthToken, removeAuthToken } from '../services/api';
import { useLanguage } from './LanguageContext';
import { useAccessibility } from './AccessibilityContext';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<any>;
  register: (payload: any) => Promise<any>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  updateUserPreferences: (prefs: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(getAuthToken());
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const { setLanguage } = useLanguage();
  const { setTextSize, setTheme, setHighContrast, setTtsSpeed } = useAccessibility();

  const syncUserSettings = (userData: User) => {
    setUser(userData);
    if (userData.preferred_language) {
      setLanguage(userData.preferred_language);
    }
    if (userData.text_size) {
      setTextSize(userData.text_size);
    }
    if (userData.theme) {
      setTheme(userData.theme);
    }
    if (userData.high_contrast !== undefined) {
      setHighContrast(Boolean(userData.high_contrast));
    }
    if (userData.tts_speed) {
      setTtsSpeed(userData.tts_speed);
    }
  };

  const refreshUser = async () => {
    try {
      if (!getAuthToken()) {
        setUser(null);
        setIsLoading(false);
        return;
      }
      const data = await api.getMe();
      if (data && data.user) {
        syncUserSettings(data.user);
      }
    } catch (err) {
      console.warn('Failed to restore auth session:', err);
      setUser(null);
      removeAuthToken();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();

    const handleAuthExpired = () => {
      setUser(null);
      setToken(null);
    };

    window.addEventListener('voicecare_auth_expired', handleAuthExpired);
    return () => window.removeEventListener('voicecare_auth_expired', handleAuthExpired);
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.login({ email, password });
    setAuthToken(res.token);
    setToken(res.token);
    syncUserSettings(res.user);
    return res;
  };

  const register = async (payload: any) => {
    const res = await api.register(payload);
    setAuthToken(res.token);
    setToken(res.token);
    syncUserSettings(res.user);
    return res;
  };

  const logout = () => {
    removeAuthToken();
    setToken(null);
    setUser(null);
  };

  const updateUserPreferences = async (prefs: Partial<User>) => {
    const res = await api.updateProfile(prefs);
    if (res && res.user) {
      syncUserSettings(res.user);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user && !!token,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
        updateUserPreferences
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
