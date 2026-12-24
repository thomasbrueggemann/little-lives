'use strict';
/* ============================================================
   TITLE SCREEN: change these lines to personalise it
   ============================================================ */
const GIFT = {
  title: 'Little Lives',
  to: '', // optional small line above the title
  message: 'A little neighbourhood of your own, because some games are too good to lose. Build a house, start a family, burn the dinner.',
};

/* ---------- helpers ---------- */
const clamp = (v, a = -100, b = 100) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const irnd = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const chance = p => Math.random() < p;
const cap = s => s[0].toUpperCase() + s.slice(1);
const money = n => '$' + Math.round(n).toLocaleString('en-US');

/* ---------- lot ---------- */
const LW = 26, LD = 22;           // lot width / depth in tiles
const WALLH = 2.6;

/* ---------- needs ---------- */
const NEEDS = {
  hunger: { n: 'Hunger', dec: .17 }, comfort: { n: 'Comfort', dec: .2 },
  bladder: { n: 'Bladder', dec: .24 }, hygiene: { n: 'Hygiene', dec: .13 },
  energy: { n: 'Energy', dec: .18 }, fun: { n: 'Fun', dec: .17 },
  social: { n: 'Social', dec: .11 }, room: { n: 'Room', dec: 0 },
};

/* ---------- ages ---------- */
const STAGES = ['baby', 'toddler', 'child', 'teen', 'adult', 'elder'];
const STAGE = {
  baby: { n: 'Baby', days: 2, s: .42 }, toddler: { n: 'Toddler', days: 3, s: .5 },
  child: { n: 'Child', days: 6, s: .7 }, teen: { n: 'Teen', days: 8, s: .92 },
  adult: { n: 'Adult', days: 26, s: 1 }, elder: { n: 'Elder', days: 12, s: .97 },
};
const grown = p => p.age === 'adult' || p.age === 'elder';
const little = p => p.age === 'baby' || p.age === 'toddler';

/* ---------- personality ---------- */
const TRAITS = {
  neat: ['Sloppy', 'Neat'], outgoing: ['Shy', 'Outgoing'], active: ['Lazy', 'Active'],
  playful: ['Serious', 'Playful'], nice: ['Grouchy', 'Nice'],
};
const SKILLS = {
  cooking: 'Cooking', mechanical: 'Mechanical', charisma: 'Charisma', body: 'Body',
  logic: 'Logic', creativity: 'Creativity', cleaning: 'Cleaning',
};

/* ---------- looks ---------- */
const LIKES = {
  neat: ['tidy people', p => p.pers.neat >= 7], active: ['fit people', p => p.skills.body >= 3 || p.pers.active >= 8],
  funny: ['playful people', p => p.pers.playful >= 7], shy: ['quiet types', p => p.pers.outgoing <= 3],
  blonde: ['light hair', p => p.look.hairc === 4 || p.look.hairc === 5], dark: ['dark hair', p => p.look.hairc <= 1],
  red: ['red hair', p => p.look.hairc === 3 || p.look.hairc === 6], bright: ['dyed hair', p => p.look.hairc >= 8],
  cook: ['good cooks', p => p.skills.cooking >= 4], brainy: ['clever minds', p => p.skills.logic >= 3],
  artsy: ['artists', p => p.skills.creativity >= 3], rich: ['high earners', p => p.job && p.job.level >= 4],
};

/* ---------- aspirations ---------- */
const ASPS = {
  family: { n: 'Family', ic: '🏡', c: '#5fae6a', d: 'A full table and a loud house.' },
  romance: { n: 'Romance', ic: '🌹', c: '#d9486b', d: 'Butterflies, always butterflies.' },
  fortune: { n: 'Fortune', ic: '💰', c: '#d9a52e', d: 'Career ladders and nice sofas.' },
  knowledge: { n: 'Knowledge', ic: '🔭', c: '#4a86c5', d: 'Learn everything. Then more.' },
  popularity: { n: 'Popularity', ic: '🎉', c: '#e07b39', d: 'Know everyone. Be known.' },
  pleasure: { n: 'Pleasure', ic: '🛁', c: '#9a62b8', d: 'Hot tubs, naps and good food.' },
  growup: { n: 'Growing up', ic: '🎈', c: '#48a9a6', d: 'Play, learn, be loved.' },
};
const LIFEWANTS = {
  family: { t: 'Raise three children', f: p => kidsOf(p).length >= 3 },
  romance: { t: 'Share a first kiss with four people', f: p => (p.kissed || []).length >= 4 },
  fortune: { t: 'Reach the top of a career', f: p => p.job && p.job.level >= 6 },
  knowledge: { t: 'Master three skills', f: p => Object.values(p.skills).filter(s => s >= 10).length >= 3 },
  popularity: { t: 'Have eight friends at once', f: p => friendsOf(p).length >= 8 },
  pleasure: { t: 'Make thirty wants come true', f: p => (p.wantsDone || 0) >= 30 },
};

