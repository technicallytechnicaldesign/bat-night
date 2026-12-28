// Dinner. Hard to see in the dark until a squeak finds it.
import * as THREE from './vendor/three.module.js';
import { gardenMat, U } from './materials.js';
import { mergeColored, M, glowTexture, clamp } from './util.js';
import { groundHeight, POND } from './world.js';

const BALL = new THREE.SphereGeometry(1, 12, 9);
const GLOW = glowTexture();
const col = (h) => new THREE.Color(h);

// body: [half width, half length]; wing: [length, width, tilt back]; legs: how long
export const BUGS = {
  myg:   { da: 'myg', en: 'mosquito', swatch: '#8fd6ff', body: [0.05, 0.17], c: '#7d86a8', stripe: '#cfd6ee', wing: [0.26, 0.07, 0.5], w: '#dff3ff', legs: 0.24, nose: 1, size: 1.15 },
  moth:  { da: 'natsværmer', en: 'moth', swatch: '#ffc98f', body: [0.09, 0.17], c: '#a87a55', stripe: '#f0d8b4', wing: [0.36, 0.24, 0.25], w: '#e9bf8d', legs: 0, fluffy: 1, size: 1.15, ears: 1 },
  stank: { da: 'stankelben', en: 'crane fly', swatch: '#d8c48a', body: [0.04, 0.24], c: '#9c8658', stripe: '#c9b88a', wing: [0.34, 0.07, 0.35], w: '#fff3cf', legs: 0.46, size: 1.05 },
  guld:  { da: 'guldøje', en: 'lacewing', swatch: '#a8f08a', body: [0.045, 0.2], c: '#8ed95f', stripe: '#d4ff9c', wing: [0.38, 0.13, 0.55], w: '#d9ffc9', legs: 0.1, eye: '#ffcc33', size: 1.15 },
  bille: { da: 'bille', en: 'beetle', swatch: '#c79bff', body: [0.13, 0.19], c: '#6a4bb0', stripe: '#8d6ae0', wing: [0.25, 0.09, 0.4], w: '#eadfff', legs: 0.13, size: 1.1 },
  vaar:  { da: 'vårflue', en: 'caddisfly', swatch: '#ffd9a0', body: [0.06, 0.18], c: '#8f6b4a', stripe: '#bb946b', wing: [0.33, 0.12, 0.75], w: '#d9b184', legs: 0.14, feelers: 1, size: 1.15 },
};
// the picture on the word card
for (const b of Object.values(BUGS)) {
  b.draw = (g) => {
    g.save(); g.translate(118, 134); g.lineCap = 'round';
    g.strokeStyle = '#4a3a52'; g.lineWidth = 4;
    if (b.legs) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(0, i * 12 - 8); g.quadraticCurveTo(s * 100 * b.legs, i * 14 - 34, s * (30 + 90 * b.legs), i * 22 + 4 + b.legs * 40); g.stroke(); }
    for (const s of [-1, 1]) { g.save(); g.rotate(s * b.wing[2] * 0.8); g.fillStyle = b.w; g.strokeStyle = b.swatch; g.lineWidth = 5; g.beginPath(); g.ellipse(s * b.wing[0] * 105, -6, b.wing[0] * 108, 10 + b.wing[1] * 100, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
    g.fillStyle = b.c; g.beginPath(); g.ellipse(0, 8, 12 + b.body[0] * 105, 20 + b.body[1] * 120, 0, 0, 7); g.fill();
    g.strokeStyle = b.stripe; g.lineWidth = 6; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-6 - b.body[0] * 60, i * 13 + 4); g.lineTo(6 + b.body[0] * 60, i * 13 + 4); g.stroke(); }
    for (const s of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(s * 11, -30, 12, 0, 7); g.fill(); g.fillStyle = '#2a1f30'; g.beginPath(); g.arc(s * 9, -31, 6, 0, 7); g.fill(); }
    g.restore();
  };
}

