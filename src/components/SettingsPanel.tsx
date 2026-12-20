import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSettings } from '../contexts/SettingsContext';
import { GuitarType, Handedness, SkillLevel } from '../types';

const skillLevels: { value: SkillLevel; label: string }[] = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

const handednessOptions: { value: Handedness; label: string }[] = [
  { value: 'right', label: 'Right-handed' },
  { value: 'left', label: 'Left-handed' },
];

const guitarTypes: { value: GuitarType; label: string }[] = [
  { value: 'acoustic', label: 'Acoustic' },
  { value: 'electric', label: 'Electric' },
  { value: 'classical', label: 'Classical' },
];

const a4Options = [430, 435, 440, 442, 445, 450];

export default function SettingsPanel() {
  const { settings, updateSettings } = useSettings();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Skill Level</Text>
        <Text style={styles.sectionHint}>Affects lesson recommendations</Text>
        <View style={styles.optionRow}>
          {skillLevels.map((item) => (
            <Pressable
              key={item.value}
              style={[styles.option, settings.skillLevel === item.value && styles.optionActive]}
              onPress={() => updateSettings({ skillLevel: item.value })}
            >
              <Text style={[styles.optionText, settings.skillLevel === item.value && styles.optionTextActive]}>
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Handedness</Text>
        <Text style={styles.sectionHint}>Chord diagrams will be mirrored for left-handed players</Text>
        <View style={styles.optionRow}>
          {handednessOptions.map((item) => (
            <Pressable
              key={item.value}
              style={[styles.option, settings.handedness === item.value && styles.optionActive]}
              onPress={() => updateSettings({ handedness: item.value })}
            >
              <Text style={[styles.optionText, settings.handedness === item.value && styles.optionTextActive]}>
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Guitar Type</Text>
        <View style={styles.optionRow}>
          {guitarTypes.map((item) => (
            <Pressable
              key={item.value}
              style={[styles.option, settings.guitarType === item.value && styles.optionActive]}
              onPress={() => updateSettings({ guitarType: item.value })}
            >
              <Text style={[styles.optionText, settings.guitarType === item.value && styles.optionTextActive]}>
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tuner Reference (A4)</Text>
        <Text style={styles.sectionHint}>Standard is 440 Hz. Some orchestras use 442 Hz.</Text>
        <View style={styles.optionRow}>
          {a4Options.map((freq) => (
            <Pressable
              key={freq}
              style={[styles.smallOption, settings.a4Frequency === freq && styles.optionActive]}
              onPress={() => updateSettings({ a4Frequency: freq })}
            >
              <Text style={[styles.smallOptionText, settings.a4Frequency === freq && styles.optionTextActive]}>
                {freq}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Theme</Text>
        <View style={styles.optionRow}>
          {(['dark', 'light', 'system'] as const).map((theme) => (
            <Pressable
              key={theme}
              style={[styles.option, settings.theme === theme && styles.optionActive]}
              onPress={() => updateSettings({ theme })}
            >
              <Text style={[styles.optionText, settings.theme === theme && styles.optionTextActive]}>
                {theme.charAt(0).toUpperCase() + theme.slice(1)}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  section: { marginBottom: 24 },
  sectionTitle: { color: '#fff', fontSize: 16, fontWeight: '800', marginBottom: 4 },
  sectionHint: { color: '#8494a6', fontSize: 12, marginBottom: 12 },
  optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#273746',
    borderWidth: 1,
    borderColor: '#344556',
  },
  optionActive: {
    backgroundColor: '#31c778',
    borderColor: '#31c778',
  },
  optionText: { color: '#b9c0c9', fontSize: 14, fontWeight: '700' },
  optionTextActive: { color: '#07130d' },
  smallOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#273746',
    borderWidth: 1,
    borderColor: '#344556',
  },
  smallOptionText: { color: '#b9c0c9', fontSize: 13, fontWeight: '700' },
});
