// Page logic: writes the stops from content.js, links scroll to the 3D world, opens project sheets, runs tic-tac-toe.
import { projects, GROUPS } from './content.js';
import { sizes } from './sizes.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const img = (n, alt, x = '') => { const [w, h] = sizes[n]; return `<img src="media/${n}.webp" alt="${alt}" width="${w}" height="${h}" loading="lazy" ${x}>`; };

// ---- Stops -------------------------------------------------------------
$('#projects').innerHTML = projects.map(p => `
<section class="stop${p.group === 'Robotics' ? ' main' : ''}" id="${p.id}"><div class="words">
  <h2>${p.title}</h2><p class="org">${p.org}</p>
  <p>${p.lead}</p>
  ${p.game ? `<div class="game"><div id="board" role="group" aria-label="Tic-tac-toe board">${Array.from({ length: 9 }, (_, i) => `<button type="button" data-c="${i}" aria-label="Square ${i + 1}, empty"></button>`).join('')}</div><div><p id="say" aria-live="polite">You play orange crosses. Your move.</p><button type="button" id="again" class="plain">New game</button></div></div>` : ''}
  ${p.drive ? '<p class="mouse">Move your mouse to drive the leader.</p>' : ''}
  <dl>${p.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
  <div class="flat">${img(p.cover, '')}</div>
  <button type="button" class="open" data-open="${p.id}">See the project</button>
</div></section>`).join('');

$('#list').innerHTML = GROUPS.map(g => `<div><h3>${g}</h3><ul>${projects.filter(p => p.group === g).map(p => `<li><a href="#${p.id}"><b>${p.title}</b><span>${p.org}</span></a></li>`).join('')}</ul></div>`).join('');

// ---- Project sheet -----------------------------------------------------
const sheet = $('#sheet'), index = $('#index');
let from = null;
const media = m => m ? `<div class="media n${Math.min(m.length, 4)}">${m.map(([n, c, v]) => `<figure>${v ? `<video src="media/${n}.mp4" poster="media/${n}.webp" controls playsinline preload="none" width="${sizes[n][0]}" height="${sizes[n][1]}" aria-label="${c}"></video>` : img(n, c)}<figcaption>${c}</figcaption></figure>`).join('')}</div>` : '';
function open(id) {
  const i = projects.findIndex(p => p.id === id), p = projects[i], next = projects[(i + 1) % projects.length]; if (!p) return;
  const bg = world?.stops.find(s => s.id === id);
  sheet.style.setProperty('--sheet', bg?.bg || '#ffc83a'); sheet.style.setProperty('--sheet-ink', bg?.ink || '#10292d');
  $('#sheet-body').innerHTML = `<header><h2 id="sheet-title" tabindex="-1">${p.title}</h2><p>${p.org}. ${p.when}.</p></header><div class="blocks">${p.details.map(d => `<article><h3>${d.h}</h3><div>${(d.p || []).map(x => `<p>${x}</p>`).join('')}${d.list ? `<ul>${d.list.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</div>${media(d.media)}</article>`).join('')}</div>
  <footer>${p.links ? `<div class="links">${p.links.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join('')}</div>` : ''}<button type="button" class="open" data-open="${next.id}">Next: ${next.title}</button></footer>`;
  if (!sheet.open) { sheet.showModal(); document.documentElement.classList.add('held'); } sheet.scrollTop = 0; $('#sheet-title').focus({ preventScroll: true }); from = id;
}
sheet.addEventListener('close', () => { document.documentElement.classList.remove('held'); $('#sheet-body').innerHTML = ''; if (from) { jump(from, true); $(`#${from} [data-open]`)?.focus({ preventScroll: true }); from = null; } });
index.addEventListener('close', () => document.documentElement.classList.remove('held'));
document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o) return open(o.dataset.open);
  if (e.target.closest('[data-index]')) { index.showModal(); document.documentElement.classList.add('held'); return; }
  const d = e.target.closest('[data-close]'); if (d) return d.closest('dialog').close();
  if (e.target === index || e.target === sheet) return e.target.close();
  const a = e.target.closest('a[href^="#"]'); if (a) { const id = a.hash.slice(1), t = document.getElementById(id); if (!t) return; e.preventDefault(); if (index.open) index.close(); jump(id); try { history.replaceState(null, '', '#' + id); } catch { } const h = $('h1,h2', t); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
});

// ---- Scroll ------------------------------------------------------------
const stops = $$('.stop'), HOLD = .42;                // part of a stop's height during which the camera stays put
let tops = [], world = null;
const measure = () => { tops = stops.map(s => s.getBoundingClientRect().top + scrollY); };
const jump = (id, now) => { const i = stops.findIndex(s => s.id === id); if (i < 0) return; measure(); const y = tops[i] + (i ? stops[i].offsetHeight * .1 : 0); scrollTo({ top: y, behavior: 'instant' }); if (now && world) cur = i; };
const where = () => {
  const y = scrollY; let i = 0; while (i < tops.length - 1 && y >= tops[i + 1]) i++;
  const h = (tops[i + 1] ?? tops[i] + stops[i].offsetHeight) - tops[i], k = Math.max(0, (y - tops[i]) / h);
  return Math.min(tops.length - 1, i + Math.max(0, (k - HOLD) / (1 - HOLD)));
};
$('#line').innerHTML = stops.map((s, i) => `<a href="#${s.id}" ${s.classList.contains('main') ? 'class="main"' : ''} title="${$('h1,h2', s).textContent}" aria-label="${$('h1,h2', s).textContent}"></a>`).join('') + '<i></i>';
const ticks = $$('#line a'), cart = $('#line i');

