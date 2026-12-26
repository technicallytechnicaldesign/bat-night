// What the game teaches. Each fact turns up when it has just happened, and then goes in the bat book.
export const FACTS = [
  { id: 'hang', icon: '\u{1F643}', da: 'Flagermus sover med hovedet nedad. Tæerne låser sig fast helt af sig selv!', en: 'Bats sleep upside down. Their toes lock on all by themselves!' },
  { id: 'drop', icon: '\u{1F343}', da: 'Når de vil flyve, giver de bare slip.', en: 'When they want to fly, they just let go.' },
  { id: 'echo', icon: '\u{1F50A}', da: 'Flagermus råber og lytter. Ekkoet fortæller, hvad der gemmer sig i mørket.', en: 'Bats shout and listen. The echo tells them what is hiding in the dark.' },
  { id: 'near', icon: '\u{1F4CF}', da: 'Kommer ekkoet hurtigt tilbage, er tingen tæt på.', en: 'If the echo comes back quickly, the thing is close.' },
  { id: 'high', icon: '\u{1F442}', da: 'Rigtige flagermusråb er så lyse, at vi næsten aldrig kan høre dem.', en: 'Real bat calls are so high that we can hardly ever hear them.' },
  { id: 'buzz', icon: '\u{26A1}', da: 'Lige før den spiser, råber den mere end 100 gange i sekundet. Brrrrt!', en: 'Just before it eats, it calls more than 100 times a second. Brrrrt!' },
  { id: 'eat', icon: '\u{1F99F}', da: 'En lille dværgflagermus kan spise over 1000 små insekter på én nat.', en: 'A little pipistrelle can eat over 1000 small insects in one night.' },
  { id: 'moth', icon: '\u{1F98B}', da: 'Nogle natsværmere kan høre flagermus. Så skynder de sig væk!', en: 'Some moths can hear bats. Then they dodge out of the way!' },
  { id: 'poop', icon: '\u{1F4A9}', da: 'Flagermusbæ er god gødning. Den hjælper planter med at vokse!', en: 'Bat poo is good plant food. It helps things grow!' },
  { id: 'night', icon: '\u{1F319}', da: 'Flagermus er natdyr. De sover om dagen og flyver om natten.', en: 'Bats are nocturnal. They sleep all day and fly at night.' },
  { id: 'eyes', icon: '\u{1F440}', da: 'Flagermus er ikke blinde. De kan godt se!', en: 'Bats are not blind. They can see!' },
  { id: 'hand', icon: '\u{1F590}\u{FE0F}', da: 'En flagermusvinge er en hånd med meget lange fingre.', en: 'A bat wing is a hand with very long fingers.' },
  { id: 'milk', icon: '\u{1F37C}', da: 'Flagermus er pattedyr. Ungen drikker mælk hos sin mor.', en: 'Bats are mammals. The baby drinks milk from its mum.' },
  { id: 'paper', icon: '\u{1F4C4}', da: 'En dværgflagermus vejer cirka det samme som et stykke papir.', en: 'A pipistrelle weighs about the same as one sheet of paper.' },
  { id: 'vand', icon: '\u{1F4A7}', da: 'Vandflagermusen snupper insekter fra vandet med sine store fødder.', en: "Daubenton's bat grabs insects off the water with its big feet." },
  { id: 'ore', icon: '\u{1F407}', da: 'Den langørede flagermus har ører, der er næsten lige så lange som kroppen. Den kan høre en natsværmer pusle!', en: 'The long-eared bat has ears nearly as long as its body. It can hear a moth rustle!' },
];

