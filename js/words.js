// The word bank. To add a word, put it in a theme below as  s.ou.n.d.s=EMOJI
//
//   .     separates sounds (each sound becomes one tile)
//   a-e   split digraph: c.a-e.k is "cake" (tiles c, a, k, e)
//   x~y   letters x making an alternative sound y: s.n.ow~oa is "snow"
//
// The phonics level of a word is worked out from its sounds, never typed in.
// Avoid words a computer voice may misread (bow, wind, tear, read...) and
// words whose sounds aren't in GRAPHEMES (swan, monkey, glove...).

export const LEVELS = [
  { id: 1, name: 'Phase 2, first sounds', age: 'Reception, autumn', sounds: 's a t p i n m d' },
  { id: 2, name: 'Phase 2, all sounds', age: 'Reception, autumn', sounds: 'g o c k ck e u r h b f l ff ll ss' },
  { id: 3, name: 'Phase 3, new letters', age: 'Reception, spring', sounds: 'j v w x y z zz qu ch sh th ng' },
  { id: 4, name: 'Phase 3, vowel sounds', age: 'Reception, spring', sounds: 'ai ee igh oa oo ar or ur ow oi ear air ure er, double letters' },
  { id: 5, name: 'Phase 4, blends', age: 'Reception, summer', sounds: 'No new sounds. Consonants side by side: frog, tent, spoon' },
  { id: 6, name: 'Phase 5, new spellings', age: 'Year 1', sounds: 'ay ou ie ea oy ir ue aw wh ph ew oe au ey a-e e-e i-e o-e u-e' },
  { id: 7, name: 'Phase 5, trickier spellings', age: 'Year 1 into Year 2', sounds: 'kn wr mb tch dge le, y in happy, ow in snow, c in ice' },
];

const GRAPHEMES = {
  1: 's a t p i n m d',
  2: 'g o c k ck e u r h b f l ff ll ss',
  3: 'j v w x y z zz qu ch sh th ng',
  4: 'ai ee igh oa oo ar or ur ow oi ear air ure er bb dd gg mm nn pp rr tt',
  6: 'ay ou ie ea oy ir ue aw wh ph ew oe au ey a-e e-e i-e o-e u-e',
  7: 'kn wr mb tch dge le se ve eer are y~ee y~igh ow~oa ea~e ear~air c~s g~j ch~k ch~sh a~ai a~or i~igh o~oa u~yoo',
};
const LEVEL_OF = {};
for (const [lvl, list] of Object.entries(GRAPHEMES)) for (const g of list.split(' ')) LEVEL_OF[g] = +lvl;

