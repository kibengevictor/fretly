import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchProgress, saveProgress as saveProgressRemote } from '../services/progressApi';
import { useAuth } from './AuthContext';

const LOCAL_PROGRESS_KEY = 'fretly_progress';

export interface Progress {
  completedLessons: string[];
  learnedChords: string[];
  practicedSongs: string[];
  favoriteSongs: string[];
  practiceTimeMinutes: number;
  currentStreak: number;
  lastPracticeDate?: string;
  practiceDates: string[]; // Array of ISO date strings for calendar
}

interface ProgressContextType {
  progress: Progress;
  markLessonComplete: (lessonId: string) => void;
  markChordLearned: (chordId: string) => void;
  markSongPracticed: (songId: string) => void;
  toggleFavorite: (songId: string) => void;
  addPracticeTime: (minutes: number) => void;
}

const defaultProgress: Progress = {
  completedLessons: [],
  learnedChords: [],
  practicedSongs: [],
  favoriteSongs: [],
  practiceTimeMinutes: 0,
  currentStreak: 0,
  practiceDates: [],
};

const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [progress, setProgress] = useState<Progress>(defaultProgress);
  const [hydrated, setHydrated] = useState(false);

  // Load progress: from remote if logged in, otherwise from local storage
  useEffect(() => {
    setHydrated(false);
    setProgress(defaultProgress);

    const loadProgress = async () => {
      try {
        if (user) {
          // Try to fetch from server first
          const remote = await fetchProgress();
          if (remote) {
            setProgress(remote);
            return;
          }
        }
        // Fall back to local storage
        const local = await AsyncStorage.getItem(LOCAL_PROGRESS_KEY);
        if (local) {
          const parsed = JSON.parse(local);
          setProgress((prev) => ({ ...prev, ...parsed }));
        }
      } catch {
        // If all fails, use defaults
      } finally {
        setHydrated(true);
      }
    };

    loadProgress();
  }, [user?.id]);

  // Save progress: to remote if logged in, always to local
  useEffect(() => {
    if (!hydrated) return;

    // Save locally always
    AsyncStorage.setItem(LOCAL_PROGRESS_KEY, JSON.stringify(progress)).catch(() => {});

    // Save remotely if logged in
    if (user) {
      saveProgressRemote(progress).catch(() => {
        // The in-memory state remains authoritative until the next successful sync.
      });
    }
  }, [hydrated, progress, user]);

  // Update streak based on practice date
  const updateStreak = (prev: Progress): Progress => {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    if (prev.lastPracticeDate === today) {
      return prev; // Already practiced today
    }

    const newStreak = prev.lastPracticeDate === yesterday
      ? prev.currentStreak + 1
      : 1;

    // Track practice dates for calendar (keep last 90 days)
    const practiceDates = prev.practiceDates.includes(today)
      ? prev.practiceDates
      : [...prev.practiceDates, today].slice(-90);

    return {
      ...prev,
      currentStreak: newStreak,
      lastPracticeDate: today,
      practiceDates,
    };
  };

  const toggleFavorite = (songId: string) => {
    setProgress((prev) => ({
      ...prev,
      favoriteSongs: prev.favoriteSongs.includes(songId)
        ? prev.favoriteSongs.filter((id) => id !== songId)
        : [...prev.favoriteSongs, songId],
    }));
  };

  const markLessonComplete = (lessonId: string) => {
    setProgress((prev) => {
      if (prev.completedLessons.includes(lessonId)) return prev;
      return updateStreak({
        ...prev,
        completedLessons: [...prev.completedLessons, lessonId],
      });
    });
  };

  const markChordLearned = (chordId: string) => {
    setProgress((prev) => {
      if (prev.learnedChords.includes(chordId)) return prev;
      return {
        ...prev,
        learnedChords: [...prev.learnedChords, chordId],
      };
    });
  };

  const addPracticeTime = (minutes: number) => {
    setProgress((prev) =>
      updateStreak({
        ...prev,
        practiceTimeMinutes: prev.practiceTimeMinutes + minutes,
      })
    );
  };

  const markSongPracticed = (songId: string) => {
    setProgress((prev) => {
      const updated = updateStreak(prev);
      if (updated.practicedSongs.includes(songId)) return updated;
      return {
        ...updated,
        practicedSongs: [...updated.practicedSongs, songId],
      };
    });
  };

  return (
    <ProgressContext.Provider value={{ progress, markLessonComplete, markChordLearned, markSongPracticed, toggleFavorite, addPracticeTime }}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (context === undefined) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
}
