// One entry per stop on the rail. Each builds its props at the origin and returns what the arm does there.
//   bg / ink  colours of the stop        cam / look  camera position and aim, relative to the stop
//   base      where the arm parks        build(g, hold, api) -> tick(t, near) -> { p, phi, roll, grip } relative to the arm's base
import * as THREE from 'three';
import { mat, group, box, cyl, ball, torus, tube, slab, lathe, canvas, screen, FONT } from './kit.js';

const { sin, cos, PI, min, max, abs, floor } = Math;
const mix = (a, b, k) => a + (b - a) * k, ease = k => { k = min(max(k, 0), 1); return k * k * (3 - 2 * k); };
const DARK = '#10292d', LIGHT = '#fff3de';
const table = (g, w, d, h, z, x = 0) => { box(g, mat.white, w, .12, d, x, h - .06, z, .03); for (const a of [-1, 1]) for (const b of [-1, 1]) cyl(g, mat.dark, .05, h - .12, x + a * (w / 2 - .15), (h - .12) / 2, z + b * (d / 2 - .15)); };
const wheel = (p, R, w, rim, spokes = 0) => {          // axle along z
  const g = group(p); torus(g, mat.rubber, R - w / 2, w / 2).scale.z = 1.25;
  if (spokes) { torus(g, rim, R - w * 1.02, w * .16).scale.z = 2.4; for (let i = 0; i < spokes; i++) { const a = i / spokes * PI * 2, r = R - w; tube(g, mat.steel, [[cos(a + .25) * .09, sin(a + .25) * .09, i % 2 ? .06 : -.06], [cos(a) * r, sin(a) * r, 0]], .009); } cyl(g, mat.steel, .09, .2, 0, 0, 0, 'z'); }
  else { cyl(g, rim, R - w * .9, w * .8, 0, 0, 0, 'z'); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; cyl(g, mat.dark, .06, w * .84, cos(a) * R * .34, sin(a) * R * .34, 0, 'z', .06, 14); } cyl(g, mat.steel, .06, w * 1.1, 0, 0, 0, 'z'); }
  return g;
};
const airfoil = (c, t = .13) => { const u = [], l = []; for (let i = 0; i <= 14; i++) { const x = (1 - cos(PI * i / 14)) / 2, y = t * 3.6 * (.2969 * Math.sqrt(x) - .126 * x - .3516 * x * x + .2843 * x ** 3 - .1036 * x ** 4); u.push([x * c, y * c]); l.unshift([x * c, -y * .28 * c]); } return [...u, ...l.slice(0, -1)]; };

