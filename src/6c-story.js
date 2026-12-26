/* ============================================================
   Stories: the people of Marrow Lane and what they do not say

   The story listens to the simulation, the simulation does not know about it.
   listen() below hooks into functions of 6-sim.js; nothing there has to change.

   In the save:
     G.cast   first name → id of the people from NEIGHBOURS
     G.myst   the riddle of the whole street: { c: { clue: day found }, end, box }
     per household (in HF, so it stays behind when the player moves on):
     G.plot   { on: running plots, done: { key: day it ended }, next, fresh, deeds, said: { deed: day it was in the leaflet } }
     G.pics   the album    { d, ic, t, w, u: small picture or '', own }
     G.chron  the chronicle { d, ic, t }
     G.post   letters       { d, f: from, t, n: unread }
     G.tale   what the player has written about the household
   A plot is { k, who: [ids], s: step, t: when, v: {…} }. What happens in it
   stands in PLOTS (6d-tales.js). A question that was open when the game was
   saved is simply asked again: a plot only moves on when somebody has chosen.
   ============================================================ */
Object.assign(HF, { plot: { on: [], done: {}, next: 0, fresh: 0, deeds: [] }, pics: [], chron: [], post: [], tale: '' });
/** calls f after the global function n has run, with its result and its arguments */
const listen = (n, f) => { const g = window[n]; window[n] = function (...a) { const r = g(...a); if (G?.plot) f(r, ...a); return r; }; };
const PLOTS = {}; // key: { w: weight, again: days until it may come back, if: () => cast or null, s: [steps] }

