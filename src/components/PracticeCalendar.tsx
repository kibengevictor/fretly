import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useProgress } from '../contexts/ProgressContext';

export default function PracticeCalendar() {
  const { progress } = useProgress();
  const { practiceDates, currentStreak } = progress;
  // Generate last 5 weeks of dates
  const today = new Date();
  const days: { date: string; practiced: boolean; isToday: boolean }[] = [];

  for (let i = 34; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    days.push({
      date: dateStr,
      practiced: practiceDates.includes(dateStr),
      isToday: i === 0,
    });
  }

  // Group by weeks
  const weeks: typeof days[] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Practice History</Text>
        <View style={styles.streakBadge}>
          <Text style={styles.streakNum}>{currentStreak}</Text>
          <Text style={styles.streakLabel}>day streak</Text>
        </View>
      </View>

      <View style={styles.calendar}>
        {/* Day labels */}
        <View style={styles.dayLabels}>
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
            <Text key={i} style={styles.dayLabel}>{d}</Text>
          ))}
        </View>

        {/* Weeks */}
        {weeks.map((week, wi) => (
          <View key={wi} style={styles.week}>
            {week.map((day) => (
              <View
                key={day.date}
                style={[
                  styles.day,
                  day.practiced && styles.dayPracticed,
                  day.isToday && styles.dayToday,
                ]}
              />
            ))}
          </View>
        ))}
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, styles.dayPracticed]} />
          <Text style={styles.legendText}>Practiced</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, styles.dayToday]} />
          <Text style={styles.legendText}>Today</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  streakNum: {
    color: '#fbbf24',
    fontSize: 24,
    fontWeight: '700',
  },
  streakLabel: {
    color: '#666',
    fontSize: 12,
  },
  calendar: {
    gap: 6,
  },
  dayLabels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8,
  },
  dayLabel: {
    color: '#555',
    fontSize: 11,
    width: 28,
    textAlign: 'center',
  },
  week: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  day: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#2a2a2a',
  },
  dayPracticed: {
    backgroundColor: '#4ade80',
  },
  dayToday: {
    borderWidth: 2,
    borderColor: '#fff',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginTop: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 3,
    backgroundColor: '#2a2a2a',
  },
  legendText: {
    color: '#666',
    fontSize: 12,
  },
});