/* ---------- careers: levels 0..6 ---------- */
const JOBS = {
  culinary: { n: 'Culinary', ic: '🍳', sk: ['cooking', 'charisma'], h: [12, 19], off: [0, 1], pay: [130, 200, 290, 400, 560, 800, 1250],
    t: ['Dishwasher', 'Prep Cook', 'Line Cook', 'Sous Chef', 'Head Chef', 'Restaurateur', 'Celebrity Chef'] },
  medicine: { n: 'Medicine', ic: '🩺', sk: ['logic', 'mechanical'], h: [8, 15], off: [5, 6], pay: [170, 250, 350, 480, 660, 900, 1400],
    t: ['Porter', 'Paramedic', 'Nurse', 'Junior Doctor', 'Specialist', 'Surgeon', 'Chief of Staff'] },
  business: { n: 'Business', ic: '💼', sk: ['charisma', 'logic'], h: [9, 16], off: [5, 6], pay: [150, 230, 330, 470, 640, 920, 1500],
    t: ['Post Room', 'Assistant', 'Analyst', 'Manager', 'Director', 'Vice President', 'Tycoon'] },
  art: { n: 'Art', ic: '🎨', sk: ['creativity', 'charisma'], h: [11, 17], off: [2, 6], pay: [120, 190, 290, 420, 600, 870, 1450],
    t: ['Paint Mixer', 'Street Artist', 'Illustrator', 'Gallery Regular', 'Art Director', 'Curator', 'Visionary'] },
  athletics: { n: 'Athletics', ic: '⚽', sk: ['body', 'charisma'], h: [10, 16], off: [3, 4], pay: [140, 210, 310, 440, 620, 890, 1400],
    t: ['Team Mascot', 'Ball Fetcher', 'Substitute', 'Starter', 'Star Player', 'Coach', 'Hall of Famer'] },
  science: { n: 'Science', ic: '🔬', sk: ['logic', 'cleaning'], h: [9, 15], off: [5, 6], pay: [160, 240, 340, 470, 650, 910, 1450],
    t: ['Test Subject', 'Lab Assistant', 'Field Researcher', 'Scientist', 'Inventor', 'Project Lead', 'Mad Scientist'] },
};
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const CARDS = [
  ['A colleague left an unlabelled lunch in the fridge. You are starving.', 'Eat it', 'Leave it', .5, 'It was the boss’s lunch, and it was meant for you as a thank-you. Bonus!', 'It belonged to the boss. There was shouting.'],
  ['The big presentation starts in five minutes and the slides are gone.', 'Improvise', 'Ask for more time', .6, 'You spoke from the heart, with one joke about penguins. Standing ovation.', 'You described the wrong company for twenty minutes.'],
  ['You find a wallet with a lot of cash outside the office.', 'Hand it in', 'Walk past', .8, 'The owner is your boss’s mother. She adores you now.', 'It took three hours of paperwork and nobody said thanks.'],
  ['The new coffee machine is making a sound like a trombone.', 'Fix it yourself', 'Unplug it', .5, 'You fixed it, and it now makes hot chocolate. You are a legend.', 'Coffee on the ceiling. Coffee on the carpet. Coffee on the client.'],
  ['A rival asks you to swap shifts, with a suspicious smile.', 'Swap', 'Politely refuse', .45, 'It happened to be the day the CEO visited. Perfect timing.', 'It was stocktaking day. Every spoon was counted twice.'],
  ['Your team wants to enter the local bake-off under your name.', 'Go for it', 'No thanks', .6, 'First prize! The trophy is a golden whisk.', 'The cake collapsed on the mayor.'],
];

/* ---------- catalogue ----------
   w,d footprint · front faces +z · env = room score · acts = interactions
   slots: {on:[x,y,z,face,pose]} sits on it · {at:[x,z]} stands in front            */
