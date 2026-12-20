import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GuitarType, Handedness, SkillLevel } from '../src/types';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Step = 'skill' | 'handedness' | 'guitar' | 'goals';

const skillOptions: { value: SkillLevel; title: string; description: string }[] = [
  { value: 'beginner', title: 'Beginner', description: 'I am just starting or learning my first chords' },
  { value: 'intermediate', title: 'Intermediate', description: 'I know open chords and want to improve' },
  { value: 'advanced', title: 'Advanced', description: 'I play confidently and want new songs' },
];

const handednessOptions: { value: Handedness; title: string; description: string }[] = [
  { value: 'right', title: 'Right-handed', description: 'I strum with my right hand' },
  { value: 'left', title: 'Left-handed', description: 'I strum with my left hand' },
];

const guitarOptions: { value: GuitarType; title: string; description: string }[] = [
  { value: 'acoustic', title: 'Acoustic', description: 'Steel-string acoustic guitar' },
  { value: 'classical', title: 'Classical', description: 'Nylon-string classical guitar' },
  { value: 'electric', title: 'Electric', description: 'Electric guitar with an amp' },
];

const goalOptions = [
  { id: 'chords', title: 'Learn chords', description: 'Master chord shapes and transitions' },
  { id: 'songs', title: 'Play songs', description: 'Learn to play my favourite songs' },
  { id: 'technique', title: 'Improve technique', description: 'Build speed and accuracy' },
];

