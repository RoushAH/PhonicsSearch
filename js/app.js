import { LEVELS, THEMES, ALL_WORDS } from './words.js';
import { SIZES, availableThemes, generatePuzzle, neighbours } from './generator.js';

const $ = id => document.getElementById(id);
const BANDS = ['#8fd6a5', '#9cc7f5', '#fccb6b', '#c9b3f2', '#f7a9b8', '#83d8dc', '#d5dc7a'];
const STORE = 'phonics-search';
const START_TEXT = 'Slide to spell each picture.';

const today = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
};

// ---------- Saved data ----------
const saved = (() => {
  try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; }
})();
const firstRun = !saved.settings;
const settings = { level: 2, n: 3, themeId: '', pictures: true, speech: false, sfx: true, capitals: false, timer: false, ...saved.settings };
const stats = { stars: 0, streak: 0, lastDay: '', ...saved.stats };
let game = saved.game || null; // { key, day, index, found, seconds }

function save() {
  try { localStorage.setItem(STORE, JSON.stringify({ settings, stats, game })); } catch { /* private browsing */ }
}

// Older tablets lack newer emoji and draw an empty box instead. Leave those words out.
function dropMissingPictures() {
  const ctx = Object.assign(document.createElement('canvas'), { width: 32, height: 32 }).getContext('2d', { willReadFrequently: true });
  if (!ctx) return;
  ctx.font = '22px sans-serif';
  ctx.textBaseline = 'top';
  const draw = text => {
    ctx.clearRect(0, 0, 32, 32);
    ctx.fillText(text, 2, 4);
    return ctx.getImageData(0, 0, 32, 32).data.join();
  };
  const missing = draw('\u{1FAFF}'), blank = draw(' ');
  for (const t of THEMES) t.words = t.words.filter(w => ![missing, blank].includes(draw(w.picture)));
}

// ---------- Puzzle state ----------
let puzzle, owner, trace = [], cursor = 0, chosen = -1, hints = {}, won = false, running = false;

const gameKey = () => `${settings.level}/${settings.n}/${settings.themeId}`;
const show = text => (settings.capitals ? text.toUpperCase() : text);
const lettersOf = cells => cells.map(c => puzzle.grid[c]).join('');
const isFound = i => game.found.includes(i);

function loadPuzzle() {
  // Not every level has enough words for the biggest board or every theme.
  while (settings.n > 3 && !availableThemes(settings.level, settings.n).length) settings.n--;
  if (settings.themeId && !availableThemes(settings.level, settings.n).some(t => t.id === settings.themeId)) settings.themeId = '';
  if (!game || game.key !== gameKey() || game.day !== today()) {
    game = { key: gameKey(), day: today(), index: 0, found: [], seconds: 0 };
  }
  puzzle = generatePuzzle({ level: settings.level, n: settings.n, themeId: settings.themeId || null, day: game.day, index: game.index });
  game.found = game.found.filter(i => i < puzzle.words.length);
  if (game.found.length === puzzle.words.length) return nextPuzzle(); // closed after winning
  owner = new Map(puzzle.words.flatMap((w, i) => w.path.map(c => [c, i])));
  trace = []; hints = {}; chosen = -1; won = false; running = false;
  cursor = puzzle.grid.findIndex(Boolean);
  save();
  buildBoard();
  say(settings.pictures ? START_TEXT : 'Slide to spell the hidden words.');
  render();
}

function nextPuzzle() {
  game = { ...game, index: game.index + 1, found: [], seconds: 0 };
  loadPuzzle();
}

// ---------- Drawing ----------
const xy = cell => [(cell % puzzle.n) * 100 + 50, Math.floor(cell / puzzle.n) * 100 + 50];

function buildBoard() {
  const { n, grid, theme } = puzzle;
  $('theme-icon').textContent = theme.icon;
  $('theme-name').textContent = theme.name;
  $('board').style.setProperty('--n', n);
  $('ribbons').setAttribute('viewBox', `0 0 ${n * 100} ${n * 100}`);
  $('tiles').replaceChildren(...grid.map((tile, cell) => {
    if (!tile) return document.createElement('span');
    const b = document.createElement('button');
    b.dataset.cell = cell;
    b.className = ['', 'one', 'two', 'three'][tile.length];
    // Screen readers and switch controls send a click with no pointer events.
    b.addEventListener('click', e => { if (e.detail === 0) { tap(cell); } });
    return b;
  }));
}

function line(cells, colour) {
  const pts = cells.map(c => xy(c).join());
  if (pts.length === 1) pts.push(pts[0]); // a zero-length line still draws its round cap
  return `<polyline points="${pts.join(' ')}" stroke="${colour}"/>`;
}

