// The parts of sound you can see: rings leaving the bat, echoes coming home, and what falls out of a full bat.
import * as THREE from './vendor/three.module.js';
import { SOUND } from './materials.js';
import { groundHeight, POND } from './world.js';

function ringTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  for (const [w, a] of [[16, 0.25], [8, 0.6], [3, 1]]) { g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = w; g.beginPath(); g.arc(64, 64, 50, 0, 7); g.stroke(); }
  return new THREE.CanvasTexture(c);
}
const _q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1);

export class Echoes {
  constructor(scene) {
    this.scene = scene; this.out = []; this.back = []; this.drops = [];
    const tex = ringTexture();
    for (let i = 0; i < 9; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, color: '#9fe8ff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
      m.visible = false; scene.add(m); this.out.push({ m, t: 9, delay: 0, at: new THREE.Vector3(), dir: new THREE.Vector3() });
    }
    for (let i = 0; i < 22; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      s.visible = false; scene.add(s); this.back.push({ s, t: 9, dur: 1, from: new THREE.Vector3() });
    }
    this.nOut = this.nBack = 0;
    this.pooGeo = new THREE.SphereGeometry(0.075, 10, 8); this.pooMat = new THREE.MeshLambertMaterial({ color: '#7a4b30', emissive: '#7a4b30', emissiveIntensity: 0.5 });
  }
  shout(at, dir) {
    for (let i = 0; i < 3; i++) {
      const o = this.out[this.nOut++ % this.out.length];
      o.t = 0; o.delay = i * 0.09; o.at.copy(at); o.dir.copy(dir);
      o.m.quaternion.copy(_q.setFromUnitVectors(Z, dir));
    }
  }
  // an echo sets off from something and flies home to the bat
  echo(from, colour, dur) { const b = this.back[this.nBack++ % this.back.length]; b.t = 0; b.dur = Math.max(0.12, dur); b.from.copy(from); b.s.material.color.set(colour); }
  poo(at, vel, onLand) { const m = new THREE.Mesh(this.pooGeo, this.pooMat); m.position.copy(at); this.scene.add(m); this.drops.push({ m, v: vel.clone(), onLand }); }
  update(dt, lady) {
    for (const o of this.out) {
      o.t += dt; const k = (o.t - o.delay) / 0.75;
      o.m.visible = k > 0 && k < 1;
      if (!o.m.visible) continue;
      o.m.position.copy(o.at).addScaledVector(o.dir, 0.3 + (o.t - o.delay) * SOUND * 0.8);
      o.m.scale.setScalar(0.3 + k * 6.5); o.m.material.opacity = (1 - k) * 0.75;
    }
    for (const b of this.back) {
      b.t += dt; const k = b.t / b.dur; b.s.visible = k < 1;
      if (!b.s.visible) continue;
      b.s.position.lerpVectors(b.from, lady, k); b.s.scale.setScalar(1.15 - 0.75 * k); b.s.material.opacity = 0.35 + 0.5 * k;
    }
    this.drops = this.drops.filter((d) => {
      d.v.y -= 7 * dt; d.m.position.addScaledVector(d.v, dt);
      const p = d.m.position, wet = Math.hypot(p.x - POND.x, p.z - POND.z) < POND.r;
      if (p.y > (wet ? POND.level : groundHeight(p.x, p.z))) return true;
      this.scene.remove(d.m); d.onLand(p.clone(), wet); return false;
    });
  }
}
