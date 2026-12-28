// Bat Night: hang upside down, let go, shout into the dark, listen, eat, and be home before the sun is up.
import * as THREE from './vendor/three.module.js';
import { World, groundHeight, GRASS_COUNT, POND } from './world.js';
import { ping, SOUND, U } from './materials.js';
import { Bat, SPECIES, portraits } from './bat.js';
import { Swarm } from './bugs.js';
import { makeOak, ROOST, Sleepers, AVOID } from './meadow.js';
import { Echoes } from './echoes.js';
import { Sky } from './sky.js';
import { BatSfx } from './sounds.js';
import { FACTS, QUIZ, Teacher, voice, store } from './facts.js';
import { HeadTracker, StereoRenderer } from './cardboard.js';
import { Sparkles, Confetti, Words, Hearts } from './effects.js';
import { Weather } from './weather.js';
import { clamp, easeInOut } from './util.js';

const params = new URLSearchParams(location.search);
const BREAK_MINUTES = Number(params.get('break') || 10); // Cardboard sessions end with a rest screen
const FOLLOW = 2.15, BOUND = 38, FULL = 7;
const $ = (id) => document.getElementById(id);

// ---------- setup ----------
const canvas = $('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
let DPR = Math.min(window.devicePixelRatio || 1, 2);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 700);
const world = new World(scene, AVOID);
scene.add(makeOak());
const sleepers = new Sleepers(scene);
const sparkles = new Sparkles(scene), confetti = new Confetti(scene), words = new Words(scene), hearts = new Hearts(scene);
const echoes = new Echoes(scene), weather = new Weather(scene), swarm = new Swarm(scene, world);
const sky = new Sky('dusk'), sfx = new BatSfx();
sfx.setDay('night');
const head = new HeadTracker();
const stereo = new StereoRenderer(renderer, { distort: !params.has('nodistort') });
const teacher = new Teacher(showFact);

const S = {
  hunt: false,        // hard nights: only what an echo has found can be seen and steered to
  mode: 'menu',       // menu | flat | cardboard
  phase: 'roost',     // roost | drop | fly | home | morning
  phaseT: 0,
  rig: new THREE.Vector3(), dir: new THREE.Vector3(0, 0, -1), lady: new THREE.Vector3(), from: new THREE.Vector3(), rigFrom: new THREE.Vector3(),
  yaw: 0, pitch: 0, yawRate: 0, bank: 0, roll: 0,
  bugs: 0, squeaks: 0, sinceSqueak: 0, slow: 0, tickIn: 0, hungry: 0, poos: 0, pooIn: 0, answered: true, asked: 0,
  headOffset: new THREE.Quaternion(), headOffsetSet: false, cardboardStart: 0, marks: new Set(), nights: 0,
};
const later = [];
const after = (sec, fn) => later.push({ in: sec, fn });

// ---------- the bats ----------
const HANG = new THREE.Vector3(ROOST.x, ROOST.branch - 0.52, ROOST.z);
let bat, family = [], kind = SPECIES[store.read('bn-kind', 'pip')] ? store.read('bn-kind', 'pip') : 'pip';
function setKind(k) {
  kind = k; store.write('bn-kind', k);
  for (const b of [bat, ...family]) if (b) { scene.remove(b.group); b.group.traverse((o) => { if (o.isMesh && o.geometry !== undefined) o.geometry.dispose(); }); }
  bat = new Bat(k);
  family = [[-1.35, 0], [1.25, 0], [-2.3, 1], [2.05, 1]].map(([x, baby]) => { const b = new Bat(k, { bow: false, baby }); b.x = x; return b; });
  for (const b of [bat, ...family]) scene.add(b.group);
  hangUp();
}
function hangUp() {
  bat.hang = 1; bat.fold = 1; bat.food = 0;
  bat.group.position.copy(HANG); bat.group.rotation.set(0, Math.PI, 0);
  for (const b of family) {
    b.hang = 1; b.fold = 1;
    b.group.position.set(b.x, ROOST.branch - 0.52 * b.scale + (Math.abs(b.x) > 2 ? 0.04 : 0), ROOST.z); b.group.rotation.set(0, Math.PI, 0);
  }
  S.lady.copy(HANG);
}

// ---------- how dark the night is ----------
// fade: how quickly the echo pictures go. auto: seconds before a small squeak comes by itself. help: seconds before dinner comes to her.
const NIGHTS = {
  moon: { icon: '\u{1F315}', da: 'Måneskin', en: 'Moonlight', sky: 'night', fade: 0.03, auto: 6, help: 11 },
  dark: { icon: '\u{1F318}', da: 'Mørkt', en: 'Dark', sky: 'dark', fade: 0.045, auto: 9, help: 13, hunt: true },
  pitch: { icon: '\u{1F311}', da: 'Bælgmørkt', en: 'Pitch dark', sky: 'pitch', fade: 0.065, auto: 11, help: 15, hunt: true },
};
let night = NIGHTS[store.read('bn-night', 'moon')] ? store.read('bn-night', 'moon') : 'moon';
function setNight(n) { night = n; store.write('bn-night', n); S.hunt = !!NIGHTS[n].hunt; U.uFade.value = NIGHTS[n].fade; }