/* ---------- who lives on the lane: [name, people, money, how long their story waits, houses in older saves too] ---------- */
const LANE = { // tx: what one knows from the start · end: what the lane tells if nobody plays them in time
  fennel: { n: 'Fennel', who: ['Odile', 'Agnes', 'Casper', 'Willa'], $: 3400, late: 1, tx: 'Odile Fennel sets the table for five. Four people live here. Ten years ago her husband Ambrose rowed out on the pond in Linden Park to put a lantern on the water. The pond comes up to the knee. Nobody has seen him since, and nobody has seen the cash box of the Lantern Fair.', end: 'The fifth chair at the Fennels’ is taken' },
  pepper: { n: 'Pepperkorn', who: ['Gus', 'Pip'], $: 1900, tx: 'Everybody on the lane loves the jam of Gus Pepperkorn. His wife Marta invented it and took the recipe with her. Since then Gus buys it at Halfpenny Market and changes the labels at night. Pip has found the old jars and is waiting to be asked.', end: 'Gus Pepperkorn’s jam has a new label: “Not mine, but with love”' },
  moreau: { n: 'Moreau', who: ['Dario', 'Lotte'], $: 1400, tx: 'Dario Moreau has told his daughter Lotte that her mother was a famous singer who was carried off by a hot air balloon. Lotte has written a song about it. It is a good song, unfortunately. Her mother lives four doors away and can hear every rehearsal.', end: 'Lotte Moreau has changed the last verse: the balloon comes down' },
  tanaka: { n: 'Tanaka', who: ['Kenji', 'Vera', 'Hana'], $: 5200, tx: 'Kenji Tanaka lost his job six weeks ago and has not mentioned it. Every morning he puts on his suit, picks one of three umbrellas and sits in the library until five. Vera knows. She is waiting for him to say it, because then she would have to say something too.', end: 'Kenji Tanaka has told his wife where he goes on Mondays' },
  bramble: { n: 'Bramble', who: ['Beatrix', 'Barnaby'], $: 7800, tx: 'Beatrix and Barnaby Bramble have not spoken for thirty-one years. A white line runs through the house. Her side has the stove, his side has the fridge. Their mother has left the house to the one who apologises first. They both know. That is exactly the problem.', end: 'Somebody has washed the white line off the floor at the Brambles’' },
  okafor: { n: 'Okafor', who: ['Imani', 'Amara'], $: 4600, tx: 'Imani Okafor was going to marry Saga Lindqvist. Saga came to the wedding two days late, with cake. That was four years ago. Imani still watches the sky every night. Her niece Amara has noticed that the telescope does not point at the sky.', end: 'Imani Okafor’s telescope points at the sky again. It is somebody else’s turn to be watched' },
  lind: { n: 'Lindqvist', who: ['Saga', 'Otto'], $: 900, tx: 'Saga Lindqvist has a lodger. Otto Brown bakes like an angel, pays the rent in damp coins and will not go near the pond. He says he comes from abroad and cannot say from where. His moustache is not always in the same place.', end: 'Otto Brown has shaved, and half the lane has dropped its shopping' },
  thistle: { n: 'Thistle', who: ['Mina', 'Jasper', 'Nell', 'Arlo'], $: 350, late: 1, tx: 'Mina Thistle hunts the burglar of Marrow Lane. Jasper Thistle is the burglar of Marrow Lane. He says he works nights at the biscuit factory. Both come home at six in the morning, too tired to ask each other anything, and the baby has something in its mouth.', end: 'All of Marrow Lane has found its silver spoons again, in a pram' },
  apple: { n: 'Applewood', who: [], tx: 'Clara, Theo and Juno have moved into the house of Elias Quill. Clara has told Theo that Elias was a great-aunt. He was not. He was engaged to her, twice. The memorial in the garden, says Clara, is a birdbath. Juno has already met Elias. They get on well.' },
  brown: { n: 'Brown', who: ['Otto'], $: 600, only: 1 },
};
/** [who, whom, today, long term, what else: s a couple, k and k2 what the second is to the first and the other way round, m have met: 0 for ties nobody talks about] */
const TIES = [
  ['Odile', 'Casper', 60, 60, { k: 'child' }], ['Odile', 'Willa', 65, 60, { k: 'child' }], ['Casper', 'Willa', 35, 40, { k: 'sibling' }], ['Agnes', 'Odile', 5, 30, { k: 'family' }], ['Agnes', 'Casper', 45, 45, { k: 'family' }], ['Agnes', 'Willa', 50, 50, { k: 'family' }],
  ['Odile', 'Gus', 42, 38], ['Agnes', 'Gus', -25, -10], ['Casper', 'Lotte', 62, 45], ['Odile', 'Dario', 18, 8], ['Odile', 'Saga', 12, 6], ['Agnes', 'Beatrix', 35, 40], ['Willa', 'Pip', 50, 30], ['Willa', 'Hana', 30, 20],
  ['Agnes', 'Otto', 0, 60, { k: 'child', k2: 'parent', m: 0 }], ['Casper', 'Otto', 0, 20, { k: 'parent', k2: 'child', m: 0 }], ['Willa', 'Otto', 0, 10, { k: 'parent', k2: 'child', m: 0 }], ['Odile', 'Otto', 0, 50, { m: 0 }],
  ['Gus', 'Pip', 70, 65, { k: 'child' }], ['Gus', 'Beatrix', 20, 15], ['Gus', 'Kenji', 40, 38], ['Pip', 'Hana', 25, 15],
  ['Dario', 'Lotte', 55, 55, { k: 'child' }], ['Dario', 'Vera', -30, 25], ['Dario', 'Saga', 38, 20], ['Lotte', 'Vera', 0, 5, { k: 'parent', k2: 'child', m: 0 }], ['Lotte', 'Hana', 10, 5, { k: 'sibling', m: 0 }], ['Lotte', 'Amara', 40, 30],
  ['Kenji', 'Vera', 25, 55, { s: 'married' }], ['Kenji', 'Hana', 55, 60, { k: 'child' }], ['Vera', 'Hana', 55, 55, { k: 'child' }], ['Kenji', 'Barnaby', 30, 25],
  ['Beatrix', 'Barnaby', -60, 45, { k: 'sibling' }], ['Beatrix', 'Imani', 15, 10], ['Beatrix', 'Otto', 20, 12],
  ['Imani', 'Amara', 55, 45, { k: 'family' }], ['Imani', 'Saga', -20, 68], ['Imani', 'Mina', 30, 20],
  ['Saga', 'Otto', 55, 45], ['Saga', 'Jasper', 28, 20],
  ['Mina', 'Jasper', 55, 60, { s: 'married' }], ['Mina', 'Nell', 65, 55, { k: 'child' }], ['Mina', 'Arlo', 70, 50, { k: 'child' }], ['Jasper', 'Nell', 70, 55, { k: 'child' }], ['Jasper', 'Arlo', 70, 50, { k: 'child' }], ['Nell', 'Arlo', 40, 30, { k: 'sibling' }], ['Mina', 'Kenji', 10, 5],
];
/** people who are gone, and whose family tree they stand in: child is their son or daughter, wed whom they were married to */
const GONE = [
  { first: 'Ambrose', last: 'Fennel', g: 'm', age: 'adult', key: 'amb', wed: 'Odile', child: ['Casper', 'Willa'], par: ['Agnes', 'hec'], look: { skin: 2, hair: 'curly', hairc: 3, eyes: 2, top: 'shirt', topc: 1, bottom: 'trousers', botc: 6, fw: .62, jaw: .7, nose: .85 } },
  { first: 'Hector', last: 'Fennel', g: 'm', age: 'elder', key: 'hec', wed: 'Agnes', child: [], look: { skin: 2, hair: 'receding', hairc: 7, eyes: 2, top: 'suit', topc: 10, bottom: 'trousers', botc: 6, fw: .6, jaw: .8, nose: .9, beard: 3 } },
  { first: 'Marta', last: 'Pepperkorn', g: 'f', age: 'adult', key: 'marta', wed: 'Gus', child: ['Pip'], look: { skin: 4, hair: 'curly', hairc: 1, eyes: 4, top: 'dress', topc: 3, bottom: 'skirt', botc: 7, fw: .5, jaw: .4, nose: .3 } },
  { first: 'Hortensia', last: 'Bramble', g: 'f', age: 'elder', key: 'hort', child: ['Beatrix', 'Barnaby'], look: { skin: 1, hair: 'bun', hairc: 7, eyes: 2, top: 'dress', topc: 11, bottom: 'skirt', botc: 11, fw: .5, jaw: .6, nose: .7, glasses: 2 } },
];
/** what they remember: [who, icon, text, proud?, the clue in it] */
const ONCE = [
  ['Odile', '🏮', 'Waited at the pond until the last lantern went out', 0], ['Odile', '🥖', 'Took over the bakery the day after, because of the rolls', 1], ['Odile', '🍓', 'Was given the first jar of jam by Gus', 1], ['Odile', '💒', 'Married Ambrose, who had lost the rings', 1],
  ['Agnes', '🫙', 'Hides ten postcards in the biscuit tin', 0, 'tin'], ['Agnes', '🧂', 'Told Odile at the wedding that the soup was thin', 0], ['Agnes', '🎖️', 'Won the plum cake prize four times, once fairly', 1],
  ['Casper', '🥁', 'Learned the drums so as not to have to talk', 1], ['Casper', '🏮', 'Held the torch when Father rowed out', 0], ['Willa', '📏', 'Measured the pond: forty-eight centimetres', 1, 'deep'], ['Willa', '🎂', 'Wished for a father, and got a bicycle', 0],
  ['Gus', '🕯️', 'Said goodbye to Marta, and to the recipe', 0], ['Gus', '🌙', 'Changed forty labels in one night', 0], ['Gus', '🍓', 'Won the golden spoon with somebody else’s jam', 0], ['Pip', '🐌', 'Lost a race to a snail called Kevin', 1], ['Pip', '🫙', 'Found the old jars behind the shed', 0],
  ['Dario', '🎈', 'Invented a balloon because the truth was too short', 0], ['Dario', '🎸', 'Played for Vera until her window opened', 1], ['Dario', '📓', 'Wrote two names on one evening', 0], ['Lotte', '🎶', 'Wrote “The Balloon Song” in one night', 1], ['Lotte', '🎈', 'Has never once been told which balloon', 0],
  ['Kenji', '📉', 'Lost the job and took the umbrella home', 0], ['Kenji', '🧮', 'Wrote down $8,000 as water damage', 0, 'book'], ['Kenji', '📚', 'Read everything in the library up to the letter H', 1], ['Vera', '🎸', 'Left a guitar player and a very small girl', 0], ['Vera', '🥪', 'Makes a sandwich every day for an office that is not there', 0], ['Vera', '🩺', 'Saved the mayor from a fishbone', 1], ['Hana', '🅰️', 'Straight As since the second week of school', 1], ['Hana', '☂️', 'Followed Father to work. It was the library', 0],
  ['Beatrix', '🎂', 'Did not get the last piece of plum cake', 0], ['Beatrix', '🌙', 'Fair night, three o’clock: saw a wet man with a sack', 1, 'wet'], ['Beatrix', '🖌️', 'Painted a white line through the living room', 0], ['Barnaby', '🎂', 'Did not eat the last piece of plum cake', 0], ['Barnaby', '♟️', 'Has been playing one game of chess against himself since spring', 1], ['Barnaby', '🐦', 'Taught a pigeon to say “well”', 1],
  ['Imani', '🍰', 'Ate a wedding cake alone', 0], ['Imani', '🔭', 'Fair night: heard a splash, and a man swearing in shallow water', 1, 'log'], ['Imani', '☄️', 'Named a comet after somebody who is always late', 0], ['Amara', '📓', 'Read the notebook next to the telescope', 0], ['Amara', '🐋', 'Got a postcard from her mother and forty whales', 1],
  ['Saga', '💒', 'Was two days late for the wedding of her life', 0], ['Saga', '🪙', 'Has a lodger who pays in damp coins', 1, 'coins'], ['Saga', '🏄', 'Surfed down the escalator at Halfpenny Market', 1], ['Otto', '🥸', 'Bought a moustache, second-hand', 0], ['Otto', '🍰', 'Bakes an almond cake with one burnt edge', 1, 'cake'], ['Otto', '✉️', 'Meant to go back on Monday', 0],
  ['Mina', '🧶', 'Ran out of red string', 1], ['Mina', '🧤', 'Found one glove of the burglar', 1], ['Jasper', '🪙', 'Stole a sack of wet coins and took it back', 0, 'coins'], ['Jasper', '🍪', 'Has never seen the biscuit factory from the inside', 0], ['Jasper', '👶', 'Held Nell before anybody else', 1],
];
/** six pieces of one night. Four of them are enough */
const CLUES = {
  tin: ['🫙', 'Agnes Fennel gets a postcard every year. “The weather is fine. Do not wait with dinner.” The postmark is always Marrow Lane.'], deep: ['📏', 'Willa Fennel has measured the pond. It is forty-eight centimetres deep. Nobody drowns in that by accident.'],
  book: ['🧮', 'Kenji Tanaka kept the books of the Lantern Fair. The cash box with $8,000 went into the pond. He wrote it down as “water damage”.'], wet: ['🌙', 'On the night of the fair, at three o’clock, Beatrix Bramble saw a wet man with a sack go into the Lindqvist house. She did not greet him.'],
  log: ['🔭', 'Imani Okafor’s notebook for that night: “Light on the pond. Splash. A man swearing, water up to his knees.”'], coins: ['🪙', 'Saga Lindqvist’s lodger pays his rent in damp coins. They are stamped “Lantern Fair”.'],
  cake: ['🍰', 'Otto Brown bakes an almond cake with one burnt edge. Only one man has ever burnt it on that side.'], boat: ['🛶', 'Elias Quill only lent the man his rowing boat. He would like it back.'],
};
const HOLDS = { Agnes: 'tin', Casper: 'tin', Willa: 'deep', Kenji: 'book', Vera: 'book', Hana: 'book', Beatrix: 'wet', Barnaby: 'wet', Imani: 'log', Amara: 'log', Saga: 'coins', Jasper: 'coins', Mina: 'coins', Otto: 'cake', Gus: 'cake' }; // who knows what