function build(k) {
  const b = BUGS[k], c = col(b.c), st = col(b.stripe), dark = col('#2a1f30'), white = col('#ffffff'), [bw, bl] = b.body;
  const parts = [{ geo: BALL, matrix: M(0, 0, 0, 0, 0, 0, bw, bw, bl), color: (v) => (Math.sin(v.z * 11) > 0.35 ? st : c) }];
  parts.push({ geo: BALL, matrix: M(0, 0.01, bl * 0.95, 0, 0, 0, Math.max(0.065, bw * 0.8)), color: c });
  for (const s of [-1, 1]) {
    parts.push({ geo: BALL, matrix: M(s * 0.055, 0.04, bl + 0.05, 0, 0, 0, 0.047), color: b.eye ? col(b.eye) : white });
    parts.push({ geo: BALL, matrix: M(s * 0.06, 0.047, bl + 0.088, 0, 0, 0, 0.024), color: dark });
    if (b.legs) for (let i = 0; i < 3; i++) parts.push({ geo: BALL, matrix: new THREE.Matrix4().multiply(M(s * bw, -bw * 0.5, 0.08 - i * 0.08, 0, s * (i - 1) * 0.5, s * -0.9)).multiply(M(s * b.legs / 2, 0, 0, 0, 0, 0, b.legs / 2, 0.009, 0.009)), color: dark });
    if (b.fluffy || b.feelers) parts.push({ geo: BALL, matrix: M(s * 0.09, 0.11, bl + 0.1, -0.6, s * 0.5, 0, b.fluffy ? 0.028 : 0.009, 0.01, b.feelers ? 0.2 : 0.1), color: st });
  }
  if (b.fluffy) parts.push({ geo: BALL, matrix: M(0, 0.02, bl * 0.5, 0, 0, 0, 0.12, 0.11, 0.09), color: st });
  if (b.nose) parts.push({ geo: BALL, matrix: M(0, -0.03, bl + 0.16, 0.25, 0, 0, 0.01, 0.01, 0.11), color: dark });
  const wing = new THREE.SphereGeometry(1, 12, 6).applyMatrix4(M(b.wing[0], 0, 0, 0, 0, 0, b.wing[0], 0.006, b.wing[1])).applyMatrix4(M(0, 0, 0, 0, b.wing[2], 0));
  return { body: mergeColored(parts), wing: mergeColored([{ geo: wing, matrix: M(), color: (v) => (b.fluffy && Math.sin(v.x * 17) > 0.6 ? c : col(b.w)) }]) };
}
const built = {};
const _v = new THREE.Vector3();

export class Bug {
  constructor(scene, kind) {
    this.kind = kind; this.b = BUGS[kind];
    const g = (built[kind] ||= build(kind));
    this.group = new THREE.Group();
    const opts = { self: 0.25, glow: 0.1 };
    this.mat = gardenMat({ emissive: this.b.swatch, emissiveIntensity: 0 }, opts);
    this.group.add(new THREE.Mesh(g.body, this.mat));
    this.wings = [-1, 1].map((s) => { const m = new THREE.Mesh(g.wing, this.mat); m.scale.x = s; m.position.y = 0.04; this.group.add(m); return [m, s]; });
    this.mat.side = THREE.DoubleSide;
    this.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: this.b.swatch, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    this.glow.scale.setScalar(2.6);
    this.group.add(this.glow);
    this.group.scale.setScalar(this.b.size);
    this.pos = this.group.position;
    this.home = new THREE.Vector3(); this.prev = new THREE.Vector3();
    this.lit = 0; this.ph = Math.random() * 10; this.dodged = false; this.dodge = null; this.eaten = -1; this.flower = null; this.rustleIn = 1 + Math.random() * 3;
    scene.add(this.group);
  }
  place(x, y, z) { this.home.set(x, y, z); this.pos.copy(this.home); this.prev.copy(this.pos); return this; }
  sitOn(flower) { this.flower = flower; flower.landPoint(this.pos); return this; }

