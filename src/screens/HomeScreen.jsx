import React, { useState, useMemo } from 'react';
import { View, FlatList, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSettings } from '../context/SettingsContext';
import SearchBar from '../components/SearchBar';
import HymnListItem from '../components/HymnListItem';
import { getAllHymns, searchHymns } from '../data/hymnUtils';

export default function HomeScreen({ navigation }) {
  const { colors } = useSettings();
  const [query, setQuery] = useState('');

  const hymns = useMemo(() => {
    return query.trim() ? searchHymns(query) : getAllHymns();
  }, [query]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <View style={[styles.header, { backgroundColor: colors.bg }]}>
        <Text style={[styles.title, { color: colors.text }]}>HymnBook</Text>
        <Text style={[styles.subtitle, { color: colors.secondary }]}>{hymns.length} hymns</Text>
      </View>
      <SearchBar value={query} onChangeText={setQuery} />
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
            <Text style={{ color: colors.secondary, fontSize: 16, textAlign: 'center' }}>
              No hymns found for "{query}"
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
  header: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: 13, marginTop: 2 },
  empty: { paddingTop: 60, paddingHorizontal: 32 },
});
