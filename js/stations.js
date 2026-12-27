// One entry per stop on the rail, in page order. Each builds its props at the origin and returns what the arm does there.
//   base  where the arm parks        cam / look  camera position and aim, relative to the stop
//   build(g, hold, api) -> tick(t, near) -> { p, phi, roll, grip } relative to the arm's base; things in `hold` ride in the gripper
import * as THREE from 'three';
import { mat, group, box, cyl, ball, torus, tube, slab, lathe, canvas, screen, line, FONT, ACCENT, INK } from './kit.js';

const { sin, cos, PI, min, max, floor, hypot } = Math, DOWN = -PI / 2 + .02;
const mix = (a, b, k) => a + (b - a) * k, ease = k => { k = min(max(k, 0), 1); return k * k * (3 - 2 * k); };
const bench = (g, w, d, h, x, z) => { box(g, mat.bench, w, .07, d, x, h - .035, z, .015); box(g, mat.alu, w - .06, .1, d - .06, x, h - .12, z, .01); for (const a of [-1, 1]) for (const b of [-1, 1]) { box(g, mat.alu, .09, h - .2, .09, x + a * (w / 2 - .1), (h - .17) / 2, z + b * (d / 2 - .1), .01); cyl(g, mat.black, .07, .03, x + a * (w / 2 - .1), .015, z + b * (d / 2 - .1)); } };
// Follow a list of [time, x, y, z] keys, easing between them.
const keys = (k, t) => { let i = 0; while (i < k.length - 2 && t >= k[i + 1][0]) i++; const a = k[i], b = k[i + 1], u = ease((t - a[0]) / (b[0] - a[0])); return [1, 2, 3].map(n => mix(a[n], b[n], u)); };
const flange = p => { const o = lathe(p, mat.steel, [[.07, -.12], [.13, -.12], [.13, 0], [.3, 0], [.3, .06], [.28, .08], [.16, .08], [.14, .16], [.07, .16], [.07, -.12]]); for (let i = 0; i < 6; i++) cyl(p, mat.black, .022, .012, cos(i * PI / 3) * .225, .082, sin(i * PI / 3) * .225, 'y', .022, 16); return o; };
const plate = (p, m = mat.steel, s = 1) => {           // the D-shaped engine cover with its four holes, lying flat
  const o = [[-.3, -.24], [.08, -.24]]; for (let i = 1; i < 12; i++) { const a = -PI / 2 + PI * i / 12; o.push([.08 + .24 * cos(a), .24 * sin(a)]); } o.push([.08, .24], [-.3, .24]);
  const g = group(p); g.scale.setScalar(s); slab(g, m, o, .05, 0, 0, 0, .012).rotation.x = -PI / 2; for (const [x, z] of [[-.24, -.18], [-.24, .18], [.12, -.18], [.12, .18]]) cyl(g, mat.black, .02, .08, x, 0, z, 'y', .02, 14); return g;
};
const idle = (x = 1.9, y = 2.35, z = .9) => (t, m) => ({ p: [x + sin(t * .5) * .16 + m.x * .25, y + sin(t * .7) * .1 + m.y * .2, z + cos(t * .5) * .12], phi: -.25 + sin(t * .4) * .1, roll: sin(t * .35) * .9 });
const hub = m => m.active ? m : { x: 0, y: 0 };