const seat = (x, y, z) => ({ on: [x, y, z, 0, 'sit'] });
const CATS = {
  seat: 'Seating', table: 'Surfaces', kitchen: 'Kitchen', bath: 'Bathroom', bed: 'Bedroom', tech: 'Electronics',
  hobby: 'Hobbies', kids: 'Kids', decor: 'Decor', light: 'Lighting', garden: 'Garden', reward: 'Rewards',
};
const OBJ = {
  chair: { n: 'Beechwood chair', cat: 'seat', p: 80, w: 1, d: 1, soft: 1, env: 1, cols: ['#c98f55', '#f3efe6', '#5b3a26', '#2f8f83'], slots: [seat(0, .48, .02)], acts: ['sit'], d1: 'Four legs, no complaints. Put it at a table.' },
  armchair: { n: 'Sunday armchair', cat: 'seat', p: 350, w: 1, d: 1, env: 3, cols: ['#e8604c', '#2f8f83', '#f2b84b', '#7d8a96'], slots: [seat(0, .47, .06)], acts: ['sit', 'nap'], d1: 'Swallows remote controls whole.' },
  sofa: { n: 'Long weekend sofa', cat: 'seat', p: 620, w: 2, d: 1, env: 4, cols: ['#3f7f86', '#e8604c', '#d9c7a8', '#8661b0'], slots: [seat(-.45, .47, .06), seat(.45, .47, .06)], acts: ['sit', 'nap'], d1: 'Seats two, naps one.' },
  bench: { n: 'Garden bench', cat: 'garden', p: 180, w: 2, d: 1, env: 2, cols: ['#a9713f', '#f3efe6'], slots: [seat(-.45, .47, .03), seat(.45, .47, .03)], acts: ['sit'], d1: 'For watching the neighbours, discreetly.' },
  table: { n: 'Dinner table', cat: 'table', p: 240, w: 2, d: 1, env: 2, cols: ['#c98f55', '#f3efe6', '#5b3a26'], acts: ['homework'], d1: 'Where families happen.' },
  coffee: { n: 'Coffee table', cat: 'table', p: 130, w: 2, d: 1, env: 2, cols: ['#c98f55', '#f3efe6', '#5b3a26'], acts: [], d1: 'Shin-height, as tradition demands.' },
  counter: { n: 'Kitchen counter', cat: 'table', p: 200, w: 1, d: 1, env: 1, cols: ['#f3efe6', '#7fb5a5', '#3d5a68', '#c98f55'], acts: [], d1: 'Helps you cook faster.' },
  nightstand: { n: 'Nightstand', cat: 'table', p: 90, w: 1, d: 1, env: 2, cols: ['#c98f55', '#f3efe6', '#5b3a26'], light: [0, .95, 0], acts: [], d1: 'With a small, sleepy lamp.' },
  fridge: { n: 'Hum & Chill fridge', cat: 'kitchen', p: 600, w: 1, d: 1, env: 1, cols: ['#f4f4f0', '#8fc9bd', '#e8604c', '#b9bec4'], slots: [{ at: [0, 1] }], acts: ['snack', 'meal', 'dinner'], d1: 'Never empty. Do not ask how.' },
  stove: { n: 'Gas stove', cat: 'kitchen', p: 450, w: 1, d: 1, env: 1, cols: ['#f4f4f0', '#8fc9bd', '#b9bec4'], slots: [{ at: [0, 1] }], acts: ['dinner'], d1: 'Occasionally dinner. Occasionally fire.' },
  ksink: { n: 'Kitchen sink', cat: 'kitchen', p: 300, w: 1, d: 1, env: 1, cols: ['#f3efe6', '#7fb5a5', '#3d5a68', '#c98f55'], slots: [{ at: [0, 1] }], acts: ['wash'], d1: 'Includes everything but.' },
  grill: { n: 'Backyard grill', cat: 'kitchen', p: 320, w: 1, d: 1, env: 1, cols: ['#2c2e35', '#e8604c'], slots: [{ at: [0, 1] }], acts: ['grill'], d1: 'Smells like the summer holidays.' },
  toilet: { n: 'Plain old toilet', cat: 'bath', p: 300, w: 1, d: 1, env: 0, cols: ['#ffffff', '#f6c8d0', '#bfe0dc'], slots: [seat(0, .45, .02)], acts: ['pee', 'scrub'], d1: 'You will miss it when it is gone.' },
  basin: { n: 'Bathroom sink', cat: 'bath', p: 220, w: 1, d: 1, env: 1, cols: ['#ffffff', '#f6c8d0', '#bfe0dc'], slots: [{ at: [0, 1] }], acts: ['wash'], d1: 'Sing twice while washing hands.' },
  shower: { n: 'Rainy day shower', cat: 'bath', p: 500, w: 1, d: 1, env: 1, cols: ['#bfe0dc', '#f6c8d0', '#cfd8e6'], slots: [{ on: [0, .1, 0, 0, 'shower'] }], acts: ['shower', 'scrub'], d1: 'Quick, hot, good acoustics.' },
  tub: { n: 'Bubble bath', cat: 'bath', p: 850, w: 2, d: 1, env: 3, cols: ['#ffffff', '#f6c8d0', '#bfe0dc'], slots: [{ on: [-.35, .2, 0, 1, 'bath'] }], acts: ['bath', 'scrub'], d1: 'Bubbles up to the chin.' },
  bed1: { n: 'Single bed', cat: 'bed', p: 350, w: 1, d: 2, env: 2, cols: ['#4aa3d8', '#e8604c', '#6bbf73', '#8661b0', '#f2b84b'], slots: [{ on: [0, .585, .8, 0, 'sleep'] }], acts: ['sleep', 'nap'], d1: 'Room for one, plus blanket.' },
  bed2: { n: 'Double bed', cat: 'bed', p: 800, w: 2, d: 2, env: 5, cols: ['#e8604c', '#2f8f83', '#d9c7a8', '#8661b0'], slots: [{ on: [-.46, .585, .8, 0, 'sleep'] }, { on: [.46, .585, .8, 0, 'sleep'] }], acts: ['sleep', 'nap'], d1: 'One of you will steal the duvet.' },
  crib: { n: 'Cloud crib', cat: 'kids', p: 250, w: 1, d: 1, env: 2, cols: ['#f3efe6', '#c98f55'], slots: [{ on: [0, .47, .5, 0, 'sleep'] }], acts: ['cribsleep'], d1: 'Babies and toddlers sleep here.' },
  dresser: { n: 'Wardrobe', cat: 'bed', p: 280, w: 1, d: 1, env: 2, cols: ['#c98f55', '#f3efe6', '#5b3a26'], slots: [{ at: [0, 1] }], acts: ['dress'], d1: 'Change clothes, hair and mood.' },
  tv: { n: 'Big glow TV', cat: 'tech', p: 700, w: 2, d: 1, env: 2, cols: ['#c98f55', '#f3efe6', '#5b3a26'], slots: [], acts: ['tv', 'repair'], tech: 1, d1: 'Three hundred channels of weather.' },
  stereo: { n: 'Boogie stereo', cat: 'tech', p: 380, w: 1, d: 1, env: 2, cols: ['#2c2e35', '#e8604c', '#c98f55'], slots: [], acts: ['dance', 'musicoff', 'repair'], tech: 1, d1: 'Turns kitchens into discos.' },
  computer: { n: 'Homework machine', cat: 'tech', p: 1000, w: 1, d: 2, env: 2, cols: ['#c98f55', '#f3efe6', '#5b3a26'], slots: [{ on: [0, .48, .42, 2, 'sit'] }], acts: ['game', 'chat', 'novel', 'job', 'homework', 'repair'], tech: 1, d1: 'Games, jobs, novels. Mostly games.' },
  phone: { n: 'Telephone', cat: 'tech', p: 60, w: 1, d: 1, env: 1, cols: ['#e8604c', '#2f8f83', '#f3efe6'], slots: [{ at: [0, 1] }], acts: ['phone'], d1: 'Friends, pizza and parties live in here.' },
  bookcase: { n: 'Bookcase', cat: 'hobby', p: 400, w: 1, d: 1, env: 4, cols: ['#c98f55', '#f3efe6', '#5b3a26'], slots: [{ at: [0, 1] }], acts: ['read', 'studycook', 'studymech', 'studyclean', 'homework'], d1: 'Study cooking before you cook. Please.' },
  easel: { n: 'Painter’s easel', cat: 'hobby', p: 350, w: 1, d: 1, env: 2, cols: ['#c98f55', '#5b3a26'], slots: [{ at: [0, 1] }], acts: ['paint'], d1: 'Paint, improve, sell to strangers.' },
  piano: { n: 'Upright piano', cat: 'hobby', p: 1800, w: 2, d: 2, env: 7, cols: ['#5b3a26', '#2c2e35', '#f3efe6'], slots: [{ on: [0, .48, .42, 2, 'sit'] }], acts: ['piano'], d1: 'Builds creativity and patience.' },
  chess: { n: 'Chess table', cat: 'hobby', p: 450, w: 3, d: 1, env: 3, cols: ['#c98f55', '#5b3a26'], slots: [{ on: [-1, .48, 0, 1, 'sit'] }, { on: [1, .48, 0, 3, 'sit'] }], acts: ['chess'], d1: 'Logic for one or two.' },
  treadmill: { n: 'Treadmill', cat: 'hobby', p: 900, w: 1, d: 2, env: 0, cols: ['#2c2e35', '#e8604c'], slots: [{ on: [0, .18, .15, 2, 'run'] }], acts: ['workout'], d1: 'Go nowhere, but healthily.' },
  telescope: { n: 'Telescope', cat: 'hobby', p: 550, w: 1, d: 1, env: 2, cols: ['#f3efe6', '#e8604c'], slots: [{ at: [0, 1] }], acts: ['stargaze'], d1: 'Best at night. Best outside.' },
  mirror: { n: 'Tall mirror', cat: 'hobby', p: 150, w: 1, d: 1, env: 3, cols: ['#c98f55', '#f3efe6', '#d9a52e'], slots: [{ at: [0, 1] }], acts: ['speech', 'dress'], d1: 'Practise speeches. Win every argument.' },
  toybox: { n: 'Toy box', cat: 'kids', p: 120, w: 1, d: 1, env: 2, cols: ['#4aa3d8', '#e8604c', '#f2b84b'], slots: [{ at: [0, 1] }, { at: [1, 0] }, { at: [-1, 0] }], acts: ['toys'], d1: 'The lid never closes again.' },
  cake: { n: 'Birthday cake', cat: 'kids', p: 40, w: 1, d: 1, env: 3, cols: ['#f6c8d0', '#bfe0dc', '#f5d35e'], slots: [{ at: [0, 1] }], acts: ['birthday'], d1: 'Blow out the candles to grow up early.' },
  plant: { n: 'Leafy friend', cat: 'decor', p: 90, w: 1, d: 1, env: 5, cols: ['#e8604c', '#f3efe6', '#2f8f83'], acts: ['admire'], d1: 'Thrives on compliments.' },
  painting: { n: 'Hill at sunset', cat: 'decor', p: 200, w: 1, d: 1, layer: 'wall', env: 7, cols: ['#d9a52e', '#5b3a26', '#f3efe6'], acts: ['admire'], d1: 'Needs a wall behind it.' },
  rug: { n: 'Woven rug', cat: 'decor', p: 160, w: 3, d: 2, layer: 'rug', env: 6, cols: ['#e8604c', '#2f8f83', '#f2b84b', '#8661b0'], acts: [], d1: 'Really ties the room together.' },
  vase: { n: 'Fresh flowers', cat: 'decor', p: 110, w: 1, d: 1, env: 7, cols: ['#e58bb0', '#f5d35e', '#8661b0'], acts: ['admire'], d1: 'From the market this morning.' },
  fireplace: { n: 'Fireplace', cat: 'decor', p: 900, w: 2, d: 1, env: 10, cols: ['#b06b4f', '#e9e2d4', '#7d8a96'], slots: [], light: [0, .5, .5], warm: 1, acts: ['admire'], d1: 'Crackles politely.' },
  xmas: { n: 'Festive tree', cat: 'decor', p: 120, w: 1, d: 1, env: 9, cols: ['#e8604c', '#d9a52e', '#4aa3d8'], light: [0, 1.2, 0], acts: ['present', 'admire'], d1: 'One present per person, per day.' },
  catbed: { n: 'Cat (with basket)', cat: 'decor', p: 200, w: 1, d: 1, env: 4, cols: ['#d98a3d', '#3a3a3f', '#e9e2d4', '#8b8f96'], acts: [], d1: 'The basket is decorative. The cat knows.' },
  lamp: { n: 'Floor lamp', cat: 'light', p: 90, w: 1, d: 1, env: 3, cols: ['#f5d9a0', '#e8604c', '#8fc9bd'], light: [0, 1.7, 0], acts: [], d1: 'Turns itself on at dusk.' },
  lantern: { n: 'Garden lantern', cat: 'light', p: 70, w: 1, d: 1, env: 2, cols: ['#2c2e35', '#f3efe6'], light: [0, 1, 0], acts: [], d1: 'For paths and late arrivals.' },
  tree: { n: 'Maple tree', cat: 'garden', p: 150, w: 1, d: 1, env: 2, cols: ['#6fae58', '#d98a3d', '#c9525a'], acts: [], d1: 'Two hundred years, instantly.' },
  pine: { n: 'Pine tree', cat: 'garden', p: 140, w: 1, d: 1, env: 2, cols: ['#3f7d57', '#4f9068'], acts: [], d1: 'Smells like a car.' },
  roses: { n: 'Rose bush', cat: 'garden', p: 60, w: 1, d: 1, env: 3, cols: ['#d9486b', '#f5d35e', '#f7f3ea'], acts: ['admire'], d1: 'Mind the thorns.' },
  hedge: { n: 'Hedge', cat: 'garden', p: 40, w: 1, d: 1, env: 1, cols: ['#4f8f4f'], acts: [], d1: 'Good hedges, good neighbours.' },
  hottub: { n: 'Hot tub', cat: 'garden', p: 2800, w: 2, d: 2, env: 6, cols: ['#a9713f', '#7d8a96'], slots: [{ on: [-.5, .12, -.5, 0, 'soak'] }, { on: [.5, .12, -.5, 0, 'soak'] }, { on: [-.5, .12, .5, 2, 'soak'] }, { on: [.5, .12, .5, 2, 'soak'] }], acts: ['soak'], d1: 'Seats four. Solves most problems.' },
  moneytree: { n: 'Money tree', cat: 'reward', asp: 6000, p: 0, w: 1, d: 1, env: 6, cols: ['#6bbf73'], slots: [{ at: [0, 1] }], acts: ['harvest'], d1: 'Grows back every day.' },
  elixir: { n: 'Elixir of youth', cat: 'reward', asp: 10000, p: 0, w: 1, d: 1, env: 6, cols: ['#4aa3d8'], slots: [{ at: [0, 1] }], acts: ['elixir'], d1: 'Three days younger per sip. Five sips.' },
  energizer: { n: 'The Recharger', cat: 'reward', asp: 8000, p: 0, w: 1, d: 1, env: 6, cols: ['#e8604c'], slots: [{ on: [0, .15, 0, 0, 'shower'] }], acts: ['recharge'], d1: 'Fills every need. Once a day.' },
  trophy: { n: 'Golden snail', cat: 'reward', asp: 2500, p: 0, w: 1, d: 1, env: 20, cols: ['#e3b23c'], acts: ['admire'], d1: 'Nobody knows why. Everybody is impressed.' },
  // placed by the game, not for sale
  mailbox: { n: 'Mailbox', w: 1, d: 1, env: 0, p: 0, cols: ['#e8604c'], slots: [{ at: [0, 1] }, { at: [1, 0] }, { at: [-1, 0] }], acts: ['bills'], sys: 1 },
  dish: { n: 'Dirty dish', w: 1, d: 1, env: -8, p: 0, cols: ['#ffffff'], layer: 'item', acts: ['clean'], sys: 1 },
  puddle: { n: 'Puddle', w: 1, d: 1, env: -10, p: 0, cols: ['#8ec5dd'], layer: 'item', acts: ['clean'], sys: 1 },
  urn: { n: 'Memorial', w: 1, d: 1, env: 0, p: 0, cols: ['#b9bec4'], acts: ['mourn'], sys: 1 },
};

