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

  // Check if text starts with a verse number (e.g., "1. ", "12. ")
  const numberMatch = text?.match(/^(\d+\.)\s/);
  const isNumberedVerse = !!numberMatch;
  const verseNumber = isNumberedVerse ? numberMatch[1] : null;
  const verseText = isNumberedVerse ? text.substring(numberMatch[0].length) : text;

  const handleLongPress = async () => {
    const fullText = label ? `${label}\n${text}` : text;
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
      <View style={styles.container}>
        {/* Label row (for పల్లవి etc.) */}
        {label ? (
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
        ) : null}

        {/* Verse content */}
        {isNumberedVerse ? (
          <View style={styles.numberedVerse}>
            <Text style={[styles.verseNumber, { color: colors.text, fontSize: fontSize.body, lineHeight: fontSize.body * 1.7 }]}>
              {verseNumber}
            </Text>
            <Text style={[styles.verseBody, { color: colors.text, fontSize: fontSize.body, lineHeight: fontSize.body * 1.7 }]}>
              {verseText}
            </Text>
          </View>
        ) : (
          <Text style={[styles.text, { color: colors.text, fontSize: fontSize.body, lineHeight: fontSize.body * 1.7, paddingLeft: label ? 0 : 0 }]}>
            {label ? verseText : text}
          </Text>
        )}

        {/* Show copied badge for non-labeled verses */}
        {!label && copied && (
          <Text style={[styles.copiedBadge, { color: colors.accent, textAlign: 'right', marginTop: 4 }]}>
            ✓ Copied
          </Text>
        )}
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
  numberedVerse: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  verseNumber: {
    fontWeight: '600',
    marginRight: 10,
    minWidth: 28,
  },
  verseBody: {
    flex: 1,
  },
});