  update(dt, t, mouth) {
    this.lit = Math.max(0, this.lit - dt / 4.5);
    const l = Math.min(1, this.lit * 1.6);
    this.mat.emissiveIntensity = 0.07 + l * 0.38;
    this.mat.userData.hides.value = 1 - l; // in the dark it only shows while the echo is fresh
    this.glow.material.opacity = 0.05 * (1 - U.uDark.value) + l * (0.42 + 0.1 * Math.sin(t * 8));
    if (this.eaten >= 0) { // into the mouth, getting smaller
      this.eaten += dt * 4.5;
      this.pos.lerp(mouth, Math.min(1, this.eaten));
      this.group.scale.setScalar(this.b.size * Math.max(0.01, 1 - this.eaten));
      return this.eaten < 1;
    }
    const k = t + this.ph;
    if (this.flower) {
      this.flower.landPoint(this.pos); this.pos.y += 0.14;
      this.group.rotation.set(0, this.ph + Math.sin(k * 0.6), Math.sin(k * 21) * 0.05 * (this.rustleIn > 2.4 ? 1 : 0));
    } else {
      if (this.dodge) { // a loop-the-loop out of the way
        const d = this.dodge; d.t += dt / 0.95;
        const q = Math.min(1, d.t);
        this.home.lerpVectors(d.from, d.to, q * q * (3 - 2 * q));
        this.home.y += Math.sin(q * Math.PI) * 1.5;
        this.group.rotation.z = q * Math.PI * 4;
        if (q >= 1) { this.dodge = null; this.home.copy(d.to); }
      }
      this.prev.copy(this.pos);
      this.pos.set(this.home.x + Math.sin(k * 0.9) * 0.7 + Math.sin(k * 2.7) * 0.2, this.home.y + Math.sin(k * 1.7) * 0.3 + Math.sin(k * 5) * 0.05, this.home.z + Math.cos(k * 0.75) * 0.7);
      if (!this.dodge) {
        const yaw = Math.atan2(this.pos.x - this.prev.x, this.pos.z - this.prev.z);
        this.group.rotation.set(0, yaw, Math.sin(k * 2.7) * 0.15);
      }
    }
    const beat = this.flower ? Math.sin(k * 3) * 0.15 + 0.35 : Math.sin(t * (this.b.fluffy ? 17 : 42) + this.ph) * 0.75 + 0.15;
    for (const [w, s] of this.wings) w.rotation.z = s * beat;
    return true;
  }
  jump(away) {
    this.dodged = true;
    const to = this.home.clone().add(_v.copy(away).multiplyScalar(3.6));
    to.y = clamp(to.y, groundHeight(to.x, to.z) + 2.2, 9);
    this.dodge = { t: 0, from: this.home.clone(), to };
  }
  remove(scene) { scene.remove(this.group); this.mat.dispose(); this.glow.material.dispose(); }
}

// Which insects each bat meets, and where.
const MENU = {
  pip: ['myg', 'moth', 'stank', 'myg', 'guld', 'moth'],
  vand: ['vaar', 'myg', 'vaar', 'stank', 'myg'],
  ore: ['moth', 'bille', 'guld', 'moth', 'stank'],
};
export class Swarm {
  constructor(scene, world) { this.scene = scene; this.world = world; this.list = []; this.n = 0; }
  reset(kind, first) {
    for (const b of this.list) b.remove(this.scene);
    this.list = []; this.kind = kind; this.n = 0;
    this.add(first);
    while (this.list.length < 11) this.add();
  }
  add(at = null, from = null) {
    const m = MENU[this.kind], bug = new Bug(this.scene, m[this.n++ % m.length]);
    this.list.push(bug);
    if (at) return bug.place(at.x, at.y, at.z);
    if (this.kind === 'ore' && this.n % 4 !== 0) { // long-ears picks its food off flowers and leaves
      const free = this.world.flowers.filter((f) => !f.grow && !this.list.some((b) => b.flower === f) && (!from || f.base.distanceTo(from) > 9));
      if (free.length) return bug.sitOn(free[Math.floor(Math.random() * free.length)]);
    }
    for (let i = 0; i < 40; i++) {
      let x, z, y;
      const wet = this.kind === 'vand' && this.n % 5 !== 0, a = Math.random() * Math.PI * 2;
      if (wet) { const r = Math.sqrt(Math.random()) * (POND.r - 1); x = POND.x + Math.cos(a) * r; z = POND.z + Math.sin(a) * r; y = POND.level + 0.75; }
      else { const r = 4 + Math.sqrt(Math.random()) * 28; x = Math.cos(a) * r; z = Math.sin(a) * r; y = groundHeight(x, z) + 2.6 + Math.random() * 1.8; }
      const gap = wet ? 2.4 : 6;
      if (Math.hypot(x, z - 21) < 7 || (from && i < 25 && Math.hypot(x - from.x, z - from.z) < (wet ? 4 : 8))) continue;
      if (i < 30 && this.list.some((b) => b !== bug && Math.hypot(b.pos.x - x, b.pos.z - z) < gap)) continue;
      return bug.place(x, y, z);
    }
    return bug.place(0, groundHeight(0, 0) + 3, 0);
  }
  update(dt, t, mouth, S, onRustle) {
    for (const b of [...this.list]) {
      if (b.flower?.gone) { b.home.copy(b.pos); b.flower = null; }
      if (!b.update(dt, t, mouth)) { b.remove(this.scene); this.list.splice(this.list.indexOf(b), 1); continue; }
      if (b.flower && this.kind === 'ore' && (b.rustleIn -= dt) < 0) { // it gives itself away
        b.rustleIn = 3 + Math.random() * 2;
        if (b.pos.distanceTo(S.lady) < 17) { b.lit = Math.max(b.lit, S.hunt ? 0.3 : 0.75); onRustle(b); }
      }
    }
  }
}
