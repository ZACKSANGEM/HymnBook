import React, { useState, useMemo, useCallback } from 'react';
import { View, FlatList, Text, StyleSheet, TouchableOpacity, ScrollView, Modal, TouchableWithoutFeedback } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';
import { useRecent } from '../context/RecentContext';
import AlphabetGrid from '../components/AlphabetGrid';
import SearchBar from '../components/SearchBar';
import HymnListItem from '../components/HymnListItem';
import SermonListItem from '../components/SermonListItem';
import { getAllSongsByLanguage, searchSongsByLanguage, getHymnsByIds } from '../data/hymnUtils';
import { getAllSermons, searchSermons } from '../data/sermonUtils';

const ALPHABETS = {
  English: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  Telugu: 'అ ఆ ఇ ఈ ఉ ఊ ఋ ఎ ఏ ఐ ఒ ఓ ఔ క ఖ గ ఘ చ ఛ జ ఝ ట ఠ డ ఢ ణ త థ ద ధ న ప ఫ బ భ మ య ర ల వ ಶ ಷ ಸ ಹ ಳ ಕ್ಷ ఱ'.split(' '),
  Hindi: 'अ आ इ ई उ ऊ ऋ ए ऐ ओ औ क ख ग घ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न प फ ब भ म य र ल व श ष स ह'.split(' '),
  Tamil: 'அ ஆ இ ஈ உ ஊ எ ஏ ஐ ஒ ஓ ஔ க ங ச ஞ ட ண த ந ப ம ய ர ல வ ழ ள ற ன'.split(' '),
  Kannada: 'ಅ ಆ ಇ ಈ ಉ ಊ ಋ ಎ ಏ ಐ ಒ ಓ ಔ ಕ ಖ ಗ ಘ ಙ ಚ ಛ ಜ ಝ ಞ ಟ ಠ ಡ ಢ ಣ ತ ಥ ದ ಧ ನ ಪ ಫ ಬ ಭ ಮ ಯ ರ ಲ ವ ಶ ಷ ಸ ಹ ಳ'.split(' '),
  Marathi: 'अ आ इ ई उ ऊ ऋ ए ऐ ओ औ क ख ग घ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न प फ ब भ म य र ल व श ष स ह ळ क्ष ज्ञ'.split(' ')
};

const LANGUAGES = Object.keys(ALPHABETS);

