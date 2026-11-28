// Crowded Codenames states for the fit check (tests/fit-ui.mjs): two teams of 10 seats, a science-pack
// board with the longest words in the deck (THERMOMETER, MICROSCOPE...), 16 of 25 cards covered, 11+ turns of clues.
//   import { states } from './fit-state.mjs'  ->  { spy, guess, early }: localStorage values for 'codenames:v1'
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { game, setBoardWords, setPacks, packIdx } from '../js/game.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const META = JSON.parse(readFileSync(join(ROOT, 'data', 'words.json'), 'utf8'));
const PACKS = JSON.parse(readFileSync(join(ROOT, 'data', 'packs.json'), 'utf8'));
setBoardWords(META.board); setPacks(PACKS);
packIdx('science'); // builds PACKS.full (base words then the packs' extra words)
const FULL = PACKS.full;

// the 8 longest science words and the 17 longest base words
const sci = PACKS.packs.find(p => p.id === 'science').words.slice().sort((a, b) => b.length - a.length).slice(0, 8);
const base = META.board.slice().sort((a, b) => b.length - a.length).filter(w => !sci.includes(w)).slice(0, 17);
const WORDS = [...sci, ...base];

function fresh(seats) {
  const s = game.setup(seats.length, { variant: 'classic', pack: 'science', code: 'FITLONG' }, Math.random, seats.map(k => ({ kind: k })));
  // put the long words on the board, longest spread over the grid
  const order = [0, 8, 1, 9, 2, 10, 3, 11, 4, 12, 5, 13, 6, 14, 7, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24];
  const words = order.map(i => WORDS[i]);
  s.words = words.map(w => FULL.indexOf(w));
  s.w = words;
  return s;
}

const CLUES = ['galaxy', 'pirate', 'winter', 'ocean', 'engine', 'garden', 'castle', 'music', 'jungle', 'harbor', 'desert', 'circus'];
const seatOf = (st, kind) => (kind === 'clue' ? (st.turn === 'R' ? 0 : 1) : (st.turn === 'R' ? 2 : 3));

// plays turns until `covered` cards are face down, never the assassin, never a team's last agent
function crowd(st, covered) {
  let c = 0;
  const left = t => st.key.filter((k, p) => k === t && !st.revealed[p]).length;
  while (st.revealed.filter(Boolean).length < covered) {
    const t = st.turn;
    st = game.apply(st, seatOf(st, 'clue'), { type: 'clue', word: CLUES[c++ % CLUES.length], n: 2 });
    const own = st.key.map((k, p) => (k === t && !st.revealed[p] ? p : -1)).filter(p => p >= 0);
    for (const p of own.slice(0, Math.min(1, left(t) - 2))) { if (st.phase !== 'guess') break; st = game.apply(st, seatOf(st, 'guess'), { type: 'guess', pos: p }); }
    if (st.phase === 'guess') {
      const byst = st.key.findIndex((k, p) => k === 'N' && !st.revealed[p]);
      if (byst >= 0 && c % 2 === 0 && st.revealed.filter(Boolean).length < covered) st = game.apply(st, seatOf(st, 'guess'), { type: 'guess', pos: byst });
      else st = game.apply(st, seatOf(st, 'guess'), { type: 'pass' });
    }
  }
  return st;
}

const settings = { style: 'normal', odds: true, heat: true, duetTimer: 9, name: '', pack: 'science' };
const table = { variant: 'classic', code: 'LFX', revealed: Array(25).fill(false), order: [], spy: false, team: null, side: 'A', marks: Array(25).fill(0) };
const setup = { pick: 'teams', seats: ['human', 'computer', 'computer', 'computer'], duetPartner: 'computer', onlineVariant: 'classic', onlineSeats: 4 };
const wrap = (seats, st) => JSON.stringify({ tab: 'play', settings, table, setup,
  play: { kind: 'local', variant: 'classic', seats, state: st, lastSeat: null, shown: null, ratings: {}, hints: 0, undo: [], id: 'fit', moved: true } });

// Blue to act: Blue clues, finds one own agent, then passes (a pass needs one guess first)
function handToRed(st) {
  st = game.apply(st, 1, { type: 'clue', word: 'harbor', n: 1 });
  const own = st.key.findIndex((k, p) => k === 'B' && !st.revealed[p]);
  st = game.apply(st, 3, { type: 'guess', pos: own });
  if (st.phase === 'guess' && st.turn === 'B') st = game.apply(st, 3, { type: 'pass' });
  return st;
}
// you are the Red spymaster, about to give a clue (key card + clue input + odds)
function spyState() {
  const seats = ['human', ...Array(9).fill('computer')]; // 10 seats: the most a room holds
  let st = crowd(fresh(seats), 15);
  if (st.turn !== 'R' && st.phase === 'clue') st = handToRed(st);
  if (st.turn !== 'R' || st.phase !== 'clue') throw new Error('spy state: not Red to clue');
  return wrap(seats, st);
}
// you are the Red guesser, Red's clue is up (Tap a word / End turn / Hint)
function guessState() {
  // Red's other guessers are 'away' (neither the computer nor a person at this phone), so nobody moves on its own
  const seats = ['computer', 'computer', 'human', 'computer', 'away', 'computer', 'away', 'computer', 'away', 'computer'];
  let st = crowd(fresh(seats), 15);
  if (st.turn !== 'R') st = handToRed(st);
  st = game.apply(st, 0, { type: 'clue', word: 'circuit', n: 2 });
  const own = st.key.findIndex((k, p) => k === 'R' && !st.revealed[p]);
  st = game.apply(st, 2, { type: 'guess', pos: own });
  return wrap(seats, st);
}
function earlyState() {
  const seats = ['human', 'computer', 'computer', 'computer'];
  let st = fresh(seats);
  if (st.turn !== 'R') st = handToRed(st);
  return wrap(seats, st);
}
export const states = { spy: spyState(), guess: guessState(), early: earlyState() };

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  for (const [k, v] of Object.entries(states)) { const p = JSON.parse(v).play.state; console.log(k, p.phase, p.turn, 'covered', p.revealed.filter(Boolean).length, 'turns', p.history.length, p.w.join(' ')); }
}
