# Plan: word packs and a teacher page

Status: planned, not started. Written 22 December 2026.

## Goal

Turn the phonics game into one engine that plays any word list. Phonics becomes the first "pack". A teacher, for example of French or Spanish, can load their own tiered lists and send a class a link that opens the right list at the right level.

Keep what works now: static files on GitHub Pages, no build step, offline play, no accounts and no pupil data.

## Decisions so far

- Words move out of the code into CSV files.
- One shared engine, so fixes reach every pack.
- Teachers share by link (and QR code). There is no server.
- Every target word can still be traced in only one place.
- The product keeps its own name and look. "Wend" is LinkedIn's.

## Word list format

One CSV per pack, one row per word. Only `word` is required.

| Column | Meaning | If blank |
|---|---|---|
| `word` | The answer, e.g. `maison` | Row is an error |
| `level` | Tier number, 1 upwards | 1, or worked out from the sounds in the phonics pack |
| `theme` | Groups words into themed puzzles | One general theme |
| `clue` | Text clue, e.g. `house` | Picture only |
| `picture` | Emoji clue | Text only |
| `article` | Shown beside the boxes, never a tile, e.g. `la` | Nothing shown |
| `tiles` | How to split the word, e.g. `m.ai.s.on` | One letter per tile |

```csv
word,level,theme,clue,picture,article,tiles
maison,1,La maison,house,🏠,la,
cuisine,1,La maison,kitchen,,la,
fenêtre,2,La maison,window,,la,
```

The phonics pack uses the existing notation in `tiles`, such as `c.a-e.k` and `s.n.ow~oa`.

Each pack also has a small JSON file for what isn't a word: id, title, language code (`fr-FR`), level names and descriptions, theme icons, default settings, tile style (letters or sounds), and words to block.

```
packs/
  index.json            list of built-in packs
  phonics/pack.json     phonics/words.csv
  french-demo/pack.json french-demo/words.csv
```

## Phase 1: move the phonics words to CSV

No visible change to the game.

1. Export `RAW_THEMES` from `js/words.js` to `packs/phonics/words.csv`, keeping the order.
2. Add `js/packs.js`: load, parse and validate a pack. Keep the parser free of page code so the tests and teacher page can use it too.
3. Keep the sound table and `parseWord` as the phonics tile style. Letter tiles are a second, simpler style.
4. Pass the pack into `generator.js` instead of importing `THEMES`. The `availableThemes` cache is keyed by level and size only, so add the pack.
5. Add the pack files to the list in `sw.js`, and bump the cache version.

**Done when:** a test shows the CSV gives exactly the same words, levels, tiles and themes as today, existing puzzles are unchanged for the same day and settings, and offline play still works.

## Phase 2: support any language

1. **Clues:** show text, picture or both. `dropMissingPictures` must keep a word that has a text clue.
2. **Language:** take the voice from the pack (currently fixed to `en-GB`). Move on-screen text into a strings file. Decide whether instructions follow the pack or the pupil's own language.
3. **Accents:** é and e are different tiles. Normalise input to NFC so identical-looking letters match.
4. **Blocked words:** one list per language, checked by a speaker. The current list is English only.
5. **Bigger boards:** add 6×6, 7×7 and 8×8, and raise the 8-tile word limit. Measure success rate and speed first. If generation is slow on a tablet, move it to a web worker.
6. **Tier mixing:** today at least half the words come from the chosen level, and the rest from lower ones. Make this a pack setting, so a teacher can choose "this tier only".
7. **Saved data:** keep progress separately for each pack, and carry over existing phonics stars and settings.

**Done when:** a real French or Spanish list from a teacher plays well at every tier, and the puzzle tests run over every built-in pack.

## Phase 3: teacher page

A separate `teacher.html`, so pupils never land on it by accident.

1. **Load words:** upload a CSV, paste from a spreadsheet, or start from a built-in pack. Provide a template to download.
2. **Edit:** change words, clues and levels in a table.
3. **Check:** explain problems row by row in plain English: too long, duplicate, contains spaces, no clue. Show which tiers and board sizes have enough words.
4. **Preview:** play sample puzzles for each tier.
5. **Assign:** choose the pack, level, theme, board size and clue type, and whether pupils can change them. Then copy a link or show a QR code.
6. **Keep:** save drafts on the teacher's device and export to CSV. Clearing browser data loses drafts, so prompt them to export.

CSV import must cope with spreadsheet habits: a byte-order mark, semicolons instead of commas (usual in French and Spanish Excel), tabs when pasting, and quoted fields.

**Done when:** a teacher can go from a spreadsheet to a working class link without help.

## Share links

**Built-in pack:** short, holds settings only.
`…/PhonicsSearch/?pack=phonics&level=4&size=3&theme=farm`

**Teacher's own list:** the list is compressed into the part after `#`, which browsers don't send to the web server.
`…/PhonicsSearch/#list=1.<compressed data>`

- Start the data with a format version, so old links keep working.
- Links are fixed once shared. Changing the list means sending a new link.
- "Locked" settings only guide pupils. They are not security.
- Anyone with the link can read the list, so it must not contain pupils' names.

### Why the list is in the link

GitHub Pages only hands out files. It can't receive or store a teacher's list, so the link has to carry it. Built-in packs are already files on the site, so their links only need settings.

| Approach | Link | Trade-off |
|---|---|---|
| **List in the link** (chosen to start) | Long | Free, with nothing to run. Long lists make awkward QR codes, and a changed list needs a new link. |
| **List added to the repository** | Short | Free, and a list can be updated without changing its link. Every teacher has to go through the maintainer, and the list is public. |
| **Small online store** | Short, e.g. `?list=k7f2` | Neat QR codes and lists that can be edited after sharing. Means running a service: spam and abuse, proving who owns a list, possible costs. |

Start with the list in the link, and use the repository for teachers we work with directly. Consider a store if teachers find links clumsy or often need to edit shared lists. It would hold word lists only, with no pupil accounts or data, and the game could stay on GitHub Pages. The word list format is the same in all three, so little work would be wasted.

## Risks to settle early

- **QR codes and long links.** A large list may make a QR code too dense to scan, or a link that some school systems cut short. Measure with real lists of 20, 60 and 150 words. Fallback: share one tier at a time, or add the list to the repository as a built-in pack.
- **Installed app versus links.** The installed app always opens at its normal start page, so it won't know about a link opened in the browser. On iPad and iPhone, the Home Screen app also keeps separate storage from Safari. Add an "Add a word list" box inside the app that accepts a pasted link, and test on real devices.
- **Lists in links are untrusted.** Anyone can make one. `app.js` currently builds some settings HTML from theme and level names. That must become plain text before outside lists are accepted. Also cap list size and reject malformed data.
- **Unsuitable words.** The game can't vet a teacher's list. Label it as a custom list, and show its words on the teacher page before sharing.

## Not included

Accounts, class registers, marks or progress reports. These would need a server and handling children's data, which is a different project.

## Questions to answer before starting

1. Which language comes first, and can a teacher supply a real tiered list?
2. How old are the pupils? This affects board size, instructions and capital letters.
3. Should instructions be in English or the language being learned?
4. Do pupils use shared school devices? If so, saved stars may need turning off.
5. What should the wider product be called? "Phonics Search" won't suit French.

## Order of work

Phase 1, then Phase 2 with one real list, then Phase 3. Try the share link and installed-app behaviour in a small experiment before building the teacher page, since that is the most likely thing to change the design.
