'use strict';
/* ==========================================================
   Tiny Tappers – app.js

   Sections:
     1. DATA        – letters, numbers, stickers (edit words/emoji here!)
     2. STATE       – progress saved in localStorage
     3. SPEECH      – speechSynthesis wrapper (falls back to captions)
     4. SOUND FX    – tiny sounds made with the Web Audio API
     5. CONFETTI    – canvas confetti burst
     6. UI HELPERS  – element builder, top bar, star counter
     7. ROUTER      – screen switching
     8. SCREENS     – home, letters, stickers  (add new activities here)
     9. PARENT AREA – long-press title, reset, sound toggle
    10. START
   ========================================================== */


/* ==========================================================
   1. DATA  –  edit freely
   ========================================================== */

// Bright colours used for tiles. White text sits on top, so keep them fairly dark.
const PALETTE = ['#e5383b', '#e76f00', '#2a9d3f', '#1d7fd1', '#7b4fc9', '#d6358f', '#0a9396', '#c77d00'];

// [letter, word, emoji]   (optional 4th item: how to SAY the letter, if the voice mispronounces it)
const LETTER_DATA = [
  ['A', 'Apple', '🍎'],      ['B', 'Ball', '⚽'],        ['C', 'Cat', '🐱'],
  ['D', 'Dog', '🐶'],        ['E', 'Elephant', '🐘'],    ['F', 'Fish', '🐟'],
  ['G', 'Grapes', '🍇'],     ['H', 'Hat', '🎩'],         ['I', 'Ice cream', '🍦'],
  ['J', 'Juice', '🧃'],      ['K', 'Kite', '🪁'],        ['L', 'Lion', '🦁'],
  ['M', 'Monkey', '🐵'],     ['N', 'Nut', '🥜'],         ['O', 'Orange', '🍊'],
  ['P', 'Pizza', '🍕'],      ['Q', 'Queen', '👑'],       ['R', 'Rainbow', '🌈'],
  ['S', 'Sun', '☀️'],        ['T', 'Tiger', '🐯'],       ['U', 'Umbrella', '☂️'],
  ['V', 'Van', '🚐'],        ['W', 'Whale', '🐳'],       ['X', 'Xylophone', '🎹'],
  ['Y', 'Yo-yo', '🪀'],      ['Z', 'Zebra', '🦓'],
];

const LETTERS = LETTER_DATA.map(([ch, word, emoji, spoken], i) => ({
  ch, lower: ch.toLowerCase(), word, emoji,
  spoken: spoken || ch,
  color: PALETTE[i % PALETTE.length],
}));

// Numbers 0–20: the emoji used for counting objects (used by the Numbers activities, coming next).
const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const COUNT_OBJECTS = [   // [singular, plural, emoji] – cycled through for variety
  ['apple', 'apples', '🍎'], ['fish', 'fish', '🐟'], ['star', 'stars', '⭐'], ['duck', 'ducks', '🦆'],
  ['balloon', 'balloons', '🎈'], ['flower', 'flowers', '🌼'], ['car', 'cars', '🚗'], ['butterfly', 'butterflies', '🦋'],
];
const NUMBERS = NUMBER_WORDS.map((word, n) => ({
  n, ch: String(n), word,
  object: COUNT_OBJECTS[n % COUNT_OBJECTS.length],
  color: PALETTE[n % PALETTE.length],
}));

// Forest Friends puzzle: [letter, animal name, emoji]. One animal per letter – edit freely!
const FOREST_ANIMALS = [
  ['B', 'Bear', '🐻'], ['D', 'Deer', '🦌'], ['E', 'Elephant', '🐘'], ['F', 'Fox', '🦊'], ['G', 'Giraffe', '🦒'],
  ['H', 'Hedgehog', '🦔'], ['K', 'Koala', '🐨'], ['L', 'Lion', '🦁'], ['M', 'Monkey', '🐵'], ['O', 'Owl', '🦉'],
  ['P', 'Panda', '🐼'], ['R', 'Rabbit', '🐰'], ['S', 'Squirrel', '🐿️'], ['T', 'Tiger', '🐯'], ['Z', 'Zebra', '🦓'],
].map(([ch, word, emoji]) => ({ ch, word, emoji }));
// Colour puzzle: [name, colour, emoji thing, sentence to say]
const COLOR_DATA = [
  ['Red', '#e5383b', '🍎', 'Red! The apple is red!'],       ['Yellow', '#ffc300', '🍌', 'Yellow! The banana is yellow!'],
  ['Green', '#2a9d3f', '🐸', 'Green! The frog is green!'],  ['Blue', '#1d7fd1', '🐳', 'Blue! The whale is blue!'],
  ['Orange', '#f77f00', '🍊', 'Orange! The orange is orange!'], ['Purple', '#7b4fc9', '🍇', 'Purple! The grapes are purple!'],
  ['Pink', '#ff6fa8', '🐷', 'Pink! The pig is pink!'],      ['Brown', '#8d5524', '🐻', 'Brown! The bear is brown!'],
].map(([name, hex, emoji, line]) => ({ name, hex, emoji, line }));

// Shape puzzle: [name, emoji]. The child matches each shape to its grey shadow.
const SHAPE_DATA = [
  ['circle', '🔴'], ['square', '🟦'], ['triangle', '🔺'], ['star', '⭐'], ['heart', '❤️'], ['diamond', '🔶'], ['moon', '🌙'],
].map(([name, emoji]) => ({ name, emoji }));

// "Who eats what?" puzzle: [animal, emoji, food name, food emoji, sentence]
const FRIEND_DATA = [
  ['Monkey', '🐵', 'banana', '🍌', 'The monkey eats a banana!'], ['Rabbit', '🐰', 'carrot', '🥕', 'The rabbit eats a carrot!'],
  ['Cat', '🐱', 'fish', '🐟', 'The cat eats a fish!'],           ['Dog', '🐶', 'bone', '🦴', 'The dog loves a bone!'],
  ['Bee', '🐝', 'flower', '🌻', 'The bee loves a flower!'],      ['Cow', '🐮', 'grass', '🌾', 'The cow eats grass!'],
  ['Mouse', '🐭', 'cheese', '🧀', 'The mouse eats cheese!'],     ['Bear', '🐻', 'honey', '🍯', 'The bear loves honey!'],
].map(([animal, emoji, food, foodEmoji, line]) => ({ animal, emoji, food, foodEmoji, line }));

// "Where do they live?" puzzle: [animal, emoji, home name, home emoji, sentence]
const HOME_DATA = [
  ['Fish', '🐟', 'water', '🌊', 'The fish lives in the water!'],   ['Bird', '🐦', 'nest', '🪺', 'The bird lives in a nest!'],
  ['Bear', '🐻‍❄️', 'ice', '🧊', 'The polar bear lives on the ice!'], ['Camel', '🐪', 'desert', '🏜️', 'The camel lives in the desert!'],
  ['Monkey', '🐒', 'jungle', '🌴', 'The monkey lives in the jungle!'], ['Cow', '🐮', 'barn', '🏠', 'The cow lives in the barn!'],
].map(([animal, emoji, home, homeEmoji, line]) => ({ animal, emoji, home, homeEmoji, line }));

// Sea puzzle: [letter, animal name, emoji]. One animal per letter – edit freely!
const SEA_ANIMALS = [
  ['C', 'Crab', '🦀'], ['D', 'Dolphin', '🐬'], ['F', 'Fish', '🐟'], ['L', 'Lobster', '🦞'], ['O', 'Octopus', '🐙'],
  ['P', 'Pufferfish', '🐡'], ['S', 'Shark', '🦈'], ['T', 'Turtle', '🐢'], ['W', 'Whale', '🐳'],
].map(([ch, word, emoji]) => ({ ch, word, emoji }));
const SEA_FISH = ['🐟', '🐠', '🐡'];

const FOREST_TREATS = ['🍓', '🍄', '🌰', '🍎'];   // what the animals hold in the counting version

// Short stories. Each page is [scene emojis, sentence]. Pictures are emoji so the app stays offline and file-free.
// "{name}" becomes the child's name. Add or edit stories freely – keep sentences short!
const STORY_DATA = [
  ['Dilly the Duck', '🦆', [
    ['🦆🌊', 'Dilly the duck lives by a big pond.'],
    ['🦆🐸', 'One day, she meets a green frog.'],
    ['💦🐸🦆', 'Splash! They jump in the water.'],
    ['🌧️☔', 'Rain falls. Drip, drop, drip!'],
    ['🌈🦆🐸', 'A rainbow comes out. Dilly and Frog are happy.'],
  ]],
  ['Wormy and the Apple', '🐛', [
    ['🐛🌳', 'Wormy the worm sees a big apple tree.'],
    ['🍎✨', 'He sees a red, shiny apple.'],
    ['🐛⬆️🍎', 'Up, up, up he goes!'],
    ['😋🍎', 'Yum! Crunch, crunch, crunch!'],
    ['🐛😴', 'Wormy is full. Time for a nap.'],
  ]],
  ['Bunny and the Carrot', '🐰', [
    ['🐰🏡', 'Bunny wakes up. She is hungry.'],
    ['🥕🌱', 'She finds a little carrot seed.'],
    ['🌱💧☀️', 'She gives it water and sun.'],
    ['🥕🥕🐰', 'Look! A big orange carrot grows!'],
    ['🐰🥕❤️', 'Bunny shares it with her friends.'],
  ]],
  ['The Brave Little Star', '⭐', [
    ['⭐🌙', 'A little star lives in the night sky.'],
    ['⭐😢', 'She is afraid of the dark.'],
    ['🌙💬⭐', 'The moon says, "You can shine!"'],
    ['✨⭐✨', 'She shines and shines.'],
    ['🌃⭐😊', 'Now the whole night is bright.'],
  ]],
  ['Sleepy Bear', '🐻', [
    ['🐻🌳', 'Bear plays in the forest all day.'],
    ['🐻🥱', 'Yawn! Bear is very sleepy.'],
    ['🐻🛏️', 'He goes home to his cozy bed.'],
    ['🌙⭐🐻', 'The moon and the stars say, "Shh."'],
    ['🐻😴💤', 'Good night, {name}. Sleep well.'],
  ]],
  ['Ellie the Elephant', '🐘', [
    ['🐘☀️', 'Ellie the elephant goes for a walk.'],
    ['🐭😢', 'She sees a little mouse. He is sad.'],
    ['⚽🌴', 'His ball is stuck up in a tree.'],
    ['🐘⚽', 'Ellie reaches up with her long trunk.'],
    ['🐭🐘😊', 'Thank you! Now they are best friends.'],
  ]],
  ['The Lost Kitten', '🐱', [
    ['🐱🧶', 'A little kitten plays with a ball of yarn.'],
    ['🐱🌫️', 'Oh no! She is lost.'],
    ['🐶🐱', 'A kind dog hears her. Meow, meow!'],
    ['🐶🐱🏡', 'He walks her all the way home.'],
    ['🐱🥛❤️', 'Kitten drinks warm milk. She is safe.'],
  ]],
  ['Fishy Friends', '🐠', [
    ['🐠🌊', 'Fishy swims in the big blue sea.'],
    ['🐙🐠', 'He meets a friendly octopus.'],
    ['🐢🐠', 'Then he meets a slow turtle.'],
    ['🐠🐙🐢', 'They play hide and seek.'],
    ['🐠🐙🐢🎉', 'The sea is full of friends!'],
  ]],
  ['Buzzy Bee', '🐝', [
    ['🐝🌸', 'Buzzy the bee wakes up early.'],
    ['🐝🌻', 'She flies to a big yellow flower.'],
    ['🐝🍯', 'She makes sweet, sticky honey.'],
    ['🐝🏠', 'She takes it back to her hive.'],
    ['🐝🐝🍯', 'All the bees say, "Yummy honey!"'],
  ]],
  ['Rocket to the Moon', '🚀', [
    ['🚀🌍', 'Zoom is a little rocket.'],
    ['🚀🔥', 'Three, two, one, blast off!'],
    ['🌟🚀🌟', 'Up, up, past the twinkly stars.'],
    ['🌙🚀', 'Zoom lands on the soft, shiny moon.'],
    ['🌙👋🌍', 'He waves to the Earth. Hello!'],
  ]],
  ['The Birthday Party', '🎂', [
    ['🐶🎈', 'It is Pip the puppy\'s birthday.'],
    ['🐱🐰🐶', 'His friends come to the party.'],
    ['🎂🕯️', 'Look! A big cake with candles.'],
    ['🐶💨🎂', 'Pip makes a wish. Whoosh!'],
    ['🎉🐶🎁', 'Happy birthday, Pip!'],
  ]],
  ['Teddy\'s Picnic', '🧸', [
    ['🧸🧺', 'Teddy packs a picnic basket.'],
    ['🧸☀️🌳', 'He finds a sunny spot under a tree.'],
    ['🍎🥪🧃', 'He has an apple, a sandwich and juice.'],
    ['🐜🧸', 'Some tiny ants come to say hi.'],
    ['🧸🐜🍪', 'Teddy shares his cookies. Yum!'],
  ]],
].map(([title, emoji, pages], i) => ({ title, emoji, pages, color: PALETTE[i % PALETTE.length] }));