// ---------- picture quality: steps down by itself if the device can't keep up ----------
const LEVELS = [{ dpr: 2, grass: 1, shadows: true }, { dpr: 1.5, grass: 0.6, shadows: true }, { dpr: 1.25, grass: 0.35, shadows: false }];
let level = 0;
function applyQuality() {
  const q = LEVELS[level], cb = S.mode === 'cardboard';
  DPR = Math.min(window.devicePixelRatio || 1, q.dpr);
  renderer.setPixelRatio(DPR);
  world.grass.count = Math.floor(GRASS_COUNT * q.grass * (cb ? 0.5 : 1));
  world.sun.castShadow = q.shadows && !cb;
}
function setQuality(i) { level = clamp(i, 0, LEVELS.length - 1); resize(); }
const pace = { t: 0, n: 0, slow: 0 };
function watchPace(raw) {
  if (raw > 0.25 || document.hidden || S.mode === 'menu') { pace.t = pace.n = 0; return; }
  pace.t += raw; pace.n++;
  if (pace.t < 2) return;
  pace.slow = pace.t / pace.n > 0.027 ? pace.slow + 1 : 0;
  pace.t = pace.n = 0;
  if (pace.slow >= 2 && level < LEVELS.length - 1) { pace.slow = 0; setQuality(level + 1); }
}

// ---------- words on the screen ----------
const both = (l, cls = '') => (voice.lang === 'da' ? `<b>${l.da}</b>` : voice.lang === 'en' ? `<b>${l.en}</b>` : `<b>${l.da}</b><small class="${cls}">${l.en}</small>`);
function hint(l) { const h = $('hint'); h.hidden = !l; if (l) h.innerHTML = both(l); }
let factFor = 0, fact = null, factPart = '';
// At the roost there is room for both languages. In the air it is a slim strip, one language at a time, so the way ahead stays clear.
function drawFact() {
  const slim = S.phase !== 'roost' && S.phase !== 'morning';
  const l = voice.lang === 'both' ? (factFor > FACT_SEC / 2 ? 'da' : 'en') : voice.lang, part = slim ? l : 'full';
  if (part === factPart) return;
  factPart = part;
  $('fact').classList.toggle('slim', slim);
  $('fact').innerHTML = `<i>${fact.icon}</i><p>${slim ? `<b>${fact[l]}</b>` : both(fact)}</p>${fact.isNew && !slim ? '<em>\u{1F4D6}+1</em>' : ''}`;
}
const FACT_SEC = 8;
function showFact(f, isNew) { fact = { ...f, isNew }; factPart = ''; factFor = f.sec || FACT_SEC; drawFact(); $('fact').hidden = false; }
function updateHud() { document.querySelectorAll('#meter i').forEach((el, i) => el.classList.toggle('on', i < S.bugs)); }
const wordAlong = (w, size = 0.95) => { words.show(w, _a.copy(S.lady).add(_b.set(0, 0.3, 0)), innerWidth < innerHeight && S.mode === 'flat' ? size * 0.65 : size, S.lady); voice.say(w); };

// ---------- helpers ----------
const _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _m = new THREE.Vector3();
const _q = new THREE.Quaternion(), _qi = new THREE.Quaternion(), _qd = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _px = new THREE.Vector2();
const FWD = new THREE.Vector3(0, 0, -1), UP = new THREE.Vector3(0, 1, 0);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const yawTo = (dx, dz) => Math.atan2(-dx, -dz);
const placeLady = (out) => out.copy(S.rig).addScaledVector(S.dir, FOLLOW).add(_v2.set(0, -0.62, 0));
const roostRig = (out) => out.set(HANG.x, HANG.y - 0.02, HANG.z + (S.mode === 'cardboard' ? 2.6 : innerWidth < innerHeight ? 3.9 : 2.75));
const mouthAt = () => _m.copy(S.lady).addScaledVector(S.dir, 0.36 * bat.scale);

// ---------- the squeak ----------
function squeak(auto = false) {
  if (S.phase !== 'fly' && S.phase !== 'home') return;
  if (!auto && S.sinceSqueak < 0.28) return;
  const quiet = kind === 'ore', reach = auto ? 17 : quiet ? 22 : 30;
  S.sinceSqueak = 0;
  const from = mouthAt().clone();
  sfx.squeak(auto || quiet); bat.say(0.22);
  ping(from, reach); echoes.shout(from, S.dir);
  if (!auto) { S.squeaks++; bat.flap(); }
  const side = _v.set(-S.dir.z, 0, S.dir.x).normalize().clone();
  const hear = (p, colour, onHit) => { // out to the thing, then back again: twice the distance
    const d = p.distanceTo(from);
    if (d > reach) return;
    const pan = clamp(_v.copy(p).sub(from).dot(side) / Math.max(d, 1), -1, 1) * 0.8, one = d / SOUND;
    after(one, () => { onHit(d); echoes.echo(p, colour, one); });
    after(one * 2, () => sfx.echo(1 - d / 32, pan));
  };
  for (const b of swarm.list) if (b.eaten < 0) hear(b.pos, b.b.swatch, () => { b.lit = 1; });
  for (const s of sleepers.list) hear(s.top, s.word.swatch, (d) => {
    if (d > 15 || !sleepers.wake(s)) return;
    sfx[s.sound](); words.show(s.word, s.top, 2.1); voice.say(s.word);
    sparkles.burst(s.top, s.word.swatch, 22, 1.6);
  });
  if (!auto) {
    if (S.phase === 'fly') hint(null);
    if (S.squeaks === 1) teacher.tell('echo');
    if (S.hunt && S.squeaks >= 3) teacher.tell('dark');
    if (S.squeaks === 5) teacher.tell('near');
    if (S.squeaks === 9) teacher.tell('high');
  }
}
function press() {
  if (S.mode === 'menu') return;
  if (S.phase === 'roost') { if (S.phaseT > 1.2) letGo(); return; }
  if (S.phase === 'morning') { bat.wiggle(); return; }
  squeak();
}

