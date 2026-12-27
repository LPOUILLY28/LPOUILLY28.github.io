// Shared materials and small modelling helpers for the 3D world.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'rounded-box';

const std = (color, roughness = .55, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
export const mat = {
  teal: std('#12a5b0', .5), tealDark: std('#0b7f8a', .55), servo: std('#17191c', .38), steel: std('#dfe4e7', .32, .55),
  dark: std('#2b3136', .6, .3), alu: std('#eceff0', .36, .45), white: std('#fbfaf6', .6), cream: std('#efe8d8', .8),
  orange: std('#ff7a1f', .5), red: std('#e0322f', .45), blue: std('#1f62e0', .3, .45), navy: std('#1c3457', .5),
  yellow: std('#ffc928', .55), rubber: std('#1b1c1e', .9), wood: std('#d9a566', .75), foam: std('#e8d77e', .95),
  plaster: std('#b9b2a6', .95), lilac: std('#b9b8ee', .5), glass: std('#bfe6f2', .1, 0, { transparent: true, opacity: .38 }),
  water: std('#2f9fe8', .15, 0, { transparent: true, opacity: .8 }), gold: std('#f0b429', .3, .8),
  hot: new THREE.MeshBasicMaterial({ color: '#ff9a2e' }), stone: std('#ecd9b4', .85), roof: std('#5f7078', .6),
  wireRed: std('#d8322c', .5), wireWhite: std('#f4f4f1', .5), wireBlack: std('#202124', .5)
};

const add = (g, m, x, y, z, parent) => {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true;
  parent?.add(o); return o;
};
export const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent?.add(g); return g; };
export const box = (p, m, w, h, d, x = 0, y = 0, z = 0, r = .04) =>
  add(r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d), m, x, y, z, p);
export const cyl = (p, m, r, h, x = 0, y = 0, z = 0, axis = 'y', r2 = r, seg = 32) => {
  const g = new THREE.CylinderGeometry(r2, r, h, seg);
  if (axis === 'x') g.rotateZ(-Math.PI / 2); if (axis === 'z') g.rotateX(Math.PI / 2);
  return add(g, m, x, y, z, p);
};
export const ball = (p, m, r, x = 0, y = 0, z = 0) => add(new THREE.SphereGeometry(r, 28, 20), m, x, y, z, p);
export const torus = (p, m, R, r, x = 0, y = 0, z = 0) => add(new THREE.TorusGeometry(R, r, 16, 48), m, x, y, z, p);
export const tube = (p, m, pts, r = .04, smooth = false, seg = 0) => {
  const v = pts.map(a => new THREE.Vector3(...a));
  if (smooth) return add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v), seg || pts.length * 8, r, 8), m, 0, 0, 0, p);
  const g = group(p);
  for (let i = 1; i < v.length; i++) {
    const a = v[i - 1], b = v[i], o = cyl(g, m, r, a.distanceTo(b), 0, 0, 0, 'y', r, 10);
    o.position.copy(a).lerp(b, .5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  }
  return g;
};
export const slab = (p, m, pts, depth, x = 0, y = 0, z = 0, bevel = .03) => {   // extruded outline in the XY plane
  const s = new THREE.Shape(pts.map(a => new THREE.Vector2(...a)));
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 16 });
  g.translate(0, 0, -depth / 2); return add(g, m, x, y, z, p);
};
export const lathe = (p, m, pts, x = 0, y = 0, z = 0) => add(new THREE.LatheGeometry(pts.map(a => new THREE.Vector2(...a)), 40), m, x, y, z, p);
export const canvas = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const x = c.getContext('2d'); draw?.(x, w, h);
  return { tex: t, ctx: x, redraw(f) { f(x, w, h); t.needsUpdate = true; } };
};
export const screen = (p, c, w, h, x, y, z) => { const o = add(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: c.tex }), x, y, z, p); o.castShadow = false; return o; };
export const FONT = '"Sofia Sans Condensed", "Arial Narrow", sans-serif';