const lane1 = n => byId(G.cast?.[n]), laneName = p => Object.keys(G.cast || {}).find(n => G.cast[n] === p.id);
const tuple = (a, b, d, l) => { for (const R of [rel(a, b), rel(b, a)]) { R.d = d; R.l = l; } };
/** puts the households on the lane that are not there yet: all of them in a new game, some in an older one */
function settleTown() {
  if (G.lane) return; G.lane = 1; G.myst = { c: {} }; G.cast = {}; const fresh = !towns().length, T = {};
  for (const n of NEIGHBOURS) { const p = G.people.find(p => p.first === n.first && p.last === n.last && !p.hh); if (p) G.cast[n.first] = p.id; } let wait = 16;
  for (const k in LANE) {
    const H = LANE[k]; if (!H.who.length || (fresh ? H.only : !(H.late || H.only)) || H.who.some(n => G.cast[n])) continue;
    const l = H.who.map(f => { const n = NEIGHBOURS.find(n => n.first === f), p = mkPerson({ ...n, look: { glasses: 0, beard: 0, shoe: pick([9, 10, 11]), ...n.look } }); p.away = { k: 'off' }; if (n.work) p.job = { t: n.work[0], level: n.work[1], perf: 20 }; initRun(p); G.people.push(p); G.cast[f] = p.id; return p; });
    const h = addHome(H.n, l, { money: H.$ }); h.k = fresh && HOUSES[k + '2'] ? k + '2' : HOUSES[k] ? k : 'studio'; h.tale = k; h.wait = (day() || 0) + (wait += 3);
  }
  const C = lane1, near = n => Object.values(LANE).some(H => H.who.includes(n) && (fresh || H.late || H.only));
  for (const [a, b, d, l, x = {}] of TIES) { const p = C(a), q = C(b); if (!p || !q || !fresh && !(near(a) && near(b))) continue; tuple(p, q, d, l); if (x.m !== 0) rel(p, q).met = rel(q, p).met = 1; if (x.k) setKin(p, q, x.k, x.k2 || { child: 'parent', sibling: 'sibling' }[x.k] || 'family'); if (x.s) { rel(p, q).s = rel(q, p).s = x.s; p.wed.push(q.id); q.wed.push(p.id); p.kissed.push(q.id); q.kissed.push(p.id); } if (x.k === 'child' && x.m !== 0) q.parents.push(p.id); }
  for (const D of GONE) { if (!D.child.concat(D.wed || []).some(n => near(n) && C(n))) continue; const id = T[D.key] = G.nid++, w = C(D.wed); G.tree[id] = { id, first: D.first, last: D.last, g: D.g, age: D.age, look: fullLook(D.look), parents: [], wed: w ? [w.id] : [], born: -99, died: -30, nice: 7 }; if (w) w.wed.push(id); for (const c of D.child) C(c)?.parents.push(id); }
  for (const D of GONE) if (T[D.key]) for (const q of D.par || []) G.tree[T[D.key]].parents.push(T[q] || C(q)?.id); G.myst.amb = T.amb;
  for (const [n, ic, tx, good, k] of ONCE) { const p = C(n); if (p && (fresh || near(n))) p.mem.push({ day: 0, ic, tx, good, ...(k ? { k } : {}) }); }
  if (fam().some(p => p.first === 'Clara') && fam().some(p => p.first === 'Theo') && G.fam === 'Applewood') quill();
}
/** Elias Quill, who is not a birdbath */
function quill() {
  const id = G.nid++, clara = fam().find(p => p.first === 'Clara'); G.tree[id] = { id, first: 'Elias', last: 'Quill', g: 'm', age: 'adult', look: fullLook({ skin: 0, hair: 'side part', hairc: 1, eyes: 2, top: 'suit', topc: 7, bottom: 'trousers', botc: 11, fw: .3, jaw: .5, nose: .6, glasses: 1, beard: 4 }), parents: [], wed: [], born: -60, died: -30, nice: 9, was: [[0, '💍', 'Was engaged twice, both times to the same woman'], [0, '🏡', 'Left the house to somebody who calls his grave a birdbath'], [0, '💃', 'Is still waiting for a dance']] }; G.myst.elias = id;
  const c = [[4, 13], [4, 14], [3, 12], [4, 11], [2, 13], [1, 13], [1, 11]].find(c => canPlace('urn', c[0], c[1], 0) && !(L.fence && !L.fence[wk('h', c[0], LD)])); /* beside the drive, where the fence is open, not on it */ if (c) L.objs.push({ id: L.nid++, type: 'urn', x: c[0], z: c[1], r: 0, c: 0, name: full(G.tree[id]), who: id });
  clara.mem.push({ day: 0, ic: '💍', tx: 'Was engaged to Elias Quill, twice', good: 1 }, { day: 0, ic: '🕯️', tx: 'Inherited a house and called it a great-aunt', good: 0 }); fam().find(p => p.first === 'Theo').mem.push({ day: 0, ic: '📝', tx: 'Walked out of the office and started a novel', good: 0 }); fam().find(p => p.first === 'Juno')?.mem.push({ day: 0, ic: '👻', tx: 'Met somebody nice in the garden. He is see-through', good: 1 });
}
listen('fillDefaults', () => { shots.length = 0; settleTown(); });