// Stickers unlock as stars are earned (one new sticker every STARS_PER_STICKER stars).
const STARS_PER_STICKER = 2;
const STICKERS = ['🐶', '🐱', '🦁', '🐼', '🦄', '🐸', '🐙', '🦋', '🐢', '🐳',
  '🚀', '🚒', '🚜', '🎈', '🍦', '🍓', '🌈', '🌻', '🎁', '👑',
  '🦖', '🐝', '🦊', '🐧', '🦉', '🐞', '🍉', '🎨', '🎸', '🏆'];

// Home-screen tiles. A tile only shows up once a screen with the same id exists in SCREENS,
// so unfinished activities stay hidden automatically.
const ACTIVITIES = [
  { id: 'letters',  icon: 'ABC', text: true,  label: 'Letters',  say: 'Letters!',            color: '#e5383b' },
  { id: 'numbers',  icon: '123', text: true,  label: 'Numbers',  say: 'Numbers!',          color: '#1d7fd1' },
  { id: 'trace',    icon: '✏️',               label: 'Trace',    say: 'Trace it!',        color: '#2a9d3f' },
  { id: 'find',     icon: '🔍',               label: 'Find it',  say: 'Find it!',            color: '#7b4fc9' },
  { id: 'count',    icon: '🐟',               label: 'Count',    say: 'Count and tap!',          color: '#e76f00' },
  { id: 'puzzles',  icon: '🧩',               label: 'Puzzles',  say: 'Puzzles!',        color: '#0a9396' },
  { id: 'stories',  icon: '📖',               label: 'Stories',  say: 'Story time!',     color: '#c77d00' },
  { id: 'stickers', icon: '🏆',               label: 'Stickers', say: 'My stickers!',        color: '#d6358f' },
];


/* ==========================================================
   2. STATE  –  saved in localStorage
   ========================================================== */
const STORAGE_KEY = 'tinytappers.v1';

function defaultState() {
  return {
    stars: 0,
    sound: true,
    name: '',          // the child's name – stored only on this device, used so the app can talk to them
    stickersSeen: 0,   // how many unlocked stickers the child has already looked at on the board
    pen: '',           // chosen pencil colour for Trace It
    askedName: false,  // true once the name screen has been shown (or skipped)
    done: { letters: {}, numbers: {}, trace: {}, stories: {} },  // e.g. { letters: { A: 1 }, trace: { L_A: 1 } }
    miss: {},                            // wrong-answer counts per item, used by quizzes to repeat tricky ones
  };
}

let state = loadState();

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === 'object') {
      const d = defaultState();
      return { ...d, ...saved, done: { ...d.done, ...(saved.done || {}) } };
    }
  } catch (e) { /* storage blocked or corrupt – start fresh */ }
  return defaultState();
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
}

/** Give the child stars (called by quizzes). */
function addStars(n = 1) {
  const before = Math.floor(state.stars / STARS_PER_STICKER);
  state.stars += n;
  saveState();
  updateStarCounters();
  // Crossed a sticker milestone? Celebrate with the reward animation.
  const after = Math.min(STICKERS.length, Math.floor(state.stars / STARS_PER_STICKER));
  if (after > before) queueStickerReward(STICKERS[after - 1]);
}

/** Remember that a letter/number was completed. Returns true the first time. */
function markDone(kind, key) {
  if (state.done[kind][key]) return false;
  state.done[kind][key] = 1;
  saveState();
  return true;
}


/** Clean a typed name: trim, collapse spaces, max 16 characters. */
function cleanName(raw) { return String(raw || '').replace(/\s+/g, ' ').trim().slice(0, 16); }

/**
 * Put the child's name into a phrase. Use it sparingly: only for the greeting and for rewards/celebrations. Write "{name}" where it belongs, e.g. "Great job, {name}!".
 * With no name saved the phrase still reads naturally ("Great job!").
 */
function personalize(text) {
  if (state.name) return text.replace(/\{name\}/g, state.name);
  return text.replace(/,? \{name\}/g, '').replace(/\{name\},? ?/g, '');
}

const pick = arr => arr[Math.floor(Math.random() * arr.length)];

function timeGreeting() {
  const hr = new Date().getHours();
  return hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
}

/* ==========================================================
   3. SPEECH  –  speechSynthesis with graceful fallback
   ========================================================== */
const Speech = {
  supported: 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window,
  voice: null,

  init() {
    if (!this.supported) return;
    const pick = () => { this.voice = this.pickVoice(); };
    pick();
    // Many browsers load voices asynchronously.
    speechSynthesis.addEventListener?.('voiceschanged', pick);
  },

  /** Choose a clear, friendly English voice (prefers well-known natural female voices). */
  pickVoice() {
    const english = speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang));
    if (!english.length) return null;
    const preferred = ['Samantha', 'Google US English', 'Microsoft Aria', 'Microsoft Jenny', 'Karen', 'Moira',
      'Tessa', 'Google UK English Female', 'Serena', 'Fiona'];
    for (const name of preferred) {
      const hit = english.find(v => v.name.includes(name));
      if (hit) return hit;
    }
    return english.find(v => /^en[-_]US/i.test(v.lang)) || english[0];
  },

  /** Say something. Always safe to call – shows a caption if we can't speak. */
  say(text) {
    text = personalize(text);
    this.stop();
    if (!this.supported || !state.sound) { showCaption(text); return; }
    try {
      const u = new SpeechSynthesisUtterance(text);
      if (this.voice) { u.voice = this.voice; u.lang = this.voice.lang; } else { u.lang = 'en-US'; }
      u.rate = 0.8;     // a little slow for little ears
      u.pitch = 1.15;   // a bit sing-song
      speechSynthesis.speak(u);
    } catch (e) { showCaption(text); }
  },

  stop() {
    if (this.supported) { try { speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
  },
};

const say = text => Speech.say(text);

let captionTimer = 0;
function showCaption(text) {
  const el = document.getElementById('caption');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(captionTimer);
  captionTimer = setTimeout(() => el.classList.remove('show'), 2800);
}


/* ==========================================================
   4. SOUND FX  –  no audio files, just oscillators
   ========================================================== */
const Sfx = {
  ctx: null,

  /** Created lazily – browsers only allow audio after a tap. */
  audio() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },

  /** Play one soft note. */
  note(freq, start, dur, type = 'sine', vol = 0.2) {
    const ctx = this.audio();
    if (!ctx || !state.sound) return;
    const t = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  },

  tap()   { this.note(520, 0, 0.12, 'triangle', 0.18); },
  pop()   { this.note(700, 0, 0.1, 'sine', 0.2); this.note(990, 0.05, 0.12, 'sine', 0.15); },
  win()   { [523, 659, 784, 1047].forEach((f, i) => this.note(f, i * 0.1, 0.25, 'triangle', 0.22)); },
  // Fanfare for a new sticker: rising arpeggio, a bright chord, then sparkles
  sticker() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => this.note(f, i * 0.09, 0.3, 'triangle', 0.22));
    [1047, 1319, 1568].forEach(f => this.note(f, 0.55, 0.9, 'sine', 0.14));
    for (let i = 0; i < 6; i++) this.note(1800 + Math.random() * 1600, 0.7 + i * 0.12, 0.15, 'sine', 0.08);
  },
  whoosh() {
    const ctx = this.audio();
    if (!ctx || !state.sound) return;
    const t = ctx.currentTime, osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.exponentialRampToValueAtTime(900, t + 0.35);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.15, t + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t); osc.stop(t + 0.45);
  },
  star()  { this.note(880, 0, 0.12, 'sine', 0.2); this.note(1320, 0.1, 0.3, 'sine', 0.2); },
  oops()  { this.note(330, 0, 0.18, 'sine', 0.15); this.note(262, 0.16, 0.25, 'sine', 0.15); },  // soft, never harsh
};


/* ==========================================================
   5. CONFETTI  –  drawn on a full-screen canvas
   ========================================================== */