// ---------- the night ----------
function toRoost() {
  $('squeak').hidden = false;
  S.phase = 'roost'; S.phaseT = 0; S.bugs = S.poos = S.hungry = 0; S.marks.clear(); updateHud(); hangUp();
  S.dir.copy(FWD); S.yaw = S.pitch = S.yawRate = S.bank = 0; S.headOffsetSet = false;
  for (const b of [bat, ...family]) { b.sleepy = 0; b.party = 0; }
  sky.set('night', 0.42);
  hint({ da: 'Tryk for at give slip!', en: 'Tap to let go!' });
  after(2.2, () => { if (S.phase === 'roost') teacher.tell('hang'); });
}
function letGo() {
  S.phase = 'drop'; S.phaseT = 0; S.rigFrom.copy(S.rig); S.from.copy(HANG);
  const first = _v.set(0, groundHeight(0, 8) + 3.4, 8);
  if (kind === 'vand') first.set(1.6, groundHeight(1.6, 7) + 2.8, 7);
  if (S.hunt) first.x += Math.random() < 0.5 ? 5.5 : -5.5; // off to one side, so a squeak has to find it
  swarm.reset(kind, first.clone());
  sfx.wheee(); bat.say(0.9); teacher.tell('drop');
  if (S.hunt) sky.set(NIGHTS[night].sky, 1.5); // the branch is easy to see; the light goes as she lets go
  hint(null);
}
function eat(b) {
  b.eaten = 0; b.flower = null; bat.say(0.25); S.bugs++; S.slow = 1.1;
  const n = S.bugs;
  sfx.munch(); bat.wiggle(); bat.food = n / FULL;
  after(0.16, () => { sparkles.burst(mouthAt(), b.b.swatch, 14, 1.3); updateHud(); });
  after(0.25, () => wordAlong(b.b));
  if (POND.r > Math.hypot(b.pos.x - POND.x, b.pos.z - POND.z) && b.pos.y < POND.level + 1.8) { world.ripple(b.pos.x, b.pos.z); sfx.splash(); sparkles.burst(b.pos, '#bfeaff', 9, 1.2); }
  if (n === 1) teacher.tell('buzz');
  if (n === 2) teacher.tell(kind === 'pip' ? 'eat' : kind);
  if (n === 3 || n === 6) after(1.0, () => { sfx.burp(); bat.say(0.35); wordAlong({ da: 'bøvs!', en: 'burp!', swatch: '#a8f08a', icon: '\u{1F4A8}' }, 0.8); });
  if (n === 2 || n === 4 || n === 5) { S.poos++; S.pooIn = 1.5; }
  S.hungry = 0;
  if (n >= FULL) after(1.2, goHome); else swarm.add(null, S.lady);
}
function poo() {
  sfx.toot(); bat.flap();
  const at = _v.copy(S.lady).addScaledVector(S.dir, -0.3 * bat.scale).clone();
  echoes.poo(at, _v2.copy(S.dir).multiplyScalar(0.6), (p, wet) => {
    if (wet) { world.ripple(p.x, p.z); sfx.splash(); return; }
    sfx.plop();
    // find it some room close to where it landed
    for (let i = 0; i < 24; i++) {
      const a = i * 2.4, r = i * 0.24, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r;
      if (!world.roomFor(x, z, AVOID)) continue;
      const f = world.sprout(x, z), top = new THREE.Vector3(x, groundHeight(x, z) + 2.4, z);
      sfx.magic(0.35); after(0.7, () => { f.bloom(); sparkles.burst(top, f.colour.swatch, 40, 2.2); hearts.burst(top, 8, 1.3); });
      break;
    }
    teacher.tell('poop');
  });
  wordAlong({ da: 'prut!', en: 'toot!', swatch: '#b98a5a', icon: '\u{1F4A9}' }, 0.8);
}
function goHome() {
  S.phase = 'home'; S.phaseT = 0;
  sfx.burp(true); bat.say(0.9); sky.set('dawn', 0.17); teacher.tell('night');
  wordAlong({ da: 'mæt!', en: 'full!', swatch: '#ffd23f', icon: '\u{1F60B}' }, 1.1);
  hint({ da: 'Solen kommer! Hjem i træet', en: 'The sun is coming! Home to the tree' });
}
const blink = $('blink');
function morning() {
  S.phase = 'morning'; S.phaseT = 0; S.marks.clear(); S.answered = true; S.asked = 0; S.nights++;
  hangUp(); bat.food = 1; bat.full = 1;
  S.dir.copy(FWD); S.yaw = S.pitch = S.yawRate = S.bank = 0; S.headOffsetSet = false;
  roostRig(S.rig); hint(null);
  sfx.party(); confetti.start(_v.copy(HANG).add(_v2.set(0, -3, -1)));
}
// disco, some questions, then bed while the day flies past
const FLIP = 12;
function morningStep() {
  const at = (sec, fn) => { if (S.phaseT >= sec && !S.marks.has(sec)) { S.marks.add(sec); fn(); } };
  const disco = S.phaseT < 7;
  for (const b of [bat, ...family]) b.party += ((disco ? 1 : 0) - b.party) * 0.06;
  for (const s of [0.6, 1.6, 2.6, 3.6, 4.6, 5.6]) at(s, () => { hearts.burst(_v.set((Math.random() - 0.5) * 4, HANG.y - 1.3, HANG.z - 0.3), 8, 1.4); sparkles.burst(_v2.set((Math.random() - 0.5) * 4, HANG.y, HANG.z - 0.6), ['#ff5fa8', '#ffd23f', '#9ad8ff'][Math.floor(Math.random() * 3)], 30, 2.4); });
  at(7.2, () => { confetti.stop(); if (S.mode === 'flat') ask(); });
  if (!S.answered) { S.phaseT = Math.min(S.phaseT, 7.6); return; } // no hurry: the sun waits for the answer
  at(8, () => { sfx.cock(); sky.set('day', 0.5); });
  at(9.2, () => { sfx.lullaby(); wordAlong({ da: 'godnat, sol!', en: 'good night, sun!', swatch: '#ffd23f', icon: '\u{1F634}' }, 1.2); });
  if (S.phaseT > 9) for (const b of [bat, ...family]) { b.sleepy = Math.min(1, b.sleepy + 0.01); b.food = Math.max(0, b.food - 0.004); }
  if (S.mode === 'flat') at(FLIP, () => teacher.now('flip'));
  const end = S.mode === 'flat' ? FLIP + 15 : 19;
  at(end - 4.5, () => sky.set('dusk', 0.6));
  at(end, () => toRoost());
}

