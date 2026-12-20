import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { builtInTunings } from '../data/tunings';
import { useSettings } from '../contexts/SettingsContext';
import usePitchDetection from '../hooks/usePitchDetection';
import GuitarGlyph, { StringStatus } from './GuitarGlyph';
import {
  centsBetween,
  findNearestTarget,
  frequencyToNote,
  getTuningTargets,
} from '../utils/music';
import { playReferenceTone, stopReferenceTone } from '../utils/audio';

const IN_TUNE_THRESHOLD = 3;

export default function Tuner() {
  const { settings } = useSettings();
  const [tuning, setTuning] = useState(builtInTunings[0]);
  const [manualString, setManualString] = useState<number | null>(null);
  const [tuned, setTuned] = useState<Record<number, boolean>>({});
  const [playing, setPlaying] = useState<number | null>(null);
  const { frequency, listening, error, start, stop } = usePitchDetection();

  useEffect(() => {
    start();
    return () => stop();
  }, [start, stop]);

  useEffect(() => {
    setManualString(null);
    setTuned({});
  }, [tuning]);

  const targets = useMemo(
    () => getTuningTargets(tuning, settings.a4Frequency),
    [tuning, settings.a4Frequency]
  );

  const detected = frequency ? frequencyToNote(frequency, settings.a4Frequency) : null;

  const target = useMemo(() => {
    if (manualString !== null) {
      return targets.find((t) => t.stringNumber === manualString) ?? null;
    }
    return frequency ? findNearestTarget(frequency, targets) : null;
  }, [manualString, frequency, targets]);

  const cents = frequency && target ? centsBetween(frequency, target.frequency) : null;
  const inTune = cents !== null && Math.abs(cents) <= IN_TUNE_THRESHOLD;

  useEffect(() => {
    if (target && cents !== null) {
      setTuned((prev) => ({ ...prev, [target.stringNumber]: inTune }));
    }
  }, [target, cents, inTune]);

  const playTone = useCallback(async (stringNum: number, freq: number) => {
    if (playing === stringNum) {
      await stopReferenceTone();
      setPlaying(null);
    } else {
      setPlaying(stringNum);
      await playReferenceTone(freq, 2000);
      setPlaying(null);
    }
  }, [playing]);

  // Build string status for guitar glyph
  const glyphStrings = targets.map((t) => {
    const isActive = target?.stringNumber === t.stringNumber;
    const isTuned = isActive ? inTune : tuned[t.stringNumber];
    return {
      stringNumber: t.stringNumber,
      status: (isTuned ? 'in-tune' : isActive ? 'out' : 'unknown') as StringStatus,
    };
  });

  // Status
  let status = 'Pluck a string';
  let statusColor = '#666';

  if (error) {
    status = 'No mic access';
    statusColor = '#f87171';
  } else if (!listening) {
    status = 'Tap to start';
  } else if (inTune) {
    status = 'In tune';
    statusColor = '#4ade80';
  } else if (cents !== null) {
    status = cents > 0 ? 'Too sharp ↓' : 'Too flat ↑';
    statusColor = '#fbbf24';
  }

  const displayNote = target?.note ?? detected?.note ?? '—';
  const displayOctave = target?.octave ?? detected?.octave ?? '';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Tuning selector */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tunings}>
        {builtInTunings.map((t) => (
          <Pressable
            key={t.id}
            style={[styles.tuningBtn, tuning.id === t.id && styles.tuningBtnActive]}
            onPress={() => setTuning(t)}
          >
            <Text style={[styles.tuningText, tuning.id === t.id && styles.tuningTextActive]}>
              {t.name}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Main display */}
      <View style={styles.display}>
        <Text style={[styles.note, { color: inTune ? '#4ade80' : '#fff' }]}>
          {displayNote}
          <Text style={styles.octave}>{displayOctave}</Text>
        </Text>

        <Text style={[styles.cents, { color: statusColor }]}>
          {cents !== null ? `${cents > 0 ? '+' : ''}${Math.round(cents)}¢` : '—'}
        </Text>

        {/* Meter */}
        <View style={styles.meter}>
          <View style={styles.meterTrack}>
            <View style={styles.meterCenter} />
            {cents !== null && (
              <View
                style={[
                  styles.meterNeedle,
                  {
                    left: `${50 + Math.max(-50, Math.min(50, cents))}%`,
                    backgroundColor: inTune ? '#4ade80' : '#fbbf24',
                  },
                ]}
              />
            )}
          </View>
        </View>

        <Text style={[styles.status, { color: statusColor }]}>{status}</Text>

        {frequency && (
          <Text style={styles.hz}>{frequency.toFixed(1)} Hz</Text>
        )}
      </View>

      {/* Guitar */}
      <View style={styles.guitar}>
        <GuitarGlyph strings={glyphStrings} />
      </View>

      {/* Strings */}
      <View style={styles.strings}>
        {targets.map((t) => {
          const isActive = target?.stringNumber === t.stringNumber;
          const isTuned = isActive ? inTune : tuned[t.stringNumber];
          const isPlaying = playing === t.stringNumber;

          return (
            <Pressable
              key={t.stringNumber}
              style={[
                styles.string,
                isActive && styles.stringActive,
                isTuned && styles.stringTuned,
              ]}
              onPress={() => setManualString(manualString === t.stringNumber ? null : t.stringNumber)}
              onLongPress={() => playTone(t.stringNumber, t.frequency)}
            >
              <Text style={styles.stringNum}>{t.stringNumber}</Text>
              <Text style={[
                styles.stringNote,
                isTuned && styles.stringNoteTuned,
                isPlaying && styles.stringNotePlaying,
              ]}>
                {t.note}{t.octave}
              </Text>
              {isPlaying && <Text style={styles.playing}>♪</Text>}
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.hint}>
        Tap a string to focus. Long press to hear it.
      </Text>

      {/* Controls */}
      <View style={styles.controls}>
        <Pressable
          style={[styles.micBtn, listening && styles.micBtnActive]}
          onPress={() => (listening ? stop() : start())}
        >
          <Text style={styles.micBtnText}>{listening ? 'Stop' : 'Start'}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111',
  },
  content: {
    padding: 20,
    alignItems: 'center',
  },
  tunings: {
    marginBottom: 32,
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  tuningBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
    marginRight: 8,
    backgroundColor: '#1a1a1a',
  },
  tuningBtnActive: {
    backgroundColor: '#4ade80',
  },
  tuningText: {
    color: '#888',
    fontSize: 13,
    fontWeight: '500',
  },
  tuningTextActive: {
    color: '#000',
  },
  display: {
    alignItems: 'center',
    marginBottom: 32,
  },
  note: {
    fontSize: 72,
    fontWeight: '700',
    letterSpacing: -2,
  },
  octave: {
    fontSize: 32,
    fontWeight: '400',
  },
  cents: {
    fontSize: 20,
    fontWeight: '500',
    marginTop: 4,
  },
  meter: {
    width: '100%',
    maxWidth: 280,
    marginVertical: 20,
  },
  meterTrack: {
    height: 8,
    backgroundColor: '#222',
    borderRadius: 4,
    position: 'relative',
  },
  meterCenter: {
    position: 'absolute',
    left: '50%',
    top: -4,
    width: 2,
    height: 16,
    backgroundColor: '#444',
    marginLeft: -1,
  },
  meterNeedle: {
    position: 'absolute',
    top: -2,
    width: 6,
    height: 12,
    borderRadius: 3,
    marginLeft: -3,
  },
  status: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  hz: {
    color: '#555',
    fontSize: 13,
  },
  guitar: {
    alignItems: 'center',
    marginBottom: 24,
  },
  strings: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 16,
  },
  string: {
    width: 56,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#1a1a1a',
    alignItems: 'center',
  },
  stringActive: {
    backgroundColor: '#2a2a2a',
  },
  stringTuned: {
    backgroundColor: '#1a2a1a',
  },
  stringNum: {
    color: '#555',
    fontSize: 11,
    marginBottom: 2,
  },
  stringNote: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  stringNoteTuned: {
    color: '#4ade80',
  },
  stringNotePlaying: {
    color: '#fbbf24',
  },
  playing: {
    color: '#fbbf24',
    fontSize: 10,
    marginTop: 2,
  },
  hint: {
    color: '#555',
    fontSize: 13,
    marginBottom: 24,
  },
  controls: {
    flexDirection: 'row',
    gap: 12,
  },
  micBtn: {
    backgroundColor: '#4ade80',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 10,
  },
  micBtnActive: {
    backgroundColor: '#f87171',
  },
  micBtnText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
});
