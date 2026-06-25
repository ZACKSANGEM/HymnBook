import React from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettings } from '../context/SettingsContext';
import { useFavorites } from '../context/FavoritesContext';
import { getHymnById } from '../data/hymnUtils';
import VerseBlock from '../components/VerseBlock';
import FontSizeControl from '../components/FontSizeControl';

export default function HymnDetailScreen({ route }) {
  const { hymnId } = route.params;
  const hymn = getHymnById(hymnId);
  const { colors, fontSize } = useSettings();
  const { isFavorite, toggleFavorite } = useFavorites();

  if (!hymn) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
        <Text style={{ color: colors.text, textAlign: 'center', marginTop: 40 }}>
          Hymn not found.
        </Text>
      </SafeAreaView>
    );
  }

  const fav = isFavorite(hymn.id);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Title block */}
        <View style={styles.titleBlock}>
          <Text style={[styles.hymnTitle, { color: colors.text, fontSize: fontSize.title }]}>
            {hymn.title}
          </Text>
          <Text style={[styles.meta, { color: colors.secondary }]}>
            {hymn.author}{hymn.year ? `, ${hymn.year}` : ''}
          </Text>
        </View>

        {/* Controls row */}
        <View style={[styles.controls, { borderColor: colors.border }]}>
          <FontSizeControl />
          <TouchableOpacity onPress={() => toggleFavorite(hymn.id)} activeOpacity={0.6}>
            <Ionicons
              name={fav ? 'heart' : 'heart-outline'}
              size={28}
              color={fav ? '#FF4081' : colors.secondary}
            />
          </TouchableOpacity>
        </View>

        {/* Verses */}
        {hymn.verses.map((verse, i) => (
          <VerseBlock key={i} label={verse.label} text={verse.text} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  titleBlock: { marginBottom: 18 },
  hymnTitle: { fontWeight: '800', letterSpacing: -0.3 },
  meta: { fontSize: 14, marginTop: 4 },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: 14,
    marginBottom: 24,
  },
});