// ---------- the morning question ----------
const PER_MORNING = 3;
let deck = store.read('bn-deck', []).filter((i) => QUIZ[i]); // every question once before any comes back
function nextQuestion() {
  if (!deck.length) { deck = QUIZ.map((_, i) => i); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } }
  const q = QUIZ[deck.pop()]; store.write('bn-deck', deck); return q;
}
function ask() {
  S.asked++;
  const q = nextQuestion(), box = $('quiz'), swap = Math.random() < 0.5;
  S.answered = false; box.hidden = false; $('fact').hidden = true; $('squeak').hidden = true;
  const btn = (o, ok) => `<button data-ok="${ok}"><i>${o.icon}</i>${both(o)}</button>`;
  box.innerHTML = `<h2>${both(q)}</h2><div>${swap ? btn(q.no, 0) + btn(q.yes, 1) : btn(q.yes, 1) + btn(q.no, 0)}</div><p></p>`;
  voice.stop(); voice.say(q, true);
  box.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    voice.stop();
    if (b.dataset.ok === '1') {
      box.querySelectorAll('button').forEach((x) => { x.disabled = true; x.classList.toggle('yes', x === b); });
      sfx.magic(); bat.wiggle(); hearts.burst(HANG, 20, 1.6);
      box.querySelector('p').innerHTML = both({ da: 'Ja! Flot, flagermus!', en: 'Yes! Clever bat!' });
      voice.say({ da: 'Ja! Flot, flagermus!', en: 'Yes! Clever bat!' });
      after(2.4, () => { if (S.phase !== 'morning' || S.mode !== 'flat') return; if (S.asked < PER_MORNING) ask(); else { box.hidden = true; S.answered = true; } });
    } else { // the silly one gets a joke, and another go
      b.classList.add('no'); b.disabled = true; sfx.toot(); bat.wiggle();
      box.querySelector('p').innerHTML = both(q.oops); voice.say(q.oops, true);
    }
  }));
}

