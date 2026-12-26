/* ============================================================
   The course of a pastime. What one does alone has a beginning, a few
   phases with their own movement and thing in the hand, a moment that
   goes well or badly, and an end one can see: held up, shown round, put
   on a table, or sulked about. The activity itself runs on as before;
   this walks beside it and changes what the body does.
   Saved: p.co = { k, t, m, at } so that a loaded game goes on in the
   same phase; things kept are 'keepsake' objects on the lot.
   ============================================================ */

/* ---------- movements: a gesture laid over the way somebody sits or stands ---------- */
const coW = (T, t) => Math.sin(t * 9) * .5 + Math.sin(t * 5.3) * .5;
/** [angles, palms]. palms(t, k, hi) with k as in HANDS, hi: height of the chest of one who sits or stands */
const COG = {
  look: [T => { T.head[0] = .12; T.chest[0] = -.04; }, (t, k) => [[k.hd(.085, -.09, .22), 'cup'], [k.hd(-.085, -.09, .22), 'cup']]],
  chin: [(T, t) => { T.head[0] = .14; T.head[2] = .14 + Math.sin(t * .7) * .06; T.chest[0] += .05; }, (t, k, hi) => [[k.body(.07 * k.q, hi - .27 * k.q, .2 * k.q), 'down'], [k.hd(-.02, -.12, .11), 'face']]],
  stretch: [(T, t) => { const s = Math.sin(t * 1.6) * .15; T.armL[0] = T.armR[0] = -.1; T.armL[2] = 2.55 + s; T.armR[2] = -2.55 + s; T.foreL[0] = T.foreR[0] = -.15; T.chest[0] = -.14; T.head[0] = -.22; }, (t, k, hi) => { const w = Math.sin(t * 1.6) * .05 * k.q; return [[k.body(.4 * k.q + w, hi + .3 * k.q, -.02), 'up'], [k.body(-.4 * k.q - w, hi + .3 * k.q, -.02), 'up']]; }],
  cheer: [(T, t) => { const s = Math.abs(Math.sin(t * 6)) * .5; T.armL[0] = T.armR[0] = -.3; T.armL[2] = 2.2 + s; T.armR[2] = -2.2 - s; T.foreL[0] = T.foreR[0] = -.3; T.head[0] = -.2; }, (t, k, hi) => { const w = Math.abs(Math.sin(t * 6)) * .1 * k.q; return [[k.body(.3 * k.q, hi + .34 * k.q + w, .08 * k.q), 'up'], [k.body(-.3 * k.q, hi + .34 * k.q + w, .08 * k.q), 'up']]; }],
  groan: [(T, t) => { T.head[0] = .32; T.head[1] = Math.sin(t * 2.4) * .22; T.chest[0] += .16; }, (t, k, hi) => [[k.body(.12 * k.q, hi - .36 * k.q, .24 * k.q), 'down'], [k.hd(.01, .05, .13), 'face']]],
  lean: [(T, t) => { T.chest[0] += .2; T.head[0] = .24; T.head[1] = Math.sin(t * .9) * .12; }, (t, k, hi) => { const w = coW(0, t) * .03; return [[k.body(.1 * k.q + w, hi - .16 * k.q, .4 * k.q), 'in'], [k.body(-.1 * k.q - w, hi - .15 * k.q + Math.abs(w), .4 * k.q), 'in']]; }],
  wipe: [(T, t) => { T.chest[0] += .1; T.head[0] = .2; T.chest[1] = Math.sin(t * 4) * .09; }, (t, k, hi) => [[k.body(.14 * k.q, hi - .2 * k.q, .36 * k.q), 'in'], [k.body(-.1 * k.q + Math.cos(t * 7) * .1 * k.q, hi - .14 * k.q + Math.sin(t * 7) * .07 * k.q, .4 * k.q), 'down']]],
  show: [(T, t) => { T.head[0] = -.08; T.chest[0] = -.08; T.root[2] = Math.sin(t * 2) * .025; }, (t, k, hi) => [[k.body(.11 * k.q, hi - .03 * k.q, .46 * k.q), 'in'], [k.body(-.11 * k.q, hi - .03 * k.q, .46 * k.q), 'in']]],
  scratch: [(T, t) => { T.head[2] = -.14; T.head[0] = .08; }, (t, k, hi) => [[k.body(.14 * k.q, hi - .34 * k.q, .2 * k.q), 'down'], [k.hd(-.085 + Math.sin(t * 11) * .012, .105, -.03), 'crown']]],
  flourish: [(T, t) => { const s = Math.sin(t * 2.2); T.armL[0] = -.5; T.armL[2] = .9 + s * .35; T.foreL[0] = -.7; T.head[2] = s * .12; T.head[0] = -.08; T.chest[1] = s * .12; }, null],
  blow: [(T, t) => { T.head[0] = .1; T.chest[0] += .1 + Math.max(0, Math.sin(t * 3)) * .08; }, (t, k, hi) => [[k.body(.13 * k.q, hi - .3 * k.q, .26 * k.q), 'down'], [k.hd(-.02, -.1, .24), 'cup']]],
  shake: [(T, t) => { T.armR[0] = -.7; T.foreR[0] = -1.1 + Math.sin(t * 22) * .3; T.armR[2] = -.2; T.head[0] = .2; T.head[1] = -.2; }, (t, k, hi) => [[k.body(.2 * k.q, hi - .08 * k.q + Math.sin(t * 22) * .07 * k.q, .34 * k.q), 'in'], [k.body(-.14 * k.q, hi - .36 * k.q, .22 * k.q), 'down']]],
  nod: [(T, t) => { T.head[0] = .05 + Math.abs(Math.sin(t * 4.2)) * .2; T.root[2] = Math.sin(t * 2.1) * .06; T.chest[1] = Math.sin(t * 2.1) * .09; }, null],
};
/** a book lies open before the chest: a hand at its edge, as when reading */
const coBook = (p, s) => [new THREE.Vector3(s * .125, -.045, .262 * (.35 + .65 * p._r.P.q)).applyMatrix4(p._r.b.chest.matrixWorld), 'up'];
/** the movement "this gesture while doing that", made when it is first wanted */
function coPose(base, g) {
  const n = 'co:' + g + ':' + base; if (POSE[n]) return n;
  const [turn, palms] = COG[g], B = POSE[base] || POSE.idle;
  POSE[n] = (T, t, r) => { B(T, t, r); turn(T, t, r); };
  for (const F of [SIT, REST, STEPS, LIE]) if (F[base]) F[n] = F[base];
  if (STOOL[base] !== undefined) STOOL[n] = STOOL[base];
  if (palms) HANDS[n] = (p, t, k) => { const h = palms(t, k, SIT[base] ? k.hip + .42 * k.q : k.y + (base === 'crouch' ? .8 : 1.18) * k.q); if (p._r.propName === 'book') { h[0] = coBook(p, 1); if (g === 'look' || g === 'show') h[1] = coBook(p, -1); } return h; };
  else if (g === 'nod') HANDSOF[n] = base; else HANDS[n] = (p, t, k) => [g === 'shake' ? k.L : null, g === 'flourish' ? k.R : null]; // the arm that moves is not held on the lap or at the thing
  return n;
}
/* things in the hand that a course needs */
Object.assign(PROPS, {
  coSheet: () => [G3(B(.15, .2, .004, '#fffaf0', 0, 0, 0), ...[0, 1, 2, 3].map(i => B(.11, .006, .001, '#7a7466', 0, .045 - i * .032, .004))), 'R', [.08, -.1, .06], [-Math.PI / 2, 0, Math.PI - .35]],
  coPot: () => [Lt([[0, 0], [.045, 0], [.075, .05], [.055, .11], [.035, .125], [.045, .15], [.036, .15], [.028, .125]], 'cer:#c2694a'), 'R', [.07, -.13, .02]],
  coJar: () => [G3(Lt([[0, 0], [.05, 0], [.06, .03], [.06, .1], [.022, .13], [.022, .17]], 'glass:#cfe8f0'), B(.07, .016, .022, 'wood:#8a5a32', 0, .05, 0), C(.003, .07, 'wood:#5b3a26', 0, .09, 0), B(.002, .045, .034, '#fffaf0', 0, .09, .014)), 'R', [.07, -.12, .02]],
  coFlask: () => [G3(Lt([[0, 0], [.055, 0], [.016, .09], [.016, .13]], 'glass:#cfe8f0'), Lt([[0, .005], [.045, .005], [.026, .045], [0, .045]], 'paint:#6bdf8a')), 'R', [.05, -.11, .01]],
  coTray: () => [G3(B(.24, .016, .17, 'metal:#c9ced2', 0, 0, 0), ...[-.07, 0, .07].flatMap(x => [-.04, .04].map(z => C(.028, .016, 'stone:#c98f4a', x, .008, z)))), 'R', [.08, -.13, .0], [Math.PI / 2, 0, 0]],
  coVeg: () => [G3(C(.026, .12, 'leaf:#e8862c', 0, 0, 0, .004), S(.03, 'leaf:#5a9a44', 0, .14, 0, 1, 1.4, 1), S(.035, 'paint:#d9433a', .06, .05, 0)), 'R', [.02, -.12, .03]],
  coFish: () => [G3(S(.05, 'metal:#8fb6c9', 0, 0, 0, .7, 1.9, .5), Q(.07, .06, .012, 'metal:#6f96a9', 0, -.11, 0)), 'R', [.02, -.14, .03]],
  coCard: () => [G3(B(.13, .17, .006, '#fffaf0', 0, 0, 0), B(.1, .1, .002, '#4aa3d8', 0, .02, .005), S(.02, '#f2c230', .02, .045, .008, 1, 1, .2), B(.1, .03, .002, '#6bbf73', 0, -.015, .007)), 'R', [.08, -.1, .05], [Math.PI / 2, 0, 0]],
  coCloth: () => [G3(B(.2, .24, .012, 'fab:#e8604c', 0, 0, 0), B(.07, .07, .014, 'fab:#f2c230', -.09, .08, 0), B(.07, .07, .014, 'fab:#f2c230', .09, .08, 0)), 'R', [.09, -.11, .05]],
  coPiece: () => [G3(C(.018, .03, 'wood:#f3efe0', 0, 0, 0, .014), S(.016, 'wood:#f3efe0', 0, .045, 0)), 'R', [.015, -.11, .03]],
  coGadget: () => [G3(B(.1, .05, .06, 'metal:#8a9096', 0, 0, 0), C(.025, .014, 'metal:#d9a52e', .03, .035, 0), C(.004, .07, 'metal:#d9433a', -.03, .05, 0)), 'R', [.04, -.11, .03]],
  coNeedle: () => [G3(C(.0022, .09, 'metal:#d6dade', 0, 0, 0), S(.028, 'fab:#4aa3d8', .02, -.02, 0)), 'R', [.012, -.11, .03], [.8, 0, .3]],
});

