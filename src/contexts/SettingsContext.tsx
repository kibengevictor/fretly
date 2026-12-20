import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SkillLevel, Handedness, GuitarType } from '../types';

const SETTINGS_KEY = 'fretly_settings';

export interface Settings {
  skillLevel: SkillLevel;
  handedness: Handedness;
  guitarType: GuitarType;
  theme: 'light' | 'dark' | 'system';
  language: string;
  a4Frequency: number;
  goals: string[];
  onboardingComplete: boolean;
}

interface SettingsContextType {
  settings: Settings;
  loading: boolean;
  updateSettings: (updates: Partial<Settings>) => void;
}

const defaultSettings: Settings = {
  skillLevel: 'beginner',
  handedness: 'right',
  guitarType: 'acoustic',
  theme: 'dark',
  language: 'en',
  a4Frequency: 440,
  goals: [],
  onboardingComplete: false,
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [loading, setLoading] = useState(true);

  // Load settings from AsyncStorage on mount
  useEffect(() => {
    AsyncStorage.getItem(SETTINGS_KEY)
      .then((stored) => {
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            setSettings((prev) => ({ ...prev, ...parsed }));
          } catch {
            // Invalid JSON, use defaults
          }
        }
      })
      .catch(() => {
        // AsyncStorage unavailable, use defaults
      })
      .finally(() => setLoading(false));
  }, []);

  // Save settings to AsyncStorage when they change
  useEffect(() => {
    if (loading) return;
    AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)).catch(() => {
      // Silently fail if storage is unavailable
    });
  }, [settings, loading]);

  const updateSettings = (updates: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  };

  return (
    <SettingsContext.Provider value={{ settings, loading, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
