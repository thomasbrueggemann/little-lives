/* ============================================================
   Looks: colours, hair and clothes to choose from.
   Saves store positions in these lists, so only add at the end
   ============================================================ */
const SKINS = ['#efc0a0', '#e2aa84', '#cd9168', '#ad754b', '#865434', '#5f3a24', '#442a1c'];
const HAIRC = ['#1d1715', '#4a2c1b', '#7d4a26', '#b5652b', '#d9a94e', '#f0dc9c', '#a83226', '#9b9b9b', '#d2578f', '#3c6fb0'];
const HAIRN = ['black', 'dark brown', 'brown', 'auburn', 'honey', 'blonde', 'red', 'grey', 'pink', 'blue'];
const EYEC = ['#4a2d1a', '#3b7a4b', '#3a72b4', '#6b6f75', '#8a5a2b', '#5a4a9a'];
const CLOTH = ['#e8604c', '#f2a03d', '#f5d35e', '#6bbf73', '#2f8f83', '#4aa3d8', '#3d5a98', '#8661b0', '#e58bb0', '#f7f3ea', '#8b8f96', '#2c2e35'];
const HAIRS = ['short', 'crop', 'spiky', 'curly', 'bob', 'long', 'ponytail', 'bun', 'braids', 'bald', 'side part', 'quiff', 'buzz', 'receding', 'pixie', 'waves', 'fringe', 'pigtails', 'afro'];
const TOPS = ['tee', 'long sleeve', 'hoodie', 'suit', 'dress', 'shirt', 'polo', 'tank', 'jacket', 'turtleneck', 'sundress'];
const BOTTOMS = ['trousers', 'shorts', 'skirt', 'jeans', 'joggers', 'leggings', 'pencil skirt'];
const DESIGNS = ['plain', 'stripes', 'check', 'chest band', 'flowers', 'two-tone'];
const SHOES = ['sneakers', 'smart', 'boots'];
const GLASSES = ['none', 'round', 'square', 'cat eye', 'sunglasses'];
const BEARDS = ['none', 'stubble', 'moustache', 'goatee', 'full beard'];
const MAKEUP = ['none', 'natural', 'rosy', 'red lips', 'smoky'];
/** face and figure sliders, all 0 to 1 with .5 in the middle: [label, tab] */
const SLIDERS = { build: 'Build', fw: 'Face width', cheek: 'Cheekbones', jaw: 'Jaw', chin: 'Chin', nose: 'Nose length', noseW: 'Nose width', lips: 'Lips', eyeS: 'Eye size', eyeT: 'Eye tilt', brow: 'Brows' };
const ONEPIECE = { dress: 1, sundress: 1 }, isDress = l => !!ONEPIECE[l.top];
/** older saves and hand-written looks lack the newer fields: sliders are derived from the three
    original ones, so everybody still gets a face of their own, and styling starts plain */
function fullLook(l) {
  const f = { fw: .5, jaw: .5, nose: .5, ...l }, h = k => { const v = Math.sin((f.fw * 12.99 + f.jaw * 78.23 + f.nose * 37.72 + k) * 43.758) * 143.758; return .2 + .6 * (v - Math.floor(v)); };
  let i = 1; for (const k in SLIDERS) { i++; if (f[k] == null) f[k] = +h(i).toFixed(2); }
  return { beard: 0, make: 0, freck: 0, topd: 0, topc2: 9, shoes: 0, ...f, glasses: +f.glasses || 0 };
}
/** random extras for a new person */
function moreLook(l, g, age) {
  const big = age === 'teen' || age === 'adult' || age === 'elder', f = g === 'f', o = { ...l };
  for (const k in SLIDERS) if (o[k] == null) o[k] = +(.5 + (rnd() + rnd() - 1) * .5).toFixed(2);
  if (chance(.45)) o.hair = pick(f ? ['pixie', 'waves', 'fringe', 'waves', big ? 'afro' : 'pigtails'] : age === 'elder' ? ['receding', 'side part', 'crop'] : ['side part', 'quiff', 'buzz', 'afro']);
  if (chance(.5)) o.top = pick(f ? ['shirt', 'tank', 'jacket', 'turtleneck', 'sundress'] : ['shirt', 'polo', 'jacket', 'turtleneck']);
  if (chance(.55)) o.bottom = pick(f ? ['jeans', 'jeans', 'leggings', big ? 'pencil skirt' : 'skirt'] : ['jeans', 'jeans', 'joggers']);
  o.topd = chance(.5) ? 0 : irnd(1, 5); o.topc2 = pick([9, 9, 10, 11, 6]); if (o.topc2 === o.topc) o.topc2 = 11;
  o.shoes = irnd(0, 2); o.freck = chance(.2) ? 1 : 0; o.beard = !f && (age === 'adult' || age === 'elder') && chance(.45) ? irnd(1, 4) : 0; o.make = f && (age === 'adult' || age === 'elder') ? irnd(0, 4) : 0;
  if (o.glasses) o.glasses = irnd(1, 3); return o;
}
/** a child's face: every slider and the freckles from between both parents */
function mixFace(l, A, B) { A = fullLook(A); B = fullLook(B); const o = { ...l }; for (const k in SLIDERS) o[k] = +clamp(lerp(A[k], B[k], rnd()) + rnd(-.1, .1), 0, 1).toFixed(2); o.freck = pick([A.freck, B.freck]); o.beard = o.make = 0; return o; }
