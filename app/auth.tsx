import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../src/contexts/AuthContext';

export default function AuthScreen() {
  const { user, loading, signIn, signUp, continueAsGuest } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) router.replace('/(tabs)/lessons');
  }, [user]);

  const submit = async () => {
    setError('');
    if (!email.trim() || password.length < 8) {
      setError('Enter your email and a password (8+ characters)');
      return;
    }
    try {
      if (mode === 'login') await signIn(email, password);
      else await signUp(email, password);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.brand}>fretly</Text>
          <Text style={styles.tagline}>Learn guitar,{'\n'}one chord at a time.</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {/* Tabs */}
          <View style={styles.tabs}>
            <Pressable
              style={[styles.tab, mode === 'login' && styles.tabActive]}
              onPress={() => { setMode('login'); setError(''); }}
            >
              <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>Sign in</Text>
            </Pressable>
            <Pressable
              style={[styles.tab, mode === 'register' && styles.tabActive]}
              onPress={() => { setMode('register'); setError(''); }}
            >
              <Text style={[styles.tabText, mode === 'register' && styles.tabTextActive]}>New account</Text>
            </Pressable>
          </View>

          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor="#666"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
          />

          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#666"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Pressable
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={submit}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Hold on...' : mode === 'login' ? 'Sign in' : 'Create account'}
            </Text>
          </Pressable>
        </View>

        {/* Guest option */}
        <Pressable style={styles.guestLink} onPress={continueAsGuest}>
          <Text style={styles.guestText}>Skip for now</Text>
        </Pressable>

        <Text style={styles.footer}>
          Free to use. Your progress saves locally.
        </Text>
      </View>
      <StatusBar style="light" />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    marginBottom: 40,
  },
  brand: {
    fontSize: 20,
    fontWeight: '600',
    color: '#4ade80',
    letterSpacing: -0.5,
    marginBottom: 12,
  },
  tagline: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
    lineHeight: 40,
    letterSpacing: -1,
  },
  form: {
    gap: 12,
  },
  tabs: {
    flexDirection: 'row',
    marginBottom: 8,
    gap: 4,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  tabActive: {
    backgroundColor: '#222',
  },
  tabText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#fff',
  },
  input: {
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    color: '#fff',
    borderWidth: 1,
    borderColor: '#333',
  },
  error: {
    color: '#f87171',
    fontSize: 14,
    paddingLeft: 4,
  },
  button: {
    backgroundColor: '#4ade80',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
  guestLink: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  guestText: {
    color: '#666',
    fontSize: 15,
    textDecorationLine: 'underline',
  },
  footer: {
    color: '#444',
    fontSize: 13,
    textAlign: 'center',
  },
});