const Confetti = (() => {
  const canvas = document.getElementById('fx');
  const c = canvas.getContext('2d');
  const COLORS = ['#e5383b', '#ffd23f', '#2a9d3f', '#1d7fd1', '#7b4fc9', '#ff8fab', '#00c2c7'];
  let parts = [];
  let running = false;
  let dpr = 1;

  function resize() {
    dpr = window.devicePixelRatio || 1;
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
  }
  addEventListener('resize', resize);
  resize();

  function frame() {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.scale(dpr, dpr);
    parts = parts.filter(p => p.life > 0 && p.y < innerHeight + 40);
    for (const p of parts) {
      p.vy += 0.35;            // gravity
      p.vx *= 0.99;
      p.x += p.vx; p.y += p.vy;
      p.rot += p.vr; p.life -= 1;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.rot);
      c.globalAlpha = Math.min(1, p.life / 25);
      c.fillStyle = p.color;
      if (p.round) { c.beginPath(); c.arc(0, 0, p.size / 2, 0, 7); c.fill(); }
      else c.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
      c.restore();
    }
    if (parts.length) requestAnimationFrame(frame);
    else { running = false; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height); }
  }

  /** Burst from (x, y) in CSS pixels. Defaults to the middle of the screen. */
  function burst(x = innerWidth / 2, y = innerHeight / 2.5, count = 90) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 4 + Math.random() * 9;
      parts.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 6,
        size: 8 + Math.random() * 10, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
        color: COLORS[(Math.random() * COLORS.length) | 0], round: Math.random() < 0.3,
        life: 70 + Math.random() * 50,
      });
    }
    if (!running) { running = true; requestAnimationFrame(frame); }
  }
  return { burst };
})();


/* ==========================================================
   6. UI HELPERS
   ========================================================== */

/** Tiny element builder:  h('button', { class: 'x', onclick: fn }, 'text', childEl) */
function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v;
    else el.setAttribute(k, v);
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(kid));
  }
  return el;
}

/** Replay the bounce animation on an element. */
function bounce(el, cls = 'bounce') {
  el.classList.remove(cls);
  void el.offsetWidth;            // restart the animation
  el.classList.add(cls);
}

/** Confetti from the middle of an element. */
function burstFrom(el, count) {
  const r = el.getBoundingClientRect();
  Confetti.burst(r.left + r.width / 2, r.top + r.height / 2, count);
}

function updateStarCounters() {
  document.querySelectorAll('.star-count').forEach(el => { el.textContent = state.stars; });
}

function starPill() {
  return h('div', { class: 'star-pill', 'aria-label': 'Stars' }, '⭐', h('span', { class: 'star-count' }, state.stars));
}

/** Top bar with the big Home button on every screen (except Home itself). */
function topBar({ title, extra } = {}) {
  return h('div', { class: 'topbar' },
    h('button', {
      class: 'round-btn home tappable', 'aria-label': 'Home',
      onclick: () => { Sfx.tap(); go('home'); },
    }, '🏠'),
    extra,
    title ? h('h1', { class: 'screen-title' }, title) : null,
    h('div', { class: 'spacer' }),
    starPill(),
  );
}


/* ---------- STICKER REWARD OVERLAY ---------- */
let rewardOpen = false;      // true from the moment a reward is queued until it is dismissed (quizzes wait for it)

/** Show the "you won a sticker!" celebration a moment from now (lets the star finish flying first). */
function queueStickerReward(emoji) {
  rewardOpen = true;
  setTimeout(() => showStickerReward(emoji), 1800);
}

function showStickerReward(emoji) {
  document.querySelector('.sticker-reward')?.remove();
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    Sfx.tap();
    overlay.classList.add('leaving');
    setTimeout(() => { overlay.remove(); rewardOpen = false; }, 350);
  };
  const overlay = h('button', { class: 'sticker-reward', 'aria-label': 'New sticker!', onclick: close },
    h('div', { class: 'rays' }),
    h('div', { class: 'reward-sticker' }, emoji),
    h('div', { class: 'reward-text' }, '🎉 New sticker! 🎉'));
  document.body.append(overlay);

  Sfx.whoosh();
  setTimeout(() => Sfx.sticker(), 250);
  // three bursts from the middle, a beat apart
  [0, 350, 700].forEach(d => setTimeout(() => Confetti.burst(innerWidth / 2, innerHeight / 2.3, 90), d));
  say(pick(['Wow, {name}! You won a new sticker!', 'Hooray, {name}! A brand new sticker!', 'Look, {name}! You got a new sticker!']));
  setTimeout(close, 4500);          // closes itself; a tap closes it sooner
}

/* ==========================================================
   7. ROUTER
   ========================================================== */
const SCREENS = {};            // name -> { render(root, params), leave?() }
const rootEl = document.getElementById('screen');
let currentScreen = null;
let greeted = false;       // has the greeting been spoken this visit?

function go(name, params = {}) {
  if (currentScreen && currentScreen.leave) currentScreen.leave();
  Speech.stop();
  rootEl.replaceChildren();
  rootEl.className = 'screen screen-' + name;
  rootEl.style.animation = 'none'; void rootEl.offsetWidth; rootEl.style.animation = '';  // replay fade-in
  currentScreen = SCREENS[name];
  currentScreen.render(rootEl, params);
}


/* ==========================================================
   8. SCREENS
   ========================================================== */

/* ---------- HOME ---------- */
SCREENS.home = {
  render(root, { first = false } = {}) {
    const title = h('h1', { class: 'home-title', id: 'title' }, 'Tiny Tappers');
    attachParentLongPress(title);

    const tiles = ACTIVITIES.filter(a => SCREENS[a.id]).map((a, i) =>
      h('button', {
        class: 'tile tappable', style: `background:${a.color};animation-delay:${i * 70}ms`,
        'aria-label': a.label,
        onclick: ev => {
          Sfx.pop();
          say(a.say);
          bounce(ev.currentTarget);
          setTimeout(() => go(a.id), 650);     // let the bounce + spoken label play first
        },
      },
        h('div', { class: 'icon' + (a.text ? ' text' : '') }, a.icon),
        h('div', { class: 'label' }, a.label)),
    );

    const grid = h('div', { class: 'grid tiles' }, tiles);
    root.append(
      h('div', { class: 'home-head' },
        h('div', {}, title, state.name ? h('div', { class: 'hello' }, `${timeGreeting()}, ${state.name}! 👋`) : null),
        starPill()),
      grid,
    );
    fitGrid(grid, tiles.length);     // tiles fill the whole screen, wrapping onto more rows as needed

    // Speak a warm greeting once per visit. Browsers block speech until the first tap, so on a fresh
    // page load we show a big waving button first; tapping it greets the child.
    if (!greeted) {
      const greet = () => {
        greeted = true;
        say(first ? 'Hi {name}! I\'m so happy to meet you! Let\'s play together!'
                  : `${timeGreeting()}, {name}! I'm so happy to see you! What shall we play?`);
      };
      if (gestured || !Speech.supported || !state.sound) greet();
      else {
        const wave = h('button', {
          class: 'start-overlay', 'aria-label': 'Say hello',
          onclick: () => { wave.remove(); Sfx.win(); Confetti.burst(); greet(); },
        }, h('div', { class: 'wave float' }, '👋'), state.name ? h('div', { class: 'wave-name' }, 'Hi ' + state.name + '!') : null);
        root.append(wave);
      }
    }
  },
};

/* ---------- NAME (asked on first run; parents can change it later) ---------- */
SCREENS.name = {
  render(root) {
    const input = h('input', {
      class: 'name-input', type: 'text', maxlength: '16', autocomplete: 'off', autocapitalize: 'words',
      spellcheck: 'false', placeholder: 'Name', value: state.name, 'aria-label': 'Child name',
    });
    const save = () => {
      state.name = cleanName(input.value);
      state.askedName = true;
      saveState();
      Sfx.win();
      greeted = false;
      go('home', { first: true });
    };
    input.addEventListener('keydown', e => { if (e.key === 'Enter') save(); });
    root.append(h('div', { class: 'name-wrap' },
      h('div', { class: 'name-emoji float' }, '🧒'),
      h('h1', { class: 'screen-title' }, 'What is your name?'),
      input,
      h('div', { class: 'name-btns' },
        h('button', {
          class: 'big-btn tappable', 'aria-label': 'Skip',
          onclick: () => { state.askedName = true; saveState(); go('home'); },
        }, 'Skip'),
        h('button', { class: 'big-btn pulse save tappable', 'aria-label': 'Save', onclick: save }, '✅'))));
    say('Hi there! What is your name?');
  },
};

/**
 * Make a grid of `count` tiles fill the whole available area (no empty space, no scrolling).
 * Picks the number of columns that gives the biggest tiles, and scales the tile text to match.
 */
function fitGrid(grid, count) {
  const gap = 14;
  const layout = () => {
    const w = grid.clientWidth, hgt = grid.clientHeight;
    count = grid.children.length || count;      // quizzes may change how many tiles are shown
    if (!w || !hgt) return;
    let best = { cols: 1, size: 0 };
    for (let cols = 1; cols <= count; cols++) {
      const rows = Math.ceil(count / cols);
      const size = Math.min((w - gap * (cols - 1)) / cols, (hgt - gap * (rows - 1)) / rows);
      if (size > best.size) best = { cols, size };
    }
    const rows = Math.ceil(count / best.cols);
    grid.style.gridTemplateColumns = `repeat(${best.cols}, 1fr)`;
    grid.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
    const cw = (w - gap * (best.cols - 1)) / best.cols, ch = (hgt - gap * (rows - 1)) / rows;
    grid.style.setProperty('--fs', Math.max(28, Math.min(cw, ch) * 0.6) + 'px');
  };
  grid.classList.add('fit');
  grid._fit = layout;                           // call after adding/removing tiles
  if ('ResizeObserver' in window) new ResizeObserver(layout).observe(grid);
  else addEventListener('resize', layout);
  requestAnimationFrame(layout);
}

/* ---------- LEARN LETTERS ---------- */
SCREENS.letters = {
  render(root, { index = null } = {}) {
    if (index === null) renderLetterGrid(root);
    else renderLetterDetail(root, index);
  },
  leave() { detailNav = null; },
};

function renderLetterGrid(root) {
  const cells = LETTERS.map((L, i) =>
    h('button', {
      class: 'cell tappable', style: `background:${L.color}`, 'aria-label': L.ch,
      onclick: () => { Sfx.tap(); go('letters', { index: i }); },
    }, L.ch, state.done.letters[L.ch] ? h('span', { class: 'check' }, '✅') : null));

  const grid = h('div', { class: 'grid' }, cells);
  root.append(topBar({ title: 'ABC' }), grid);
  fitGrid(grid, LETTERS.length);
  say('Tap a letter!');
}

// Set while a letter/number detail screen is open, so desktop arrow keys can page through items.
let detailNav = null;
document.addEventListener('keydown', e => {
  if (!detailNav) return;
  if (e.key === 'ArrowRight') detailNav(1);
  if (e.key === 'ArrowLeft') detailNav(-1);
});