/* ---------- telling: small tools for the plots ---------- */
/** what two people think of each other changes, without anybody waving a plus sign about */
function feel(a, b, d, l = d / 2) { for (const [p, q] of [[a, b], [b, a]]) { const R = rel(p, q), k = takes(p, q, d); R.d = clamp(R.d + d * k); R.l = clamp(R.l + l * k); R.met = 1; } }
const wag = tx => news(tx, '🗞️'), lift1 = (p, n) => { p.aspS = clamp(p.aspS + n); p.needs.fun = clamp(p.needs.fun + n * 1.5); }, bigs = () => fam().filter(p => big(p)), adultsHome = () => fam().filter(p => grown(p) && !p.away);
/** the plot x goes on with this step, in so many days */
const on = (x, step, days) => { x.nx = 1; x.s = step; x.t = G.t + days * 1440; };
/** days until the next Monday morning */
const monday = () => { let d = Math.floor(G.t / 1440 + .8); while ((d + 5) % 7) d++; return d + .37 - G.t / 1440; };
function letterFrom(from, t) { G.post.unshift({ d: day() + 1, f: from, t, n: 1 }); G.post.length = Math.min(G.post.length, 24); note(from ? `A letter from ${from} is in the mailbox` : 'A letter without a sender is in the mailbox', '📬'); }
/** the generation of a person, counted from those who were there at the start; ancestors nobody has met do not count */
/** how many generations after those who moved in here first. Whoever is born into two of them belongs to the older one */
const bloodline = (p, n = 0) => G.st.root?.includes(p.id) ? 1 : 1 + Math.min(...p.parents.map(i => info(i)).filter(q => q && n < 9).map(q => bloodline(q, n + 1)));
function chronicle(ic, t) { if (G.chron.some(e => e.t === t && e.d > day() - 40)) return; G.chron.unshift({ d: day() + 1, ic, t, g: Math.max(G.chron[0]?.g || 1, ...fam().filter(grown).map(p => bloodline(p)).filter(isFinite)) }); G.chron.length = Math.min(G.chron.length, 120); }
/** somebody has told us a piece of the riddle */
function clue(k, by) { const M = G.myst; if (!M || M.c[k] || M.end) return false; M.c[k] = day() + 1; const n = Object.keys(M.c).length; note(by ? `${by.first} knows something about the night of the fair. It is in the family book` : 'Something about the night of the fair. It is in the family book', '🧩', by); snd('want'); if (n === 1) chronicle('🧩', 'Heard of Ambrose Fennel for the first time'); return true; }
/** Otto Brown takes off the moustache. how: 'home' he goes back to Odile, 'own' he stays where he is, under his own name */
function homecoming(how) {
  const o = lane1('Otto'), w = lane1('Odile'), M = G.myst; if (M.end) return; M.end = how; if (!o) return; const amb = G.tree[M.amb]; o.first = 'Ambrose'; o.last = 'Fennel'; Object.assign(o.look, { beard: 0, glasses: 0, hairc: 3 }); o._pic = null; if (o._r) freshRig(o); o.bio = 'Was gone for ten years. Has brought rolls.';
  if (amb) { for (const p of [...G.people, ...Object.values(G.tree)]) for (const k of ['parents', 'wed']) p[k] = (p[k] || []).map(i => i === amb.id ? o.id : i); o.parents = amb.parents; if (w) o.wed = [w.id, ...o.wed.filter(i => i !== w.id)]; delete G.tree[amb.id]; G._kin = null; }
  for (const n of ['Odile', 'Agnes', 'Casper', 'Willa']) { const p = lane1(n); if (p) { rel(p, o).met = rel(o, p).met = 1; if (how === 'home') feel(p, o, n === 'Casper' ? 5 : 30, 10); } }
  if (how === 'home' && w) { const z = partnerOf(o); if (z && z !== w && z.hid !== w.hid) breakUp(o, z); if (!partnerOf(w) && !partnerOf(o)) rel(w, o).s = rel(o, w).s = 'married'; if (w.hh !== o.hh || w.hid !== o.hid) { if (w.hh) { if (famNext() < 8) moveIn(o); } else if (!o.hh || fam().length > 1 && fam().some(q => q !== o && grown(q))) { if (o.hh) { stopAll(o); o.hh = false; goHome(o); if (G.sel === o.id) G.sel = fam()[0].id; } o.hid = w.hid; if (atHome(o)) o.visit = null; } } }
  news(how === 'home' ? 'Ambrose Fennel is back. He was four doors away the whole time' : 'Otto Brown is Ambrose Fennel. He says he is sorry about the lanterns', '🏮'); chronicle('🏮', 'Ambrose Fennel was found, dry'); ui('all');
}

