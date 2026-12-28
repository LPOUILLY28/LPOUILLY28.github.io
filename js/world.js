// The scene: rail, lights, camera path and the arm that rides along.
import * as THREE from 'three';
import { mat, group, box, cyl } from './kit.js';

import { makeArm } from './arm.js';
import { stations } from './stations.js';

const GAP = 15, RAIL = .4, PAPER = '#f5f5f3';
const ease = k => { k = Math.min(Math.max(k, 0), 1); return k * k * k * (k * (k * 6 - 15) + 10); };

export function createWorld(el, api) {
  const R = new THREE.WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NeutralToneMapping;
  let ratio = Math.min(devicePixelRatio || 1, 1.75); R.setPixelRatio(ratio);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(33, 1, .1, 90);
  R.setClearColor(PAPER, 1); scene.fog = new THREE.Fog(PAPER, 13, 30);

  // A photo studio: large soft panels that the metal reflects.
  const env = new THREE.Scene(); env.background = new THREE.Color('#7f8489');
  for (const [x, y, z, w, h, d, k] of [[0, 7, 0, 9, .2, 5, 5], [8, 3, 3, .2, 6, 5, 3], [-8, 3, 1, .2, 6, 3, 2.4], [0, 3, 9, 7, 3, .2, 1.6], [0, -5, 0, 14, .2, 14, 1]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k) })); m.position.set(x, y, z); env.add(m); }
  const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(env, .02).texture; scene.environmentIntensity = .56; pm.dispose();

  const hemi = new THREE.HemisphereLight('#ffffff', '#c9cbce', .6), sun = new THREE.DirectionalLight('#ffffff', 1.9);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 8, bottom: -6, near: 1, far: 32 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 7;
  scene.add(hemi, sun, sun.target);

  // The floor only shows shadows, so the machine stands on the page itself.
  const floorM = new THREE.ShadowMaterial({ opacity: .2 }), floor = new THREE.Mesh(new THREE.PlaneGeometry(70, 50), floorM); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const LEN = GAP * (stations.length - 1) + 32.3;
  // The rail: an aluminium beam with two ground guideways, a gear rack and levelling feet.
  const rail = group(scene, GAP * (stations.length - 1) + 2.3 - LEN / 2, 0, 0);
  box(rail, mat.alu, LEN, .16, .84, 0, .16, 0, .01); box(rail, mat.joint, LEN, .03, .5, 0, .245, 0, 0); for (const z of [-.422, .422]) box(rail, mat.joint, LEN, .025, .006, 0, .16, z, 0);
  for (const z of [-.34, .34]) { box(rail, mat.steel, LEN, .06, .09, 0, .27, z, .008); }
  const every = (geo, m, step, y, z) => { const n = Math.floor(LEN / step), o = new THREE.InstancedMesh(geo, m, n), M4 = new THREE.Matrix4(); for (let i = 0; i < n; i++) o.setMatrixAt(i, M4.makeTranslation(-LEN / 2 + step / 2 + i * step, y, z)); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; rail.add(o); };
  every(new THREE.BoxGeometry(.22, .05, 1.1), mat.joint, 2.5, .055, 0); for (const z of [-.47, .47]) every(new THREE.CylinderGeometry(.06, .07, .04, 20), mat.black, 2.5, .02, z);
  every(new THREE.BoxGeometry(.035, .035, .05), mat.steel, .07, .27, .16);

  const arm = makeArm(); scene.add(arm.root); arm.root.position.y = RAIL; api.arm = arm; api.makeArm = makeArm;
  const cart = group(arm.root); box(cart, mat.shell, 1.25, .07, 1, 0, -.035, 0, .015); for (const x of [-.45, .45]) for (const z of [-.34, .34]) box(cart, mat.joint, .24, .06, .16, x, -.095, z, .01); box(cart, mat.black, .24, .2, .16, .42, .09, -.42, .02); box(cart, mat.accent, .02, .035, .7, .626, -.035, 0, 0);
  const stops = stations.map((s, i) => {
    const g = group(scene, i * GAP), hold = group(arm.hand), tick = s.build(g, hold, api);
    return { ...s, g, hold, tick, x: i * GAP, t: 0 };
  });
  const pos = new THREE.Vector3(), look = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3();
  const ray = new THREE.Raycaster();
  let W = 1, H = 1, narrow = false, lean = [0, 0], settled = 0; const REST = arm.solve(1.5, 2.1, .9, -.5);

  function size() {
    W = el.clientWidth || innerWidth; H = el.clientHeight || innerHeight; narrow = W < 900 && H > W * .8; R.setSize(W, H, false);
    cam.aspect = W / H; cam.fov = narrow ? 40 : 33;
    // Slide the picture away from the words: right on wide screens, up on narrow ones.
    if (narrow) cam.setViewOffset(W, H, 0, H * .225, W, H); else cam.setViewOffset(W, H, -W * .215, H * .01, W, H);
    cam.updateProjectionMatrix();
  }
  const place = (s, p, l) => { const k = narrow ? Math.max(1.2, .72 / cam.aspect) : 1.13 * Math.max(1, 1.62 / cam.aspect); const x = s.x + (narrow ? s.side || 0 : 0); l.set(x + s.look[0], s.look[1], s.look[2]); p.set(x + s.cam[0], s.cam[1], s.cam[2]).sub(l).multiplyScalar(k).add(l); };

  function frame(u, t, dt) {
    const n = stops.length - 1; u = Math.min(Math.max(u, 0), n);
    const i = Math.min(Math.floor(u), n), j = Math.min(i + 1, n), f = Math.min(1, Math.max(0, (u - i - .16) / .68)), k = ease(f), s = stops[i], e = stops[j], near = f < .5 ? s : e;
    place(s, pos, look); place(e, A, B); const hop = Math.sin(Math.PI * k);
    pos.lerp(A, k); look.lerp(B, k); pos.y += hop * 1.5; pos.z += hop * 2.2; pos.x -= hop * 1.6; look.y -= hop * .15;
    const m = api.pointer; lean[0] += ((m.active ? m.x : 0) - lean[0]) * Math.min(1, dt * 3); lean[1] += ((m.active ? m.y : 0) - lean[1]) * Math.min(1, dt * 3);
    cam.position.copy(pos); cam.position.x += lean[0] * .35; cam.position.y += lean[1] * .2; cam.lookAt(look);
    // The arm rides between stops with its elbow tucked in, then goes to work.
    const bx = (s.x + s.base) * (1 - k) + (e.x + e.base) * k; arm.root.position.x = bx;
    const work = ease(1.25 - Math.min(f, 1 - f) * 3.8), y0 = arm.root.position.y;
    stops.forEach((q, a) => { const d = a === i ? f : a === j ? 1 - f : 9; q.g.visible = Math.abs(a - u) < 1.7; const h = Math.min(1, Math.max(0, 1.25 - d * 4)); q.hold.visible = h > .02; q.hold.scale.setScalar(Math.max(h, .01)); });
    let goal; for (const q of new Set([s, e])) if (q.g.visible) {
      // A pick and place has its own clock. It waits for the arm to be in place, stops when the visitor scrolls away, then starts again.
      if (q.waits) { if (dt > 5) q.t = t; else if (q === near && settled >= 1) q.t += dt; else if (q !== near || work < .02) q.t = 0; }
      const r = q.tick(q.waits ? q.t : t, q === near && work > .8, q === near && settled >= 1); if (q === near) goal = r;
    }
    // Between stops the joints blend with a compact travelling pose, so the arm never passes over its own base.
    // The goal belongs to the stop, so the last centimetres of the cart's ride are taken off it.
    const w = work, to = arm.solve(goal.p[0] + Math.min(Math.max(near.x + near.base - bx, -.15), .15), goal.p[1] - y0, goal.p[2], goal.phi || 0), J = {}; for (const n in to) J[n] = REST[n] + (to[n] - REST[n]) * w;
    // Catch up softly on arrival, then follow a scripted path exactly so the gripper stays straight and the part stays in it.
    settled = (goal.exact || near.waits) && w > .99 ? Math.min(1, settled + dt) : 0;
    const all = dt > 5, hold = all ? 1 : goal.exact ? ease(settled) : 0, soft = 1 - Math.exp(-dt * 7);
    arm.track(J, (goal.roll || 0) * w, goal.grip ?? .3, all ? 1 : soft + (1 - soft) * hold, all ? 1 : 1 - Math.exp(-dt * 12), hold === 1 ? Infinity : dt * (2.6 + 8 * hold));
    sun.position.set(bx + 4, 11, 6); sun.target.position.set(bx, 0, -1); floor.position.x = pos.x;
    R.render(scene, cam);
  }
  const cellAt = (x, y) => { ray.setFromCamera(new THREE.Vector2(x, y), cam); const h = ray.intersectObjects(api.game.hits || [])[0]; return h ? h.object.userData.cell : -1; };
  let slow = 0;
  const pace = ms => { slow = slow * .95 + ms * .05; if (slow > 30 && ratio > 1) { ratio = Math.max(1, ratio - .35); R.setPixelRatio(ratio); size(); slow = 16; } else if (slow > 45 && sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; slow = 16; } };
  size();
  return { frame, size, cellAt, pace, stops, count: stops.length, info: () => R.info.render };
}
