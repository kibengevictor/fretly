import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface StatCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  value: number | string;
  label: string;
  color?: string;
  size?: 'small' | 'medium' | 'large';
}

export default function StatCard({
  icon,
  value,
  label,
  color = '#31c778',
  size = 'medium'
}: StatCardProps) {
  const isSmall = size === 'small';
  const isLarge = size === 'large';

  return (
    <View style={[
      styles.container,
      isSmall && styles.containerSmall,
      isLarge && styles.containerLarge,
    ]}>
      <View style={[styles.iconContainer, { backgroundColor: `${color}20` }]}>
        <Ionicons
          name={icon}
          size={isSmall ? 18 : isLarge ? 28 : 22}
          color={color}
        />
      </View>
      <Text style={[
        styles.value,
        { color },
        isSmall && styles.valueSmall,
        isLarge && styles.valueLarge,
      ]}>
        {value}
      </Text>
      <Text style={[
        styles.label,
        isSmall && styles.labelSmall,
      ]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1a2332',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    flex: 1,
  },
  containerSmall: {
    padding: 12,
    borderRadius: 12,
  },
  containerLarge: {
    padding: 24,
    borderRadius: 20,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  value: {
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 4,
  },
  valueSmall: {
    fontSize: 22,
  },
  valueLarge: {
    fontSize: 36,
  },
  label: {
    color: '#8fa0b8',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  labelSmall: {
    fontSize: 11,
  },
});