function render() {
  const { n, grid, words } = puzzle;
  $('ribbons').innerHTML = grid.map((tile, cell) => {
    const [x, y] = xy(cell);
    return `<rect class="${tile ? 'tile' : 'wall'}" x="${x - 45}" y="${y - 45}" width="90" height="90" rx="20"/>`;
  }).join('') + game.found.map(i => line(words[i].path, BANDS[i])).join('') + (trace.length ? line(trace, 'var(--trace)') : '');

  for (const b of $('tiles').querySelectorAll('button')) {
    const cell = +b.dataset.cell;
    b.textContent = show(grid[cell]);
    b.tabIndex = cell === cursor ? 0 : -1;
    const state = isFound(owner.get(cell)) ? `, in ${words[owner.get(cell)].text}` : trace.includes(cell) ? ', selected' : '';
    b.setAttribute('aria-label', `${grid[cell]}, row ${Math.floor(cell / n) + 1}, column ${cell % n + 1}${state}`);
  }

  $('slots').replaceChildren(...words.map((w, i) => {
    const li = document.createElement('li');
    const found = isFound(i);
    li.className = found ? 'found' : '';
    li.style.setProperty('--band', BANDS[i]);
    if (settings.pictures || found) {
      const p = document.createElement('button');
      p.className = 'picture' + (i === chosen && !found ? ' chosen' : '');
      p.textContent = w.picture;
      p.setAttribute('aria-label', found ? w.text : `Picture clue ${i + 1}: ${w.picture}`);
      p.addEventListener('click', () => { chosen = i; speak(w.text); render(); $('slots').children[i].querySelector('button').focus({ preventScroll: true }); });
      li.append(p);
    }
    const boxes = document.createElement('div');
    boxes.className = 'boxes';
    boxes.setAttribute('role', 'img');
    boxes.setAttribute('aria-label', found ? w.text : `${w.tiles.length} tiles`);
    w.tiles.forEach((t, k) => {
      const box = document.createElement('span');
      const inside = w.marks[k - 1] === 'split';
      const far = w.marks[k] === 'split' && w.tiles[k + 1].length > 1;
      box.className = `box ${w.marks[k]}${inside ? ' inside' : ''}${far ? ' far' : ''}`;
      box.textContent = found || k < (hints[i] || 0) ? show(t) : '';
      boxes.append(box);
    });
    li.append(boxes);
    return li;
  }));

  $('undo').disabled = !trace.length && !game.found.length;
  $('reset').disabled = $('undo').disabled && !Object.keys(hints).length;
  $('stars').textContent = `⭐ ${stats.stars}`;
  $('stars').setAttribute('aria-label', `${stats.stars} stars`);
  $('timer').hidden = !settings.timer;
  drawTimer();
}

function say(text, isTrace = false) {
  $('message').textContent = text;
  $('message').classList.toggle('trace', isTrace);
}
const sayTrace = () => say(trace.map(c => show(puzzle.grid[c])).join(' · '), true);

const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const drawTimer = () => { $('timer').textContent = clock(game.seconds); };
setInterval(() => {
  if (!running || won || document.hidden || $('settings').open) return;
  game.seconds++;
  drawTimer();
}, 1000);

// ---------- Sound ----------
let audio;
function tone(freq, delay = 0, length = 0.12, volume = 0.12) {
  if (!settings.sfx) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    const at = audio.currentTime + delay, osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(at);
    osc.stop(at + length);
  } catch { /* no audio available */ }
}

