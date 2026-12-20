import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

// Frequencies for one octave starting from C4
const NOTES: { [key: string]: number } = {
  'C': 261.63,
  'C#': 277.18,
  'D': 293.66,
  'D#': 311.13,
  'E': 329.63,
  'F': 349.23,
  'F#': 369.99,
  'G': 392.00,
  'G#': 415.30,
  'A': 440.00,
  'A#': 466.16,
  'B': 493.88,
};

const NOTE_NAMES = Object.keys(NOTES);

type Mode = 'notes' | 'intervals';

const INTERVALS = [
  { name: 'Unison', semitones: 0 },
  { name: 'Minor 2nd', semitones: 1 },
  { name: 'Major 2nd', semitones: 2 },
  { name: 'Minor 3rd', semitones: 3 },
  { name: 'Major 3rd', semitones: 4 },
  { name: 'Perfect 4th', semitones: 5 },
  { name: 'Tritone', semitones: 6 },
  { name: 'Perfect 5th', semitones: 7 },
  { name: 'Minor 6th', semitones: 8 },
  { name: 'Major 6th', semitones: 9 },
  { name: 'Minor 7th', semitones: 10 },
  { name: 'Major 7th', semitones: 11 },
  { name: 'Octave', semitones: 12 },
];

export default function EarTraining() {
  const [mode, setMode] = useState<Mode>('notes');
  const [currentNote, setCurrentNote] = useState<string | null>(null);
  const [currentInterval, setCurrentInterval] = useState<number | null>(null);
  const [guess, setGuess] = useState<string | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [showAnswer, setShowAnswer] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.AudioContext) {
      audioRef.current = new AudioContext();
    }
    return () => {
      audioRef.current?.close();
    };
  }, []);

  const playFrequency = (freq: number, duration = 0.5) => {
    if (!audioRef.current) return;

    const ctx = audioRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.value = freq;

    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  };

  const playNote = (note: string) => {
    playFrequency(NOTES[note]);
  };

  const playInterval = (semitones: number) => {
    const baseFreq = NOTES['C'];
    const secondFreq = baseFreq * Math.pow(2, semitones / 12);

    playFrequency(baseFreq, 0.5);
    setTimeout(() => {
      playFrequency(secondFreq, 0.5);
    }, 600);
  };

  const startNoteRound = () => {
    const randomNote = NOTE_NAMES[Math.floor(Math.random() * NOTE_NAMES.length)];
    setCurrentNote(randomNote);
    setGuess(null);
    setShowAnswer(false);
    playNote(randomNote);
  };

  const startIntervalRound = () => {
    // Start with common intervals, then add more as score improves
    const availableIntervals = score.correct < 5
      ? INTERVALS.filter(i => [0, 3, 4, 5, 7, 12].includes(i.semitones))
      : INTERVALS;

    const randomInterval = availableIntervals[Math.floor(Math.random() * availableIntervals.length)];
    setCurrentInterval(randomInterval.semitones);
    setGuess(null);
    setShowAnswer(false);
    playInterval(randomInterval.semitones);
  };

  const handleNoteGuess = (note: string) => {
    if (showAnswer || !currentNote) return;

    setGuess(note);
    setShowAnswer(true);

    if (note === currentNote) {
      setScore((s) => ({ correct: s.correct + 1, total: s.total + 1 }));
    } else {
      setScore((s) => ({ ...s, total: s.total + 1 }));
    }
  };

  const handleIntervalGuess = (semitones: number) => {
    if (showAnswer || currentInterval === null) return;

    setGuess(INTERVALS.find(i => i.semitones === semitones)?.name || '');
    setShowAnswer(true);

    if (semitones === currentInterval) {
      setScore((s) => ({ correct: s.correct + 1, total: s.total + 1 }));
    } else {
      setScore((s) => ({ ...s, total: s.total + 1 }));
    }
  };

  const replay = () => {
    if (mode === 'notes' && currentNote) {
      playNote(currentNote);
    } else if (mode === 'intervals' && currentInterval !== null) {
      playInterval(currentInterval);
    }
  };

  const percentage = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ear Training</Text>

      {/* Mode selector */}
      <View style={styles.modeRow}>
        <Pressable
          style={[styles.modeBtn, mode === 'notes' && styles.modeBtnActive]}
          onPress={() => { setMode('notes'); setCurrentNote(null); setCurrentInterval(null); }}
        >
          <Text style={[styles.modeBtnText, mode === 'notes' && styles.modeBtnTextActive]}>Notes</Text>
        </Pressable>
        <Pressable
          style={[styles.modeBtn, mode === 'intervals' && styles.modeBtnActive]}
          onPress={() => { setMode('intervals'); setCurrentNote(null); setCurrentInterval(null); }}
        >
          <Text style={[styles.modeBtnText, mode === 'intervals' && styles.modeBtnTextActive]}>Intervals</Text>
        </Pressable>
      </View>

      {/* Score */}
      <View style={styles.scoreRow}>
        <Text style={styles.scoreText}>{score.correct}/{score.total}</Text>
        <Text style={styles.percentText}>{percentage}%</Text>
      </View>

      {/* Play / Replay */}
      <View style={styles.playRow}>
        <Pressable
          style={styles.playBtn}
          onPress={mode === 'notes' ? startNoteRound : startIntervalRound}
        >
          <Text style={styles.playBtnText}>
            {(currentNote || currentInterval !== null) ? 'Next' : 'Start'}
          </Text>
        </Pressable>
        {(currentNote || currentInterval !== null) && (
          <Pressable style={styles.replayBtn} onPress={replay}>
            <Text style={styles.replayBtnText}>Replay</Text>
          </Pressable>
        )}
      </View>

      {/* Note choices */}
      {mode === 'notes' && currentNote && (
        <View style={styles.choicesGrid}>
          {NOTE_NAMES.map((note) => {
            const isCorrect = showAnswer && note === currentNote;
            const isWrong = showAnswer && guess === note && note !== currentNote;

            return (
              <Pressable
                key={note}
                style={[
                  styles.choiceBtn,
                  isCorrect && styles.correctBtn,
                  isWrong && styles.wrongBtn,
                ]}
                onPress={() => handleNoteGuess(note)}
              >
                <Text style={[
                  styles.choiceBtnText,
                  (isCorrect || isWrong) && styles.choiceBtnTextActive,
                ]}>{note}</Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {/* Interval choices */}
      {mode === 'intervals' && currentInterval !== null && (
        <View style={styles.intervalsList}>
          {INTERVALS.map((interval) => {
            const isCorrect = showAnswer && interval.semitones === currentInterval;
            const isWrong = showAnswer && guess === interval.name && interval.semitones !== currentInterval;

            return (
              <Pressable
                key={interval.name}
                style={[
                  styles.intervalBtn,
                  isCorrect && styles.correctBtn,
                  isWrong && styles.wrongBtn,
                ]}
                onPress={() => handleIntervalGuess(interval.semitones)}
              >
                <Text style={[
                  styles.intervalBtnText,
                  (isCorrect || isWrong) && styles.choiceBtnTextActive,
                ]}>{interval.name}</Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {/* Instructions */}
      {!currentNote && currentInterval === null && (
        <Text style={styles.instructions}>
          {mode === 'notes'
            ? 'Listen and identify which note is playing'
            : 'Listen and identify the interval between two notes'}
        </Text>
      )}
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
  modeRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#2a2a2a',
    alignItems: 'center',
  },
  modeBtnActive: {
    backgroundColor: '#4ade80',
  },
  modeBtnText: {
    color: '#888',
    fontSize: 15,
    fontWeight: '500',
  },
  modeBtnTextActive: {
    color: '#000',
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'baseline',
    gap: 12,
    marginBottom: 20,
  },
  scoreText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '700',
  },
  percentText: {
    color: '#4ade80',
    fontSize: 18,
    fontWeight: '500',
  },
  playRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  playBtn: {
    flex: 1,
    backgroundColor: '#4ade80',
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
  },
  playBtnText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
  replayBtn: {
    paddingHorizontal: 24,
    backgroundColor: '#2a2a2a',
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
  },
  replayBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  choicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  choiceBtn: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#2a2a2a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  choiceBtnTextActive: {
    color: '#000',
  },
  correctBtn: {
    backgroundColor: '#4ade80',
  },
  wrongBtn: {
    backgroundColor: '#f87171',
  },
  intervalsList: {
    gap: 8,
  },
  intervalBtn: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#2a2a2a',
  },
  intervalBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '500',
    textAlign: 'center',
  },
  instructions: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 20,
  },
});
