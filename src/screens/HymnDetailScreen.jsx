import React, { useEffect } from 'react';
import { ScrollView, View, Text, TouchableOpacity, Share, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettings } from '../context/SettingsContext';
import { useFavorites } from '../context/FavoritesContext';
import { useRecent } from '../context/RecentContext';
import { getHymnById } from '../data/hymnUtils';
import VerseBlock from '../components/VerseBlock';
import FontSizeControl from '../components/FontSizeControl';
import CrossBackground from '../components/CrossBackground';

export default function HymnDetailScreen({ route }) {
  const { hymnId } = route.params;
  const hymn = getHymnById(hymnId);
  const { colors, fontSize } = useSettings();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { addRecent } = useRecent();

  // Track this hymn as recently viewed
  useEffect(() => {
    if (hymnId) addRecent(hymnId);
  }, [hymnId]);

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

  const handleShare = async () => {
    const lyricsText = hymn.verses
      .map((v) => `${v.label}\n${v.text}`)
      .join('\n\n');

    try {
      await Share.share({
        message: `${hymn.title}\nby ${hymn.author}${hymn.year ? ` (${hymn.year})` : ''}\n\n${lyricsText}\n\n— Shared from HymnBook 📖`,
      });
    } catch (e) {
      // User cancelled or error
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['bottom']}>
      <CrossBackground />
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Title block */}
        <View style={styles.titleBlock}>
          <Text style={[styles.hymnNumber, { color: colors.accent }]}>
            #{hymn.number}
          </Text>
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
          <View style={styles.actionButtons}>
            <TouchableOpacity onPress={handleShare} activeOpacity={0.6} style={styles.actionBtn}>
              <Ionicons name="share-outline" size={24} color={colors.accent} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => toggleFavorite(hymn.id)} activeOpacity={0.6} style={styles.actionBtn}>
              <Ionicons
                name={fav ? 'heart' : 'heart-outline'}
                size={24}
                color={fav ? '#FF4081' : colors.secondary}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Long-press hint */}
        <Text style={[styles.hint, { color: colors.secondary }]}>
          Long-press any verse to copy it
        </Text>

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
  hymnNumber: { fontSize: 13, fontWeight: '700', marginBottom: 4 },
  hymnTitle: { fontWeight: '800', letterSpacing: -0.3 },
  meta: { fontSize: 14, marginTop: 4 },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: 14,
    marginBottom: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  actionBtn: {
    padding: 4,
  },
  hint: {
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 20,
    fontStyle: 'italic',
  },
});