export const stations = [
{ id: 'home', base: -.35, cam: [2.6, 2.2, 8.2], look: [.55, 1.75, 0],
  build(g, hold, api) { const f = group(hold, .02, 0, 0); f.rotation.z = -PI / 2; flange(f); const go = idle(); return t => ({ ...go(t, hub(api.pointer)), grip: .55 }); } },

{ id: 'visual-inertial-odometry', base: -1.7, cam: [2.2, 3, 9], look: [.45, 1.75, -1.4],
  build(g) {
    // The room: plain blocks, with 64 landmarks on their faces, as many as the filter keeps.
    const rooms = [[-.9, -4, 1, 2.1, .8], [.6, -4.3, 1.3, 1.2, .8], [2.3, -4, 1, 2.6, .8], [3.5, -2.8, .8, 1.5, .8]], pts = [], P = (a, b) => { const q = sin(a * 91.7 + b * 47.3) * 4375.5; return q - floor(q); };
    for (const [x, z, w, h, d] of rooms) box(g, mat.pale, w, h, d, x, h / 2, z, .01);
    for (let i = 0; i < 64; i++) { const [x, z, w, h, d] = rooms[i % 4], top = i % 5 === 0; pts.push(new THREE.Vector3(x + (P(i, 1) - .5) * w * .9, top ? h : h * (.12 + P(i, 2) * .84), top ? z + (P(i, 3) - .5) * d * .9 : z + d / 2)); }
    const dot = new THREE.InstancedMesh(new THREE.SphereGeometry(.024, 10, 8), new THREE.MeshBasicMaterial({ color: ACCENT }), 64), M = new THREE.Matrix4(); pts.forEach((v, i) => dot.setMatrixAt(i, M.makeTranslation(v.x, v.y, v.z))); dot.frustumCulled = false; g.add(dot);
    const at = s => new THREE.Vector3(1 + 1.75 * sin(s), 2.1 + .5 * sin(2 * s + .6), -1.9 + .65 * cos(s) + .25 * sin(2 * s));
    line(g, Array.from({ length: 161 }, (_, i) => at(i / 160 * PI * 2).toArray()), '#7c8288', .45); const trail = line(g, [[0, 0, 0], [0, 0, 0]]), rays = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: ACCENT, transparent: true, opacity: .28 })); rays.frustumCulled = false; g.add(rays);
    const d = group(g), body = group(d); box(body, mat.black, .34, .09, .2, 0, 0, 0, .03); box(body, mat.shell, .24, .05, .15, 0, .065, 0, .02); cyl(body, mat.joint, .035, .05, .18, -.01, 0, 'x'); const props = [];
    for (const a of [1, 3, 5, 7]) { const x = cos(a * PI / 4) * .36, z = sin(a * PI / 4) * .36; tube(body, mat.black, [[0, 0, 0], [x, .01, z]], .017); cyl(body, mat.joint, .04, .07, x, .04, z); const r = cyl(body, new THREE.MeshBasicMaterial({ color: '#5b6066', transparent: true, opacity: .16, depthWrite: false }), .19, .004, x, .085, z, 'y', .19, 40); r.castShadow = false; const b = box(body, mat.black, .36, .008, .025, x, .085, z, 0); props.push(b); }
    d.scale.setScalar(1.25);
    return t => {
      const s = t * .42, p = at(s), v = at(s + .02).sub(p), n = at(s + .04).sub(at(s + .02)).sub(v); d.position.copy(p); d.rotation.y = Math.atan2(-v.z, v.x); body.rotation.set(max(min(n.z * 60, .3), -.3), 0, max(min(-v.length() * 5, 0), -.25)); props.forEach((b, i) => b.rotation.y = t * 38 * (i % 2 ? 1 : -1));
      trail.set(Array.from({ length: 70 }, (_, i) => at(s - (69 - i) * .035).toArray()));
      const near = pts.map(q => [q.distanceTo(p), q]).sort((a, b) => a[0] - b[0]).slice(0, 14); rays.geometry.setAttribute('position', new THREE.Float32BufferAttribute(near.flatMap(([, q]) => [p.x, p.y, p.z, q.x, q.y, q.z]), 3));
      const x = p.x + 1.7, y = p.y, z = p.z, r = hypot(x, z), k = min(1.75, r - .6) / r; return { p: [x * k, mix(1.9, y, .8), z * k], phi: Math.atan2(y - 1.9, r) * .6, grip: .5 };
    };
  } },

