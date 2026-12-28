// What the game teaches. Each fact turns up when it has just happened, and then goes in the bat book.
export const FACTS = [
  { id: 'hang', icon: '\u{1F643}', da: 'Flagermus sover med hovedet nedad. Tæerne låser sig fast helt af sig selv!', en: 'Bats sleep upside down. Their toes lock on all by themselves!' },
  { id: 'flip', sec: 11, icon: '\u{1F6CF}\u{FE0F}', da: 'Sådan ser flagermus verden! For dem er det helt normalt at hænge på hovedet, ligesom du ligger ned, når du sover.', en: 'This is how bats see the world! For them, hanging upside down is normal, just like lying down to sleep is for you.' },
  { id: 'drop', icon: '\u{1F343}', da: 'Når de vil flyve, giver de bare slip.', en: 'When they want to fly, they just let go.' },
  { id: 'echo', icon: '\u{1F50A}', da: 'Flagermus råber og lytter. Ekkoet fortæller, hvad der gemmer sig i mørket.', en: 'Bats shout and listen. The echo tells them what is hiding in the dark.' },
  { id: 'near', icon: '\u{1F4CF}', da: 'Kommer ekkoet hurtigt tilbage, er tingen tæt på.', en: 'If the echo comes back quickly, the thing is close.' },
  { id: 'dark', icon: '\u{1F311}', da: 'Selv når det er bælgmørkt, kan en flagermus finde et bittelille insekt med ekko.', en: 'Even when it is pitch dark, a bat can find a tiny insect by echo.' },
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
  { da: 'Hvordan kommer en flagermus op at flyve?', en: 'How does a bat take off?', yes: { icon: '🍃', da: 'den giver slip', en: 'it lets go' }, no: { icon: '🚀', da: 'med en raket', en: 'with a rocket' }, oops: { da: 'En raket? Så vågner alle naboerne!', en: 'A rocket? That wakes all the neighbours!' } },
  { da: 'Hvad drikker en flagermusunge?', en: 'What does a baby bat drink?', yes: { icon: '🍼', da: 'mælk hos mor', en: 'milk from mum' }, no: { icon: '🥤', da: 'sodavand', en: 'fizzy pop' }, oops: { da: 'Sodavand? Så bøvser den hele natten!', en: 'Fizzy pop? It would burp all night!' } },
  { da: 'Hvor meget vejer en dværgflagermus?', en: 'How heavy is a pipistrelle?', yes: { icon: '📄', da: 'som et stykke papir', en: 'like a sheet of paper' }, no: { icon: '🐘', da: 'som en elefant', en: 'like an elephant' }, oops: { da: 'En elefant? KNÆK! Der røg grenen!', en: 'An elephant? CRACK! There goes the branch!' } },
  { da: 'Hvad fanger vandflagermusen insekter med?', en: "What does Daubenton's bat catch insects with?", yes: { icon: '🦶', da: 'store fødder', en: 'big feet' }, no: { icon: '🎣', da: 'en fiskestang', en: 'a fishing rod' }, oops: { da: 'En fiskestang? Så skal den jo også have gummistøvler!', en: 'A fishing rod? Then it needs wellies too!' } },
  { da: 'Hvad bruger den langørede flagermus sine ører til?', en: 'What does the long-eared bat use its ears for?', yes: { icon: '🦋', da: 'at høre insekter', en: 'hearing insects' }, no: { icon: '🧣', da: 'som halstørklæde', en: 'as a scarf' }, oops: { da: 'Et halstørklæde? Hvad siger du? Jeg kan ikke høre dig!', en: "A scarf? What did you say? I can't hear you!" } },
  { da: 'Kan flagermus se?', en: 'Can bats see?', yes: { icon: '👀', da: 'ja, det kan de', en: 'yes, they can' }, no: { icon: '👓', da: 'kun med briller', en: 'only with glasses' }, oops: { da: 'Briller? De falder jo af, når man hænger på hovedet!', en: 'Glasses? They fall off when you hang upside down!' } },
  { da: 'Hvad gør en natsværmer, når den hører en flagermus?', en: 'What does a moth do when it hears a bat?', yes: { icon: '💨', da: 'skynder sig væk', en: 'dodges away' }, no: { icon: '🎺', da: 'spiller trompet', en: 'plays the trumpet' }, oops: { da: 'Trut! Så er den da nem at finde!', en: 'Toot! Now it is easy to find!' } },
  { da: 'Ekkoet kommer hurtigt tilbage. Hvor er tingen?', en: 'The echo comes back quickly. Where is the thing?', yes: { icon: '🤏', da: 'tæt på', en: 'close by' }, no: { icon: '🌕', da: 'på månen', en: 'on the moon' }, oops: { da: 'På månen? Så skal ekkoet have madpakke med!', en: 'On the moon? That echo needs a packed lunch!' } },
  { da: 'Hvad er en flagermus?', en: 'What is a bat?', yes: { icon: '🦇', da: 'et pattedyr', en: 'a mammal' }, no: { icon: '🌂', da: 'en sur paraply', en: 'a grumpy umbrella' }, oops: { da: 'En paraply? Pas på, den bider!', en: 'An umbrella? Careful, it bites!' } },
  { da: 'Hvor mange insekter kan en dværgflagermus spise på en nat?', en: 'How many insects can a pipistrelle eat in a night?', yes: { icon: '🦟', da: 'over 1000', en: 'over 1000' }, no: { icon: '🥕', da: 'ingen, kun en gulerod', en: 'none, just a carrot' }, oops: { da: 'Kun en gulerod? Så rumler maven hele natten!', en: 'Just a carrot? Its tummy would rumble all night!' } },
  { da: 'Hvordan er rigtige flagermusråb?', en: 'What are real bat calls like?', yes: { icon: '👂', da: 'for lyse til os', en: 'too high for us' }, no: { icon: '🐄', da: 'ligesom en ko', en: 'like a cow' }, oops: { da: 'Muuuh! Nu vågnede koen!', en: 'Moooo! Now the cow is awake!' } },
  { da: 'Hvorfor falder en sovende flagermus ikke ned?', en: "Why doesn't a sleeping bat fall down?", yes: { icon: '🔒', da: 'tæerne låser sig fast', en: 'its toes lock on' }, no: { icon: '🍯', da: 'den bruger honning', en: 'it uses honey' }, oops: { da: 'Honning? Så sidder den fast til jul!', en: 'Honey? It would be stuck until Christmas!' } },
  { da: 'Hvad gør flagermusen lige før den spiser?', en: 'What does a bat do just before it eats?', yes: { icon: '⚡', da: 'råber superhurtigt', en: 'calls super fast' }, no: { icon: '🎂', da: 'synger fødselsdagssang', en: 'sings happy birthday' }, oops: { da: 'Tillykke! Men nu er myggen fløjet!', en: 'Happy birthday! But the mosquito has gone!' } },
  { da: 'Hvornår sover flagermus?', en: 'When do bats sleep?', yes: { icon: '☀️', da: 'om dagen', en: 'in the daytime' }, no: { icon: '🎢', da: 'i en rutsjebane', en: 'on a roller coaster' }, oops: { da: 'I en rutsjebane? Wiiiii! Zzzzz! Wiiiii!', en: 'On a roller coaster? Wheee! Zzzzz! Wheee!' } },
  { da: 'Hvordan er det for en flagermus at hænge på hovedet?', en: 'What is hanging upside down like for a bat?', yes: { icon: '😌', da: 'helt normalt', en: 'quite normal' }, no: { icon: '🎪', da: 'kun noget til cirkus', en: 'only for the circus' }, oops: { da: 'Cirkus? Så skal alle flagermus have røde næser!', en: 'The circus? Then every bat needs a red nose!' } },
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
  now(id) { this.queue = [id]; this.rest = 0; } // when the picture and the words belong together
  update(dt, calm) {
    this.rest -= dt; this.quiet += dt;
    if (this.quiet > 34 && !this.queue.length) { // nothing lately? then something from the shelf
      const left = ['eyes', 'hand', 'paper', 'high', 'milk'].filter((i) => !this.seen.has(i));
      if (left.length) this.queue.push(left[Math.floor(Math.random() * left.length)]);
      this.quiet = 0;
    }
    if (this.rest > 0 || !calm || !this.queue.length) return;
    const id = this.queue.shift(), f = FACTS.find((x) => x.id === id);
    this.seen.add(id); this.rest = 17; // plenty of quiet flying between them
    this.quiet = 0;
    const isNew = !this.book.has(id);
    this.book.add(id); write('bn-book', [...this.book]);
    this.show(f, isNew);
    voice.say(f, true);
  }
}
