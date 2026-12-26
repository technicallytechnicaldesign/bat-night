// The old oak where the bats live, and the silly things that turn up in the dark when a squeak hits them.
import * as THREE from './vendor/three.module.js';
import { gardenMat } from './materials.js';
import { mergeColored, M, clamp } from './util.js';
import { groundHeight, POND } from './world.js';

const BALL = new THREE.SphereGeometry(1, 18, 12);
const LUMP = new THREE.IcosahedronGeometry(1, 2);
const TUBE = new THREE.CylinderGeometry(1, 1, 1, 12);
const col = (h) => new THREE.Color(h);
const _c = new THREE.Color();

// ---------- the oak ----------
export const ROOST = { x: 0, z: 20, trunk: [5.6, 21.5], branch: groundHeight(5.6, 21.5) + 8 };
export function makeOak() {
  const [tx, tz] = ROOST.trunk, y0 = groundHeight(tx, tz), by = ROOST.branch;
  const bark = (v) => _c.set('#6b4a3a').lerp(col('#a07656'), 0.5 + 0.5 * Math.sin(v.x * 9 + v.z * 7) * Math.sin(v.y * 3));
  const g = new THREE.Group(), wood = [], leaves = [];
  wood.push({ geo: new THREE.CylinderGeometry(1.05, 1.9, 9.5, 14, 6), matrix: M(tx, y0 + 4.6, tz), color: bark });
  for (let i = 0; i < 5; i++) { const a = i * 1.26; wood.push({ geo: BALL, matrix: M(tx + Math.cos(a) * 1.7, y0 + 0.25, tz + Math.sin(a) * 1.7, 0, -a, 0, 1.3, 0.55, 0.5), color: bark }); }
  // the long branch the bats hang from
  const limb = new THREE.CatmullRomCurve3([[tx, by - 0.9, tz], [3.4, by + 0.15, 20.6], [1.6, by, 20], [-1.8, by, 20], [-4.4, by + 0.45, 19.8]].map((p) => new THREE.Vector3(...p)));
  wood.push({ geo: new THREE.TubeGeometry(limb, 26, 0.15, 9), matrix: M(), color: bark });
  wood.push({ geo: BALL, matrix: M(-4.4, by + 0.45, 19.8, 0, 0, 0, 0.17), color: bark });
  // an owl-sized hole with a warm dark inside
  wood.push({ geo: BALL, matrix: M(tx - 0.95, y0 + 5.2, tz + 0.75, 0, -0.9, 0, 0.45, 0.62, 0.16), color: col('#2f1f24') });
  const lo = col('#3f8a4a'), hi = col('#9ad86a');
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, q = Math.sqrt((i + 0.5) / 26), r = 5.6 * q, yy = by + 3.4 + (1 - q * q) * 3.4 + Math.sin(i * 5) * 0.5;
    leaves.push({ geo: LUMP, matrix: M(tx - 1 + Math.cos(a) * r, yy, tz + 1 + Math.sin(a) * r, i, i * 2, 0, 1.9 + 0.5 * Math.sin(i * 3)), color: lo.clone().lerp(hi, clamp((yy - by - 3) / 4.5, 0, 1)) });
  }
  // leaves along the branch tip
  for (const [x, y, z, s] of [[-4.7, 0.7, 19.7, 0.75], [-5.4, 0.4, 20.2, 0.55], [-4.1, 1.15, 19.4, 0.5], [3.2, 1.1, 20.6, 0.6]]) leaves.push({ geo: LUMP, matrix: M(x, by + y, z, x, y, 0, s), color: lo.clone().lerp(hi, 0.5) });
  const w = new THREE.Mesh(mergeColored(wood), gardenMat({}, { self: 0.1, glow: 0.12 }));
  const l = new THREE.Mesh(mergeColored(leaves), gardenMat({}, { trans: 0.45, self: 0.08, glow: 0.08, leafy: true }));
  w.castShadow = w.receiveShadow = l.castShadow = true;
  g.add(w, l);
  return g;
}