// ---- World -------------------------------------------------------------
const api = { pointer: { x: 0, y: 0, active: false }, game: { board: Array(9).fill(''), move: null, start: null, done() { } } };
const root = document.documentElement, words = stops.map(s => $('.words', s));
let cur = 0, clock = 0, prev = 0, seen = -1;
function paint(u, dt) {
  const bg = world.frame(u, clock, dt); root.style.setProperty('--bg', '#' + bg.getHexString());
  words.forEach((w, i) => { const d = Math.abs(i - u); if (d < 1.2) { w.style.opacity = Math.min(1, Math.max(0, 1.7 - d * 4)); w.style.visibility = d > .43 ? 'hidden' : ''; } else w.style.visibility = 'hidden'; });
  cart.style.left = (u + .5) / stops.length * 100 + '%';
  const n = Math.round(u); if (n !== seen) { seen = n; root.style.setProperty('--cut', Math.round(100 - words[n].firstElementChild.offsetTop / innerHeight * 100) + '%'); ticks.forEach((a, i) => a.toggleAttribute('aria-current', i === n)); root.style.setProperty('--ink', world.stops[n].ink); root.dataset.stop = stops[n].id; }
}
function loop(ts) {
  requestAnimationFrame(loop); if (document.hidden || sheet.open || index.open) { prev = ts; return; }
  const raw = ts - prev, dt = Math.min(raw / 1000, .05); prev = ts; const goal = where();
  if (calm.matches) { const n = Math.round(goal), busy = api.game.move; if (busy) clock += dt; if (n !== seen || busy || dirty) { cur = n; dirty = false; paint(n, busy ? dt : 9); } return; }
  clock += dt; if (raw < 200) world.pace(raw);
  cur += (goal - cur) * (Math.abs(goal - cur) > 1.6 ? 1 : 1 - Math.exp(-dt * 6)); paint(cur, dt);
}
let dirty = true;
const still = new URLSearchParams(location.search).has('still');
async function start() {
  measure();
  try {
    await Promise.race([document.fonts?.load('800 40px "Sofia Sans Condensed"'), new Promise(r => setTimeout(r, 1500))]).catch(() => { });
    const { createWorld } = await import('./world.js'); world = createWorld($('#world'), api);
    root.classList.add('live'); measure(); addEventListener('resize', () => { measure(); world.size(); seen = -1; dirty = true; });
    cur = where(); clock = 2; paint(cur, 9); if (still) window.world = { show(u, t) { clock = t; paint(u, 9); }, api, info: world.info }; else requestAnimationFrame(t => { prev = t; loop(t); });
    new ResizeObserver(measure).observe(document.body);
  } catch (e) { console.warn('3D is not available, showing pictures instead.', e); world = null; root.classList.remove('live'); }
  $('#wait').remove(); if (location.hash) jump(location.hash.slice(1), true);
}
addEventListener('hashchange', () => jump(location.hash.slice(1)));
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') Object.assign(api.pointer, { x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2, active: true }); });
document.addEventListener('pointerleave', () => { api.pointer.active = false; });

// ---- Tic-tac-toe -------------------------------------------------------
const G = api.game, WIN = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], squares = $$('#board button'), say = $('#say');
const won = (b, p) => WIN.some(l => l.every(i => b[i] === p)), free = b => b.flatMap((v, i) => v ? [] : [i]);
const best = (b, me) => {                              // plain minimax: 9 squares are few enough to search fully
  if (won(b, 'O')) return { s: 10 }; if (won(b, 'X')) return { s: -10 }; const f = free(b); if (!f.length) return { s: 0 };
  let r = null; for (const i of f) { b[i] = me; const s = best(b, me === 'O' ? 'X' : 'O').s * .9; b[i] = ''; if (!r || (me === 'O' ? s > r.s : s < r.s)) r = { s, i }; } return r;
};
let over = false;
const show = () => squares.forEach((q, i) => { const v = G.move?.cell === i ? '' : G.board[i]; q.dataset.v = v; q.setAttribute('aria-label', `Square ${i + 1}, ${v === 'X' ? 'yours' : v === 'O' ? 'the robot’s' : 'empty'}`); q.disabled = !!G.board[i] || over || !!G.move; });
const end = () => { const m = won(G.board, 'X') ? 'You win. The robot needs more training data.' : won(G.board, 'O') ? 'The robot wins this one.' : !free(G.board).length ? 'A draw.' : ''; if (m) { over = true; say.textContent = m; } return m; };
function play(i) {
  if (over || G.move || G.board[i]) return; G.board[i] = 'X'; dirty = true;
  if (!end()) { const f = free(G.board), c = Math.random() < .22 ? f[Math.floor(Math.random() * f.length)] : best([...G.board], 'O').i; G.board[c] = 'O'; if (world) { G.move = { cell: c }; say.textContent = 'The robot is placing its ring.'; } else end() || (say.textContent = 'Your move.'); }
  show();
}
G.done = () => { G.move = null; if (!end()) say.textContent = 'Your move.'; show(); };
$('#board').addEventListener('click', e => { const b = e.target.closest('button'); if (b) play(+b.dataset.c); });
$('#again').addEventListener('click', () => { G.board.fill(''); G.move = G.start = null; over = false; say.textContent = 'You play orange crosses. Your move.'; dirty = true; show(); });
const hit = e => root.dataset.stop === 'hackathon' && world && !e.target.closest?.('a,button,dialog') ? world.cellAt(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2) : -1;
document.addEventListener('click', e => { const c = hit(e); if (c >= 0) play(c); });
document.addEventListener('pointermove', e => { document.body.style.cursor = hit(e) >= 0 && !over ? 'pointer' : ''; });
show(); start();
