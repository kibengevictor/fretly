import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { playClick, initMetronome, cleanupMetronome } from '../utils/metronomeAudio';

export default function Metronome() {
  const [bpm, setBpm] = useState(80);
  const [playing, setPlaying] = useState(false);
  const [beat, setBeat] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    initMetronome();
    return () => { void cleanupMetronome(); };
  }, []);

  useEffect(() => {
    if (!playing) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    playClick(true);
    setBeat(0);

    intervalRef.current = setInterval(() => {
      setBeat((b) => {
        const next = (b + 1) % 4;
        playClick(next === 0);
        return next;
      });
    }, 60000 / bpm);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [bpm, playing]);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.bpm}>{bpm}</Text>
        <Text style={styles.bpmLabel}>bpm</Text>
      </View>

      {/* Beats */}
      <View style={styles.beats}>
        {[0, 1, 2, 3].map((i) => (
          <View
            key={i}
            style={[
              styles.beat,
              playing && beat === i && styles.beatActive,
              playing && beat === i && i === 0 && styles.beatAccent,
            ]}
          />
        ))}
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <Pressable style={styles.btn} onPress={() => setBpm((b) => Math.max(30, b - 5))}>
          <Text style={styles.btnText}>−5</Text>
        </Pressable>
        <Pressable style={styles.btn} onPress={() => setBpm((b) => Math.max(30, b - 1))}>
          <Text style={styles.btnText}>−1</Text>
        </Pressable>
        <Pressable style={styles.btn} onPress={() => setBpm((b) => Math.min(240, b + 1))}>
          <Text style={styles.btnText}>+1</Text>
        </Pressable>
        <Pressable style={styles.btn} onPress={() => setBpm((b) => Math.min(240, b + 5))}>
          <Text style={styles.btnText}>+5</Text>
        </Pressable>
      </View>

      {/* Presets */}
      <View style={styles.presets}>
        {[60, 80, 100, 120].map((p) => (
          <Pressable
            key={p}
            style={[styles.preset, bpm === p && styles.presetActive]}
            onPress={() => setBpm(p)}
          >
            <Text style={[styles.presetText, bpm === p && styles.presetTextActive]}>{p}</Text>
          </Pressable>
        ))}
      </View>

      {/* Play button */}
      <Pressable
        style={[styles.playBtn, playing && styles.stopBtn]}
        onPress={() => { setPlaying(!playing); setBeat(0); }}
      >
        <Text style={styles.playBtnText}>{playing ? 'Stop' : 'Start'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: 20,
  },
  bpm: {
    fontSize: 48,
    fontWeight: '300',
    color: '#fff',
  },
  bpmLabel: {
    fontSize: 16,
    color: '#666',
    marginLeft: 6,
  },
  beats: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  beat: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2a2a2a',
  },
  beatActive: {
    backgroundColor: '#4ade80',
  },
  beatAccent: {
    backgroundColor: '#fbbf24',
  },
  controls: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  btn: {
    flex: 1,
    backgroundColor: '#2a2a2a',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  btnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '500',
  },
  presets: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  preset: {
    flex: 1,
    backgroundColor: '#111',
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: 'center',
  },
  presetActive: {
    backgroundColor: '#1a2a1a',
  },
  presetText: {
    color: '#555',
    fontSize: 13,
    fontWeight: '500',
  },
  presetTextActive: {
    color: '#4ade80',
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