/* ---------- one thing at a time ---------- */
const running = k => G.plot.on.some(x => x.k === k), rested1 = (k, n) => !(G.plot.done[k] > day() - n);
function startPlot(k, who, t = G.t, v = {}) { const x = { k, who: who.map(p => p.id ?? p), s: 0, t, v }; x.h = roofs(x); G.plot.on.push(x); return x; }
/** who of them lives in this house (1), elsewhere (0) or no longer (2): a story ends when that changes, only a will waits for it */
const roofs = x => x.who.map(i => byId(i) ? byId(i).hh ? 1 : 0 : 2).join(''), moved = x => x.k !== 'will' && (!byId(x.who[0])?.hh || !PLOTS[x.k].own && !!x.h && x.h !== roofs(x));
function closePlot(x) { G.plot.on = G.plot.on.filter(q => q !== x); G.plot.done[x.k] = day(); }
/** puts a step of a plot on the table */
function tellPlot(x) {
  const K = PLOTS[x.k], who = x.who.map(i => K?.dead ? info(i) : byId(i)); if (!K || who.some(p => !p) || moved(x)) { closePlot(x); return false; }
  const q = K.s[x.s]?.(who, x); if (!q) { closePlot(x); return false; } G.plot.next = G.t + rnd(560, 900); const l = (q.who || who).filter(p => p && p.look), body = () => { const e = el('div', 'cast', faces(l.slice(0, 5))); return e; };
  dialog({ ic: q.ic, title: q.t, ask: ['plot', x.k], text: q.tx, body: body(), esc: false, buttons: q.o.map(([n, f, ok]) => [n, () => { x.nx = 0; const r = f ? f() : ''; if (!x.nx) closePlot(x); delete x.nx; ui('all'); if (r) dialog({ ic: q.ic, title: q.t, text: r, body: body(), buttons: [['Go on', NIL]] }); }, 'tell', ok]) }); snd('mail'); return true;
}
/** was the player told this one lately, in another house? */
const elsewhere = k => G.homes.some(h => h.id !== G.home && (h.st?.plot?.done[k] > day() - 14 || h.st?.plot?.on.some(x => x.k === k)));
/** a new plot that fits what is going on. The household's own story comes first */
function newPlot() {
  const P = G.plot, c = []; if (P.on.length > 3) return null; for (const k in PLOTS) { const K = PLOTS[k]; if (running(k) || P.done[k] != null && !(K.again && rested1(k, K.again)) || !K.own && (G.t < P.fresh || elsewhere(k))) continue; let who; try { who = K.if(); } catch (e) { console.error(k, e); } if (who) c.push([K.own ? 9 : rnd() ** (1 / K.w), k, who]); }
  c.sort((a, b) => b[0] - a[0]); if (!c.length) return null; const [, k, who] = c[0]; if (!PLOTS[k].own) P.fresh = G.t + rnd(1.3, 2.4) * 1440; return startPlot(k, who);
}
/** once an hour: is somebody at home and awake, and is it time? */
function storyTime(H) {
  const P = G.plot; if (G.out || G.trip || G.event || modal || $('#pie') || H < 9 || H > 20 || G.t < P.next || P.next && H < 19 && chance(.6) || !fam().some(p => big(p) && !p.away && !asleep(p)) || fam().some(p => p._dying)) return;
  if (!P.next) { P.next = G.t + (ownTale() ? 0 : 900); P.fresh = Math.max(P.fresh, G.t + 1000); if (P.next > G.t) return; }
  for (let i = 0; i < 4; i++) { const x = P.on.filter(x => G.t >= x.t && !(byId(x.who[0])?.hh && byId(x.who[0]).away)).sort((a, b) => a.t - b.t)[0] || newPlot(); if (!x) return; if (tellPlot(x)) return; }
}
/** the story of the household that is being played, if it has one: key of LANE */
const ownTale = () => { const h = G.homes.find(h => h.id === G.home); return h?.tale || (G.myst?.elias && G.home === 1 ? 'apple' : null); };

