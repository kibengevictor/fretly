import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LessonList from '../../src/components/LessonList';
import { useProgress } from '../../src/contexts/ProgressContext';
import { lessons } from '../../src/data/lessons';

export default function LessonsScreen() {
  const { progress } = useProgress();
  const done = progress.completedLessons.length;
  const total = lessons.length;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Lessons</Text>
          <Text style={styles.subtitle}>Step by step chord training</Text>
        </View>
        <View style={styles.progress}>
          <Text style={styles.progressNum}>{done}</Text>
          <Text style={styles.progressDenom}>/{total}</Text>
        </View>
      </View>
      <LessonList />
      <StatusBar style="light" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    marginTop: 4,
  },
  progress: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  progressNum: {
    fontSize: 28,
    fontWeight: '700',
    color: '#4ade80',
  },
  progressDenom: {
    fontSize: 16,
    color: '#555',
  },
});