function renderLetterDetail(root, index) {
  const L = LETTERS[index];

  const big = h('button', { class: 'big-letters pop-in', style: `color:${L.color}`, 'aria-label': L.ch + ' ' + L.lower },
    L.ch + L.lower);
  const pic = h('button', { class: 'big-emoji float', 'aria-label': L.word }, L.emoji);
  const line = h('div', { class: 'word-line' }, h('b', {}, L.ch), ' is for ', L.word);

  const prev = h('button', {
    class: 'arrow tappable', 'aria-label': 'Previous letter', disabled: index === 0,
    onclick: () => step(-1),
  }, '◀');
  const next = h('button', {
    class: 'arrow tappable', 'aria-label': 'Next letter', disabled: index === LETTERS.length - 1,
    onclick: () => step(1),
  }, '▶');

  function step(d) {
    const j = index + d;
    if (j < 0 || j >= LETTERS.length) return;
    Sfx.tap();
    go('letters', { index: j });
  }
  detailNav = step;

  /** Speak "A is for Apple." and give a little bounce. */
  function speak(praise = false) {
    say(`${L.spoken} is for ${L.word}.` + (praise ? ' Yay!' : ''));   // letter named once only
    bounce(big); bounce(pic);
  }
  big.addEventListener('click', () => { Sfx.pop(); speak(); });
  pic.addEventListener('click', () => { Sfx.pop(); speak(); });

  const card = h('div', { class: 'card' }, big, pic, line);

  root.append(
    topBar({
      extra: h('button', {
        class: 'round-btn tappable', 'aria-label': 'All letters',
        onclick: () => { Sfx.tap(); go('letters'); },
      }, '🔤'),
    }),
    h('div', { class: 'detail' }, prev, card, next),
  );

  // Mark as completed; celebrate the first time a letter is seen.
  const firstTime = markDone('letters', L.ch);
  if (firstTime) setTimeout(() => { Sfx.win(); burstFrom(card, 40); }, 250);
  speak(firstTime);
}

/* ---------- LEARN NUMBERS ---------- */
let countTimers = [];     // pending auto-count timeouts (cleared when leaving)
function clearCountTimers() { countTimers.forEach(clearTimeout); countTimers = []; }

SCREENS.numbers = {
  render(root, { index = null } = {}) {
    if (index === null) renderNumberGrid(root);
    else renderNumberDetail(root, index);
  },
  leave() { detailNav = null; clearCountTimers(); },
};

function renderNumberGrid(root) {
  const cells = NUMBERS.map((N, i) =>
    h('button', {
      class: 'cell tappable', style: `background:${N.color}`, 'aria-label': N.word,
      onclick: () => { Sfx.tap(); go('numbers', { index: i }); },
    }, N.ch, state.done.numbers[N.ch] ? h('span', { class: 'check' }, '✅') : null));

  const grid = h('div', { class: 'grid' }, cells);
  root.append(topBar({ title: '123' }), grid);
  fitGrid(grid, NUMBERS.length);
  say('Tap a number!');
}

function renderNumberDetail(root, index) {
  const N = NUMBERS[index];
  const [one, many, emoji] = N.object;
  const noun = N.n === 1 ? one : many;
  const cap = N.word[0].toUpperCase() + N.word.slice(1);

  const big = h('button', { class: 'big-letters big-number pop-in', style: `color:${N.color}`, 'aria-label': N.word }, N.ch);

  // Size the objects so 20 of them still fit on a tablet.
  const size = N.n <= 6 ? 'min(14vh, 20vw)' : N.n <= 12 ? 'min(10vh, 15vw)' : 'min(7.5vh, 11vw)';
  const objs = [];
  for (let i = 0; i < N.n; i++) {
    objs.push(h('button', { class: 'obj', 'aria-label': noun, style: `font-size:${size}` }, emoji));
  }
  const field = N.n === 0
    ? h('div', { class: 'objects none' }, 'none!')
    : h('div', { class: 'objects' }, objs);

  const line = h('div', { class: 'word-line' }, h('b', {}, cap), ` · ${N.n} ${noun}`);

  // --- counting: tap objects one by one, or tap the big number to count them all ---
  let counted = 0;
  function countOne(el) {
    if (el.classList.contains('counted')) return;
    if (counted >= N.n) return;
    counted++;
    el.classList.add('counted');
    el.append(h('span', { class: 'badge' }, counted));
    bounce(el);
    Sfx.tap();
    say(counted === N.n ? `${NUMBER_WORDS[counted]}! You counted them all, {name}!` : NUMBER_WORDS[counted]);
    if (counted === N.n) {
      countTimers.push(setTimeout(() => { Sfx.win(); burstFrom(card, 50); }, 500));
    }
  }
  function resetCount() {
    clearCountTimers();
    counted = 0;
    objs.forEach(o => { o.classList.remove('counted'); o.querySelector('.badge')?.remove(); });
  }
  objs.forEach(o => o.addEventListener('click', () => {
    if (counted >= N.n) resetCount();          // tapping after finishing starts over
    countOne(o);
  }));

  function autoCount() {
    resetCount();
    objs.forEach((o, i) => countTimers.push(setTimeout(() => countOne(o), 700 + i * 850)));
  }
  function speakIntro() {
    say(N.n === 0 ? `Zero. There are no ${many}.` : `${cap}. ${cap} ${noun}.`);
    bounce(big);
  }
  big.addEventListener('click', () => {
    Sfx.pop();
    if (N.n === 0) speakIntro(); else { say(cap); bounce(big); autoCount(); }
  });

  const prev = h('button', {
    class: 'arrow tappable', 'aria-label': 'Previous number', disabled: index === 0, onclick: () => step(-1),
  }, '◀');
  const next = h('button', {
    class: 'arrow tappable', 'aria-label': 'Next number', disabled: index === NUMBERS.length - 1, onclick: () => step(1),
  }, '▶');
  function step(d) {
    const j = index + d;
    if (j < 0 || j >= NUMBERS.length) return;
    Sfx.tap();
    go('numbers', { index: j });
  }
  detailNav = step;

  const card = h('div', { class: 'card' }, big, field, line);
  root.append(
    topBar({
      extra: h('button', {
        class: 'round-btn tappable', 'aria-label': 'All numbers',
        onclick: () => { Sfx.tap(); go('numbers'); },
      }, '🔢'),
    }),
    h('div', { class: 'detail' }, prev, card, next),
  );

  if (markDone('numbers', N.ch)) {
    setTimeout(() => { Sfx.win(); burstFrom(card, 40); }, 250);
  }
  speakIntro();
}

/* ---------- TRACE IT ---------- */
// What can be traced. Reuses the LETTERS / NUMBERS data above.
const TRACE_SETS = {
  letters: LETTERS.map(L => ({ ch: L.ch, key: 'L_' + L.ch, color: L.color, prompt: `Can you trace the letter ${L.spoken}?`, name: L.spoken })),
  numbers: NUMBERS.map(N => ({ ch: N.ch, key: 'N_' + N.ch, color: N.color, prompt: `Can you trace the number ${N.word}?`, name: N.word })),
};
const TRACE_FONT = '"Arial Rounded MT Bold", "Arial Black", "Helvetica Neue", Arial, sans-serif';
const PEN_COLORS = ['#e5383b', '#e76f00', '#2a9d3f', '#1d7fd1', '#7b4fc9', '#d6358f'];
const TRACE_NEEDED = 0.75;      // fraction of the glyph that must be covered
let traceCleanup = null;

SCREENS.trace = {
  render(root, { set = 'letters', index = 0 } = {}) { renderTrace(root, set, index); },
  leave() { if (traceCleanup) traceCleanup(); traceCleanup = null; },
};

