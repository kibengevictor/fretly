import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../src/contexts/AuthContext';
import { useProgress } from '../../src/contexts/ProgressContext';
import { useSettings } from '../../src/contexts/SettingsContext';

export default function AccountScreen() {
  const { user, isGuest, signOut } = useAuth();
  const { progress } = useProgress();
  const { settings, updateSettings } = useSettings();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>You</Text>

        {/* User info */}
        <View style={styles.card}>
          <Text style={styles.email}>{isGuest ? 'Guest' : user?.email}</Text>
          {isGuest && (
            <Text style={styles.guestNote}>Progress saves locally only</Text>
          )}
        </View>

        {/* Stats */}
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{progress.completedLessons.length}</Text>
            <Text style={styles.statLabel}>lessons</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{progress.practicedSongs.length}</Text>
            <Text style={styles.statLabel}>songs</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{progress.practiceTimeMinutes}</Text>
            <Text style={styles.statLabel}>minutes</Text>
          </View>
        </View>

        {/* Settings */}
        <Text style={styles.section}>Settings</Text>

        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>Skill level</Text>
          <View style={styles.settingOptions}>
            {(['beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
              <Pressable
                key={lvl}
                style={[styles.option, settings.skillLevel === lvl && styles.optionActive]}
                onPress={() => updateSettings({ skillLevel: lvl })}
              >
                <Text style={[styles.optionText, settings.skillLevel === lvl && styles.optionTextActive]}>
                  {lvl}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>Handedness</Text>
          <View style={styles.settingOptions}>
            {(['right', 'left'] as const).map((h) => (
              <Pressable
                key={h}
                style={[styles.option, settings.handedness === h && styles.optionActive]}
                onPress={() => updateSettings({ handedness: h })}
              >
                <Text style={[styles.optionText, settings.handedness === h && styles.optionTextActive]}>
                  {h}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>A4 reference</Text>
          <View style={styles.settingOptions}>
            {[440, 442, 444].map((hz) => (
              <Pressable
                key={hz}
                style={[styles.option, settings.a4Frequency === hz && styles.optionActive]}
                onPress={() => updateSettings({ a4Frequency: hz })}
              >
                <Text style={[styles.optionText, settings.a4Frequency === hz && styles.optionTextActive]}>
                  {hz}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Sign out */}
        <Pressable style={styles.signOut} onPress={signOut}>
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>
      </ScrollView>
      <StatusBar style="light" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111' },
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '700', color: '#fff', letterSpacing: -0.5, marginBottom: 20 },
  card: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  email: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '500',
  },
  guestNote: {
    color: '#666',
    fontSize: 13,
    marginTop: 4,
  },
  stats: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 32,
  },
  stat: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  statNum: {
    color: '#4ade80',
    fontSize: 24,
    fontWeight: '700',
  },
  statLabel: {
    color: '#666',
    fontSize: 12,
    marginTop: 4,
  },
  section: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  settingRow: {
    marginBottom: 20,
  },
  settingLabel: {
    color: '#888',
    fontSize: 13,
    marginBottom: 10,
  },
  settingOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  option: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#1a1a1a',
  },
  optionActive: {
    backgroundColor: '#4ade80',
  },
  optionText: {
    color: '#888',
    fontSize: 14,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  optionTextActive: {
    color: '#000',
  },
  signOut: {
    marginTop: 20,
    padding: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#333',
    alignItems: 'center',
  },
  signOutText: {
    color: '#888',
    fontSize: 15,
    fontWeight: '500',
  },
});