// ---------- surprises in the dark ----------
const mesh = (parts, o = {}) => { const m = new THREE.Mesh(mergeColored(parts), gardenMat({ side: THREE.DoubleSide }, { self: 0.12, glow: 0.05, ...o })); m.castShadow = true; return m; };
const eyesOn = (g, list) => { // open eyes and closed eyes, swapped when something wakes
  const open = [], shut = [];
  for (const [x, y, z, r] of list) {
    open.push({ geo: BALL, matrix: M(x, y, z, 0, 0, 0, r, r, r * 0.6), color: col('#ffffff') }, { geo: BALL, matrix: M(x, y, z + r * 0.45, 0, 0, 0, r * 0.55, r * 0.6, r * 0.35), color: col('#2a1f30') });
    shut.push({ geo: BALL, matrix: M(x, y - r * 0.3, z + r * 0.3, 0, 0, 0, r, r * 0.16, r * 0.4), color: col('#2a1f30') });
  }
  g.userData.open = mesh(open, { glow: 0.5 }); g.userData.shut = mesh(shut);
  g.userData.open.visible = false;
  g.add(g.userData.open, g.userData.shut);
};

const MAKE = {
  cow() {
    const g = new THREE.Group(), white = col('#fff7f2'), patch = col('#5a4458'), pink = col('#ffb0c4'), horn = col('#f3dfb4');
    const spots = (v) => (Math.sin(v.x * 3.4 + 1) * Math.sin(v.z * 3.1 + v.y * 2.2) > 0.33 ? patch : white);
    const p = [
      { geo: BALL, matrix: M(0, 0.85, 0, 0, 0, 0, 0.95, 0.85, 1.5), color: spots },
      { geo: BALL, matrix: M(0, 1.35, 1.6, 0, 0, 0, 0.5, 0.5, 0.5), color: white },
      { geo: BALL, matrix: M(0, 1.15, 2, 0, 0, 0, 0.4, 0.29, 0.28), color: pink },
      { geo: BALL, matrix: M(0.12, 1.2, 2.25, 0, 0, 0, 0.055, 0.075, 0.04), color: patch }, { geo: BALL, matrix: M(-0.12, 1.2, 2.25, 0, 0, 0, 0.055, 0.075, 0.04), color: patch },
      { geo: BALL, matrix: M(0, 1.62, 1.92, 0, 0, 0, 0.2, 0.16, 0.12), color: patch },
    ];
    for (const s of [-1, 1]) {
      p.push({ geo: BALL, matrix: M(s * 0.62, 1.5, 1.5, 0, 0, s * -0.3, 0.27, 0.13, 0.07), color: patch }, { geo: new THREE.ConeGeometry(0.08, 0.34, 8), matrix: M(s * 0.27, 1.92, 1.52, 0, 0, s * -0.4), color: horn });
      p.push({ geo: BALL, matrix: M(s * 0.65, 0.2, 1.05, 0, s * 0.3, 0, 0.18, 0.17, 0.5), color: white }, { geo: BALL, matrix: M(s * 0.8, 0.2, -0.9, 0, s * 0.4, 0, 0.2, 0.18, 0.5), color: white });
    }
    g.add(mesh(p)); eyesOn(g, [[-0.2, 1.48, 2.0, 0.1], [0.2, 1.48, 2.0, 0.1]]);
    return g;
  },
  hedgehog() {
    const g = new THREE.Group(), p = [{ geo: BALL, matrix: M(0, 0.45, -0.1, 0, 0, 0, 0.55, 0.45, 0.62), color: col('#7a5a48') }, { geo: BALL, matrix: M(0, 0.36, 0.45, 0, 0, 0, 0.3, 0.27, 0.36), color: col('#f1d3b0') }, { geo: BALL, matrix: M(0, 0.36, 0.83, 0, 0, 0, 0.075), color: col('#2a1f30') }];
    const spike = new THREE.ConeGeometry(0.045, 0.3, 5), up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
    for (let i = 0; i < 120; i++) {
      const y = 1 - (i / 119) * 1.05, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4, d = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
      if (d.z > 0.62) continue;
      q.setFromUnitVectors(up, new THREE.Vector3(d.x, d.y, d.z - 0.5).normalize());
      p.push({ geo: spike, matrix: new THREE.Matrix4().compose(new THREE.Vector3(d.x * 0.57, 0.47 + d.y * 0.47, -0.1 + d.z * 0.64), q, new THREE.Vector3(1, 1, 1)), color: i % 3 ? col('#5d4438') : col('#e2c59c') });
    }
    // somebody has been to a party
    p.push({ geo: new THREE.ConeGeometry(0.2, 0.52, 14), matrix: M(0.05, 1.08, 0.22, 0.15, 0, -0.2), color: (v) => (Math.sin(v.y * 34) > 0 ? col('#ff5fa8') : col('#ffe27a')) }, { geo: BALL, matrix: M(0.1, 1.37, 0.26, 0, 0, 0, 0.075), color: col('#9ad8ff') });
    g.add(mesh(p)); eyesOn(g, [[-0.13, 0.48, 0.7, 0.07], [0.13, 0.48, 0.7, 0.07]]);
    return g;
  },
  owl() {
    const g = new THREE.Group(), brown = col('#9a7050'), cream = col('#f7e3c3'), p = [
      { geo: TUBE, matrix: M(0, 0.6, 0, 0, 0, 0, 0.5, 1.3, 0.5), color: col('#7d5a44') }, { geo: TUBE, matrix: M(0, 1.26, 0, 0, 0, 0, 0.46, 0.03, 0.46), color: col('#e0bd8c') },
      { geo: BALL, matrix: M(0, 1.92, 0, 0, 0, 0, 0.5, 0.66, 0.45), color: (v) => (v.z > 0.45 ? (Math.sin(v.x * 15) * Math.sin(v.y * 15) > 0.35 ? brown : cream) : brown) },
      { geo: BALL, matrix: M(0, 2.5, 0.03, 0, 0, 0, 0.47, 0.4, 0.42), color: brown }, { geo: new THREE.ConeGeometry(0.07, 0.2, 8), matrix: M(0, 2.4, 0.5, 2.3, 0, 0), color: col('#ffb03b') },
    ];
    for (const s of [-1, 1]) {
      p.push({ geo: BALL, matrix: M(s * 0.19, 2.55, 0.3, 0, 0, 0, 0.21, 0.22, 0.14), color: cream }, { geo: new THREE.ConeGeometry(0.1, 0.28, 8), matrix: M(s * 0.3, 2.9, 0.02, 0, 0, s * -0.35), color: brown }, { geo: BALL, matrix: M(s * 0.48, 1.95, 0, 0, 0, s * 0.12, 0.13, 0.5, 0.33), color: col('#7f5a3e') });
      p.push({ geo: new THREE.TorusGeometry(0.19, 0.026, 8, 24), matrix: M(s * 0.2, 2.55, 0.47), color: col('#ff5fa8') }); // reading glasses
    }
    g.add(mesh(p)); eyesOn(g, [[-0.19, 2.56, 0.42, 0.13], [0.19, 2.56, 0.42, 0.13]]);
    return g;
  },
  pants() {
    const g = new THREE.Group(), wood = col('#a07656');
    const line = new THREE.CatmullRomCurve3([[-2.6, 3.5, 0], [0, 3.15, 0], [2.6, 3.5, 0]].map((p) => new THREE.Vector3(...p)));
    g.add(mesh([{ geo: TUBE, matrix: M(-2.6, 1.75, 0, 0, 0, 0, 0.09, 3.6, 0.09), color: wood }, { geo: TUBE, matrix: M(2.6, 1.75, 0, 0, 0, 0, 0.09, 3.6, 0.09), color: wood }, { geo: new THREE.TubeGeometry(line, 16, 0.025, 5), matrix: M(), color: col('#f4ead8') }]));
    const sh = new THREE.Shape();
    sh.moveTo(-1.05, 0); sh.lineTo(1.05, 0); sh.lineTo(1.2, -0.75); sh.quadraticCurveTo(0.5, -0.8, 0.3, -1.45); sh.lineTo(-0.3, -1.45); sh.quadraticCurveTo(-0.5, -0.8, -1.2, -0.75); sh.closePath();
    const cloth = new THREE.ShapeGeometry(sh, 8), dot = new THREE.CircleGeometry(0.115, 14), parts = [{ geo: cloth, matrix: M(), color: col('#ffffff') }];
    for (const [x, y] of [[-0.75, -0.35], [-0.3, -0.55], [0.15, -0.3], [0.62, -0.5], [0.95, -0.25], [0, -0.95], [-0.95, -0.62], [0.12, -1.3], [-0.38, -0.2]]) for (const z of [-0.012, 0.012]) parts.push({ geo: dot, matrix: M(x, y, z), color: col('#ff4f9e') });
    for (const z of [-0.01, 0.01]) parts.push({ geo: new THREE.PlaneGeometry(2.1, 0.1), matrix: M(0, -0.05, z), color: col('#ff8fc6') });
    const p = mesh(parts, { self: 0.25, trans: 0.6 });
    p.position.set(0, 3.17, 0);
    g.add(p); g.userData.cloth = p;
    return g;
  },
  duck() {
    const g = new THREE.Group(), y = col('#ffd62e'), p = [{ geo: BALL, matrix: M(0, 0.32, 0, 0, 0, 0, 0.55, 0.4, 0.72), color: y }, { geo: BALL, matrix: M(0, 0.6, -0.62, 0.7, 0, 0, 0.2, 0.12, 0.3), color: y }, { geo: BALL, matrix: M(0, 0.92, 0.42, 0, 0, 0, 0.36), color: y }, { geo: BALL, matrix: M(0, 0.86, 0.8, 0, 0, 0, 0.19, 0.07, 0.17), color: col('#ff8a2b') }];
    for (const s of [-1, 1]) p.push({ geo: BALL, matrix: M(s * 0.5, 0.42, -0.05, 0, 0, 0, 0.12, 0.23, 0.4), color: col('#ffc414') });
    // and a very small pirate hat
    p.push({ geo: BALL, matrix: M(0, 1.24, 0.4, 0, 0, 0, 0.36, 0.09, 0.2), color: col('#3a2d46') }, { geo: BALL, matrix: M(0, 1.32, 0.4, 0, 0, 0, 0.2, 0.17, 0.13), color: col('#3a2d46') }, { geo: BALL, matrix: M(0, 1.32, 0.53, 0, 0, 0, 0.055), color: col('#ffffff') });
    g.add(mesh(p, { self: 0.2 })); eyesOn(g, [[-0.15, 1.0, 0.72, 0.075], [0.15, 1.0, 0.72, 0.075]]);
    return g;
  },
};
const LIST = [
  { id: 'cow', x: -7.5, z: 3, turn: 0.7, h: 2.6, word: { da: 'ko', en: 'cow', swatch: '#ffb0c4', icon: '\u{1F42E}' }, sound: 'moo' },
  { id: 'hedgehog', x: 6.5, z: 6, turn: -0.5, h: 1.9, size: 1.25, word: { da: 'pindsvin', en: 'hedgehog', swatch: '#c99a6a', icon: '\u{1F994}' }, sound: 'sniff' },
  { id: 'owl', x: -15, z: -9, turn: 0.9, h: 3.4, word: { da: 'ugle', en: 'owl', swatch: '#d9a566', icon: '\u{1F989}' }, sound: 'hoot' },
  { id: 'pants', x: -2.5, z: -17, turn: 0.15, h: 3.9, word: { da: 'underbukser!', en: 'underpants!', swatch: '#ff4f9e', icon: '\u{1FA72}' }, sound: 'flutter' },
  { id: 'duck', x: POND.x - 1.5, z: POND.z + 1, turn: -0.4, h: 1.9, word: { da: 'badeand', en: 'rubber duck', swatch: '#ffd62e', icon: '\u{1F986}' }, sound: 'quack' },
];
export const AVOID = LIST.map((l) => [l.x, l.z]);