function renderTrace(root, set, index) {
  const list = TRACE_SETS[set];
  const item = list[index];

  // Two stacked canvases: the guide (dotted glyph) underneath, the child's drawing on top.
  const guide = h('canvas', { class: 'tc-guide' });
  const draw = h('canvas', { class: 'tc-draw' });
  const banner = h('div', { class: 'win-banner' });
  const area = h('div', { class: 'trace-area' }, guide, draw, banner);

  const go2 = d => { Sfx.tap(); go('trace', { set, index: (index + d + list.length) % list.length }); };
  const prev = h('button', { class: 'big-btn tappable', 'aria-label': 'Previous', onclick: () => go2(-1) }, '◀');
  const next = h('button', { class: 'big-btn tappable', 'aria-label': 'Next', onclick: () => go2(1) }, '▶');
  const clearBtn = h('button', { class: 'big-btn clear tappable', 'aria-label': 'Clear', onclick: () => { Sfx.pop(); clear(); } }, '🧽');
  const setBtn = (s, label) => h('button', {
    class: 'round-btn set-btn tappable' + (s === set ? ' active' : ''), 'aria-label': s,
    onclick: () => { Sfx.tap(); go('trace', { set: s, index: 0 }); },
  }, label);

  let pen = PEN_COLORS.includes(state.pen) ? state.pen : PEN_COLORS[3];   // the child's chosen colour
  const swatches = h('div', { class: 'swatches' }, PEN_COLORS.map(col =>
    h('button', {
      class: 'swatch tappable' + (col === pen ? ' active' : ''), style: `background:${col}`, 'aria-label': 'Pencil colour',
      onclick: ev => {
        pen = col; state.pen = col; saveState(); Sfx.pop();
        swatches.querySelectorAll('.swatch').forEach(b => b.classList.toggle('active', b === ev.currentTarget));
        bounce(ev.currentTarget);
      },
    })));

  root.append(
    topBar({ extra: [setBtn('letters', 'ABC'), setBtn('numbers', '123')] }),
    area,
    swatches,
    h('div', { class: 'trace-bar' }, prev, clearBtn, next),
  );

  let W = 0, H = 0, dpr = 1;
  let samples = [], covered = [], coveredCount = 0;
  let wide = null;                       // generous "inside the glyph" mask for the outside-the-lines check
  let strokePts = 0, outPts = 0, last = null, done = false, hitR = 24, brush = 14;

  /** Fit the glyph in the canvas and run `fn(ctx)` with the font + position set up. */
  function layout(ctx, fn) {
    ctx.textAlign = 'center';            // must be set BEFORE measuring: the ink extents are relative to it
    ctx.textBaseline = 'alphabetic';
    ctx.font = `900 100px ${TRACE_FONT}`;
    const m = ctx.measureText(item.ch);
    const asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
    const L = m.actualBoundingBoxLeft, R = m.actualBoundingBoxRight;   // real ink extents
    const k = Math.min(W * 0.94 / (L + R), H * 0.94 / (asc + desc));   // fill the whole play area
    ctx.font = `900 ${100 * k}px ${TRACE_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.lineJoin = 'round';
    fn(ctx, W / 2 - (R - L) * k / 2, H / 2 - (asc + desc) * k / 2 + asc * k, 100 * k);
  }

  function setup() {
    const r = area.getBoundingClientRect();
    W = Math.floor(r.width); H = Math.floor(r.height); dpr = window.devicePixelRatio || 1;
    if (W < 50 || H < 50) return;
    for (const cv of [guide, draw]) { cv.width = W * dpr; cv.height = H * dpr; }

    // Guide: pale filled glyph with a dotted outline.
    const g = guide.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    layout(g, (c, x, y, fs) => {
      c.fillStyle = '#f1ecdc'; c.fillText(item.ch, x, y);
      c.strokeStyle = '#8d8670'; c.lineWidth = Math.max(4, fs * 0.025);
      c.lineCap = 'round'; c.setLineDash([1, Math.max(12, fs * 0.07)]);
      c.strokeText(item.ch, x, y);
    });

    // Masks (offscreen): `core` = points we need the child to cover, `wide` = how far off the glyph is still "close".
    const m = document.createElement('canvas'); m.width = W; m.height = H;
    const mc = m.getContext('2d', { willReadFrequently: true });
    let fsize = 100;
    layout(mc, (c, x, y, fs) => { fsize = fs; c.fillStyle = '#000'; c.fillText(item.ch, x, y); });
    const core = mc.getImageData(0, 0, W, H).data;
    layout(mc, (c, x, y, fs) => { c.strokeStyle = '#000'; c.lineWidth = fs * 0.35; c.strokeText(item.ch, x, y); });
    wide = mc.getImageData(0, 0, W, H).data;

    // A thin, clearly visible pencil line so the child can still see the letter underneath.
    // Coverage is checked against the middle of each stroke of the glyph (not its edges), within a
    // modest distance of the line, so you have to follow the shape most of the way round.
    hitR = Math.max(18, fsize * 0.065);       // a little forgiving: small gaps are fine for little fingers
    brush = Math.max(11, hitR * 0.75);       // visible line radius
    const inside = (d, x, y) => x >= 0 && y >= 0 && x < W && y < H && d[((y | 0) * W + (x | 0)) * 4 + 3] > 128;
    const step = Math.max(5, Math.round(fsize / 30)), e = hitR * 0.7;
    samples = [];
    for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) {
      if (inside(core, x, y) && inside(core, x - e, y) && inside(core, x + e, y) && inside(core, x, y - e) && inside(core, x, y + e)) samples.push({ x, y });
    }
    if (samples.length < 30) {              // very thin glyph: fall back to every ink point
      samples = [];
      for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (inside(core, x, y)) samples.push({ x, y });
    }
    clear();
  }

  function clear() {
    draw.getContext('2d').clearRect(0, 0, draw.width, draw.height);
    covered = new Array(samples.length).fill(false);
    coveredCount = 0; strokePts = 0; outPts = 0; last = null; done = false;
    banner.textContent = ''; banner.className = 'win-banner';
    next.classList.remove('pulse');
  }

  const pos = e => { const r = draw.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

  /** Paint a segment and register it against the glyph. */
  function stroke(a, b) {
    const c = draw.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.strokeStyle = c.fillStyle = pen;
    c.lineWidth = brush * 2; c.lineCap = c.lineJoin = 'round';
    c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
    if (a === b) { c.beginPath(); c.arc(a.x, a.y, brush, 0, 7); c.fill(); }

    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const n = Math.max(1, Math.ceil(dist / (hitR * 0.5)));
    for (let i = 0; i <= n; i++) {
      const px = a.x + (b.x - a.x) * i / n, py = a.y + (b.y - a.y) * i / n;
      strokePts++;
      const ix = Math.round(px), iy = Math.round(py);
      if (!(ix >= 0 && iy >= 0 && ix < W && iy < H && wide[(iy * W + ix) * 4 + 3] > 128)) outPts++;
      const r2 = hitR * hitR;
      for (let s = 0; s < samples.length; s++) {
        if (covered[s]) continue;
        const dx = samples[s].x - px, dy = samples[s].y - py;
        if (dx * dx + dy * dy < r2) { covered[s] = true; coveredCount++; }
      }
    }
    check();
  }

  function check() {
    if (done || !samples.length) return;
    const cov = coveredCount / samples.length;
    const outRatio = strokePts ? outPts / strokePts : 0;   // scribbling all over the page doesn't count
    if (cov >= TRACE_NEEDED && outRatio < 0.5) success();
  }

  function success() {
    done = true; last = null;
    const firstTime = !state.done.trace[item.key];
    if (firstTime) {
      state.done.trace[item.key] = 1;
      addStars(1);                         // one star the first time each one is traced
    }
    markDone(set, item.ch);
    banner.textContent = firstTime ? '⭐' : '🌟';
    banner.className = 'win-banner show';
    next.classList.add('pulse');
    Sfx.win(); if (firstTime) setTimeout(() => Sfx.star(), 450);
    burstFrom(area, 110);
    say(pick([`Great job, {name}! That's ${item.name}!`, `Wow, {name}! You did it! That's ${item.name}!`, `Yay {name}! You traced ${item.name}!`]));
  }

  draw.addEventListener('pointerdown', e => {
    e.preventDefault();
    draw.setPointerCapture(e.pointerId);
    last = pos(e);
    stroke(last, last);
  });
  draw.addEventListener('pointermove', e => {
    if (!last) return;
    e.preventDefault();
    const p = pos(e); stroke(last, p); last = p;
  });
  ['pointerup', 'pointercancel'].forEach(t => draw.addEventListener(t, () => { last = null; }));
  // iOS Safari: stop the page from scrolling/zooming while a finger is on the canvas
  draw.addEventListener('touchmove', e => e.preventDefault(), { passive: false });

  const onResize = () => setup();
  addEventListener('resize', onResize);
  traceCleanup = () => removeEventListener('resize', onResize);

  requestAnimationFrame(() => { setup(); say(item.prompt); });
}

/* ---------- FIND IT (quiz) ---------- */
let findSet = 'letters';          // remembered while the app is open
let findTimers = [];
SCREENS.find = {
  render(root, { set } = {}) { if (set) findSet = set; renderFind(root, findSet); },
  leave() { findTimers.forEach(clearTimeout); findTimers = []; },
};

const shuffle = arr => arr.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);

/** A ⭐ that flies from an element up to the star counter. */
function flyStar(fromEl) {
  const to = document.querySelector('.star-pill');
  if (!to) return;
  const a = fromEl.getBoundingClientRect(), b = to.getBoundingClientRect();
  const star = h('span', { class: 'star-fly' }, '⭐');
  star.style.left = (a.left + a.width / 2 - 24) + 'px';
  star.style.top = (a.top + a.height / 2 - 24) + 'px';
  document.body.append(star);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    star.style.transform = `translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.6)`;
  }));
  setTimeout(() => { star.remove(); bounce(to); Sfx.star(); }, 850);
}

function renderFind(root, set) {
  const pool = TRACE_SETS[set];                 // same letter/number list the Trace screen uses
  const noun = set === 'letters' ? 'letter' : 'number';
  let target = null, last = null, locked = false, missedThisRound = false;

  const grid = h('div', { class: 'grid' });
  const speaker = h('button', {
    class: 'speaker tappable', 'aria-label': 'Say it again',
    onclick: () => { Sfx.tap(); askAgain(); },
  }, '🔊');
  const setBtn = (s2, label) => h('button', {
    class: 'round-btn set-btn tappable' + (s2 === set ? ' active' : ''), 'aria-label': s2,
    onclick: () => { Sfx.tap(); go('find', { set: s2 }); },
  }, label);

  root.append(
    topBar({ extra: [setBtn('letters', 'ABC'), setBtn('numbers', '123')] }),
    h('div', { class: 'find-bar' }, speaker),
    grid,
  );
  fitGrid(grid, 3);

  const askAgain = () => { say(`Find the ${noun} ${target.name}!`); bounce(speaker); };

  /** Pick the next item. Things the child got wrong before come up more often. */
  function chooseTarget() {
    const weights = pool.map(it => it === last ? 0 : 1 + Math.min(5, state.miss[it.key] || 0) * 2);
    let r = Math.random() * weights.reduce((a, b) => a + b, 0);
    for (let i = 0; i < pool.length; i++) { r -= weights[i]; if (r < 0) return pool[i]; }
    return pool[0];
  }

  function newRound() {
    if (rewardOpen) { findTimers.push(setTimeout(newRound, 400)); return; }   // wait for the sticker celebration
    locked = false; missedThisRound = false;
    target = chooseTarget(); last = target;
    const choices = state.stars >= 10 ? 4 : 3;          // a bit harder once they've earned some stars
    const options = shuffle([target, ...shuffle(pool.filter(x => x !== target)).slice(0, choices - 1)]);
    grid.replaceChildren(...options.map(item =>
      h('button', {
        class: 'cell tappable', style: `background:${item.color}`, 'aria-label': item.name,
        onclick: ev => choose(ev.currentTarget, item),
      }, item.ch)));
    if (grid._fit) grid._fit();
    askAgain();
  }

  function choose(btn, item) {
    if (locked) return;
    if (item === target) {
      locked = true;
      btn.classList.add('right');
      bounce(btn);
      grid.querySelectorAll('.cell').forEach(c => { if (c !== btn) c.classList.add('dim'); });
      Sfx.win(); burstFrom(btn, 80);
      addStars(1); flyStar(btn);
      markDone(set, target.ch);
      if (!missedThisRound) state.miss[target.key] = Math.max(0, (state.miss[target.key] || 0) - 1);
      saveState();
      say(pick([`Yes, {name}! That's the ${noun} ${target.name}!`, `You found it, {name}! Great job!`, `Hooray, {name}! ${target.name}!`]));
      findTimers.push(setTimeout(newRound, 2600));
    } else {
      // Gentle: a wiggle and a soft sound. Never harsh, and the name is not used here.
      btn.classList.add('tried');
      bounce(btn, 'wiggle');
      Sfx.oops();
      if (!missedThisRound) {                 // remember it so it comes up again sooner
        missedThisRound = true;
        state.miss[target.key] = (state.miss[target.key] || 0) + 1;
        saveState();
      }
      say(pick(['Try again!', 'Oops, try again!', 'Almost! Try again!']));
    }
  }

  newRound();
}

/* ---------- COUNT & TAP ---------- */
let countGameTimers = [];
SCREENS.count = {
  render(root) { renderCountGame(root); },
  leave() { countGameTimers.forEach(clearTimeout); countGameTimers = []; },
};

