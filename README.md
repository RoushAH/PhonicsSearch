# Phonics Search

A word-path puzzle for children learning phonics in UK primary schools. Slide through neighbouring tiles to spell each picture. Every tile belongs to exactly one word.

- Each tile is one sound, so `ship` is **sh · i · p**. Split digraphs keep their letters apart, as in **c · a · k · e**.
- Marks under the boxes are the "sound buttons" used in schools: a dot for one letter, a bar for letters that work together, a bridge for a split digraph.
- A correct word can never block another one, so a child can't get stuck.
- It works offline. There are no adverts, accounts or tracking, and progress stays on the device.

## Run it on this PC

    python serve.py

Then open http://localhost:8000

## Put it on a tablet (GitHub Pages)

Installing needs an https address, which GitHub Pages provides free. The site will be public.

1. Create a repository on GitHub and push this folder to its `main` branch.
2. In the repository, open **Settings > Pages**. Choose **Deploy from a branch**, then `main` and `/ (root)`.
3. After a minute or so, open the address it shows on the tablet.
   - **iPad/iPhone:** in Safari, tap Share, then Add to Home Screen.
   - **Android:** in Chrome, use the Install button in the game's settings, or Chrome's menu.
   - **Fire tablet:** try the browser menu. If it has no install option, bookmark the page.
4. Open it once while online. After that it works offline.

## Change the words

Words live in `js/words.js`, grouped by theme, with instructions at the top. Split each word into sounds and the game works out its level. Then run `npm test`, which needs Node, to generate and check thousands of puzzles.

If you add or rename a file, update the list in `sw.js` too, so it is available offline.

## Licence note

The font is Andika by SIL, designed for new readers, under the Open Font License (`fonts/OFL.txt`).
