import { Chord, NoteName } from '../types';

export const commonChords: Chord[] = [
  // Minor chords
  {
    id: 'am',
    name: 'Am',
    root: 'A',
    quality: 'minor',
    voicings: [
      {
        frets: [-1, 0, 2, 2, 1, 0],
        fingers: [0, 0, 2, 3, 1, 0],
      },
    ],
  },
  {
    id: 'em',
    name: 'Em',
    root: 'E',
    quality: 'minor',
    voicings: [
      {
        frets: [0, 0, 0, 2, 2, 0],
        fingers: [0, 0, 0, 2, 3, 0],
      },
    ],
  },
  {
    id: 'dm',
    name: 'Dm',
    root: 'D',
    quality: 'minor',
    voicings: [
      {
        frets: [-1, -1, 0, 2, 3, 1],
        fingers: [0, 0, 0, 2, 3, 1],
      },
    ],
  },
  {
    id: 'bm',
    name: 'Bm',
    root: 'B',
    quality: 'minor',
    voicings: [
      {
        frets: [-1, 2, 4, 4, 3, 2],
        fingers: [0, 1, 3, 4, 2, 1],
        barre: { fromFret: 2, startString: 1, endString: 5 },
      },
    ],
  },
  // Major chords
  {
    id: 'e',
    name: 'E',
    root: 'E',
    quality: 'major',
    voicings: [
      {
        frets: [0, 0, 1, 2, 2, 0],
        fingers: [0, 0, 1, 3, 2, 0],
      },
    ],
  },
  {
    id: 'a',
    name: 'A',
    root: 'A',
    quality: 'major',
    voicings: [
      {
        frets: [-1, 0, 2, 2, 2, 0],
        fingers: [0, 0, 1, 2, 3, 0],
      },
    ],
  },
  {
    id: 'd',
    name: 'D',
    root: 'D',
    quality: 'major',
    voicings: [
      {
        frets: [-1, -1, 0, 2, 3, 2],
        fingers: [0, 0, 0, 1, 3, 2],
      },
    ],
  },
  {
    id: 'g',
    name: 'G',
    root: 'G',
    quality: 'major',
    voicings: [
      {
        frets: [3, 2, 0, 0, 0, 3],
        fingers: [2, 1, 0, 0, 0, 3],
      },
    ],
  },
  {
    id: 'c',
    name: 'C',
    root: 'C',
    quality: 'major',
    voicings: [
      {
        frets: [-1, 3, 2, 0, 1, 0],
        fingers: [0, 3, 2, 0, 1, 0],
      },
    ],
  },
  {
    id: 'f',
    name: 'F',
    root: 'F',
    quality: 'major',
    voicings: [
      {
        frets: [-1, -1, 3, 2, 1, 1],
        fingers: [0, 0, 3, 2, 1, 1],
        barre: { fromFret: 1, startString: 0, endString: 1 },
      },
    ],
  },
  {
    id: 'b',
    name: 'B',
    root: 'B',
    quality: 'major',
    voicings: [
      {
        frets: [-1, 2, 4, 4, 4, 2],
        fingers: [0, 1, 2, 3, 4, 1],
        barre: { fromFret: 2, startString: 1, endString: 5 },
      },
    ],
  },
  // 7th chords
  {
    id: 'e7',
    name: 'E7',
    root: 'E',
    quality: 'dominant 7th',
    voicings: [
      {
        frets: [0, 0, 1, 0, 2, 0],
        fingers: [0, 0, 1, 0, 2, 0],
      },
    ],
  },
  {
    id: 'a7',
    name: 'A7',
    root: 'A',
    quality: 'dominant 7th',
    voicings: [
      {
        frets: [-1, 0, 2, 0, 2, 0],
        fingers: [0, 0, 2, 0, 3, 0],
      },
    ],
  },
  {
    id: 'd7',
    name: 'D7',
    root: 'D',
    quality: 'dominant 7th',
    voicings: [
      {
        frets: [-1, -1, 0, 2, 1, 2],
        fingers: [0, 0, 0, 2, 1, 3],
      },
    ],
  },
  {
    id: 'g7',
    name: 'G7',
    root: 'G',
    quality: 'dominant 7th',
    voicings: [
      {
        frets: [3, 2, 0, 0, 0, 1],
        fingers: [3, 2, 0, 0, 0, 1],
      },
    ],
  },
  {
    id: 'c7',
    name: 'C7',
    root: 'C',
    quality: 'dominant 7th',
    voicings: [
      {
        frets: [-1, 3, 2, 3, 1, 0],
        fingers: [0, 3, 2, 4, 1, 0],
      },
    ],
  },
  {
    id: 'b7',
    name: 'B7',
    root: 'B',
    quality: 'dominant 7th',
    voicings: [
      {
        frets: [-1, 2, 1, 2, 0, 2],
        fingers: [0, 2, 1, 3, 0, 4],
      },
    ],
  },
  // Sus chords
  {
    id: 'dsus2',
    name: 'Dsus2',
    root: 'D',
    quality: 'sus2',
    voicings: [
      {
        frets: [-1, -1, 0, 2, 3, 0],
        fingers: [0, 0, 0, 1, 2, 0],
      },
    ],
  },
  {
    id: 'dsus4',
    name: 'Dsus4',
    root: 'D',
    quality: 'sus4',
    voicings: [
      {
        frets: [-1, -1, 0, 2, 3, 3],
        fingers: [0, 0, 0, 1, 2, 3],
      },
    ],
  },
  {
    id: 'asus2',
    name: 'Asus2',
    root: 'A',
    quality: 'sus2',
    voicings: [
      {
        frets: [-1, 0, 2, 2, 0, 0],
        fingers: [0, 0, 1, 2, 0, 0],
      },
    ],
  },
  {
    id: 'asus4',
    name: 'Asus4',
    root: 'A',
    quality: 'sus4',
    voicings: [
      {
        frets: [-1, 0, 2, 2, 3, 0],
        fingers: [0, 0, 1, 2, 3, 0],
      },
    ],
  },
  // Power chords
  {
    id: 'e5',
    name: 'E5',
    root: 'E',
    quality: 'power',
    voicings: [
      {
        frets: [0, 2, 2, -1, -1, -1],
        fingers: [0, 1, 2, 0, 0, 0],
      },
    ],
  },
  {
    id: 'a5',
    name: 'A5',
    root: 'A',
    quality: 'power',
    voicings: [
      {
        frets: [-1, 0, 2, 2, -1, -1],
        fingers: [0, 0, 1, 2, 0, 0],
      },
    ],
  },
  {
    id: 'd5',
    name: 'D5',
    root: 'D',
    quality: 'power',
    voicings: [
      {
        frets: [-1, -1, 0, 2, 3, -1],
        fingers: [0, 0, 0, 1, 2, 0],
      },
    ],
  },
  {
    id: 'g5',
    name: 'G5',
    root: 'G',
    quality: 'power',
    voicings: [
      {
        frets: [3, 5, 5, -1, -1, -1],
        fingers: [1, 3, 4, 0, 0, 0],
      },
    ],
  },
];

// Helper to find a chord by ID
export const getChordById = (id: string): Chord | undefined =>
  commonChords.find((chord) => chord.id === id.toLowerCase());
