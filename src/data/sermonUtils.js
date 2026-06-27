// Search and filter helpers for sermon data
// All operations are local — no network calls

import sermonsData from '../../assets/sermons/sermons.json';

/**
 * Get all sermons sorted alphabetically by title
 */
export function getAllSermons() {
  return [...sermonsData].sort((a, b) => a.title.localeCompare(b.title));
}

/**
 * Search sermons by title, speaker, scripture, or category
 */
export function searchSermons(query) {
  if (!query || !query.trim()) return getAllSermons();

  const q = query.toLowerCase().trim();
  return getAllSermons().filter((sermon) => {
    const titleMatch = sermon.title.toLowerCase().includes(q);
    const speakerMatch = sermon.speaker.toLowerCase().includes(q);
    const scriptureMatch = sermon.scripture.toLowerCase().includes(q);
    const categoryMatch = sermon.category.toLowerCase().includes(q);
    return titleMatch || speakerMatch || scriptureMatch || categoryMatch;
  });
}

/**
 * Get a single sermon by its ID
 */
export function getSermonById(id) {
  return sermonsData.find((s) => s.id === id) || null;
}
