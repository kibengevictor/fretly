import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getChordById, commonChords } from '../data/chords';
import ChordDiagram from './ChordDiagram';
import { playClick, initMetronome } from '../utils/metronomeAudio';

const CHORD_SETS = [
  { name: 'Beginner', ids: ['em', 'am', 'd', 'g', 'c'] },
  { name: 'Open Chords', ids: ['a', 'am', 'c', 'd', 'dm', 'e', 'em', 'g'] },
  { name: 'Barre Chords', ids: ['f', 'bm', 'b'] },
  { name: '7th Chords', ids: ['a7', 'd7', 'e7', 'g7'] },
];

export default function ChordDrill() {
  const [selectedSet, setSelectedSet] = useState(CHORD_SETS[0]);
  const [tempo, setTempo] = useState(60);
  const [beatsPerChord, setBeatsPerChord] = useState(4);
  const [running, setRunning] = useState(false);
  const [currentChordIndex, setCurrentChordIndex] = useState(0);
  const [beat, setBeat] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const chordIds = selectedSet.ids;

  useEffect(() => {
    initMetronome();
  }, []);

  const startDrill = () => {
    setCountdown(4);
    setCurrentChordIndex(0);
    setBeat(0);
  };

  // Countdown before starting
  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      setCountdown(null);
      setRunning(true);
      return;
    }
    const t = setTimeout(() => {
      playClick(countdown === 4);
      setCountdown(countdown - 1);
    }, 60000 / tempo);
    return () => clearTimeout(t);
  }, [countdown, tempo]);

  // Main drill loop
  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    playClick(true);

    intervalRef.current = setInterval(() => {
      setBeat((b) => {
        const nextBeat = b + 1;
        if (nextBeat >= beatsPerChord) {
          // Move to next chord
          setCurrentChordIndex((idx) => {
            const nextIdx = idx + 1;
            if (nextIdx >= chordIds.length) {
              // Loop back or complete
              return 0;
            }
            return nextIdx;
          });
          playClick(true); // Accent on chord change
          return 0;
        }
        playClick(false);
        return nextBeat;
      });
    }, 60000 / tempo);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, tempo, beatsPerChord, chordIds.length]);

  const stopDrill = () => {
    setRunning(false);
    setCountdown(null);
    setBeat(0);
    setCurrentChordIndex(0);
  };

  const currentChord = getChordById(chordIds[currentChordIndex]);
  const nextChordId = chordIds[(currentChordIndex + 1) % chordIds.length];
  const nextChord = getChordById(nextChordId);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Chord Drill</Text>

      {/* Chord set selector */}
      {!running && countdown === null && (
        <View style={styles.setSelector}>
          {CHORD_SETS.map((set) => (
            <Pressable
              key={set.name}
              style={[styles.setBtn, selectedSet.name === set.name && styles.setBtnActive]}
              onPress={() => setSelectedSet(set)}
            >
              <Text style={[styles.setBtnText, selectedSet.name === set.name && styles.setBtnTextActive]}>
                {set.name}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      {/* Countdown overlay */}
      {countdown !== null && (
        <View style={styles.countdown}>
          <Text style={styles.countdownNum}>{countdown}</Text>
          <Text style={styles.countdownText}>Get ready...</Text>
        </View>
      )}

      {/* Current chord */}
      <View style={styles.currentChord}>
        {currentChord && <ChordDiagram chord={currentChord} size="large" />}
      </View>

      {/* Beat indicator */}
      <View style={styles.beats}>
        {Array.from({ length: beatsPerChord }, (_, i) => (
          <View
            key={i}
            style={[
              styles.beat,
              running && beat === i && styles.beatActive,
              i === 0 && running && beat === i && styles.beatAccent,
            ]}
          />
        ))}
      </View>

      {/* Next chord preview */}
      {running && nextChord && (
        <View style={styles.nextChord}>
          <Text style={styles.nextLabel}>Next:</Text>
          <Text style={styles.nextName}>{nextChord.name}</Text>
        </View>
      )}

      {/* Tempo control */}
      {!running && countdown === null && (
        <View style={styles.tempoRow}>
          <Pressable style={styles.tempoBtn} onPress={() => setTempo((t) => Math.max(40, t - 10))}>
            <Text style={styles.tempoBtnText}>−</Text>
          </Pressable>
          <Text style={styles.tempoText}>{tempo} bpm</Text>
          <Pressable style={styles.tempoBtn} onPress={() => setTempo((t) => Math.min(200, t + 10))}>
            <Text style={styles.tempoBtnText}>+</Text>
          </Pressable>
        </View>
      )}

      {/* Chord sequence */}
      <View style={styles.sequence}>
        {chordIds.map((id, i) => (
          <Text
            key={i}
            style={[styles.seqChord, i === currentChordIndex && running && styles.seqChordActive]}
          >
            {getChordById(id)?.name || id}
          </Text>
        ))}
      </View>

      {/* Controls */}
      <Pressable
        style={[styles.btn, running && styles.btnStop]}
        onPress={running ? stopDrill : startDrill}
      >
        <Text style={styles.btnText}>{running ? 'Stop' : 'Start Drill'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    alignItems: 'center',
    padding: 20,
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    alignSelf: 'flex-start',
  },
  setSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
    alignSelf: 'stretch',
  },
  setBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#2a2a2a',
  },
  setBtnActive: {
    backgroundColor: '#4ade80',
  },
  setBtnText: {
    color: '#888',
    fontSize: 13,
    fontWeight: '500',
  },
  setBtnTextActive: {
    color: '#000',
  },
  countdown: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  countdownNum: {
    fontSize: 120,
    fontWeight: '200',
    color: '#4ade80',
  },
  countdownText: {
    fontSize: 18,
    color: '#666',
    marginTop: 10,
  },
  currentChord: {
    marginBottom: 20,
  },
  beats: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  beat: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2a2a2a',
  },
  beatActive: {
    backgroundColor: '#4ade80',
  },
  beatAccent: {
    backgroundColor: '#fbbf24',
  },
  nextChord: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  nextLabel: {
    color: '#666',
    fontSize: 14,
  },
  nextName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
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
  sequence: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 24,
  },
  seqChord: {
    color: '#555',
    fontSize: 16,
    fontWeight: '500',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#1a1a1a',
    borderRadius: 6,
  },
  seqChordActive: {
    color: '#4ade80',
    backgroundColor: '#1a2a1a',
  },
  btn: {
    backgroundColor: '#4ade80',
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 12,
  },
  btnStop: {
    backgroundColor: '#f87171',
  },
  btnText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '600',
  },
});