{ id: 'dual-arm-assembly', waits: true, base: -1, cam: [2.4, 3.3, 8.2], look: [.55, 1.35, -1.4],
  build(g, hold, api) {
    const H = .8, Z = -1.55; bench(g, 4.6, 2, H, .5, Z - .15);
    const second = api.makeArm(); second.root.scale.setScalar(.82); second.root.position.set(2.45, H, Z - .55); g.add(second.root);
    box(g, mat.foam, .2, 1, .85, .1, H + .5, Z, .02);
    const e = group(g, 1.15, H, Z + .1); box(e, mat.joint, .8, .07, .66, .02, .035, 0, .02); box(e, mat.alu, .58, .28, .5, 0, .2, 0, .05); lathe(e, mat.steel, [[.17, 0], [.21, 0], [.21, .06], [.17, .06]], 0, .33, 0); cyl(e, mat.black, .1, .02, 0, .345, 0);
    for (let i = 0; i < 7; i++) box(e, mat.steel, .025, .36, .44, .36 + i * .05, .24, 0, .008); cyl(e, mat.alu, .15, .4, .5, .24, 0, 'x'); cyl(e, mat.steel, .03, .26, -.18, .2, .32, 'z'); cyl(e, mat.steel, .03, .26, .1, .2, .32, 'z');
    // The cover goes to the engine and comes back by the same waypoints, always over the foam.
    const z = Z + .1, G = .07, A = [-.6, H + .03, z], B = [1.15, H + .41, z], top = H + 1.3, still = plate(g, mat.steel, .62), carried = group(hold, G, 0, 0); carried.rotation.z = PI / 2; plate(carried, mat.steel, .62);
    const up = q => [q[0], q[1] + .5, z], V = [-.48, top, z], W = [.75, top, z], T = [], K = []; let c = 0;
    for (const [d, q] of [[0, up(A)], [1, A], [.7, A], [1.3, V], [1.7, W], [1.2, B], [.7, B], [.8, up(B)], [1.2, up(B)], [.8, B], [.7, B], [1.2, W], [1.7, V], [1.3, A], [.7, A], [1, up(A)], [1, up(A)]]) { c += d; T.push(c); K.push([c, q[0], q[1] + G, q[2]]); }
    const way = [A, V, W, B]; line(g, way, ACCENT, .8); for (const w of way) ball(g, mat.accent, .03, ...w).castShadow = false;
    return t => { const k = t % c, go = k > T[2] - .15 && k < T[6] - .15, back = k > T[10] - .15 && k < T[14] - .15, on = go || back, p = keys(K, k), x = p[0] + 1; carried.visible = on; still.visible = !on; still.position.set(...(k > T[4] && k < T[12] ? B : A));
      second.follow({ p: [-.95 + sin(t * .5) * .06, 2.25 + sin(t * .7) * .04, 1.05], phi: -.95, grip: .5 }, 1);
      return { p: [x, p[1], p[2]], phi: -PI / 2, roll: Math.atan2(-p[2], x), grip: on || (k > T[1] + .25 && k < T[2]) || (k > T[9] + .25 && k < T[10]) ? .74 : 1, exact: true }; };
  } },

