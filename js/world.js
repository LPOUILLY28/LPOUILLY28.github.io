// The scene: rail, hall, lights, camera path and the arm that rides along.
import * as THREE from 'three';
import { mat, group, box, cyl } from './kit.js';
import { makeArm } from './arm.js';
import { stations } from './stations.js';

const GAP = 15, RAIL = .34;
const ease = k => { k = Math.min(Math.max(k, 0), 1); return k * k * k * (k * (k * 6 - 15) + 10); };

export function createWorld(el, api) {
  const R = new THREE.WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NoToneMapping;
  let ratio = Math.min(devicePixelRatio || 1, 1.75); R.setPixelRatio(ratio);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(33, 1, .1, 90);
  scene.background = new THREE.Color(); scene.fog = new THREE.Fog('#fff', 13, 34);

  // Soft studio reflections for the metal, made from a few glowing panels.
  const env = new THREE.Scene(); env.background = new THREE.Color('#8d9296');
  for (const [x, y, z, s, c] of [[0, 6, 0, 5, '#ffffff'], [6, 2, 3, 3, '#fff2dc'], [-6, 2, -2, 3, '#dcecff'], [0, -6, 0, 8, '#5b5f63']]) { const m = new THREE.Mesh(new THREE.BoxGeometry(s, s * .3, s), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); env.add(m); }
  const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(env, .03).texture; scene.environmentIntensity = .75; pm.dispose();

  const hemi = new THREE.HemisphereLight('#ffffff', '#cdbfae', 1.15), sun = new THREE.DirectionalLight('#fff4e2', 2.5);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 8, bottom: -6, near: 1, far: 32 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 5;
  scene.add(hemi, sun, sun.target);

  // The floor only shows shadows, so the ground melts into the colour of each stop.
  const floorM = new THREE.ShadowMaterial({ opacity: .22 }), floor = new THREE.Mesh(new THREE.PlaneGeometry(70, 50), floorM); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const LEN = GAP * stations.length + 30, mid = GAP * (stations.length - 1) / 2;
  const rail = group(scene, mid, 0, 0);
  for (const z of [-.42, .42]) { box(rail, mat.dark, LEN, .12, .2, 0, .06, z, 0); box(rail, mat.steel, LEN, .07, .1, 0, .155, z, 0); }
  const sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(.18, .05, 1.35), mat.dark, Math.floor(LEN / 1.5)), M4 = new THREE.Matrix4();
  for (let i = 0; i < sleepers.count; i++) sleepers.setMatrixAt(i, M4.makeTranslation(-LEN / 2 + i * 1.5, .025, 0)); sleepers.receiveShadow = true; rail.add(sleepers);

  // Hall in the distance: silhouettes in a tone just off the background, and gates between stops.
  const far = new THREE.MeshBasicMaterial({ fog: false }), far2 = new THREE.MeshBasicMaterial({ fog: false }), backs = [];
  const line = new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .55 });
  for (let i = -1; i <= stations.length; i++) {
    const g = group(scene, i * GAP, 0, 0);
    const flat = (m, w, h, x, y, z, r = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.z = r; g.add(o); return o; };
    flat(far, .5, 14, -7.5, 7, -13); flat(far, .5, 14, 0, 7, -13); flat(far, 15.2, .6, 0, 9.4, -13); for (let k = 0; k < 6; k++) flat(far, .16, 2.9, -6.2 + k * 2.5, 8.1, -13, k % 2 ? .95 : -.95); flat(far, 15.2, .3, 0, 6.9, -13);
    const a = group(g, i % 2 ? 4 : -3.6, 0, -11); a.scale.setScalar(1.7 + (i & 1) * .35);        // distant working robots
    const part = (p, w, h, y) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), far2); o.position.y = y; p.add(o); };
    part(a, 1.1, .8, .4); const s1 = group(a, 0, .8), s2 = group(s1, 0, 1.6), s3 = group(s2, 0, 1.3); part(s1, .42, 1.8, .8); part(s2, .34, 1.5, .65); part(s3, .22, .7, .3); backs.push([s1, s2, s3, i]);
    const gate = group(scene, i * GAP + GAP / 2, 0, 0); for (const z of [-4.6]) { box(gate, mat.white, .34, 5.2, .34, 0, 2.6, z, .04); box(gate, mat.orange, .36, .5, .36, 0, .8, z, .03); } box(gate, mat.white, .34, .34, 8.4, 0, 5.3, -.6, .04); cyl(gate, mat.dark, .14, .12, 0, 5.08, -1.6);
    for (const [w, d, x, z] of [[10.6, .09, 0, 1.75], [10.6, .09, 0, -4.7], [.09, 6.45, -5.3, -1.475], [.09, 6.45, 5.3, -1.475]]) { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), line); o.rotation.x = -Math.PI / 2; o.position.set(x, .012, z); g.add(o); }
  }

  const arm = makeArm(); scene.add(arm.root); arm.root.position.y = RAIL - .12; api.arm = arm; api.makeArm = makeArm;
  const carriage = group(arm.root); box(carriage, mat.orange, 1.5, .14, 1.25, 0, -.02, 0, .04);
  const stops = stations.map((s, i) => {
    const g = group(scene, i * GAP), hold = group(arm.hand), tick = s.build(g, hold, api);
    return { ...s, g, hold, tick, x: i * GAP, c: new THREE.Color(s.bg) };
  });
  const pos = new THREE.Vector3(), look = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), bg = new THREE.Color(), hsl = {};
  const ray = new THREE.Raycaster();
  let W = 1, H = 1, narrow = false, lean = [0, 0];

  function size() {
    W = el.clientWidth || innerWidth; H = el.clientHeight || innerHeight; narrow = W < 900 && H > W * .8; R.setSize(W, H, false);
    cam.aspect = W / H; cam.fov = narrow ? 40 : 33;
    // Slide the picture away from the words: right on wide screens, up on narrow ones.
    if (narrow) cam.setViewOffset(W, H, 0, H * .225, W, H); else cam.setViewOffset(W, H, -W * .2, H * .01, W, H);
    cam.updateProjectionMatrix();
  }
  const place = (s, p, l) => { const k = narrow ? Math.max(1.2, .72 / cam.aspect) : 1.13 * Math.max(1, 1.62 / cam.aspect); l.set(s.x + s.look[0], s.look[1], s.look[2]); p.set(s.x + s.cam[0], s.cam[1], s.cam[2]).sub(l).multiplyScalar(k).add(l); };

  function frame(u, t, dt) {
    const n = stops.length - 1; u = Math.min(Math.max(u, 0), n);
    const i = Math.min(Math.floor(u), n), j = Math.min(i + 1, n), f = u - i, k = ease(f), s = stops[i], e = stops[j], near = f < .5 ? s : e;
    place(s, pos, look); place(e, A, B); const hop = Math.sin(Math.PI * k);
    pos.lerp(A, k); look.lerp(B, k); pos.y += hop * 1.5; pos.z += hop * 2.2; pos.x -= hop * 1.6; look.y -= hop * .15;
    const m = api.pointer; lean[0] += ((m.active ? m.x : 0) - lean[0]) * Math.min(1, dt * 3); lean[1] += ((m.active ? m.y : 0) - lean[1]) * Math.min(1, dt * 3);
    cam.position.copy(pos); cam.position.x += lean[0] * .35; cam.position.y += lean[1] * .2; cam.lookAt(look);
    bg.copy(s.c).lerp(e.c, k); scene.background.copy(bg); scene.fog.color.copy(bg);
    const dark = (s.dark || 0) * (1 - k) + (e.dark || 0) * k; bg.getHSL(hsl); far.color.copy(bg).offsetHSL(0, 0, dark > .4 ? .035 : -.035); far2.color.copy(bg).offsetHSL(0, 0, dark > .4 ? .06 : -.06);
    hemi.intensity = 1.15 - dark * .75; sun.intensity = 2.5 - dark * 1.75; scene.environmentIntensity = .75 - dark * .4; floorM.opacity = .22 + dark * .2; line.opacity = .55 - dark * .4;
    // The arm rides between stops with its elbow tucked in, then goes to work.
    const bx = (s.x + s.base) * (1 - k) + (e.x + e.base) * k; arm.root.position.x = bx;
    const work = ease(1 - Math.min(f, 1 - f) * 3.2), y0 = arm.root.position.y;
    stops.forEach((q, a) => { const d = Math.abs(a - u); q.g.visible = d < 1.7; const h = Math.min(1, Math.max(0, 1.25 - d * 4)); q.hold.visible = h > .02; q.hold.scale.setScalar(Math.max(h, .01)); });
    let goal; for (const q of new Set([s, e])) if (q.g.visible) { const r = q.tick(t, q === near && work > .8); if (q === near) goal = r; }
    const g = goal.p, w = work; const T = { p: [1.5 + (g[0] - 1.5) * w, 2.5 + (g[1] - y0 - 2.5) * w, .5 + (g[2] - .5) * w], phi: -.3 + ((goal.phi || 0) + .3) * w, roll: (goal.roll || 0) * w, grip: goal.grip };
    arm.follow(T, dt > 5 ? 1 : 1 - Math.exp(-dt * 7));
    for (const [a, b, c, o] of backs) { a.rotation.z = Math.sin(t * .4 + o) * .45; b.rotation.z = 1 + Math.sin(t * .5 + o * 2) * .5; c.rotation.z = .8 + Math.sin(t * .7 + o) * .5; }
    sun.position.set(bx + 5.5, 10, 7.5); sun.target.position.set(bx, 0, -1); floor.position.x = pos.x;
    R.render(scene, cam); return bg;
  }
  const cellAt = (x, y) => { ray.setFromCamera(new THREE.Vector2(x, y), cam); const h = ray.intersectObjects(api.game.hits || [])[0]; return h ? h.object.userData.cell : -1; };
  let slow = 0;
  const pace = ms => { slow = slow * .95 + ms * .05; if (slow > 30 && ratio > 1) { ratio = Math.max(1, ratio - .35); R.setPixelRatio(ratio); size(); slow = 16; } else if (slow > 45 && sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; slow = 16; } };
  size();
  return { frame, size, cellAt, pace, stops, count: stops.length, info: () => R.info.render };
}
