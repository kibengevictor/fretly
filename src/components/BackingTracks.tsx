import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface Track {
  id: string;
  name: string;
  genre: string;
  bpm: number;
  pattern: number[]; // kick patterns in 16th notes (1 = kick, 0 = rest)
  hihat: number[];   // hihat pattern
  snare: number[];   // snare pattern
}

const tracks: Track[] = [
  {
    id: 'rock',
    name: 'Rock',
    genre: 'Rock',
    bpm: 110,
    pattern: [1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0],
    hihat:   [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0],
    snare:   [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
  },
  {
    id: 'pop',
    name: 'Pop',
    genre: 'Pop',
    bpm: 100,
    pattern: [1,0,0,0, 0,0,1,0, 1,0,0,0, 0,0,1,0],
    hihat:   [1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1],
    snare:   [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
  },
  {
    id: 'folk',
    name: 'Folk',
    genre: 'Folk',
    bpm: 90,
    pattern: [1,0,0,0, 0,0,0,0, 1,0,0,0, 0,0,0,0],
    hihat:   [1,0,0,0, 1,0,0,0, 1,0,0,0, 1,0,0,0],
    snare:   [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
  },
  {
    id: 'blues',
    name: 'Blues',
    genre: 'Blues',
    bpm: 85,
    pattern: [1,0,0,1, 0,0,1,0, 0,1,0,0, 1,0,0,0],
    hihat:   [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0],
    snare:   [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
  },
  {
    id: 'latin',
    name: 'Latin',
    genre: 'Latin',
    bpm: 95,
    pattern: [1,0,0,1, 0,0,1,0, 1,0,0,1, 0,0,1,0],
    hihat:   [1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1],
    snare:   [0,0,0,0, 1,0,0,1, 0,0,0,0, 1,0,0,1],
  },
  {
    id: 'funk',
    name: 'Funk',
    genre: 'Funk',
    bpm: 105,
    pattern: [1,0,0,1, 0,0,1,0, 0,0,1,0, 0,1,0,0],
    hihat:   [1,1,1,1, 1,1,1,1, 1,1,1,1, 1,1,1,1],
    snare:   [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1],
  },
];

export default function BackingTracks() {
  const [selectedTrack, setSelectedTrack] = useState(tracks[0]);
  const [playing, setPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [tempo, setTempo] = useState(tracks[0].bpm);

  const audioRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.AudioContext) {
      audioRef.current = new AudioContext();
    }
    return () => {
      audioRef.current?.close();
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const playKick = () => {
    if (!audioRef.current) return;
    const ctx = audioRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.1);

    gain.gain.setValueAtTime(1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  };

  const playSnare = () => {
    if (!audioRef.current) return;
    const ctx = audioRef.current;

    // Noise for snare
    const bufferSize = ctx.sampleRate * 0.1;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1000;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  };

  const playHihat = () => {
    if (!audioRef.current) return;
    const ctx = audioRef.current;

    const bufferSize = ctx.sampleRate * 0.05;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 7000;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.03);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  };

  useEffect(() => {
    if (!playing) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    // 16th note interval
    const interval = (60000 / tempo) / 4;

    const tick = () => {
      setCurrentStep((step) => {
        const next = (step + 1) % 16;

        if (selectedTrack.pattern[next]) playKick();
        if (selectedTrack.snare[next]) playSnare();
        if (selectedTrack.hihat[next]) playHihat();

        return next;
      });
    };

    // Play first beat
    if (selectedTrack.pattern[0]) playKick();
    if (selectedTrack.hihat[0]) playHihat();
    setCurrentStep(0);

    intervalRef.current = setInterval(tick, interval);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [playing, tempo, selectedTrack]);

  const selectTrack = (track: Track) => {
    setSelectedTrack(track);
    setTempo(track.bpm);
    setPlaying(false);
    setCurrentStep(0);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Backing Tracks</Text>
      <Text style={styles.subtitle}>Practice along with drum loops</Text>

      {/* Track selector */}
      <View style={styles.trackList}>
        {tracks.map((track) => (
          <Pressable
            key={track.id}
            style={[styles.trackBtn, selectedTrack.id === track.id && styles.trackBtnActive]}
            onPress={() => selectTrack(track)}
          >
            <Text style={[styles.trackName, selectedTrack.id === track.id && styles.trackNameActive]}>
              {track.name}
            </Text>
            <Text style={styles.trackBpm}>{track.bpm} bpm</Text>
          </Pressable>
        ))}
      </View>

      {/* Visual pattern */}
      <View style={styles.patternVisual}>
        <View style={styles.patternRow}>
          <Text style={styles.patternLabel}>K</Text>
          {selectedTrack.pattern.map((hit, i) => (
            <View
              key={i}
              style={[
                styles.patternCell,
                hit === 1 && styles.cellActive,
                currentStep === i && playing && styles.cellCurrent,
                i % 4 === 0 && styles.cellBeat,
              ]}
            />
          ))}
        </View>
        <View style={styles.patternRow}>
          <Text style={styles.patternLabel}>S</Text>
          {selectedTrack.snare.map((hit, i) => (
            <View
              key={i}
              style={[
                styles.patternCell,
                hit === 1 && styles.cellSnare,
                currentStep === i && playing && styles.cellCurrent,
              ]}
            />
          ))}
        </View>
        <View style={styles.patternRow}>
          <Text style={styles.patternLabel}>H</Text>
          {selectedTrack.hihat.map((hit, i) => (
            <View
              key={i}
              style={[
                styles.patternCell,
                hit === 1 && styles.cellHihat,
                currentStep === i && playing && styles.cellCurrent,
              ]}
            />
          ))}
        </View>
      </View>

      {/* Tempo */}
      <View style={styles.tempoRow}>
        <Pressable style={styles.tempoBtn} onPress={() => setTempo((t) => Math.max(60, t - 5))}>
          <Text style={styles.tempoBtnText}>−</Text>
        </Pressable>
        <Text style={styles.tempoText}>{tempo} bpm</Text>
        <Pressable style={styles.tempoBtn} onPress={() => setTempo((t) => Math.min(160, t + 5))}>
          <Text style={styles.tempoBtnText}>+</Text>
        </Pressable>
      </View>

      {/* Play/Stop */}
      <Pressable
        style={[styles.playBtn, playing && styles.stopBtn]}
        onPress={() => { setPlaying(!playing); setCurrentStep(0); }}
      >
        <Text style={styles.playBtnText}>{playing ? 'Stop' : 'Play'}</Text>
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
    marginBottom: 4,
  },
  subtitle: {
    color: '#666',
    fontSize: 13,
    marginBottom: 20,
  },
  trackList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  trackBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#2a2a2a',
  },
  trackBtnActive: {
    backgroundColor: '#4ade80',
  },
  trackName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  trackNameActive: {
    color: '#000',
  },
  trackBpm: {
    color: '#666',
    fontSize: 11,
    marginTop: 2,
  },
  patternVisual: {
    backgroundColor: '#222',
    borderRadius: 10,
    padding: 12,
    marginBottom: 20,
  },
  patternRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  patternLabel: {
    color: '#666',
    fontSize: 12,
    fontWeight: '600',
    width: 20,
  },
  patternCell: {
    flex: 1,
    height: 16,
    marginHorizontal: 1,
    borderRadius: 3,
    backgroundColor: '#333',
  },
  cellActive: {
    backgroundColor: '#4ade80',
  },
  cellSnare: {
    backgroundColor: '#fbbf24',
  },
  cellHihat: {
    backgroundColor: '#60a5fa',
  },
  cellCurrent: {
    borderWidth: 2,
    borderColor: '#fff',
  },
  cellBeat: {
    borderLeftWidth: 2,
    borderLeftColor: '#555',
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