const RAW_THEMES = [
  ['home', 'At home', '🏠', `
    p.a.n=🍳 t.i.n=🥫 t.a.p=🚰 p.i.n=📌
    c.u.p=☕ p.o.t=🍲 b.i.n=🗑️ b.e.d=🛏️ b.e.ll=🔔 l.o.ck=🔒
    b.o.x=📦 b.a.th=🛁
    f.or.k=🍴 ch.air=🪑 s.oa.p=🧼 b.oo.k=📖 l.a.dd.er=🪜 h.a.mm.er=🔨 sh.ow.er=🚿 t.oi.l.e.t=🚽 m.i.rr.or=🪞
    s.p.oo.n=🥄 b.r.oo.m=🧹 g.l.a.ss=🥛 c.l.o.ck=🕰️ b.a.s.k.e.t=🧺
    p.l.a-e.t=🍽️ k.ey=🔑 t.ea.p.o.t=🫖
    kn.i-e.f=🔪 b.ow~oa.l=🥣 s.o~oa.f.a=🛋️ t.e.dd.y~ee=🧸 h.ou.se=🏡 c.a.n.d.le=🕯️`],
  ['people', 'All about people', '🧒', `
    m.a.n=👨 s.a.d=😢 n.a.p=😴 s.i.p=🥤
    l.e.g=🦵 h.u.g=🤗 k.i.ss=💋 h.o.t=🥵 i.ll=🤒 r.u.n=🏃
    k.i.ng=🤴 s.i.ng=🎤 y.e.s=👍 sh.u.sh=🤫
    qu.ee.n=👸 f.oo.t=🦶 t.oo.th=🦷 ar.m=💪 c.oo.k=🧑‍🍳 f.ar.m.er=🧑‍🌾
    h.a.n.d=✋ b.r.ai.n=🧠 f.i.s.t=✊ c.l.a.p=👏 th.i.n.k=🤔 w.i.n.k=😉 c.r.o.ss=😠
    b.oy=👦 g.ir.l=👧 n.o-e.s=👃 b.o-e.n=🦴 w.a-e.v=👋
    b.a~ai.b.y~ee=👶 h.a.pp.y~ee=😀 c.r.y~igh=😭`],
  ['camping', 'Going camping', '⛺', `
    m.a.p=🗺️ t.i.n=🥫 p.a.n=🍳 n.a.p=😴 s.i.p=🥤
    b.a.g=🎒 l.o.g=🪵 b.u.g=🐛 c.u.p=☕ s.u.n=☀️ h.i.ll=⛰️ r.o.ck=🪨 f.o.g=🌫️
    f.o.x=🦊 f.i.sh=🎣 w.e.b=🕸️ j.a.ck.e.t=🧥
    t.or.ch=🔦 ow.l=🦉 n.igh.t=🌃 m.oo.n=🌙 b.oo.t=🥾 r.ai.n=🌧️
    t.e.n.t=⛺ s.t.ar=⭐ t.r.ee=🌲 f.r.o.g=🐸 l.a.n.t.er.n=🏮
    f.i-e.r=🔥 l.a-e.k=🏞️ b.i-e.k=🚲 b.ir.d=🐦 l.ea.f=🍃
    h.e.dge.h.o.g=🦔 b.ear~air=🐻 b.r.i.dge=🌉`],
  ['farm', 'On the farm', '🚜', `
    c.a.t=🐱 d.o.g=🐶 h.e.n=🐔 p.i.g=🐷 r.a.t=🐀 d.u.ck=🦆 r.a.m=🐏
    ch.i.ck=🐤 o.x=🐂 v.a.n=🚐
    sh.ee.p=🐑 g.oa.t=🐐 c.ow=🐄 r.a.bb.i.t=🐰 c.or.n=🌽 b.ee=🐝 f.ar.m.er=🧑‍🌾 s.ee.d=🌱 e.gg=🥚 c.a.rr.o.t=🥕
    t.r.a.c.t.or=🚜 m.i.l.k=🥛 t.r.ee=🌳 f.r.o.g=🐸 s.n.ai.l=🐌
    wh.ea.t=🌾 t.ur.k.ey=🦃 b.ir.d=🐦 l.ea.f=🍃
    h.or.se=🐴 m.ou.se=🐭 a.pp.le=🍎`],
  ['wild', 'Wild animals', '🐾', `
    b.a.t=🦇 b.u.g=🐛 r.a.t=🐀 d.u.ck=🦆
    f.o.x=🦊 f.i.sh=🐟 ch.i.ck=🐤
    sh.ar.k=🦈 ow.l=🦉 b.ee=🐝 o.tt.er=🦦 p.a.rr.o.t=🦜 r.a.bb.i.t=🐰
    c.r.a.b=🦀 f.r.o.g=🐸 s.n.ai.l=🐌 a.n.t=🐜 s.k.u.n.k=🦨 s.qu.i.d=🦑 p.a.n.d.a=🐼 o.c.t.o.p.u.s=🐙
    s.n.a-e.k=🐍 wh.a-e.l=🐳 s.ea.l=🦭 d.o.l.ph.i.n=🐬 e.l.e.ph.a.n.t=🐘 b.ea.v.er=🦫 b.ir.d=🐦
    b.ear~air=🐻 d.eer=🦌 t.i~igh.g.er=🐯 s.p.i~igh.d.er=🕷️ h.i.pp.o~oa=🦛 h.e.dge.h.o.g=🦔 s.l.o~oa.th=🦥`],
  ['food', 'Yummy food', '🍎', `
    n.u.t=🥜 h.a.m=🍖 p.o.t=🍲 c.u.p=🥤 l.e.m.o.n=🍋 m.e.l.o.n=🍈 s.a.l.a.d=🥗
    ch.i.ck.e.n=🍗 f.i.sh=🐟
    c.or.n=🌽 e.gg=🥚 c.a.rr.o.t=🥕 b.u.tt.er=🧈 p.e.pp.er=🫑 g.ar.l.i.c=🧄
    m.i.l.k=🥛 ch.i.p.s=🍟 s.w.ee.t=🍬 p.o.p.c.or.n=🍿 m.u.sh.r.oo.m=🍄 h.o.t.d.o.g=🌭
    p.ie=🥧 c.a-e.k=🍰 p.ea.ch=🍑 g.r.a-e.p=🍇 m.ea.t=🥩 t.ea=🍵 p.r.aw.n=🦐
    p.ear~air=🍐 b.r.ea~e.d=🍞 r.i-e.c~s=🍚 ch.ee.se=🧀 a.pp.le=🍎 b.a~ai.c.o.n=🥓`],
  ['transport', 'On the move', '🚗', `
    m.a.p=🗺️ b.u.s=🚌 c.a.b=🚕 r.o.ck.e.t=🚀 r.u.n=🏃
    v.a.n=🚐 j.e.t=🛩️ sh.i.p=🚢
    c.ar=🚗 b.oa.t=⛵ r.oa.d=🛣️ j.ee.p=🚙 b.a.ll.oo.n=🎈
    t.r.ai.n=🚆 t.r.u.ck=🚚 t.r.a.m=🚋 s.l.e.d=🛷 s.t.o.p=🛑 t.r.a.c.t.or=🚜 s.c.oo.t.er=🛴 p.e.t.r.o.l=⛽
    b.i-e.k=🚲 p.l.a-e.n=✈️ s.k.a-e.t=⛸️
    l.o.rr.y~ee=🚛 f.e.rr.y~ee=⛴️ b.r.i.dge=🌉`],
  ['outside', 'Out in the garden', '🌻', `
    s.u.n=☀️ f.o.g=🌫️ l.o.g=🪵 r.o.ck=🪨 b.u.g=🐛 t.u.l.i.p=🌷 d.o.g=🐶
    w.e.b=🕸️ sh.e.ll=🐚 f.o.x=🦊
    r.ai.n=🌧️ m.oo.n=🌙 n.igh.t=🌃 b.ee=🐝 ow.l=🦉 s.ee.d=🌱
    s.t.ar=⭐ t.r.ee=🌳 f.l.ow.er=🌸 s.t.or.m=⛈️ p.l.a.n.t=🪴 s.n.ai.l=🐌 a.n.t=🐜 c.a.c.t.u.s=🌵 s.u.n.s.e.t=🌅
    l.ea.f=🍃 c.l.ou.d=☁️ r.o-e.s=🌹 b.ir.d=🐦
    s.n.ow~oa=❄️ i-e.c~s=🧊 r.ai.n.b.ow~oa=🌈 m.ou.se=🐭 s.n.ow~oa.m.a.n=⛄`],
  ['clothes', 'Getting dressed', '👕', `
    h.a.t=👒 c.a.p=🧢 b.a.g=👜 s.o.ck=🧦
    b.oo.t=👢 c.oa.t=🧥
    d.r.e.ss=👗 sh.or.t.s=🩳 s.c.ar.f=🧣 c.r.ow.n=👑 v.e.s.t=🎽 t.r.ai.n.er=👟 h.e.l.m.e.t=🪖 b.a.ck.p.a.ck=🎒
    sh.ir.t=👕 j.ea.n.s=👖`],
  ['play', 'Time to play', '🪁', `
    d.o.ll=🪆 b.a.t=🏏 n.e.t=🥅 p.e.n=🖊️ r.u.n=🏃
    w.i.n=🏆 ch.e.ss=♟️ s.i.ng=🎤 b.o.x=🥊
    b.oo.k=📚 h.or.n=📯 s.ur.f=🏄 d.ar.t=🎯 b.a.ll.oo.n=🎈 y.ar.n=🧶
    d.r.u.m=🥁 g.i.f.t=🎁 p.ai.n.t=🎨 s.w.i.m=🏊 m.a.s.k=🎭 t.r.u.m.p.e.t=🎺
    k.i-e.t=🪁 j.i.g.s.aw=🧩 s.k.a-e.t=⛸️ c.r.ay.o.n=🖍️
    b.a~or.ll=⚽ y.o~oa.y.o~oa=🪀 r.o~oa.b.o.t=🤖 d.i-e.c~s=🎲 t.e.dd.y~ee=🧸 m.a.g~j.i.c=🪄`],
  ['story', 'Story time', '🏰', `
    c.a.t=🐱 p.i.g=🐷 h.e.n=🐔 d.u.ck=🦆 b.e.d=🛏️ r.o.ck.e.t=🚀
    k.i.ng=🤴 r.i.ng=💍 f.o.x=🦊 sh.i.p=🚢
    qu.ee.n=👸 b.oo=👻 m.oo.n=🌙 ow.l=🦉 m.er.m.ai.d=🧜‍♀️
    c.r.ow.n=👑 e.l.f=🧝 f.r.o.g=🐸 s.t.ar=⭐ d.r.a.g.o.n=🐉
    r.o-e.s=🌹 b.ea.s.t=👹 s.n.a-e.k=🐍 v.a.m.p.i-e.r=🧛
    w.i.tch=🧙‍♀️ f.air.y~ee=🧚 g~j.e.m=💎 b.ear~air=🐻 u~yoo.n.i.c.or.n=🦄`],
  ['seaside', 'At the seaside', '🏖️', `
    s.u.n=☀️ h.a.t=👒 r.o.ck=🪨 b.u.ck.e.t=🪣 b.a.g=👜
    f.i.sh=🐟 sh.e.ll=🐚 sh.i.p=🚢
    b.oa.t=⛵ sh.ar.k=🦈 s.ur.f=🏄
    c.r.a.b=🦀 s.w.i.m=🏊 s.qu.i.d=🦑 ch.i.p.s=🍟 l.o.b.s.t.er=🦞 o.c.t.o.p.u.s=🐙 s.u.n.s.e.t=🌅
    s.ea.l=🦭 wh.a-e.l=🐳 w.a-e.v=🌊 b.ea.ch=🏖️ c.o-e.n=🍦 p.r.aw.n=🦐 d.o.l.ph.i.n=🐬
    t.ur.t.le=🐢 l.o.ll.y~ee=🍭 a.n.ch~k.or=⚓`],
  ['school', 'At school', '🎒', `
    p.i.n=📌 m.a.p=🗺️
    p.e.n=🖊️ b.a.g=🎒 b.e.ll=🔔 b.u.s=🚌 t.e.n=🔟 r.e.d=🔴 t.i.ck=✅
    s.i.x=6️⃣ ch.a.t=💬 qu.i.z=❓ b.o.x=📦
    b.oo.k=📖 ch.air=🪑
    c.l.i.p=📎 p.ai.n.t=🎨 g.r.ee.n=🟢 b.l.a.ck=⚫ b.r.ow.n=🟤 m.a.th.s=➕ l.u.n.ch=🍱 c.l.o.ck=🕰️ l.a.p.t.o.p=💻
    b.l.ue=🔵 wh.i-e.t=⚪ g.l.o-e.b=🌐 n.i-e.n=9️⃣ c.r.ay.o.n=🖍️
    y.e.ll.ow~oa=🟡 p.ur.p.le=🟣 p.e.n.c~s.i.l=✏️`],
];

