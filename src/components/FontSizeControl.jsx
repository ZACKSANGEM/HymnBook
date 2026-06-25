import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useSettings } from '../context/SettingsContext';

const OPTIONS = [
  { key: 'small', label: 'A', size: 13 },
  { key: 'medium', label: 'A', size: 17 },
  { key: 'large', label: 'A', size: 22 },
];

export default function FontSizeControl() {
  const { fontSizeKey, changeFontSize, colors } = useSettings();

  return (
    <View style={styles.row}>
      {OPTIONS.map((opt) => {
        const active = fontSizeKey === opt.key;
        return (
          <TouchableOpacity
            key={opt.key}
            style={[
              styles.btn,
              { borderColor: colors.border },
              active && { backgroundColor: colors.accent, borderColor: colors.accent },
            ]}
            onPress={() => changeFontSize(opt.key)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.label,
                { fontSize: opt.size, color: active ? '#FFFFFF' : colors.text },
              ]}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  btn: {
    width: 42,
    height: 42,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontWeight: '700' },
});
