import { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Redirect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../src/contexts/AuthContext';

const SETTINGS_KEY = 'fretly_settings';

export default function Index() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [onboardingComplete, setOnboardingComplete] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(SETTINGS_KEY)
      .then((stored) => {
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            setOnboardingComplete(parsed.onboardingComplete === true);
          } catch {
            setOnboardingComplete(false);
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#31c778" />
      </View>
    );
  }

  // If onboarding not complete, show onboarding
  if (!onboardingComplete) {
    return <Redirect href="/onboarding" />;
  }

  // If logged in, go to lessons; otherwise go to auth
  return <Redirect href={user ? '/(tabs)/lessons' : '/auth'} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0e151d',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
