// Shared materials and small modelling helpers for the 3D world. One quiet palette: painted metal, graphite, one blue.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'rounded-box';

const std = (color, roughness = .55, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
export const ACCENT = '#1d4f91', INK = '#16181b';
export const mat = {
  shell: std('#cdd0d3', .4, .05), joint: std('#3a3e43', .45, .25), black: std('#1d1f22', .5, .2), steel: std('#c3c8cc', .28, .85), alu: std('#b9bec2', .38, .7),
  accent: std(ACCENT, .45, .1), white: std('#f3f3f1', .7), bench: std('#4a4f55', .75, .1), grey: std('#9a9fa4', .7), pale: std('#cfd2d4', .8),
  foam: std('#f6f5f0', .95), rubber: std('#24262a', .9), plaster: std('#8f9296', .95), glow: new THREE.MeshBasicMaterial({ color: '#4d8fe0' })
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
export const line = (p, pts, color = ACCENT, opacity = 1) => {          // a thin drawn line; set() replaces its points
  const g = new THREE.BufferGeometry(), o = new THREE.Line(g, new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity }));
  o.frustumCulled = false; o.set = q => { g.setAttribute('position', new THREE.Float32BufferAttribute(q.flat(), 3)); }; o.set(pts); p.add(o); return o;
};
export const FONT = '"CMU Serif", "Latin Modern Roman", Georgia, serif';
// A small caption that always faces the visitor. write() changes its words.
export const tag = (p, text, color = INK) => {
  const c = canvas(520, 68), o = new THREE.Sprite(new THREE.SpriteMaterial({ map: c.tex, transparent: true, depthTest: false })); let now = '';
  o.write = (words, tint = color) => { if (words + tint === now) return; now = words + tint; c.redraw((x, W, h) => {
    x.clearRect(0, 0, W, h); x.font = `42px ${FONT}`; const w = x.measureText(words).width + 32; x.fillStyle = '#fbfbfa'; x.beginPath(); x.roundRect((W - w) / 2, 3, w, h - 6, 8); x.fill(); x.lineWidth = 2; x.strokeStyle = tint; x.stroke();
    x.lineWidth = .8; x.fillStyle = tint; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(words, W / 2, h / 2 + 1); x.strokeText(words, W / 2, h / 2 + 1); }); };
  o.write(text); o.scale.set(520 / 68 * .3, .3, 1); o.renderOrder = 5; p.add(o); return o;
};
