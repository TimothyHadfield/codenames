# Codenames — progress

## START HERE
2027-01-01 (build 2027-01-01.1, pwa 30): **shared kits swapped: `online.js` e980ca45, profile 2.5.2, fx 1.0.4** (nobody waits after the host's page reloads right after a friend's move; leaving takes at most about 3 s). `js/app.js`: Back, or another kind of game, while the host hasn't answered stops the join (`dropJoin()`), and a join that was left says nothing (`r.left`). Every import now carries a `?v=`: the same file has the same tag everywhere (else it loads twice); `manager-data/briefs/kit-bump.mjs` raises them.
2026-12-14 (build 2026-12-14.1, pwa 21): **game log + challenge games** (profile kit 2.0, copied unchanged). `logSync()` in `js/app.js` runs on every `renderAll()`; names and per-game numbers are `LOG`/`details` in `js/kit.js`. A challenge game has no Undo, Hint, Idea, odds, heat or Links tab until it ends; the mark sits in the top bar. Pass-the-phone is logged but never a challenge. Short phones get slimmer New-game choices. Online games are now logged (not rated); not checked on live Firebase. Test: `node tests/challenge-ui.mjs <url> <outDir>`.

Read this file, then `CLAUDE.md`, then the last entry of `chat.md`. Last updated: 2026-11-27 (fit pass, build 2026-11-27.1).

Live: https://timothyhadfield.github.io/codenames/ · Repo: https://github.com/TimothyHadfield/codenames

## Goal right now
Phase 2 of the board-game wave is built: exact-rules play (classic, two-player, Duet) with computer or online seats, clue odds, Links map, measured computer. Next: Tim plays it on his phone.

