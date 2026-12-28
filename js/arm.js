// The guide robot: a generic six-axis industrial arm with a parallel gripper and its own inverse kinematics.
import { mat, group, box, cyl, lathe, torus } from './kit.js';

export const L1 = 1.55, L2 = 1.45, L3 = 1.05, SHOULDER = 1.02;

// A joint housing along z: painted body, dark seam, cap with a thin status ring.
const joint = (p, r, len, z = 0, x = 0) => {
  const g = group(p, x, 0, z), b = lathe(g, mat.shell, [[0, -len / 2], [r * .8, -len / 2], [r * .95, -len / 2 + r * .08], [r, -len / 2 + r * .25], [r, len / 2 - r * .3]]);
  b.rotation.x = Math.PI / 2; cyl(g, mat.joint, r * 1.01, r * .14, 0, 0, len / 2 - r * .23, 'z', r * 1.01, 48);
  const cap = lathe(g, mat.shell, [[r, 0], [r, r * .1], [r * .93, r * .22], [r * .78, r * .29], [0, r * .31]]); cap.rotation.x = Math.PI / 2; cap.position.z = len / 2 - r * .16; return g;
};
// A structural tube along x that flares into the housings at both ends.
const beam = (p, len, r, z, a, b) => {
  const s = [[r * 1.2, a], [r * 1.16, a + .07], [r * 1.02, a + .2], [r, a + .34], [r * .94, len - b - .3], [r * .97, len - b - .18], [r * 1.08, len - b]], o = lathe(p, mat.shell, s, 0, 0, z); o.rotation.z = -Math.PI / 2;
  cyl(p, mat.joint, r * 1.03, .035, a + .36, 0, z, 'x', r * 1.03, 40); return o;
};

export function makeArm() {
  const root = group(), yaw = group(root, 0, .45);
  cyl(root, mat.joint, .44, .07, 0, .035, 0, 'y', .44, 48); lathe(root, mat.shell, [[.4, .07], [.4, .1], [.33, .17], [.31, .24], [.31, .43]]); cyl(root, mat.joint, .315, .045, 0, .44, 0, 'y', .315, 48);
  lathe(yaw, mat.shell, [[.31, .02], [.31, .5], [.29, .74], [.2, .84], [0, .87]]);
  joint(yaw, .29, .62, .05).position.y = SHOULDER - .45;
  const a = group(yaw, 0, SHOULDER - .45), b = group(a, L1), c = group(b, L2), roll = group(c), hand = group(roll, L3);
  // The upper arm sits to one side of the forearm, as on real machines, so the elbow can fold.
  joint(a, .28, .4, .5); beam(a, L1, .165, .5, .2, .16); joint(a, .235, .42, .46, L1);
  joint(b, .225, .44, .06); beam(b, L2, .13, .02, .16, .12); joint(b, .175, .38, .04, L2);
  joint(c, .165, .34, -.2); lathe(c, mat.shell, [[.155, .02], [.155, .26], [.15, .3]], 0, 0, 0).rotation.z = -Math.PI / 2; cyl(c, mat.joint, .152, .03, .32, 0, 0, 'x', .152, 40);
  // Tool flange, status ring and gripper body, then two fingers that slide.
  cyl(roll, mat.shell, .15, .1, .385, 0, 0, 'x', .15, 40); const ring = torus(roll, mat.glow, .147, .012, .44); ring.rotation.y = Math.PI / 2; ring.castShadow = false;
  lathe(roll, mat.black, [[.13, .44], [.13, .5], [.11, .54], [.11, .6]]).rotation.z = -Math.PI / 2;
  box(roll, mat.black, .16, .2, .5, .66, 0, 0, .03); box(roll, mat.steel, .02, .07, .46, .745, 0, 0, .004);
  box(roll, mat.joint, .12, .12, .2, .55, .17, 0, .02); cyl(roll, mat.black, .035, .03, .62, .17, 0, 'x');       // wrist camera
  const finger = s => { const g = group(roll, .75, 0, 0); box(g, mat.black, .08, .13, .1, .04, 0, s * .05, .015); box(g, mat.black, .34, .11, .05, .22, 0, s * .055, .012); box(g, mat.joint, .15, .1, .02, .31, 0, s * .022, .004); return g; };
  const f1 = finger(1), f2 = finger(-1);
  const q = { yaw: Math.PI / 2, a: 2, b: -2.3, c: .3, roll: 0, grip: .3 };
  const pose = (k = q) => { yaw.rotation.y = k.yaw; a.rotation.z = k.a; b.rotation.z = k.b; c.rotation.z = k.c; roll.rotation.x = k.roll; const w = .02 + Math.min(Math.max(k.grip, 0), 1.3) * .16; f1.position.z = w; f2.position.z = -w; };
  // Joint angles that bring the gripper tip to (x, y, z), measured from the base, with pitch phi.
  const solve = (x, y, z, phi) => {
    const r = Math.hypot(x, z) || .001, wx = r - L3 * Math.cos(phi), wy = y - SHOULDER - L3 * Math.sin(phi);
    const d = Math.min(Math.max(Math.hypot(wx, wy), 1.03), 2.88)   /* elbow between about 40 and 147 degrees, clear of its singular poses */;
    const A = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)), B = Math.acos((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2));
    const s = Math.atan2(wy, wx) + A, e = B - Math.PI;
    return { yaw: Math.atan2(-z, x), a: s, b: e, c: phi - s - e };
  };
  // Move each joint a fraction k of the way to s, by at most `most` radians.
  const track = (s, roll, grip, k, kg = k, most = Infinity) => {
    const step = d => Math.min(Math.max(d * k, -most), most);
    let dy = s.yaw - q.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    q.yaw += step(dy); for (const n of 'abc') q[n] += step(s[n] - q[n]);
    q.roll += (roll - q.roll) * k; q.grip += (grip - q.grip) * kg; pose();
  };
  const follow = (t, k) => track(solve(...t.p, t.phi ?? 0), t.roll ?? 0, t.grip ?? .3, k);
  pose();
  return { root, hand, q, pose, solve, track, follow };
}
