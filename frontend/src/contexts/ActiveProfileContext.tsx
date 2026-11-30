import React, { createContext, useContext, useState, useEffect } from 'react';
import { FamilyProfile } from '../types';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

interface ActiveProfileContextType {
  profiles: FamilyProfile[];
  activeProfile: FamilyProfile | null;
  setActiveProfileId: (id: number) => void;
  refreshProfiles: () => Promise<void>;
  isLoading: boolean;
}

const ActiveProfileContext = createContext<ActiveProfileContextType | undefined>(undefined);

export const ActiveProfileProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [profiles, setProfiles] = useState<FamilyProfile[]>([]);
  const [activeProfile, setActiveProfile] = useState<FamilyProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const refreshProfiles = async () => {
    if (!isAuthenticated) {
      setProfiles([]);
      setActiveProfile(null);
      return;
    }

    try {
      setIsLoading(true);
      const res = await api.getProfiles();
      const list = res.profiles || [];
      setProfiles(list);

      // Restore active profile if stored, or pick primary, or pick first
      const storedId = localStorage.getItem('voicecare_active_profile_id');
      let current = null;
      if (storedId) {
        current = list.find((p: FamilyProfile) => p.id === Number(storedId));
      }
      if (!current) {
        current = list.find((p: FamilyProfile) => p.is_primary === 1) || list[0] || null;
      }
      setActiveProfile(current);
      if (current) {
        localStorage.setItem('voicecare_active_profile_id', String(current.id));
      }
    } catch (err) {
      console.error('Failed to load family profiles:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const setActiveProfileId = (id: number) => {
    const found = profiles.find(p => p.id === id);
    if (found) {
      setActiveProfile(found);
      localStorage.setItem('voicecare_active_profile_id', String(found.id));
    }
  };

  useEffect(() => {
    refreshProfiles();
  }, [isAuthenticated]);

  return (
    <ActiveProfileContext.Provider
      value={{
        profiles,
        activeProfile,
        setActiveProfileId,
        refreshProfiles,
        isLoading
      }}
    >
      {children}
    </ActiveProfileContext.Provider>
  );
};

export const useActiveProfile = (): ActiveProfileContextType => {
  const context = useContext(ActiveProfileContext);
  if (!context) {
    throw new Error('useActiveProfile must be used within an ActiveProfileProvider');
  }
  return context;
};