/* ---------- the courses ----------
   m: about how long it takes · sk: the skill that decides · base: the movements it is laid over
   open, mid, end: [gesture or null, thing, bubble] · hit, miss: what the moment looks like
   keep: the kind of thing that may stay behind · tx: [went badly, went well, a master, a child] */
const COURSE = {
  read: { m: 60, sk: 'logic', base: ['sitread', 'read'], open: ['look', 'book', '📖'], mid: [['chin', 'book', '🤔'], ['stretch', null, '🥱']], hit: ['cheer', null, '😲'], miss: ['scratch', 'book', '❓'], end: ['show', 'book'], tx: ['{p} has read the same page four times and it has not improved', '{p} finishes a chapter and has opinions about the gardener', '{p} finishes the book and knew on page nine who did it', '{p} reads to the end with a finger under the last line'] },
  paint: { m: 80, sk: 'creativity', base: ['paint'], open: ['chin', 'brush', '🤔'], mid: [['flourish', 'brush', '🎨'], ['chin', null, '🧐']], hit: ['cheer', 'brush', '✨'], miss: ['groan', 'brush', '🫠'], end: ['show', 'coCard'], keep: 'card', tx: ['{p}’s sky has run into the meadow. The meadow is winning', '{p} steps back from the easel and does not wince', '{p} signs in the corner, very small, as the good ones do', '{p} painted a horse. It is the family, {p} explains'] },
  piano: { m: 60, sk: 'creativity', base: ['piano'], open: ['stretch', null, '🎼'], mid: [['nod', null, '🎶'], ['shake', null, '🖐️']], hit: ['flourish', null, '✨'], miss: ['groan', null, '🙉'], end: ['cheer', null], tx: ['{p} stops at the same bar again. The neighbours know which one', '{p} gets through the whole piece and looks round for witnesses', '{p} plays it from memory and adds an ending of their own', '{p} played with all the fingers, several at a time'] },
  guitar: { m: 60, sk: 'creativity', base: ['strum'], open: ['lean', null, '🎛️'], mid: [['nod', null, '🎶'], ['shake', null, '🤕']], hit: ['flourish', null, '✨'], miss: ['groan', null, '💥'], end: ['cheer', null], tx: ['A string snaps under {p}. The song ends there, for everyone', '{p} changes chords without looking. Twice', '{p} finds a tune that was not there this morning', '{p} knows one chord and has given it a very long outing'] },
  tv: { m: 75, sk: null, base: ['sit'], open: ['lean', 'phone', '📺'], mid: [['stretch', null, '🥱'], ['chin', null, '🧐']], hit: ['cheer', null, '🤩'], miss: ['groan', null, '📵'], end: ['stretch', null], tx: ['The last episode breaks off in the middle. {p} takes it personally', '{p} saw it through and will now explain it to anyone', '{p} guessed the ending in the first five minutes and stayed anyway', '{p} watched the advertisements most carefully of all'] },
  game: { m: 70, sk: 'logic', base: ['type'], open: ['stretch', null, '🎮'], mid: [['lean', null, '👾'], ['shake', null, '🤏']], hit: ['cheer', null, '🏆'], miss: ['groan', null, '💀'], end: ['stretch', null], tx: ['{p} loses to the same dragon for the ninth time', '{p} beats the level and tells the room, which is busy', '{p} finishes it without losing a single life and feels nothing', '{p} won by pressing everything at once'] },
  chess: { m: 60, sk: 'logic', base: ['think'], open: ['lean', 'coPiece', '♟️'], mid: [['chin', null, '🤔'], ['scratch', null, '❓']], hit: ['flourish', 'coPiece', '😎'], miss: ['groan', null, '🙈'], end: ['show', 'coPiece'], tx: ['{p} leaves the queen where anybody could take her. Somebody does', '{p} sees the fork two moves early and enjoys the wait', '{p} announces mate in four and it takes three', '{p} has made the horses into a family. Nobody may be taken'] },
  toys: { m: 50, sk: 'creativity', base: ['crouch'], open: ['look', 'toy', '🧸'], mid: [['lean', 'toy', '🚂'], ['flourish', 'toy', '🚀']], hit: ['cheer', 'toy', '🏰'], miss: ['groan', 'toy', '💥'], end: ['show', 'toy'], tx: ['{p}’s tower falls down and somebody must have pushed it', '{p} built a whole town and lives in it now', '{p} built a whole town and lives in it now', '{p} built a whole town and lives in it now'] },
  pinball: { m: 50, sk: 'mechanical', base: ['cook'], open: ['shake', null, '🪙'], mid: [['lean', null, '💥'], ['wipe', 'cloth', '✨']], hit: ['cheer', null, '🎯'], miss: ['groan', null, '🕳️'], end: ['stretch', null], tx: ['Three balls, three straight down the middle. {p} blames the floor', '{p} puts a name on the score table', '{p} keeps one ball alive until the machine gives up', '{p} could only just see over the glass and scored anyway'] },
  dance: { m: 40, sk: 'body', base: ['dance'], open: ['stretch', null, '🎵'], mid: [['flourish', null, '💃'], ['cheer', null, '🕺']], hit: ['flourish', null, '✨'], miss: ['groan', null, '🦶'], end: ['cheer', null], tx: ['{p} treads on their own foot and needs a moment', '{p} finds the beat and holds on to it', '{p} does the turn that stops the room, when there is one', '{p} invented a dance. It is mostly spinning'] },
  stargaze: { m: 45, sk: 'logic', base: ['star'], open: ['wipe', 'cloth', '🔭'], mid: [['chin', null, '🌌'], ['lean', 'coSheet', '✏️']], hit: ['cheer', null, '🌠'], miss: ['scratch', null, '☁️'], end: ['show', 'coSheet'], keep: 'card', tx: ['{p} studies a promising comet. It is a smear on the lens', '{p} finds the planet with the ring and cannot stop saying so', '{p} draws the whole constellation, dates it and files it', '{p} found a star and has named it after the cat'] },
  fish: { m: 70, sk: 'logic', base: ['fish'], open: ['look', 'coGadget', '🪱'], mid: [['stretch', null, '🥱'], ['chin', 'rod', '🌊']], hit: ['cheer', 'coFish', '🐟'], miss: ['groan', 'rod', '👢'], end: ['show', 'coFish'], tx: ['The big one gets away from {p} and grows bigger with every telling', '{p} holds up the catch for anyone who will look', '{p} lands one without seeming to try and puts it back', '{p} caught a fish and has apologised to it'] },
  train: { m: 60, sk: 'body', base: ['box'], open: ['stretch', null, '💪'], mid: [['shake', null, '🥵'], ['wipe', 'cloth', '💦']], hit: ['cheer', null, '🔥'], miss: ['groan', null, '🤕'], end: ['stretch', null], tx: ['{p} hits the bag wrong and the bag wins', '{p} goes a whole round without sitting down', '{p} makes the chain sing and does not even breathe harder', '{p} hit the bag very hard. The bag did not notice'] },
  tinker: { m: 80, sk: 'mechanical', base: ['scrub'], open: ['look', 'coGadget', '⚙️'], mid: [['lean', 'wrench', '🔩'], ['chin', 'coGadget', '🤔']], hit: ['cheer', 'coGadget', '💡'], miss: ['groan', 'wrench', '💨'], end: ['show', 'coGadget'], keep: 'gadget', tx: ['One small spring leaves {p}’s machine for good', 'A wheel on {p}’s machine turns. Nobody knew it could', '{p} fits the last cog without measuring and it is right', '{p} has built a machine for something. It is a secret, also from {p}'] },
  meal: { m: 24, sk: 'cooking', base: ['cook'], open: ['lean', 'can', '🧅'], mid: [['wipe', 'pan', '🍳'], ['blow', 'pan', '👅']], hit: ['flourish', 'pan', '👌'], miss: ['groan', 'pan', '🧂'], end: ['show', 'plate'], tx: ['{p} salts it twice and calls it a regional dish', '{p} tastes it and nods at nobody', '{p} tosses the pan without looking and catches all of it', '{p} cooked it alone, nearly'] },
  dinner: { m: 34, sk: 'cooking', base: ['cook'], open: ['lean', 'can', '🥔'], mid: [['wipe', 'pan', '🍲'], ['blow', 'pan', '👅']], hit: ['flourish', 'pan', '👌'], miss: ['groan', 'pan', '🔥'], end: ['show', 'plate'], tx: ['The bottom of {p}’s pot will need a week of soaking', 'It smells the way {p} meant it to', '{p} feeds the whole house from one pot without reading anything', '{p} stirred and nobody was allowed to help'] },
  water: { m: 9, sk: null, base: ['pour', 'crouch'], open: ['look', 'coVeg', '🌱'], mid: [['chin', null, '🐌']], hit: ['cheer', 'coVeg', '🌸'], miss: ['groan', 'can', '🐌'], end: ['wipe', 'can'], tx: ['Snails have been at {p}’s beds. They left a note in slime', 'The first green shows where {p} poured last time', '{p} reads the soil with one thumb and gives it exactly enough', '{p} watered the path too, to be fair to it'] },
  pickveg: { m: 16, sk: null, base: ['crouch'], open: ['lean', null, '🧤'], mid: [['wipe', 'coVeg', '🥕']], hit: ['cheer', 'coVeg', '🥇'], miss: ['groan', 'coVeg', '🐛'], end: ['show', 'coVeg'], tx: ['Half of {p}’s harvest was somebody’s lunch already', '{p} pulls up a carrot worth showing round', '{p} lays the vegetables out by size before anyone may touch them', '{p} found a carrot with two legs and will not let it be cooked'] },
  whisk: { m: 28, sk: 'cooking', base: ['cook'], open: ['lean', 'can', '🥚'], mid: [['shake', 'brush', '🥣'], ['blow', 'coTray', '🌬️']], hit: ['flourish', 'coTray', '🍪'], miss: ['groan', 'coTray', '🌚'], end: ['show', 'coTray'], tx: ['{p}’s biscuits could mend a road', '{p} takes out a tray that is golden all over', '{p} knows by the smell and does not look at the clock', '{p} cut out every biscuit in the shape of a potato'] },
  sew: { m: 60, sk: 'creativity', base: ['sew'], open: ['look', 'coNeedle', '🪡'], mid: [['chin', 'coCloth', '📏'], ['shake', null, '🩸']], hit: ['flourish', 'coCloth', '✨'], miss: ['groan', 'coCloth', '🧶'], end: ['show', 'coCloth'], keep: 'doll', tx: ['One sleeve of {p}’s shirt is for a longer person', '{p} holds it up and it is the shape that was meant', '{p} sews a lining nobody will ever see, out of pride', '{p} made a coat for a doll, or a hat for a horse'] },
  typewrite: { m: 70, sk: 'creativity', base: ['typist'], open: ['stretch', null, '⌨️'], mid: [['chin', null, '💭'], ['scratch', null, '✏️']], hit: ['flourish', 'coSheet', '💡'], miss: ['groan', 'coSheet', '🗑️'], end: ['look', 'coSheet'], keep: 'card', tx: ['{p} crumples page one, then pages one to six', '{p} reads the last line aloud and keeps it', '{p} types The End without having crossed out anything', '{p} wrote a story in which everybody gets a dog'] },
  pottery: { m: 40, sk: 'creativity', base: ['throwpot'], open: ['lean', null, '🏺'], mid: [['chin', null, '🤏'], ['wipe', 'cloth', '💧']], hit: ['flourish', 'coPot', '✨'], miss: ['groan', null, '🫠'], end: ['show', 'coPot'], keep: 'pot', tx: ['{p}’s pot folds up on the wheel like a tired hat', '{p} lifts off a pot that holds water, probably', '{p} draws the walls up thin and even without watching', '{p} made a bowl with a thumb in it. The thumb is on purpose'] },
  numbers: { m: 50, sk: 'creativity', base: ['dab'], open: ['look', 'coSheet', '🔢'], mid: [['chin', null, '7️⃣'], ['stretch', null, '😮‍💨']], hit: ['flourish', 'coCard', '✨'], miss: ['groan', 'coCard', '🟪'], end: ['show', 'coCard'], keep: 'card', tx: ['{p} has painted the swan in number twelve, which is brown', '{p} fills the last tiny field without going over', '{p} finds a mistake in the printed numbers and paints it right', '{p} used the favourite colour for every number'] },
  crayons: { m: 30, sk: 'creativity', base: ['draw'], open: ['look', 'coSheet', '🖍️'], mid: [['chin', null, '👅'], ['flourish', null, '🌈']], hit: ['cheer', 'coCard', '✨'], miss: ['groan', 'coSheet', '💢'], end: ['show', 'coCard'], keep: 'card', tx: ['{p}’s crayon breaks and the whole picture is ruined, the whole one', '{p} draws the house with smoke and everybody at a window', '{p} draws the house with smoke and everybody at a window', '{p} draws the house with smoke and everybody at a window'] },
  shipkit: { m: 70, sk: 'mechanical', base: ['tweezer'], open: ['look', 'coJar', '⛵'], mid: [['chin', null, '🤏'], ['blow', null, '🌬️']], hit: ['cheer', 'coJar', '✨'], miss: ['groan', null, '🤧'], end: ['show', 'coJar'], keep: 'ship', tx: ['{p} sneezes and there is a shipwreck in the bottle', 'The mast stands up inside the glass and {p} dares not breathe', '{p} raises all sails with one pull of the thread', '{p} was allowed to glue the sea'] },
};
const coLevel = p => Math.floor(p.skills.creativity + p.skills.logic + p.skills.mechanical) / 3;
/** how good somebody is at this, 0 to 10 */
const coSkill = (p, D) => D.sk ? p.skills[D.sk] : 4;