/* ---------- deeds: what people did, and who might hear of it ---------- */
const deed = (k, who, n = 24) => { const l = G.plot.deeds; if (l[0]?.k === k && l[0].t > G.t - 60) return; l.unshift({ k, who, t: G.t }); l.length = Math.min(l.length, n); };
const recent = (k, days) => G.plot.deeds.find(d => d.k === k && d.t > G.t - days * 1440);
const SHAME = { accident: ['💦', 'An unfortunate accident'], faint: ['😵', 'Fell asleep on the floor'], demoted: ['📉', 'Was sent one step down at work'], badgrade: ['📝', 'Brought home a grade nobody framed'], repo: ['📦', 'The bailiff took something'] };
listen('ev', (_, p, k, a) => {
  if (k === 'soc:old' || k === 'soc:secret' || k === 'soc:gossip') { const q = byId(a); if (q && p._oldT !== G.t) { q._oldT = G.t; oldTimes(p, q, k); } }
  if (!p.hh || little(p)) return; if (k === 'soc:kiss' || k === 'soc:flirt' || k === 'soc:serenade') { const c = partnerOf(p), q = byId(a); if (c && q && c !== q) deed('affair', [p.id, q.id, c.id]); }
  if (SHAME[k] && k !== 'accident' && !p.mem.some(m => m.ic === SHAME[k][0] && m.day > day() - 2)) remember(p, ...SHAME[k], 0); if (LEAFLET[k] || SHAME[k]) deed(k, [p.id]); const M = MOMENTS[k]; if (M) M(p, a);
});
/** two people talk about the past: a memory changes hands, and sometimes a clue */
function oldTimes(p, q, k) {
  const a = p.hh ? p : q.hh ? q : null, b = a === p ? q : p; if (!a) return; const n = laneName(b), h = HOLDS[n]; if (h && !b.hh && rel(b, a).d > (k === 'soc:gossip' ? 12 : 22) && chance(k === 'soc:secret' ? .45 : .22)) clue(h, b);
  if (k !== 'soc:old') return; const l = q.mem.filter(m => (!m.k || G.myst.c[m.k]) && !m.tx.includes(p.first)), m = pick(l.slice(0, 14)); if (!m) return; if (m.good) { lift1(q, 3); lift1(p, 2); } else if (!m.said) { m.said = 1; q.needs.social = clamp(q.needs.social + 15); feel(p, q, 3, 4); if (chance(.25) && q.hh !== p.hh) deed('told', [q.id, p.id]); }
  const R = rel(p, q); if (!(R.old > G.t - 1440)) { R.old = G.t; note(m.good ? `${q.first} tells ${p.first} with some pride: ${m.tx}` : `${q.first} tells ${p.first} what still hurts: ${m.tx}`, m.ic, q); } bubble(q, m.ic);
}
SOCIAL.old = { n: 'Talk about old times', ic: '📜', cat: 'Friendly', base: 22, up: [6, 4], down: [-4, 0], dur: 16, min: 15, b: ['📜', '🕰️', '💭'] };
WANTS.push(['soc:old', q => `Talk with ${q} about old times`, '📜', 500, { family: 3, knowledge: 3, popularity: 1, growup: 1 }, p => names(others(p, q => rel(p, q).l >= 10))], ['soc:sorry', q => `Make peace with ${q}`, '🕊️', 1100, { family: 4, popularity: 4, growup: 2 }, p => names(others(p, q => rel(p, q).d < -5))]);
/** what went wrong before is feared more, what went well is wanted again: [memory, fear or want] */
const SORE = { '🔥': 'fire', '💦': 'accident', '😵': 'faint', '💔': 'breakup', '📉': 'fired', '🎭': 'burgled', '👻': 'haunted', '🥀': 'baddate' }, SWEET = { '🎉': 'party', '🌹': 'date', '🧺': 'outing', '📈': 'promo', '📚': 'do:read', '☄️': 'do:stargaze', '🤝': 'friend' };
listen('rollWants', (_, p) => {
  if (!p.hh) return; const late = m => m.day > day() - 12, bad = p.mem.find(m => !m.good && SORE[m.ic] && late(m)), good = p.mem.find(m => m.good && SWEET[m.ic] && late(m));
  if (bad && chance(.6)) { const F = FEARS.find(f => f[0] === SORE[bad.ic]), l = F?.[4](p) || [], old = p.fears.find(f => f.k === F?.[0]); if (l.length && !(p.faced?.[F[0]] > day() - 12)) { const a = pick(l), f = old || { k: F[0], a, tx: F[1](labelArg(a)), ic: F[2] }; f.pt = Math.round(F[3] * 1.4 / 100) * 100; if (!old) { p.fears.pop(); p.fears.push(f); } } }
  if (good && chance(.35)) { const W = WANTS.find(w => w[0] === SWEET[good.ic]), l = W?.[5](p) || [], i = p.wants.findIndex(w => !w.lock); if (l.length && i >= 0 && !p.wants.some(w => w.k === W[0]) && p.wd?.[W[0]] !== day()) { const a = pick(l); p.wants[i] = { k: W[0], a, tx: W[1](labelArg(a)), ic: W[2], pt: typeof W[3] === 'function' ? W[3](p, a) : W[3] }; } }
});

/* ---------- the street leaflet: every other day a line about what really happened ---------- */
const LEAFLET = {
  fire: (p, f) => [`The kitchen of the ${f} family is open again, chiefly at the top`, `The ${f} family asks us to say that it was the oven’s idea`], party: (p, f) => [`The party at the ${f} house is over. We counted the shoes, one is left`, `There was dancing at the ${f} house. The hedge has not recovered`], fired: p => [`${p.first} has a lot of time now, and a good pair of shoes`], promo: p => [`${p.first} has been promoted and was seen carrying the same bag as before, only higher`],
  burgled: (p, f) => [`The burglar thanks the ${f} family for the open window`], marry: p => [`${p.first} got married. The rice was cooked, by mistake`], breakup: p => [`${p.first} is single again and has bought a very small saucepan`], baby: (p, f) => [`There is a baby at the ${f} house. It has already complained about the street`], ghost: (p, f) => [`At the ${f} house the lights were on at midnight. Nobody was holding them`], baddate: p => [`${p.first} was seen alone with two desserts`],
  accident: p => [`${p.first} did not quite make it, and we are not going to say where`], faint: p => [`${p.first} fell asleep standing up. The street clapped`], demoted: p => [`${p.first} now works closer to the exit`], repo: (p, f) => [`The ${f} family now has more room, says the bailiff`],
};
function leaflet() { const P = G.plot, S = P.said = P.said || {}, d = P.deeds.find(d => LEAFLET[d.k] && !(S[d.k] > day() - 12) && d.t > G.t - 2880), p = d && info(d.who[0]); if (!p) return; S[d.k] = day(); const t = pick(LEAFLET[d.k](p, G.fam)); wag(t); note(t, '🗞️'); } // the headline itself, not that there is one

