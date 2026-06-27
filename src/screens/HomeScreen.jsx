import React, { useState, useMemo, useCallback } from 'react';
import { View, FlatList, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';
import { useRecent } from '../context/RecentContext';
import AlphabetGrid from '../components/AlphabetGrid';
import CrossBackground from '../components/CrossBackground';
import SearchBar from '../components/SearchBar';
import HymnListItem from '../components/HymnListItem';
import { getAllHymns, searchHymns, getHymnsByIds } from '../data/hymnUtils';

export default function HomeScreen({ navigation }) {
  const { colors } = useSettings();
  const { recentIds } = useRecent();
  const [activeLetter, setActiveLetter] = useState('A');
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState('browse'); // 'browse' | 'search' | 'number'

  // All hymns (alphabetical)
  const allHymns = useMemo(() => getAllHymns(), []);

  // All hymns sorted by number
  const hymnsByNumber = useMemo(
    () => [...allHymns].sort((a, b) => a.number - b.number),
    [allHymns]
  );

  // Available letters
  const availableLetters = useMemo(() => {
    const letters = new Set();
    allHymns.forEach((h) => {
      const first = h.title.charAt(0).toUpperCase();
      if (/[A-Z]/.test(first)) letters.add(first);
    });
    return letters;
  }, [allHymns]);

  // Recently viewed hymns
  const recentHymns = useMemo(
    () => (recentIds.length > 0 ? getHymnsByIds(recentIds).sort((a, b) => {
      // Maintain the order from recentIds (most recent first)
      return recentIds.indexOf(a.id) - recentIds.indexOf(b.id);
    }) : []),
    [recentIds]
  );

  // Displayed hymns based on mode
  const displayedHymns = useMemo(() => {
    if (mode === 'search' && query.trim()) {
      return searchHymns(query);
    }
    if (mode === 'number') {
      return hymnsByNumber;
    }
    return allHymns.filter(
      (h) => h.title.charAt(0).toUpperCase() === activeLetter
    );
  }, [mode, query, activeLetter, allHymns, hymnsByNumber]);

  const handleSelectLetter = useCallback((letter) => {
    setActiveLetter(letter);
    setMode('browse');
    setQuery('');
  }, []);

  const handleSearch = useCallback((text) => {
    setQuery(text);
    if (text.trim()) {
      setMode('search');
    } else {
      setMode('browse');
    }
  }, []);

  const handleClearSearch = useCallback(() => {
    setQuery('');
    setMode('browse');
  }, []);

  const handleToggleNumberMode = useCallback(() => {
    setMode((prev) => (prev === 'number' ? 'browse' : 'number'));
    setQuery('');
  }, []);

  const renderListHeader = () => {
    if (mode === 'search' && query.trim()) {
      return (
        <View style={[styles.searchHeader, { borderBottomColor: colors.border }]}>
          <Text style={[styles.searchResultText, { color: colors.secondary }]}>
            {displayedHymns.length} result{displayedHymns.length !== 1 ? 's' : ''} for "{query}"
          </Text>
          <TouchableOpacity onPress={handleClearSearch} activeOpacity={0.6}>
            <Text style={{ color: colors.accent, fontWeight: '600', fontSize: 14 }}>
              Back to A-Z
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View>
        {/* Recently Viewed */}
        {recentHymns.length > 0 && mode === 'browse' && (
          <View style={styles.recentSection}>
            <Text style={[styles.recentTitle, { color: colors.accent }]}>
              RECENTLY VIEWED
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.recentScroll}
            >
              {recentHymns.map((hymn) => (
                <TouchableOpacity
                  key={hymn.id}
                  style={[styles.recentCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => navigation.navigate('HymnDetail', { hymnId: hymn.id })}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.recentNumber, { color: colors.accent }]}>#{hymn.number}</Text>
                  <Text style={[styles.recentName, { color: colors.text }]} numberOfLines={2}>
                    {hymn.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Mode Toggle */}
        <View style={styles.modeToggle}>
          <TouchableOpacity
            style={[
              styles.modeBtn,
              {
                backgroundColor: mode === 'browse' ? colors.accent : 'transparent',
                borderColor: colors.accent,
              },
            ]}
            onPress={() => { setMode('browse'); setQuery(''); }}
            activeOpacity={0.7}
          >
            <Ionicons
              name="text-outline"
              size={16}
              color={mode === 'browse' ? '#FFF' : colors.accent}
            />
            <Text style={[styles.modeBtnText, { color: mode === 'browse' ? '#FFF' : colors.accent }]}>
              A-Z
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.modeBtn,
              {
                backgroundColor: mode === 'number' ? colors.accent : 'transparent',
                borderColor: colors.accent,
              },
            ]}
            onPress={handleToggleNumberMode}
            activeOpacity={0.7}
          >
            <Ionicons
              name="list-outline"
              size={16}
              color={mode === 'number' ? '#FFF' : colors.accent}
            />
            <Text style={[styles.modeBtnText, { color: mode === 'number' ? '#FFF' : colors.accent }]}>
              By #
            </Text>
          </TouchableOpacity>
        </View>

        {/* A-Z Grid (only in browse mode) */}
        {mode === 'browse' && (
          <>
            <AlphabetGrid
              activeLetter={activeLetter}
              onSelectLetter={handleSelectLetter}
              availableLetters={availableLetters}
            />
            <View style={[styles.sectionHeader, { borderBottomColor: colors.border }]}>
              <Text style={[styles.sectionLetter, { color: colors.accent }]}>
                {activeLetter}
              </Text>
              <Text style={[styles.sectionCount, { color: colors.secondary }]}>
                {displayedHymns.length} {displayedHymns.length === 1 ? 'hymn' : 'hymns'}
              </Text>
            </View>
          </>
        )}

        {/* Number Index header */}
        {mode === 'number' && (
          <View style={[styles.sectionHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.sectionLetter, { color: colors.accent }]}>
              #1 – #{hymnsByNumber.length}
            </Text>
            <Text style={[styles.sectionCount, { color: colors.secondary }]}>
              {hymnsByNumber.length} hymns
            </Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <CrossBackground />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.bg }]}>
        <Text style={[styles.title, { color: colors.text }]}>HymnBook</Text>
        <Text style={[styles.subtitle, { color: colors.secondary }]}>
          {allHymns.length} hymns
        </Text>
      </View>

      {/* Search */}
      <SearchBar value={query} onChangeText={handleSearch} />

      {/* Main List */}
      <FlatList
        data={displayedHymns}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <HymnListItem
            hymn={item}
            onPress={() => navigation.navigate('HymnDetail', { hymnId: item.id })}
          />
        )}
        ListHeaderComponent={renderListHeader}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons
              name={mode === 'search' ? 'search-outline' : 'musical-notes-outline'}
              size={48}
              color={colors.secondary + '60'}
            />
            <Text style={[styles.emptyText, { color: colors.secondary }]}>
              {mode === 'search'
                ? `No hymns found for "${query}"`
                : `No hymns starting with "${activeLetter}"`}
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

  // Mode toggle
  modeToggle: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 4,
  },
  modeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  modeBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },

  // Section header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    marginBottom: 4,
  },
  sectionLetter: {
    fontSize: 28,
    fontWeight: '800',
  },
  sectionCount: {
    fontSize: 13,
  },

  // Search results header
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    marginBottom: 4,
  },
  searchResultText: {
    fontSize: 14,
  },

  // Recently viewed
  recentSection: {
    paddingTop: 8,
  },
  recentTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  recentScroll: {
    paddingHorizontal: 16,
    gap: 10,
    paddingBottom: 6,
  },
  recentCard: {
    width: 120,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  recentNumber: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 4,
  },
  recentName: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 17,
  },

  // Empty state
  empty: {
    paddingTop: 60,
    paddingHorizontal: 32,
    alignItems: 'center',
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
});
