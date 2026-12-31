// One entry per stop on the rail, in page order. Each builds its props at the origin and returns what the arm does there.
//   side  how far the view slides right on a phone
//   base  where the arm parks        cam / look  camera position and aim, relative to the stop
//   build(g, hold, api) -> tick(t, near) -> { p, phi, roll, grip } relative to the arm's base; things in `hold` ride in the gripper
import * as THREE from 'three';
import { mat, group, box, cyl, ball, torus, tube, slab, lathe, canvas, screen, line, tag, FONT, ACCENT, INK } from './kit.js';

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

// Two runs of the group's simulation, read from its own video: leader x and distance travelled, then the angle of each rod. Both rods have the same length.
const RUNS = {
  none: [[0.812,0.0,3.141,3.141],[0.812,0.104,3.105,3.136],[0.812,0.228,3.077,3.136],[0.812,0.348,3.074,3.139],[0.812,0.472,3.069,3.144],[0.812,0.595,3.067,3.142],[0.812,0.719,3.064,3.146],[0.812,0.841,3.064,3.146],[0.812,0.963,3.062,3.15],[0.812,1.088,3.059,3.151],[0.812,1.21,3.059,3.147],[0.812,1.334,3.055,3.151],[0.812,1.454,3.058,3.148],[0.812,1.578,3.054,3.153],[0.812,1.699,3.059,3.144],[0.804,1.819,3.055,3.118],[0.797,1.885,3.054,3.094]],
  slot: [[0.812,0.0,3.141,3.141],[0.812,0.104,3.105,3.136],[0.812,0.228,3.077,3.136],[0.812,0.348,3.074,3.139],[0.812,0.472,3.069,3.144],[0.812,0.595,3.067,3.142],[0.812,0.719,3.064,3.146],[0.812,0.841,3.064,3.146],[0.812,0.963,3.064,3.146],[0.812,1.088,3.059,3.151],[0.812,1.21,3.059,3.147],[0.812,1.334,3.055,3.151],[0.812,1.454,3.058,3.148],[0.812,1.578,3.054,3.153],[0.824,1.69,3.062,3.146],[0.858,1.779,3.079,3.087],[0.87,1.862,3.088,2.973],[0.864,1.96,3.067,2.851],[0.853,2.076,3.021,2.739],[0.844,2.201,2.957,2.621],[0.84,2.288,2.915,2.508],[0.841,2.306,2.914,2.468],[0.841,2.306,2.919,2.461]]
};