// Morning questions. The silly answer is allowed, and it is the funniest one.
export const QUIZ = [
  { da: 'Hvad spiser vores flagermus?', en: 'What do our bats eat?', yes: { icon: '\u{1F99F}', da: 'insekter', en: 'insects' }, no: { icon: '\u{1F9E6}', da: 'sokker', en: 'socks' }, oops: { da: 'En sok?! Bvadr! Den smager af tæer.', en: 'A sock?! Yuck! It tastes of toes.' } },
  { da: 'Hvornår flyver flagermus?', en: 'When do bats fly?', yes: { icon: '\u{1F319}', da: 'om natten', en: 'at night' }, no: { icon: '\u{1F950}', da: 'til morgenmad', en: 'at breakfast' }, oops: { da: 'Til morgenmad? Nej, der snorker de!', en: 'At breakfast? No, they are snoring!' } },
  { da: 'Hvordan finder flagermus vej i mørket?', en: 'How do bats find their way in the dark?', yes: { icon: '\u{1F50A}', da: 'med ekko', en: 'with echoes' }, no: { icon: '\u{1F526}', da: 'med lommelygte', en: 'with a torch' }, oops: { da: 'En lommelygte? Flagermus har jo ingen lommer!', en: 'A torch? Bats have no pockets to keep it in!' } },
  { da: 'Hvordan sover flagermus?', en: 'How do bats sleep?', yes: { icon: '\u{1F643}', da: 'på hovedet', en: 'upside down' }, no: { icon: '\u{1F6C1}', da: 'i badekar', en: 'in the bath' }, oops: { da: 'I badekar? Så bliver de jo rynkede!', en: 'In the bath? They would go all wrinkly!' } },
  { da: 'Hvad hjælper blomsterne med at gro?', en: 'What helps the flowers grow?', yes: { icon: '\u{1F4A9}', da: 'flagermusbæ', en: 'bat poo' }, no: { icon: '\u{1F355}', da: 'pizza', en: 'pizza' }, oops: { da: 'Pizza? Så vokser der pepperoni op!', en: 'Pizza? Then pepperoni would come up!' } },
  { da: 'Hvad er en flagermusvinge?', en: 'What is a bat wing?', yes: { icon: '\u{1F590}\u{FE0F}', da: 'en hånd', en: 'a hand' }, no: { icon: '\u{1F95E}', da: 'en pandekage', en: 'a pancake' }, oops: { da: 'En pandekage? Mums, men den flyver dårligt!', en: 'A pancake? Yum, but it flies badly!' } },
];

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private browsing */ } };
export const store = { read, write };

// ---------- reading aloud ----------
export const voice = {
  lang: read('bn-lang', 'both'), // both | da | en
  busyUntil: 0,
  stop() { window.speechSynthesis?.cancel(); this.busyUntil = 0; },
  // long lines are not interrupted by single words
  say(line, long = false) {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const now = performance.now();
    if (!long && now < this.busyUntil) return;
    synth.cancel();
    const voices = synth.getVoices(), has = (l) => voices.find((v) => v.lang?.toLowerCase().startsWith(l));
    const da = has('da'), en = has('en');
    const speak = (text, lang, v) => { const u = new SpeechSynthesisUtterance(text); u.lang = lang; if (v) u.voice = v; u.rate = 0.88; u.pitch = 1.2; synth.speak(u); };
    if (this.lang !== 'en' && da) speak(line.da, 'da-DK', da);
    if (this.lang === 'en' || (this.lang === 'both' && line.en !== line.da)) speak(line.en, 'en-GB', en);
    if (long) this.busyUntil = now + (this.lang === 'both' ? 9500 : 5500);
  },
};

// Shows one fact at a time, with room to breathe between them.
export class Teacher {
  constructor(show) { this.show = show; this.seen = new Set(); this.queue = []; this.rest = 0; this.quiet = 0; this.book = new Set(read('bn-book', [])); }
  tell(id) { if (!this.seen.has(id) && !this.queue.includes(id)) { if (this.queue.length > 2) this.queue.shift(); this.queue.push(id); } }
  update(dt, calm) {
    this.rest -= dt; this.quiet += dt;
    if (this.quiet > 34 && !this.queue.length) { // nothing lately? then something from the shelf
      const left = ['eyes', 'hand', 'paper', 'high', 'milk'].filter((i) => !this.seen.has(i));
      if (left.length) this.queue.push(left[Math.floor(Math.random() * left.length)]);
      this.quiet = 0;
    }
    if (this.rest > 0 || !calm || !this.queue.length) return;
    const id = this.queue.shift(), f = FACTS.find((x) => x.id === id);
    this.seen.add(id); this.rest = voice.lang === 'both' ? 12 : 8; this.quiet = 0;
    const isNew = !this.book.has(id);
    this.book.add(id); write('bn-book', [...this.book]);
    this.show(f, isNew);
    voice.say(f, true);
  }
}
