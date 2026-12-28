// Turns a project from content.js into HTML. Used by the page and by tools/build.mjs, so both always match.
import { projects } from './content.js';
import { sizes } from './sizes.js';

export const img = (n, alt, base = '') => { const [w, h] = sizes[n]; return `<img src="${base}media/${n}.webp" alt="${alt}" width="${w}" height="${h}" loading="lazy">`; };
export const table = f => `<table class="res"><tbody>${f.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>`;
export const url = (u, base = '') => /^https?:/.test(u) ? u : base + u;
const links = (p, base) => (p.links || []).map(([t, u]) => `<a href="${url(u, base)}" target="_blank" rel="noopener">${t}</a>`).join('');

export const stop = p => `<section class="stop" id="${p.id}"><div class="words">
  <p class="org">${p.org}</p>
  <h2>${p.title}</h2>
  <p>${p.lead}</p>
  ${p.game ? `<div class="game"><div id="board" role="group" aria-label="Tic-tac-toe board">${Array.from({ length: 9 }, (_, i) => `<button type="button" data-c="${i}" aria-label="Square ${i + 1}, empty"></button>`).join('')}</div><div><p id="say" aria-live="polite">You play crosses. Your move.</p><button type="button" id="again" class="plain">New game</button></div></div>` : ''}
  ${p.drive ? '<p class="mouse">Move your mouse to drive the leader.</p>' : ''}
  ${table(p.facts)}
  <div class="flat">${img(p.cover, '')}</div>
  <p class="acts"><a class="open" href="projects/${p.id}.html" data-open="${p.id}">Read the project</a>${p.links ? `<a class="plain" href="${url(p.links[0][1])}" target="_blank" rel="noopener">${p.links[0][0]}</a>` : ''}</p>
</div><p class="scene" aria-hidden="true">${p.scene}</p></section>`;

export const row = p => `<li><a href="projects/${p.id}.html" data-open="${p.id}"><b>${p.title}</b><span>${p.org}</span></a></li>`;

export function paper(p, base = '', h = 'h2', next = true) {
  let n = 0; const s = h === 'h1' ? 'h2' : 'h3', nx = projects[(projects.indexOf(p) + 1) % projects.length];
  const figure = ([f, c, v]) => `<figure>${v === 'loop' ? `<video class="loop" src="${base}media/${f}.mp4" poster="${base}media/${f}.webp" controls muted loop playsinline preload="metadata" width="${sizes[f][0]}" height="${sizes[f][1]}" aria-label="${c}"></video>` : v ? `<video src="${base}media/${f}.mp4" poster="${base}media/${f}.webp" controls playsinline preload="none" width="${sizes[f][0]}" height="${sizes[f][1]}" aria-label="${c}"></video>` : img(f, c, base)}<figcaption>Figure ${++n}. ${c}</figcaption></figure>`;
  const media = m => m ? `<div class="media n${Math.min(m.length, 3)}">${m.map(figure).join('')}</div>` : '';
  return `<header><${h} id="sheet-title" tabindex="-1">${p.title}</${h}>${p.team ? `<p class="team">${p.team}</p>` : ''}<p class="where">${p.org}. ${p.when}.</p></header>
  <div class="abstract"><p>${p.lead}</p>${p.role ? `<p><b>My role.</b> ${p.role[0].toUpperCase() + p.role.slice(1)}${/[\].]$/.test(p.role) ? '' : '.'}</p>` : ''}${p.tools ? `<p><b>Tools.</b> ${p.tools}.</p>` : ''}</div>
  ${table(p.facts)}${p.links ? `<p class="links">${links(p, base)}</p>` : ''}
  ${p.details.map(d => `<article><${s}>${d.h}</${s}>${(d.p || []).map(x => `<p>${x}</p>`).join('')}${d.list ? `<ul>${d.list.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}${media(d.media)}</article>`).join('')}
  ${next ? `<footer><p>Next: <a href="${base}projects/${nx.id}.html" data-open="${nx.id}">${nx.title}</a></p></footer>` : ''}`;
}