function renderCountGame(root) {
  let n = 0, obj = null, last = 0, locked = false, missedThisRound = false, tapped = 0;

  const field = h('div', { class: 'objects' });
  const card = h('div', { class: 'count-card' }, field);
  const choices = h('div', { class: 'choices' });
  const speaker = h('button', {
    class: 'round-btn speaker-sm tappable', 'aria-label': 'Say it again',
    onclick: () => { Sfx.tap(); ask(); },
  }, '🔊');

  root.append(topBar({ extra: speaker }), card, choices);

  const ask = () => { say(`How many ${obj[1]}?`); bounce(speaker); };

  /** The biggest number we ask for grows as the child earns stars. */
  const maxCount = () => state.stars < 5 ? 5 : state.stars < 15 ? 8 : 10;

  /** Pick a number to show. Ones the child got wrong before come up more often. */
  function chooseCount() {
    const max = maxCount();
    const weights = [];
    for (let i = 1; i <= max; i++) weights.push(i === last ? 0 : 1 + Math.min(5, state.miss['C_' + i] || 0) * 2);
    let r = Math.random() * weights.reduce((a, b) => a + b, 0);
    for (let i = 0; i < weights.length; i++) { r -= weights[i]; if (r < 0) return i + 1; }
    return 1;
  }

  function newRound() {
    if (rewardOpen) { countGameTimers.push(setTimeout(newRound, 400)); return; }   // wait for the sticker celebration
    locked = false; missedThisRound = false; tapped = 0;
    n = chooseCount(); last = n;
    obj = pick(COUNT_OBJECTS);
    const emoji = obj[2];

    // Objects: sized from the card so any amount fits on a phone.
    const size = n <= 2 ? 'min(36cqh, 42cqw)' : n <= 4 ? 'min(30cqh, 32cqw)' : n <= 6 ? 'min(24cqh, 27cqw)'
      : n <= 8 ? 'min(22cqh, 23cqw)' : 'min(20cqh, 20cqw)';
    const items = [];
    for (let i = 0; i < n; i++) {
      items.push(h('button', {
        class: 'obj pop-in', 'aria-label': obj[0], style: `font-size:${size};animation-delay:${i * 60}ms`,
        onclick: ev => tapObject(ev.currentTarget),
      }, emoji));
    }
    field.replaceChildren(...items);

    // 3 choices (4 once they have a few stars): the right answer plus nearby numbers.
    const total = state.stars >= 10 ? 4 : 3;
    const near = shuffle([n - 2, n - 1, n + 1, n + 2, n + 3].filter(v => v >= 1 && v !== n)).slice(0, total - 1);
    const opts = shuffle([n, ...near]);
    choices.style.setProperty('--n', opts.length);
    choices.replaceChildren(...opts.map(v =>
      h('button', {
        class: 'cell tappable', style: `background:${PALETTE[v % PALETTE.length]}`, 'aria-label': NUMBER_WORDS[v],
        onclick: ev => choose(ev.currentTarget, v),
      }, String(v))));
    ask();
  }

  /** Tapping an object counts it out loud, which helps little ones count one by one. */
  function tapObject(el) {
    if (locked) return;
    if (el.classList.contains('counted')) return;
    tapped++;
    el.classList.add('counted');
    el.append(h('span', { class: 'badge' }, tapped));
    bounce(el); Sfx.tap();
    say(NUMBER_WORDS[tapped]);
  }

  function choose(btn, v) {
    if (locked) return;
    if (v === n) {
      locked = true;
      btn.classList.add('right'); bounce(btn);
      choices.querySelectorAll('.cell').forEach(c => { if (c !== btn) c.classList.add('dim'); });
      Sfx.win(); burstFrom(btn, 80);
      addStars(1); flyStar(btn);
      markDone('numbers', String(n));
      if (!missedThisRound) state.miss['C_' + n] = Math.max(0, (state.miss['C_' + n] || 0) - 1);
      saveState();
      say(pick([`Yes, {name}! ${NUMBER_WORDS[n]} ${obj[1]}!`, `You counted them, {name}! ${NUMBER_WORDS[n]}!`, `Hooray, {name}! Great counting!`]));
      countGameTimers.push(setTimeout(newRound, 2800));
    } else {
      btn.classList.add('tried');
      bounce(btn, 'wiggle');
      Sfx.oops();
      if (!missedThisRound) {
        missedThisRound = true;
        state.miss['C_' + n] = (state.miss['C_' + n] || 0) + 1;
        saveState();
      }
      say(pick(['Try again!', 'Oops, try again! Tap the ' + obj[1] + ' to count.', 'Almost! Try again!']));
    }
  }

  newRound();
}

/* ---------- PUZZLES (hub + drag & match engine) ---------- */

// The puzzles shown on the Puzzles screen. `kind` picks the rules in MATCH_KINDS below.
const PUZZLES = [
  { kind: 'animals', icon: '🦊', label: 'Animal ABC',  say: 'Animal letters!', color: '#2a9d3f' },
  { kind: 'treats',  icon: '🍓', label: 'Count treats', say: 'Count the treats!', color: '#e5383b' },
  { kind: 'colors',  icon: '🎨', label: 'Colours',     say: 'Colours!',        color: '#7b4fc9' },
  { kind: 'shapes',  icon: '🔷', label: 'Shapes',      say: 'Shapes!',         color: '#1d7fd1' },
  { kind: 'case',    icon: '🔠', label: 'Big & small', say: 'Big and small letters!', color: '#e76f00' },
  { kind: 'pictures', icon: '🍎', label: 'Picture ABC', say: 'Picture letters!', color: '#d6358f' },
  { kind: 'friends', icon: '🐰', label: 'Who eats what?', say: 'Who eats what?', color: '#0a9396' },
  { kind: 'homes',   icon: '🏠', label: 'Where do they live?', say: 'Where do they live?', color: '#c77d00' },
  { kind: 'missing', icon: '1 _ 3', text: true, label: 'Missing number', say: 'Find the missing number!', color: '#1d7fd1' },
  { kind: 'missingLetter', icon: 'A _ C', text: true, label: 'Missing letter', say: 'Find the missing letter!', color: '#7b4fc9' },
  { kind: 'sea',      icon: '🐙', label: 'Sea ABC',    say: 'Sea animal letters!', color: '#1d7fd1' },
  { kind: 'fishCount', icon: '🐠', label: 'Fish count', say: 'Count the fish!',     color: '#0a9396' },
  { screen: 'memory', icon: '🃏', label: 'Memory', say: 'Memory game!', color: '#e5383b' },
];

SCREENS.puzzles = {
  render(root) {
    const tiles = PUZZLES.map((p, i) =>
      h('button', {
        class: 'tile tappable', style: `background:${p.color};animation-delay:${i * 70}ms`, 'aria-label': p.label,
        onclick: ev => { Sfx.pop(); say(p.say); bounce(ev.currentTarget); setTimeout(() => go(p.screen || 'match', p.screen ? {} : { kind: p.kind }), 650); },
      }, h('div', { class: 'icon' + (p.text ? ' text' : '') }, p.icon), h('div', { class: 'label' }, p.label)));
    const grid = h('div', { class: 'grid tiles' }, tiles);
    root.append(topBar({ title: '🧩' }), grid);
    fitGrid(grid, tiles.length);
    say('Pick a puzzle!');
  },
};

/** Pick k different items, favouring heavier weights. */
function weightedSample(arr, weight, k) {
  const pool = arr.slice(), out = [];
  while (out.length < k && pool.length) {
    const ws = pool.map(weight);
    let r = Math.random() * ws.reduce((a, b) => a + b, 0), i = 0;
    for (; i < pool.length; i++) { r -= ws[i]; if (r < 0) break; }
    out.push(pool.splice(Math.min(i, pool.length - 1), 1)[0]);
  }
  return out;
}
const missWeight = key => 1 + Math.min(5, state.miss[key] || 0) * 2;   // wrong before → shows up more

/** An animal the child can tap to hear its name. */
const animalEl = a => h('button', {
  class: 'animal', 'aria-label': a.word,
  onclick: ev => { Sfx.pop(); say(a.word); bounce(ev.currentTarget); },
}, a.emoji);

/**
 * Each puzzle kind says what the scene looks like and how to build a round.
 * build(count) returns items:  { value, key, spoken, line, top(): elements shown above the slot,
 *                                tile: { text, bg }, shadow?: emoji shown in the slot instead of "?",
 *                                markLetter?: letter to tick off in Learn Letters }
 * To add a new puzzle: add an entry here and one to PUZZLES above.
 */
const MATCH_KINDS = {
  animals: {
    scene: 'forest', decos: [['sun', '☀️'], ['cloud', '☁️'], ['t1', '🌲'], ['t2', '🌳'], ['t3', '🌲']],
    ask: 'Which letter does each animal start with? Drag it over!',
    build: count => weightedSample(FOREST_ANIMALS, a => missWeight('F_' + a.ch), count).map(a => ({
      value: a.ch, key: 'F_' + a.ch, spoken: a.ch, line: `${a.ch} is for ${a.word}!`, markLetter: a.ch,
      top: () => [animalEl(a)], tile: { text: a.ch, bg: PALETTE[a.ch.charCodeAt(0) % PALETTE.length] },
    })),
  },
  treats: {
    scene: 'forest', decos: [['sun', '☀️'], ['cloud', '☁️'], ['t1', '🌲'], ['t2', '🌳'], ['t3', '🌲']],
    ask: 'How many treats does each animal have? Drag the number over!',
    build: count => {
      const max = state.stars < 5 ? 5 : state.stars < 15 ? 8 : 10;
      const nums = []; for (let i = 1; i <= max; i++) nums.push(i);
      const animals = shuffle(FOREST_ANIMALS);
      return weightedSample(nums, n => missWeight('FN_' + n), count).map((n, i) => {
        const a = animals[i], treat = pick(FOREST_TREATS);
        return {
          value: String(n), key: 'FN_' + n, spoken: NUMBER_WORDS[n], line: `${NUMBER_WORDS[n]}! ${a.word} has ${NUMBER_WORDS[n]}!`,
          top: () => [h('div', { class: 'treats' }, treat.repeat(n)), animalEl(a)],
          tile: { text: String(n), bg: PALETTE[n % PALETTE.length] },
        };
      });
    },
  },
  colors: {
    scene: 'garden', decos: [['sun', '☀️'], ['cloud', '☁️'], ['t1', '🌻'], ['t2', '🌈'], ['t3', '🌷']],
    ask: 'Which colour is each one? Drag the colour over!',
    build: count => weightedSample(COLOR_DATA, c => missWeight('CO_' + c.name), count).map(c => ({
      value: c.name, key: 'CO_' + c.name, spoken: c.name, line: c.line,
      top: () => [h('button', { class: 'animal', 'aria-label': c.name, onclick: ev => { Sfx.pop(); say(c.name); bounce(ev.currentTarget); } }, c.emoji)],
      tile: { text: '', bg: c.hex },
    })),
  },
  shapes: {
    scene: 'toys', decos: [['sun', '🎈'], ['cloud', '🧸'], ['t1', '🪁'], ['t2', '🚂'], ['t3', '🎨']],
    ask: 'Match each shape to its shadow! Drag it over!',
    build: count => weightedSample(SHAPE_DATA, sh => missWeight('SH_' + sh.name), count).map(sh => ({
      value: sh.name, key: 'SH_' + sh.name, spoken: sh.name, line: `That's a ${sh.name}!`,
      top: () => [], shadow: sh.emoji, tile: { text: sh.emoji, bg: '#ffffff' },
    })),
  },
  case: {
    scene: 'farm', decos: [['sun', '☀️'], ['cloud', '☁️'], ['t1', '🏡'], ['t2', '🌳'], ['t3', '🌾']],
    ask: 'Match each big letter to its small letter! Drag it over!',
    build: count => weightedSample(LETTERS, L => missWeight('U_' + L.ch), count).map(L => ({
      value: L.ch, key: 'U_' + L.ch, spoken: L.spoken, line: `${L.spoken}! Big and small!`, markLetter: L.ch,
      top: () => [h('div', { class: 'bigcard', style: `color:${L.color}` }, L.ch)], tile: { text: L.lower, bg: L.color },
    })),
  },
};

