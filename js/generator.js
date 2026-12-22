// Builds puzzles: pick themed words, carve the board into paths, then verify.
//
// Every word can be traced in exactly one place on the board. That is stricter
// than "one solution overall", and means a correct word never blocks another.
import { THEMES } from './words.js';

export const SIZES = {
  3: { n: 3, name: 'Small', maxWalls: 2, minWords: 2, maxWords: 4, maxLen: 5 },
  4: { n: 4, name: 'Medium', maxWalls: 4, minWords: 3, maxWords: 5, maxLen: 6 },
  5: { n: 5, name: 'Large', maxWalls: 6, minWords: 4, maxWords: 7, maxLen: 8 },
};

// Never let these be traceable by accident (this is a children's game).
const BLOCKED = ['tit', 'cum', 'fuc', 'fuk', 'shit', 'piss', 'cock', 'cok', 'dick', 'dik', 'cunt', 'wank', 'twat',
  'arse', 'sex', 'nob', 'slag', 'slut', 'prick', 'fag', 'nig', 'spic', 'coon', 'crap', 'rape', 'turd', 'porn',
  'anal', 'anus', 'sod', 'pak' + 'i', 'gook', 'homo', 'puss', 'damn', 'bitch', 'kill', 'die', 'dead'];

export function makeRng(seedText) {
  let h = 2166136261;
  for (const ch of seedText) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(list, rng) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function neighbours(cell, n) {
  const r = Math.floor(cell / n), c = cell % n, out = [];
  if (c < n - 1) out.push(cell + 1);
  if (r < n - 1) out.push(cell + n);
  if (c > 0) out.push(cell - 1);
  if (r > 0) out.push(cell - n);
  return out;
}

/** All distinct sets of cells whose tiles, joined in path order, spell `text`. */
export function findText(grid, n, text) {
  const found = new Map();
  const walk = (cell, done, path) => {
    const tile = grid[cell];
    if (!tile || path.includes(cell) || !text.startsWith(tile, done)) return;
    const next = [...path, cell];
    const len = done + tile.length;
    if (len === text.length) {
      found.set([...next].sort((a, b) => a - b).join(), next);
      return;
    }
    for (const nb of neighbours(cell, n)) walk(nb, len, next);
  };
  for (let cell = 0; cell < n * n; cell++) walk(cell, 0, []);
  return [...found.values()];
}

/** Choose words whose tiles nearly fill the board, at least half practising this level. */
function pickWords(pool, level, size, rng) {
  const area = size.n * size.n;
  const fresh = shuffle(pool.filter(w => w.level === level), rng);
  const review = shuffle(pool.filter(w => w.level < level), rng);
  const chosen = [];
  let total = 0;
  const canAdd = w => chosen.length < size.maxWords && total + w.tiles.length <= area &&
    !chosen.some(o => o.text.startsWith(w.text) || w.text.startsWith(o.text));
  const wantFresh = 1 + Math.floor(rng() * size.maxWords);
  for (const [list, limit] of [[fresh, wantFresh], [review, Infinity], [fresh, Infinity]]) {
    let added = 0;
    for (const w of list) {
      if (added >= limit) break;
      if (canAdd(w)) { chosen.push(w); total += w.tiles.length; added++; }
    }
  }
  const freshCount = chosen.filter(w => w.level === level).length;
  const ok = total >= area - size.maxWalls && chosen.length >= size.minWords && freshCount * 2 >= chosen.length;
  return ok ? chosen : null;
}

/** Split the board into one path per word; unused cells are walls. */
function carve(n, lengths, rng) {
  const used = lengths.reduce((a, b) => a + b, 0);
  const free = new Set(shuffle([...Array(n * n).keys()], rng).slice(0, used));
  const paths = Array(lengths.length).fill(null);
  let budget = 1500;

  const fill = () => {
    if (!free.size) return true;
    if (--budget < 0) return false;
    // Start from the most boxed-in cell: it is the likeliest to end up stranded.
    let start = -1, fewest = 9;
    for (const cell of free) {
      const k = neighbours(cell, n).filter(x => free.has(x)).length;
      if (k < fewest) { fewest = k; start = cell; }
    }
    if (fewest === 0) return false;
    const tried = new Set();
    for (const i of shuffle([...lengths.keys()], rng)) {
      if (paths[i] || tried.has(lengths[i])) continue;
      tried.add(lengths[i]);
      if (extend(i, [start])) return true;
    }
    return false;
  };
  const extend = (i, path) => {
    if (--budget < 0) return false;
    const cell = path[path.length - 1];
    free.delete(cell);
    if (path.length === lengths[i]) {
      paths[i] = path;
      if (fill()) return true;
      paths[i] = null;
    } else {
      for (const nb of shuffle(neighbours(cell, n), rng)) {
        if (free.has(nb) && extend(i, [...path, nb])) return true;
      }
    }
    free.add(cell);
    return false;
  };
  return fill() ? paths : null;
}

function buildFrom(theme, level, size, rng, attempts) {
  const { n } = size;
  const pool = theme.words.filter(w => w.level <= level && w.tiles.length <= size.maxLen);
  for (let a = 0; a < attempts; a++) {
    const words = pickWords(pool, level, size, rng);
    if (!words) continue;
    const paths = carve(n, words.map(w => w.tiles.length), rng);
    if (!paths) continue;
    const grid = Array(n * n).fill(null);
    paths.forEach((path, i) => {
      // Smaller boards read left-to-right / top-to-bottom, like a book.
      const ends = p => (p % n) + Math.floor(p / n);
      const backwards = ends(path[path.length - 1]) < ends(path[0]);
      if (n < 5 ? backwards : rng() < 0.3) path.reverse();
      path.forEach((cell, k) => { grid[cell] = words[i].tiles[k]; });
    });
    if (words.some(w => findText(grid, n, w.text).length !== 1)) continue;
    if (BLOCKED.some(b => !words.some(w => w.text.includes(b)) && findText(grid, n, b).length)) continue;
    const entries = words.map((w, i) => ({ ...w, path: paths[i] }));
    entries.sort((x, y) => x.tiles.length - y.tiles.length);
    return { n, level, theme: { id: theme.id, name: theme.name, icon: theme.icon }, grid, words: entries };
  }
  return null;
}

const cache = new Map();
/** Themes with enough suitable words for this level and board size. */
export function availableThemes(level, n) {
  const key = `${level}/${n}`;
  if (!cache.has(key)) {
    cache.set(key, THEMES.filter(t =>
      t.words.filter(w => w.level === level).length >= 2 &&
      buildFrom(t, level, SIZES[n], makeRng(`check/${t.id}/${key}`), 400)));
  }
  return cache.get(key);
}

/** Same inputs always give the same puzzle. `index` steps through a day's puzzles. */
export function generatePuzzle({ level, n, themeId = null, day, index = 0 }) {
  const themes = availableThemes(level, n);
  if (!themes.length) return null;
  const fixed = themes.find(t => t.id === themeId);
  // One shuffled order per day, so themes don't repeat until all have been seen.
  const order = fixed ? [fixed] : shuffle(themes, makeRng(`order/${day}/${level}/${n}`));
  const rng = makeRng(`puzzle/${day}/${level}/${n}/${themeId}/${index}`);
  for (let k = 0; k < order.length; k++) {
    const puzzle = buildFrom(order[(index + k) % order.length], level, SIZES[n], rng, 3000);
    if (puzzle) return puzzle;
  }
  return null;
}