{ id: 'robot-chain', base: -1.6, cam: [2, 4.3, 7.8], look: [.35, .95, -1.5],
  build(g) {
    const H = .42, cx = .75, cz = -2.1, S = .7; box(g, mat.pale, 5, .06, 2.9, cx, H - .03, cz, .015); box(g, mat.alu, 4.8, .1, 2.7, cx, H - .11, cz, .01); for (const x of [-2, 0, 2]) for (const z of [-1, 1]) box(g, mat.alu, .09, H - .16, .09, cx + x, (H - .16) / 2, cz + z * 1.2, .01);
    const post = (x, z) => { cyl(g, mat.joint, .07, .5, x, H + .25, z); cyl(g, mat.black, .11, .02, x, H + .01, z); }; post(cx - .5, cz); post(cx + .5, cz);
    const pow = v => Math.sign(v) * Math.abs(v) ** .7, path = s => [cx + 2 * pow(sin(s)), cz + pow(cos(s))]; line(g, Array.from({ length: 121 }, (_, i) => { const p = path(i / 120 * PI * 2); return [p[0], H + .006, p[1]]; }), '#7c8288', .5); const trail = line(g, [[0, 0, 0], [0, 0, 0]]);
    const bots = [0, 1, 2].map(i => { const b = group(g, 0, H, 0); cyl(b, i ? mat.shell : mat.accent, .17, .13, 0, .1, 0, 'y', .165, 48); cyl(b, mat.black, .172, .03, 0, .05, 0, 'y', .172, 48); cyl(b, mat.joint, .06, .06, 0, .2, 0); cyl(b, mat.steel, .025, .1, 0, .26, 0); return b; });
    const rods = [0, 1].map(() => cyl(g, mat.steel, .022, S, 0, 0, 0, 'x', .022, 16));
    return t => {
      // Each follower is dragged at a fixed distance, so the chain bends the way linked rods do.
      const s = t * .32, q = [path(s - 4), path(s - 4.4), path(s - 4.8)]; for (let i = 0; i <= 90; i++) { q[0] = path(s - 4 + i / 90 * 4); for (const n of [1, 2]) { const [x, z] = q[n - 1], dx = q[n][0] - x, dz = q[n][1] - z, d = hypot(dx, dz) || 1; q[n] = [x + dx / d * S, z + dz / d * S]; } }
      bots.forEach((b, i) => b.position.set(q[i][0], H, q[i][1])); rods.forEach((r, i) => { const [a, b] = [q[i], q[i + 1]]; r.position.set((a[0] + b[0]) / 2, H + .28, (a[1] + b[1]) / 2); r.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); });
      trail.set(Array.from({ length: 60 }, (_, i) => { const p = path(s - (59 - i) * .035); return [p[0], H + .012, p[1]]; }));
      const x = mix(.3, q[0][0], .3) + 1.6, z = mix(cz, q[0][1], .3) + .55; return { p: [x, 1.6, z], phi: DOWN + .12, roll: 0, grip: .45 };
    };
  } },

{ id: 'capstone-dsrl', waits: true, base: -.95, cam: [2.3, 3.1, 7.6], look: [.45, 1.3, -1.3],
  build(g, hold) {
    const H = .8, Z = -1.6, y = H + .1; bench(g, 4.3, 1.9, H, .55, Z);
    const pad = [1.3, Z]; box(g, mat.white, .62, .016, .62, pad[0], H + .008, pad[1], .004); for (const s of [-1, 1]) { box(g, mat.accent, .62, .004, .025, pad[0], H + .018, pad[1] + s * .295, 0); box(g, mat.accent, .025, .004, .62, pad[0] + s * .295, H + .018, pad[1], 0); }
    const cube = box(g, mat.accent, .2, .2, .2, 0, y, 0, .018), held = box(hold, mat.accent, .2, .2, .2, .095, 0, 0, .018);
    // Starting distances of the study, from 12 to 42 cm, drawn at a larger scale. After each success the arm resets the cube.
    const D = [.27, .39, .15, .33, .42, .21], start = n => { const d = D[n % 6] * 4.6, a = PI + sin(n * 2.4) * .28; return [pad[0] + cos(a) * d, pad[1] - sin(a) * d]; };
    const reach = line(g, [[0, 0, 0], [0, 0, 0]], '#d9dcde'), up = .5, L = 11, part = (k, a, b) => ease(Math.min(1, Math.max(0, (k - a) / (b - a))));
    // One smooth arch per transfer: straight up, across, straight down.
    const arch = (k, a, b) => { const u = (k - a) / (b - a); return [part(u, .16, .84), Math.min(part(u, 0, .36), part(1 - u, 0, .36))]; };
    return t => {
      const n = floor(t / L), k = t % L, s = start(n), e = start(n + 1), [go, h1] = arch(k, 1.4, 4), [back, h2] = arch(k, 7.4, 9.7);
      const on = (k > 1.3 && k < 4.15) || (k > 7.3 && k < 9.85), shut = (k > .85 && k < 4.15) || (k > 6.85 && k < 9.85), l = k < 7.3 ? s : e, c = k <= 1.3 ? s : k < 9 ? pad : e;
      const q = k < 5.8 ? [0, 1].map(i => mix(s[i], pad[i], go)) : [0, 1].map(i => mix(pad[i], e[i], back));
      const h = k < 1.4 ? 1 - part(k, 0, .8) : k < 4 ? h1 : k < 5.8 ? part(k, 4.5, 5.3) : k < 7.4 ? 1 - part(k, 6, 6.8) : k < 9.7 ? h2 : part(k, 10.2, L);
      held.visible = on; cube.visible = !on; cube.position.set(c[0], y, c[1]); reach.set([[l[0], H + .004, l[1]], [pad[0], H + .004, pad[1]]]);
      const x = q[0] + .95; return { p: [x, y + .095 + h * up, q[1]], phi: -PI / 2, roll: Math.atan2(-q[1], x), grip: shut ? .43 : .95, exact: true };
    };
  } },

