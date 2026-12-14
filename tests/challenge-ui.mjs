// Challenge games + game log, headless: node tests/challenge-ui.mjs <url> [shotDir]
import { check } from '../../_profile/tools/challenge-check.mjs';
const play = (p) => p.evaluate(() => (JSON.parse(localStorage.getItem('codenames:v1')) || {}).play);
const myTurn = (p) => p.waitForFunction(() => document.querySelector('#tab-play .card:not([disabled])') || /"phase":"over"/.test(localStorage.getItem('codenames:v1')), null, { timeout: 20000 });
// taps one of your own agents ("You guess")
const guess = async (p) => {
  await myTurn(p); const P = await play(p), st = P.state; if (st.phase !== 'guess') return;
  const pos = st.key.findIndex((k, i) => k === st.start && !st.revealed[i]);
  await p.click(`#tab-play .card[data-pos="${pos}"]`); await p.waitForTimeout(150);
};
await check({
  game: 'codenames', url: process.argv[2], out: process.argv[3],
  init: () => { try { for (const k of ['coach-offer:codenames-first', 'coach:codenames-first']) localStorage.setItem(k, '1'); if (!localStorage.getItem('codenames:v1')) localStorage.setItem('codenames:v1', JSON.stringify({ settings: { botSpeed: 'fast' } })); } catch (e) {} },
  ready: async (p) => { await p.waitForFunction(() => document.querySelector('[data-act="start"]:not([disabled]), #tab-play .board'), null, { timeout: 20000 }); await p.addStyleTag({ content: '.coach-layer,.coach-offer{display:none!important}' }); },
  start: async (p) => { await p.waitForSelector('[data-act="start"]:not([disabled])'); await p.click('[data-act="start"]'); await p.waitForTimeout(300); },
  off: async (p) => {
    await myTurn(p); const a = await p.evaluate(() => !document.querySelector('#tab-play [data-act=undo], #tab-play [data-act=hint]'));
    await p.click('.tabs button[data-tab="links"]'); const b = /Off during a challenge/.test(await p.textContent('#tab-links')); await p.click('.tabs button[data-tab="play"]'); return a && b;
  },
  move: guess, resume: async () => {},
  leave: (p) => p.click('#tab-play [data-act="quit"]'),
  home: async (p) => { await p.waitForTimeout(300); },
  lost: () => { const s = JSON.parse(localStorage['codenames:v1']); s.play = null; localStorage['codenames:v1'] = JSON.stringify(s); },
  finish: async (p) => { for (let i = 0; i < 60; i++) { if ((await play(p)).state.phase === 'over') return; await guess(p); } },
  finishMs: 8000, need: ['n', 'k', 'v', 'o', 'sc'], x: ['right', 'per', 'run', 'wrong', 'boom'],
  verify: async (g, p) => { const st = (await play(p)).state; return g.r === 'w' && g.m === 'guess' && g.x.right === 1 && g.x.wrong === 0 && g.x.boom === 0 && g.k === st.history.filter((h) => !h.dummy).length ? true : JSON.stringify(st.history); },
});