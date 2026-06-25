import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSettings } from '../context/SettingsContext';

export default function VerseBlock({ label, text }) {
  const { colors, fontSize } = useSettings();
  const isChorus = label?.toLowerCase().includes('chorus') || label?.toLowerCase().includes('refrain');

  return (
    <View style={[styles.container, isChorus && { borderLeftColor: colors.accent, borderLeftWidth: 3, paddingLeft: 14 }]}>
      <Text style={[styles.label, { color: colors.accent, fontSize: fontSize.verseLabel }]}>
        {label}
      </Text>
      <Text style={[styles.text, { color: colors.text, fontSize: fontSize.body, lineHeight: fontSize.body * 1.7 }]}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 22, paddingLeft: 0 },
  label: { fontWeight: '700', textTransform: 'uppercase', marginBottom: 6, letterSpacing: 0.5 },
  text: {},
});
