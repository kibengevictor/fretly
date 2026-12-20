import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Rect, Text as SvgText } from 'react-native-svg';
import { Chord } from '../types';
import { useSettings } from '../contexts/SettingsContext';

interface ChordDiagramProps {
  chord: Chord;
  size?: 'small' | 'medium' | 'large';
  showTitle?: boolean;
}

const COLORS = {
  background: '#0f1419',
  fret: '#3d4a5c',
  nut: '#e8c860',
  string: '#8fa0b8',
  finger: '#31c778',
  fingerText: '#071310',
  muted: '#ef4444',
  open: '#31c778',
  barre: '#31c778',
  label: '#9eb3c8',
};

export default function ChordDiagram({ chord, size = 'medium', showTitle = true }: ChordDiagramProps) {
  const { settings } = useSettings();
  const voicing = chord.voicings[0];

  // Size configurations
  const config = {
    small: { width: 100, height: 130, fretHeight: 22, stringSpacing: 14, dotSize: 12, fontSize: 8 },
    medium: { width: 160, height: 200, fretHeight: 32, stringSpacing: 24, dotSize: 18, fontSize: 11 },
    large: { width: 220, height: 280, fretHeight: 44, stringSpacing: 34, dotSize: 24, fontSize: 14 },
  }[size];

  const { width, height, fretHeight, stringSpacing, dotSize, fontSize } = config;
  const nutHeight = 6;
  const topPadding = 30;
  const leftPadding = 20;
  const boardWidth = stringSpacing * 5;
  const boardHeight = fretHeight * 4;

  // Mirror for left-handed players
  const getFretX = (stringIndex: number) => {
    const x = leftPadding + stringIndex * stringSpacing;
    return settings.handedness === 'left' ? width - x : x;
  };

  // Find the minimum fret to display (for barre chords higher up the neck)
  const playedFrets = voicing.frets.filter(f => f > 0);
  const minFret = playedFrets.length > 0 ? Math.min(...playedFrets) : 1;
  const maxFret = playedFrets.length > 0 ? Math.max(...playedFrets) : 4;
  const startFret = minFret > 4 ? minFret - 1 : 0;
  const showPosition = startFret > 0;

  return (
    <View style={[styles.container, { width, minHeight: height + (showTitle ? 50 : 0) }]}>
      {showTitle && (
        <View style={styles.header}>
          <Text style={styles.chordName}>{chord.name}</Text>
          <Text style={styles.quality}>{chord.quality}</Text>
        </View>
      )}

      <View style={[styles.diagramContainer, { width, height }]}>
        <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          {/* Background */}
          <Rect x={0} y={0} width={width} height={height} fill={COLORS.background} rx={12} />

          {/* Nut or position indicator */}
          {!showPosition ? (
            <Rect
              x={leftPadding - 2}
              y={topPadding - nutHeight}
              width={boardWidth + 4}
              height={nutHeight}
              fill={COLORS.nut}
              rx={2}
            />
          ) : (
            <SvgText
              x={leftPadding - 14}
              y={topPadding + fretHeight / 2 + 4}
              fill={COLORS.label}
              fontSize={fontSize}
              fontWeight="bold"
            >
              {startFret + 1}
            </SvgText>
          )}

          {/* Frets */}
          {[0, 1, 2, 3, 4].map(fret => (
            <Line
              key={`fret-${fret}`}
              x1={leftPadding - 2}
              y1={topPadding + fret * fretHeight}
              x2={leftPadding + boardWidth + 2}
              y2={topPadding + fret * fretHeight}
              stroke={fret === 0 && !showPosition ? COLORS.nut : COLORS.fret}
              strokeWidth={fret === 0 && !showPosition ? 3 : 1.5}
            />
          ))}

          {/* Strings */}
          {[0, 1, 2, 3, 4, 5].map(string => (
            <Line
              key={`string-${string}`}
              x1={getFretX(string)}
              y1={topPadding}
              x2={getFretX(string)}
              y2={topPadding + boardHeight}
              stroke={COLORS.string}
              strokeWidth={string < 3 ? 2 : 1.2}
            />
          ))}

          {/* Barre indicator */}
          {voicing.barre && (
            <Rect
              x={Math.min(getFretX(voicing.barre.startString), getFretX(voicing.barre.endString)) - dotSize / 2}
              y={topPadding + (voicing.barre.fromFret - startFret - 0.5) * fretHeight - dotSize / 2}
              width={Math.abs(getFretX(voicing.barre.endString) - getFretX(voicing.barre.startString)) + dotSize}
              height={dotSize}
              rx={dotSize / 2}
              fill={COLORS.barre}
              opacity={0.9}
            />
          )}

          {/* Finger positions and muted/open indicators */}
          {voicing.frets.map((fret, stringIndex) => {
            const x = getFretX(stringIndex);

            if (fret === -1) {
              // Muted string - X
              return (
                <SvgText
                  key={`mute-${stringIndex}`}
                  x={x}
                  y={topPadding - 12}
                  fill={COLORS.muted}
                  fontSize={fontSize + 2}
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  ×
                </SvgText>
              );
            }

            if (fret === 0) {
              // Open string - O
              return (
                <Circle
                  key={`open-${stringIndex}`}
                  cx={x}
                  cy={topPadding - 12}
                  r={dotSize / 3}
                  fill="none"
                  stroke={COLORS.open}
                  strokeWidth={2}
                />
              );
            }

            // Finger position
            const adjustedFret = fret - startFret;
            const y = topPadding + (adjustedFret - 0.5) * fretHeight;
            const finger = voicing.fingers[stringIndex];

            // Skip if this is part of a barre (except the first finger)
            if (voicing.barre &&
                fret === voicing.barre.fromFret &&
                stringIndex > voicing.barre.startString &&
                stringIndex <= voicing.barre.endString) {
              return null;
            }

            return (
              <React.Fragment key={`finger-${stringIndex}`}>
                <Circle
                  cx={x}
                  cy={y}
                  r={dotSize / 2}
                  fill={COLORS.finger}
                />
                {finger > 0 && (
                  <SvgText
                    x={x}
                    y={y + fontSize / 3}
                    fill={COLORS.fingerText}
                    fontSize={fontSize}
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    {finger}
                  </SvgText>
                )}
              </React.Fragment>
            );
          })}
        </Svg>
      </View>

      <Text style={styles.hint}>
        {settings.handedness === 'left' ? 'Mirrored for left-handed players' : 'Low E string on the left'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginBottom: 12,
  },
  chordName: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  quality: {
    color: '#7a8fa6',
    fontSize: 14,
    textTransform: 'capitalize',
  },
  diagramContainer: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  hint: {
    color: '#5a6a7d',
    fontSize: 11,
    marginTop: 8,
    fontStyle: 'italic',
  },
});