export default function HomeScreen({ navigation }) {
  const { colors } = useSettings();
  const { recentIds } = useRecent();
  const [activeLetter, setActiveLetter] = useState('A');
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState('browse'); // 'browse' | 'search' | 'number' | 'topic'
  const [category, setCategory] = useState('Songs'); // 'Songs' | 'Sermons'
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [indexMode, setIndexMode] = useState('native'); // 'native' | 'english'

  const [showSearch, setShowSearch] = useState(false);

  const handleToggleSearch = useCallback(() => {
    setShowSearch((prev) => {
      if (prev) {
        setQuery('');
        setMode('browse');
      }
      return !prev;
    });
  }, []);

  // All hymns for selected language
  const allHymns = useMemo(() => getAllSongsByLanguage(selectedLanguage), [selectedLanguage]);

  // All sermons
  const allSermons = useMemo(() => getAllSermons(), []);

  // All hymns sorted by number
  const hymnsByNumber = useMemo(
    () => [...allHymns].sort((a, b) => (a.number || 0) - (b.number || 0)),
    [allHymns]
  );

  // Available letters for AlphabetGrid
  const availableLetters = useMemo(() => {
    if (category !== 'Songs') return new Set();
    const letters = new Set();
    allHymns.forEach((h) => {
      const title = (indexMode === 'english' && h.title_en) ? h.title_en : h.title;
      const first = title.charAt(0).toUpperCase();
      letters.add(first);
    });
    return letters;
  }, [allHymns, category, indexMode]);

  // Recently viewed hymns (filter by language)
  const recentHymns = useMemo(
    () => {
      if (category !== 'Songs') return [];
      return recentIds.length > 0 ? getHymnsByIds(recentIds).filter(h => {
        // If the hymn has a language, match it, otherwise assume English
        const hLang = h.language || 'English';
        return hLang === selectedLanguage;
      }).sort((a, b) => {
        return recentIds.indexOf(a.id) - recentIds.indexOf(b.id);
      }) : [];
    },
    [recentIds, category, selectedLanguage]
  );

  // Displayed items based on category and mode
  const displayedItems = useMemo(() => {
    if (category === 'Sermons') {
      if (mode === 'search' && query.trim()) {
        return searchSermons(query);
      }
      return allSermons;
    }

    // Songs
    if (mode === 'search' && query.trim()) {
      return searchSongsByLanguage(query, selectedLanguage);
    }
    if (mode === 'number') {
      return hymnsByNumber;
    }
    if (mode === 'topic') {
      const topicMap = {};
      const uncategorized = [];
      allHymns.forEach(h => {
        if (h.topics && h.topics.length > 0) {
          h.topics.forEach(t => {
            const tName = indexMode === 'english' ? t.topic_en : `${t.topic_en} / ${t.topic_te}`;
            if (!topicMap[tName]) topicMap[tName] = [];
            topicMap[tName].push(h);
          });
        } else {
          uncategorized.push(h);
        }
      });
      const flatList = [];
      Object.keys(topicMap).sort().forEach(topic => {
        flatList.push({ id: `header-${topic}`, isHeader: true, title: topic, count: topicMap[topic].length });
        flatList.push(...topicMap[topic].sort((a,b) => (a.number||0) - (b.number||0)));
      });
      if (uncategorized.length > 0) {
        flatList.push({ id: `header-Uncategorized`, isHeader: true, title: 'Uncategorized', count: uncategorized.length });
        flatList.push(...uncategorized.sort((a,b) => (a.number||0) - (b.number||0)));
      }
      return flatList;
    }
    return allHymns.filter((h) => {
      const title = (indexMode === 'english' && h.title_en) ? h.title_en : h.title;
      return title.charAt(0).toUpperCase() === activeLetter;
    });
  }, [mode, query, activeLetter, allHymns, hymnsByNumber, allSermons, category, selectedLanguage, indexMode]);

  const handleSelectLetter = useCallback((letter) => {
    setActiveLetter(letter);
    setMode('browse');
    setQuery('');
    setShowSearch(false);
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
    setShowSearch(false);
  }, []);

  const handleToggleNumberMode = useCallback(() => {
    setMode('number');
    setQuery('');
    setShowSearch(false);
  }, []);

  const handleToggleTopicMode = useCallback(() => {
    setMode('topic');
    setQuery('');
    setShowSearch(false);
  }, []);

  const renderListHeader = () => {
    if (mode === 'search' && query.trim()) {
      return (
        <View style={[styles.searchHeader, { borderBottomColor: colors.border }]}>
          <Text style={[styles.searchResultText, { color: colors.secondary }]}>
            {displayedItems.length} result{displayedItems.length !== 1 ? 's' : ''} for "{query}"
          </Text>
          <TouchableOpacity onPress={handleClearSearch} activeOpacity={0.6}>
            <Text style={{ color: colors.accent, fontWeight: '600', fontSize: 14 }}>
              Back to A-Z
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (category === 'Sermons') {
      return (
        <View style={[styles.sectionHeader, { borderBottomColor: colors.border }]}>
          <Text style={[styles.sectionLetter, { color: colors.text, fontSize: 24 }]}>All Sermons</Text>
          <Text style={[styles.sectionCount, { color: colors.secondary }]}>{allSermons.length} total</Text>
        </View>
      );
    }

    return (
      <View>
        {/* Recently Viewed (Only show in browse mode for Songs) */}
        {mode === 'browse' && recentHymns.length > 0 && (
          <View style={styles.recentSection}>
            <Text style={[styles.recentTitle, { color: colors.secondary }]}>RECENTLY VIEWED</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.recentScroll}
            >
              {recentHymns.map((hymn) => (
                <TouchableOpacity
                  key={hymn.id}
                  style={[styles.recentCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                  onPress={() => navigation.navigate('HymnDetail', { hymnId: hymn.id })}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.recentNumber, { color: colors.accent }]}>
                    {hymn.number ? `No. ${hymn.number}` : ''}
                  </Text>
                  <Text style={[styles.recentName, { color: colors.text }]} numberOfLines={2}>
                    {(indexMode === 'english' && hymn.title_en) ? hymn.title_en : hymn.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Section Header */}
        {mode !== 'topic' && (
        <View style={[styles.sectionHeader, { borderBottomColor: colors.border }]}>
          <Text style={[styles.sectionLetter, { color: colors.text }]}>
            {mode === 'number' ? 'By Number' : activeLetter}
          </Text>
          <Text style={[styles.sectionCount, { color: colors.secondary }]}>
            {displayedItems.length} song{displayedItems.length !== 1 ? 's' : ''}
          </Text>
        </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: '#1A1D24' }]} edges={['top']}>
      
      {/* Custom Dropdown Menu */}
      <Modal
        visible={isMenuOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsMenuOpen(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsMenuOpen(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={[styles.modalContent, { backgroundColor: colors.bg, borderColor: colors.border }]}>
                <TouchableOpacity
                  style={[styles.modalItem, category === 'Songs' && { backgroundColor: colors.accent + '20' }]}
                  onPress={() => { setCategory('Songs'); setIsMenuOpen(false); }}
                >
                  <Ionicons name="musical-notes-outline" size={20} color={colors.text} />
                  <Text style={[styles.modalItemText, { color: colors.text }, category === 'Songs' && { color: colors.accent, fontWeight: '700' }]}>Songs</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalItem, category === 'Sermons' && { backgroundColor: colors.accent + '20' }]}
                  onPress={() => { setCategory('Sermons'); setIsMenuOpen(false); }}
                >
                  <Ionicons name="book-outline" size={20} color={colors.text} />
                  <Text style={[styles.modalItemText, { color: colors.text }, category === 'Sermons' && { color: colors.accent, fontWeight: '700' }]}>Sermons</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Header */}
      <View style={[styles.headerContainer, { backgroundColor: '#1A1D24', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' }]}>
        <TouchableOpacity style={styles.iconButton} onPress={() => setIsMenuOpen(true)}>
          <Ionicons name="menu-outline" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        
        <Text style={[styles.title, { color: '#FFFFFF' }]} numberOfLines={1}>
          {category === 'Songs' ? 'Christian Songs & More' : 'Sermons'}
        </Text>
        
        <TouchableOpacity style={styles.iconButton} onPress={handleToggleSearch}>
          <Ionicons name="search-outline" size={26} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Language Chips */}
      {category === 'Songs' && (
        <View style={{ backgroundColor: '#15171C', paddingTop: 12 }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.langScroll}
          >
            {LANGUAGES.map(lang => (
              <TouchableOpacity
                key={lang}
                style={[
                  styles.langChip,
                  { borderColor: 'rgba(255,255,255,0.2)' },
                  selectedLanguage === lang && { backgroundColor: colors.accent, borderColor: colors.accent }
                ]}
                onPress={() => {
                  setSelectedLanguage(lang);
                  setIndexMode('native');
                  setActiveLetter(ALPHABETS[lang] ? ALPHABETS[lang][0] : 'A');
                }}
              >
                <Text style={[
                  styles.langChipText,
                  { color: '#FFFFFF' },
                  selectedLanguage === lang && { fontWeight: '700' }
                ]}>
                  {lang}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Main Content Area */}
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        {/* Search */}
        {showSearch && (
          <SearchBar value={query} onChangeText={handleSearch} />
        )}

        {/* Index Mode Tabs (Only for non-English) */}
        {category === 'Songs' && selectedLanguage !== 'English' && !showSearch && mode !== 'number' && (
          <View style={[styles.indexTabsContainer, { borderBottomColor: colors.border }]}>
            <TouchableOpacity 
              style={[styles.indexTab, indexMode === 'native' && { borderBottomColor: colors.accent }]}
              onPress={() => {
                setIndexMode('native');
                setActiveLetter(ALPHABETS[selectedLanguage] ? ALPHABETS[selectedLanguage][0] : 'A');
              }}
            >
              <Text style={[styles.indexTabText, { color: indexMode === 'native' ? colors.accent : colors.secondary }]}>
                {selectedLanguage} Index
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.indexTab, indexMode === 'english' && { borderBottomColor: colors.accent }]}
              onPress={() => {
                setIndexMode('english');
                setActiveLetter('A');
              }}
            >
              <Text style={[styles.indexTabText, { color: indexMode === 'english' ? colors.accent : colors.secondary }]}>
                English Index
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Alphabet Grid & Number Mode Toggle (Songs Only) */}
        {category === 'Songs' && !showSearch && (
          <>
            {mode === 'browse' && (
              <AlphabetGrid
                language={indexMode === 'english' ? 'English' : selectedLanguage}
                activeLetter={activeLetter}
                onSelectLetter={handleSelectLetter}
                availableLetters={availableLetters}
              />
            )}
            <View style={styles.modeToggle}>
              <TouchableOpacity
                style={[
                  styles.modeBtn,
                  { borderColor: colors.border },
                  mode === 'browse' && { backgroundColor: colors.accent, borderColor: colors.accent }
                ]}
                onPress={() => setMode('browse')}
              >
                <Ionicons name="text-outline" size={16} color={mode === 'browse' ? '#FFF' : colors.secondary} />
                <Text style={[styles.modeBtnText, { color: mode === 'browse' ? '#FFF' : colors.secondary }]}>A-Z</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.modeBtn,
                  { borderColor: colors.border },
                  mode === 'number' && { backgroundColor: colors.accent, borderColor: colors.accent }
                ]}
                onPress={handleToggleNumberMode}
              >
                <Ionicons name="list-outline" size={16} color={mode === 'number' ? '#FFF' : colors.secondary} />
                <Text style={[styles.modeBtnText, { color: mode === 'number' ? '#FFF' : colors.secondary }]}>123</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.modeBtn,
                  { borderColor: colors.border },
                  mode === 'topic' && { backgroundColor: colors.accent, borderColor: colors.accent }
                ]}
                onPress={handleToggleTopicMode}
              >
                <Ionicons name="pricetag-outline" size={16} color={mode === 'topic' ? '#FFF' : colors.secondary} />
                <Text style={[styles.modeBtnText, { color: mode === 'topic' ? '#FFF' : colors.secondary }]}>Topics</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* Main List */}
        <FlatList
          data={displayedItems}
          keyExtractor={(item, index) => item.id || String(index)}
          renderItem={({ item }) => {
            if (item.isHeader) {
               return (
                  <View style={[styles.sectionHeader, { borderBottomColor: colors.border, marginTop: 16 }]}>
                    <Text style={[styles.sectionLetter, { color: colors.text, fontSize: 20 }]}>{item.title}</Text>
                    <Text style={[styles.sectionCount, { color: colors.secondary }]}>{item.count} songs</Text>
                  </View>
               );
            }
            if (category === 'Sermons') {
              return (
                <SermonListItem
                  sermon={item}
                  onPress={() => navigation.navigate('SermonDetail', { sermonId: item.id })}
                />
              );
            }
            return (
              <HymnListItem
                hymn={item}
                titleOverride={(indexMode === 'english' && item.title_en) ? item.title_en : null}
                onPress={() => navigation.navigate('HymnDetail', { hymnId: item.id })}
              />
            );
          }}
        ListHeaderComponent={renderListHeader}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons
              name={mode === 'search' ? 'search-outline' : category === 'Sermons' ? 'book-outline' : 'musical-notes-outline'}
              size={48}
              color={colors.secondary + '60'}
            />
            <Text style={[styles.emptyText, { color: colors.secondary }]}>
              {category === 'Sermons' ? (mode === 'search' ? `No sermons found for "${query}"` : 'No sermons available.') : 
                mode === 'search'
                  ? `No hymns found for "${query}"`
                  : `No hymns starting with "${activeLetter}"`}
            </Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 20 }}
      />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
  },
  iconButton: {
    padding: 4,
  },
  title: { fontSize: 20, fontWeight: '700', letterSpacing: -0.5 },
  subtitle: { fontSize: 13, marginTop: 2 },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  modalContent: {
    marginTop: 60,
    marginLeft: 16,
    width: 200,
    borderRadius: 12,
    borderWidth: 1,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 12,
  },
  modalItemText: {
    fontSize: 16,
    fontWeight: '500',
  },

  // Language Chips
  langScroll: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  langChip: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  langChipText: {
    fontSize: 14,
    fontWeight: '500',
  },

  // Index Tabs
  indexTabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
  },
  indexTab: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  indexTabText: {
    fontSize: 14,
    fontWeight: '600',
  },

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