{ id: 'les-companions', base: -.3, cam: [4.2, 2.6, 7.8], look: [.45, 1.7, -1.1],
  build(g, hold) {
    const W = 5, H = 3.2, Z = -2.65, c = canvas(1000, 640, (x, w, h) => { x.fillStyle = '#9b9ea1'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8b8e92'; x.lineWidth = 3; for (let r = 0; r <= 8; r++) { x.strokeRect(-5, r * 80, w + 10, 80); for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(i * 200 + (r % 2) * 100, r * 80); x.lineTo(i * 200 + (r % 2) * 100, r * 80 + 80); x.stroke(); } } });
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: c.tex, roughness: .95 })); wall.position.set(.2, H / 2 + .1, Z + .101); wall.receiveShadow = true; g.add(wall);
    box(g, mat.plaster, W, H, .2, .2, H / 2 + .1, Z, .005); box(g, mat.alu, W + .3, .1, .6, .2, .05, Z, .01);
    box(hold, mat.steel, .02, .3, .95, .1, 0, 0, .004); box(hold, mat.joint, .1, .1, .5, .04, 0, 0, .02);
    let last = -1;
    return (t, near) => {
      const T = (t * .2) % 6, row = min(floor(T), 5), k = T - row, dir = row % 2 ? -1 : 1, on = T < 5.98;
      const x = dir * mix(-1.75, 1.75, ease(k)), y = 2.9 - row * .45;
      if (near && (t - last > .02 || t < last)) { last = t; c.redraw((q, w, h) => { q.fillStyle = 'rgba(238,238,235,.45)'; const u = (x - .2 + W / 2) / W * w, v = (1 - (y - .1) / H) * h; q.fillRect(u - 95, v - 47, 190, 94); }); }
      return { p: [x + .3, y - .2, on ? Z + .27 : -1.7], phi: 0, grip: .1 };
    };
  } },