// Whole words only: computer voices say single sounds badly ("suh" for s).
function speak(text) {
  if (!settings.speech || !('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  const voices = speechSynthesis.getVoices();
  u.voice = voices.find(v => v.lang.replace('_', '-') === 'en-GB') || null;
  u.lang = 'en-GB';
  u.rate = 0.8;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

// ---------- Tracing a word ----------
const isFree = cell => puzzle.grid[cell] && !isFound(owner.get(cell));
const last = () => trace[trace.length - 1];

function traceChanged() {
  running = true;
  tone(300 + trace.length * 60, 0, 0.09, 0.07);
  sayTrace();
  render();
}
function begin(cell) { trace = [cell]; traceChanged(); }
function extend(cell) {
  if (!trace.length || cell === last()) return false;
  if (cell === trace[trace.length - 2]) trace.pop();
  else if (isFree(cell) && !trace.includes(cell) && neighbours(last(), puzzle.n).includes(cell)) trace.push(cell);
  else return false;
  traceChanged();
  return true;
}
function clearTrace(message = '') { trace = []; say(message); render(); }

const matchOf = () => puzzle.words.findIndex((w, i) => !isFound(i) && w.text === lettersOf(trace));
const onTrack = () => puzzle.words.some((w, i) => !isFound(i) && trace.every((c, k) => w.path[k] === c));

/** Check the traced word. Good beginnings are kept, so small hands can lift off and carry on. */
function submit() {
  if (!trace.length) return;
  const i = matchOf();
  if (i >= 0) return lock(i);
  if (trace.length === 1 || onTrack()) return;
  reject();
}
function reject() {
  const word = lettersOf(trace);
  tone(190, 0, 0.18);
  $('board').classList.remove('wrong');
  void $('board').offsetWidth; // restart the animation
  $('board').classList.add('wrong');
  clearTrace(ALL_WORDS.has(word) ? `${show(word)} is a real word, but not one of these.` : 'Not that one. Have another go!');
}
function lock(i) {
  game.found.push(i);
  trace = [];
  if (chosen === i) chosen = -1;
  [523, 659, 784].forEach((f, k) => tone(f, k * 0.09, 0.25));
  say(`${show(puzzle.words[i].text)}!`, true);
  speak(puzzle.words[i].text);
  if (game.found.length === puzzle.words.length) win();
  save();
  render();
}

function win() {
  won = true;
  if (stats.lastDay !== today()) stats.streak = stats.lastDay === today(-1) ? stats.streak + 1 : 1;
  stats.lastDay = today();
  stats.stars++;
  [523, 659, 784, 1047].forEach((f, k) => tone(f, 0.35 + k * 0.13, 0.4));
  $('win-words').replaceChildren(...puzzle.words.map((w, i) => {
    const li = document.createElement('li');
    li.style.background = BANDS[i];
    li.textContent = `${w.picture} ${show(w.text)}`;
    li.addEventListener('click', () => speak(w.text));
    return li;
  }));
  $('win-stats').textContent = settings.timer ? `Time: ${clock(game.seconds)}` : '';
  setTimeout(() => { if (won && !$('win').open) $('win').showModal(); }, 900);
}

/** One tap at a time: the alternative to sliding. */
function tap(cell) {
  if (!isFree(cell)) return;
  cursor = cell;
  if (cell === last()) { trace.pop(); trace.length ? traceChanged() : clearTrace(); return; }
  if (!extend(cell)) begin(cell);
  afterTap();
}
function afterTap() {
  if (matchOf() >= 0) return submit();
  const longest = Math.max(...puzzle.words.filter((w, i) => !isFound(i)).map(w => w.tiles.length));
  if (trace.length >= longest) reject();
}

// ---------- Touch and mouse ----------
let drag = null; // { id, x, y, moved, onLast }

function cellAt(x, y, reach) {
  const box = $('board').getBoundingClientRect(), side = box.width / puzzle.n;
  const cx = (x - box.left) / side, cy = (y - box.top) / side;
  const c = Math.floor(cx), r = Math.floor(cy);
  if (c < 0 || r < 0 || c >= puzzle.n || r >= puzzle.n) return -1;
  // While sliding, ignore tile corners so a wobbly finger doesn't catch the wrong tile.
  if (Math.hypot(cx - c - 0.5, cy - r - 0.5) > reach) return -1;
  return r * puzzle.n + c;
}

$('board').addEventListener('pointerdown', e => {
  if (drag || won || e.button) return;
  const cell = cellAt(e.clientX, e.clientY, 1);
  if (cell < 0 || !puzzle.grid[cell]) return;
  e.preventDefault();
  if (!isFree(cell)) return speak(puzzle.words[owner.get(cell)].text);
  $('board').setPointerCapture(e.pointerId);
  cursor = cell;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, onLast: cell === last() };
  if (!drag.onLast && !(cell !== trace[trace.length - 2] && extend(cell))) begin(cell);
});
$('board').addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  // Fill in the gaps between events so quick swipes don't skip tiles.
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 8));
  for (let s = 1; s <= steps; s++) {
    const cell = cellAt(drag.x + dx * s / steps, drag.y + dy * s / steps, 0.42);
    if (cell >= 0 && extend(cell)) { drag.moved = true; cursor = cell; }
  }
  drag.x = e.clientX; drag.y = e.clientY;
});
$('board').addEventListener('pointerup', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const { moved, onLast } = drag;
  drag = null;
  if (moved) submit();
  else if (onLast) { trace.pop(); trace.length ? traceChanged() : clearTrace(); }
  else afterTap();
});
$('board').addEventListener('pointercancel', () => { drag = null; });
$('board').addEventListener('contextmenu', e => e.preventDefault());