/** Small number/letter card used by the "missing" puzzles. */
const seqCard = (text, color) => h('div', { class: 'bigcard sm', style: `color:${color}` }, text);

Object.assign(MATCH_KINDS, {
  pictures: {
    scene: 'toys', decos: [['sun', '🎈'], ['cloud', '🧸'], ['t1', '🪁'], ['t2', '🚂'], ['t3', '🎨']],
    ask: 'Which letter does each picture start with? Drag it over!',
    build: count => weightedSample(LETTERS, L => missWeight('P_' + L.ch), count).map(L => ({
      value: L.ch, key: 'P_' + L.ch, spoken: L.spoken, line: `${L.spoken} is for ${L.word}!`, markLetter: L.ch,
      top: () => [h('button', { class: 'animal', 'aria-label': L.word, onclick: ev => { Sfx.pop(); say(L.word); bounce(ev.currentTarget); } }, L.emoji)],
      tile: { text: L.ch, bg: L.color },
    })),
  },
  friends: {
    scene: 'farm', decos: [['sun', '☀️'], ['cloud', '☁️'], ['t1', '🏡'], ['t2', '🌳'], ['t3', '🌾']],
    ask: 'What does each animal like to eat? Drag the food over!',
    build: count => weightedSample(FRIEND_DATA, f => missWeight('FR_' + f.food), count).map(f => ({
      value: f.food, key: 'FR_' + f.food, spoken: f.food, line: f.line,
      top: () => [animalEl({ word: f.animal, emoji: f.emoji })], tile: { text: f.foodEmoji, bg: '#ffffff' },
    })),
  },
  homes: {
    scene: 'garden', decos: [['sun', '☀️'], ['cloud', '☁️'], ['t1', '🌳'], ['t2', '🌲'], ['t3', '🌷']],
    ask: 'Where does each animal live? Drag its home over!',
    build: count => weightedSample(HOME_DATA, f => missWeight('HM_' + f.home), count).map(f => ({
      value: f.home, key: 'HM_' + f.home, spoken: f.home, line: f.line,
      top: () => [animalEl({ word: f.animal, emoji: f.emoji })], tile: { text: f.homeEmoji, bg: '#ffffff' },
    })),
  },
  missing: {            // number before, slot, number after
    scene: 'farm', decos: [['sun', '☀️'], ['cloud', '☁️'], ['t1', '🏡'], ['t2', '🌳'], ['t3', '🌾']],
    ask: 'Which number is missing? Drag it into the gap!',
    build: count => {
      const max = state.stars < 5 ? 6 : state.stars < 15 ? 10 : 20;
      const mids = []; for (let n = 2; n <= max - 1; n++) mids.push(n);
      return weightedSample(mids, n => missWeight('MS_' + n), count).map(n => ({
        value: String(n), key: 'MS_' + n, spoken: NUMBER_WORDS[n],
        line: `${NUMBER_WORDS[n - 1]}, ${NUMBER_WORDS[n]}, ${NUMBER_WORDS[n + 1]}!`,
        top: () => [seqCard(String(n - 1), PALETTE[(n - 1) % PALETTE.length])],
        bottom: () => [seqCard(String(n + 1), PALETTE[(n + 1) % PALETTE.length])],
        tile: { text: String(n), bg: PALETTE[n % PALETTE.length] },
      }));
    },
  },
  missingLetter: {      // letter before, slot, letter after
    scene: 'toys', decos: [['sun', '🎈'], ['cloud', '🧸'], ['t1', '🪁'], ['t2', '🚂'], ['t3', '🎨']],
    ask: 'Which letter is missing? Drag it into the gap!',
    build: count => {
      const mids = LETTERS.slice(1, -1);
      return weightedSample(mids, L => missWeight('ML_' + L.ch), count).map(L => {
        const i = LETTERS.indexOf(L), a = LETTERS[i - 1], b = LETTERS[i + 1];
        return {
          value: L.ch, key: 'ML_' + L.ch, spoken: L.spoken, line: `${a.spoken}, ${L.spoken}, ${b.spoken}!`, markLetter: L.ch,
          top: () => [seqCard(a.ch, a.color)], bottom: () => [seqCard(b.ch, b.color)], tile: { text: L.ch, bg: L.color },
        };
      });
    },
  },
});

const SEA_DECOS = [['sun', '☀️'], ['cloud', '☁️'], ['t1', '🐠'], ['t2', '🫧'], ['t3', '🐟']];
Object.assign(MATCH_KINDS, {
  sea: {
    scene: 'ocean', decos: SEA_DECOS,
    ask: 'Which letter does each sea animal start with? Drag it over!',
    build: count => weightedSample(SEA_ANIMALS, a => missWeight('SE_' + a.ch), count).map(a => ({
      value: a.ch, key: 'SE_' + a.ch, spoken: a.ch, line: `${a.ch} is for ${a.word}!`,
      top: () => [animalEl(a)], tile: { text: a.ch, bg: PALETTE[a.ch.charCodeAt(0) % PALETTE.length] },
    })),
  },
  fishCount: {
    scene: 'ocean', decos: SEA_DECOS,
    ask: 'How many fish are swimming? Drag the number over!',
    build: count => {
      const max = state.stars < 5 ? 5 : state.stars < 15 ? 8 : 10;
      const nums = []; for (let i = 1; i <= max; i++) nums.push(i);
      return weightedSample(nums, n => missWeight('FC_' + n), count).map(n => {
        const fish = pick(SEA_FISH);
        return {
          value: String(n), key: 'FC_' + n, spoken: NUMBER_WORDS[n], line: `${NUMBER_WORDS[n]} fish!`,
          top: () => [h('button', {
            class: 'treats school', 'aria-label': n + ' fish',
            onclick: ev => { Sfx.pop(); say(NUMBER_WORDS[n] + ' fish'); bounce(ev.currentTarget); },
          }, fish.repeat(n))],
          tile: { text: String(n), bg: PALETTE[n % PALETTE.length] },
        };
      });
    },
  },
});

SCREENS.match = {
  render(root, { kind = 'animals' } = {}) { renderMatch(root, kind); },
  leave() { matchTimers.forEach(clearTimeout); matchTimers = []; },
};
let matchTimers = [];

function renderMatch(root, kind) {
  const cfg = MATCH_KINDS[kind];
  let locked = false, matched = 0, items = [], missed = new Set();

  const stalls = h('div', { class: 'stalls' });
  const scene = h('div', { class: 'forest scene-' + cfg.scene },
    cfg.decos.map(([cls, emoji]) => h('span', { class: 'deco ' + cls + (cls === 'sun' ? ' float' : '') }, emoji)),
    stalls);
  const tray = h('div', { class: 'tray' });
  const ask = () => say(cfg.ask);

  root.append(topBar({
    extra: [
      h('button', { class: 'round-btn tappable', 'aria-label': 'All puzzles', onclick: () => { Sfx.tap(); go('puzzles'); } }, '🧩'),
      h('button', { class: 'round-btn speaker-sm tappable', 'aria-label': 'Say it again', onclick: () => { Sfx.tap(); ask(); } }, '🔊'),
    ],
  }), scene, tray);

  function newRound() {
    if (rewardOpen) { matchTimers.push(setTimeout(newRound, 400)); return; }   // wait for the sticker celebration
    locked = false; matched = 0; missed = new Set();
    items = cfg.build(state.stars >= 10 ? 4 : 3);     // a bit harder once they've earned some stars

    stalls.replaceChildren(...items.map(it =>
      h('div', { class: 'stall pop-in', 'data-v': it.value },
        ...it.top(),
        h('div', { class: 'slot' + (it.shadow ? ' has-shadow' : '') }, it.shadow ? h('span', { class: 'shadow-shape' }, it.shadow) : '?'),
        ...(it.bottom ? it.bottom() : []))));

    tray.replaceChildren(...shuffle(items).map(it => {
      const tile = h('div', { class: 'ftile', style: `background:${it.tile.bg}`, 'aria-label': it.spoken }, it.tile.text);
      enableDrag(tile, it);
      return tile;
    }));
    ask();
  }

  /** Drag a tile with finger or mouse; drop it on a stall. A plain tap just says the tile out loud. */
  function enableDrag(tile, it) {
    let sx = 0, sy = 0, dragging = false, moved = false;
    tile.addEventListener('pointerdown', e => {
      if (locked || tile.classList.contains('placed')) return;
      e.preventDefault();
      tile.setPointerCapture(e.pointerId);
      sx = e.clientX; sy = e.clientY; dragging = true; moved = false;
      tile.classList.remove('springback'); tile.classList.add('dragging');
      Sfx.tap();
    });
    tile.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 8) moved = true;
      tile.style.transform = `translate(${dx}px, ${dy}px) scale(1.15)`;
    });
    tile.addEventListener('pointerup', e => {
      if (!dragging) return;
      dragging = false; tile.classList.remove('dragging');
      if (!moved) { tile.style.transform = ''; say(it.spoken); return; }
      drop(tile, it, e.clientX, e.clientY);
    });
    tile.addEventListener('pointercancel', () => { dragging = false; tile.classList.remove('dragging'); tile.style.transform = ''; });
    tile.addEventListener('touchmove', e => e.preventDefault(), { passive: false });   // no page scroll while dragging
  }

  function drop(tile, it, x, y) {
    const stall = document.elementsFromPoint(x, y).map(el => el.closest && el.closest('.stall')).find(Boolean);
    const slot = stall && stall.querySelector('.slot');
    const springBack = () => { tile.classList.add('springback'); tile.style.transform = ''; };

    if (!stall || slot.classList.contains('filled')) { springBack(); return; }   // dropped on nothing: just go home
    const shaker = stall.querySelector('.animal, .bigcard') || slot;

    if (stall.dataset.v === it.value) {
      slot.replaceChildren(tile);                    // snaps into place
      slot.classList.add('filled');
      tile.style.transform = ''; tile.classList.add('placed');
      bounce(shaker); bounce(slot);
      Sfx.pop(); burstFrom(slot, 26);
      say(it.line);
      if (++matched === items.length) finishRound();
    } else {
      // Not this one: the tile hops back and the picture shakes its head. Gentle, no name.
      springBack();
      bounce(shaker, 'wiggle');
      Sfx.oops();
      if (!missed.has(it.key)) {
        missed.add(it.key);
        state.miss[it.key] = (state.miss[it.key] || 0) + 1;
        saveState();
      }
      say(pick(['Try again!', 'Hmm, try another one!', 'Almost! Try again!']));
    }
  }

  function finishRound() {
    locked = true;
    matchTimers.push(setTimeout(() => {          // let the last "that's a star!" line finish first
      Sfx.win(); burstFrom(scene, 110);
      addStars(1); flyStar(scene);
      stalls.querySelectorAll('.stall').forEach(st => st.classList.add('cheer'));
      say(pick(['Hooray, {name}! You matched them all!', 'Great job, {name}! They are all happy!', 'Wow, {name}! You did it!']));
      items.forEach(it => {                       // right first time → comes up less often
        if (!missed.has(it.key) && state.miss[it.key]) state.miss[it.key] = Math.max(0, state.miss[it.key] - 1);
        if (it.markLetter) markDone('letters', it.markLetter);
      });
      saveState();
      matchTimers.push(setTimeout(newRound, 3400));
    }, 1700));
  }

  newRound();
}