// ---------- input ----------
const steer = { active: false, x: 0, y: 0, downT: 0, downX: 0, downY: 0, moved: false }, keys = new Set();
canvas.addEventListener('pointerdown', (e) => {
  if (S.mode === 'menu') return;
  if (S.mode === 'cardboard') { press(); return; }
  Object.assign(steer, { active: true, downT: performance.now(), downX: e.clientX, downY: e.clientY, moved: false });
  setSteer(e);
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => { if (!steer.active) return; if (Math.hypot(e.clientX - steer.downX, e.clientY - steer.downY) > 14) steer.moved = true; setSteer(e); });
canvas.addEventListener('pointerup', () => { if (!steer.active) return; steer.active = false; if (!steer.moved && performance.now() - steer.downT < 260) press(); });
canvas.addEventListener('pointercancel', () => { steer.active = false; });
function setSteer(e) { steer.x = clamp((e.clientX - innerWidth / 2) / (innerWidth / 2), -1, 1); steer.y = clamp((e.clientY - innerHeight / 2) / (innerHeight / 2), -1, 1); }
addEventListener('keydown', (e) => {
  if (S.mode === 'menu' || !$('quiz').hidden) return;
  keys.add(e.key);
  if (e.key === ' ' && !e.repeat) { press(); e.preventDefault(); }
  if (e.key === 'Escape') toMenu();
});
addEventListener('keyup', (e) => keys.delete(e.key));
$('squeak').addEventListener('pointerdown', (e) => { e.preventDefault(); press(); });

function flatSteer(dt) {
  let tx = 0, ty = 0;
  if (S.phase === 'fly' || S.phase === 'home') {
    if (steer.active && (steer.moved || performance.now() - steer.downT > 160)) { const dz = (v) => (Math.abs(v) < 0.12 ? 0 : (v - Math.sign(v) * 0.12) / 0.88); tx = dz(steer.x); ty = dz(steer.y); }
    if (keys.has('ArrowLeft') || keys.has('a')) tx = -1;
    if (keys.has('ArrowRight') || keys.has('d')) tx = 1;
    if (keys.has('ArrowUp') || keys.has('w')) ty = -1;
    if (keys.has('ArrowDown') || keys.has('s')) ty = 1;
  }
  let target = -tx * 1.15;
  if (S.phase === 'home') target = clamp(wrap(yawTo(HANG.x - S.rig.x, HANG.z - S.rig.z) - S.yaw), -1, 1) * 1.1; // she knows the way
  else if (tx === 0 && S.phase === 'fly') { // near the edge, turn gently back to the middle
    const push = THREE.MathUtils.smoothstep(Math.hypot(S.rig.x, S.rig.z), BOUND - 7, BOUND + 1);
    target += clamp(wrap(yawTo(-S.rig.x, -S.rig.z) - S.yaw), -1, 1) * push;
  }
  S.yawRate += (target - S.yawRate) * Math.min(1, dt * 4);
  if (S.phase === 'fly' || S.phase === 'home') S.yaw += S.yawRate * dt; else S.yawRate = 0;
  const rest = S.phase === 'roost' || S.phase === 'morning' ? 0 : -0.1;
  S.pitch += ((ty !== 0 ? -ty * 0.42 : rest) - S.pitch) * Math.min(1, dt * 2.2);
  _e.set(S.pitch, S.yaw, S.roll - S.yawRate * 0.05, 'YXZ');
  camera.quaternion.setFromEuler(_e);
}
function cardboardLook(dt) {
  if (!head.ready) { S.roll = 0; flatSteer(dt); return; }
  head.read(_qd);
  if (!S.headOffsetSet) {
    _v.copy(FWD).applyQuaternion(_qd);
    S.headOffset.setFromAxisAngle(UP, S.yaw - yawTo(_v.x, _v.z));
    S.headOffsetSet = true;
    camera.quaternion.copy(S.headOffset).multiply(_qd);
  }
  camera.quaternion.slerp(_q.copy(S.headOffset).multiply(_qd), 0.75);
  _v.copy(FWD).applyQuaternion(camera.quaternion);
  S.yaw = yawTo(_v.x, _v.z);
}

// ---------- one step ----------
function step(dt, t) {
  S.phaseT += dt;
  const ph = S.phase, flat = S.mode !== 'cardboard', hanging = ph === 'roost' || ph === 'morning';
  // At bedtime the picture turns slowly over and back again, to show how a bat sees it (never inside the Cardboard glasses)
  S.roll = S.mode === 'flat' && ph === 'morning' ? Math.PI * (easeInOut(clamp((S.phaseT - FLIP) / 3.5, 0, 1)) - easeInOut(clamp((S.phaseT - FLIP - 11) / 3.5, 0, 1))) : 0;
  if (flat) flatSteer(dt); else cardboardLook(dt);

  if (hanging) {
    roostRig(_a); if (S.mode === 'menu') _a.x += Math.sin(t * 0.3) * 0.35;
    S.rig.lerp(_a, ph === 'roost' && S.phaseT < 0.1 ? 1 : Math.min(1, dt * 3));
    S.lady.copy(HANG);
    if (ph === 'roost' && S.mode !== 'menu') { if (S.phaseT > 15) letGo(); }
    if (ph === 'morning') morningStep();
  } else {
    // flight follows the view, smoothly and with limited up and down
    _v.copy(FWD).applyQuaternion(camera.quaternion);
    const yaw = flat ? S.yaw : yawTo(_v.x, _v.z), pitch = clamp(Math.asin(clamp(_v.y, -1, 1)) + (flat ? 0.1 : 0), -0.5, 0.42);
    const want = _v2.set(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)), before = yawTo(S.dir.x, S.dir.z);
    if (ph !== 'drop') { _q.setFromUnitVectors(S.dir, want); _qi.identity().slerp(_q, 1 - Math.exp(-2.8 * dt)); S.dir.applyQuaternion(_qi).normalize(); }
    S.bank += (clamp(-wrap(yawTo(S.dir.x, S.dir.z) - before) / Math.max(dt, 1e-3) * 0.55, -0.65, 0.65) - S.bank) * Math.min(1, dt * 5);
  }

  if (ph === 'drop') {
    const k = clamp(S.phaseT / 1.7, 0, 1), e = easeInOut(k);
    _a.set(0, HANG.y - 1.9, HANG.z + 0.2);
    S.rig.lerpVectors(S.rigFrom, _a, e);
    placeLady(_b); S.lady.lerpVectors(S.from, _b, e); S.lady.y -= Math.sin(k * Math.PI) * 0.5;
    bat.hang = 1 - easeInOut(clamp((S.phaseT - 0.25) / 0.7, 0, 1)); bat.fold = 1 - clamp((S.phaseT - 0.3) / 0.5, 0, 1);
    if (k >= 1) { S.phase = 'fly'; S.phaseT = 0; S.sinceSqueak = 1; hint({ da: 'Mørkt? Tryk og sig PIIIP!', en: 'Dark? Tap and say SQUEAK!' }); }
  }
  if (ph === 'fly' || ph === 'home') fly(dt, ph);

  // pose
  if (!hanging) {
    bat.group.position.copy(S.lady);
    bat.group.lookAt(_v2.copy(S.lady).add(_v.set(S.dir.x, S.dir.y * 0.6, S.dir.z).normalize()));
    bat.group.rotateZ(S.bank);
  }
  bat.update(dt, t); for (const b of family) b.update(dt, t);
  camera.position.copy(S.rig);
}

