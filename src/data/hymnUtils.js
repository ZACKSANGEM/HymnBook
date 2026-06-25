// Search and filter helpers for hymn data
// All operations are local — no network calls

import hymnsData from '../../assets/hymns/hymns.json';

/**
 * Get all hymns sorted alphabetically by title
 */
export function getAllHymns() {
  return [...hymnsData].sort((a, b) => a.title.localeCompare(b.title));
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
    const authorMatch = hymn.author.toLowerCase().includes(q);
    // Check the first verse's text as "first line"
    const firstVerse = hymn.verses?.[0];
    const firstLineMatch = firstVerse?.text?.toLowerCase().includes(q);
    return titleMatch || authorMatch || firstLineMatch;
  });
}

/**
 * Get a single hymn by its ID
 */
export function getHymnById(id) {
  return hymnsData.find((h) => h.id === id) || null;
}

/**
 * Get hymns by an array of IDs (for favorites), sorted alphabetically
 */
export function getHymnsByIds(ids) {
  return hymnsData
    .filter((h) => ids.includes(h.id))
    .sort((a, b) => a.title.localeCompare(b.title));
}