/* ---------- what stays behind ---------- */
const COKEEP = {
  card: ['A picture', c => [B(.2, .25, .02, 'wood:#c98f55', 0, .13, 0), B(.16, .21, .006, '#fffaf0', 0, .13, .012), B(.13, .09, .004, c, 0, .17, .016), B(.13, .05, .004, '#6bbf73', 0, .09, .017), S(.022, '#f2c230', .03, .19, .02, 1, 1, .2)]],
  pot: ['A home-made pot', c => [Lt([[0, 0], [.06, 0], [.1, .07], [.075, .15], [.045, .17], [.06, .2], [.05, .2], [.038, .17]], 'cer:' + c), ...[-.04, 0, .04].map((x, i) => S(.022, ['#e8604c', '#f2c230', '#e58bb0'][i], x, .25 - Math.abs(x), 0))]],
  doll: ['Something sewn', c => [S(.07, 'fab:' + c, 0, .08, 0, 1, 1.15, .8), S(.055, 'fab:#f3e0c6', 0, .2, 0), S(.008, '#2c2e35', -.02, .21, .05), S(.008, '#2c2e35', .02, .21, .05), S(.028, 'fab:' + c, -.04, .25, 0), S(.028, 'fab:' + c, .04, .25, 0)]],
  ship: ['A ship in a bottle', c => [B(.22, .025, .1, 'wood:#8a5a32', 0, .012, 0), rot(C(.06, .2, 'glass:#cfe8f0', 0, .09, 0), 0, 0, Math.PI / 2), B(.1, .022, .034, 'wood:#8a5a32', 0, .065, 0), C(.003, .07, 'wood:#5b3a26', 0, .1, 0), B(.05, .05, .003, '#fffaf0', .02, .11, 0), B(.012, .03, .003, c, -.01, .125, 0)]],
  gadget: ['A small machine', c => [B(.18, .06, .12, 'metal:#8a9096', 0, .03, 0), C(.04, .02, 'metal:#d9a52e', .04, .07, 0), C(.028, .03, 'metal:#d9a52e', -.04, .075, .02), C(.006, .12, 'metal:#c9ced2', -.05, .12, -.02), S(.018, c, -.05, .18, -.02)]],
};
const COCOL = ['#4a86c5', '#c9525a', '#6b9a5a', '#c2694a', '#8661b0'];
for (const k in COKEEP) { const [n, make] = COKEEP[k]; OBJ['keep_' + k] = { n, pn: 1, w: 1, d: 1, env: 3, p: 40, cols: COCOL, layer: 'top', acts: ['admire'], sys: 1, d1: 'Made in this house. It would be rude to ask what it is.' }; MODEL['keep_' + k] = make; }
/** onto a free table, counter or chest; false when there is no room. At most five in a house */
function coKeep(p, kind) {
  const old = L.objs.filter(o => o.type.startsWith('keep_')); if (old.length >= 5) removeObj(old[0]);
  const l = []; for (const o of L.objs) if (HOMEFLAT[asT(o)]) for (const [x, z] of cellsOf(o)) if (lvl(z) === lvl(p.z) && homeTop(x, z) > .2 && !L.objs.some(q => q !== o && q.x === x && q.z === z && (OBJ[q.type].layer === 'top' || OBJ[q.type].layer === 'item'))) l.push([x, z, Math.hypot(x + .5 - p.x, z + .5 - p.z)]);
  const c = l.sort((a, b) => a[2] - b[2])[0]; if (!c) return false;
  addObj('keep_' + kind, c[0], c[1], irnd(0, 3), irnd(0, COCOL.length - 1), { by: p.id, y: homeTop(c[0], c[1]) }); return true;
}