## Status
| Part | State |
|---|---|
| Table companion (seeded board, spymaster key, clue checker, Idea, Duet marks, daily code) | Done |
| Play: You guess / You give clues (two-player rules) | Done, played to the end in WebKit |
| Play: Two teams (any seat You or Computer, pass-the-phone cover) | Done, played to the end |
| Play: Duet vs computer or pass-the-phone, 9/10/11 turns, sudden death | Done |
| Online rooms (shared `_online/online.js`, Firebase th-board-games) | Done; two headless browsers verified 2026-10-19 |
| Clue odds + nearest words + heat bars | Done |
| Links tab (connection map, word lookup) | Done |
| Measured computer strength (Settings → How strong?) | Done, 300 games per row |
| `docs/rules-check.md`, `docs/ideas.md` | Done |
| Sound & effects (2026-10-20) | Done: shared `js/fx.js` (copied unchanged from `_fx/`) + `js/sfx.js` (event → sound from public-view diffs, so computer and online moves sound too), Settings → Sound & effects, win/lose/big celebrations |
| Visual design pass (2026-10-20) | Done: deeper key tints + thicker edge, cards with thickness and a press-down, heat bar on the top edge, team-tinted clue bar (pulses while the computer thinks), team-tinted pass screen (opaque), laptop board fills the height, 2-column setup on laptop, bigger Links tap areas |
| Weird-scenario pass (2026-10-20) | Done: 48 scenarios, 14 failed before, all fixed (table below) |
| Visibility pass (2026-10-21) | Done: words one letter height (long ones squeezed, not shrunk), covered words readable, laptop + phone-on-its-side boards fill their free space, Links map fills too. Before → after: 9-letter words 9 → 12px at 393; landscape board 24% → 41% of screen; laptop empty band 88-180 → 18px. Check: `node tools/layout-check.mjs [webkit|chrome]` |
| Improvement pass (2026-10-27) | Done, live d7385ed: guided first game (board TUT7, clue INSTRUMENT 2) + Rules sheet (`_coach`), My stats + 11 achievements + Daily puzzle with share line (`_profile`; Hint/Undo/second Daily go = unrated "With Hint or Undo"), home-screen install + offline (`_pwa`, `tests/pwa-check.json` 18/18), Undo vs computer (not in Daily), end-of-game replay, sand timers (Settings → Turn timer while you're to act; Table tab Start/Stop), opens on Play, laptop cards start under the bar, phone Table bottom filled by the timer, 4 agent + 2 bystander cover figures, assassin scene + win wave (off with Animations off / Reduce Motion). Codenames' kit glue is `js/kit.js` |
| Table look (2026-10-20) | Done: dark-wood table (shared `_table` copied unchanged into `css/table.css` + `js/table.js`), 5×5 beige codename cards at the real ratio (68:44) with the upside-down word on top and the white word strip, agent cover cards dropped with slight jitter, red/blue (Duet: green) agent stacks with counts, the clue on a notepad slip, seat plates for others across the board, your plate + key card in a stand at your edge, a 7° board tilt, a deal-in on start, and the cover card flying from its stack. `fx.js` re-copied as 1.0.3 |
| Wave 3 (2026-10-28, build 2026-10-28.1) | Done: **6 word packs** (Food, Animals, Places, Science, Sports, Pop & fun; 70–75 words each, our own lists in `tools/packs.txt`, built by `tools/build_packs.py` from GloVe 6B into `data/packs.json` + `data/packs/<id>.bin`, loaded only when used; work online; Table tab, Daily and guided game stay base). **House rule** "Unlimited guesses" (off by default). **Computer speed** Slow/Normal/Fast. **Bigger words** switch. **Rules → Videos** tab (5 YouTube links, ids checked by oEmbed 10-28: 9BSi6Gi3Bzo CGE, J8RWBooJivg Watch It Played, BCf_APiCr-Q Top TableTop Duet, 3-jmnTW9O0E Rapid Rules clues, 5yZqoSOpb1s Legendary Tactics). Test: `tests/packs.test.mjs` |
| Fit pass 2026-11-27 (build 2026-11-27.1) | Done: crowded Play game (10 seats, longest science words, 16 covered, 12 turns) checked as spymaster / guesser / early at 393, 320, 659x393, 1280, 1440. Fixed: the cover flying in from the stack drew its word at 24 px and cut it ("ATELLI", "RYSTA"; now the landed size); 320 px: 10-letter words squeezed to 66% (now 74%+, cards 56 → 59 px) and Give clue kept above the tab bar; small buttons (Quit, Undo) 32 → 36 px; laptop: a full room's seat plates wrap to a second row (4 of 9 were scrolled off). Test: `node tests/fit-ui.mjs` (state builder `tests/fit-state.mjs`; failed 117 checks on the old code) |
| Quit = loss (2026-10-27, build 14) | Done: quitting a game vs the computer after your first move (a Daily puzzle from the start) records a loss in My stats (`extra.quit`, toast "Game left: counted as a loss"; the Quit sheet says "It counts as a loss in My stats."). Guided game, pass-the-phone two-team games and a quit before moving never count. Starting another game over an unfinished one counts the same. Test: `node tests/quit.browser.mjs` (WebKit; failed 3/7 on the old code) |

## Authorized next steps
- 2026-10-19 (manager brief): finish phase 2, push, Pages live, QA pass.
- 2026-10-27 (manager follow-up brief): quitting mid-game counts as a loss — done, build 14.
- 2026-10-27 (manager brief): per-game improvement pass — done. Nothing else authorized. Don't touch `js/online.js` / online flows here (the online layer is rewritten separately).

## Standing instructions (Tim's words)
- Phase-2 brief: "build regular play online with a computer or other online players for all the games and their common varients that match exactly the play of the in-person game. 2. Brainstorm what additions you can do to the game with data, exploration, theory, etc. (ex: using connections to measure how similar words are to each other in codenames). 3. Implement your good ideas. 4. Really work on the webdesign of the games, aswell as art, fitting it with an iphone and computer, or anything else. 5. make sure that everything works properlly without errors or whatnot. ... Make sure to get everything right like rules and artwork and specific numbers of cards, routes, details, etc."
- First brief: "Pass-the-phone play; computer clue-giver that grades how risky your clue is"; key only on the spymaster's phone; seeded by a code, no backend; measured computer accuracy.
- $0, static GitHub Pages, no copyrighted art or rulebook text, Hub look.
- Sound brief (2026-10-20): "add opptional sounds you can add to the games that reflect what's happening in the game accurately as well as win celebrations, and other fun annimations to go along with everything. Just make sure everything is customizable in the settings so the user can play as preffered."

- Table-look brief (2026-10-20): "could you also make sure that each of the games also have a look to them so that the game (either board or card layout) looks almost identical to how the board or card layout looks like in real life, so it's easy to understand if you've already played it before, and also so it feels more like you're actually playing in real life rather than you're playing it online. Even things like how youre cards or other things are laid out infront of you, make it look like they are actual cards laid out similar to how it looks like in real life. Make the decks look like actual decks. Make the board have the same design as it does in real life with the same layouts. It should look kind of like you're looking through a camera that is connected to a user's glasses that is playing in real life (not actually, but the layout and style of everything should be similar)."

- Visibility brief (2026-10-21): "for a lot of the games the cards or board layout is too small to easily see what's going on. Some games just need small design imporvements like filling the screen with the board view and fitting the cards and other things in the empty space ... Fix this so the view of what's happening and where everything is is very clear. Consider parts of the board that are dense in what's happening and if the user can reasonably see it."

- Edge-pass brief (2026-10-20): "I've noticed the games often have good user interfaces but could be improved especially when a scenario happens that the game might've not really thought about or whatnot. Could you focus on making each game perfect especially in scenarios that the game doesn't expect or are a little weird."

## Weird-scenario pass (2026-10-20)
48 scenarios (full list + before/after evidence: scratchpad `edge/codenames/scenarios.md`; harness `edge.mjs`, `online.mjs`). Fixed:
| Scenario | Was | Now |
|---|---|---|
| Clue slip while a clue is being written | bare "Spymaster" / "Player A" | "Your turn: give a clue", "Red spymaster: give a clue", "Bob is giving a clue", "Sudden death: your pick" |
| Clue = a covered board word | refused | allowed (rulebook), Play + Table checker |
| Same game in two tabs | drifted apart, stale tab could overwrite | `storage` event takes the newer save |
| Tab in the background | computer kept moving unseen | waits, moves when you come back |
| 10 seats / long or emoji names | plates 240 px wide, acting seat off-screen | plates capped (ellipsis), acting plate scrolled into view |
| Online "Pick for me" | did nothing | works from the spymaster's own view |
| Links tab during an online game | showed the Table board | shows the game's board |
| Duet miss in sudden death / two-player loss | "Out of time." / "You lose" | says why |
| Online double taps (word, Create, Join) | could send twice | ignored while the first is in flight |
Passed unchanged: double taps, reload mid-turn/cover, Back, private mode, 320/393/landscape/zoom 200%/1280/1920, long logs, odd clue text (emoji, 21 letters, two words, curly quotes), all-computer seats, first-guess assassin, Table undo.

## Event → sound map (js/sfx.js)
| Event | Sound | Animation |
|---|---|---|
| Clue given | stamp | clue word pops |
| Own agent revealed | cardFlip, then ding | card pops, team count pops |
| Bystander | cardFlip, then thud (custom) | (cover flip only) |
| Other team's agent | cardFlip, then buzz (custom) | card shakes |
| Assassin | cardFlip, then explosion | board shakes, card flashes red, assassin figure rises over a dark veil (app.js `moment`) |
| Two-player cover / penalty | cardFlip, then place | |
| Turn passes (not to you) | whoosh (soft) | |
| Becomes YOUR turn | turn chime | clue bar pulses |
| Duet timer token | chip | "−1" floats off Turns left |
| Duet sudden death | alarm | turns counter pulses |
| 3 right on one clue | celebrate big | sparkles at the card |
| Game over | celebrate win (team colours) / lose | confetti / dim; a win also sends a wave over your covered agents |
| Illegal move | error | |
| Table tab | cardFlip + thud / place / ding (Duet agent) / explosion; Undo = cardSlide | |
Others' and computer moves play at 0.85 volume. Card taps don't make the button "tap" click. Animations off also stops the cover flip; Fast halves it.

## Measured strength (tools/simulate.mjs, 300 games per row, official two-player rules)
"Other mind" = GloVe 50d table standing in for a person who links words differently (rebuilt 10-27 from a Wavelength builder's `g50.npy`; the 300d rebuild from the same source matched `assoc.bin` exactly).
| Style | Computer clues → other guesser: right / words per clue / win / assassin (10-19 → 10-27) | Other's clues → computer guesser: right / assassin |
|---|---|---|
| Safe | 96% / 1.25 / 75% / 0% (unchanged settings; 79% on 10-19 was a different board sample) | 87% / 3% |
| Normal | 96→95% / 1.36→1.37 / 86→86% / **2→0%** | 85% / 4% |
| Bold | 91→90% / 1.72→1.67 / 87→89% / **5→1%** | 81% / 4% |
Change 10-27: Normal/Bold keep a wider berth round the assassin (`assPad`) and count bystanders a bit less (`neuCut`). Tried and dropped (no better or worse): an expected-value clue picker, a z-score picker, guessers that stop early / discount words close to everything / take the bonus guess; the wider berth on Safe (wins 79→75%).
**Word packs (10-28, Normal, 150 games per pack, `node tools/simulate.mjs <assoc50.bin> 150 --pack <id>`):** an all-pack board collapsed (food: computer-clue wins 86% → 24%, guesser assassin 4% → 11%), because themed words are all close to each other. So a pack board mixes `PACK_MIX` = 8 pack words with 17 base words (animals: `mix=5`, the tightest pack). Food 13 → 63%, 8 → 77%, 5 → 87%. Shipped: computer clues → other guesser win / assassin, then other's clues → computer guesser win / assassin: food 77/1, 82/8 · science 82/1, 91/5 · animals (mix 5) 77/3, 85/5 · places 85/1, 91/5 · sports 83/1, 86/8 · pop 90/1, 93/3 (base 86/0, 91/4). The Settings "How strong?" table is base words only.
Computer team vs computer team (`tools/head2head.mjs`, 400 games per pair, colours swapped): Normal beats Safe 68.3% (+133 Elo), Bold beats Normal 80.3% (+244). My stats levels: Safe 1200, Normal 1333, Bold 1577.

## Traps
- **2026-12-30: profile kit 2.4.2 + shared `online.js` a77165e1** (build 26; a winner who leaves a finished online game keeps their name): the phone's Back closes My stats and Rules instead of leaving the site (`Profile.backStep` in `openRules`). Games between friends aren't wired here, so that part of the kit stays off.
- **2026-12-30: game-pwa kit 1.5.0** (build 23): the "New version" check no longer fires on a deploy that didn't happen. A newer server date is only a hint now; the live files must really differ (`js/pwa.js`, `sw.js`, `tools/pwa-check.mjs` copied unchanged).
- **Kit sweep 2026-10-28:** game-coach 1.2.0 + game-pwa 1.4.0 copied (pwa data-version 19, BUILD 2026-10-28.3). The first-visit offer uses `place:'auto', avoid:['[data-act="start"]']` (it used to sit at the kit's default bottom spot; now it measures and lands at the top); the local `.coach-rules-body a` colour was removed (the kit does it; measured #2a4f9e).
- **Kits re-copied 2026-10-27 (kitfix):** game-coach 1.1.0 (rules tabs wrap instead of scrolling sideways; a note beside a tall target keeps title + 2 lines + buttons) and game-pwa 1.3.0 (`data-extra` on the pwa.js tag caches files loaded later by script). Copies stay byte-identical to `../_coach` / `../_pwa`.
- **online.js cache stamp (2026-10-27):** every import of `js/online.js` uses `?v=9e5f984d`, the `_online` content stamp. After a re-copy: put the new stamp from `node ../_online/tools/stamp.mjs` there, bump the importing file's `?v=` (and pwa.js `data-version`), then `node ../_online/tools/stamp.mjs --check .` must say OK.
- Changing `tools/board-words.txt` changes every seeded board (bump VERSION in both `build_assoc.py` and `engine.js`, update the pinned FROG snapshot test).
- `node --test tests/` fails on Windows; use `node --test`.
- Port 8231 is used by other agents' servers; this project used 8673 for local checks.
- `js/engine.js` is imported without `?v=`; Pages caches 10 min, so a hard refresh may be needed right after a deploy. `game.js` is now imported as `./game.js?v=N` from app.js: bump it whenever game.js gains an export, or a cached old game.js breaks the whole page.
- Never edit files with PowerShell `Get-Content`/`Set-Content`: 5.1 reads UTF-8 as ANSI and turned ∞ / curly quotes into mojibake (caught 10-20). Use the Edit tool.
- Local test servers: port 18473 was already taken by another game's server (Windows let both bind); check the page title before trusting a run.
- The computer's clue list is WordNet-filtered nouns (4,247 words) so it avoids "careful"-style clues; people may type any of the 9,119 words.
- Never show or send a game's board seed (`s.code`) to players: a guesser could rebuild the key from it. Games make an 8-character secret seed; only the Table tab uses short shareable codes (that's its job).
- The pass-the-phone cover must stay fully opaque (it hides the key). A semi-transparent tint leaked the key in the 10-20 design pass before it was caught.
- Load `css/table.css` BEFORE `css/style.css`: table.css sets `--ink` on `:root`, and the app's own value must win. Don't edit `css/table.css`, `js/table.js` or `js/fx.js` (shared copies).
- The flying cover's ghost uses `position:fixed` on `<body>`; `inset:auto` must come before `left/top` in its cssText, or it falls to the page bottom. `.board` has a perspective tilt, so never put fixed elements inside it.
- Board grid needs `minmax(0,1fr)` + `.card{min-width:0}` + `.stage{min-width:0}`, or long words widen the page at 393 px.
- Card print is sized in `cqw` (each `.card` is a container) and `fitText()` in app.js squeezes long words with scaleX + negative margins; call it after any render that rebuilds cards or the Links map (it also runs on resize). On laptop / phone-on-its-side the board sits in `.boardbox` (container-type: size) and its width formula assumes the board's gaps (laptop 10/12 px, landscape 5 px): change both together.
- Phone on its side (≤999 px wide, ≤520 px tall) hides the brand header; the online room code still shows at the bottom of the panel.
- The 403 from Firestore seen once in a headless run came from a request that retried; the room still worked on the next run. Watch for it.
- Kit copies (don't edit, re-copy from the kit folder): `js/coach.js`, `css/coach.css`, `js/profile.js`, `css/profile.css`, `js/pwa.js`, `sw.js`, `tools/pwa-check.mjs`, `tools/make-icons.mjs`. Bump `data-version` on the pwa.js tag every deploy (it names the offline cache), plus `BUILD` in app.js and the changed files' `?v=`. `kit.js` is imported as `./kit.js?v=N`: bump it with kit.js.
- `tests/kit.test.mjs` pins the tutorial board: if clue settings change and TUT7 stops opening with INSTRUMENT 2, pick a new board (scratchpad `findtut.mjs` idea: both word models must put the targets first) and update `KIT.TUTORIAL` + the tour text.
- Laptop `.boardbox` must stay `flex: 1` (cards at the top, spare wood at your edge). Making the wood hug the board was tried 10-27: it fails layout-check's "table fills the column" and collapses the Links map.
- **Word packs:** changing a pack's words or order in `tools/packs.txt` changes that pack's seeded boards: bump `VERSION` in `tools/build_packs.py` and rerun it (needs `glove.6B.zip`, free from huggingface stanfordnlp/glove; it also checks the zip rebuilds `assoc.bin` exactly). Board indexes = base words then `packs.json` "extra", never depending on which packs are loaded; `clueMean` stays base-only. A new pack word must not clash with another in the same pack under the clue rule (test checks). Simulating a pack needs `packs50.bin` next to the 50d table (`--eval-out`).
- `PWA.safeToReload` is false mid-game on the Play tab (pwa-check requires it); the "New version" pill shows instead.

## Decisions
- Word links: GloVe 6B 300d cosine, int8, 414 board × 9,119 clue words (3.8 MB), loaded once.
- Risk odds: softmax choice over closeness, T = 0.05; exact recursion over found words.
- Two-player rules for solo modes (pretend opponent covers one agent per turn); score = their agents left.
- Infinity/0 clues stored as a 99 guess cap (JSON-safe).
- Safe style loosened 2026-10-19 (was 45% wins, now 79%).
- Duet sudden death: a player may point only while the partner's side has agents; alternate when both can (2026-10-20, after QA found an unwinnable case).
- 10-27 (Tim's calls, plainest version built): sand timers are advisory (nothing happens at 0:00); Daily = "You guess" at Normal; app opens on Play; level names Safe/Normal/Bold; achievement names; no per-friend record; word themes/languages not built.
- 10-28 (plainest version, Tim may change): pack names/lists are ours; a pack board is about a third pack words (measured, above); "Unlimited guesses" is the only house rule (sourced as a common table rule; the computer still stops at its number). Not built: "soft assassin" and "bonus 9th card" (no source found), packs on the Table tab (phones sharing a code could mismatch).
- 11-27 fit pass: on a phone a full room's seat plates still scroll in one row (the one to act is kept in view); wrapping 9 plates would take 2-3 rows of board height. Phone on its side keeps hiding the plates (the clue slip names who acts).
- Clue "same stem" rule = shared start of 3+ letters and both endings are plain word endings (s, ed, ing, y/ies...), so stay/STAR is allowed and making/MAKE is not.

## NOT verified
- Real iPhone (only WebKit at 393 px).
- Visibility pass: real iPhone landscape with Safari's toolbars; 320 px cards stay 56×36 (tap height under 40 px, the board already spans the width); the spymaster key card is still hidden in landscape (tints show the key); at 1920+ the tilt leaves ~70 px of wood above the board.
- Risk-odds temperature T = 0.05 is not calibrated against real people.
- Duet invalid-clue token penalty not implemented; the classic invalid-clue call is local Two teams only (not online).
- Online with 3+ real people and host takeover (shared module's own tests cover takeover).
- Sounds never heard: headless WebKit on Windows has no Web Audio; only the FX.play calls were checked. Confetti motion looks slow in headless (rAF throttled); real phone not checked.
- Table look on a real iPhone (notch, Safari toolbar) and in a live online room with real names on the seat plates; checked only in headless WebKit at 320/393/659-landscape/1280/1440.
- Online sounds: driven by the same snapshot diff as local, but not run in a live two-browser room.
- Edge pass: online double-tap guard and Create/Join guard checked by code only (a single browser couldn't make the double send happen); two real phones in one room not run. Two tabs both visible side by side may both move the computer (same move, so harmless) — not run.

- Improvement pass: install-to-home-screen and offline only in the pwa-check harness (WebKit), not on a real iPhone; share sheet (navigator.share) not run (headless falls back to clipboard); the assassin scene and win wave seen only in headless screenshots; quitting a rated game mid-way records nothing (a losing game can be dropped).
- Fit pass 2026-11-27: headless WebKit only; the 10-seat state is local with stand-in seat kinds (no real online room with 10 names); 320 x 568 leaves Give clue ~5 px above the tab bar.
- Wave 3: packs online checked by code and unit tests only (no two-browser room run); YouTube links open only checked as hrefs; Computer speed timing not timed on a phone; pack strength is the 50d stand-in, 150 games per pack (about ±4%).

## Rejected / parked
- ~~Board difficulty score~~ no decision depends on it.
- ~~Leaderboards~~ free-tier writes better spent on games.
- ~~Custom (typed-in) word packs~~ no closeness data for unknown words. Built-in themed packs were built 10-28 instead.
- ~~All-theme pack boards~~ computer wins fell 86% → 24% (10-28); mixed boards shipped.
- ~~Calibrating odds to human guesses~~ parked: needs real play data.
