import React from 'react';
import { Pressable, StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  icon?: keyof typeof Ionicons.glyphMap;
  iconPosition?: 'left' | 'right';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
}

export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  icon,
  iconPosition = 'left',
  disabled = false,
  loading = false,
  fullWidth = false,
}: ButtonProps) {
  const sizeStyles = {
    small: { paddingVertical: 10, paddingHorizontal: 16, fontSize: 13, iconSize: 16 },
    medium: { paddingVertical: 14, paddingHorizontal: 24, fontSize: 15, iconSize: 20 },
    large: { paddingVertical: 18, paddingHorizontal: 32, fontSize: 17, iconSize: 24 },
  }[size];

  const variantStyles = {
    primary: {
      bg: '#31c778',
      bgPressed: '#28a864',
      text: '#071310',
      border: 'transparent',
    },
    secondary: {
      bg: '#2a3544',
      bgPressed: '#3a4554',
      text: '#fff',
      border: 'transparent',
    },
    outline: {
      bg: 'transparent',
      bgPressed: '#1a2332',
      text: '#31c778',
      border: '#31c778',
    },
    ghost: {
      bg: 'transparent',
      bgPressed: '#1a2332',
      text: '#8fa0b8',
      border: 'transparent',
    },
  }[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: pressed ? variantStyles.bgPressed : variantStyles.bg,
          borderColor: variantStyles.border,
          paddingVertical: sizeStyles.paddingVertical,
          paddingHorizontal: sizeStyles.paddingHorizontal,
          opacity: disabled ? 0.5 : 1,
        },
        fullWidth && styles.fullWidth,
        variant === 'outline' && styles.outlined,
      ]}
    >
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator size="small" color={variantStyles.text} />
        ) : (
          <>
            {icon && iconPosition === 'left' && (
              <Ionicons
                name={icon}
                size={sizeStyles.iconSize}
                color={variantStyles.text}
                style={styles.iconLeft}
              />
            )}
            <Text
              style={[
                styles.text,
                { color: variantStyles.text, fontSize: sizeStyles.fontSize },
              ]}
            >
              {title}
            </Text>
            {icon && iconPosition === 'right' && (
              <Ionicons
                name={icon}
                size={sizeStyles.iconSize}
                color={variantStyles.text}
                style={styles.iconRight}
              />
            )}
          </>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlined: {
    borderWidth: 2,
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '800',
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
});