export const stations = [
{ id: 'home', base: -.35, cam: [2.6, 2.2, 8.2], look: [.55, 1.75, 0],
  build(g, hold, api) { const f = group(hold, .02, 0, 0); f.rotation.z = -PI / 2; flange(f); const go = idle(); return t => ({ ...go(t, hub(api.pointer)), grip: .55 }); } },

{ id: 'capstone-dsrl', waits: true, base: -.7, cam: [2.3, 3.1, 7.6], look: [.45, 1.3, -1.3],
  build(g, hold) {
    const H = .8, Z = -1.6, y = H + .1; bench(g, 4.3, 1.9, H, .55, Z);
    const pad = [1.2, Z]; box(g, mat.white, .62, .016, .62, pad[0], H + .008, pad[1], .004); for (const s of [-1, 1]) { box(g, mat.accent, .62, .004, .025, pad[0], H + .018, pad[1] + s * .295, 0); box(g, mat.accent, .025, .004, .62, pad[0] + s * .295, H + .018, pad[1], 0); }
    const cube = box(g, mat.accent, .2, .2, .2, 0, y, 0, .018), held = box(hold, mat.accent, .2, .2, .2, .095, 0, 0, .018);
    // Starting distances of the study, from 12 to 42 cm, drawn at a larger scale. After each success the arm resets the cube.
    const D = [.27, .39, .15, .33, .42, .21], start = n => { const d = D[n % 6] * 3.9, a = PI + sin(n * 2.4) * .28; return [pad[0] + cos(a) * d, pad[1] - sin(a) * d]; };
    const reach = line(g, [[0, 0, 0], [0, 0, 0]], '#d9dcde'), up = .5, L = 11, part = (k, a, b) => ease(Math.min(1, Math.max(0, (k - a) / (b - a))));
    // One smooth arch per transfer: straight up, across, straight down.
    const arch = (k, a, b) => { const u = (k - a) / (b - a); return [part(u, .16, .84), Math.min(part(u, 0, .36), part(1 - u, 0, .36))]; };
    return t => {
      const n = floor(t / L), k = t % L, s = start(n), e = start(n + 1), [go, h1] = arch(k, 1.4, 4), [back, h2] = arch(k, 7.4, 9.7);
      const on = (k > 1.3 && k < 4.15) || (k > 7.3 && k < 9.85), shut = (k > .85 && k < 4.15) || (k > 6.85 && k < 9.85), l = k < 7.3 ? s : e, c = k <= 1.3 ? s : k < 9 ? pad : e;
      const q = k < 5.8 ? [0, 1].map(i => mix(s[i], pad[i], go)) : [0, 1].map(i => mix(pad[i], e[i], back));
      const h = k < 1.4 ? 1 - part(k, 0, .8) : k < 4 ? h1 : k < 5.8 ? part(k, 4.5, 5.3) : k < 7.4 ? 1 - part(k, 6, 6.8) : k < 9.7 ? h2 : part(k, 10.2, L);
      held.visible = on; cube.visible = !on; cube.position.set(c[0], y, c[1]); reach.set([[l[0], H + .004, l[1]], [pad[0], H + .004, pad[1]]]);
      const x = q[0] + .7; return { p: [x, y + .095 + h * up, q[1]], phi: -PI / 2, roll: Math.atan2(-q[1], x), grip: shut ? .43 : .95, exact: true };
    };
  } },

{ id: 'visual-inertial-odometry', waits: true, side: .8, base: -1.9, cam: [2.1, 4.9, 8.4], look: [.42, 1.4, -1.7],
  build(root) {
    // A drone crosses a building where GPS does not reach. Two estimates of its path start together:
    // inertial sensing alone drifts away, and the one corrected by the camera stays on the real path.
    const SHIFT = -.3, g = group(root, SHIFT), DRIFT = '#b5562b', X0 = .1, X1 = 3.75, Z0 = -3.9, Z1 = -1, TOP = 2.35, v3 = (x, y, z) => new THREE.Vector3(x, y, z);
    box(g, mat.pale, X1 - X0, .05, Z1 - Z0, (X0 + X1) / 2, .025, (Z0 + Z1) / 2, .01);
    for (const x of [X0, X1]) for (const z of [Z0, Z1]) box(g, mat.joint, .05, TOP, .05, x, TOP / 2, z, .005);
    for (const z of [Z0, Z1]) box(g, mat.joint, X1 - X0, .05, .05, (X0 + X1) / 2, TOP, z, .005); for (const x of [X0, X1]) box(g, mat.joint, .05, .05, Z1 - Z0, x, TOP, (Z0 + Z1) / 2, .005);
    const glass = (o, c = '#8fa3b8') => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
    box(g, glass(.13), X1 - X0, .02, Z1 - Z0, (X0 + X1) / 2, TOP + .02, (Z0 + Z1) / 2, 0).castShadow = false;
    const posts = [[1.55, -2.62], [2.78, -2.3]], wall = box(g, mat.white, X1 - X0, 1.5, .05, (X0 + X1) / 2, .75, Z0, .005); wall.castShadow = false;
    for (const [x, z] of posts) box(g, mat.shell, .3, 1.7, .3, x, .85, z, .01);

    // Marks the camera can recognise, on the wall and on the posts. They turn blue while they are in view.
    const rnd = (a, b) => { const q = sin(a * 91.7 + b * 47.3) * 4375.5; return q - floor(q); }, marks = [];
    for (let i = 0; i < 26; i++) marks.push([mix(X0 + .2, X1 - .2, (i + rnd(i, 1)) / 26), .2 + rnd(i, 2) * 1.2, Z0 + .03, 0]);
    for (const [x, z] of posts) for (let i = 0; i < 8; i++) marks.push([x + (rnd(i, x) - .5) * .2, .25 + i * .18, z + .155, 0], [x - .155, .3 + i * .17, z + (rnd(i, z) - .5) * .2, PI / 2]);
    const cross = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-.04, 0, 0, .04, 0, 0, 0, -.04, 0, 0, .04, 0], 3)), off = new THREE.LineBasicMaterial({ color: '#7f868d' }), seen = new THREE.LineBasicMaterial({ color: ACCENT });
    const spots = marks.map(([x, y, z, r]) => { const o = new THREE.LineSegments(cross, off); o.position.set(x, y, z); o.rotation.y = r; g.add(o); return o; });

    // The satellite signal stops at the roof.
    const sat = group(g, 3, 3.5, -2.7); sat.rotation.set(.3, -.5, .25); box(sat, mat.steel, .2, .2, .26, 0, 0, 0, .02); for (const x of [-1, 1]) { box(sat, mat.accent, .42, .012, .2, x * .36, 0, 0, 0); } cyl(sat, mat.shell, .1, .04, 0, -.13, 0, 'y', .03);
    for (let i = 0; i < 9; i++) { const k = i / 9; tube(g, mat.grey, [[mix(2.95, 2.5, k), mix(3.25, TOP + .06, k), -2.6], [mix(2.95, 2.5, k + .06), mix(3.25, TOP + .06, k + .06), -2.6]], .011); }
    for (const r of [1, -1]) box(g, new THREE.MeshBasicMaterial({ color: DRIFT }), .26, .035, .035, 2.5, TOP + .06, -2.6, 0).rotation.z = r * PI / 4;

    const label = (text, color) => tag(g, text, color);
    label('no GPS indoors', INK).position.set(1.45, TOP + .3, -2.6);
    const nameA = label('camera + inertial', ACCENT), nameB = label('inertial only', DRIFT);

    const curve = new THREE.CatmullRomCurve3([v3(.55, .95, -3.1), v3(.75, 1.15, -2.2), v3(1.55, 1.25, -1.7), v3(2.15, 1.2, -2.35), v3(2.65, 1.25, -3.15), v3(3.32, 1.15, -2.6), v3(3.2, .5, -1.55)]), N = 150;
    const real = curve.getSpacedPoints(N), drift = real.map((p, i) => { const k = i / N; return p.clone().add(v3(-.95 * k ** 2.6, .62 * k * k, .25 * k * k)); });
    // The camera pulls the estimate back again and again, so its error stays small.
    const kept = real.map((p, i) => { const k = i / N * 9, e = .025 + .03 * (k - floor(k)); return p.clone().add(v3(sin(i * .05) * e, e * .6, cos(i * .04) * e)); });
    const path = (color, r, opacity = 1) => { const m = new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity }); return pts => { const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N * 2, r, 6), m); g.add(o); const full = o.geometry.index.count; return k => o.geometry.setDrawRange(0, floor(full * k / 36) * 36); }; };
    path('#4a5057', .011)(real); const showA = path(ACCENT, .02)(kept), showB = path(DRIFT, .02)(drift);
    for (const [p, m] of [[real[0], mat.black], [real[N], mat.black]]) { cyl(g, m, .24, .02, p.x, .06, p.z, 'y', .24, 40); cyl(g, mat.white, .2, .022, p.x, .062, p.z, 'y', .2, 40); }

    const drone = () => { const d = group(g), props = []; d.scale.setScalar(.64); box(d, mat.black, .34, .09, .2, 0, 0, 0, .03); box(d, mat.shell, .24, .05, .15, 0, .065, 0, .02); cyl(d, mat.joint, .035, .05, .18, -.01, 0, 'x');
      for (const a of [1, 3, 5, 7]) { const x = cos(a * PI / 4) * .36, z = sin(a * PI / 4) * .36; tube(d, mat.black, [[0, 0, 0], [x, .01, z]], .017); cyl(d, mat.joint, .04, .07, x, .04, z); cyl(d, glass(.16, '#5b6066'), .19, .004, x, .085, z, 'y', .19, 40).castShadow = false; props.push(box(d, mat.black, .36, .008, .025, x, .085, z, 0)); } return { d, props }; };
    const { d, props } = drone(), ghost = drone(); const gm = glass(.55, DRIFT); ghost.d.traverse(o => { if (o.isMesh) { o.material = gm; o.castShadow = false; } });
    const cloud = ball(g, glass(.1, DRIFT), 1); cloud.castShadow = false;
    const FAR = 1.25, HX = .5, HY = .34, fan = new THREE.BufferGeometry(); fan.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, FAR, HY, HX, FAR, HY, -HX, FAR, -HY, -HX, FAR, -HY, HX], 3)); fan.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1]);
    const eye = new THREE.Mesh(fan, glass(.12, ACCENT)); d.add(eye); eye.scale.setScalar(1 / .64); eye.add(new THREE.LineSegments(new THREE.EdgesGeometry(fan), new THREE.LineBasicMaterial({ color: ACCENT, transparent: true, opacity: .35 })));

    const FLY = 11, LOOP = 15.5, spot = (a, k) => { const i = min(k * N, N - 1e-3), n = floor(i); return a[n].clone().lerp(a[n + 1], i - n); };
    let turn = null, before = 0; const local = v3();
    return t => {
      const c = t % LOOP, raw = min(max((c - 1) / FLY, 0), 1), k = raw + sin(raw * PI * 2) * -.045, p = spot(real, k), q = spot(drift, k), ahead = curve.getTangentAt(min(k + .02, 1));
      const yaw = Math.atan2(-ahead.z, ahead.x); if (turn === null || c < before) turn = yaw; turn += Math.atan2(sin(yaw - turn), cos(yaw - turn)) * .12; before = c;
      const moving = sin(raw * PI); d.position.copy(p); d.rotation.set(0, turn, -.16 * moving); ghost.d.position.copy(q); ghost.d.rotation.copy(d.rotation); for (const l of [props, ghost.props]) l.forEach((b, i) => b.rotation.y = t * 38 * (i % 2 ? 1 : -1));
      showA(k); showB(k); const away = p.distanceTo(q); ghost.d.visible = cloud.visible = nameB.visible = away > .16; cloud.position.copy(q); cloud.scale.setScalar(.12 + away * .38);
      nameA.position.set(p.x - .1, p.y - .36, p.z); nameB.position.set(q.x, q.y + .42, q.z); nameA.visible = c > 1.4;
      d.updateMatrixWorld(true); for (const o of spots) { o.getWorldPosition(local); eye.worldToLocal(local); const f = local.x / FAR; o.material = f > .05 && f < 1.15 && Math.abs(local.y) < HY * f && Math.abs(local.z) < HX * f ? seen : off; }
      const x = p.x + SHIFT + 1.9, r = hypot(x, p.z), m = 1.62 / r; return { p: [x * m, 2.5, p.z * m], phi: -.25, grip: .5 };
    };
  } },

