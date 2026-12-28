// The bats, built facing +z, about half a unit long. Three kinds, each with its own trick.
import * as THREE from './vendor/three.module.js';
import { gardenMat } from './materials.js';
import { mergeColored, M, clamp } from './util.js';

export const SPECIES = {
  pip: {
    da: 'dværgflagermus', en: 'pipistrelle', name: 'Pip', swatch: '#b9714a',
    fur: '#a9643f', back: '#7f452b', belly: '#e6b98f', skin: '#5b3440', wing: '#6d3f4e', ear: [0.085, 0.15], feet: 1, size: 0.86, speed: 2.75,
  },
  vand: {
    da: 'vandflagermus', en: "Daubenton's bat", name: 'Plask', swatch: '#8d93ad',
    fur: '#80809a', back: '#5d5f7c', belly: '#f1eef2', skin: '#6a4a5e', wing: '#565a80', ear: [0.085, 0.17], feet: 1.9, size: 1, speed: 2.5,
  },
  ore: {
    da: 'langøret flagermus', en: 'long-eared bat', name: 'Øre', swatch: '#d9ad7c',
    fur: '#c99a68', back: '#a07444', belly: '#f6e2c4', skin: '#a5686c', wing: '#8b5f60', ear: [0.12, 0.44], feet: 1, size: 0.96, speed: 2.25,
  },
};

const BALL = new THREE.SphereGeometry(1, 18, 13);
const _c = new THREE.Color();
const col = (h) => new THREE.Color(h);

// A bat's wing is a hand: a short arm, then very long fingers with skin stretched between them.
function wingPiece(pts, scallops, ribs, sp) {
  const sh = new THREE.Shape();
  sh.moveTo(...pts[0]);
  for (let i = 1; i < pts.length; i++) {
    if (scallops.includes(i)) {
      const a = pts[i - 1], b = pts[i];
      sh.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.09, b[0], b[1]);
    } else sh.lineTo(...pts[i]);
  }
  sh.closePath();
  const flat = new THREE.ShapeGeometry(sh, 6).rotateX(Math.PI / 2); // shape y becomes +z (forward)
  const skin = col(sp.wing), light = col(sp.wing).lerp(col('#ff9fb8'), 0.35), bone = col(sp.skin).lerp(col('#ffb9a0'), 0.45);
  const parts = [{ geo: flat, matrix: new THREE.Matrix4(), color: (v) => _c.copy(light).lerp(skin, clamp(v.z * 1.6 + 0.6, 0, 1)) }];
  for (const [x0, z0, x1, z1, r] of ribs) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    parts.push({ geo: BALL, matrix: M((x0 + x1) / 2, 0, (z0 + z1) / 2, 0, Math.atan2(x1 - x0, z1 - z0), 0, r, r, len / 2 + r), color: bone });
  }
  return mergeColored(parts);
}

