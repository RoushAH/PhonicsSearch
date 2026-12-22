import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, THEMES, parseWord } from '../js/words.js';
import { SIZES, availableThemes, generatePuzzle, findText, neighbours } from '../js/generator.js';

test('levels are worked out from the sounds', () => {
  const level = s => parseWord(s).level;
  assert.equal(level('p.i.n'), 1);
  assert.equal(level('d.u.ck'), 2);
  assert.equal(level('sh.i.p'), 3);
  assert.equal(level('g.oa.t'), 4);
  assert.equal(level('f.r.o.g'), 5);
  assert.equal(level('c.a-e.k'), 6);
  assert.equal(level('s.n.ow~oa'), 7);
  assert.deepEqual(parseWord('c.a-e.k').tiles, ['c', 'a', 'k', 'e']);
  assert.throws(() => parseWord('s.w.zq'));
});

test('no theme repeats a word or a picture', () => {
  for (const t of THEMES) {
    for (const key of ['text', 'picture']) {
      const seen = t.words.map(w => w[key]);
      assert.ok(seen.every(Boolean), t.id);
      assert.deepEqual(seen.filter((x, i) => seen.indexOf(x) !== i), [], `${t.id} ${key}`);
    }
  }
});

test('every generated puzzle is valid', () => {
  let count = 0, slowest = 0;
  for (const { id: level } of LEVELS) for (const n of [3, 4, 5]) {
    const themes = availableThemes(level, n);
    console.log(`level ${level} ${n}x${n}: ${themes.length} themes: ${themes.map(t => t.id).join(' ')}`);
    for (const t of themes) for (let index = 0; index < 25; index++) {
      const t0 = performance.now();
      const p = generatePuzzle({ level, n, themeId: t.id, day: '2027-01-01', index });
      slowest = Math.max(slowest, performance.now() - t0);
      const where = `${level}/${n}/${t.id}/${index}`;
      assert.ok(p, where);
      assert.equal(p.theme.id, t.id);
      const covered = p.words.flatMap(w => w.path);
      assert.equal(new Set(covered).size, covered.length, `overlap ${where}`);
      assert.equal(covered.length, p.grid.filter(Boolean).length, `coverage ${where}`);
      assert.ok(p.grid.filter(x => !x).length <= SIZES[n].maxWalls, `walls ${where}`);
      assert.ok(p.words.filter(w => w.level === level).length * 2 >= p.words.length, `practice ${where}`);
      for (const w of p.words) {
        assert.ok(w.level <= level, `too hard ${where} ${w.text}`);
        assert.equal(w.path.map(c => p.grid[c]).join(''), w.text);
        w.path.slice(1).forEach((c, i) => assert.ok(neighbours(w.path[i], n).includes(c), `adjacent ${where}`));
        assert.equal(findText(p.grid, n, w.text).length, 1, `ambiguous ${where} ${w.text}`);
      }
      count++;
    }
  }
  console.log(`${count} puzzles checked, slowest ${slowest.toFixed(0)}ms`);
});

test('the same day gives the same puzzle, the next one differs', () => {
  const opts = { level: 3, n: 4, day: '2027-01-01' };
  assert.deepEqual(generatePuzzle(opts), generatePuzzle(opts));
  assert.notDeepEqual(generatePuzzle(opts), generatePuzzle({ ...opts, index: 1 }));
});
