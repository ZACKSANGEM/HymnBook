import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useSettings } from '../context/SettingsContext';

// Use a simple clipboard helper that works without extra dependencies
const copyToClipboard = async (text) => {
  try {
    // Try expo-clipboard first (if installed)
    const Clipboard = require('expo-clipboard');
    await Clipboard.setStringAsync(text);
    return true;
  } catch (e) {
    try {
      // Fallback: React Native's deprecated but still-working Clipboard
      const { Clipboard: RNClipboard } = require('react-native');
      RNClipboard.setString(text);
      return true;
    } catch (e2) {
      return false;
    }
  }
};

export default function VerseBlock({ label, text }) {
  const { colors, fontSize } = useSettings();
  const [copied, setCopied] = useState(false);
  const isChorus = label?.toLowerCase().includes('chorus') || label?.toLowerCase().includes('refrain');

  const handleLongPress = async () => {
    const fullText = `${label}\n${text}`;
    const success = await copyToClipboard(fullText);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      Alert.alert('Copied!', fullText);
    }
  };

  return (
    <TouchableOpacity
      onLongPress={handleLongPress}
      activeOpacity={0.8}
      delayLongPress={400}
    >
      <View style={[styles.container, isChorus && { borderLeftColor: colors.accent, borderLeftWidth: 3, paddingLeft: 14 }]}>
        <View style={styles.labelRow}>
          <Text style={[styles.label, { color: colors.accent, fontSize: fontSize.verseLabel }]}>
            {label}
          </Text>
          {copied && (
            <Text style={[styles.copiedBadge, { color: colors.accent }]}>
              ✓ Copied
            </Text>
          )}
        </View>
        <Text style={[styles.text, { color: colors.text, fontSize: fontSize.body, lineHeight: fontSize.body * 1.7 }]}>
          {text}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 22, paddingLeft: 0 },
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  label: { fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  copiedBadge: { fontSize: 12, fontWeight: '600' },
  text: {},
});
