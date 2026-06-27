import React, { useMemo } from 'react';
import { View, FlatList, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettings } from '../context/SettingsContext';
import { useFavorites } from '../context/FavoritesContext';
import { getHymnsByIds } from '../data/hymnUtils';
import HymnListItem from '../components/HymnListItem';
import CrossBackground from '../components/CrossBackground';

export default function FavoritesScreen({ navigation }) {
  const { colors } = useSettings();
  const { favorites } = useFavorites();

  const hymns = useMemo(() => getHymnsByIds(favorites), [favorites]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <CrossBackground />
      <View style={[styles.header, { backgroundColor: colors.bg }]}>
        <Text style={[styles.title, { color: colors.text }]}>Favorites</Text>
        <Text style={[styles.subtitle, { color: colors.secondary }]}>
          {hymns.length} {hymns.length === 1 ? 'hymn' : 'hymns'}
        </Text>
      </View>

      <FlatList
        data={hymns}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <HymnListItem
            hymn={item}
            onPress={() => navigation.navigate('HymnDetail', { hymnId: item.id })}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ fontSize: 48, textAlign: 'center', marginBottom: 12 }}>♡</Text>
            <Text style={{ color: colors.secondary, fontSize: 16, textAlign: 'center' }}>
              No favorites yet.{'\n'}Tap the heart icon on any hymn to add it here.
            </Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 10 },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: 13, marginTop: 2 },
  empty: { paddingTop: 80, paddingHorizontal: 32 },
});