{ id: 'dual-arm-assembly', waits: true, base: -.85, cam: [2.4, 3.3, 8.2], look: [.55, 1.35, -1.4],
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
    return t => { const k = t % c, go = k > T[2] - .15 && k < T[6] - .15, back = k > T[10] - .15 && k < T[14] - .15, on = go || back, p = keys(K, k), x = p[0] + .85; carried.visible = on; still.visible = !on; still.position.set(...(k > T[4] && k < T[12] ? B : A));
      second.follow({ p: [-.95 + sin(t * .5) * .06, 2.25 + sin(t * .7) * .04, 1.05], phi: -.95, grip: .5 }, 1);
      return { p: [x, p[1], p[2]], phi: -PI / 2, roll: Math.atan2(-p[2], x), grip: on || (k > T[1] + .25 && k < T[2]) || (k > T[9] + .25 && k < T[10]) ? .74 : 1, exact: true }; };
  } },

{ id: 'robot-chain', waits: true, side: .5, base: -1.75, cam: [2.1, 4.7, 7.9], look: [.45, 1.05, -1.7],
  build(g) {
    // Three small vehicles carry two rods to the star. Only the last one can sense the post.
    const H = .3, cx = 1.3, z0 = -1.15, ROD = 56.6 * .0145, RED = '#c2253f', ORANGE = '#d9730d', at = (x, y) => [cx + x, z0 - y];
    box(g, mat.pale, 3.5, .06, 3.5, cx, H - .03, -2.5, .015); box(g, mat.alu, 3.3, H - .1, 3.3, cx, (H - .1) / 2 + .02, -2.5, .01);
    const red = new THREE.MeshStandardMaterial({ color: RED, roughness: .45, metalness: .1 }), flat = c => new THREE.MeshBasicMaterial({ color: c });
    const vehicle = m => {
      const b = group(g, 0, H, 0); box(b, mat.black, .24, .05, .34, 0, .075, 0, .015); box(b, m, .23, .075, .3, 0, .135, 0, .025);
      for (const x of [-1, 1]) for (const z of [-1, 1]) { cyl(b, mat.rubber, .062, .05, x * .145, .062, z * .11, 'x', .062, 24); cyl(b, mat.alu, .03, .054, x * .145, .062, z * .11, 'x', .03, 16); }
      cyl(b, mat.black, .045, .05, 0, .197, -.09); cyl(b, mat.joint, .035, .1, 0, .22, .03); cyl(b, mat.steel, .02, .05, 0, .29, .03); return b;
    };
    const bots = [vehicle(red), vehicle(mat.accent), vehicle(mat.accent)], rods = [0, 1].map(() => cyl(g, mat.steel, .024, ROD, 0, 0, 0, 'x', .024, 16));
    const [px, pz] = at((54 - 97) * .0145, (252 - 129) * .0145), [sx, sz] = at((153 - 97) * .0145, (252 - 76.4) * .0145);
    cyl(g, mat.joint, .045, .5, px, H + .25, pz); const ring = torus(g, flat('#5d646b'), .19, .007, px, H + .008, pz); ring.rotation.x = PI / 2; ring.castShadow = false;
    const star = slab(g, new THREE.MeshStandardMaterial({ color: '#e0ac1c', roughness: .5 }), Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? .075 : .18, a = PI / 2 + i * PI / 5; return [cos(a) * r, sin(a) * r]; }), .02, sx, H + .015, sz, .004); star.rotation.x = -PI / 2;
    const found = group(g, px, H + .56, pz); for (const k of [1, -1]) box(found, flat(ORANGE), .24, .035, .035, 0, 0, 0, 0).rotation.z = k * PI / 4;
    tag(g, 'goal').position.set(sx + .5, H + .25, sz); const post = tag(g, 'hidden post'), title = tag(g, ''); post.position.set(px - .1, H + .86, pz); title.position.set(cx, H + 1.75, -3.6);
    const trail = line(g, [[0, 0, 0], [0, 0, 0]], RED, .8);
    const plan = [['none', 'no inference', RED, 'no inference: collision'], ['slot', 'one time slot each', ACCENT, 'one slot each: goal']], PACE = 4.2, START = 1, REST = 2.8, spans = plan.map(([k]) => START + (RUNS[k].length - 1) / PACE + REST), LOOP = spans[0] + spans[1];
    const read = (run, f) => { f = min(max(f, 0), run.length - 1.0001); const i = floor(f), u = f - i; return run[i].map((v, n) => mix(v, run[i + 1][n], u)); };
    return t => {
      const c = t % LOOP, n = c < spans[0] ? 0 : 1, k = c - n * spans[0], [key, name, color, end] = plan[n], run = RUNS[key], f = (k - START) * PACE, over = f >= run.length - 1, q = read(run, f);
      const P = [at(q[0], q[1])]; for (const a of [q[2], q[3]]) { const [x, z] = P[P.length - 1]; P.push([x + cos(a) * ROD, z + sin(a) * ROD]); }
      const show = ease(min(k / .35, (spans[n] - k) / .35)); bots.forEach((b, i) => { b.position.set(P[i][0], H, P[i][1]); b.scale.setScalar(max(show, .001)); });
      rods.forEach((r, i) => { const [a, b] = [P[i], P[i + 1]]; r.position.set((a[0] + b[0]) / 2, H + .31, (a[1] + b[1]) / 2 + .03); r.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); r.scale.setScalar(max(show, .001)); });
      trail.set(Array.from({ length: 50 }, (_, i) => { const [x, y] = read(run, f * i / 49), [X, Z] = at(x, y); return [X, H + .01, Z]; }));
      title.write(over ? end : name, color); found.visible = n === 1 && hypot(P[2][0] - px, P[2][1] - pz) < .3; post.write(found.visible ? 'post inferred' : 'hidden post', found.visible ? ORANGE : INK);
      return { p: [1.75 + sin(t * .3) * .06, 2, -1.15 - min(max(f, 0) / 22, 1) * .3], phi: -1.05, grip: .5 };      // the wrist camera watches the scene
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
      const m = api.pointer, aim = m.active ? { p: [mix(.1, 1.9, (m.x + 1) / 2), 2.2 + m.y * .9, 1.95], phi: m.y * .4, roll: m.x * .5, grip: .5 } : { p: [.95 + sin(t * .8) * .8, 2.25 + sin(t * 1.25) * .55, 1.95], phi: sin(t * 1.25) * .3, roll: sin(t * .6) * .5, grip: .5 + sin(t * 1.7) * .4 };
      lead.follow(aim, .16); past.push([t, aim]); while (past.length > 2 && t - past[1][0] > .4) past.shift();
      if (t - last > .05 || t < last) { last = t; log.push(names.map(k => lead.q[k])); if (log.length > 130) log.shift();
        c.redraw((x, w, h) => { x.fillStyle = '#fbfbfa'; x.fillRect(0, 0, w, h); x.lineJoin = 'round'; x.font = `34px ${FONT}`;
          names.forEach((k, n) => { const y0 = 62 + n * 78; x.fillStyle = INK; x.fillText(label[n], 36, y0 + 10); x.lineWidth = 1.5; x.strokeStyle = '#d3d6d9'; x.beginPath(); x.moveTo(200, y0); x.lineTo(w - 36, y0); x.stroke(); x.lineWidth = 3.5; x.strokeStyle = ACCENT; x.beginPath(); const v = log.map(l => l[n]), av = v.reduce((a, b) => a + b, 0) / v.length; v.forEach((q, i) => x.lineTo(200 + i / 129 * (w - 236), y0 - min(max((q - av) * 34, -34), 34))); x.stroke(); }); }); }
      return past[0][1];
    };
  } },