/* ---------- the album takes its own pictures ---------- */
const PIC_ROOM = 170000, shots = []; let lens2 = null; // letters all the pictures of a save may take up together
/** a small picture of these people as they are standing there now, from the front if no wall is in the way */
function snapOf(l) {
  l = l.filter(p => p && !p.away && p._r); l = l.filter(p => dist(p, l[0]) < 3.2); if (!l.length || !['live', 'buy', 'build'].includes(mode)) return ''; for (const p of l) if (p._r.raw) sewNew(p, null, 1); if (l.some(p => Math.hypot(p._r.g.position.x - p.x, p._r.g.position.z - p.z) > 1.5)) { frameNo++; for (const p of l) bodyTo(p, 1); }
  const X = l.reduce((s, p) => s + p._r.g.position.x, 0) / l.length, Z = l.reduce((s, p) => s + p._r.g.position.z, 0) / l.length, wide = Math.max(...l.map(p => Math.hypot(p._r.g.position.x - X, p._r.g.position.z - Z))), [p, q] = l, side = q && Math.cos(p.face - q.face) < .3 ? Math.atan2(q._r.g.position.x - p._r.g.position.x, q._r.g.position.z - p._r.g.position.z) + Math.PI / 2 : p.face, tall = l.reduce((s, p) => s + (p._r.lay > .5 ? .7 : p._r.P.tall), 0) / l.length, y = tall * .58; lens2 = lens2 || new THREE.PerspectiveCamera(30, 1, .1, 200);
  lens2.aspect = innerWidth / innerHeight; const d = (tall * .95 + .35 + wide * 1.1) / Math.tan(Math.PI / 12) * .62, u = .36, open1 = a => { for (let s = .3, x = Math.floor(X), z = Math.floor(Z); s < d * Math.cos(u) && y + s * Math.tan(u) < 2.7; s += .12) { const i = Math.floor(X + Math.sin(a) * s), j = Math.floor(Z + Math.cos(a) * s); if (i !== x && L.walls[wk('v', Math.max(i, x), z)] || j !== z && L.walls[wk('h', i, Math.max(j, z))]) return false; x = i; z = j; } return true; }, a = [side + .35, side - .35, side + .8, side - .8, side + Math.PI - .35, side + Math.PI + .35].find(open1) ?? cam.yaw; const wy = wyOf(Z), wz = wzOf(Z), old = seen, high = lvl(Z) > topSeen(); if (high) showStorey(lvl(Z)); lens2.position.set(X + Math.sin(a) * Math.cos(u) * d, wy + y + Math.sin(u) * d, wz + Math.cos(a) * Math.cos(u) * d); lens2.lookAt(X, wy + y, wz); lens2.updateProjectionMatrix(); const pic = expose(lens2, (hour() < 6 || hour() > 20) && !roomAt(X, Z) ? 2.3 : 1.08); if (high) showStorey(old); return pic;
}
/** what a camera sees, 256 by 170, as text. flash: how much brighter than on the screen */
function expose(c, flash = 1) {
  const h = heart.visible, R = heart.userData.ring, v = R.visible; heart.visible = R.visible = false; renderFrame(scene, c, exposure * flash); heart.visible = h; R.visible = v; const o = document.createElement('canvas'), W = canvas3d.width, H = canvas3d.height, w = Math.min(W, H * 1.5), k = w / 1.5; o.width = 256; o.height = 170; o.getContext('2d').drawImage(canvas3d, (W - w) / 2, (H - k) / 2, w, k, 0, 0, 256, 170);
  let u = o.toDataURL('image/webp', .62); if (!u.startsWith('data:image/webp')) u = o.toDataURL('image/jpeg', .55); return u.length < 26000 ? u : '';
}
const allPics = () => G.homes.flatMap(h => h.id === G.home ? G.pics : h.st?.pics || []);
/** into the album: u a picture as a data address or '', w how much it matters: 1 a nice day, 3 a life changes, 5 taken by hand */
function keepPic(u, t, ic, w = 2) {
  G.pics.unshift({ d: day() + 1, ic, t, w, u }); let n = allPics().reduce((s, p) => s + p.u.length, 0);
  while (n > PIC_ROOM) { const o = allPics().filter(p => p.u && p !== G.pics[0]).sort((a, b) => a.w + (a.own ? 2 : 0) - b.w - (b.own ? 2 : 0) || a.d - b.d)[0]; if (!o) break; n -= o.u.length; o.u = ''; } // the caption stays
  while (G.pics.length > 60) { const i = G.pics.findLastIndex(p => p.w < 3 && !p.own); G.pics.splice(i < 0 ? G.pics.length - 1 : i, 1); }
}
/** the player's camera puts its picture into the album with this */
function snapAlbum(t) { const u = expose(camera); if (u) keepPic(u, t, '📷', 5); ui('panel'); }
/** remembers a moment. Few and good ones: small moments wait until the album has been left alone for a while */
function moment(ic, t, who, w = 2, line, later = 0) { if (line) chronicle(ic, line === true ? t : line); if (ic !== '👶' && (shots.some(s => s.t === t) || G.pics.some(p => p.t === t)) || G._pic > G.t - (w < 3 ? 1000 : w < 4 ? 90 : 0)) return; G._pic = G.t; shots.push({ ic, t, who: who.filter(Boolean).map(p => p.id), w, at: G.t + later }); }
listen('tick', () => { if (G._hello && !modal) { G._hello = 0; if (ownTale()) openTale(ownTale()); } const i = shots.findIndex(s => G.t >= s.at); if (i < 0) return; const s = shots.splice(i, 1)[0], l = s.who.map(byId).filter(Boolean); let u = ''; try { u = snapOf(l); } catch (e) { console.error('album', e); } if (!u && s.w > 2 && (s.n = (s.n || 0) + 1) < 12) { s.at = G.t + 45; shots.push(s); return; } if (u || s.w > 2) { keepPic(u, s.t, s.ic, s.w); ui('panel'); } });
/** what is worth a picture, and what is worth a line in the chronicle */
const MOMENTS = {
  firstkiss: p => { const q = byId(p.kissed.at(-1)); if (q) moment('💋', `${p.first} and ${q.first}, and the neighbours’ curtains`, [p, q], 3); }, engage: (p, a) => { const q = byId(a); if (q && p.id < a) moment('💍', `${p.first} and ${q.first}, on one knee and quite pale`, [p, q], 3, `${p.first} and ${q.first} got engaged`); },
  marry: (p, a) => { const q = byId(a); if (q && (p.id < a || !q.hh)) moment('💒', `${p.first} and ${q.first}, married and slightly crushed`, [p, q], 4, `${p.first} and ${q.first} got married`); },
  baby: p => { const k = kidsOf(p).at(-1); if (k && G._babe !== k.id) { G._babe = k.id; moment('👶', 'One minute old, and already in charge', [k, p], 4, null, 12); } }, fire: p => moment('🔥', `${p.first} and the dinner`, [p], 3, 'The kitchen burned'), burgled: () => chronicle('🎭', 'The house was burgled'),
  party: p => moment('🎉', `${p.first}, long after the crisps ran out`, [p, ...present().filter(q => q !== p && dist(p, q) < 4)].slice(0, 4), 2, p.id === moment.E?.host && moment.E.k !== 'wedding' && !isYear(moment.E.k) && `${p.first} gave a party people still talk about`), date: p => moment('🌹', `${p.first} on a very good evening`, [p, ...present().filter(q => q !== p && dist(p, q) < 3)].slice(0, 2), 2), ghost: p => moment('👻', `${p.first} and somebody who is not there`, [p], 2, 'Somebody who is no longer here walked through the house at night'),
  promo: p => { if (p.job?.level > 3) moment('📈', `${p.first}, one floor higher`, [p], 1, p.job.level > 8 ? `${p.first} reached the top at work` : null); }, fired: p => chronicle('📉', `${p.first} lost the job`), accident: p => moment('💦', `${p.first}. No questions, please`, [p], 2), faint: p => moment('😵', `${p.first}, resting ${their(p)} eyes`, [p], 2), 'do:fish': p => moment('🎣', `${p.first} and a fish. It was bigger`, [p], 1), grandchild: p => chronicle('👶', `${p.first} became a grandparent`),
};
listen('growUp', (_, p) => { if (p.hh) moment('🎂', { toddler: `${p.first} can stand now. The vases have moved up`, child: `${p.first} has teeth and opinions`, teen: `${p.first}, who is too old for photographs`, adult: `${p.first}, grown up, allegedly`, elder: `${p.first}, now with a cushion of ${p.g === 'f' ? 'her' : 'his'} own` }[p.age], [p], 3, { toddler: `${p.first} turned into a toddler`, child: `${p.first} turned into a child`, teen: `${p.first} turned into a teenager`, adult: `${p.first} turned into an adult`, elder: `${p.first} turned into an elder` }[p.age], 3); });
listen('breakUp', (_, a, b) => { if (a.hh || b.hh) chronicle('💔', `${a.first} and ${b.first} parted`); });
listen('birth', () => { const k = fam().at(-1); if (k?.age === 'baby') chronicle('👶', `${k.first} was born`); });
{ const f = adoptNow; adoptNow = function () { const n = G.people.length; f(); const k = G.plot && G.people.length > n && G.people.at(-1); if (k) { chronicle('🧒', `${k.first} joined the family`); moment('🧒', `${k.first}, first day, new shoes`, [k], 3, null, 4); } }; }
listen('moveOut', h => { if (h) for (const p of membersOf(h).filter(grown)) chronicle('📦', `${p.first} moved out and took the good pan`); });
listen('travelNow', () => { if (G.out) { const l = fam().filter(p => !p.away || p.away.k === 'trip').slice(0, 4); moment('🚗', `A day at ${PLACES[G.out.pl].n}`.replace('at Brell', 'in Brell'), l, 1, null, 14); } });

