import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';
import { useFavorites } from '../context/FavoritesContext';

export default function HymnListItem({ hymn, onPress, titleOverride }) {
  const { colors } = useSettings();
  const { isFavorite } = useFavorites();
  const fav = isFavorite(hymn.id);

  return (
    <TouchableOpacity
      style={[styles.container, { borderBottomColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.6}
    >
      <View style={styles.left}>
        <Text style={[styles.number, { color: colors.accent }]}>#{hymn.number}</Text>
      </View>
      <View style={styles.middle}>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>{titleOverride || hymn.title}</Text>
        <Text style={[styles.author, { color: colors.secondary }]} numberOfLines={1}>{hymn.author}</Text>
      </View>
      {fav && <Ionicons name="heart" size={18} color={colors.accent} style={styles.heart} />}
      <Ionicons name="chevron-forward" size={18} color={colors.secondary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  left: { width: 44 },
  number: { fontSize: 13, fontWeight: '700' },
  middle: { flex: 1 },
  title: { fontSize: 16, fontWeight: '600', marginBottom: 2 },
  author: { fontSize: 13 },
  heart: { marginRight: 8 },
});