export class Bat {
  constructor(kind = 'pip', { bow = true, baby = false } = {}) {
    const sp = (this.sp = SPECIES[kind]);
    this.kind = kind;
    this.group = new THREE.Group();
    this.inner = new THREE.Group();
    this.group.add(this.inner);
    this.scale = sp.size * (baby ? 0.62 : 1);
    this.group.scale.setScalar(this.scale);
    const mat = gardenMat({}, { self: 0.2, glow: 0.3, hides: 0.1 });
    const thin = gardenMat({ side: THREE.DoubleSide }, { trans: 0.9, self: 0.22, glow: 0.28, hides: 0.1 });
    const fur = col(sp.fur), back = col(sp.back), belly = col(sp.belly), skin = col(sp.skin), dark = col('#2a1f30'), white = col('#ffffff'), pale = belly.clone().lerp(white, 0.45), pink = col('#ff8fb8');
    const furry = (v) => {
      const fuzz = 0.06 * Math.sin(v.x * 21 + v.z * 9) * Math.sin(v.z * 17 + v.y * 13);
      return v.y < -0.15 ? _c.copy(fur).lerp(belly, clamp(-v.y * 1.5 + fuzz, 0, 1)) : _c.copy(fur).lerp(back, clamp(v.y + fuzz * 3, 0, 1));
    };

    this.body = new THREE.Group();
    this.inner.add(this.body);
    this.body.add(new THREE.Mesh(mergeColored([
      { geo: BALL, matrix: M(0, 0, -0.02, 0, 0, 0, 0.17, 0.155, 0.25), color: furry },
      { geo: BALL, matrix: M(0, 0.03, 0.14, 0, 0, 0, 0.15, 0.13, 0.13), color: furry },
    ]), mat));
    // the tummy gets rounder with every bite
    this.tummy = new THREE.Mesh(mergeColored([
      { geo: new THREE.SphereGeometry(1, 40, 28), matrix: M(0, 0, 0, 0, 0, 0, 1), color: (v) => { // a pale fluffy patch with a ragged edge
        const r = Math.hypot(v.x, v.z), edge = 0.7 + 0.05 * Math.sin(Math.atan2(v.z, v.x) * 11);
        return _c.copy(pale).lerp(fur, v.y > 0 ? 1 : clamp((r - edge) * 9, 0, 1));
      } },
      { geo: BALL, matrix: M(0, -0.985, -0.12, 0, 0, 0, 0.075, 0.03, 0.055), color: pink }, // belly button
    ]), mat);
    this.tummy.position.set(0, -0.05, -0.02);
    this.body.add(this.tummy);
    // legs, feet and the skin between them
    const feet = [];
    for (const s of [-1, 1]) {
      feet.push({ geo: BALL, matrix: M(s * 0.075, -0.02, -0.29, 0, 0, 0, 0.022, 0.022, 0.09), color: skin });
      for (let t = -1; t <= 1; t++) feet.push({ geo: BALL, matrix: M(s * 0.075 + t * 0.022 * sp.feet, -0.02, -0.38 - 0.02 * sp.feet, 0, t * 0.35, 0, 0.012 * sp.feet, 0.012 * sp.feet, 0.035 * sp.feet), color: skin });
    }
    const tail = new THREE.Shape();
    tail.moveTo(-0.09, 0.02); tail.lineTo(0.09, 0.02); tail.lineTo(0.075, -0.13); tail.quadraticCurveTo(0.03, -0.1, 0, -0.18); tail.quadraticCurveTo(-0.03, -0.1, -0.075, -0.13);
    feet.push({ geo: new THREE.ShapeGeometry(tail, 5).rotateX(Math.PI / 2), matrix: M(0, 0, -0.22), color: col(sp.wing) });
    this.inner.add(new THREE.Mesh(mergeColored(feet), thin));

    // head
    this.head = new THREE.Group();
    this.head.position.set(0, 0.05, 0.24);
    this.inner.add(this.head);
    const face = [
      { geo: BALL, matrix: M(0, 0.02, 0.06, 0, 0, 0, 0.155, 0.14, 0.14), color: (v) => _c.copy(fur).lerp(back, clamp(v.y - v.z, 0, 1)) },
      { geo: BALL, matrix: M(0, -0.03, 0.17, 0, 0, 0, 0.078, 0.055, 0.065), color: belly },
      { geo: BALL, matrix: M(0, -0.002, 0.232, 0, 0, 0, 0.03, 0.02, 0.018), color: skin },
    ];
    for (const s of [-1, 1]) {
      face.push({ geo: BALL, matrix: M(s * 0.1, -0.02, 0.155, 0, 0, 0, 0.032, 0.02, 0.016), color: pink });
      face.push({ geo: new THREE.ConeGeometry(0.011, 0.034, 6), matrix: M(s * 0.026, -0.088, 0.2, Math.PI, 0, 0), color: white }); // tiny teeth
    }
    if (bow) {
      const hot = col('#ff4f9e');
      for (const s of [-1, 1]) face.push({ geo: BALL, matrix: M(s * 0.065, 0.165, 0.02, 0, 0, s * 0.35, 0.065, 0.045, 0.03), color: hot });
      face.push({ geo: BALL, matrix: M(0, 0.165, 0.025, 0, 0, 0, 0.026), color: col('#ffc2e0') });
    }
    this.head.add(new THREE.Mesh(mergeColored(face), mat));
    this.eyes = new THREE.Mesh(mergeColored([-1, 1].flatMap((s) => [
      { geo: BALL, matrix: M(s * 0.068, 0, 0, 0, 0, 0, 0.041, 0.047, 0.03), color: dark },
      { geo: BALL, matrix: M(s * 0.068 + 0.012, 0.018, 0.026, 0, 0, 0, 0.014, 0.014, 0.008), color: white },
      { geo: BALL, matrix: M(s * 0.068 - 0.012, -0.015, 0.028, 0, 0, 0, 0.007, 0.007, 0.005), color: white },
    ])), mat);
    this.eyes.position.set(0, 0.045, 0.172);
    this.head.add(this.eyes);
    this.mouth = new THREE.Mesh(BALL, new THREE.MeshBasicMaterial({ color: '#7c1f3c' }));
    this.mouth.position.set(0, -0.065, 0.2);
    this.head.add(this.mouth);
    this.ears = [];
    const [ew, eh] = sp.ear;
    const earGeo = mergeColored([
      { geo: BALL, matrix: M(0, eh * 0.8, 0, 0, 0, 0, ew, eh, 0.022), color: fur },
      { geo: BALL, matrix: M(0, eh * 0.78, 0.014, 0, 0, 0, ew * 0.72, eh * 0.82, 0.016), color: pink.clone().lerp(skin, 0.25) },
      { geo: BALL, matrix: M(0, eh * 0.42, 0.034, 0, 0, 0, ew * 0.2, eh * 0.34, 0.01), color: skin },
    ]);
    for (const s of [-1, 1]) {
      const p = new THREE.Group();
      p.position.set(s * 0.09, 0.1, 0.03);
      p.add(new THREE.Mesh(earGeo, mat));
      this.head.add(p);
      this.ears.push([p, s]);
    }

    // wings in two pieces, so they can beat and fold
    const inGeo = wingPiece([[0, 0.12], [0.36, 0.17], [0.4, -0.27], [0.2, -0.27], [0, -0.22]], [3, 4], [[0, 0.12, 0.36, 0.17, 0.018], [0.36, 0.17, 0.4, -0.27, 0.01], [0.36, 0.17, 0.2, -0.27, 0.009]], sp);
    const outGeo = wingPiece([[0, 0.17], [0.3, 0.15], [0.62, -0.06], [0.36, -0.24], [0.04, -0.27]], [3, 4], [[0, 0.17, 0.3, 0.15, 0.014], [0.3, 0.15, 0.62, -0.06, 0.01], [0, 0.17, 0.36, -0.24, 0.009], [0, 0.17, 0.05, 0.27, 0.013]], sp);
    this.wings = [];
    for (const s of [-1, 1]) {
      const a = new THREE.Group(), b = new THREE.Group(), side = new THREE.Group();
      side.scale.x = s;
      side.position.set(s * 0.1, 0.05, 0.04);
      a.add(new THREE.Mesh(inGeo, thin));
      b.position.x = 0.36;
      b.add(new THREE.Mesh(outGeo, thin));
      a.add(b); side.add(a); this.inner.add(side);
      this.wings.push([a, b, side, s]);
    }
    this.group.traverse((o) => { if (o.isMesh) o.castShadow = true; });

    this.hang = 0;        // 0 flying, 1 hanging by its toes
    this.fold = 0;        // wings wrapped round like a blanket
    this.food = 0; this.full = 0; // 0..1, how round the tummy is
    this.sleepy = 0; this.open = 0; this.openFor = 0;
    this.flapT = 9; this.wiggleT = 9; this.spinT = 9; this.blinkT = 1 + Math.random() * 3;
    this.ph = Math.random() * 6; this.party = 0;
  }
  flap() { this.flapT = 0; }
  wiggle() { this.wiggleT = 0; }
  spin() { this.spinT = 0; }
  say(sec = 0.3) { this.openFor = sec; }

