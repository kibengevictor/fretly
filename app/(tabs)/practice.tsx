import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BackingTracks from '../../src/components/BackingTracks';
import ChordDrill from '../../src/components/ChordDrill';
import ChordFinder from '../../src/components/ChordFinder';
import EarTraining from '../../src/components/EarTraining';
import Metronome from '../../src/components/Metronome';
import PracticeCalendar from '../../src/components/PracticeCalendar';
import StrummingPattern from '../../src/components/StrummingPattern';
import { useProgress } from '../../src/contexts/ProgressContext';

const routine = [
  { mins: 5, title: 'Warm up', desc: 'Play open strings slowly' },
  { mins: 10, title: 'Chord shapes', desc: 'Form Em, Am, E, A, D clearly' },
  { mins: 10, title: 'Changes', desc: 'Switch chords on the beat' },
  { mins: 5, title: 'Song', desc: 'Play through one song' },
];

type PracticeTool = 'routine' | 'drill' | 'strumming' | 'backing' | 'ear' | 'finder';

export default function PracticeScreen() {
  const { progress, addPracticeTime } = useProgress();
  const [secs, setSecs] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState<number[]>([]);
  const [activeTool, setActiveTool] = useState<PracticeTool>('routine');

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  const mins = Math.floor(secs / 60);
  const secStr = String(secs % 60).padStart(2, '0');

  const finish = () => {
    if (mins >= 1) addPracticeTime(mins);
    setRunning(false);
    setSecs(0);
    setDone([]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Practice</Text>

        {/* Timer */}
        <View style={styles.timerCard}>
          <Text style={styles.timer}>{mins}:{secStr}</Text>
          <Pressable
            style={[styles.timerBtn, running && styles.timerBtnStop]}
            onPress={() => running ? finish() : setRunning(true)}
          >
            <Text style={styles.timerBtnText}>{running ? 'Stop' : 'Start session'}</Text>
          </Pressable>
        </View>

        {/* Stats */}
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{progress.practiceTimeMinutes}</Text>
            <Text style={styles.statLabel}>minutes</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{progress.currentStreak}</Text>
            <Text style={styles.statLabel}>day streak</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{progress.learnedChords.length}</Text>
            <Text style={styles.statLabel}>chords</Text>
          </View>
        </View>

        {/* Practice Calendar */}
        <PracticeCalendar />

        {/* Tool tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.toolTabs}>
          {[
            { id: 'routine', label: 'Routine' },
            { id: 'drill', label: 'Chord Drill' },
            { id: 'strumming', label: 'Strumming' },
            { id: 'backing', label: 'Backing' },
            { id: 'ear', label: 'Ear Train' },
            { id: 'finder', label: 'Chord ID' },
          ].map((tab) => (
            <Pressable
              key={tab.id}
              style={[styles.toolTab, activeTool === tab.id && styles.toolTabActive]}
              onPress={() => setActiveTool(tab.id as PracticeTool)}
            >
              <Text style={[styles.toolTabText, activeTool === tab.id && styles.toolTabTextActive]}>
                {tab.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Active tool content */}
        {activeTool === 'routine' && (
          <>
            <Text style={styles.section}>30-min routine</Text>
            <View style={styles.routine}>
              {routine.map((step, i) => {
                const isDone = done.includes(i);
                return (
                  <Pressable
                    key={i}
                    style={[styles.step, isDone && styles.stepDone]}
                    onPress={() => setDone(isDone ? done.filter((x) => x !== i) : [...done, i])}
                  >
                    <View style={[styles.stepNum, isDone && styles.stepNumDone]}>
                      <Text style={styles.stepNumText}>{isDone ? '✓' : i + 1}</Text>
                    </View>
                    <View style={styles.stepInfo}>
                      <Text style={styles.stepTitle}>{step.title}</Text>
                      <Text style={styles.stepDesc}>{step.desc}</Text>
                    </View>
                    <Text style={styles.stepMins}>{step.mins}m</Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.section}>Metronome</Text>
            <Metronome />
          </>
        )}

        {activeTool === 'drill' && <ChordDrill />}
        {activeTool === 'strumming' && <StrummingPattern />}
        {activeTool === 'backing' && <BackingTracks />}
        {activeTool === 'ear' && <EarTraining />}
        {activeTool === 'finder' && <ChordFinder />}
      </ScrollView>
      <StatusBar style="light" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111' },
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '700', color: '#fff', letterSpacing: -0.5, marginBottom: 20 },
  timerCard: {
    backgroundColor: '#1a2a1a',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
  },
  timer: {
    fontSize: 48,
    fontWeight: '300',
    color: '#4ade80',
    fontVariant: ['tabular-nums'],
    marginBottom: 16,
  },
  timerBtn: {
    backgroundColor: '#4ade80',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 10,
  },
  timerBtnStop: {
    backgroundColor: '#f87171',
  },
  timerBtnText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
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
    color: '#fff',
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
    marginBottom: 14,
  },
  routine: {
    gap: 8,
    marginBottom: 32,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 14,
  },
  stepDone: {
    backgroundColor: '#1a2a1a',
  },
  stepNum: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#2a2a2a',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  stepNumDone: {
    backgroundColor: '#4ade80',
  },
  stepNumText: {
    color: '#888',
    fontSize: 14,
    fontWeight: '600',
  },
  stepInfo: {
    flex: 1,
  },
  stepTitle: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  stepDesc: {
    color: '#666',
    fontSize: 13,
    marginTop: 2,
  },
  stepMins: {
    color: '#4ade80',
    fontSize: 13,
    fontWeight: '500',
  },
  toolTabs: {
    marginBottom: 20,
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  toolTab: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#1a1a1a',
    marginRight: 10,
  },
  toolTabActive: {
    backgroundColor: '#4ade80',
  },
  toolTabText: {
    color: '#888',
    fontSize: 14,
    fontWeight: '500',
  },
  toolTabTextActive: {
    color: '#000',
  },
});
