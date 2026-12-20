import React, { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

interface CardProps {
  children: ReactNode;
  variant?: 'default' | 'elevated' | 'outlined' | 'gradient';
  style?: ViewStyle;
}

export default function Card({ children, variant = 'default', style }: CardProps) {
  return (
    <View style={[styles.base, styles[variant], style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
  },
  default: {
    backgroundColor: '#1a2332',
  },
  elevated: {
    backgroundColor: '#1a2332',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  outlined: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#2d3a4d',
  },
  gradient: {
    backgroundColor: '#1e2d3d',
    borderWidth: 1,
    borderColor: '#31c77833',
  },
});