/* ---------- life and death on the lane ---------- */
listen('bury', (_, p) => { const t = G.tree[p.id]; if (!t) return; if (p.hh) { chronicle('🕯️', `${full(p)} died`); G.plot.deeds.unshift({ k: 'loss', who: [p.id], t: G.t }); } for (const x of G.plot.on) if (x.v.heir && x.who[0] === p.id) x.t = G.t + 1200; });
listen('haunt', () => { for (const g of G.people) if (g.ghost && G.tree[g.who]?.died < 0) g.bio = 'Passed away long ago. Not entirely.'; });
/** the households of the lane wait with their story until somebody has had a chance to look in */
{ const f = townDay; townDay = function () { const w = G.homes.filter(h => h.wait > day() && !h.played); for (const h of w) h.played = 1; try { f(); } finally { for (const h of w) h.played = 0; } if (G.plot) offstage(); }; }
/** nobody came: their story ends without us, and the lane talks about it */
function offstage() {
  for (const h of G.homes) { if (!h.wait || h.wait > day() || h.played || h.id === G.home) continue; const k = h.tale; h.wait = 0; if (!LANE[k]?.end || k === 'okafor' && lane1('Saga')?.hh) continue; news(LANE[k].end, '🏘️'); const [a, b] = LANE[k].who.map(lane1);
    if (k === 'fennel' && a && lane1('Gus') && !G.myst.end && !partnerOf(a) && !lane1('Gus').hh && !partnerOf(lane1('Gus'))) { rel(a, lane1('Gus')).s = rel(lane1('Gus'), a).s = 'steady'; feel(a, lane1('Gus'), 30); } if ((k === 'bramble' || k === 'okafor') && a) { const q = k === 'bramble' ? b : lane1('Saga'); if (q) { feel(a, q, 80, 10); if (k === 'okafor' && !partnerOf(a) && !partnerOf(q)) rel(a, q).s = rel(q, a).s = 'steady'; } } if (k === 'lind' && !G.myst.end) homecoming('own'); if (k === 'thistle' && b && !b.hh) b.job = { t: 'order', level: 1, perf: 20 }; return; }
}
/** Kevin does not sleep where one puts him. Nobody knows why */
function gnomeWalks() { const g = pick(L.objs.filter(o => o.type === 'gnome')); if (!g || G.out || mode !== 'live') return; for (let i = 0; i < 20; i++) { const x = g.x + irnd(-4, 4), z = g.z + irnd(-3, 3); if (roomAt(x, z) || !canPlace('gnome', x, z, g.r, g) || !walkable(x, z) || x === g.x && z === g.z) continue; g.x = x; g.z = z; if (g._m) { objG.remove(g._m); g._m = null; } meshObj(g); blockDirty = true; lotVer++; if (!(G._gnome > day() - 6)) { G._gnome = day(); note('Kevin the gnome is standing somewhere else this morning', '🍄'); } return; } }

listen('hourly', (_, H) => { if (H === 7 && day() % 2) leaflet(); if (H === 4) { if (chance(.3)) gnomeWalks(); for (const p of fam()) p.mem = p.mem.filter((m, i) => m.ic !== '👻' || p.mem.findIndex(o => o.tx === m.tx) === i); } storyTime(H); });
/* a house one opens for the first time tells its story */
listen('switchHome', (_, id) => { if (G.home !== id) return; shots.length = 0; const h = G.homes.find(h => h.id === id); G._first = h && h.tale && !h.told ? h.tale : null; if (h) h.told = 1; h && (h.wait = 0); if (G._first) { G.plot.next = 0; chronicle('🏡', `The ${G.fam} family has always lived on Marrow Lane`); openTale(G._first); } });
listen('newGame', () => { chronicle('🏡', `The ${G.fam} family moved to Marrow Lane`); G._hello = 1; });
