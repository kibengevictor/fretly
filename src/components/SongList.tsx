import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { sampleSongs } from '../data/songs';
import { useProgress } from '../contexts/ProgressContext';
import { Song } from '../types';

const SCROLL_SPEEDS = [
  { label: 'Off', value: 0 },
  { label: 'Slow', value: 30 },
  { label: 'Med', value: 60 },
  { label: 'Fast', value: 100 },
];

const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function transpose(chord: string, semitones: number) {
  const match = chord.match(/^([A-G](?:#|b)?)(.*)$/);
  if (!match) return chord;
  const note = match[1].replace('b', '#');
  const idx = noteNames.indexOf(note);
  if (idx === -1) return chord;
  return `${noteNames[(idx + semitones + 120) % 12]}${match[2]}`;
}

export default function SongList() {
  const { progress, markSongPracticed, toggleFavorite } = useProgress();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Song | null>(null);
  const [trans, setTrans] = useState(0);
  const [scrollSpeed, setScrollSpeed] = useState(0);
  const [showFavorites, setShowFavorites] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const scrollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const songs = useMemo(() => {
    const q = query.trim().toLowerCase();
    let filtered = sampleSongs.filter((s) =>
      !q || `${s.title} ${s.artist} ${s.genre}`.toLowerCase().includes(q)
    );
    if (showFavorites) {
      filtered = filtered.filter((s) => progress.favoriteSongs.includes(s.id));
    }
    return filtered;
  }, [query, showFavorites, progress.favoriteSongs]);

  // Auto-scroll effect
  useEffect(() => {
    if (scrollIntervalRef.current) {
      clearInterval(scrollIntervalRef.current);
      scrollIntervalRef.current = null;
    }

    if (!selected || scrollSpeed === 0) return;

    let yOffset = 0;
    scrollIntervalRef.current = setInterval(() => {
      yOffset += scrollSpeed / 60; // Smooth scroll
      scrollRef.current?.scrollTo({ y: yOffset, animated: false });
    }, 1000 / 60);

    return () => {
      if (scrollIntervalRef.current) {
        clearInterval(scrollIntervalRef.current);
      }
    };
  }, [selected, scrollSpeed]);

  const openSong = (song: Song) => {
    setSelected(song);
    setTrans(0);
    setScrollSpeed(0);
  };

  const closeSong = () => {
    setSelected(null);
    setScrollSpeed(0);
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchWrap}>
        <TextInput
          style={styles.search}
          placeholder="Search songs..."
          placeholderTextColor="#555"
          value={query}
          onChangeText={setQuery}
        />
        <Pressable
          style={[styles.favFilter, showFavorites && styles.favFilterActive]}
          onPress={() => setShowFavorites(!showFavorites)}
        >
          <Text style={styles.favFilterText}>{showFavorites ? '♥' : '♡'}</Text>
        </Pressable>
      </View>

      <FlatList
        data={songs}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<Text style={styles.empty}>No songs found</Text>}
        renderItem={({ item }) => {
          const practiced = progress.practicedSongs.includes(item.id);
          return (
            <Pressable style={styles.card} onPress={() => openSong(item)}>
              <View style={styles.cardMain}>
                <Text style={styles.songTitle}>{item.title}</Text>
                <Text style={styles.songArtist}>{item.artist}</Text>
              </View>
              <View style={styles.cardMeta}>
                <Text style={styles.meta}>{item.key} · {item.tempo} bpm</Text>
                <Text style={[styles.level, item.difficulty === 'beginner' && styles.levelBeginner]}>
                  {item.difficulty}
                </Text>
              </View>
              {practiced && <Text style={styles.practiced}>✓</Text>}
            </Pressable>
          );
        }}
      />

      <Modal visible={!!selected} animationType="slide" onRequestClose={closeSong}>
        {selected && (
          <View style={styles.modal}>
            <ScrollView ref={scrollRef} contentContainerStyle={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Pressable onPress={closeSong} style={styles.back}>
                  <Text style={styles.backText}>← Back</Text>
                </Pressable>
                <Pressable
                  style={styles.favBtn}
                  onPress={() => toggleFavorite(selected.id)}
                >
                  <Text style={styles.favBtnText}>
                    {progress.favoriteSongs.includes(selected.id) ? '♥' : '♡'}
                  </Text>
                </Pressable>
              </View>

              <Text style={styles.modalGenre}>{selected.genre}</Text>
              <Text style={styles.modalTitle}>{selected.title}</Text>
              <Text style={styles.modalArtist}>{selected.artist}</Text>

              {/* Transpose */}
              <View style={styles.transRow}>
                <Pressable style={styles.transBtn} onPress={() => setTrans(trans - 1)}>
                  <Text style={styles.transBtnText}>−</Text>
                </Pressable>
                <Text style={styles.transKey}>
                  {transpose(selected.key, trans)}
                  {trans !== 0 && <Text style={styles.transOffset}> ({trans > 0 ? '+' : ''}{trans})</Text>}
                </Text>
                <Pressable style={styles.transBtn} onPress={() => setTrans(trans + 1)}>
                  <Text style={styles.transBtnText}>+</Text>
                </Pressable>
              </View>

              {/* Chart */}
              <View style={styles.chart}>
                {selected.sections ? (
                  selected.sections.map((section) => (
                    <View key={section.title} style={styles.section}>
                      <Text style={styles.sectionTitle}>{section.title}</Text>
                      {section.lines.map((line, i) => (
                        <View key={i} style={styles.line}>
                          <Text style={styles.lineChords}>
                            {line.chords.split(/\s+/).map((c) => transpose(c, trans)).join('  ')}
                          </Text>
                          <Text style={styles.lineLyrics}>{line.lyrics}</Text>
                        </View>
                      ))}
                    </View>
                  ))
                ) : (
                  <Text style={styles.simpleChart}>
                    {selected.chart.split(' ').map((c) => transpose(c, trans)).join('  ')}
                  </Text>
                )}
              </View>

              {/* Auto-scroll controls */}
              <View style={styles.autoScrollRow}>
                <Text style={styles.autoScrollLabel}>Auto-scroll:</Text>
                {SCROLL_SPEEDS.map((speed) => (
                  <Pressable
                    key={speed.label}
                    style={[styles.scrollSpeedBtn, scrollSpeed === speed.value && styles.scrollSpeedBtnActive]}
                    onPress={() => setScrollSpeed(speed.value)}
                  >
                    <Text style={[styles.scrollSpeedText, scrollSpeed === speed.value && styles.scrollSpeedTextActive]}>
                      {speed.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Pressable
                style={[styles.practiceBtn, progress.practicedSongs.includes(selected.id) && styles.practiceBtnDone]}
                onPress={() => markSongPracticed(selected.id)}
              >
                <Text style={styles.practiceBtnText}>
                  {progress.practicedSongs.includes(selected.id) ? 'Practiced ✓' : 'Mark as practiced'}
                </Text>
              </Pressable>
            </ScrollView>
          </View>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchWrap: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginBottom: 16, gap: 10 },
  search: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    color: '#fff',
  },
  favFilter: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#1a1a1a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  favFilterActive: {
    backgroundColor: '#4ade80',
  },
  favFilterText: {
    fontSize: 20,
    color: '#f87171',
  },
  list: { paddingHorizontal: 20, gap: 10, paddingBottom: 24 },
  card: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
  },
  cardMain: { marginBottom: 10 },
  songTitle: { color: '#fff', fontSize: 17, fontWeight: '600' },
  songArtist: { color: '#888', fontSize: 14, marginTop: 2 },
  cardMeta: { flexDirection: 'row', justifyContent: 'space-between' },
  meta: { color: '#666', fontSize: 13 },
  level: { color: '#888', fontSize: 12, textTransform: 'capitalize' },
  levelBeginner: { color: '#4ade80' },
  practiced: { position: 'absolute', right: 16, top: 16, color: '#4ade80', fontSize: 16 },
  empty: { color: '#555', textAlign: 'center', paddingVertical: 40 },
  modal: { flex: 1, backgroundColor: '#111' },
  modalContent: { padding: 24, paddingBottom: 60 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  back: {},
  backText: { color: '#4ade80', fontSize: 16 },
  favBtn: { width: 44, height: 44, borderRadius: 10, backgroundColor: '#1a1a1a', alignItems: 'center', justifyContent: 'center' },
  favBtnText: { fontSize: 22, color: '#f87171' },
  modalGenre: { color: '#666', fontSize: 12, fontWeight: '500', textTransform: 'uppercase', marginBottom: 4 },
  modalTitle: { color: '#fff', fontSize: 28, fontWeight: '700', letterSpacing: -0.5 },
  modalArtist: { color: '#888', fontSize: 17, marginTop: 4, marginBottom: 24 },
  transRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20, marginBottom: 24 },
  transBtn: { width: 44, height: 44, borderRadius: 10, backgroundColor: '#1a1a1a', alignItems: 'center', justifyContent: 'center' },
  transBtnText: { color: '#fff', fontSize: 24, fontWeight: '300' },
  transKey: { color: '#fff', fontSize: 24, fontWeight: '600', minWidth: 80, textAlign: 'center' },
  transOffset: { color: '#666', fontSize: 14 },
  chart: { backgroundColor: '#1a1a1a', borderRadius: 12, padding: 20, marginBottom: 24 },
  section: { marginBottom: 20 },
  sectionTitle: { color: '#666', fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 },
  line: { marginBottom: 12 },
  lineChords: { color: '#a78bfa', fontSize: 14, fontWeight: '500', marginBottom: 2 },
  lineLyrics: { color: '#ccc', fontSize: 16, lineHeight: 24 },
  simpleChart: { color: '#fbbf24', fontSize: 20, fontWeight: '600', letterSpacing: 1 },
  autoScrollRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
    backgroundColor: '#1a1a1a',
    borderRadius: 10,
    padding: 12,
  },
  autoScrollLabel: {
    color: '#888',
    fontSize: 13,
    marginRight: 4,
  },
  scrollSpeedBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#2a2a2a',
  },
  scrollSpeedBtnActive: {
    backgroundColor: '#4ade80',
  },
  scrollSpeedText: {
    color: '#888',
    fontSize: 13,
    fontWeight: '500',
  },
  scrollSpeedTextActive: {
    color: '#000',
  },
  practiceBtn: { backgroundColor: '#4ade80', borderRadius: 10, padding: 18, alignItems: 'center' },
  practiceBtnDone: { backgroundColor: '#2a2a2a' },
  practiceBtnText: { color: '#000', fontSize: 16, fontWeight: '600' },
});
