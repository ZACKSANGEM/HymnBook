import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';

export default function SermonListItem({ sermon, onPress }) {
  const { colors } = useSettings();

  return (
    <TouchableOpacity
      style={[styles.container, { borderBottomColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.6}
    >
      <View style={[styles.iconWrap, { backgroundColor: colors.accent + '18' }]}>
        <Ionicons name="book-outline" size={20} color={colors.accent} />
      </View>
      <View style={styles.middle}>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>{sermon.title}</Text>
        <View style={styles.metaRow}>
          <Ionicons name="bookmark-outline" size={12} color={colors.secondary} />
          <Text style={[styles.scripture, { color: colors.secondary }]} numberOfLines={1}>{sermon.scripture}</Text>
          <View style={[styles.categoryBadge, { backgroundColor: colors.accent + '18' }]}>
            <Text style={[styles.categoryText, { color: colors.accent }]}>{sermon.category}</Text>
          </View>
        </View>
      </View>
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
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  middle: { flex: 1 },
  title: { fontSize: 15, fontWeight: '600', marginBottom: 4 },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  scripture: { fontSize: 12, marginRight: 8 },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