const FLOORS = {
  oak: ['Oak boards', 6, 'wood', '#c9955c', '#b9854d'], dark: ['Dark boards', 8, 'wood', '#7a4e33', '#6c432b'],
  white: ['Washed boards', 8, 'wood', '#e3d8c6', '#d6c9b4'], check: ['Black & white', 10, 'check', '#f5f3ee', '#3a3d45'],
  mint: ['Mint tile', 9, 'tile', '#bfe0d2', '#a9cfc0'], cream: ['Cream tile', 9, 'tile', '#efe6d5', '#dccfb8'],
  blue: ['Blue carpet', 7, 'carpet', '#5c86ad', '#547da3'], rose: ['Rose carpet', 7, 'carpet', '#cf8a92', '#c67f88'],
  moss: ['Moss carpet', 7, 'carpet', '#87a16f', '#7e9867'], stone: ['Garden stone', 5, 'stone', '#b8b2a6', '#a8a195'],
};
const PAPERS = {
  siding: ['Clapboard', 4, 'siding', '#f4ead6', '#e2d5bb'], sidblue: ['Blue clapboard', 4, 'siding', '#9dbfca', '#8aafbb'],
  brick: ['Brick', 6, 'brick', '#b8654a', '#d9b8a3'], plain: ['Warm white', 3, 'plain', '#f3ead9', '#f3ead9'],
  sage: ['Sage', 3, 'plain', '#b9ccb0', '#b9ccb0'], peach: ['Peach', 3, 'plain', '#f3c6a5', '#f3c6a5'],
  sky: ['Sky stripes', 5, 'stripe', '#cfe3ec', '#b7d3e0'], candy: ['Rose stripes', 5, 'stripe', '#f6dadd', '#eec3c9'],
  teal: ['Teal panel', 7, 'panel', '#f0e6d2', '#3f8a86'], plum: ['Plum panel', 7, 'panel', '#eadbe6', '#7d5a86'],
  bath: ['Bath tile', 6, 'tiles', '#eef5f3', '#a9d3cb'], flora: ['Garden print', 8, 'flora', '#f4ecd8', '#6fa07a'],
};

