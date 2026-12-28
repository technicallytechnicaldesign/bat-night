// The turning day: dusk, night, dawn and a short bright day while the bats sleep.
import * as THREE from './vendor/three.module.js';
import { U } from './materials.js';

const night = {
  top: '#10153f', mid: '#262a70', horizon: '#5a4a92', fogNear: 30, fogFar: 120,
  sky: '#98a4ff', ground: '#39477a', hemi: 0.5, sunCol: '#b9c4ff', sun: 0.42, sunDir: [-20, 34, -36],
  halo: '#c9c4ff', haloSize: 0, cloud: '#55549c', cloudLift: 0.2, halos: 0.14,
  rain: 0, snowing: 0, petals: 0, stars: 1, moon: 1, fireflies: 0.55, glow: 1, dark: 0,
};
const LOOKS = {
  night,
  // the hard nights: no moon, and in the pitch dark only echoes show anything
  dark: {
    ...night, top: '#0a0d2a', mid: '#12143c', horizon: '#1c1a44', hemi: 0.22, sun: 0.1, cloud: '#1d1d42', cloudLift: 0.1,
    halos: 0.04, stars: 0.6, moon: 0, fireflies: 0.2, dark: 0.55,
  },
  pitch: {
    ...night, top: '#020309', mid: '#03040c', horizon: '#04050f', hemi: 0.1, sun: 0, cloud: '#04050f', cloudLift: 0,
    halos: 0, stars: 0, moon: 0, fireflies: 0, dark: 1,
  },
  dusk: {
    ...night, top: '#3c3f96', mid: '#c06aa8', horizon: '#ffb07a', sky: '#e8c8f4', ground: '#9a86a8', hemi: 1.15,
    sunCol: '#ffb489', sun: 1.3, sunDir: [-14, 14, -44], halo: '#ffcf8c', haloSize: 150, cloud: '#e58fb6', cloudLift: 0.4, stars: 0.45, moon: 0.45, fireflies: 0.2, glow: 0.5,
  },
  dawn: {
    ...night, top: '#7a8fe0', mid: '#ffb0cb', horizon: '#ffd9a0', sky: '#ffe3ea', ground: '#e0c79c', hemi: 1.6,
    sunCol: '#ffc48a', sun: 2.2, sunDir: [24, 15, -44], halo: '#ffdf94', haloSize: 170, cloud: '#ffc4d6', cloudLift: 0.5, stars: 0.1, moon: 0.1, fireflies: 0, glow: 0.1,
  },
  day: {
    ...night, top: '#4aa3f5', mid: '#a5dafc', horizon: '#ffe6f2', fogNear: 45, fogFar: 150, sky: '#f2f6ff', ground: '#c4dca4', hemi: 1.75,
    sunCol: '#fff0d2', sun: 2.1, sunDir: [10, 40, -34], halo: '#fff3bf', haloSize: 120, cloud: '#ffffff', cloudLift: 0.6, stars: 0, moon: 0, fireflies: 0, glow: 0,
  },
};
const COLOURS = ['top', 'mid', 'horizon', 'sky', 'ground', 'sunCol', 'halo', 'cloud'];
const NUMBERS = ['fogNear', 'fogFar', 'hemi', 'sun', 'haloSize', 'cloudLift', 'halos', 'rain', 'snowing', 'petals', 'stars', 'moon', 'fireflies', 'glow', 'dark'];

export class Sky {
  constructor(name) {
    this.now = { sunDir: new THREE.Vector3(0, 1, 0) };
    for (const k of COLOURS) this.now[k] = new THREE.Color();
    for (const k of NUMBERS) this.now[k] = 0;
    this.set(name, 1);
    this.ease(1);
  }
  // pace: how quickly it changes; 0.3 is a slow evening, 1.5 is a day flying past
  set(name, pace = 0.45) {
    const d = LOOKS[name];
    this.name = name; this.pace = pace;
    this.to = { sunDir: new THREE.Vector3(...d.sunDir).normalize() };
    for (const k of COLOURS) this.to[k] = new THREE.Color(d[k]);
    for (const k of NUMBERS) this.to[k] = d[k];
  }
  ease(k) {
    for (const c of COLOURS) this.now[c].lerp(this.to[c], k);
    for (const n of NUMBERS) this.now[n] += (this.to[n] - this.now[n]) * k;
    this.now.sunDir.lerp(this.to.sunDir, k).normalize();
  }
  update(dt) {
    this.ease(1 - Math.exp(-this.pace * dt));
    U.uGlow.value = this.now.glow;
    U.uDark.value = this.now.dark;
  }
}