function fly(dt, ph) {
  S.sinceSqueak += dt; S.slow = Math.max(0, S.slow - dt);
  if (S.sinceSqueak > NIGHTS[night].auto && ph === 'fly') squeak(true); // a little one by itself, so nobody is left in the dark
  let speed = SPECIES[kind].speed * (S.slow > 0 ? 0.55 : 1) * (ph === 'home' ? 1.5 + S.phaseT * 0.12 : 1);
  // poo waits for dry land, where something can grow
  if (S.poos && (S.pooIn -= dt) < 0 && Math.hypot(S.lady.x - POND.x, S.lady.z - POND.z) > POND.r + 2) { S.poos--; S.pooIn = 1.6; poo(); }
  // nothing to eat for a while? then dinner comes to her
  if (ph === 'fly' && (S.hungry += dt) > NIGHTS[night].help) {
    const far = swarm.list.filter((b) => b.eaten < 0).sort((a, b) => b.pos.distanceToSquared(S.lady) - a.pos.distanceToSquared(S.lady))[0];
    if (far) {
      const p = _a.copy(S.lady).addScaledVector(S.dir, 7.5);
      far.flower = null; far.dodge = null; far.dodged = true; far.lit = S.hunt ? 0 : 1; // in the dark she hears it, and has to squeak to find it
      far.place(p.x, Math.max(groundHeight(p.x, p.z), POND.level) + 2.6, p.z); sfx.rustle();
    }
    S.hungry = 3;
  }
  const move = new THREE.Vector3().copy(S.dir), here = yawTo(S.dir.x, S.dir.z);
  placeLady(S.lady);
  const mouth = mouthAt();
  let near = null, nearD = 1e9;
  if (ph === 'fly' && S.bugs < FULL) {
    let best = null, bestW = 0;
    for (const b of swarm.list) {
      if (b.eaten >= 0) continue;
      _a.copy(b.pos).sub(S.lady);
      const d = _a.length(), ang = Math.abs(wrap(yawTo(_a.x, _a.z) - here)); // left and right only: small children can't aim up and down well
      if (d > 14 || d < 1e-3 || ang > 0.85) { if (d < nearD && d < 1.2) { near = b; nearD = d; } continue; }
      if (d < nearD) { near = b; nearD = d; }
      if (S.hunt && b.lit <= 0) continue; // not found yet
      const w = (1 - ang / 0.85) * (1 - d / 14) * (0.55 + 0.45 * Math.min(1, b.lit * 2));
      if (w > bestW) { bestW = w; best = b; }
    }
    if (best) {
      _a.copy(best.pos).sub(S.lady).normalize();
      move.lerp(_a, Math.min(0.9, bestW * 1.7)).normalize();
      if (S.mode === 'flat' && !steer.active && !keys.size) S.yaw += clamp(wrap(yawTo(_a.x, _a.z) - S.yaw), -0.6, 0.6) * dt * 1.6 * Math.min(1, bestW * 2); // the view helps along
    }
    // quicker and quicker calls as dinner gets close
    if (near && nearD < 5 && (!S.hunt || near.lit > 0 || nearD < 2.2)) {
      const k = 1 - nearD / 5; near.lit = Math.max(near.lit, 0.85);
      if ((S.tickIn -= dt) < 0) { S.tickIn = 0.2 - 0.165 * k; sfx.tick(k); bat.say(0.05); if (Math.random() < 0.35 + k * 0.4) echoes.echo(near.pos, near.b.swatch, 0.16); }
    }
    if (near?.b.ears && !near.dodged && !near.flower && nearD < 2.9 && Math.random() < 0.6) {
      near.jump(_a.set(-S.dir.z, 0, S.dir.x).multiplyScalar(Math.random() < 0.5 ? 1 : -1).addScaledVector(S.dir, 1.1).normalize());
      sfx.wheee(); teacher.tell('moth'); words.show({ da: 'hov!', en: 'whoops!', swatch: '#ffc98f', draw: near.b.draw }, near.pos, 1.2);
    } else if (near && !near.dodge && near.eaten < 0 && near.pos.distanceTo(mouth) < (near.flower ? 1.25 : 1.05)) eat(near);
    else if (near) near.dodged ||= near.b.ears && nearD < 2.9; // this one didn't notice
  }
  const over = Math.hypot(S.lady.x - POND.x, S.lady.z - POND.z) < POND.r + 0.5;
  const floor = Math.max(groundHeight(S.lady.x, S.lady.z), over ? POND.level : -99);
  if (ph === 'home') {
    move.copy(_a.set(HANG.x, HANG.y - 0.3, HANG.z - 1).sub(S.rig)).normalize();
    if ((S.rig.distanceTo(HANG) < 6.5 || S.phaseT > 14) && !S.marks.has('blink')) { S.marks.add('blink'); blink.classList.add('on'); after(0.45, () => { morning(); blink.classList.remove('on'); }); }
  } else {
    move.y += clamp(((kind === 'vand' && over ? 0.95 : 3.1) - (S.lady.y - floor)) * 0.12, -0.3, 0.3);
    const r = Math.hypot(S.rig.x, S.rig.z), push = THREE.MathUtils.smoothstep(r, BOUND - 3, BOUND + 5);
    if (push > 0) { move.x -= (S.rig.x / r) * push * 1.3; move.z -= (S.rig.z / r) * push * 1.3; }
    move.normalize();
  }
  S.rig.addScaledVector(move, speed * dt);
  // go round the trunk, not through it
  const [tx, tz] = ROOST.trunk, dx = S.rig.x - tx, dz = S.rig.z - tz, td = Math.hypot(dx, dz);
  if (td < 3.4 && td > 1e-3 && S.rig.y < ROOST.branch + 2) { S.rig.x = tx + (dx / td) * 3.4; S.rig.z = tz + (dz / td) * 3.4; }
  placeLady(S.lady);
  if (S.lady.y < floor + 0.6) S.rig.y += floor + 0.6 - S.lady.y;
  if (S.lady.y > 9.5) S.rig.y -= S.lady.y - 9.5;
  placeLady(S.lady);
}

