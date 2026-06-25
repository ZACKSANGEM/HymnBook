import React from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';

export default function SearchBar({ value, onChangeText, placeholder }) {
  const { colors } = useSettings();

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Ionicons name="search" size={20} color={colors.secondary} style={styles.icon} />
      <TextInput
        style={[styles.input, { color: colors.text }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder || 'Search hymns...'}
        placeholderTextColor={colors.secondary}
        autoCorrect={false}
        returnKeyType="search"
      />
      {value ? (
        <Ionicons name="close-circle" size={20} color={colors.secondary} onPress={() => onChangeText('')} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginHorizontal: 16,
    marginVertical: 10,
  },
  icon: { marginRight: 10 },
  input: { flex: 1, fontSize: 16 },
});
