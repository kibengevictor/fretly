import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { playClick, initMetronome } from '../utils/metronomeAudio';

type Strum = 'D' | 'U' | 'x' | '-'; // Down, Up, muted, rest

interface Pattern {
  name: string;
  strums: Strum[];
  description: string;
}

const patterns: Pattern[] = [
  { name: 'Basic Down', strums: ['D', '-', 'D', '-', 'D', '-', 'D', '-'], description: 'Simple downstrokes on each beat' },
  { name: 'Down-Up', strums: ['D', 'U', 'D', 'U', 'D', 'U', 'D', 'U'], description: 'Alternating down and up strokes' },
  { name: 'Folk', strums: ['D', '-', 'D', 'U', '-', 'U', 'D', 'U'], description: 'Classic folk/country pattern' },
  { name: 'Pop Rock', strums: ['D', '-', 'U', '-', 'U', 'D', 'U', '-'], description: 'Common pop and rock groove' },
  { name: 'Reggae', strums: ['-', '-', 'D', 'U', '-', '-', 'D', 'U'], description: 'Offbeat reggae style' },
];

export default function StrummingPattern() {
  const [selectedPattern, setSelectedPattern] = useState(patterns[0]);
  const [tempo, setTempo] = useState(80);
  const [playing, setPlaying] = useState(false);
  const [currentBeat, setCurrentBeat] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    initMetronome();
  }, []);

  useEffect(() => {
    if (!playing) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    // 8th notes = 2 per beat
    const interval = (60000 / tempo) / 2;

    const tick = () => {
      setCurrentBeat((b) => {
        const next = (b + 1) % selectedPattern.strums.length;
        const strum = selectedPattern.strums[next];
        if (strum === 'D' || strum === 'U') {
          playClick(next === 0);
        }
        return next;
      });
    };

    // Start immediately
    playClick(true);
    setCurrentBeat(0);

    intervalRef.current = setInterval(tick, interval);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [playing, tempo, selectedPattern]);

  const getStrumStyle = (strum: Strum, isActive: boolean): ViewStyle[] => {
    const base: ViewStyle[] = [styles.strum];
    if (isActive && playing) base.push(styles.strumActive);
    if (strum === 'D') base.push(styles.strumDown);
    if (strum === 'U') base.push(styles.strumUp);
    if (strum === 'x') base.push(styles.strumMuted);
    return base;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Strumming Patterns</Text>

      {/* Pattern selector */}
      <View style={styles.patternList}>
        {patterns.map((p) => (
          <Pressable
            key={p.name}
            style={[styles.patternBtn, selectedPattern.name === p.name && styles.patternBtnActive]}
            onPress={() => { setSelectedPattern(p); setPlaying(false); setCurrentBeat(0); }}
          >
            <Text style={[styles.patternName, selectedPattern.name === p.name && styles.patternNameActive]}>
              {p.name}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.description}>{selectedPattern.description}</Text>

      {/* Visual pattern */}
      <View style={styles.visualPattern}>
        {selectedPattern.strums.map((strum, i) => (
          <View key={i} style={getStrumStyle(strum, currentBeat === i)}>
            <Text style={styles.strumText}>
              {strum === 'D' ? '↓' : strum === 'U' ? '↑' : strum === 'x' ? '×' : '·'}
            </Text>
            <Text style={styles.strumLabel}>
              {strum === 'D' ? 'D' : strum === 'U' ? 'U' : ''}
            </Text>
          </View>
        ))}
      </View>

      {/* Beat numbers */}
      <View style={styles.beatNumbers}>
        <Text style={styles.beatNum}>1</Text>
        <Text style={styles.beatAnd}>&</Text>
        <Text style={styles.beatNum}>2</Text>
        <Text style={styles.beatAnd}>&</Text>
        <Text style={styles.beatNum}>3</Text>
        <Text style={styles.beatAnd}>&</Text>
        <Text style={styles.beatNum}>4</Text>
        <Text style={styles.beatAnd}>&</Text>
      </View>

      {/* Tempo */}
      <View style={styles.tempoRow}>
        <Pressable style={styles.tempoBtn} onPress={() => setTempo((t) => Math.max(40, t - 10))}>
          <Text style={styles.tempoBtnText}>−</Text>
        </Pressable>
        <Text style={styles.tempoText}>{tempo} bpm</Text>
        <Pressable style={styles.tempoBtn} onPress={() => setTempo((t) => Math.min(160, t + 10))}>
          <Text style={styles.tempoBtnText}>+</Text>
        </Pressable>
      </View>

      {/* Play button */}
      <Pressable
        style={[styles.playBtn, playing && styles.stopBtn]}
        onPress={() => { setPlaying(!playing); setCurrentBeat(0); }}
      >
        <Text style={styles.playBtnText}>{playing ? 'Stop' : 'Play Pattern'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 20,
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  patternList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  patternBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#2a2a2a',
  },
  patternBtnActive: {
    backgroundColor: '#4ade80',
  },
  patternName: {
    color: '#888',
    fontSize: 13,
    fontWeight: '500',
  },
  patternNameActive: {
    color: '#000',
  },
  description: {
    color: '#666',
    fontSize: 13,
    marginBottom: 20,
  },
  visualPattern: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
    marginBottom: 8,
  },
  strum: {
    width: 36,
    height: 60,
    borderRadius: 8,
    backgroundColor: '#2a2a2a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  strumActive: {
    backgroundColor: '#4ade80',
  },
  strumDown: {
    borderBottomWidth: 3,
    borderBottomColor: '#4ade80',
  },
  strumUp: {
    borderTopWidth: 3,
    borderTopColor: '#a78bfa',
  },
  strumMuted: {
    borderWidth: 2,
    borderColor: '#f87171',
    borderStyle: 'dashed',
  },
  strumText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '300',
  },
  strumLabel: {
    color: '#888',
    fontSize: 11,
    marginTop: 2,
  },
  beatNumbers: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
  },
  beatNum: {
    width: 36,
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginHorizontal: 2,
  },
  beatAnd: {
    width: 36,
    color: '#555',
    fontSize: 14,
    textAlign: 'center',
    marginHorizontal: 2,
  },
  tempoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    marginBottom: 20,
  },
  tempoBtn: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#2a2a2a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tempoBtnText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '300',
  },
  tempoText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '500',
    minWidth: 80,
    textAlign: 'center',
  },
  playBtn: {
    backgroundColor: '#4ade80',
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
  },
  stopBtn: {
    backgroundColor: '#f87171',
  },
  playBtnText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
});