// ---------- modes ----------
let wakeLock = null;
function resize() {
  const w = innerWidth, h = innerHeight;
  applyQuality();
  renderer.setSize(w, h);
  if (S.mode === 'cardboard') { camera.fov = 90; camera.aspect = w / 2 / h; stereo.setSize(w, h, DPR); }
  else { camera.fov = w < h ? 80 : 68; camera.aspect = w / h; }
  camera.updateProjectionMatrix();
  document.body.classList.toggle('portrait', h > w);
}
addEventListener('resize', resize);
addEventListener('orientationchange', () => setTimeout(resize, 200));

function begin(mode) {
  S.mode = mode; document.body.dataset.mode = mode;
  $('menu').hidden = true; $('hud').hidden = mode !== 'flat'; $('cbbar').hidden = mode !== 'cardboard';
  later.length = 0; voice.stop(); $('fact').hidden = true; $('quiz').hidden = true;
  resize(); roostRig(S.rig); toRoost();
}
function startFlat() { sfx.start(); begin('flat'); }
async function startCardboard() {
  sfx.start();
  try { await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); } catch (e) { /* not available */ }
  try { await screen.orientation?.lock?.('landscape'); } catch (e) { /* not available */ }
  const ok = await head.start();
  try { wakeLock = await navigator.wakeLock?.request('screen'); } catch (e) { wakeLock = null; }
  S.cardboardStart = performance.now();
  $('cbnote').textContent = ok ? '' : 'Ingen bevægelsessensor · No motion sensor: use arrow keys';
  begin('cardboard');
}
function toMenu() {
  if (S.mode === 'menu') return;
  S.mode = 'menu'; document.body.dataset.mode = 'menu';
  head.stop(); wakeLock?.release?.().catch(() => {}); wakeLock = null; voice.stop();
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  try { screen.orientation?.unlock?.(); } catch (e) { /* ignore */ }
  later.length = 0; confetti.stop(); steer.active = false; keys.clear(); blink.classList.remove('on');
  for (const b of [...swarm.list]) b.remove(scene); swarm.list = [];
  toRoost(); teacher.queue.length = 0; sky.set('dusk', 0.6); S.answered = true;
  $('menu').hidden = false; $('hud').hidden = true; $('cbbar').hidden = true; $('quiz').hidden = true; $('fact').hidden = true;
  drawBook(); resize();
}
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && S.mode === 'cardboard') toMenu(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { sfx.suspend(); voice.stop(); } else if (S.mode !== 'menu') sfx.resume(); });
$('play').addEventListener('click', startFlat);
$('cardboard').addEventListener('click', startCardboard);
$('home').addEventListener('click', toMenu);
$('cbexit').addEventListener('click', toMenu);
$('restok').addEventListener('click', () => { $('rest').hidden = true; });

