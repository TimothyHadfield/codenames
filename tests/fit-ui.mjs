// Fit check (2026-11-27 fit pass): in a crowded Play game (10 seats, the longest science-pack words,
// 16 of 25 covered, 11+ turns in the log) can the player see everything they need without scrolling,
// at a readable size? Spymaster (clue box + key card) and guesser (Tap a word / End turn), plus an
// early game, at 393x659, 320x568, 659x393, 1280x800, 1440x900.
//   node tests/fit-ui.mjs [webkit|chrome]      SHOTS=<dir> also saves a screenshot per case
// Needs Playwright in ~/.claude/tools (skips without it). Exit 1 if any check fails.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { mkdirSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { homedir } from 'node:os';
import { states } from './fit-state.mjs';

const ROOT = process.env.SITE_ROOT || join(dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = process.env.SHOTS;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const engine = process.argv[2] || 'webkit';
let pw;
try { pw = (await import(pathToFileURL(join(homedir(), '.claude/tools/node_modules/playwright/index.mjs')).href)).default; }
catch { console.log('Playwright not found in ~/.claude/tools: skipped'); process.exit(0); }

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.bin': 'application/octet-stream', '.webmanifest': 'application/manifest+json' };
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  try { const body = await readFile(join(ROOT, p)); res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(+process.env.PORT || 0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/`;

const SIZES = [
  { id: '393x659', w: 393, h: 659, phone: true },
  { id: '320x568', w: 320, h: 568, phone: true },
  { id: '659x393', w: 659, h: 393, phone: true, land: true },
  { id: '1280x800', w: 1280, h: 800 },
  { id: '1440x900', w: 1440, h: 900 },
];
// need: what must be fully on screen (no page scroll, not hidden under the panel's own scroll)
const CASES = [
  { id: 'spy', s: states.spy, need: ['.cluebar', '.slips .counts', '#clue-play', '[data-act="give"]'], key: true },
  { id: 'guess', s: states.guess, need: ['.cluebar', '.slips .counts', '[data-act="pass"]', '[data-act="hint"]'] },
  { id: 'early', s: states.early, need: ['.cluebar', '.slips .counts', '#clue-play', '[data-act="give"]'], key: true },
];

const fails = [], lines = [];
const check = (ok, what) => { if (!ok) fails.push(what); return ok; };
const browser = engine === 'chrome' ? await pw.chromium.launch({ channel: 'chrome' }) : await pw.webkit.launch();
for (const sz of SIZES) for (const c of CASES) {
  const opts = { viewport: { width: sz.w, height: sz.h } };
  if (sz.phone) Object.assign(opts, { hasTouch: true, isMobile: engine !== 'webkit' ? true : undefined, deviceScaleFactor: 2 });
  const ctx = await browser.newContext(opts);
  await ctx.addInitScript(([k, v]) => { try { localStorage.setItem(k, v); } catch {} }, ['codenames:v1', c.s]);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(base, { waitUntil: 'load' });
  await page.waitForSelector('#tab-play .card .w', { timeout: 20000 });
  // covers fly in from the agent stacks on load: the flying copy's word must fit it as the landed one does
  await page.waitForTimeout(150);
  const ghosts = await page.evaluate(() => [...document.querySelectorAll('.cover-tile.ghost')].map(g => {
    const w = g.querySelector('.cw'); if (!w) return null;
    const t = getComputedStyle(w).transform, mm = /matrix\(([^,]+)/.exec(t), s = mm ? +mm[1] : 1;
    return { t: w.textContent, w: w.offsetWidth * s, room: g.offsetWidth, fs: parseFloat(getComputedStyle(w).fontSize) };
  }).filter(Boolean));
  await page.waitForTimeout(2600);
  if (SHOTS) await page.screenshot({ path: join(SHOTS, `${c.id}-${sz.id}.png`) });
  const m = await page.evaluate(need => {
    const tab = document.querySelector('#tab-play');
    const fs = el => parseFloat(getComputedStyle(el).fontSize);
    const sx = el => { const t = getComputedStyle(el).transform; const mm = /matrix\(([^,]+)/.exec(t); return mm ? +mm[1] : 1; };
    const vis = el => { // fully inside the window and inside every scrolling box round it
      if (!el || !el.offsetParent) return false;
      const r = el.getBoundingClientRect();
      if (r.top < -1 || r.left < -1 || r.bottom > innerHeight + 1 || r.right > innerWidth + 1) return false;
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const cs = getComputedStyle(p);
        if (/(auto|scroll|hidden)/.test(cs.overflowY + cs.overflowX)) { const q = p.getBoundingClientRect(); if (r.top < q.top - 1 || r.bottom > q.bottom + 1 || r.left < q.left - 1 || r.right > q.right + 1) return false; }
      }
      return true;
    };
    const out = { overflowX: document.documentElement.scrollWidth > innerWidth, pageScroll: document.documentElement.scrollHeight - innerHeight };
    out.missing = need.filter(s => !vis(tab.querySelector(s)));
    const board = tab.querySelector('.board');
    const b = board.getBoundingClientRect();
    out.boardOn = b.top >= -1 && b.bottom <= innerHeight + 1;
    out.boardShare = (b.width * b.height) / (innerWidth * innerHeight);
    const cards = [...tab.querySelectorAll('.card')];
    out.cardH = Math.min(...cards.map(c => c.getBoundingClientRect().height));
    out.cardW = Math.min(...cards.map(c => c.getBoundingClientRect().width));
    out.words = cards.filter(c => !c.querySelector('.cover-tile:not(.half)')).map(c => c.querySelector('.w')).map(w => ({ t: w.textContent, fs: fs(w), sx: sx(w), clip: w.getBoundingClientRect().width > w.closest('.strip').getBoundingClientRect().width + 0.5 }));
    out.covers = [...tab.querySelectorAll('.cover-tile .cw')].map(w => ({ t: w.textContent, fs: fs(w), sx: sx(w), clip: w.scrollWidth > w.clientWidth + 0.5 || w.getBoundingClientRect().width > w.closest('.cover-tile').getBoundingClientRect().width + 0.5 }));
    out.counts = [...tab.querySelectorAll('.slips .counts')].map(e => { const n = [...e.querySelectorAll('*')].find(x => /^\d+$/.test(x.textContent.trim()) && !x.children.length); return n ? fs(n) : 0; });
    out.clueFs = (() => { const w = tab.querySelector('.cluebar .cw'); return w ? fs(w) : null; })();
    // seat plates: each name is shown whole; the one to act is in view
    const plates = [...tab.querySelectorAll('.across .plate')];
    out.plates = plates.length;
    out.plateCut = plates.map(p => p.querySelector('.pn')).filter(n => n.scrollWidth > n.clientWidth + 1).map(n => n.textContent);
    out.plateFs = plates.length ? Math.min(...plates.map(p => fs(p.querySelector('.pn')))) : null;
    const tp = tab.querySelector('.across .plate.turn');
    out.turnPlateSeen = tp && tp.offsetParent ? vis(tp) : true; // phone on its side hides the plates (the clue slip names who acts)
    out.hiddenPlates = plates.filter(p => !vis(p)).length;
    const kc = tab.querySelector('.keycard'); out.keycard = kc && kc.offsetParent ? Math.round(kc.getBoundingClientRect().width) : null;
    out.btnH = Math.min(...[...tab.querySelectorAll('.panel .btn')].filter(x => x.offsetParent).map(x => x.getBoundingClientRect().height));
    const lg = tab.querySelector('.log'); out.logRowsSeen = lg ? [...lg.children].filter(vis).length : null;
    out.logRows = lg ? lg.children.length : 0;
    out.misses = cards.filter(c => { const r = c.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return hit?.closest('.card') !== c; }).length;
    return out;
  }, c.need);
  const tag = `${sz.id} ${c.id}`;
  const small = sz.w <= 360;
  check(!m.overflowX, `${tag}: page scrolls sideways`);
  check(m.pageScroll <= 1, `${tag}: page scrolls ${m.pageScroll}px`);
  check(m.boardOn, `${tag}: board not fully on screen`);
  check(!errs.length, `${tag}: errors ${errs.join('; ')}`);
  check(!m.missing.length, `${tag}: not on screen without scrolling: ${m.missing.join(', ')}`);
  check(!m.misses, `${tag}: ${m.misses} card taps land elsewhere`);
  for (const w of m.words) {
    check(!w.clip, `${tag}: word ${w.t} runs off its strip`);
    check(w.fs >= (small ? 10 : 12), `${tag}: word ${w.t} only ${w.fs}px`);
    check(w.sx >= 0.7, `${tag}: word ${w.t} squeezed to ${w.sx.toFixed(2)}`);
  }
  for (const w of m.covers) { check(!w.clip, `${tag}: covered word ${w.t} cut off`); check(w.fs >= 10, `${tag}: covered word ${w.t} only ${w.fs}px`); }
  for (const g of ghosts) check(g.w <= g.room + 0.5, `${tag}: flying cover ${g.t} cut off (${g.w.toFixed(0)}px word on a ${g.room}px card, ${g.fs}px)`);
  for (const n of m.counts) check(n >= 12, `${tag}: agent count only ${n}px`);
  check(!m.plateCut.length, `${tag}: seat name cut: ${m.plateCut.slice(0, 3).join(', ')}`);
  check(m.plateFs == null || m.plateFs >= 10, `${tag}: seat names only ${m.plateFs}px`);
  check(m.turnPlateSeen, `${tag}: the seat to act is scrolled out of view`);
  // laptop has the room to show every seat round the table (a phone's row of plates may scroll)
  if (!sz.phone) check(!m.hiddenPlates, `${tag}: ${m.hiddenPlates} of ${m.plates} seat plates scrolled out of view`);
  check(m.btnH >= 34, `${tag}: a panel button only ${m.btnH.toFixed(0)}px tall`);
  check(m.cardH >= (small ? 34 : 36), `${tag}: cards only ${m.cardH.toFixed(0)}px tall`);
  if (c.key && sz.phone && !sz.land) check(m.keycard >= 40, `${tag}: key card only ${m.keycard}px`);
  lines.push(`${tag.padEnd(15)} ghosts ${ghosts.length} board ${(m.boardShare * 100).toFixed(0)}% card ${m.cardW.toFixed(0)}x${m.cardH.toFixed(0)} words ${Math.min(...m.words.map(w => w.fs))}px sx ${Math.min(...m.words.map(w => w.sx)).toFixed(2)} covers ${m.covers.length ? Math.min(...m.covers.map(w => w.fs)) : '-'}px counts ${m.counts.join('/')} plates ${m.plates} (hidden ${m.hiddenPlates}, cut ${m.plateCut.length}, ${m.plateFs}px) key ${m.keycard ?? '-'} btn ${m.btnH.toFixed(0)} log ${m.logRowsSeen}/${m.logRows} scroll ${m.pageScroll} missing [${m.missing.join(' ')}]`);
  await ctx.close();
}
await browser.close();
server.close();
console.log(lines.join('\n'));
if (fails.length) { console.log(`\n${fails.length} FAILED (${engine}):\n` + [...new Set(fails)].slice(0, 80).join('\n')); process.exit(1); }
console.log(`\nall fit checks passed (${engine})`);
