// Writes index.html, one page per project and the sitemap from js/content.js, so all text is in the HTML.
// Run it after editing the content:  node tools/build.mjs
import fs from 'node:fs';
import { projects } from '../js/content.js';
import katex from './katex.mjs';

const root = new URL('..', import.meta.url), SITE = 'https://leopouilly.com/', esc = s => s.replace(/"/g, '&quot;');
// Typeset the maths first, because the pages need it.
const maths = {}, set = (k, tex, displayMode) => { maths[k] = katex.renderToString(tex, { displayMode, throwOnError: true, strict: 'error' }); };
for (const p of projects) for (const d of p.details) for (const x of [...(d.p || []), ...(d.list || [])]) {
  if (x.startsWith('$$')) for (const t of x.slice(2, -2).split('¦')) { const k = t.trim().replace(/^~/, ''); set('$' + k, k, true); }
  else for (const [, k] of x.matchAll(/\$([^$]+)\$/g)) set(k, k, false);
}
fs.writeFileSync(new URL('js/maths.js', root), `// Written by tools/build.mjs from the LaTeX in content.js. Do not edit.\nexport const maths = ${JSON.stringify(maths, null, 1)};\n`);
const { stop, row, paper } = await import('../js/paper.js');
const page = fs.readFileSync(new URL('tools/page.template', root), 'utf8');
fs.writeFileSync(new URL('index.html', root), page.replace('<!--stops-->', () => projects.filter(p => p.stop).map(stop).join('\n')).replace('<!--rows-->', () => projects.filter(p => !p.stop).map(row).join('\n')));
fs.mkdirSync(new URL('projects/', root), { recursive: true });
for (const p of projects) fs.writeFileSync(new URL(`projects/${p.id}.html`, root), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${p.title} · Leo Pouilly</title>
<meta name="description" content="${esc(p.lead)}">
<meta name="author" content="Leo Pouilly">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#f5f5f3">
<link rel="canonical" href="${SITE}projects/${p.id}.html">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.lead)}">
<meta property="og:image" content="${SITE}media/${p.cover}.webp">
<link rel="stylesheet" href="../css/katex.css">
<link rel="stylesheet" href="../css/site.css">
</head>
<body class="page">
<header id="bar"><a href="../index.html#${p.stop ? p.id : 'earlier-work'}" class="name">Leo Pouilly</a><nav aria-label="Main"><a href="../index.html#education">Education</a><a href="../index.html#contact">Contact</a></nav></header>
<main class="paper">
${paper(p, '../', 'h1')}
</main>${p.details.some(d => d.media?.some(m => m[2] === 'loop')) ? `
<script type="module">import { loops } from '../js/loops.js'; loops(document);</script>` : ''}
</body>
</html>
`);
const day = new Date().toISOString().slice(0, 10);
fs.writeFileSync(new URL('sitemap.xml', root), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['', ...projects.map(p => `projects/${p.id}.html`)].map(u => `<url><loc>${SITE}${u}</loc><lastmod>${day}</lastmod></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(new URL('robots.txt', root), `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);
console.log(`${projects.length} projects written`);
