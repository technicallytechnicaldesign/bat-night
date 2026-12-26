// Bat noises, on top of the shared bells and night sounds. Everything is made here with Web Audio.
import { Sfx } from './audio.js';

export class BatSfx extends Sfx {
  // One shaped tone. f: [start, end] Hz, or a list of [seconds, Hz]
  tone({ f, dur, vol = 0.15, type = 'sine', when = 0, pan = 0, wob = 0, wobHz = 20, filter = 0, q = 1 }) {
    if (!this.ctx) return;
    const ctx = this.ctx, t = this.now + when, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    const pts = Array.isArray(f[0]) ? f : [[0, f[0]], [dur, f[1]]];
    o.frequency.setValueAtTime(pts[0][1], t);
    for (const [s, hz] of pts.slice(1)) o.frequency.exponentialRampToValueAtTime(hz, t + s);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, dur * 0.2));
    g.gain.setValueAtTime(vol, t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (wob) {
      const l = ctx.createOscillator(), lg = ctx.createGain();
      l.frequency.value = wobHz; lg.gain.value = wob; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dur);
    }
    let out = o;
    if (filter) { const b = ctx.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = filter; b.Q.value = q; out = out.connect(b); }
    out = out.connect(g);
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; out = out.connect(p); }
    out.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  }
  puff({ hz = 900, dur = 0.12, vol = 0.15, when = 0, q = 1.2 }) {
    if (!this.ctx) return;
    const ctx = this.ctx, t = this.now + when, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = this.noise; b.type = 'bandpass'; b.frequency.value = hz; b.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(b).connect(g).connect(this.master); s.start(t, Math.random()); s.stop(t + dur);
  }

  // A squeak we can hear. Real ones are mostly too high for people.
  squeak(quiet = false) {
    this.tone({ f: [2600, 1500], dur: 0.13, vol: quiet ? 0.035 : 0.12 });
    if (!quiet) this.tone({ f: [3400, 2100], dur: 0.1, vol: 0.04, when: 0.02 });
  }
  // The echo: close things answer high and clear, far things low and soft.
  echo(near, pan) { this.bell(620 + 900 * near, 0, 0.7, 0.03 + 0.09 * near, pan); }
  tick(k) { this.tone({ f: [1500 + k * 1100, 1200 + k * 900], dur: 0.028, vol: 0.05 + k * 0.03, type: 'triangle' }); }
  munch() { for (let i = 0; i < 3; i++) { this.puff({ hz: 1300 - i * 250, dur: 0.09, vol: 0.32, when: i * 0.13, q: 2 }); this.tone({ f: [260, 130], dur: 0.08, vol: 0.1, when: i * 0.13, type: 'triangle' }); } }
  burp(big = false) {
    const d = big ? 0.95 : 0.4;
    this.tone({ f: big ? [[0, 95], [0.25, 150], [0.6, 105], [0.95, 62]] : [[0, 120], [0.12, 175], [0.4, 90]], dur: d, vol: 0.26, type: 'sawtooth', wob: 26, wobHz: 31, filter: 620, q: 4 });
  }
  toot() { this.tone({ f: [[0, 210], [0.08, 300], [0.2, 240], [0.34, 390]], dur: 0.34, vol: 0.15, type: 'sawtooth', wob: 34, wobHz: 42, filter: 900, q: 5 }); }
  plop() { this.tone({ f: [240, 620], dur: 0.1, vol: 0.2 }); }
  rustle() { for (let i = 0; i < 4; i++) this.puff({ hz: 3200 + Math.random() * 1600, dur: 0.05, vol: 0.05, when: i * 0.07, q: 0.8 }); }
  wheee() { this.tone({ f: [[0, 700], [0.3, 1500], [0.9, 500]], dur: 0.9, vol: 0.09, type: 'triangle', wob: 25, wobHz: 9 }); }
  moo() { this.tone({ f: [[0, 130], [0.25, 175], [1.0, 165], [1.4, 110]], dur: 1.4, vol: 0.2, type: 'sawtooth', wob: 5, wobHz: 6, filter: 700, q: 3 }); }
  hoot() { for (const [w, d] of [[0, 0.3], [0.45, 0.16], [0.65, 0.6]]) this.tone({ f: [400, 350], dur: d, vol: 0.16, when: w, wob: 7, wobHz: 7 }); }
  quack() { for (const w of [0, 0.2]) this.tone({ f: [[0, 820], [0.05, 1150], [0.16, 700]], dur: 0.16, vol: 0.1, when: w, type: 'square', filter: 2300, q: 3 }); }
  sniff() { for (let i = 0; i < 4; i++) this.puff({ hz: 1900 + (i % 2) * 700, dur: 0.07, vol: 0.13, when: i * 0.11, q: 3 }); }
  flutter() { for (let i = 0; i < 6; i++) this.puff({ hz: 480, dur: 0.07, vol: 0.2, when: i * 0.09, q: 0.7 }); }
  cock() { [[0, 520, 0.14], [0.17, 700, 0.14], [0.34, 860, 0.2], [0.58, 980, 0.75]].forEach(([w, f, d]) => this.tone({ f: [f, f * (d > 0.5 ? 0.62 : 1.05)], dur: d, vol: 0.08, when: w, type: 'sawtooth', wob: 14, wobHz: 13, filter: 2600, q: 2 })); }
  lullaby() { [12, 9, 7, 9, 5, 4, 0].forEach((n, i) => this.bell(523.25 * Math.pow(2, n / 12), i * 0.42, 1.8, 0.09)); }
}