export const stations = [
{ id: 'home', bg: '#ffc83a', ink: DARK, base: 0, cam: [2.9, 2.1, 7.4], look: [.1, 1.95, 0],
  build(g, hold, api) {
    const a = group(g, -2.6, 0, -2.2); box(a, mat.white, 1.5, 1, 1.2, 0, .5, 0, .05); box(a, mat.teal, .9, .7, .9, -.1, 1.35, 0, .05); box(a, mat.orange, .8, .8, .8, 1.5, .4, .5, .05);
    const gear = group(g, 2.7, 1.1, -2.4), pts = []; for (let i = 0; i < 48; i++) { const r = i % 4 < 2 ? 1.1 : .9, k = i / 48 * PI * 2; pts.push([cos(k) * r, sin(k) * r]); }
    slab(gear, mat.white, pts, .3); cyl(gear, mat.tealDark, .35, .5, 0, 0, 0, 'z');
    return t => { gear.rotation.z = t * .25; const m = api.pointer; const idle = !m.active;
      return { p: [idle ? 1.2 + sin(t * .7) * .7 : mix(-2, 2.4, (m.x + 1) / 2), idle ? 2.5 + sin(t * .9) * .35 : 2.2 + m.y * 1.1, 1.75], phi: idle ? -.15 : m.y * .35, roll: sin(t * .8) * .25, grip: .55 + sin(t * 2.4) * .4 }; };
  } },
{ id: 'about', bg: '#f6f1e4', ink: DARK, base: -1.5, cam: [.9, 2.5, 8], look: [.2, 1.8, 0],
  build(g, hold) {
    const f = group(hold, .1, 0, 0); f.rotation.set(0, PI / 2, 0); f.scale.setScalar(.8);                            // framed portrait
    box(f, mat.dark, 1.72, 2.12, .08, 0, 0, 0, .03); const tex = new THREE.TextureLoader().load('media/portrait.webp'); tex.colorSpace = THREE.SRGBColorSpace;
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2), new THREE.MeshBasicMaterial({ map: tex })); pic.position.z = .05; f.add(pic);
    const e = group(g, 2.5, 0, -1.8); box(e, mat.dark, 1.5, .5, 1, 0, .25, 0);                 // a two-stroke single, running
    cyl(e, mat.alu, .5, .7, 0, .85, 0, 'z'); for (let i = 0; i < 6; i++) box(e, mat.alu, .95, .06, .95, 0, 1.4 + i * .14, 0, .02); cyl(e, mat.steel, .3, .9, 0, 1.75, 0); box(e, mat.red, .8, .18, .8, 0, 2.25, 0); cyl(e, mat.white, .06, .3, 0, 2.45, 0);
    const fly = group(e, 0, .85, .5); cyl(fly, mat.blue, .36, .14, 0, 0, 0, 'z'); box(fly, mat.white, .5, .08, .16, 0, 0, .02, 0);
    tube(e, mat.steel, [[-.4, 1.5, 0], [-1, 1.4, .1], [-1.2, .6, .2], [-2, .5, .3]], .11, true);
    return t => { fly.rotation.z = -t * 9; e.position.y = abs(sin(t * 22)) * .012; return { p: [1.35, 2.25 + sin(t * .9) * .05, 1.35], phi: 0, roll: sin(t * .6) * .03, grip: .05 }; };
  } },
{ id: 'les-companions', bg: '#ffb27a', ink: DARK, base: -.3, cam: [4.6, 2.7, 7.6], look: [.2, 1.75, -1.2],
  build(g, hold) {
    const W = 5.6, H = 3.5, Z = -2.65, c = canvas(1120, 700, (x, w, h) => { x.fillStyle = '#a89f92'; x.fillRect(0, 0, w, h); x.fillStyle = '#978e81'; for (let r = 0; r < 7; r++) for (let i = 0; i < 9; i++) x.fillRect(i * 140 - (r % 2) * 70 + 3, r * 100 + 3, 134, 94); });
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: c.tex, roughness: .95 })); wall.position.set(0, H / 2 + .1, Z + .11); wall.receiveShadow = true; g.add(wall);
    box(g, mat.plaster, W + .1, H + .1, .2, 0, H / 2 + .1, Z, .02); box(g, mat.white, W + .6, .1, .7, 0, .05, Z, .02);
    for (const x of [2.1, 2.7]) { lathe(g, mat.white, [[0, 0], [.26, 0], [.32, .55], [.3, .55], [.25, .06], [0, .06]], x, 0, -1.2); }
    box(hold, mat.steel, .04, .32, 1, .06, 0, 0, .01); box(hold, mat.orange, .2, .12, .3, -.06, 0, 0, .03); box(hold, mat.white, .05, .3, .9, .1, 0, 0, .02);
    let last = 0;
    return (t, near) => {
      const T = (t * .22) % 7, row = min(floor(T), 6), k = T - row, dir = row % 2 ? -1 : 1, on = row < 6;
      const x = on ? dir * mix(-1.75, 1.75, ease(k)) : 0, y = on ? 3.05 - row * .44 : 2.4;
      if (near && on && t - last > .02) { last = t; c.redraw((q, w, h) => { q.fillStyle = 'rgba(253,250,242,.5)'; const u = ((x + W / 2) / W) * w, v = (1 - (y - .1) / H) * h; q.beginPath(); q.roundRect(u - 100, v - 48, 200, 96, 10); q.fill(); }); }
      return { p: [x + .3, y - .18, on ? Z + .32 : -1.7], phi: 0, roll: 0, grip: .1 };
    };
  } },
{ id: 'so-101', bg: '#f9b8c9', ink: '#33101d', base: -1.5, cam: [1.4, 2.6, 8.6], look: [.45, 1.8, -.5],
  build(g, hold, api) {
    const lead = api.makeArm(), S = .8; lead.root.scale.setScalar(S); lead.root.position.set(1.75, .62, -1.3); g.add(lead.root); box(g, mat.white, 1.5, .62, 1.4, 1.75, .31, -1.3, .05);
    const grip = group(lead.hand, -.1, 0, 0); box(grip, mat.orange, .3, .95, .34, .1, -.3, 0, .12); torus(grip, mat.orange, .2, .05, .42, .05, 0);     // the handle a person holds
    const c = canvas(1024, 512), s = group(g, .1, 3.15, -3.4); box(s, mat.dark, 4.5, 2.35, .14, 0, 0, 0, .06); screen(s, c, 4.3, 2.15, 0, 0, .08); for (const x of [-1.6, 1.6]) cyl(g, mat.dark, .07, 2.1, .1 + x, 1.05, -3.45);
    const keys = ['yaw', 'a', 'b', 'c', 'roll', 'grip'], tones = ['#ffc83a', '#ff7a1f', '#ff8fb0', '#7fe0e4', '#ffffff', '#a9e36a'], log = [], past = []; let last = -1;
    return t => {
      const m = api.pointer, aim = m.active ? { p: [mix(-1.7, 1.9, (m.x + 1) / 2), 2.2 + m.y * 1.05, 1.7], phi: m.y * .4, roll: m.x * .5, grip: .5 } : { p: [sin(t * .8) * 1.3, 2.25 + sin(t * 1.25) * .6, 1.7], phi: sin(t * 1.25) * .3, roll: sin(t * .6) * .5, grip: .5 + sin(t * 1.7) * .4 };
      lead.follow(aim, .16); past.push([t, aim]); while (past.length > 2 && t - past[1][0] > .4) past.shift();
      if (t - last > .05 || t < last) { last = t; log.push(keys.map(k => lead.q[k])); if (log.length > 130) log.shift();
        c.redraw((x, w, h) => { x.fillStyle = '#10292d'; x.fillRect(0, 0, w, h); x.fillStyle = '#ff5a3c'; x.beginPath(); x.arc(52, 58, 15, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = `800 54px ${FONT}`; x.fillText('Recording 6 joints', 84, 77); x.lineWidth = 5; x.lineJoin = 'round';
          keys.forEach((k, n) => { const y0 = 142 + n * 62; x.strokeStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.moveTo(30, y0); x.lineTo(w - 30, y0); x.stroke(); x.strokeStyle = tones[n]; x.beginPath(); const v = log.map(l => l[n]), av = v.reduce((a, b) => a + b, 0) / v.length; v.forEach((q, i) => x.lineTo(30 + i / 129 * (w - 60), y0 - min(max((q - av) * 34, -28), 28))); x.stroke(); }); }); }
      return past[0][1];
    };
  } },
{ id: 'hackathon', bg: '#d9f1ec', ink: DARK, base: -1.1, cam: [3.3, 4.3, 6.3], look: [.15, 1.15, -1.1],
  build(g, hold, api) {
    table(g, 4.6, 2.3, .95, -2, .2);
    const B = [0, -1.95], s = .5, cell = i => [B[0] + (i % 3 - 1) * s, .97, B[1] + (floor(i / 3) - 1) * s], cells = [];
    box(g, mat.wood, 1.75, .05, 1.75, B[0], .97, B[1], .02);
    for (const k of [-.5, .5]) { box(g, mat.navy, .03, .02, 1.5, B[0] + k * s, 1, B[1], 0); box(g, mat.navy, 1.5, .02, .03, B[0], 1, B[1] + k * s, 0); }
    const O = p => { const o = torus(p, mat.teal, .13, .045); o.rotation.x = PI / 2; return o; }, X = p => { const x = group(p); for (const r of [1, -1]) box(x, mat.orange, .38, .08, .08, 0, 0, 0, .02).rotation.y = r * PI / 4; return x; };
    for (let i = 0; i < 9; i++) {
      const [x, y, z] = cell(i), hit = new THREE.Mesh(new THREE.BoxGeometry(s, .12, s), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(x, y + .05, z); hit.userData.cell = i; g.add(hit);
      const o = O(g), k = X(g); o.position.set(x, y + .07, z); k.position.set(x, y + .07, z); o.visible = k.visible = false; cells.push({ hit, o, k });
    }
    const tray = [-1.35, 1.02, -1.6]; box(g, mat.white, .6, .1, 1, tray[0], 1, tray[2], .03); for (let i = 0; i < 3; i++) O(g).position.set(tray[0], 1.09, tray[2] - .3 + i * .3);
    const carried = O(hold); carried.rotation.set(0, PI / 2, 0); carried.position.x = .02; carried.visible = false;
    const small = api.makeArm(); small.root.scale.setScalar(.36); small.root.position.set(1.7, .95, -2.2); g.add(small.root);
    api.game.hits = cells.map(c => c.hit);
    return t => {
      const G = api.game; Object.assign(small.q, api.arm.q); small.q.yaw = api.arm.q.yaw; small.pose();
      if (G.move && G.start == null) G.start = t;
      cells.forEach((c, i) => { c.k.visible = G.board[i] === 'X'; c.o.visible = G.board[i] === 'O' && !(G.move && G.move.cell === i && t - G.start < 2.5); });
      const off = (p, up) => [p[0] + 1.1, p[1] + up, p[2]]; carried.visible = false;
      if (G.move) {
        const e = t - G.start, to = cell(G.move.cell), up = .75, down = .12; let p;
        if (e < .5) p = off(tray, up); else if (e < 1) p = off(tray, down); else if (e < 1.4) p = off(tray, up); else if (e < 2) p = off(to, up); else if (e < 2.5) p = off(to, down); else p = off(to, up);
        carried.visible = e > .9 && e < 2.5; if (e > 3) { G.start = null; G.done(); }
        return { p, phi: -PI / 2 + .05, grip: e > .8 && e < 2.5 ? .12 : .6 };
      }
      return { p: [1.1 + sin(t * .7) * .35, 2.1 + sin(t * 1.1) * .08, -1.9 + cos(t * .7) * .3], phi: -PI / 2 + .1, grip: .4 + sin(t * 2) * .2 };
    };
  } },
{ id: 'formula-student', bg: '#f2684a', ink: '#23100b', base: -3, cam: [1.9, 2.7, 7.6], look: [-.1, 1.05, -1.7],
  build(g, hold, api) {
    const c = group(g, .5, 0, -3.2), R = .5, T = (...p) => tube(c, mat.dark, p, .035);
    const wheels = []; for (const x of [-1.75, 1.7]) for (const z of [-1, 1]) if (!(x < 0 && z > 0)) { const w = wheel(c, R, .36, mat.white); w.position.set(x, R, z * 1.05); wheels.push(w); }
    cyl(c, mat.steel, .1, .3, -1.75, R, .95, 'z'); cyl(c, mat.steel, .22, .05, -1.75, R, .85, 'z');
    for (const z of [-.36, .36]) { T([-2.2, .35, z * .6], [-1.1, .3, z], [.4, .3, z * 1.25], [1.7, .4, z]); T([-2.2, .62, z * .6], [-1.1, .78, z], [-.35, .85, z * 1.2], [.55, .72, z * 1.3], [1.7, .85, z]); T([-1.1, .3, z], [-.35, .85, z * 1.2], [.4, .3, z * 1.25], [.55, .72, z * 1.3], [1.7, .4, z], [1.7, .85, z]); for (const x of [-1.75, 1.7]) { T([x - .2, .42, z], [x, .4, z * 2.4]); T([x + .2, .42, z], [x, .4, z * 2.4]); T([x, .72, z], [x, .62, z * 2.4]); } }
    T([-.35, .85, -.43], [-.32, 1.15, -.3], [-.32, 1.15, .3], [-.35, .85, .43]); T([.5, .3, -.45], [.55, 1.1, -.36], [.6, 1.55, -.2], [.6, 1.55, .2], [.55, 1.1, .36], [.5, .3, .45]); for (const z of [-.25, .25]) T([.6, 1.4, z], [1.6, .85, z]);
    slab(c, mat.white, [[-3, .28], [-2.2, .24], [-1, .24], [-1, .8], [-1.6, .74], [-2.6, .45]], .5, 0, 0, 0, .06); slab(c, mat.red, [[-2.5, .52], [-1.6, .8], [-1, .86], [-1, .8], [-1.6, .72]], .5, 0, 0, 0, .05);
    for (const z of [-.62, .62]) slab(c, mat.white, [[-.3, .24], [1.3, .24], [1.35, .55], [.2, .66]], .2, 0, 0, z, .05);
    box(c, mat.dark, 1.5, .06, 1.9, -2.7, .16, 0, .02).scale.x = .45; for (const z of [-.95, .95]) box(c, mat.red, .75, .34, .04, -2.7, .26, z, .01);
    for (const [y, x, w] of [[1.35, 2.25, .55], [1.55, 2.45, .4]]) box(c, mat.dark, w, .05, 1.6, x, y, 0, .02).rotation.z = .2; for (const z of [-.8, .8]) box(c, mat.red, .9, .8, .04, 2.3, 1.3, z, .01); T([1.7, .85, -.2], [2.2, 1.3, -.2]); T([1.7, .85, .2], [2.2, 1.3, .2]);
    box(c, mat.alu, .7, .45, .5, 1.15, .55, 0); for (let i = 0; i < 4; i++) box(c, mat.steel, .56, .03, .52, 1.15, .82 + i * .06, 0, 0); box(c, mat.rubber, .16, .8, .5, .5, .65, 0, .06).rotation.z = -.2; const sw = torus(c, mat.rubber, .15, .03, -.25, .98, 0); sw.rotation.y = PI / 2 - .2; 
    const hub = group(hold, .28), w = wheel(hub, R, .36, mat.white);
    return t => { const k = ease((sin(t * .8) + .75) * 1.1); hub.rotation.y = -api.arm.q.yaw; w.rotation.z = k > .95 ? -t * 7 : 0; return { p: [mix(1.35, 1.57, k), mix(1.35, .5, k), mix(-1.2, -1.96, k)], phi: 0, roll: 0, grip: .9 }; };
  } },
{ id: 'sherco', bg: '#bcd8f5', ink: '#0d2342', base: -1.9, cam: [3.6, 2.1, 7.4], look: [.1, 1.25, -1.6],
  build(g, hold) {
    const b = group(g, .7, .32, -2.3), R = .72, T = (m, r, ...p) => tube(b, m, p, r, true);
    b.scale.setScalar(1.12); const f = wheel(b, R, .3, mat.blue, 18), r = wheel(b, R, .32, mat.blue, 18); f.position.set(1.45, R, 0); r.position.set(-1.45, R, 0); cyl(b, mat.steel, .3, .02, 1.45, R, .14, 'z');
    for (const z of [-.17, .17]) { tube(b, mat.gold, [[1.13, 1.45, z], [.88, 2.05, z]], .06); tube(b, mat.steel, [[1.45, R, z], [1.13, 1.45, z]], .045); T(mat.dark, .045, [.85, 1.85, z * .4], [.2, 1.6, z], [-.35, 1.35, z], [-.4, .7, z]); T(mat.dark, .045, [.85, 1.75, z * .4], [.62, 1, z * .8], [.4, .55, z], [-.4, .6, z]); tube(b, mat.alu, [[-.4, .72, z * 1.1], [-1.45, R, z * 1.1]], .07); }
    slab(b, mat.white, [[.95, 1.95], [.35, 1.85], [-.1, 1.5], [.3, 1.05], [.75, 1.2]], .46, 0, 0, 0, .06); slab(b, mat.red, [[.8, 1.5], [.3, 1.75], [.05, 1.5], [.35, 1.2]], .56, 0, 0, 0, .03); slab(b, mat.blue, [[.72, 1.3], [.4, 1.45], [.3, 1.2], [.6, 1.12]], .6, 0, 0, 0, .02);
    slab(b, mat.rubber, [[.35, 1.86], [-.3, 1.72], [-1.2, 1.84], [-1.2, 1.74], [-.3, 1.56], [.2, 1.64]], .26, 0, 0, 0, .04); slab(b, mat.white, [[-.45, 1.6], [-1.2, 1.76], [-1.95, 1.98], [-1.9, 1.88], [-1.1, 1.45], [-.6, 1.25]], .24, 0, 0, 0, .04); slab(b, mat.white, [[.75, 1.62], [1.3, 1.66], [2.05, 1.38], [1.3, 1.56], [.8, 1.52]], .22, 0, 0, 0, .03);
    slab(b, mat.white, [[1.02, 2.25], [1.22, 1.75], [1.08, 1.7], [.9, 2.1]], .3, 0, 0, 0, .04); T(mat.rubber, .035, [.75, 2.22, -.55], [.86, 2.15, -.2], [.86, 2.15, .2], [.75, 2.22, .55]);
    box(b, mat.alu, .75, .46, .4, .02, .72, 0, .12); cyl(b, mat.red, .2, .1, -.1, .74, .24, 'z'); cyl(b, mat.steel, .1, .05, -.1, .74, .3, 'z');
    T(mat.steel, .06, [.45, 1, .1], [.72, .8, .14], [.5, .42, .2], [-.2, .42, .24], [-.8, .9, .28]); const s = cyl(b, mat.steel, .1, .8, -1.1, 1.22, .3, 'x'); s.rotation.z = -.35;
    box(g, mat.dark, .9, .1, .7, .7, .5, -2.3); for (const x of [.35, 1.05]) box(g, mat.dark, .1, .46, .6, x, .23, -2.3);
    const k = group(hold, .1, 0, 0); for (let i = 0; i < 6; i++) box(k, mat.alu, .05, .42, .42, -.18 + i * .085, 0, 0, .01); cyl(k, mat.steel, .13, .62, .02, 0, 0, 'x'); box(k, mat.red, .1, .4, .4, -.27, 0, 0, .02);
    return t => { f.rotation.z = -t * 2; r.rotation.z = -t * 5; const q = ease((sin(t * .8) + .8) * 1.1); return { p: [mix(1.9, 2.72, q), mix(2.1, 1.82, q), mix(-.55, -1.55, q)], phi: mix(-.5, -.9, q), roll: sin(t * 1.2) * .3, grip: .75 }; };
  } },
{ id: 'foundry', bg: '#16262a', ink: LIGHT, base: -.9, cam: [3.7, 2.7, 7], look: [.1, 1.25, -1.1], dark: .8,
  build(g, hold) {
    table(g, 3, 1.7, .8, -2, .4); const m = group(g, .35, .8, -2); for (const s of [-1, 1]) box(m, mat.dark, .55, 1, .9, s * .36, .5, 0, .03); box(m, mat.steel, 1.5, .08, 1.1, 0, .04, 0); lathe(m, mat.steel, [[.08, 0], [.12, .1], [.26, .3], [.22, .3], [.06, .08]], 0, .98, 0); for (const y of [.25, .75]) cyl(m, mat.steel, .06, 1.6, 0, y, .2, 'x');
    const pool = cyl(m, mat.hot, .19, .02, 0, 1.2, 0);
    const ash = group(g, 1.5, .84, -1.6); lathe(ash, mat.steel, [[0, .02], [.3, .02], [.36, 0], [.42, .02], [.36, .2], [.28, .22], [.22, .1], [0, .08]]); for (const a of [0, 2.1, 4.2]) box(ash, mat.steel, .2, .08, .14, cos(a) * .33, .2, sin(a) * .33, .02).rotation.y = -a;
    const furnace = group(g, -2.8, 0, -2.8); cyl(furnace, mat.dark, .85, 1.5, 0, .75, 0); torus(furnace, mat.steel, .72, .1, 0, 1.5, 0).rotation.x = PI / 2; cyl(furnace, mat.hot, .64, .04, 0, 1.48, 0);
    const L = group(hold, .1, 0, 0); const cup = lathe(L, mat.dark, [[0, -.3], [.24, -.3], [.32, .22], [.27, .22], [.2, -.24], [0, -.24]], .2, 0, 0); const melt = cyl(L, mat.hot, .25, .02, .2, .14, 0); torus(L, mat.steel, .32, .035, .2, .05, 0).rotation.x = PI / 2; cup.castShadow = false;
    const stream = cyl(g, mat.hot, .045, 1, .35, 2.3, -2, 'y', .06, 12); stream.castShadow = false;
    const glow = new THREE.PointLight('#ff8a2b', 0, 9, 1.6); glow.position.set(.4, 2.3, -1.3); g.add(glow); const heat = new THREE.PointLight('#ff7a1c', 14, 7, 1.7); heat.position.set(-2.8, 2.1, -2.3); g.add(heat);
    const sparks = Array.from({ length: 26 }, (_, i) => { const s = ball(g, mat.hot, .022); s.castShadow = false; s.userData = { a: i * 2.4, v: .8 + (i * 37 % 10) / 10, o: (i * 53 % 26) / 26 }; return s; });
    return t => {
      const c = (t * .16) % 1, pour = ease((c - .15) * 8) * (1 - ease((c - .75) * 8)); stream.visible = pour > .55; stream.scale.set(pour, 1.02, pour); glow.intensity = 5 + pour * 26 + sin(t * 17) * 1.5;
      pool.scale.setScalar(.5 + pour * .5); for (const s of sparks) { const q = (t * s.userData.v + s.userData.o) % 1; s.visible = pour > .6; s.position.set(.35 + cos(s.userData.a) * q * .8, 2 + q * 1.1 - q * q * 2.2, -2 + sin(s.userData.a) * q * .8); s.scale.setScalar(1 - q * .8); }
      return { p: [.93, 3.02, -1.78], phi: 0, roll: pour * 1.15, grip: .7 };
    };
  } },
{ id: 'shoulder-implant', bg: '#ffd9cf', ink: '#2a1413', base: -1.75, cam: [2.2, 2.4, 7.3], look: [.15, 1.55, -1.5],
  build(g, hold) {
    const f = group(g, .8, 0, -2.2); box(f, mat.white, 2.7, .7, 1.5, 0, .35, 0, .06); for (const x of [-1, 1]) cyl(f, mat.steel, .1, 3, x, 2.1, 0); box(f, mat.white, 2.6, .55, .9, 0, 3.65, 0, .06); cyl(f, mat.dark, .5, .16, 0, .78, 0);
    const head = group(f, 0, 2.4, 0); box(head, mat.dark, 2.3, .3, .5); cyl(head, mat.steel, .13, .8, 0, -.4, 0); cyl(head, mat.steel, .13, .16, 0, -.84, 0, 'y', .13); 
    const part = group(f, 0, .86, 0); box(part, mat.foam, 1.05, .5, .8, 0, .25, 0, .03);
    const imp = group(part, 0, .5, 0), shape = (p, m) => { const o = lathe(p, m, [[0, .05], [.2, .07], [.38, .15], [.42, .2], [.4, .24], [.2, .16], [0, .13]]); o.scale.z = .75; box(p, m, .5, .12, .1, 0, .02, 0, .03); return o; };
    const heat = mat.white.clone(); heat.vertexColors = true; heat.color.set('#fff'); const dish = shape(imp, heat), pos = dish.geometry.attributes.position, col = new Float32Array(pos.count * 3), C = new THREE.Color(); dish.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const c = canvas(512, 256); const s = group(f, 1.62, 1.6, .75); box(s, mat.dark, 1.5, .85, .1, 0, 0, 0, .04); screen(s, c, 1.38, .72, 0, 0, .06); s.rotation.y = -.22; tube(f, mat.dark, [[1.3, .5, .3], [1.62, .5, .68], [1.62, 1.4, .68]], .05);
    const own = mat.white; const h = group(hold, .1, 0, 0); h.rotation.z = -PI / 2; shape(h, own);
    let tick = -1;
    return t => {
      const k = ease((sin(t * 1.1) + .6) * 1), n = floor(t * 12); head.position.y = 2.18 + (1 - k) * .32; imp.position.y = .5 - k * .03;
      if (n !== tick) { tick = n; for (let i = 0; i < pos.count; i++) { const r = Math.hypot(pos.getX(i), pos.getZ(i) / .75) / .42; C.setHSL(mix(.6, .62 * r, k), .8, mix(.8, .5, k)); C.toArray(col, i * 3); } dish.geometry.attributes.color.needsUpdate = true;
        c.redraw((x, w, h) => { x.fillStyle = '#10292d'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.textAlign = 'left'; x.font = `800 104px ${FONT}`; x.fillText((k * .228).toFixed(3) + ' mm', 34, 124); x.fillStyle = '#7fe0e4'; x.font = `600 54px ${FONT}`; x.fillText((k * 150).toFixed(0) + ' N of compression', 36, 206); }); }
      return { p: [.95 + sin(t * .5) * .08, 1.75 + sin(t * .8) * .08, -1.25], phi: .1, roll: sin(t * .5) * 1.1, grip: .4 };
    };
  } },
{ id: 'glider-wing', bg: '#8fd0ee', ink: '#0a2a3c', base: -2.4, cam: [-1.2, 4.9, 8.6], look: [.4, 1.95, -2.2],
  build(g, hold) {
    const p = group(g, .9, 2.35, -2.5); const body = lathe(p, mat.white, [[0, 0], [.1, .06], [.24, .5], [.29, 1.1], [.22, 1.9], [.1, 2.7], [.07, 4], [.05, 4.3], [0, 4.32]]); body.rotation.z = -PI / 2; body.position.x = -1.3;
    const can = ball(p, mat.navy, .3, -.55, .13, 0); can.scale.set(1.7, .75, .7);
    for (const s of [-1, 1]) { const n = 12, sh = airfoil(1), v = [], idx = []; for (let i = 0; i <= n; i++) { const k = i / n, ch = mix(.86, .32, k ** 1.6), z = s * (.12 + k * 4.4); for (const [x, y] of sh) v.push(-.25 + x * ch + (.86 - ch) * .25, .2 + y * ch * 1.15 + k * k * .34, z); }
      const m = sh.length; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m; s > 0 ? idx.push(a, b, a + m, b, b + m, a + m) : idx.push(a, a + m, b, b, a + m, b + m); }
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); q.setIndex(idx); q.computeVertexNormals(); const M = mat.white.clone(); M.side = THREE.DoubleSide; const o = new THREE.Mesh(q, M); o.castShadow = true; p.add(o); box(p, mat.red, .3, .035, .5, .02, .54, s * 4.45, .01); }
    slab(p, mat.white, [[2.5, .05], [3, .05], [3.1, .85], [2.8, .85]], .05); box(p, mat.white, .4, .05, 1.6, 2.95, .86, 0, .02); slab(p, mat.red, [[2.78, .6], [3.06, .6], [3.1, .85], [2.8, .85]], .06);
    cyl(g, mat.dark, .07, 2.15, .9, 1.08, -2.5); cyl(g, mat.dark, .6, .08, .9, .04, -2.5);
    const N = 150, dash = new THREE.InstancedMesh(new THREE.BoxGeometry(.42, .018, .018), new THREE.MeshBasicMaterial({ color: '#ffffff' }), N), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), Zax = new THREE.Vector3(0, 0, 1); dash.frustumCulled = false; g.add(dash);
    const path = (x, l) => { const d = x - .95, up = l >= 0 ? 1 : -.45; return 2.6 + l * .17 + up * .3 * Math.exp(-d * d * 2.2) * Math.exp(-abs(l) * .35) - (d > 0 ? .1 * min(d, 1.6) : 0); };
    cyl(hold, mat.steel, .04, .7, .25, 0, 0, 'x'); box(hold, mat.orange, .12, .8, .1, .6, 0, 0, .02); for (let i = 0; i < 5; i++) cyl(hold, mat.steel, .025, .2, .7, -.32 + i * .16, 0, 'x');
    return t => {
      p.position.y = 2.35 + sin(t * .9) * .05; p.rotation.x = .17 + sin(t * .7) * .04;
      for (let i = 0; i < N; i++) { const l = i % 10 - 4.5, z = -1.5 - floor(i / 10) % 3 * .75, u = ((i * .618 + t * .36) % 1), x = mix(-1.55, 4.4, u), y = path(x, l), y2 = path(x + .1, l); Q.setFromAxisAngle(Zax, Math.atan2(y2 - y, .1)); const k = min(u * 8, (1 - u) * 6, 1); S.set(k, k, k); V.set(x, y, z); dash.setMatrixAt(i, M.compose(V, Q, S)); } dash.instanceMatrix.needsUpdate = true;
      return { p: [.55, 2.55 + sin(t) * .22, -1.75], phi: 0, roll: 0, grip: .1 };
    };
  } },
{ id: 'image-classification', bg: '#e6dcff', ink: '#1c1438', base: -1.5, cam: [3.4, 3.3, 7], look: [.1, 1.25, -1.2],
  build(g, hold) {
    const Y = 1.05, Z = -2.05; box(g, mat.rubber, 6.4, .14, 1.15, .3, Y - .07, Z, .06); for (const z of [-.62, .62]) box(g, mat.white, 6.5, .22, .08, .3, Y - .06, Z + z, .02); for (const x of [-2.4, 0.3, 3]) for (const z of [-.5, .5]) box(g, mat.dark, .1, Y - .14, .1, x, (Y - .14) / 2, Z + z, .01);
    // Misread MNIST digits, cut from the project's own figure: column, row, prediction, truth.
    const picks = [[0, 0, 9, 4], [5, 0, 0, 8], [7, 0, 5, 9], [0, 1, 2, 1], [3, 1, 6, 2], [4, 1, 2, 7], [7, 1, 3, 5], [8, 1, 2, 8]];
    const im = new Image(); const tiles = picks.map(([c, r], i) => { const k = canvas(128, 128, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128); }); const o = group(g, 0, Y + .06, Z); box(o, mat.white, .74, .1, .74, 0, 0, 0, .03); const s = screen(o, k, .66, .66, 0, .056, 0); s.rotation.x = -PI / 2; o.userData = { k, c, r }; return o; });
    im.onload = () => tiles.forEach(o => { const { k, c, r } = o.userData; k.redraw(x => { x.drawImage(im, 42 + c * 79.5, 67 + r * 157, 56, 56, 6, 6, 116, 116); }); }); im.src = 'media/ai-mnist.webp';
    for (const z of [-.85, .85]) box(g, mat.navy, .3, 1.9, .16, .9, 1.7, Z + z, .04); box(g, mat.navy, .5, .34, 1.9, .9, 2.75, Z, .06);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(.03, 1.5, 1.4), new THREE.MeshBasicMaterial({ color: '#ff5a3c', transparent: true, opacity: .28 })); beam.position.set(.9, 1.85, Z); g.add(beam);
    const c = canvas(640, 256), s = group(g, 2.35, 2.45, Z - .75); box(s, mat.dark, 2.3, .98, .12, 0, 0, 0, .05); screen(s, c, 2.15, .86, 0, 0, .07); s.rotation.y = .3; cyl(g, mat.dark, .06, 2, 2.35, 1, Z - .8); let shown = -1;
    return t => { const sp = 1.35, tot = sp * 8, S = t * .5; let cur = 0, pick = 0, bd = 9; tiles.forEach((o, i) => { const x = ((i * sp + S) % tot) - tot / 2 + .3; o.position.x = x; o.visible = x > -2.85 && x < 3.4; o.scale.setScalar(min(1, max(.01, (x + 2.85) * 4), max(.01, (3.4 - x) * 4))); const d = x - .9; if (d > -.3 && d < bd) { bd = d; cur = i; } if (x > -1.9 && x < -.5) pick = x; });
      if (cur !== shown) { shown = cur; const [, , p, T] = picks[cur]; c.redraw((x, w, h) => { x.fillStyle = '#1c1438'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = `800 108px ${FONT}`; x.fillText('Read as ' + p, 40, 118); x.fillStyle = '#ffb9a8'; x.font = `600 66px ${FONT}`; x.fillText('It was a ' + T, 42, 206); }); }
      const q = pick || -1.2; return { p: [q + 1.5, 1.72, Z], phi: -PI / 2 + .05, grip: .7 }; };
  } },
{ id: 'arbitrage', bg: '#cfe39a', ink: '#17240a', base: -2.1, cam: [2.5, 2.6, 7.3], look: [.2, 1.6, -1.2],
  build(g, hold) {
    const b = group(g, .7, 0, -2.3); cyl(b, mat.dark, .8, .14, 0, .07, 0); cyl(b, mat.dark, .09, 2.6, 0, 1.35, 0, 'y', .06); const beam = group(b, 0, 2.6, 0); box(beam, mat.dark, 3.3, .12, .14); ball(beam, mat.gold, .14);
    const pans = [-1, 1].map(s => { const p = group(b); for (const a of [0, 2.1, 4.2]) tube(p, mat.steel, [[0, 0, 0], [cos(a) * .6, -1.1, sin(a) * .6]], .012); lathe(p, mat.white, [[0, -1.16], [.6, -1.12], [.68, -1.05], [.64, -1.05], [.58, -1.08], [0, -1.11]]); const n = s < 0 ? 7 : 5; for (let i = 0; i < n; i++) { cyl(p, s < 0 ? mat.gold : mat.teal, .24, .07, (i % 2) * .02 + (s < 0 ? -.12 : .1), -1.05 + i * .078, .06); } if (s > 0) for (let i = 0; i < 3; i++) cyl(p, mat.teal, .2, .07, -.26, -1.05 + i * .078, -.2); return p; });
    const ty = ball(g, new THREE.MeshStandardMaterial({ color: '#dcf046', roughness: .9 }), .28, 2.7, .28, -1.3); torus(ty, mat.white, .275, .012).rotation.set(.8, .5, 0);
    cyl(hold, mat.gold, .24, .07, .1, 0, 0, 'z');
    return t => { const k = (t * .16) % 1, q = ease((k - .15) * 5) * (1 - ease((k - .7) * 5)), a = mix(-.12, 0, q) + sin(t * 2.2) * .02 * (1 - q); beam.rotation.z = a; pans.forEach((p, i) => { const s = i ? 1 : -1; p.position.set(s * 1.55 * cos(a), 2.6 + s * 1.55 * sin(a), 0); });
      return { p: [mix(.6, 1.12, q), mix(2.9, 2.32, q), mix(-1, -2.1, q)], phi: mix(-.3, -.7, q), roll: 0, grip: .25 }; };
  } },
{ id: 'neaumade', bg: '#3f7fe0', ink: '#ffffff', base: -1.6, cam: [3, 2.3, 7.4], look: [0, 1.65, -1.2], dark: .35,
  build(g, hold) {
    const a = group(g, .55, 0, -2.5); box(a, mat.lilac, 1.7, 3.5, 1.3, 0, 1.9, 0, .1); for (const x of [-.65, .65]) ball(a, mat.rubber, .1, x, .1, .45); box(a, mat.navy, 1.2, 1, .06, 0, 2.85, .64, .04);
    const fan = group(a, 0, 2.85, .7); for (let i = 0; i < 5; i++) { const b = group(fan); b.rotation.z = i / 5 * PI * 2; const v = box(b, mat.white, .14, .36, .02, 0, .22, 0, .01); v.rotation.y = .5; } cyl(fan, mat.white, .07, .06, 0, 0, 0, 'z'); torus(a, mat.white, .45, .03, 0, 2.85, .7);
    box(a, mat.navy, 1.2, .95, .05, 0, 1.55, .635, .04); cyl(a, mat.steel, .05, .3, 0, 1.92, .75, 'z'); cyl(a, mat.steel, .05, .16, 0, 1.86, .88); box(a, mat.white, 1.2, .08, .5, 0, .62, .75, .03);
    const pan = group(g, 2.8, 0, -2.7); cyl(pan, mat.dark, .06, 1.6, 0, .8, 0); const pl = group(pan, 0, 1.75, 0); pl.rotation.x = .75; box(pl, mat.white, 1.7, .06, 1.2); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) box(pl, mat.navy, .38, .03, .35, -.6 + i * .4, .035, -.38 + j * .38, 0);
    const drops = Array.from({ length: 7 }, () => { const d = ball(g, mat.water, .035); d.scale.y = 1.5; return d; }); const vap = Array.from({ length: 16 }, (_, i) => { const s = ball(g, mat.white, .035); s.castShadow = false; s.userData.a = i * 2.4; return s; });
    const G = group(hold, .1, 0, 0); const gl = lathe(G, mat.glass, [[0, -.3], [.19, -.3], [.24, .28], [.22, .28], [.175, -.27], [0, -.27]], .1, 0, 0); gl.castShadow = false; const w = cyl(G, mat.water, .18, .4, .1, -.26, 0, 'y', .21); w.geometry.translate(0, .2, 0); w.position.y = -.26;
    return t => { fan.rotation.z = -t * 7; const k = (t * .12) % 1; w.scale.y = max(.05, k < .85 ? k / .85 : (1 - k) / .15);
      drops.forEach((d, i) => { const q = (t * 1.3 + i / 7) % 1; d.position.set(.55, 1.76 - q * q * .55, -1.62); }); vap.forEach((s, i) => { const q = (t * .35 + i / 16) % 1, r = (1 - q) * 1.1; s.position.set(.55 + cos(s.userData.a) * r, 2.85 + sin(s.userData.a) * r * .9, -1.75 + (1 - q) * 1.3); s.scale.setScalar(sin(q * PI)); });
      return { p: [2.09, 1.2, -1.53], phi: 0, roll: 0, grip: .45 }; };
  } },
{ id: 'amje', bg: '#ffc83a', ink: DARK, base: -2.2, cam: [2.8, 2.8, 7.4], look: [.2, 1.6, -1.2],
  build(g, hold) {
    const lab = (t, w, x, y, z) => { const c = canvas(512, 160, (q) => { q.fillStyle = '#10292d'; q.font = `800 118px ${FONT}`; q.textAlign = 'center'; q.fillText(t, 256, 118); }); const s = screen(g, c, w, w * .3125, x, y, z); s.material.transparent = true; };
    const col = (x, n, m) => { for (let i = 0; i < n; i++) { box(g, m, 1.1, .56, 1.1, x, .28 + i * .6, -2.4, .05); } };
    col(-.2, 3, mat.white); col(1.5, 3, mat.teal); const top = box(g, mat.teal, 1.1, .56, 1.1, 1.5, 2.08, -2.4, .05); lab('Last year', 1, -.2, .9, -1.83); lab('€30,000', 1.05, -.2, 1.5, -1.83); lab('Projected', 1, 1.5, .9, -1.83); lab('+33%', 1.05, 1.5, 1.5, -1.83);
    box(g, mat.wood, .9, .6, .3, 3, .3, -1.6); tube(g, mat.dark, [[2.8, .6, -1.6], [2.85, .75, -1.6], [3.15, .75, -1.6], [3.2, .6, -1.6]], .03);
    return t => { const k = ease((sin(t * .7) + .7) * 1.1), x = mix(1.1, 1.5, k), y = mix(3.05, 2.1, k), z = mix(-1.6, -2.4, k); top.position.set(x, y, z); const d = Math.hypot(x + 2.2, z), r = Math.max(d - .72, .5) / d; return { p: [(x + 2.2) * r, y + .02, z * r], phi: 0, roll: 0, grip: 1 }; };
  } },
{ id: 'academics', bg: '#f3d9a6', ink: '#2b1a08', base: -2.7, cam: [3.3, 2.6, 8.2], look: [.3, 1.75, -1.5],
  build(g, hold) {
    const b = group(g, .9, 0, -3); for (let i = 0; i < 3; i++) box(b, mat.stone, 4.2 - i * .3, .16, 2.6 - i * .24, 0, .08 + i * .16, 0, .02); box(b, mat.stone, 3, 2, 1.4, 0, 1.45, -.3, .02); box(b, mat.tealDark, .7, 1.35, .05, 0, 1.15, .42, .02);
    for (const x of [-1.35, -.48, .48, 1.35]) { cyl(b, mat.white, .15, 1.75, x, 1.4, .8, 'y', .125); box(b, mat.stone, .42, .12, .42, x, .54, .8, .02); box(b, mat.stone, .42, .12, .42, x, 2.3, .8, .02); }
    box(b, mat.stone, 3.4, .24, 2.2, 0, 2.48, 0, .02); slab(b, mat.stone, [[-1.75, 2.62], [1.75, 2.62], [0, 3.25]], .5, 0, 0, .8, .02); cyl(b, mat.stone, .85, .4, 0, 2.8, -.35); 
    const dome = lathe(b, mat.roof, [[.92, 0], [.88, .25], [.72, .55], [.42, .8], [.1, .92], [.08, 1.15], [0, 1.2]], 0, 3, -.35); for (const x of [-2.6, 2.6]) { cyl(g, mat.stone, .3, .5, x + .9, .25, -1.4, 'y', .38); ball(g, new THREE.MeshStandardMaterial({ color: '#4c9a4a', roughness: .8 }), .48, x + .9, .85, -1.4); }
    const c = group(hold, .1, 0, 0); box(c, mat.navy, .8, .04, .8, .1, .16, 0, .01).rotation.y = .785; cyl(c, mat.navy, .3, .24, .1, .02, 0); tube(c, mat.gold, [[.1, .19, 0], [.62, .19, 0], [.62, -.18, 0]], .018); 
    return t => ({ p: [1.75 + sin(t * .7) * .15, 2.75 + sin(t * 1.4) * .12, -.6], phi: .1, roll: sin(t * 1.4) * .16, grip: .5 });
  } },
{ id: 'contact', bg: '#0d4a52', ink: '#f2fbf9', base: -.2, cam: [2.4, 2.1, 9.2], look: [0, 2.05, 0], dark: .45,
  build(g, hold, api) {
    box(g, mat.yellow, .3, 1.5, 1.6, 1.6, .75, 0, .05); for (let i = 0; i < 4; i++) { const s = box(g, mat.dark, .32, .16, 1.61, 1.6, .25 + i * .36, 0, 0); s.scale.set(1, 1, 1); } 
    const l = group(g, -2.6, 0, -1.6); cyl(l, mat.dark, .05, 3.6, 0, 1.8, 0); const bulb = ball(l, new THREE.MeshBasicMaterial({ color: '#ffe1a0' }), .22, 0, 3.7, 0); bulb.castShadow = false; const p = new THREE.PointLight('#ffd488', 30, 12, 1.6); p.position.set(0, 3.6, .5); l.add(p);
    return t => { const m = api.pointer; return { p: [.5 + sin(t * 2.6) * .85, 3.15 - abs(sin(t * 2.6)) * .15, 1.2], phi: 1.05, roll: sin(t * 2.6) * .4 + (m.active ? m.x * .2 : 0), grip: .9 }; };
  } }
];
