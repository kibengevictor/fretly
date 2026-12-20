import React, { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { lessons } from '../data/lessons';
import { getChordById } from '../data/chords';
import { useProgress } from '../contexts/ProgressContext';
import { Lesson } from '../types';
import ChordDiagram from './ChordDiagram';

export default function LessonList() {
  const { progress, markLessonComplete, markChordLearned } = useProgress();
  const [selected, setSelected] = useState<Lesson | null>(null);
  const sorted = useMemo(() => [...lessons].sort((a, b) => a.order - b.order), []);

  const complete = (lesson: Lesson) => {
    markLessonComplete(lesson.id);
    lesson.chordIds.forEach(markChordLearned);
    setSelected(null);
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={sorted}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const done = progress.completedLessons.includes(item.id);
          const unlocked = !item.prerequisites?.length ||
            item.prerequisites.every((p) => progress.completedLessons.includes(p));

          return (
            <Pressable
              style={[styles.card, done && styles.cardDone, !unlocked && styles.cardLocked]}
              onPress={() => unlocked && setSelected(item)}
              disabled={!unlocked}
            >
              <View style={styles.cardHeader}>
                <View style={[styles.num, done && styles.numDone]}>
                  <Text style={[styles.numText, done && styles.numTextDone]}>
                    {done ? '✓' : item.order}
                  </Text>
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardDesc} numberOfLines={2}>{item.content}</Text>
                </View>
              </View>
              <View style={styles.chords}>
                {item.chordIds.slice(0, 4).map((id) => (
                  <Text key={id} style={styles.chord}>{getChordById(id)?.name || id}</Text>
                ))}
              </View>
            </Pressable>
          );
        }}
      />

      <Modal visible={!!selected} animationType="slide" onRequestClose={() => setSelected(null)}>
        {selected && (
          <View style={styles.modal}>
            <ScrollView contentContainerStyle={styles.modalContent}>
              <Pressable onPress={() => setSelected(null)} style={styles.back}>
                <Text style={styles.backText}>← Back</Text>
              </Pressable>

              <Text style={styles.modalNum}>Lesson {selected.order}</Text>
              <Text style={styles.modalTitle}>{selected.title}</Text>
              <Text style={styles.modalSummary}>{selected.summary}</Text>

              {/* Chords */}
              <Text style={styles.section}>Chords</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chordScroll}>
                {selected.chordIds.map((id) => {
                  const chord = getChordById(id);
                  return chord ? (
                    <View key={id} style={styles.chordCard}>
                      <ChordDiagram chord={chord} size="small" showTitle={false} />
                      <Text style={styles.chordName}>{chord.name}</Text>
                    </View>
                  ) : null;
                })}
              </ScrollView>

              {/* Steps */}
              <Text style={styles.section}>How to play</Text>
              <View style={styles.steps}>
                {selected.steps.map((step, i) => (
                  <View key={i} style={styles.step}>
                    <Text style={styles.stepNum}>{i + 1}</Text>
                    <Text style={styles.stepText}>{step}</Text>
                  </View>
                ))}
              </View>

              {/* Tip */}
              <View style={styles.tip}>
                <Text style={styles.tipLabel}>Tip</Text>
                <Text style={styles.tipText}>{selected.practiceTip}</Text>
              </View>

              {/* Drill */}
              {selected.drill && (
                <View style={styles.drill}>
                  <View style={styles.drillHeader}>
                    <Text style={styles.drillTitle}>{selected.drill.title}</Text>
                    <Text style={styles.drillTempo}>{selected.drill.tempo} bpm</Text>
                  </View>
                  <Text style={styles.drillDesc}>{selected.drill.description}</Text>
                </View>
              )}

              <Pressable
                style={[styles.doneBtn, progress.completedLessons.includes(selected.id) && styles.doneBtnDone]}
                onPress={() => complete(selected)}
              >
                <Text style={styles.doneBtnText}>
                  {progress.completedLessons.includes(selected.id) ? 'Completed ✓' : 'Mark complete'}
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
  list: { padding: 20, paddingTop: 0, gap: 12 },
  card: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
  },
  cardDone: {
    backgroundColor: '#1a2a1a',
  },
  cardLocked: {
    opacity: 0.4,
  },
  cardHeader: {
    flexDirection: 'row',
    gap: 14,
  },
  num: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#2a2a2a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  numDone: {
    backgroundColor: '#4ade80',
  },
  numText: {
    color: '#888',
    fontSize: 15,
    fontWeight: '600',
  },
  numTextDone: {
    color: '#000',
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 4,
  },
  cardDesc: {
    color: '#777',
    fontSize: 14,
    lineHeight: 20,
  },
  chords: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
    paddingLeft: 50,
  },
  chord: {
    color: '#4ade80',
    fontSize: 13,
    fontWeight: '600',
    backgroundColor: '#1a2a1a',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  modal: {
    flex: 1,
    backgroundColor: '#111',
  },
  modalContent: {
    padding: 24,
    paddingBottom: 60,
  },
  back: {
    marginBottom: 24,
  },
  backText: {
    color: '#4ade80',
    fontSize: 16,
  },
  modalNum: {
    color: '#666',
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 4,
  },
  modalTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
    marginBottom: 12,
  },
  modalSummary: {
    color: '#999',
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 32,
  },
  section: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  chordScroll: {
    marginBottom: 32,
    marginHorizontal: -24,
    paddingHorizontal: 24,
  },
  chordCard: {
    alignItems: 'center',
    marginRight: 16,
  },
  chordName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
  },
  steps: {
    gap: 16,
    marginBottom: 24,
  },
  step: {
    flexDirection: 'row',
    gap: 14,
  },
  stepNum: {
    color: '#4ade80',
    fontSize: 15,
    fontWeight: '700',
    width: 20,
  },
  stepText: {
    color: '#ccc',
    fontSize: 15,
    lineHeight: 22,
    flex: 1,
  },
  tip: {
    backgroundColor: '#2a2a1a',
    borderRadius: 10,
    padding: 16,
    marginBottom: 20,
  },
  tipLabel: {
    color: '#fbbf24',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  tipText: {
    color: '#ccc',
    fontSize: 15,
    lineHeight: 22,
  },
  drill: {
    backgroundColor: '#1a1a1a',
    borderRadius: 10,
    padding: 16,
    marginBottom: 32,
  },
  drillHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  drillTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  drillTempo: {
    color: '#4ade80',
    fontSize: 14,
    fontWeight: '500',
  },
  drillDesc: {
    color: '#888',
    fontSize: 14,
    lineHeight: 20,
  },
  doneBtn: {
    backgroundColor: '#4ade80',
    borderRadius: 10,
    padding: 18,
    alignItems: 'center',
  },
  doneBtnDone: {
    backgroundColor: '#2a2a2a',
  },
  doneBtnText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
  },
});