/* ---------- MEMORY (flip cards, find the pairs) ---------- */
let memTimers = [];
SCREENS.memory = {
  render(root) { renderMemory(root); },
  leave() { memTimers.forEach(clearTimeout); memTimers = []; },
};

function renderMemory(root) {
  const grid = h('div', { class: 'grid' });
  root.append(topBar({
    extra: h('button', { class: 'round-btn tappable', 'aria-label': 'All puzzles', onclick: () => { Sfx.tap(); go('puzzles'); } }, '🧩'),
  }), grid);
  fitGrid(grid, 6);

  let open = [], locked = false, found = 0, pairs = 0;

  function newRound() {
    if (rewardOpen) { memTimers.push(setTimeout(newRound, 400)); return; }   // wait for the sticker celebration
    pairs = state.stars >= 15 ? 6 : state.stars >= 8 ? 4 : 3;                   // 6, 8 or 12 cards
    const animals = shuffle(FOREST_ANIMALS).slice(0, pairs);
    grid.replaceChildren(...shuffle([...animals, ...animals]).map(a => {
      const el = h('button', { class: 'cell memcard tappable', 'aria-label': 'Card', onclick: () => flip(el) }, '❓');
      el._animal = a;
      return el;
    }));
    if (grid._fit) grid._fit();
    open = []; found = 0; locked = false;
    say('Find the matching pairs!');
  }

  function flip(el) {
    if (locked || el.classList.contains('up') || el.classList.contains('found')) return;
    el.classList.add('up'); el.textContent = el._animal.emoji;
    Sfx.tap(); bounce(el);
    open.push(el);
    if (open.length < 2) return;

    locked = true;
    const [x, y] = open;
    if (x._animal === y._animal) {
      found++;
      [x, y].forEach(c => c.classList.add('found'));
      open = [];
      Sfx.pop(); burstFrom(x, 20); say(x._animal.word + '!');
      locked = false;
      if (found === pairs) finish();
    } else {
      memTimers.push(setTimeout(() => Sfx.oops(), 500));       // soft sound, no words
      memTimers.push(setTimeout(() => {
        [x, y].forEach(c => { c.classList.remove('up'); c.textContent = '❓'; });
        open = []; locked = false;
      }, 1200));
    }
  }

  function finish() {
    locked = true;
    memTimers.push(setTimeout(() => {
      Sfx.win(); burstFrom(grid, 100);
      addStars(1); flyStar(grid);
      say(pick(['Hooray, {name}! You found all the pairs!', 'Great memory, {name}!', 'Wow, {name}! You did it!']));
      memTimers.push(setTimeout(newRound, 3400));
    }, 1500));
  }

  newRound();
}

/* ---------- STORIES ---------- */
let storyTimers = [];

SCREENS.stories = {
  render(root) {
    const tiles = STORY_DATA.map((st, i) =>
      h('button', {
        class: 'tile tappable', style: `background:${st.color};animation-delay:${i * 50}ms`, 'aria-label': st.title,
        onclick: ev => { Sfx.pop(); say(st.title); bounce(ev.currentTarget); setTimeout(() => go('story', { index: i }), 700); },
      },
        h('div', { class: 'icon' }, st.emoji),
        h('div', { class: 'label' }, st.title),
        state.done.stories[i] ? h('span', { class: 'check' }, '✅') : null));
    const grid = h('div', { class: 'grid tiles' }, tiles);
    root.append(topBar({ title: '📖' }), grid);
    fitGrid(grid, tiles.length);
    say('Pick a story!');
  },
};

SCREENS.story = {
  render(root, { index = 0, page = 0 } = {}) {
    const st = STORY_DATA[index];
    const [scene, text] = st.pages[page];
    const isLast = page === st.pages.length - 1;

    // Shrink the scene a little when it holds more pictures, so it always fits on one line.
    const n = Math.max(1, Array.from(scene).filter(c => c.codePointAt(0) > 0x2000 && c !== '️' && c !== '‍').length);
    const sceneEl = h('button', { class: 'scene-emoji pop-in', style: `font-size:min(34cqh, ${Math.floor(84 / n)}cqw)`, 'aria-label': 'Story picture' }, scene);
    const textEl = h('button', { class: 'story-text', 'aria-label': 'Story text' }, personalize(text));
    const dots = h('div', { class: 'dots' }, st.pages.map((_, i) => h('span', { class: 'dot' + (i === page ? ' on' : i < page ? ' past' : '') })));
    const card = h('div', { class: 'card story' }, sceneEl, textEl, dots);

    const read = () => { say(text); bounce(sceneEl); };
    sceneEl.addEventListener('click', () => { Sfx.pop(); read(); });
    textEl.addEventListener('click', () => { Sfx.pop(); read(); });

    const turn = d => { Sfx.tap(); go('story', { index, page: page + d }); };
    let finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      Sfx.win(); burstFrom(card, 120);
      if (!state.done.stories[index]) {            // one star the first time each story is finished
        state.done.stories[index] = 1; saveState();
        addStars(1); flyStar(card);
      }
      say(pick(['The end! Great listening, {name}!', 'The end! Wow, {name}, you finished the story!', 'The end! Hooray, {name}!']));
      storyTimers.push(setTimeout(() => go('stories'), 3600));
    }

    const prev = h('button', { class: 'arrow tappable', 'aria-label': 'Back', disabled: page === 0, onclick: () => turn(-1) }, '◀');
    const next = h('button', { class: 'arrow tappable' + (isLast ? ' pulse-btn' : ''), 'aria-label': isLast ? 'The end' : 'Next page',
      onclick: () => (isLast ? finish() : turn(1)) }, isLast ? '🎉' : '▶');

    root.append(
      topBar({ extra: [
        h('button', { class: 'round-btn tappable', 'aria-label': 'All stories', onclick: () => { Sfx.tap(); go('stories'); } }, '📖'),
        h('button', { class: 'round-btn speaker-sm tappable', 'aria-label': 'Read again', onclick: () => { Sfx.tap(); read(); } }, '🔊'),
      ] }),
      h('div', { class: 'detail' }, prev, card, next),
    );
    read();
  },
  leave() { storyTimers.forEach(clearTimeout); storyTimers = []; },
};

/* ---------- STICKER BOARD ---------- */
SCREENS.stickers = {
  render(root) {
    const unlocked = Math.min(STICKERS.length, Math.floor(state.stars / STARS_PER_STICKER));
    const seen = Math.min(state.stickersSeen || 0, unlocked);
    const items = STICKERS.map((s, i) => {
      const open = i < unlocked, isNew = open && i >= seen;
      const el = h('button', {
        class: 'sticker tappable ' + (open ? (isNew ? 'new' : 'pop-in') : 'locked'),
        style: `animation-delay:${i * 30}ms`, 'aria-label': open ? 'Sticker' : 'Locked sticker',
        onclick: () => {
          if (open) { Sfx.pop(); bounce(el); burstFrom(el, 18); }
          else { Sfx.oops(); bounce(el, 'wiggle'); say('Win more stars to unlock this one!'); }
        },
      }, h('span', {}, s), isNew ? h('i', { class: 'sparkle' }, '✨') : null);
      return el;
    });

    const toNext = STARS_PER_STICKER - (state.stars % STARS_PER_STICKER);
    root.append(
      topBar({ title: '🏆' }),
      h('div', { class: 'sticker-grid' }, items),
      h('p', { class: 'hint' }, unlocked >= STICKERS.length ? 'You got them all! 🎉' : `⭐ ${toNext} more for a new sticker!`),
    );

    if (unlocked > seen) {            // there are brand new stickers: a little fanfare
      state.stickersSeen = unlocked; saveState();
      setTimeout(() => { Sfx.sticker(); Confetti.burst(innerWidth / 2, innerHeight / 3, 70); }, 300);
      say('Look at your new stickers!');
    } else {
      say(unlocked ? 'Look at your stickers!' : 'Win stars to get stickers!');
    }
  },
};


/* ==========================================================
   9. PARENT AREA  –  long-press the title for 3 seconds
   ========================================================== */
const parentEl = document.getElementById('parent');
const pSound = document.getElementById('p-sound');
const pReset = document.getElementById('p-reset');
const pClose = document.getElementById('p-close');
let resetArmed = false;

function attachParentLongPress(el) {
  let timer = 0;
  const cancel = () => clearTimeout(timer);
  el.addEventListener('pointerdown', () => { cancel(); timer = setTimeout(openParent, 3000); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => el.addEventListener(t, cancel));
  el.addEventListener('contextmenu', e => e.preventDefault());
}

function refreshParent() {
  pSound.textContent = state.sound ? '🔊 Sound: ON' : '🔇 Sound: OFF';
  pReset.textContent = resetArmed ? 'Tap again to erase everything' : 'Reset progress';
}

function openParent() {
  resetArmed = false;
  refreshParent();
  parentEl.hidden = false;
}

pSound.addEventListener('click', () => {
  state.sound = !state.sound;
  saveState();
  if (!state.sound) Speech.stop();
  refreshParent();
  Sfx.pop();
});

document.getElementById('p-name').addEventListener('click', () => { parentEl.hidden = true; go('name'); });

pReset.addEventListener('click', () => {
  if (!resetArmed) { resetArmed = true; refreshParent(); return; }   // two taps so it can't happen by accident
  const keepSound = state.sound;
  state = defaultState();
  state.sound = keepSound;
  saveState();
  parentEl.hidden = true;
  greeted = false;
  go('name');           // fresh start: ask for the name again
});

pClose.addEventListener('click', () => { parentEl.hidden = true; });


/* ==========================================================
   10. START
   ========================================================== */

// Belt and braces against accidental zoom on tablets (iOS ignores user-scalable=no).
['gesturestart', 'gesturechange', 'gestureend'].forEach(t =>
  document.addEventListener(t, e => e.preventDefault()));
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
document.addEventListener('dblclick', e => e.preventDefault());

// Browsers only allow speech after a tap, so remember when the first tap happens.
let gestured = false;
document.addEventListener('pointerdown', () => { gestured = true; }, true);

Speech.init();
go(state.askedName ? 'home' : 'name');