/* ---------- the course itself ---------- */
const coBusy = p => p._q.some(a => !a.auto) || worn(p);
/** puts the body into a step: [gesture, thing] over the movement the activity has chosen */
function coStep(p, base, prop0, s) { p._pose = s[0] ? coPose(base, s[0]) : base; if (p._r) setProp(p._r, (s[1] === undefined || s[1] === null ? prop0 : s[1]) || null); }
/** the moment on which it turns */
function coMoment(p, k, D, C) {
  const sk = coSkill(p, D), lv = D.lv?.(p) ?? clamp(Math.floor(sk * .32 + rnd(0, 3) - .2 + (p._mood || 0) / 130), 0, 4); C.m = lv < 1 ? 1 : lv > 2 ? 3 : 2;
  bubble(p, C.m === 1 ? D.miss[2] : C.m === 3 ? D.hit[2] : pick(['🙂', '👍']));
  if (C.m === 1) { p.needs.fun = clamp(p.needs.fun - 4); snd('bad', p); } else if (C.m === 3) { p.needs.fun = clamp(p.needs.fun + 8); p._smile = G.t + 12; sparkle(p); if (D.sk) learn(p, D.sk, 6); } else p.needs.fun = clamp(p.needs.fun + 3);
}
/** what one sees of the result, and who else gets to see it */
function* coEnd(p, k, D, C, base, o) {
  const bad = C.m === 1, child = !grown(p) && p.age !== 'teen', master = coSkill(p, D) >= 7 && !child;
  let q = null;
  if (bad) coStep(p, base, null, ['groan', D.miss[1]]);
  else {
    const near = present().filter(w => w !== p && !w.svc && !w.ghost && !little(w) && !asleep(w) && roomAt(w.x, w.z) === roomAt(p.x, p.z) && playNear(p, w, 6) && !(w._cur && !w._cur.a.auto));
    q = near[0] || null; coStep(p, base, null, [D.end[0], D.end[1]]); if (q) { p.face = SIT[base] ? p.face : angTo(p, q.x, q.z); }
  }
  snd(bad ? 'bad' : 'want', p);
  let told = S.told || 0; // (a game saved in this moment must not thank twice: S is the saved p.co)
  yield* wait(p, 3.5, { tick: (dt, t) => {
    if (t < 1 || told) return; told = S.told = 1;
    if (bad) { bubble(p, pick(['😤', '🙄', '😮‍💨'])); p.needs.fun = clamp(p.needs.fun - 3); return; }
    if (q) { bubble(q, child ? '🥰' : C.m === 3 ? '👏' : '🙂'); changeRel(q, p, C.m === 3 || child ? 3 : 1.2, 1); changeRel(p, q, 2, 1); q.needs.fun = clamp(q.needs.fun + 3); }
    p._smile = G.t + 10;
  } });
  if (!p.hh || G.out) return;
  playSay(p, 'co_' + k, bad ? 0 : child ? 3 : master ? 2 : 1, null, {});
  if (!bad && D.keep && (C.m === 3 || master) && chance(.6) && coKeep(p, D.keep)) { note(`${p.first} has made something worth keeping`, '🎁', p); playOnce(p, 'keep_' + k, '🎁', 'Made something that stayed in the house'); }
  if (!bad && master && q && (p.rel[q.id]?.d || 0) > 25 && chance(.3)) { changeRel(q, p, 7, 3); bubble(q, '💝'); playOnce(q, 'gift_' + k + p.id, '💝', `${p.first} made something and gave it away just like that`); }
}
const coWrap = k => {
  const D = COURSE[k], A0 = ACTS[k]; if (!A0) return;
  const g0 = A0.gen;
  A0.gen = function* (p, o, x, A) {
    if (!big(p) && p.age !== 'toddler') return yield* g0(p, o, x, A);
    const it = g0(p, o, x, A), S = p.co?.k === k && G.t - p.co.at < 90 ? p.co : (p.co = { k, t: 0, m: 0, at: G.t });
    let r = { done: false }, base = null, prop0 = null, cur = null, moment = 0, bub = -1, quit = false;
    try {
      r = it.next();
      while (!r.done) {
        const dt = yield r.value;
        if (base && p._pose === cur) { p._pose = base; if (p._r) setProp(p._r, prop0); }
        r = it.next(dt); if (r.done) break;
        if (!D.base.includes(p._pose)) { cur = null; continue; }
        base = p._pose; prop0 = p._r?.propName || null; S.t += dt; S.at = G.t;
        const E = D.m, t = S.t; let s = null, i = 0;
        if (!S.m && t > E * .55) coMoment(p, k, D, S), moment = t;
        if (S.m && !moment) moment = t;
        if (t < Math.max(3, E * .14)) { s = D.open; i = 0; }
        else if (S.m && t - moment < Math.max(3.5, E * .12)) { s = S.m === 1 ? D.miss : S.m === 3 ? D.hit : null; i = 1; }
        else {
          // between, the usual movement, and every so often one of the others; a beginner scratches the head, a master shows off
          const len = clamp(E * .24, 4, 14), n = Math.floor(t / len), ph = t / len - n;
          if (ph < .42) { const sk = coSkill(p, D); s = !grown(p) && n % 3 === 2 ? ['cheer', D.mid[0][1], '😄'] : sk < 2 && n % 3 === 1 ? ['scratch', D.mid[0][1], '❓'] : sk >= 7 && n % 3 === 1 ? ['flourish', D.mid[0][1], '😌'] : D.mid[n % D.mid.length]; i = 2 + n; }
        }
        cur = s ? (coStep(p, base, prop0, s), p._pose) : base;
        if (s && i !== bub) { bub = i; if (i !== 1 && chance(.6)) bubble(p, s[2]); }
      }
      // the end of it, if it lasted long enough to have one and nothing else is waiting
      if (base && !p._abort && S.t > D.m * .45 && !coBusy(p) && L.objs.includes(o)) {
        if (!S.m) coMoment(p, k, D, S);
        yield* coEnd(p, k, D, S, p._on?.o.type && SIT[p._pose] ? 'sit' : base, o); // the cook has long sat down to eat
      }
      p.co = null;
    } finally { if (!r.done) { quit = true; it.return(); } if (p.co === S && !quit) p.co = null; if (p._r && cur && cur !== base) setProp(p._r, null); }
  };
};for (const k in COURSE) coWrap(k);
/* lines for the four ways it can end, in the order of the levels of playSay */
const COICON = { read: '📖', paint: '🎨', piano: '🎹', guitar: '🎸', tv: '📺', game: '🎮', chess: '♟️', toys: '🧸', pinball: '🕹️', dance: '💃', stargaze: '🔭', fish: '🎣', train: '🥊', tinker: '⚙️', meal: '🍳', dinner: '🍲', water: '🌱', pickveg: '🥕', whisk: '🍪', sew: '🧵', typewrite: '⌨️', pottery: '🏺', numbers: '🔢', crayons: '🖍️', shipkit: '⛵' };
{ playTx('cuddly'); for (const k in COURSE) playTxs['co_' + k] = Object.fromEntries(COURSE[k].tx.map((s, i) => [i, [COICON[k] + ' ' + s]])); }