// ---------- menu: which bat, which language, the bat book ----------
const pics = portraits();
for (const [k, sp] of Object.entries(SPECIES)) {
  const b = document.createElement('button');
  b.dataset.k = k; b.innerHTML = `<img src="${pics[k]}" alt=""><b>${sp.name}</b><span>${sp.da}<br>${sp.en}</span>`;
  b.addEventListener('click', () => { setKind(k); pick(); sfx.start(); sfx.squeak(); bat.wiggle(); voice.say(sp); });
  $('bats').append(b);
}
for (const [k, n] of Object.entries(NIGHTS)) {
  const b = document.createElement('button');
  b.dataset.k = k; b.innerHTML = `<i>${n.icon}</i><b>${n.da}</b><small>${n.en}</small>`;
  b.addEventListener('click', () => { setNight(k); pickNight(); voice.say(n); });
  $('nights').append(b);
}
const pickNight = () => document.querySelectorAll('#nights button').forEach((b) => { b.classList.toggle('on', b.dataset.k === night); b.setAttribute('aria-pressed', b.dataset.k === night); });
const pick = () => document.querySelectorAll('#bats button').forEach((b) => b.classList.toggle('on', b.dataset.k === kind));
function setLang(l) { voice.lang = l; store.write('bn-lang', l); document.querySelectorAll('#lang button').forEach((b) => b.classList.toggle('on', b.dataset.l === l)); drawBook(); }
document.querySelectorAll('#lang button').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.l)));
function drawBook() {
  $('bookn').textContent = `${teacher.book.size}/${FACTS.length}`;
  $('pages').innerHTML = FACTS.map((f, i) => (teacher.book.has(f.id) ? `<button data-i="${i}">${f.icon}</button>` : '<span>?</span>')).join('');
  $('page').innerHTML = both(teacher.book.size ? { da: 'Tryk på et billede.', en: 'Tap a picture.' } : { da: 'Flyv en tur, så kommer der noget i bogen.', en: 'Go for a flight and the book fills up.' });
  $('pages').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    const f = FACTS[b.dataset.i]; voice.stop(); voice.say(f, true); $('page').innerHTML = both(f);
    $('pages').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
  }));
}
$('bookbtn').addEventListener('click', () => { drawBook(); $('book').hidden = false; });
$('bookx').addEventListener('click', () => { voice.stop(); $('book').hidden = true; });

// ---------- loop ----------
const clock = new THREE.Clock();
let t = 0;
function frame(dt) {
  t += dt;
  const due = []; for (let i = later.length - 1; i >= 0; i--) if ((later[i].in -= dt) <= 0) due.unshift(...later.splice(i, 1));
  for (const d of due) d.fn();
  const playing = S.mode !== 'menu';
  step(dt, t);
  const pixels = renderer.getDrawingBufferSize(_px).y / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
  sky.update(dt);
  world.dress(sky.now, camera.position, _v.copy(S.rig).addScaledVector(S.dir, 7));
  world.update(t, dt, camera.position, bat.party);
  sleepers.update(dt, t);
  swarm.update(dt, t, mouthAt(), S, () => { sfx.rustle(); });
  echoes.update(dt, S.lady);
  weather.update(dt, t, camera.position, pixels, sky.now, S.lady, playing && S.phase === 'fly', (p, n) => sfx.bell(1046.5 * Math.pow(2, [0, 2, 4, 7, 9][n % 5] / 12), 0, 1.2, 0.05));
  if (playing) teacher.update(dt, S.phase !== 'drop' && $('quiz').hidden);
  if (factFor > 0) { if ((factFor -= dt) <= 0) $('fact').hidden = true; else drawFact(); }
  sparkles.update(dt); confetti.update(dt, t); words.update(dt); hearts.update(dt, t, pixels);
  if (S.mode === 'cardboard' && performance.now() - S.cardboardStart > BREAK_MINUTES * 60000) { toMenu(); $('rest').hidden = false; }
  if (S.mode === 'cardboard') stereo.render(scene, camera); else renderer.render(scene, camera);
}
setNight(night); pickNight(); setKind(kind); pick(); resize(); roostRig(S.rig); setLang(voice.lang);
renderer.setAnimationLoop(() => { const raw = clock.getDelta(); watchPace(raw); frame(Math.min(raw, 0.05)); });

// Handles for testing from the console.
window.LG = {
  S, world, camera, swarm, sleepers, teacher, renderer, sky, setQuality, setKind, setNight, squeak, press, later, scene,
  get bat() { return bat; }, get level() { return level; },
  advance(seconds, fps = 30) { for (let i = 0, n = Math.round(seconds * fps); i < n; i++) frame(1 / fps); return { phase: S.phase, bugs: S.bugs }; },
  start: startFlat, cardboard: startCardboard, menu: toMenu, goHome,
};