/* ---------- names & neighbours ---------- */
const NAMES = {
  f: ['Mara', 'Ella', 'Juno', 'Clara', 'Ivy', 'Nora', 'Lena', 'Tilda', 'Rosa', 'Ada', 'Freya', 'Mina', 'Paula', 'Zoe', 'Edith', 'Wanda'],
  m: ['Theo', 'Jonas', 'Felix', 'Oskar', 'Emil', 'Hugo', 'Milo', 'Anton', 'Ravi', 'Kofi', 'Leo', 'Bruno', 'Silas', 'Otto', 'Noah', 'Casper'],
};
const LASTS = ['Applewood', 'Fennel', 'Birdwhistle', 'Marlow', 'Pepperkorn', 'Lindqvist', 'Okafor', 'Tanaka', 'Bramble', 'Quill', 'Moreau', 'Dandelion'];
const NEIGHBOURS = [
  { first: 'Beatrix', last: 'Bramble', g: 'f', age: 'elder', asp: 'popularity', pers: [6, 9, 3, 4, 3], look: { skin: 1, hair: 'bun', hairc: 7, eyes: 2, top: 'dress', topc: 7, bottom: 'skirt', botc: 7 }, bio: 'Knows everything about everyone. Will tell you.' },
  { first: 'Dario', last: 'Moreau', g: 'm', age: 'adult', asp: 'romance', pers: [5, 9, 5, 6, 5], look: { skin: 2, hair: 'long', hairc: 0, eyes: 1, top: 'long sleeve', topc: 0, bottom: 'trousers', botc: 11 }, bio: 'Brings flowers to the supermarket.' },
  { first: 'Imani', last: 'Okafor', g: 'f', age: 'adult', asp: 'knowledge', pers: [8, 4, 4, 4, 7], look: { skin: 5, hair: 'curly', hairc: 0, eyes: 0, top: 'hoodie', topc: 6, bottom: 'trousers', botc: 10 }, bio: 'Has a telescope and opinions about Pluto.' },
  { first: 'Kenji', last: 'Tanaka', g: 'm', age: 'adult', asp: 'fortune', pers: [9, 5, 6, 2, 4], look: { skin: 1, hair: 'short', hairc: 0, eyes: 0, top: 'suit', topc: 6, bottom: 'trousers', botc: 6 }, bio: 'Irons his socks. Owns three umbrellas.' },
  { first: 'Saga', last: 'Lindqvist', g: 'f', age: 'adult', asp: 'pleasure', pers: [2, 7, 3, 10, 6], look: { skin: 0, hair: 'braids', hairc: 5, eyes: 2, top: 'tee', topc: 2, bottom: 'shorts', botc: 4 }, bio: 'Has never once been on time.' },
  { first: 'Gus', last: 'Pepperkorn', g: 'm', age: 'adult', asp: 'family', pers: [4, 6, 5, 7, 10], look: { skin: 3, hair: 'crop', hairc: 2, eyes: 4, top: 'tee', topc: 3, bottom: 'trousers', botc: 6 }, bio: 'Makes his own jam. Will give you jam.' },
  { first: 'Pip', last: 'Pepperkorn', g: 'm', age: 'child', asp: 'growup', pers: [2, 8, 9, 9, 6], look: { skin: 3, hair: 'spiky', hairc: 2, eyes: 4, top: 'tee', topc: 1, bottom: 'shorts', botc: 6 }, bio: 'Collects snails. Names them all Kevin.' },
  { first: 'Lotte', last: 'Moreau', g: 'f', age: 'teen', asp: 'popularity', pers: [5, 7, 6, 7, 5], look: { skin: 2, hair: 'ponytail', hairc: 8, eyes: 1, top: 'hoodie', topc: 8, bottom: 'trousers', botc: 11 }, bio: 'In a band. The band is mostly her.' },
];

