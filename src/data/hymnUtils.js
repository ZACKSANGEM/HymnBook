// Search and filter helpers for hymn data
// All operations are local — no network calls

import hymnsData from '../../assets/hymns/hymns.json';
import teluguSongs from '../../assets/hymns/songs_telugu.json';
import hindiSongs from '../../assets/hymns/songs_hindi.json';
import tamilSongs from '../../assets/hymns/songs_tamil.json';
import kannadaSongs from '../../assets/hymns/songs_kannada.json';
import marathiSongs from '../../assets/hymns/songs_marathi.json';

const songsByLanguage = {
  English: hymnsData,
  Telugu: teluguSongs,
  Hindi: hindiSongs,
  Tamil: tamilSongs,
  Kannada: kannadaSongs,
  Marathi: marathiSongs,
};

/**
 * Get all hymns sorted alphabetically by title
 */
export function getAllHymns() {
  return [...hymnsData].sort((a, b) => a.title.localeCompare(b.title));
}

/**
 * Get all songs for a specific language, sorted alphabetically
 */
export function getAllSongsByLanguage(language) {
  const songs = songsByLanguage[language] || hymnsData;
  return [...songs].sort((a, b) => a.title.localeCompare(b.title));
}

/**
 * Search hymns by title, author, or first line of lyrics
 * Returns matches sorted alphabetically
 */
export function searchHymns(query) {
  if (!query || !query.trim()) return getAllHymns();

  const q = query.toLowerCase().trim();
  return getAllHymns().filter((hymn) => {
    const titleMatch = hymn.title.toLowerCase().includes(q);
    const titleEnMatch = hymn.title_en ? hymn.title_en.toLowerCase().includes(q) : false;
    const authorMatch = hymn.author.toLowerCase().includes(q);
    // Check the first verse's text as "first line"
    const firstVerse = hymn.verses?.[0];
    const firstLineMatch = firstVerse?.text?.toLowerCase().includes(q);
    const firstLineEnMatch = firstVerse?.text_en?.toLowerCase().includes(q);
    return titleMatch || titleEnMatch || authorMatch || firstLineMatch || firstLineEnMatch;
  });
}

/**
 * Search songs by language with query
 */
export function searchSongsByLanguage(query, language) {
  const allSongs = getAllSongsByLanguage(language);
  if (!query || !query.trim()) return allSongs;

  const q = query.toLowerCase().trim();
  return allSongs.filter((song) => {
    const titleMatch = song.title.toLowerCase().includes(q);
    const titleEnMatch = song.title_en ? song.title_en.toLowerCase().includes(q) : false;
    const authorMatch = song.author.toLowerCase().includes(q);
    const firstVerse = song.verses?.[0];
    const firstLineMatch = firstVerse?.text?.toLowerCase().includes(q);
    const firstLineEnMatch = firstVerse?.text_en?.toLowerCase().includes(q);
    return titleMatch || titleEnMatch || authorMatch || firstLineMatch || firstLineEnMatch;
  });
}

/**
 * Get a single hymn by its ID (searches all languages)
 */
export function getHymnById(id) {
  // Search English first
  const english = hymnsData.find((h) => h.id === id);
  if (english) return english;

  // Search other languages
  for (const lang of Object.keys(songsByLanguage)) {
    if (lang === 'English') continue;
    const found = songsByLanguage[lang].find((h) => h.id === id);
    if (found) return found;
  }
  return null;
}

/**
 * Get hymns by an array of IDs (for favorites), sorted alphabetically
 */
export function getHymnsByIds(ids) {
  // Search across all languages
  const allSongs = Object.values(songsByLanguage).flat();
  return allSongs
    .filter((h) => ids.includes(h.id))
    .sort((a, b) => a.title.localeCompare(b.title));
}