const isVowel = g => /^[aeiou]/.test(g) || g.startsWith('y~') || g === 'le';

/** "c.a-e.k" -> { text, level, tiles: ['c','a','k','e'], marks: ['dot','split','dot','split-end'] } */
export function parseWord(spec) {
  const sounds = spec.split('.');
  const tiles = [], marks = [];
  let level = 1, pendingE = null;
  sounds.forEach((g, i) => {
    if (!LEVEL_OF[g]) throw new Error(`Unknown sound "${g}" in "${spec}"`);
    level = Math.max(level, LEVEL_OF[g]);
    if (i && !isVowel(g) && !isVowel(sounds[i - 1])) level = Math.max(level, 5);
    const letters = g.split('~')[0];
    if (letters.includes('-')) {
      if (i === sounds.length - 1) throw new Error(`Split digraph needs a following sound in "${spec}"`);
      const [first, last] = letters.split('-');
      tiles.push(first); marks.push('split');
      pendingE = last;
      return;
    }
    tiles.push(letters);
    marks.push(letters.length > 1 ? 'bar' : 'dot');
    if (pendingE) { tiles.push(pendingE); marks.push('split-end'); pendingE = null; }
  });
  return { text: tiles.join(''), level, tiles, marks };
}

export const THEMES = RAW_THEMES.map(([id, name, icon, body]) => ({
  id, name, icon,
  words: body.trim().split(/\s+/).map(entry => {
    const [spec, picture] = entry.split('=');
    return { ...parseWord(spec), picture };
  }),
}));

export const ALL_WORDS = new Set(THEMES.flatMap(t => t.words.map(w => w.text)));