/* ---------- socials ----------
   base acceptance, [daily, lifetime] on success / failure, min & max relationship to show */
const SOCIAL = {
  chat: { n: 'Chat', ic: '💬', cat: 'Friendly', base: 45, up: [6, 1], down: [-3, 0], dur: 14, b: ['☀️', '🎬', '🐟', '🎸', '⚽', '🍕', '✈️', '🐈', '🏠', '📚'] },
  compliment: { n: 'Compliment', ic: '🌟', cat: 'Friendly', base: 25, up: [8, 2], down: [-5, -1], dur: 8, b: ['🌟', '👏', '👗'] },
  gossip: { n: 'Gossip', ic: '🤫', cat: 'Friendly', base: 22, up: [8, 1], down: [-6, -1], dur: 14, b: ['🤫', '👀', '😱'], tr: 'outgoing' },
  hug: { n: 'Hug', ic: '🤗', cat: 'Friendly', base: -8, up: [11, 3], down: [-7, -1], dur: 7, min: 15, close: 'hug', b: ['🤗'], tr: 'nice' },
  secret: { n: 'Share a secret', ic: '🗝️', cat: 'Friendly', base: 0, up: [10, 5], down: [-6, -2], dur: 12, min: 40, b: ['🗝️', '🤐'] },
  joke: { n: 'Tell a joke', ic: '😄', cat: 'Funny', base: 28, up: [8, 1], down: [-6, 0], dur: 10, b: ['🐧', '🍌', '🤣'], fun: 10, tr: 'playful' },
  tickle: { n: 'Tickle', ic: '🪶', cat: 'Funny', base: 2, up: [9, 2], down: [-8, -1], dur: 7, min: 15, b: ['🪶', '🤣'], fun: 14, tr: 'playful' },
  pillow: { n: 'Pillow fight', ic: '🪽', cat: 'Funny', base: 5, up: [10, 3], down: [-7, -1], dur: 12, min: 25, b: ['💥', '🪽'], fun: 25, tr: 'playful', pose: 'flail' },
  flirt: { n: 'Flirt', ic: '😉', cat: 'Romantic', rom: 1, base: 8, up: [9, 3], down: [-9, -2], dur: 9, b: ['😉', '🌹', '💘'] },
  serenade: { n: 'Serenade', ic: '🎶', cat: 'Romantic', rom: 1, base: -2, up: [12, 4], down: [-9, -2], dur: 14, min: 20, b: ['🎶', '🎵', '❤️'] },
  kiss: { n: 'Kiss', ic: '💋', cat: 'Romantic', rom: 1, base: -22, up: [15, 6], down: [-14, -4], dur: 7, min: 30, close: 'hug', b: ['💋', '❤️'] },
  steady: { n: 'Ask to go steady', ic: '💞', cat: 'Romantic', rom: 1, base: -35, up: [15, 10], down: [-14, -6], dur: 9, min: 50, b: ['💞'], status: 'steady' },
  engage: { n: 'Propose', ic: '💍', cat: 'Romantic', rom: 1, base: -50, up: [20, 15], down: [-22, -10], dur: 12, min: 65, b: ['💍'], status: 'engaged', pose: 'kneel' },
  marry: { n: 'Get married now', ic: '💒', cat: 'Romantic', rom: 1, base: -30, up: [25, 20], down: [-40, -25], dur: 16, min: 65, close: 'hug', b: ['💒', '🎊'], status: 'married' },
  argue: { n: 'Argue', ic: '😤', cat: 'Mean', mean: 1, up: [-12, -3], dur: 11, b: ['😤', '🗯️', '⚡'] },
  insult: { n: 'Insult', ic: '🙄', cat: 'Mean', mean: 1, up: [-15, -5], dur: 7, b: ['🐷', '🤡', '🗑️'] },
  prank: { n: 'Play a prank', ic: '🎭', cat: 'Mean', mean: 1, up: [-9, -2], dur: 8, b: ['🎭', '🤣'], fun: 18 },
  breakup: { n: 'Break up', ic: '💔', cat: 'Mean', mean: 1, up: [-50, -30], dur: 10, b: ['💔'], split: 1 },
};
