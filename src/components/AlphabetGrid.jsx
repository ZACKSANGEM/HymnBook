import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useSettings } from '../context/SettingsContext';

const ALPHABETS = {
  English: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  Telugu: 'అ ఆ ఇ ఈ ఉ ఊ ఋ ఎ ఏ ఐ ఒ ఓ ఔ క ఖ గ ఘ చ ఛ జ ఝ ట ఠ డ ఢ ణ త థ ద ధ న ప ఫ బ భ మ య ర ల ವ ಶ ಷ ಸ ಹ ಳ ಕ್ಷ ఱ'.split(' '),
  Hindi: 'अ आ इ ई उ ऊ ऋ ए ऐ ओ औ क ख ग घ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न प फ ब भ म य र ल व श ष स ह'.split(' '),
  Tamil: 'அ ஆ இ ஈ உ ஊ எ ஏ ஐ ஒ ஓ ஔ க ங ச ஞ ட ண த ந ப ம ய ர ல வ ழ ள ற ன'.split(' '),
  Kannada: 'ಅ ಆ ಇ ಈ ಉ ಊ ಋ ಎ ಏ ಐ ಒ ಓ ಔ ಕ ಖ ಗ ಘ ಙ ಚ ಛ ಜ ಝ ಞ ಟ ಠ ಡ ಢ ಣ ತ ಥ ದ ಧ ನ ಪ ಫ ಬ ಭ ಮ ಯ ರ ಲ ವ ಶ ಷ ಸ ಹ ಳ'.split(' '),
  Marathi: 'अ आ इ ई उ ऊ ऋ ए ऐ ओ औ क ख ग घ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न प फ ब भ म य र ल व श ष स ह ळ क्ष ज्ञ'.split(' ')
};

export default function AlphabetGrid({ activeLetter, onSelectLetter, availableLetters, language = 'English' }) {
  const { colors } = useSettings();
  const letters = ALPHABETS[language] || ALPHABETS['English'];

  return (
    <View style={styles.grid}>
      {letters.map((letter) => {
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
