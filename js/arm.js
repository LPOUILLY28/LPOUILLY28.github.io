// The guide robot: a large version of the printed SO-101 follower arm, with inverse kinematics.
import * as THREE from 'three';
import { mat, group, box, cyl, slab, tube } from './kit.js';

export const L1 = 1.55, L2 = 1.45, L3 = 1.05, SHOULDER = 1.02;

const plate = (p, len, z) => {              // a printed side plate with rounded ends and screws
  const n = 10, pts = [];
  for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + Math.PI * i / n; pts.push([.27 * Math.cos(a), .27 * Math.sin(a)]); }
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + Math.PI * i / n; pts.push([len + .22 * Math.cos(a), .22 * Math.sin(a)]); }
  slab(p, mat.teal, pts, .06, 0, 0, z, .015);
  for (const x of [0, len]) for (const [a, b] of [[.1, .1], [-.1, .1], [.1, -.1], [-.1, -.1]]) cyl(p, mat.steel, .025, .04, x + a, b, z + Math.sign(z) * .04, 'z', .025, 10);
};
const link = (p, len) => {
  plate(p, len, .26); plate(p, len, -.26);
  box(p, mat.teal, len - .5, .34, .46, len / 2, 0, 0, .06);
  box(p, mat.servo, .42, .36, .44, .02, 0, 0, .04);
  for (const x of [-.16, .1]) { const v = box(p, mat.servo, .3, .055, .02, len / 2 + x, .03, .236, 0); v.rotation.z = .6; }
  cyl(p, mat.steel, .13, .64, 0, 0, 0, 'z');
};
const ribbon = (p, pts) => [mat.wireRed, mat.wireWhite, mat.wireBlack].forEach((m, i) => tube(p, m, pts.map(a => [a[0], a[1], a[2] + i * .035]), .017, true, 24));

export function makeArm() {
  const root = group(), yaw = group(root, 0, .45);
  box(root, mat.tealDark, 1.15, .22, 1.1, 0, .11, 0, .06);
  cyl(root, mat.servo, .42, .22, 0, .33, 0);
  box(yaw, mat.teal, .74, .62, .78, 0, .3, 0, .08);
  box(yaw, mat.servo, .5, .4, .8, .03, .3, 0, .03);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const d = box(yaw, mat.servo, .07, .07, .02, -.24 + i * .16, .2 + j * .18, .405, 0); d.rotation.z = .785; }
  const a = group(yaw, 0, SHOULDER - .45), b = group(a, L1), c = group(b, L2), roll = group(c), hand = group(roll, L3);
  link(a, L1); link(b, L2);
  ribbon(a, [[-.1, .1, -.02], [-.2, .62, 0], [.35, .5, 0], [.9, .26, 0], [L1 - .2, .5, 0], [L1, .2, 0]]);
  ribbon(b, [[.1, .1, 0], [.3, .6, 0], [.8, .3, 0], [L2 - .1, .45, 0], [L2 + .1, .1, 0]]);
  box(c, mat.servo, .34, .34, .4, 0, 0, 0, .03); cyl(c, mat.steel, .12, .6, 0, 0, 0, 'z');
  // Gripper: body, camera on its bracket, one fixed jaw and one moving jaw.
  box(roll, mat.teal, .44, .46, .5, .3, 0, 0, .08); box(roll, mat.servo, .24, .3, .54, .3, 0, 0, .03);
  box(roll, mat.teal, .5, .05, .3, .42, .36, 0, .02); cyl(roll, mat.servo, .08, .16, .6, .28, 0); cyl(roll, mat.steel, .055, .03, .6, .19, 0);
  const jaw = (s) => {
    const g = group(roll, .5, 0, s * .17);
    const o = slab(g, mat.teal, [[-.08, .02], [.16, .16], [.62, .06], [.66, 0], [.6, -.03], [-.08, -.1]], .26, 0, 0, 0, .02); o.rotation.x = s * Math.PI / 2;
    return g;
  };
  const j1 = jaw(1), j2 = jaw(-1);
  const q = { yaw: Math.PI / 2, a: 2, b: -2.3, c: .3, roll: 0, grip: .3 };
  const pose = (k = q) => {
    yaw.rotation.y = k.yaw; a.rotation.z = k.a; b.rotation.z = k.b; c.rotation.z = k.c; roll.rotation.x = k.roll;
    j1.rotation.y = -k.grip * .5; j2.rotation.y = k.grip * .5;
  };
  // Joint angles that bring the gripper tip to (x, y, z), measured from the base, with pitch phi.
  const solve = (x, y, z, phi) => {
    const r = Math.hypot(x, z) || .001, wx = r - L3 * Math.cos(phi), wy = y - SHOULDER - L3 * Math.sin(phi);
    const d = Math.min(Math.max(Math.hypot(wx, wy), .5), L1 + L2 - .02);
    const A = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)), B = Math.acos((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2));
    const s = Math.atan2(wy, wx) + A, e = B - Math.PI;
    return { yaw: Math.atan2(-z, x), a: s, b: e, c: phi - s - e };
  };
  const follow = (t, k) => {
    const s = solve(...t.p, t.phi ?? 0);
    let dy = s.yaw - q.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    q.yaw += dy * k; for (const n of 'abc') q[n] += (s[n] - q[n]) * k;
    q.roll += ((t.roll ?? 0) - q.roll) * k; q.grip += ((t.grip ?? .3) - q.grip) * k; pose();
  };
  pose();
  return { root, hand, q, pose, follow };
}