{ id: 'so-101', base: -1.35, cam: [1.5, 2.7, 8.4], look: [.5, 1.7, -.6],
  build(g, hold, api) {
    const lead = api.makeArm(), S = .72; lead.root.scale.setScalar(S); lead.root.position.set(1.75, .6, -1.3); g.add(lead.root); box(g, mat.alu, .95, .56, .95, 1.75, .28, -1.3, .01); box(g, mat.bench, 1.05, .05, 1.05, 1.75, .575, -1.3, .01);
    const c = canvas(1024, 512), s = group(g, .1, 2.95, -3.4); box(s, mat.joint, 4.1, 2.1, .06, 0, 0, 0, .02); screen(s, c, 4, 2, 0, 0, .035); for (const x of [-1.5, 1.5]) { box(g, mat.alu, .08, 2.1, .08, .1 + x, 1.05, -3.45, .01); box(g, mat.alu, .4, .04, .5, .1 + x, .02, -3.45, .01); }
    const names = ['yaw', 'a', 'b', 'c', 'roll', 'grip'], label = ['base', 'shoulder', 'elbow', 'wrist', 'roll', 'gripper'], log = [], past = []; let last = -1;
    return t => {
      const m = api.pointer, aim = m.active ? { p: [mix(-.9, 1.9, (m.x + 1) / 2), 2.2 + m.y * 1.05, 1.7], phi: m.y * .4, roll: m.x * .5, grip: .5 } : { p: [.55 + sin(t * .8) * 1.05, 2.25 + sin(t * 1.25) * .6, 1.7], phi: sin(t * 1.25) * .3, roll: sin(t * .6) * .5, grip: .5 + sin(t * 1.7) * .4 };
      lead.follow(aim, .16); past.push([t, aim]); while (past.length > 2 && t - past[1][0] > .4) past.shift();
      if (t - last > .05 || t < last) { last = t; log.push(names.map(k => lead.q[k])); if (log.length > 130) log.shift();
        c.redraw((x, w, h) => { x.fillStyle = '#fbfbfa'; x.fillRect(0, 0, w, h); x.lineJoin = 'round'; x.font = `34px ${FONT}`;
          names.forEach((k, n) => { const y0 = 62 + n * 78; x.fillStyle = INK; x.fillText(label[n], 36, y0 + 10); x.lineWidth = 1.5; x.strokeStyle = '#d3d6d9'; x.beginPath(); x.moveTo(200, y0); x.lineTo(w - 36, y0); x.stroke(); x.lineWidth = 3.5; x.strokeStyle = ACCENT; x.beginPath(); const v = log.map(l => l[n]), av = v.reduce((a, b) => a + b, 0) / v.length; v.forEach((q, i) => x.lineTo(200 + i / 129 * (w - 236), y0 - min(max((q - av) * 34, -34), 34))); x.stroke(); }); }); }
      return past[0][1];
    };
  } },

