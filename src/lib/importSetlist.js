/** Minimum similarity score [0–1] for a line to be considered a song match. */
const MATCH_THRESHOLD = 0.6;

/**
 * Normalise a string for comparison: lowercase, strip non-alphanumeric chars,
 * collapse whitespace.
 * @param {string} str
 * @returns {string}
 */
function normalize(str) {
  return str.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
}

/**
 * Word-level Jaccard similarity between two strings.
 * Returns 1 for identical normalised strings, 0 for no shared words.
 * @param {string} a
 * @param {string} b
 * @returns {number} score in [0, 1]
 */
function wordSimilarity(a, b) {
  const na = normalize(a);
  const nb = normalize(b);
  if (na === nb) return 1;
  const wordsA = new Set(na.split(' ').filter(Boolean));
  const wordsB = new Set(nb.split(' ').filter(Boolean));
  const intersection = [...wordsA].filter(w => wordsB.has(w)).length;
  const union = new Set([...wordsA, ...wordsB]).size;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Find the best-matching song for a given line.
 * @param {string} line
 * @param {Array} songs
 * @returns {{ song: object|null, score: number }}
 */
function findBestMatch(line, songs) {
  let best = null;
  let bestScore = 0;
  for (const song of songs) {
    const score = wordSimilarity(line, song.title);
    if (score > bestScore) {
      bestScore = score;
      best = song;
    }
  }
  return { song: best, score: bestScore };
}

/**
 * Parse a plain-text setlist and match song titles against the library.
 *
 * Format:
 *   Line 1            → setlist name
 *   Subsequent lines  → if it matches a library song title (heuristic) → add to current set
 *                       otherwise → start a new set with that line as the name
 *   Blank lines       → ignored
 *
 * Returns:
 * {
 *   name: string,
 *   sets: [{ name: string, songs: [{ id, title, inputTitle, matched: bool }] }]
 * }
 * inputTitle is the original line text (may differ from the matched title).
 */
export function parseSetlistText(text, allSongs) {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  if (lines.length === 0) return null;

  const name = lines[0];
  const sets = [];
  let currentSet = null;

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    const { song, score } = findBestMatch(line, allSongs);

    if (song && score >= MATCH_THRESHOLD) {
      // It's a song — ensure we have a set to put it in
      if (!currentSet) {
        currentSet = { name: 'Set 1', songs: [] };
        sets.push(currentSet);
      }
      currentSet.songs.push({
        id: song.id,
        title: song.title,
        inputTitle: line,
        matched: true
      });
    } else {
      // It's a set name — start a new set
      currentSet = { name: line, songs: [] };
      sets.push(currentSet);
    }
  }

  // If no sets were created at all, return null
  if (sets.length === 0) return null;

  return { name, sets };
}

/**
 * Count how many songs in the parsed result were matched.
 */
export function countMatched(parsed) {
  if (!parsed) return 0;
  return parsed.sets.reduce((n, s) => n + s.songs.filter(x => x.matched).length, 0);
}