export class Sleepers {
  constructor(scene) {
    this.list = LIST.map((l) => {
      const g = MAKE[l.id](), y = l.id === 'duck' ? POND.level - 0.08 : groundHeight(l.x, l.z) - 0.05;
      g.position.set(l.x, y, l.z); g.rotation.y = l.turn; g.scale.setScalar(l.size || 1);
      scene.add(g);
      return { ...l, g, y, awake: 9, rest: 0, top: new THREE.Vector3(l.x, y + l.h, l.z) };
    });
  }
  // The squeak has reached it. Returns true when it has something to say for itself.
  wake(s) {
    if (s.rest > 0) return false;
    s.awake = 0; s.rest = 16;
    return true;
  }
  update(dt, t) {
    for (const s of this.list) {
      s.awake += dt; s.rest -= dt;
      const up = s.awake < 3.2, k = up ? Math.exp(-s.awake * 1.3) : 0, size = s.size || 1;
      if (s.g.userData.open) { s.g.userData.open.visible = up; s.g.userData.shut.visible = !up; }
      const breathe = up ? 0 : 0.018 * Math.sin(t * 1.5 + s.x);
      s.g.scale.set(size * (1 - breathe * 0.4 - k * 0.12 * Math.sin(s.awake * 15)), size * (1 + breathe + k * 0.2 * Math.sin(s.awake * 15)), size);
      s.g.position.y = s.y + (s.id === 'duck' ? Math.sin(t * 1.2) * 0.04 : 0);
      if (s.id === 'duck') s.g.rotation.y = s.turn + Math.sin(t * 0.3) * 0.5 + (up ? s.awake * 3.9 * Math.exp(-s.awake) : 0);
      if (s.g.userData.cloth) { s.g.userData.cloth.rotation.x = Math.sin(t * 1.4) * 0.13 + k * Math.sin(s.awake * 11) * 1.9; s.g.userData.cloth.scale.x = 1 + 0.03 * Math.sin(t * 3); }
    }
  }
}