export default function OnboardingScreen() {
  const [step, setStep] = useState<Step>('skill');
  const [skillLevel, setSkillLevel] = useState<SkillLevel | null>(null);
  const [handedness, setHandedness] = useState<Handedness | null>(null);
  const [guitarType, setGuitarType] = useState<GuitarType | null>(null);
  const [goals, setGoals] = useState<string[]>([]);

  const toggleGoal = (id: string) => {
    setGoals((current) =>
      current.includes(id) ? current.filter((g) => g !== id) : [...current, id]
    );
  };

  const saveAndContinue = async () => {
    try {
      const settings = {
        skillLevel: skillLevel || 'beginner',
        handedness: handedness || 'right',
        guitarType: guitarType || 'acoustic',
        goals,
        onboardingComplete: true,
      };
      await AsyncStorage.setItem('fretly_settings', JSON.stringify(settings));
      router.replace('/auth');
    } catch {
      router.replace('/auth');
    }
  };

  const skip = async () => {
    try {
      await AsyncStorage.setItem('fretly_settings', JSON.stringify({ onboardingComplete: true }));
    } catch {
      // Continue anyway
    }
    router.replace('/auth');
  };

  const nextStep = () => {
    if (step === 'skill') setStep('handedness');
    else if (step === 'handedness') setStep('guitar');
    else if (step === 'guitar') setStep('goals');
    else saveAndContinue();
  };

  const prevStep = () => {
    if (step === 'handedness') setStep('skill');
    else if (step === 'guitar') setStep('handedness');
    else if (step === 'goals') setStep('guitar');
  };

  const canContinue =
    (step === 'skill' && skillLevel !== null) ||
    (step === 'handedness' && handedness !== null) ||
    (step === 'guitar' && guitarType !== null) ||
    step === 'goals';

  const stepNumber = { skill: 1, handedness: 2, guitar: 3, goals: 4 }[step];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.logo}>FRETLY</Text>
          <Pressable onPress={skip}>
            <Text style={styles.skip}>Skip</Text>
          </Pressable>
        </View>

        <View style={styles.progress}>
          {[1, 2, 3, 4].map((n) => (
            <View
              key={n}
              style={[styles.progressDot, n <= stepNumber && styles.progressDotActive]}
            />
          ))}
        </View>

        {step === 'skill' && (
          <>
            <Text style={styles.title}>What is your skill level?</Text>
            <Text style={styles.subtitle}>
              We will personalise your lessons and song recommendations.
            </Text>
            {skillOptions.map((option) => (
              <Pressable
                key={option.value}
                style={[styles.option, skillLevel === option.value && styles.optionSelected]}
                onPress={() => setSkillLevel(option.value)}
              >
                <Text style={styles.optionTitle}>{option.title}</Text>
                <Text style={styles.optionDescription}>{option.description}</Text>
              </Pressable>
            ))}
          </>
        )}

        {step === 'handedness' && (
          <>
            <Text style={styles.title}>Are you right or left-handed?</Text>
            <Text style={styles.subtitle}>
              Chord diagrams will be mirrored for left-handed players.
            </Text>
            {handednessOptions.map((option) => (
              <Pressable
                key={option.value}
                style={[styles.option, handedness === option.value && styles.optionSelected]}
                onPress={() => setHandedness(option.value)}
              >
                <Text style={styles.optionTitle}>{option.title}</Text>
                <Text style={styles.optionDescription}>{option.description}</Text>
              </Pressable>
            ))}
          </>
        )}

        {step === 'guitar' && (
          <>
            <Text style={styles.title}>What type of guitar do you play?</Text>
            <Text style={styles.subtitle}>
              This helps us tailor tips and techniques.
            </Text>
            {guitarOptions.map((option) => (
              <Pressable
                key={option.value}
                style={[styles.option, guitarType === option.value && styles.optionSelected]}
                onPress={() => setGuitarType(option.value)}
              >
                <Text style={styles.optionTitle}>{option.title}</Text>
                <Text style={styles.optionDescription}>{option.description}</Text>
              </Pressable>
            ))}
          </>
        )}

        {step === 'goals' && (
          <>
            <Text style={styles.title}>What are your goals?</Text>
            <Text style={styles.subtitle}>
              Select all that apply. You can change these later.
            </Text>
            {goalOptions.map((option) => (
              <Pressable
                key={option.id}
                style={[styles.option, goals.includes(option.id) && styles.optionSelected]}
                onPress={() => toggleGoal(option.id)}
              >
                <View style={styles.checkRow}>
                  <View style={[styles.checkbox, goals.includes(option.id) && styles.checkboxChecked]}>
                    {goals.includes(option.id) && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                  <View style={styles.checkContent}>
                    <Text style={styles.optionTitle}>{option.title}</Text>
                    <Text style={styles.optionDescription}>{option.description}</Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </>
        )}

        <View style={styles.buttons}>
          {step !== 'skill' && (
            <Pressable style={styles.backButton} onPress={prevStep}>
              <Text style={styles.backButtonText}>Back</Text>
            </Pressable>
          )}
          <Pressable
            style={[styles.nextButton, !canContinue && styles.nextButtonDisabled]}
            onPress={nextStep}
            disabled={!canContinue}
          >
            <Text style={styles.nextButtonText}>
              {step === 'goals' ? 'Get started' : 'Continue'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
      <StatusBar style="light" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0e151d' },
  content: { padding: 22, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  logo: { color: '#31c778', fontSize: 14, fontWeight: '900', letterSpacing: 3 },
  skip: { color: '#9eafbf', fontSize: 14, fontWeight: '700' },
  progress: { flexDirection: 'row', gap: 8, marginBottom: 32 },
  progressDot: { flex: 1, height: 4, borderRadius: 2, backgroundColor: '#273746' },
  progressDotActive: { backgroundColor: '#31c778' },
  title: { color: '#fff', fontSize: 28, fontWeight: '900', marginBottom: 8 },
  subtitle: { color: '#9eafbf', fontSize: 15, lineHeight: 22, marginBottom: 24 },
  option: {
    backgroundColor: '#171f29',
    borderColor: '#273442',
    borderRadius: 14,
    borderWidth: 1,
    padding: 18,
    marginBottom: 12,
  },
  optionSelected: { borderColor: '#31c778', backgroundColor: '#1a2a24' },
  optionTitle: { color: '#fff', fontSize: 17, fontWeight: '800', marginBottom: 4 },
  optionDescription: { color: '#9eafbf', fontSize: 14, lineHeight: 20 },
  checkRow: { flexDirection: 'row', alignItems: 'flex-start' },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#405160',
    marginRight: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: '#31c778', borderColor: '#31c778' },
  checkmark: { color: '#07130d', fontWeight: '900', fontSize: 14 },
  checkContent: { flex: 1 },
  buttons: { flexDirection: 'row', gap: 12, marginTop: 24 },
  backButton: {
    flex: 1,
    alignItems: 'center',
    borderColor: '#405160',
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
  },
  backButtonText: { color: '#fff', fontWeight: '800' },
  nextButton: {
    flex: 2,
    alignItems: 'center',
    backgroundColor: '#31c778',
    borderRadius: 12,
    padding: 16,
  },
  nextButtonDisabled: { opacity: 0.5 },
  nextButtonText: { color: '#07130d', fontWeight: '900', fontSize: 15 },
});
