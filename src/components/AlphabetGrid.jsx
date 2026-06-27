import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useSettings } from '../context/SettingsContext';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export default function AlphabetGrid({ activeLetter, onSelectLetter, availableLetters }) {
  const { colors } = useSettings();

  return (
    <View style={styles.grid}>
      {LETTERS.map((letter) => {
        const isActive = activeLetter === letter;
        const hasHymns = availableLetters.has(letter);

        return (
          <TouchableOpacity
            key={letter}
            style={[
              styles.cell,
              {
                backgroundColor: isActive
                  ? colors.accent
                  : hasHymns
                  ? colors.card
                  : 'transparent',
                borderColor: isActive
                  ? colors.accent
                  : hasHymns
                  ? colors.border
                  : colors.border + '40',
              },
            ]}
            onPress={() => hasHymns && onSelectLetter(letter)}
            activeOpacity={hasHymns ? 0.6 : 1}
            disabled={!hasHymns}
          >
            <Text
              style={[
                styles.letter,
                {
                  color: isActive
                    ? '#FFFFFF'
                    : hasHymns
                    ? colors.text
                    : colors.secondary + '50',
                  fontWeight: isActive ? '800' : '600',
                },
              ]}
            >
              {letter}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
  },
  cell: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  letter: {
    fontSize: 15,
  },
});