  update(dt, t) {
    this.flapT += dt; this.wiggleT += dt; this.spinT += dt; this.openFor -= dt;
    const ease = (a, b, k) => a + (b - a) * Math.min(1, dt * k);
    this.full = ease(this.full, this.food, 5);
    this.open = ease(this.open, this.openFor > 0 ? 1 : 0, 18);
    const h = this.hang, f = this.fold;
    this.inner.rotation.x = h * Math.PI / 2;
    this.head.rotation.x = h * Math.PI / 2 * 0.92 + this.sleepy * 0.25;
    this.head.rotation.z = Math.sin(t * 1.3 + this.ph) * 0.08 * (1 - this.sleepy);
    const beat = t * (this.flapT < 0.6 ? 26 : 13) + this.ph;
    const up = Math.sin(beat), lag = Math.sin(beat - 0.9);
    const p = this.party, clap = 0.5 + 0.5 * Math.sin(t * 8 + this.ph), mix = (x, y, k) => x + (y - x) * k;
    // folded wings go round the tummy, however round it is; at the party they open wide and clap in front of it
    const foldA = mix(-1 + this.full * 0.25 + 0.03 * Math.sin(t * 1.6 + this.ph), mix(-0.2, -0.7, clap), p), foldB = mix(-1.85, mix(-0.4, -1.68, clap), p);
    for (const [a, b, side, s] of this.wings) {
      side.position.set(s * (0.1 + f * 0.07), 0.05 + f * 0.03, 0.04);
      a.rotation.z = (up * 0.62 + 0.12) * (1 - f) + f * foldA;
      b.rotation.z = (lag * 0.5 - 0.1) * (1 - f) + f * foldB;
    }
    const g = 0.155 + this.full * 0.07;
    this.tummy.scale.set(g * 1.04, g, g * 1.12);
    this.tummy.position.y = -0.03 - this.full * 0.07;
    const breathe = 1 + 0.02 * Math.sin(t * 1.8 + this.ph);
    this.body.scale.set(breathe, breathe, 1);
    this.inner.position.y = (1 - h) * (Math.sin(beat) * -0.035 + (this.flapT < 0.6 ? Math.sin(this.flapT / 0.6 * Math.PI) * 0.12 : 0));
    this.inner.rotation.z = (this.wiggleT < 1.2 ? Math.sin(this.wiggleT * 17) * 0.28 * (1 - this.wiggleT / 1.2) : 0) + (this.spinT < 1 ? this.spinT * Math.PI * 2 : 0);
    this.inner.rotation.y = this.party * Math.sin(t * 4 + this.ph) * 0.35;
    this.mouth.scale.set(0.045, 0.004 + 0.05 * this.open, 0.03);
    this.mouth.visible = this.open > 0.05;
    this.blinkT -= dt;
    if (this.blinkT < 0) this.blinkT = 2 + Math.random() * 3;
    this.eyes.scale.y = this.blinkT < 0.12 ? 0.12 : Math.max(0.12, 1 - this.sleepy);
    const twitch = Math.max(0, Math.sin(t * 2.1 + this.ph) - 0.85) * 1.6;
    for (const [p, s] of this.ears) p.rotation.set(-0.12 + this.open * 0.2, 0, -s * (0.3 + twitch + this.sleepy * 0.5));
  }
}

// The pictures on the menu buttons, drawn with the game itself.
export function portraits(size = 260) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setSize(size, size);
  const cam = new THREE.PerspectiveCamera(21, 1, 0.1, 20), out = {};
  for (const kind of Object.keys(SPECIES)) {
    const scene = new THREE.Scene(), b = new Bat(kind);
    scene.add(new THREE.HemisphereLight('#fff4fb', '#b98fb8', 2.6));
    const sun = new THREE.DirectionalLight('#fff3dc', 2); sun.position.set(1, 3, 4); scene.add(sun);
    b.group.scale.setScalar(1); b.group.rotation.set(0.62, -0.3, 0); b.ph = 0; b.food = b.full = 0.35;
    b.update(0.001, 0.09); b.head.rotation.x = -0.5; b.head.rotation.z = 0.1;
    scene.add(b.group);
    cam.position.set(0, kind === 'ore' ? 0.36 : 0.12, 3.7); cam.lookAt(0, kind === 'ore' ? 0.2 : 0.02, 0);
    r.render(scene, cam);
    out[kind] = r.domElement.toDataURL();
  }
  r.dispose();
  return out;
}