{ id: 'hackathon', base: -.85, cam: [2.9, 4.1, 7.1], look: [.45, 1.25, -1.2],
  build(g, hold, api) {
    const H = .86; bench(g, 4.2, 1.9, H, .3, -1.65);
    const B = [.2, -1.6], s = .5, cell = i => [B[0] + (i % 3 - 1) * s, H + .05, B[1] + (floor(i / 3) - 1) * s], cells = [];
    box(g, mat.white, 1.62, .04, 1.62, B[0], H + .02, B[1], .01); for (const k of [-.5, .5]) { box(g, mat.black, .016, .006, 1.44, B[0] + k * s, H + .042, B[1], 0); box(g, mat.black, 1.44, .006, .016, B[0], H + .042, B[1] + k * s, 0); }
    const O = p => { const o = torus(p, mat.accent, .125, .036); o.rotation.x = PI / 2; return o; }, X = p => { const x = group(p); for (const r of [1, -1]) box(x, mat.black, .36, .06, .065, 0, 0, 0, .01).rotation.y = r * PI / 4; return x; };
    for (let i = 0; i < 9; i++) {
      const [x, y, z] = cell(i), hit = new THREE.Mesh(new THREE.BoxGeometry(s, .12, s), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(x, y + .05, z); hit.userData.cell = i; g.add(hit);
      const o = O(g), k = X(g); o.position.set(x, y + .035, z); k.position.set(x, y + .03, z); o.visible = k.visible = false; cells.push({ hit, o, k });
    }
    const tray = [-1.15, H + .06, -1.4]; box(g, mat.alu, .5, .05, 1, tray[0], H + .025, tray[2], .01); for (let i = 0; i < 3; i++) O(g).position.set(tray[0], H + .086, tray[2] - .32 + i * .32);
    const carried = O(hold); carried.rotation.set(0, PI / 2, 0); carried.position.x = .02; carried.visible = false; api.game.hits = cells.map(c => c.hit);
    return t => {
      const G = api.game; if (G.move && G.start == null) G.start = t;
      cells.forEach((c, i) => { c.k.visible = G.board[i] === 'X'; c.o.visible = G.board[i] === 'O' && !(G.move && G.move.cell === i && t - G.start < 2.7); });
      const off = (p, up) => [p[0] + .85, p[1] + up, p[2]]; carried.visible = false;
      if (G.move) {
        const e = t - G.start, to = cell(G.move.cell), up = .55, down = .08, a = tray, p = keys([[0, a, up], [.6, a, up], [1, a, down], [1.2, a, down], [1.55, a, up], [2.2, to, up], [2.6, to, down], [2.75, to, down], [3.2, to, up]].map(([s, q, h]) => [s, ...off(q, h)]), Math.min(e, 3.2));
        carried.visible = e > 1.1 && e < 2.7; if (e > 3.4) { G.start = null; G.done(); }
        return { p, phi: DOWN, roll: Math.atan2(-p[2], p[0]), grip: e > .9 && e < 2.7 ? .8 : 1, exact: true };
      }
      return { p: [1 + sin(t * .6) * .25, 1.7, -1.6 + cos(t * .6) * .2], phi: DOWN + .05, grip: .5 };
    };
  } },

{ id: 'formula-student', base: -2.3, cam: [1.9, 3, 8.8], look: [-.05, 1.05, -1.6],
  build(g, hold, api) {
    const c = group(g, .85, 0, -3), R = .5, T = (...p) => tube(c, mat.joint, p, .032);
    const wheel = p => { const w = group(p); const tyre = lathe(w, mat.rubber, [[.3, -.15], [.44, -.17], [.49, -.13], [.5, 0], [.49, .13], [.44, .17], [.3, .15]]); tyre.rotation.x = PI / 2; const rim = lathe(w, mat.alu, [[.3, -.15], [.27, -.13], [.27, .1], [.3, .15]]); rim.rotation.x = PI / 2; for (let i = 0; i < 5; i++) { const s = group(w); s.rotation.z = i / 5 * PI * 2; box(s, mat.alu, .07, .25, .04, 0, .15, .08, .01); } cyl(w, mat.steel, .06, .12, 0, 0, .06, 'z'); return w; };
    for (const x of [-1.75, 1.7]) for (const z of [-1, 1]) if (!(x < 0 && z > 0)) { const w = wheel(c); w.position.set(x, R, z * 1.05); if (z < 0) w.rotation.y = PI; }
    cyl(c, mat.steel, .06, .3, -1.75, R, .92, 'z'); cyl(c, mat.steel, .2, .02, -1.75, R, .84, 'z');
    for (const z of [-.36, .36]) { T([-2.2, .35, z * .6], [-1.1, .3, z], [.4, .3, z * 1.25], [1.7, .4, z]); T([-2.2, .62, z * .6], [-1.1, .78, z], [-.35, .85, z * 1.2], [.55, .72, z * 1.3], [1.7, .85, z]); T([-2.2, .35, z * .6], [-2.2, .62, z * .6], [-1.1, .3, z], [-1.1, .78, z]); T([-1.1, .3, z], [-.35, .85, z * 1.2], [.4, .3, z * 1.25], [.55, .72, z * 1.3], [1.7, .4, z], [1.7, .85, z]); for (const x of [-1.75, 1.7]) { T([x - .2, .42, z], [x, .4, z * 2.4]); T([x + .2, .42, z], [x, .4, z * 2.4]); T([x, .72, z], [x, .62, z * 2.4]); } }
    for (const [x, y, w] of [[-2.2, .35, .22], [-2.2, .62, .22], [-1.1, .3, .36], [.4, .3, .45], [1.7, .4, .36], [1.7, .85, .36]]) T([x, y, -w], [x, y, w]);
    T([-.35, .85, -.43], [-.32, 1.15, -.3], [-.32, 1.15, .3], [-.35, .85, .43]); T([.5, .3, -.45], [.55, 1.1, -.36], [.6, 1.55, -.2], [.6, 1.55, .2], [.55, 1.1, .36], [.5, .3, .45]); for (const z of [-.25, .25]) T([.6, 1.4, z], [1.6, .85, z]);
    box(c, mat.alu, .62, .36, .46, 1.15, .52, 0, .03); for (let i = 0; i < 6; i++) box(c, mat.steel, .42, .014, .4, 1.1, .74 + i * .045, 0, 0); cyl(c, mat.alu, .16, .1, 1.2, .52, .28, 'z'); box(c, mat.black, .1, .72, .44, .48, .66, 0, .04).rotation.z = -.2; box(c, mat.black, .5, .06, .44, .15, .34, 0, .02); const sw = torus(c, mat.black, .14, .02, -.25, .98, 0); sw.rotation.y = PI / 2 - .2;
    box(c, mat.accent, .06, .26, .1, -1.55, .5, .1, .01).rotation.z = -.2; box(c, mat.accent, .06, .26, .1, -1.55, .5, -.1, .01).rotation.z = -.2;      // brake and throttle pedals
    const h = group(hold, .2), w = wheel(h);
    return t => { const k = ease((sin(t * .7) + .75) * 1.1); h.rotation.y = -api.arm.q.yaw; w.rotation.z = k > .95 ? -t * 2 : 0; return { p: [mix(1.05, 1.3, k), mix(1.35, .5, k), mix(-1.1, -1.76, k)], phi: 0, grip: .4 }; };
  } },

{ id: 'earlier-work', base: -.8, cam: [2.9, 2.9, 7.8], look: [.6, 1.25, -1.1],
  build(g, hold) {
    // Three parts from the projects in the list: a glider wing section, a finned cylinder and a cast ring.
    const H = .8; bench(g, 3.6, 1.6, H, 1, -1.9);
    const n = 24, up = [], lo = []; for (let i = 0; i <= n; i++) { const x = i / n, th = .6 * (.2969 * Math.sqrt(x) - .126 * x - .3516 * x * x + .2843 * x ** 3 - .1015 * x ** 4), cm = .14 * x * (1 - x); up.push([x * 1.5, (cm + th) * 1.5]); lo.unshift([x * 1.5, (cm - th * .7) * 1.5]); }
    for (let i = 0; i < 5; i++) slab(g, mat.shell, [...up, ...lo.slice(1, -1)], .02, .95, H + .16, -2.45 + i * .26, .004); for (const [x, y] of [[1.35, .27], [1.95, .25]]) cyl(g, mat.steel, .035, 1.3, x, H + y, -1.93, 'z');
    const e = group(g, .35, H, -1.7); cyl(e, mat.alu, .16, .5, 0, .25, 0); for (let i = 0; i < 8; i++) cyl(e, mat.steel, .26, .016, 0, .12 + i * .048, 0, 'y', .26, 40); box(e, mat.alu, .44, .05, .44, 0, .025, 0, .01);
    lathe(g, mat.steel, [[0, .02], [.2, .02], [.24, 0], [.28, .02], [.24, .13], [.19, .14], [.15, .07], [0, .06]], -.3, H, -1.55);
    return t => ({ p: [1.25 + sin(t * .5) * .55, 1.8 + sin(t * .8) * .06, -1.75], phi: DOWN + .06, grip: .5 });
  } },

{ id: 'education', base: -.2, cam: [2.6, 2.3, 8.6], look: [.55, 1.75, 0],
  build(g, hold, api) { const go = idle(1.7, 2.6, 1.1); return t => ({ ...go(t, hub(api.pointer)), grip: .4 }); } },

{ id: 'contact', base: -.5, cam: [2.4, 2.1, 8.4], look: [.6, 1.7, 0],
  build(g, hold, api) {
    const s = group(g, 2.2, 0, 0); box(s, mat.joint, .16, .62, 1.05, 0, .31, 0, .01); for (const z of [-.3, .3]) { cyl(s, mat.black, .09, .16, -.15, .42, z, 'x'); cyl(s, mat.steel, .05, .1, -.05, .42, z, 'x'); }      // the end of the rail
    return t => { const m = hub(api.pointer); return { p: [1.25 + m.x * .3, 1.75 + sin(t * .9) * .05 + m.y * .2, 1.75], phi: -.12, roll: PI / 2, grip: .6 + sin(t * .9) * .25 }; };
  } }
];
