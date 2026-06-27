import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useSettings } from '../context/SettingsContext';

/**
 * A subtle, translucent cross that sits behind page content.
 * Rendered as two overlapping View rectangles (no SVG dependency).
 * The cross is very faint so it doesn't interfere with readability.
 */
export default function CrossBackground() {
  const { darkMode } = useSettings();
  const crossColor = darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.025)';

  return (
    <View style={styles.container} pointerEvents="none">
      {/* Vertical bar */}
      <View style={[styles.vertical, { backgroundColor: crossColor }]} />
      {/* Horizontal bar */}
      <View style={[styles.horizontal, { backgroundColor: crossColor }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  vertical: {
    position: 'absolute',
    width: 60,
    height: '80%',
    borderRadius: 30,
  },
  horizontal: {
    position: 'absolute',
    width: '55%',
    height: 60,
    borderRadius: 30,
    top: '28%',
  },
});
