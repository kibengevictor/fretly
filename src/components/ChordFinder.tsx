import React, { useState, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { commonChords } from '../data/chords';

const STRINGS = 6;
const FRETS = 5;
const STRING_NAMES = ['E', 'A', 'D', 'G', 'B', 'e'];

export default function ChordFinder() {
  // -1 = muted, 0 = open, 1-5 = fret number
  const [frets, setFrets] = useState<number[]>([0, 0, 0, 0, 0, 0]);

  const toggleFret = (string: number, fret: number) => {
    setFrets((prev) => {
      const next = [...prev];
      if (fret === 0) {
        // Toggle between open and muted
        next[string] = prev[string] === 0 ? -1 : 0;
      } else {
        // Set fret or clear if same
        next[string] = prev[string] === fret ? 0 : fret;
      }
      return next;
    });
  };

  const clearAll = () => setFrets([0, 0, 0, 0, 0, 0]);

  // Try to identify the chord
  const identifiedChord = useMemo(() => {
    // Simple matching - check if frets match any known voicing
    for (const chord of commonChords) {
      for (const voicing of chord.voicings) {
        const matches = voicing.frets.every((f, i) => {
          if (f === -1 && frets[i] === -1) return true;
          if (f === frets[i]) return true;
          return false;
        });
        if (matches) return chord;
      }
    }

    // Check for partial matches or inversions
    const playedNotes = frets
      .map((f, i) => (f >= 0 ? f : null))
      .filter((f) => f !== null);

    if (playedNotes.length < 2) return null;

    // Could add more sophisticated chord detection here
    return null;
  }, [frets]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Chord Finder</Text>
      <Text style={styles.subtitle}>Tap frets to build a chord shape</Text>

      {/* Fretboard */}
      <View style={styles.fretboard}>
        {/* Nut */}
        <View style={styles.nut}>
          {frets.map((f, i) => (
            <Pressable
              key={i}
              style={[styles.nutCell, f === -1 && styles.mutedCell]}
              onPress={() => toggleFret(i, 0)}
            >
              <Text style={styles.nutText}>
                {f === -1 ? '×' : f === 0 ? 'O' : ''}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Frets */}
        {Array.from({ length: FRETS }, (_, fretNum) => (
          <View key={fretNum} style={styles.fretRow}>
            <Text style={styles.fretNum}>{fretNum + 1}</Text>
            {Array.from({ length: STRINGS }, (_, stringNum) => {
              const isPressed = frets[stringNum] === fretNum + 1;
              return (
                <Pressable
                  key={stringNum}
                  style={[styles.fretCell, isPressed && styles.pressedCell]}
                  onPress={() => toggleFret(stringNum, fretNum + 1)}
                >
                  {isPressed && <View style={styles.finger} />}
                </Pressable>
              );
            })}
          </View>
        ))}

        {/* String names */}
        <View style={styles.stringNames}>
          {STRING_NAMES.map((name, i) => (
            <Text key={i} style={styles.stringName}>{name}</Text>
          ))}
        </View>
      </View>

      {/* Result */}
      <View style={styles.result}>
        {identifiedChord ? (
          <>
            <Text style={styles.chordName}>{identifiedChord.name}</Text>
            <Text style={styles.chordQuality}>{identifiedChord.quality}</Text>
          </>
        ) : (
          <Text style={styles.unknown}>
            {frets.some((f) => f > 0) ? 'Unknown chord' : 'Tap frets to start'}
          </Text>
        )}
      </View>

      {/* Clear button */}
      <Pressable style={styles.clearBtn} onPress={clearAll}>
        <Text style={styles.clearBtnText}>Clear</Text>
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
  fretboard: {
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
  },
  nut: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderBottomWidth: 4,
    borderBottomColor: '#fbbf24',
    paddingBottom: 8,
    marginBottom: 4,
  },
  nutCell: {
    width: 36,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mutedCell: {},
  nutText: {
    color: '#888',
    fontSize: 16,
    fontWeight: '600',
  },
  fretRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#444',
    paddingVertical: 2,
  },
  fretNum: {
    color: '#555',
    fontSize: 12,
    width: 20,
  },
  fretCell: {
    flex: 1,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: '#555',
  },
  pressedCell: {},
  finger: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#4ade80',
  },
  stringNames: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 8,
    marginLeft: 20,
  },
  stringName: {
    color: '#666',
    fontSize: 12,
    width: 36,
    textAlign: 'center',
  },
  result: {
    alignItems: 'center',
    marginBottom: 16,
  },
  chordName: {
    color: '#4ade80',
    fontSize: 36,
    fontWeight: '700',
  },
  chordQuality: {
    color: '#888',
    fontSize: 14,
    textTransform: 'capitalize',
  },
  unknown: {
    color: '#666',
    fontSize: 16,
  },
  clearBtn: {
    backgroundColor: '#2a2a2a',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  clearBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '500',
  },
});