{ id: 'hackathon', base: -.55, cam: [2.9, 4.1, 7.1], look: [.45, 1.25, -1.2],
  build(g, hold, api) {
    const H = .86; bench(g, 4.2, 1.9, H, .3, -1.65);
    const B = [.2, -1.6], s = .5, cell = i => [B[0] + (i % 3 - 1) * s, H + .05, B[1] + (floor(i / 3) - 1) * s], cells = [];
    box(g, mat.white, 1.62, .04, 1.62, B[0], H + .02, B[1], .01); for (const k of [-.5, .5]) { box(g, mat.black, .016, .006, 1.44, B[0] + k * s, H + .042, B[1], 0); box(g, mat.black, 1.44, .006, .016, B[0], H + .042, B[1] + k * s, 0); }
    const O = p => { const o = torus(p, mat.accent, .125, .036); o.rotation.x = PI / 2; return o; }, X = p => { const x = group(p); for (const r of [1, -1]) box(x, mat.black, .36, .06, .065, 0, 0, 0, .01).rotation.y = r * PI / 4; return x; };
    for (let i = 0; i < 9; i++) {
      const [x, y, z] = cell(i), hit = new THREE.Mesh(new THREE.BoxGeometry(s, .12, s), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(x, y + .05, z); hit.userData.cell = i; g.add(hit);
      const o = O(g), k = X(g); o.position.set(x, y + .026, z); k.position.set(x, y + .02, z); o.visible = k.visible = false; cells.push({ hit, o, k });
    }
    // Four rings wait in the tray, enough for one game. Each one leaves it for good when the arm takes it.
    const T = [1.32, H + .086, -1.38], slot = i => [T[0], T[1], T[2] + (1.5 - i) * .33], stock = [0, 1, 2, 3].map(i => { const o = O(g); o.position.set(...slot(i)); return o; }); box(g, mat.alu, .42, .05, 1.35, T[0], H + .025, T[2], .01);
    // The ring sits low between the pads, so the fingertips stop just above the board when the ring touches it.
    const DEEP = .06, carried = O(hold); carried.rotation.set(0, PI / 2, 0); carried.position.x = DEEP; carried.visible = false; api.game.hits = cells.map(c => c.hit);
    const TAKE = 1, FREE = 3.85, OPEN = 1.3, SHUT = .8, up = .4; let move = null, e = 0, last = 0;
    return (t, hold, ready) => {
      const G = api.game; if (G.move !== move) { move = G.move; e = 0; } else if (move && ready) e += Math.min(Math.max(t - last, 0), .1); last = t;
      const rings = G.board.filter(v => v === 'O').length, held = !!move && e >= TAKE && e < FREE, taken = rings - (move && e < TAKE ? 1 : 0);
      cells.forEach((c, i) => { c.k.visible = G.board[i] === 'X'; c.o.visible = G.board[i] === 'O' && !(move && move.cell === i && e < FREE); }); stock.forEach((o, i) => { o.visible = i >= taken; }); carried.visible = held;
      if (move) {
        // Down to the ring, close, lift, across, down until the ring rests on the board, open, straight up.
        const a = slot(rings - 1), b = cells[move.cell].o.position.toArray(), p = keys([[0, a, up], [.7, a, 0], [1.1, a, 0], [1.65, a, up], [2.75, b, up], [3.6, b, 0], [4.1, b, 0], [4.65, b, up]].map(([s, q, h]) => [s, q[0] + .55, q[1] + DEEP + h, q[2]]), Math.min(e, 4.65));
        if (e > 4.7) G.done();
        return { p, phi: -PI / 2, roll: Math.atan2(-p[2], p[0]), grip: e > TAKE - .25 && e < FREE ? SHUT : OPEN, exact: true };
      }
      return { p: [.95 + sin(t * .6) * .25, 1.75, -1.6 + cos(t * .6) * .2], phi: DOWN + .05, grip: .5 };
    };
  } },

{ id: 'formula-student', base: -2.85, cam: [1.9, 3, 8.8], look: [-.05, 1.05, -1.6],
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
    return t => { const k = ease((sin(t * .7) + .75) * 1.1); h.rotation.y = -api.arm.q.yaw; w.rotation.z = k > .95 ? -t * 2 : 0; return { p: [mix(1.75, 1.85, k), mix(1.6, .5, k), mix(-1.1, -1.76, k)], phi: 0, grip: .4 }; };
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