// ---------- Keyboard ----------
$('board').addEventListener('keydown', e => {
  const step = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key];
  if (step) {
    let r = Math.floor(cursor / puzzle.n), c = cursor % puzzle.n;
    do { r += step[0]; c += step[1]; } while (!trace.length && puzzle.grid[r * puzzle.n + c] === null && r >= 0 && c >= 0 && r < puzzle.n && c < puzzle.n);
    const cell = r * puzzle.n + c;
    if (r >= 0 && c >= 0 && r < puzzle.n && c < puzzle.n && puzzle.grid[cell]) {
      if (!trace.length) { cursor = cell; render(); } else if (extend(cell)) cursor = cell;
    }
  } else if (e.key === 'Enter' || e.key === ' ') {
    if (!trace.length) { if (isFree(cursor)) begin(cursor); } else submit();
  } else if (e.key === 'Backspace') {
    trace.pop();
    if (trace.length) { cursor = last(); traceChanged(); } else clearTrace();
  } else if (e.key === 'Escape') clearTrace();
  else return;
  e.preventDefault();
  $('tiles').querySelector(`[data-cell="${cursor}"]`)?.focus();
});

// ---------- Buttons ----------
$('undo').addEventListener('click', () => {
  if (won) return;
  if (trace.length) trace.pop(); else game.found.pop();
  trace.length ? sayTrace() : say('');
  save();
  render();
});
$('reset').addEventListener('click', () => {
  if (won) return;
  Object.assign(game, { found: [], seconds: 0 });
  hints = {}; running = false;
  save();
  clearTrace(START_TEXT);
});
$('hint').addEventListener('click', () => {
  if (won) return;
  // Help with the picture they tapped, else the word they've started, else the shortest left.
  let i = chosen >= 0 && !isFound(chosen) ? chosen : -1;
  if (i < 0 && trace.length > 1) i = puzzle.words.findIndex((w, k) => !isFound(k) && trace.every((c, j) => w.path[j] === c));
  if (i < 0) i = puzzle.words.findIndex((w, k) => !isFound(k));
  const w = puzzle.words[i];
  chosen = i;
  running = true;
  hints[i] = Math.min((hints[i] || 0) + 1, w.tiles.length);
  trace = [];
  say(hints[i] === 1 ? 'Start here!' : 'Then this one!');
  render();
  w.path.slice(0, hints[i]).forEach((cell, k) => {
    const b = $('tiles').querySelector(`[data-cell="${cell}"]`);
    b.classList.remove('nudge');
    setTimeout(() => b.classList.add('nudge'), k * 180);
    b.addEventListener('animationend', () => b.classList.remove('nudge'), { once: true });
  });
});
$('next').addEventListener('click', () => $('win').close());
$('win').addEventListener('close', nextPuzzle);

// ---------- Settings ----------
function drawSettings() {
  $('levels').innerHTML = LEVELS.map(l => `<label class="level"><input type="radio" name="level" value="${l.id}" ${l.id === settings.level ? 'checked' : ''}>
    <span><b>${l.name}</b><small>${l.age}</small><small>${l.sounds}</small></span></label>`).join('');
  drawChoices();
  for (const box of document.querySelectorAll('[data-setting]')) box.checked = settings[box.dataset.setting];
  $('stats').textContent = stats.stars ? `Puzzles finished: ${stats.stars}. Days in a row: ${stats.lastDay >= today(-1) ? stats.streak : 0}.` : '';
}
function drawChoices() {
  $('sizes').innerHTML = Object.values(SIZES).map(s => `<label><input type="radio" name="size" value="${s.n}" ${s.n === settings.n ? 'checked' : ''}
    ${availableThemes(settings.level, s.n).length ? '' : 'disabled'}>${s.name}</label>`).join('');
  $('theme').innerHTML = '<option value="">Surprise me</option>' + availableThemes(settings.level, settings.n)
    .map(t => `<option value="${t.id}" ${t.id === settings.themeId ? 'selected' : ''}>${t.icon} ${t.name}</option>`).join('');
}
$('settings').addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.setting) settings[el.dataset.setting] = el.checked;
  else if (el.name === 'level') settings.level = +el.value;
  else if (el.name === 'size') settings.n = +el.value;
  else if (el.id === 'theme') settings.themeId = el.value;
  if (gameKey() !== game.key) { loadPuzzle(); drawChoices(); } else { save(); render(); }
  if (el.name === 'size') $('sizes').querySelector(':checked').focus();
  if (el.dataset.setting === 'speech') speak('hello');
});
$('open-settings').addEventListener('click', () => { $('welcome').hidden = true; drawSettings(); $('settings').showModal(); });

// ---------- Install and offline ----------
let installPrompt;
const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; $('install').hidden = false; });
window.addEventListener('appinstalled', () => { $('install').hidden = true; });
$('install').addEventListener('click', () => { installPrompt?.prompt(); $('install').hidden = true; });
const isApple = /iPad|iPhone/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
$('install-help').hidden = !isApple || !!installed;
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) save();
  else if (game.day !== today() && !game.found.length && !trace.length && !won) loadPuzzle(); // left open overnight
});

dropMissingPictures();
loadPuzzle();
if (firstRun) { drawSettings(); $('welcome').hidden = false; $('settings').showModal(); $('settings').scrollTop = 0; }
