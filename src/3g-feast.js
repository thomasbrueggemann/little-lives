/* ============================================================
   What one cooks, grows and hangs up for a feast: data and models.
   All pictures and shapes are made when they are first needed.
   ============================================================ */

/* ---------- dishes ----------
   name | icon | cooking level | minutes | how filling | when: b breakfast, l lunch, d dinner, t dessert, k from the oven, s snack |
   v no meat or fish, o in the oven, r nothing on the stove, h over the fire; p u a w the season it belongs to; crop:key it is better with that from the garden; $n portions for all |
   how it looks on a plate, and after "/" on the table. First letter the crockery: P plate B bowl T board G glass, on the table also D baking dish N pot C cake stand.
   Then kind, colour and number: f filled h heap s noodles b balls c chunks l leaves t slices m a piece w wedge i sticks e fried egg a stack o domes d drops q crust z cake x candles u dip g burger j waffle p roast bird y whole fish */
const FOODLIST = `#Cheese on toast|🧀|0|14|60|ls|v o $3|P mk2 dy4 fy
Tomato soup|🍅|0|18|65|ld|v crop:tomato|B fr dw5 lg3/N fr dw7 lg4
Spaghetti|🍝|1|22|74|ld|v crop:tomato|P hn sn6 fr0 bb3 lg3/B hn sn14 dr9 lg5
Vegetable curry|🍛|2|26|79|ld|v crop:carrot|P hw ck5 co4 cg4/N fo cg7 co8 cy5
Fish pie|🥧|3|30|84|d|o|P fw ws3 lg3/D fn dk12 lg3
Mushroom risotto|🍚|4|34|89|d|v a crop:onion|B fw tm6 lg3/N fw tm14 lg5
Sunday roast|🍖|5|38|94|d|o w crop:potato $8|P tb3 on3 cg4 dB4/T mb1 on8 cg7 co5
Handmade dumplings|🥟|6|42|96|d|$7|P ow5 lg4 uB1/P ow14 lg6 uB1
Paella|🥘|7|46|98|d|u $7|P hy cr5 cg4 bs3/N fy cr9 cg9 bs7 ty3
Salmon in pastry|🐟|8|50|99|d|o $8|P mk1 ts2 lG4 ty1/T mk1 dk6 lG7 ty5
Lobster gratin|🦞|9|54|100|d|o $9|P mr1 fw dy5 lG3/D fy br8 dk9 lG4
Seven-course supper|🍽️|10|60|100|d|$9|P mb1 ig3 bo3 dB5 lG2/T mb1 ig7 ob5 br6 tw4 lG6
Porridge with honey|🥣|0|10|56|b|v $3|B fw dk7 bv3/N fw dk9 bv6
Pancakes|🥞|1|18|68|bt|v $4|P ak5 dy6 br3/P ak9 dy9 br6
Fried eggs and toast|🍳|0|10|60|b|v $4|P ey2 mk1 tr2/N ey5 lg4
Fruit salad|🍓|0|8|44|bts|v r u crop:strawberry $3|B fp br4 bv3 cy3 lg2/B fp br9 bv8 cy7 bg5 lg4
Omelette with herbs|🍳|2|14|66|bl|v crop:herb $4|P wy1 lG5 tr3/N fy lG9 tr4
Eggy bread|🍞|2|15|64|b|v $4|P mk2 dy3 bv4/P mk5 dy7 bv8
Waffles|🧇|3|20|68|bt|v $4|P jk2 dw3 br3/P jk5 dw5 br8
The full breakfast|🍳|4|26|92|b|$7|P ey2 ib3 br3 mk1 cr3/T ey4 ib7 br6 mk4
Jacket potatoes|🥔|0|24|66|ld|v o crop:potato|P ob2 dw4 lg4/D ob7 dw8 lg6
Garden salad|🥗|0|9|40|ls|v r p crop:lettuce $3|B hg lg6 tr3 cl3/B hg lg14 tr6 cl7
Noodle soup|🍜|1|18|68|ld|crop:carrot|B fy sn4 co3 cg3/N fy sn7 co7 cg6
Fish fingers and peas|🐟|0|15|66|ld|crop:pea $4|P ik4 bg8 uw1/D ik9 bg14
Meatballs in tomato sauce|🍝|2|24|80|ld|crop:tomato|P hw fr bb5 lg2/N fr bb14 lg5
Bean stew|🫘|2|28|78|ld|v w crop:bean|B fb bB6 cr4 lg2/N fb bB14 cr8 lg3
Pea soup|🫛|1|22|68|l|v crop:pea|B fl dw4 bg4 tk2/N fl dw7 bg9
Pizza from scratch|🍕|3|26|84|ld|v o crop:tomato|P wy1 tr2 lG2/T zk1 qk1 fr tr6 lG6 dw7
Burgers|🍔|2|18|82|ld|$7|P gk1 in7/T gk5 in12
Stuffed peppers|🫑|4|30|82|d|v o u|P or2 hw lg3/D or4 og3 oy3 dw7
Potato gratin|🥔|4|34|84|d|v o crop:potato|P mn1 ty3 lg3/D fn ty14 lg3
Vegetable lasagne|🍲|5|38|90|d|v o crop:courgette $7|P ar3 dw3 lg3/D fr dw12 lG6
Goulash|🍲|4|36|90|d|w crop:onion $7|B fb cB5 co3 dw2/N fb cB12 co7 cr4
Pumpkin soup|🎃|3|28|78|ld|v a crop:pumpkin|B fo dw5 bG4/N fo dw8 bG9
Asparagus and new potatoes|🌱|4|24|76|ld|v p crop:potato|P il5 on4 dy4/T il14 on9 dy6
Leek tart|🥧|3|32|78|ld|v o p crop:leek|P wn1 tl3 lg2/D qk1 fn tl12
Cabbage rolls|🥬|5|38|86|d|a crop:cabbage $7|P og3 dr4 hw/D og9 dr8
Roast chicken|🍗|4|40|92|d|o $8|P pk1 on3 lg4/T pk1 on9 lG8 ty3
Steak and chips|🥩|5|22|94|d|$9|P mB1 in9 lg3/T mB1 mb1 in18 lg5
Fried noodles|🍜|4|18|82|ld|v crop:cabbage|B hn sn6 co3 cg4/N hn sn12 co8 cg9
Chickpea fritters|🧆|4|22|78|l|v $4|P ob4 lg5 uw1/T ob12 lg9 uw1
Cold cucumber soup|🥒|2|10|52|l|v r u crop:cucumber $4|B fl tg3 dw3/B fl tg8 dw6
Courgette pan|🥒|3|20|72|ld|v u crop:courgette|P tg5 tr4 cv4/N tg14 tr10 cv8
Spinach ravioli|🥟|7|40|92|d|v crop:spinach $7|P mn4 lG4 dy4/P mn12 lG7 dy7
Trout with almonds|🐟|6|26|90|d|p $7|P ys1 dn5 on3 ty1/T ys3 dn9 ty4
Duck with red cabbage|🦆|8|50|98|d|o w crop:cabbage $9|P mb1 hv on3 dB4/T fv pb1 bo8 lG5
Mushroom strudel|🥮|7|42|92|d|v o a $7|P mk1 tm4 lg3/T mk1 dw6 lg7
Cheese soufflé|🧀|9|38|90|d|v o $7|B oy1 dk4/D oy1 dk8
Baked apples|🍎|2|24|50|t|v o w crop:apple $3|B or1 dw3 bB3/D or7 dw8 bB9
Chocolate pudding|🍫|1|14|46|t|v $3|B oc1 dw3/P oc1 dw6 br5
Strawberries and cream|🍓|0|6|38|ts|v r u crop:strawberry $3|B fw br7/B fw br16
Ice cream sundae|🍨|2|10|44|t|v r u $4|G ow1 op1 oc1 br1/G ow2 op2 oc2 br3
Crème caramel|🍮|6|32|52|t|v o $4|P zk1 dB6/P zk1 fB dB8
Plum dumplings|🟣|5|34|66|dt|v a crop:plum|P ow3 dv3 dk5/P ow9 dv6 dk9
Farmhouse bread|🍞|2|40|30|kb|v o $3|P mk1 ty1/T ob1 dw7
Breakfast rolls|🥖|3|34|30|kb|v o $3|P ok1 mr1/B ok9 dw9
Berry muffins|🧁|2|26|34|kt|v o crop:berry $3|P ok1 bv3/P ok7 bv12
Apple cake|🥧|3|40|42|kt|v o a crop:apple $4|P wk1 tn2/C zk1 tn9 dw5
Plum cake|🍰|4|42|44|kt|v o a crop:plum $4|P wk1 cv3/T mk1 cv14 dw6
Cherry pie|🥧|4|42|44|kt|v o u crop:cherry $4|P wr1 mk1/D qk1 fr br14 ik4
Carrot cake|🥕|4|40|44|kt|v o p crop:carrot $4|P wo1 dw3 co1/C zo1 fw co6
Cheesecake|🍰|5|44|46|kt|v o $5|P ww1 br2/C zw1 br9
Chocolate cake|🍫|3|38|46|kt|v o $4|P wc1 dw2/C zc1 dw9 br3
Spice biscuits|🍪|2|26|28|ks|v o w $3|P tb4 dw4/P tb14 dw12
Cream layer cake|🎂|8|60|50|kt|v o $6|P wp1 bw2 br1/C zp1 zw2 bw7 br7
Elderberry jam|🍯|2|30|0|j|v crop:berry $1|G fv/G fv
Barbecue|🌭|0|0|0||h|P ib3 cr2 cg2 lg2/T ib8 mB1 cy4 cr5 lg4
Pizza|🍕|0|0|0|||P wy1 tr2 lG2/T zk1 qk1 fr tr6 lG6
Wedding cake|💒|0|0|0||v|P ww1 bp2/C zw1 zw2 zw3 bp12 lg5`.slice(1).split('\n').map(t => {
  const [n, ic, lv, mn, hu, at, op, look] = t.split('|'), o = op.split(' '), has1 = k => o.includes(k), num = k => o.find(x => x[0] === k)?.slice(1); return { R: [n, ic, +lv, +mn, +hu], at, v: has1('v'), oven: has1('o'), raw: has1('r'), S: { p: 'spring', u: 'summer', a: 'autumn', w: 'winter' }[o.find(x => x.length === 1 && 'puaw'.includes(x))], crop: o.find(x => x.startsWith('crop:'))?.slice(5), $: +num('$') || 6, look: look.split('/') };
});
/** the same order as RECIPES; the first twelve were there before. Rows after the last recipe are only looks */
const FOOD = FOODLIST, FOODN = Object.fromEntries(FOOD.map((f, i) => [f.R[0], i])), JAM = FOODN['Elderberry jam'];
FOOD.forEach((f, i) => { if (i < 12) f.R = RECIPES[i]; else if (f.at && f.at !== 'j') { if (/[ld]/.test(f.at)) f.R[4] += 14; RECIPES.push(f.R); } });
/** which row a dish has: by its recipe, its name, or its number */
const dishOf = R => typeof R === 'number' ? R : FOODN[Array.isArray(R) ? R[0] : R] ?? -1;

const FCOL = { y: '#f3c33c', r: '#cf3a26', g: '#5f9e45', G: '#2f6a38', l: '#a3c656', w: '#fbf2df', n: '#ecca80', k: '#d18f45', b: '#94552e', B: '#54301f', c: '#3a2016', o: '#e98328', p: '#f2a2b2', v: '#6a2c5a', s: '#ef8e6b', m: '#cdb596' };
/** a slice of cake: a wedge one long, one high */
const cakeSlice = () => geo('wedge', () => { const g = new THREE.BufferGeometry(), a = [-.5, 0], b = [.42, -.34], c = [.42, .34], p = [], v = ([x, z], y) => p.push(x, y, z), q = (u, w) => { v(u, 0); v(w, 1); v(w, 0); v(u, 0); v(u, 1); v(w, 1); }; q(a, b); q(b, c); q(c, a); v(a, 1); v(c, 1); v(b, 1); v(a, 0); v(b, 0); v(c, 0); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; });
const ringL = (r, w, c, x, y, z) => Lt([[r - w, 0], [r, w], [r + w, 0], [r, -w], [r - w, 0]], c, x, y, z, 16);
/** heaps the parts of a dish onto a circle of radius R at height y; k: how much more than on a plate */
function foodParts(spec, R1, y, k = 1) {
  const out = []; let s = 11, lift = 0; const r = () => (s = s * 16807 % 2147483647) / 2147483647, U1 = R1 * (k > 1 ? .62 : 1);
  const at = (i, n, f = .74) => { if (n < 2) return [0, 0]; const a = i * 2.4 + .6, q = R1 * f * Math.sqrt((i + .6) / n); return [Math.cos(a) * q, Math.sin(a) * q]; }, h = (x, z) => lift * Math.max(0, 1 - (x * x + z * z) / (R1 * R1 * .5));
  for (const t of spec.split(' ')) {
    const T = t[0], c = FCOL[t[1]], n = t.length > 2 ? +t.slice(2) : 1, st = 'stone:' + c, wet = 'cer:' + c;
    if (T === 'f') { if (n) out.push(C(R1 * .86, .008, wet, 0, y, 0)); lift = Math.max(lift, .008); }
    if (T === 'h') { out.push(S(R1 * .66, st, 0, y, 0, 1, .42, 1)); lift = R1 * .27; }
    if (T === 'z') { const q = R1 * (n > 1 ? .66 - .2 * (n - 1) : .72); out.push(C(q, R1 * .42, st, 0, y + lift, 0, q * .97), C(q * 1.02, .01, 'cer:' + (t[1] === 'k' || t[1] === 'n' ? c : FCOL.w), 0, y + lift + R1 * .42 - .006, 0)); lift += R1 * .42; y += 0; }
    if (T === 'q') out.push(ringL(R1 * .7, R1 * .07, st, 0, y + lift + .004, 0));
    if (T === 'a') for (let i = 0; i < n; i++, lift += R1 * .1) out.push(C(R1 * .62, R1 * .095, st, (r() - .5) * .008, y + lift, (r() - .5) * .008));
    if (T === 'x') for (let i = 0; i < n; i++) { const a = i / n * 6.283; out.push(C(R1 * .03, R1 * .3, 'plas:#fffaf0', Math.cos(a) * R1 * .5, y + lift, Math.sin(a) * R1 * .5), S(R1 * .05, glow('#ffc45a', 2.4), Math.cos(a) * R1 * .5, y + lift + R1 * .36, Math.sin(a) * R1 * .5, 1, 1.6, 1)); }
    if (T === 'u') out.push(Lt([[0, 0], [R1 * .2, 0], [R1 * .24, R1 * .2], [R1 * .2, R1 * .2], [0, R1 * .16]], 'cer:#f4efe4', R1 * .5, y, -R1 * .4, 14), C(R1 * .19, .003, wet, R1 * .5, y + R1 * .17, -R1 * .4, R1 * .19, 14));
    if (T === 's') for (let i = 0; i < n; i++) { const q = U1 * (.22 + .36 * r()); out.push(rot(ringL(q, R1 * .03, st, (r() - .5) * R1 * .5, y + lift * .8 + i * .0016 + .004, (r() - .5) * R1 * .5), (r() - .5) * .5, 0, (r() - .5) * .5)); }
    if (!'bcltmwieodzgjpy'.includes(T) || T === 'z') continue;
    for (let i = 0; i < n; i++) {
      const [x, z] = T === 'm' || T === 'w' || T === 'o' || T === 'e' || 'gjpy'.includes(T) ? n < 2 ? T === 'w' ? [0, 0] : [-R1 * .12, 0] : at(i, n, .62) : at(i, n), Y = y + h(x, z), a = r() * 6.28, big1 = n < 2 && k > 1;
      if (T === 'b') out.push(S(U1 * (n > 6 ? .13 : .17), wet, x, Y + U1 * .1, z));
      if (T === 'c') out.push(rot(R(U1 * .24, U1 * .17, U1 * .2, st, x, Y, z, .004), 0, a, 0));
      if (T === 'l') out.push(rot(S(U1 * .17, 'leaf:' + c, x, Y + .005, z, 1, .22, .55), 0, a, .2));
      if (T === 't') out.push(rot(C(U1 * .24, U1 * .06, wet, x, Y + .002, z, U1 * .24, 14), (r() - .5) * .5, 0, (r() - .5) * .5));
      if (T === 'm') out.push(rot(R(R1 * (big1 ? 1.15 : n > 2 ? .42 : .86), R1 * (big1 ? .42 : .2), R1 * (big1 ? .6 : n > 2 ? .36 : .5), st, x, Y + (n < 3 ? i * R1 * .16 : 0), z, R1 * .08), 0, n < 3 ? i * .5 + .25 : a, 0));
      if (T === 'w') out.push(rot(put(cakeSlice(), st, 0, Y, 0), 0, .5, 0), rot(put(cakeSlice(), 'cer:' + (t[1] === 'y' ? FCOL.k : t[1] === 'c' ? '#5b3524' : t[1] === 'r' ? FCOL.n : FCOL.w), 0, Y + R1 * (t[1] === 'y' ? 0 : .36), 0), 0, .5, 0)), out.slice(-2).forEach((m, j) => m.scale.set(R1 * 1.25, R1 * (j ? .06 : t[1] === 'y' ? .08 : .36), R1 * 1.25));
      if (T === 'g') { const q = R1 * (n < 2 ? .5 : .32); out.push(C(q, q * .3, st, x, Y, z, q * .96, 16), rot(C(q * 1.12, q * .06, 'leaf:' + FCOL.l, x, Y + q * .3, z), .08), C(q * 1.02, q * .26, 'stone:' + FCOL.B, x, Y + q * .35, z, q, 16), rot(R(q * 1.5, q * .05, q * 1.5, 'cer:' + FCOL.y, x, Y + q * .6, z, .002), 0, .5), S(q, 'cer:' + c, x, Y + q * .64, z, 1, .62, 1), Array.from({ length: 6 }, (_, j) => S(q * .06, 'cer:' + FCOL.w, x + Math.cos(j * 2.4) * q * .5, Y + q * 1.17, z + Math.sin(j * 2.4) * q * .5))); }
      if (T === 'j') { const q = R1 * (n < 3 ? 1 : .62), Yj = Y + (n < 3 ? i * q * .2 : 0); out.push(rot(G3(R(q, q * .1, q, st, 0, 0, 0, .004), [-.36, -.12, .12, .36].flatMap(d => [B(q * .96, q * .06, q * .06, st, 0, q * .1, d * q), B(q * .06, q * .06, q * .96, st, d * q, q * .1, 0)])), 0, a, 0)); out[out.length - 1].position.set(x, Yj, z); }
      if (T === 'p') { const q = R1 * (k > 1 ? .5 : .34); out.push(S(q, wet, x, Y + q * .6, z, 1.25, .72, .85), S(q * .7, wet, x - q * .5, Y + q * .72, z, 1, .8, .95), [-1, 1].map(e => [rot(S(q * .34, wet, x + q * .75, Y + q * .6, z + e * q * .62, 1.5, .85, .8), 0, 0, .5), rot(C(q * .09, q * .6, 'cer:' + FCOL.w, x + q * 1.05, Y + q * .72, z + e * q * .6), 0, 0, -1.05), rot(S(q * .28, wet, x - q * .35, Y + q * .55, z + e * q * .8, 1.6, .5, .6), 0, e * .3, 0)])); }
      if (T === 'y') { const q = R1 * (k > 1 ? .8 : .7), Z = n < 2 ? z : (i - (n - 1) / 2) * R1 * .5; out.push(S(q, wet, 0, Y + q * .14, Z, 1, .17, .27), rot(cone(q * .24, q * .4, wet, q * 1.05, Y - q * .06, Z, 4), 0, .785, 1.5708), S(q * .05, INK, -q * .74, Y + q * .24, Z + q * .1), B(q * .9, q * .02, q * .02, 'cer:' + FCOL.b, 0, Y + q * .3, Z)); }
      if (T === 'i') out.push(rot(R(U1 * .8, U1 * .1, U1 * .1, st, x * .7, Y + (i % 3) * U1 * .09, z * .7, .003), 0, t[1] === 'n' ? a : .3 + (i % 3) * .12, 0));
      if (T === 'e') { const q = R1 * (n > 1 ? .34 : .5); out.push(S(q, 'cer:#fffaf0', x, Y + .003, z, 1.1, .1, .95), S(q * .42, 'cer:' + c, x + .003, Y + q * .1, z, 1, .6, 1)); }
      if (T === 'o') { const q = n < 2 ? .5 : n < 5 ? .3 : .22; out.push(S(R1 * q * (t[1] === 'o' || t[1] === 'n' ? .8 : 1), t[1] === 'c' || t[1] === 'r' ? wet : st, x, Y + R1 * q * .15, z, 1, .72, k > 1 && n < 2 && t[1] !== 'c' ? .78 : 1)); }
      if (T === 'd') out.push(S(U1 * .07, wet, x, Y + U1 * .05 + lift * .2, z, 1.2, .5, 1));
    }
    if (T === 'o' && n < 2) lift = Math.max(lift, R1 * .3);
  }
  return out;
}
/** one portion in the hand (big = 0) or the whole dish for the table (big = 1) */
function foodModel(i, big1) {
  return geoObj('food' + i + (big1 ? 'T' : 'P'), () => {
    const L1 = (FOOD[i] || FOOD[2]).look, sp = big1 ? L1[1] || L1[0] : L1[0], V = sp[0], s = sp.slice(2), w = 'cer:#fbf7ee', R1 = big1 ? .19 : .1, k = big1 ? 2 : 1, cl = ['#c8573a', '#3f7f86', '#e0a83a', '#5d7f4d'][i % 4];
    if (V === 'B') return [Lt([[0, 0], [R1 * .5, 0], [R1 * .86, R1 * .3], [R1, R1 * .56], [R1 * .95, R1 * .56], [R1 * .8, R1 * .32], [R1 * .45, R1 * .08], [0, R1 * .08]], big1 ? 'cer:' + cl : w), foodParts(s, R1 * .92, R1 * .36, k)];
    if (V === 'G') { const n = big1 ? [[-.09, 0], [.09, .03], [0, -.1], [.01, .11]] : [[0, 0]], fill = s[0] === 'f'; return n.map(([x, z]) => fill ? [C(.04, .085, 'cer:' + FCOL[s[1]], x, 0, z), C(.043, .02, 'fab:#e8604c', x, .085, z), B(.05, .035, .002, '#fffaf0', x, .03, z + .041)] : [Lt([[0, 0], [.032, 0], [.03, .006], [.006, .014], [.006, .04], [.045, .085], [.05, .13], [.046, .13], [.04, .09], [0, .05]], glass('#dff1f6', .45), x, 0, z), G3(...'wpc'.split('').map((c, j) => S(.022, 'cer:' + FCOL[c], x + [.012, -.014, 0][j], .105 + j * .02, z + [.008, .004, -.012][j])), S(.012, 'cer:' + FCOL.r, x, .172, z))]); }
    if (V === 'T') return [R(.44, .022, .3, 'wood:#b07d4a', 0, 0, 0, .01), foodParts(s, .145, .022, k)];
    if (V === 'D') return [basin(.42, .3, [[.02, 0], [0, .015], [-.006, .07], [.008, .072], [.014, .02], [.03, .014]], 'cer:' + cl), R(.385, .04, .265, 'cer:' + (FCOL[s.startsWith('f') ? s[1] : 'n']), 0, .012, 0, .012), foodParts(s.replace(/^f\w ?/, ''), .15, .05, k)];
    if (V === 'N') return [Lt([[0, 0], [.17, 0], [.185, .02], [.19, .11], [.18, .112], [.174, .03], [0, .02]], 'metal:' + ['#7c8288', '#b5613d'][i % 2]), [-1, 1].map(q => rot(ringL(.03, .007, 'plas:#2c2e35', q * .2, .09, 0), 1.57, 0, 0)), foodParts(s, .19, .075, k)];
    if (V === 'C') return [Lt([[0, 0], [.07, 0], [.03, .02], [.025, .07], [.17, .085], [.2, .1], [.17, .096], [0, .09]], 'cer:#e9f2f2'), foodParts(s, .19, .095, k)];
    return [Lt([[0, 0], [R1 * .62, 0], [R1, R1 * .12], [R1, R1 * .16], [R1 * .62, R1 * .05], [0, R1 * .05]], w), foodParts(s, R1 * .92, R1 * .06, k)];
  });
}
/** what is in the pan while it is on the fire */
const panModel = i => geoObj('pan' + i, () => { const f = FOOD[i], s = (f?.look[1] || f?.look[0] || 'x hn').slice(2).split(' ').filter(t => 'fhsbctile'.includes(t[0])).slice(0, 3).join(' '), pot = 'BN'.includes(f?.look[0][0]); return pot ? [Lt([[0, 0], [.095, 0], [.1, .09], [.094, .09], [.088, .01], [0, .01]], 'metal:#8b9298', 0, 0, .16), B(.02, .015, .16, INK, 0, .06, .02), G3(foodParts(s || 'fr', .09, .06)).children.map(m => (m.position.z += .16, m))] : [C(.1, .03, INK, 0, 0, .16), B(.02, .015, .16, INK, 0, .01, .02), foodParts(s || 'hn', .09, .02).flat(9).map(m => (m.position.z += .16, m))]; });

/* ---------- things from the garden ----------
   name, several, icon, sown in, days until ripe, how many, price of one, then how the plant looks: number in a row, shape (t tuft b blades s on a stick r rosette v along the ground c tall), height, leaf, fruit colour, size, how many */
const CROPS = {
  radish: ['radish', 'radishes', '🔴', 'pua', 2, 10, 3, 6, 't', .13, '#5f9a45', '#d6365a', .028, 1], lettuce: ['lettuce', 'lettuces', '🥬', 'pua', 3, 6, 6, 4, 'r', .16, '#9ccb58', 0, 0, 0], spinach: ['spinach', 'bunches of spinach', '🌿', 'pa', 3, 8, 5, 5, 'r', .13, '#3f7f43', 0, 0, 0],
  pea: ['pea', 'handfuls of peas', '🫛', 'p', 3, 9, 5, 5, 's', .55, '#74ad55', '#7fc04a', .026, 6], carrot: ['carrot', 'carrots', '🥕', 'pu', 4, 10, 4, 6, 't', .22, '#5d9b3f', '#ea7d27', .03, 1], potato: ['potato', 'potatoes', '🥔', 'p', 4, 14, 3, 4, 't', .32, '#4f8646', '#f7f0ff', .022, 3],
  onion: ['onion', 'onions', '🧅', 'pu', 4, 10, 3, 6, 'b', .3, '#6fa85e', '#c98a45', .04, 1], tomato: ['tomato', 'tomatoes', '🍅', 'pu', 4, 12, 5, 4, 's', .72, '#4f8f42', '#dd3a25', .043, 6], cucumber: ['cucumber', 'cucumbers', '🥒', 'u', 3, 8, 5, 4, 'v', .16, '#4f8f45', '#3d7a3a', .045, 2],
  courgette: ['courgette', 'courgettes', '🥒', 'u', 3, 8, 5, 3, 'v', .26, '#4b8a4a', '#2f6a38', .05, 2], bean: ['bean', 'handfuls of beans', '🫘', 'u', 3, 10, 5, 5, 's', .85, '#5f9e4c', '#8dbb55', .024, 8], corn: ['cob', 'cobs of corn', '🌽', 'u', 4, 8, 6, 4, 'c', 1.05, '#6aa04c', '#f0c53e', .045, 2],
  pumpkin: ['pumpkin', 'pumpkins', '🎃', 'ua', 5, 4, 18, 2, 'v', .22, '#4c8544', '#ec7f1e', .15, 1], leek: ['leek', 'leeks', '🌱', 'ua', 4, 9, 4, 6, 'b', .36, '#5b9478', '#f3f3e4', .024, 1], cabbage: ['cabbage', 'cabbages', '🥬', 'ua', 4, 5, 8, 3, 'r', .22, '#7fae8e', 0, 0, 0],
  beet: ['beetroot', 'beetroots', '🟣', 'ua', 4, 9, 4, 5, 't', .2, '#5d8a45', '#8a1f45', .036, 1], strawberry: ['strawberry', 'bowls of strawberries', '🍓', 'p', 3, 8, 8, 5, 'v', .11, '#4f9445', '#e0283a', .026, 5],
}, FTREES = { apple: ['apple', 'apples', '🍎', 14, 4, '#d23a2a', .046, 'a'], cherry: ['cherry', 'bowls of cherries', '🍒', 10, 7, '#a81c34', .022, 'u'], plum: ['plum', 'plums', '🟣', 12, 5, '#5b3373', .034, 'ua'], pear: ['pear', 'pears', '🍐', 12, 5, '#bdb53e', .046, 'a'] },
  BUSH = { raspberry: ['raspberry', 'bowls of raspberries', '🫐', 6, 8, '#cf2f55', .02, 'u'], currant: ['currant', 'bowls of currants', '🔴', 6, 7, '#d8212c', .016, 'u'], blueberry: ['blueberry', 'bowls of blueberries', '🫐', 6, 9, '#3f4f91', .019, 'ua'], elder: ['elderberry', 'bunches of elderberries', '🟣', 6, 6, '#2f1f3d', .015, 'a'] };
const SEAL = { p: 'spring', u: 'summer', a: 'autumn', w: 'winter' }, cropInfo = k => CROPS[k] || FTREES[k] || BUSH[k] || (k === 'herb' ? ['bunch of herbs', 'bunches of herbs', '🌿'] : ['portion', 'portions', '🧺']);
/** a bed with n = 0 to 3, how far it is; sz: size of the best fruit */
const cropBed = (k, n, sz = 1) => geoObj(['crop', k, n, sz].join(), () => {
  const [, , , , , , , m, f, H, lc, fc, fr, fn] = CROPS[k], q = [.22, .5, .85, 1][n], h = H * q, c = 'leaf:' + lc, out = [];
  for (let r = 0; r < (f === 'v' && m < 3 ? 1 : 3); r++) for (let i = 0; i < m; i++) { const x = -.78 + (i + .5) * 1.56 / m, z = f === 'v' && m < 3 ? 0 : -.25 + r * .25, y = .2, a = i * 2.1 + r, cnt = Math.round(({ t: 16, r: 14, s: 34, v: 16 }[f] || 0) * (.4 + .6 * q));
    if (f === 't') out.push(leaves(cnt, [[x, y + h * .5, z, h * .42 + .02, h * .5, h * .42 + .02]], h * .5 + .03, c, { w: k === 'carrot' ? .2 : .5, droop: -.8 }));
    if (f === 'r') for (let j = 0; j < 9; j++) out.push(rot(S(h * (.55 + .1 * (j % 3)), 'stone:' + lc, x + Math.cos(j * 2.4) * h * .06 * j * .5, y + h * .3, z + Math.sin(j * 2.4) * h * .06 * j * .5, .9, .75, .3), .5, j * 2.4, 0)); if (f === 'r' && n > 1) out.push(S(h * .5, 'stone:' + lc, x, y + h * .45, z, 1, .9, 1));
    if (f === 'b') for (let j = 0; j < 5; j++) out.push(blade(h * (1 + .1 * j), .02 + .012 * (k === 'leek'), .5 + .1 * j, c, x, y, z, a + j * 1.26, .1));
    if (f === 'c') { out.push(C(.016, h, c, x, y, z, .01, 8)); for (let j = 0; j < 7; j++) out.push(blade(h * .55, .055, 1.5, c, x, y + h * (.15 + j * .11), z, a + j * 2.5, .35)); }
    if (f === 's') { out.push(C(.008, H * 1.08, 'wood:#a9825a', x, .15, z, .006, 6)); out.push(leaves(cnt, [[x, y + h * .52, z, .085, h * .52, .085]], .1, c, { w: .6 })); }
    if (f === 'v') out.push(leaves(Math.round(cnt * (m < 3 ? 2.6 : 1)), [[x, y + h * .5, z, m < 3 ? .42 : .17, h * .5, m < 3 ? .36 : .12]], (m < 3 ? .2 : k === 'courgette' ? .2 : .12) * (.5 + .5 * q), c, { w: .85 }));
    if (n === 3 && fc || n === 2 && f === 's') { const col = n < 3 ? 'cer:#9dbb58' : 'cer:' + fc, F = fr * (n < 3 ? .7 : 1); for (let j = 0; j < fn; j++) { const b = a + j * 2.4; if (f === 's') out.push(S(F, col, x + Math.cos(b) * .085, y + h * (.18 + j * .75 / fn), z + Math.sin(b) * .085, fn > 6 || k === 'pea' ? .55 : 1, fn > 6 || k === 'pea' ? 2.1 : .95, fn > 6 ? .55 : 1)); else if (f === 'c') out.push(rot(S(F, col, x + Math.cos(b) * .04, y + h * (.4 + j * .15), z + Math.sin(b) * .04, .8, 2.1, .8), 0, 0, .25)); else if (k === 'pumpkin') { const P1 = F * sz; for (let g = 0; g < 7; g++) out.push(S(P1 * .62, col, x + .1 + Math.cos(g * .9) * P1 * .5, y + P1 * .68, z + .08 + Math.sin(g * .9) * P1 * .5, 1, 1.12, 1)); out.push(C(.018, .06, 'wood:#6f7a3a', x + .1, y + P1 * 1.25, z + .08, .012, 6)); } else if (f === 'v') out.push(rot(S(F * (fn > 2 ? 1 : 1), col, x + Math.cos(b) * .13, y + F * .8 + (fn > 2 ? h * .5 : 0), z + Math.sin(b) * .1, fn > 2 ? .85 : 2.3, 1, 1), 0, b, 0)); else out.push(S(F, col, x + (fn > 1 ? Math.cos(b) * .08 : 0), y + (fn > 1 ? h : F * .35), z + (fn > 1 ? Math.sin(b) * .08 : 0), 1, .8, 1)); } } }
  return out;
});
const weedModel = n => geoObj('weeds' + n, () => Array.from({ length: n * 5 }, (_, i) => { const x = -.82 + (i * .618 % 1) * 1.64, z = -.36 + (i * .381 % 1) * .72; return [0, 1, 2, 3].map(j => blade(.15 + .03 * (i % 3), .02, .9, 'leaf:' + (i % 3 ? '#7d9a3a' : '#8f8f3f'), x, .18, z, i + j * 1.6, .35)); }));
/** blossom, unripe and ripe on trees (0, 1, 2) and bushes: dots over the crown */
const fruitDots = (k, n) => geoObj(['fruit', k, n].join(), () => { const T = FTREES[k], F = T || BUSH[k], N = n ? T ? k === 'cherry' ? 70 : 38 : 34 : T ? 110 : 26, col = n < 1 ? (k === 'cherry' || k === 'apple' ? '#ffd3de' : '#fffaf2') : n < 2 ? '#8fb053' : F[5], out = []; for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.4, s = n < 1 ? (T ? .05 : .022) : F[6] * (n < 2 ? .62 : 1); if (n && T && y > .5) continue; const x = Math.cos(a) * r, z = Math.sin(a) * r; out.push(T ? S(s, (n < 1 ? 'fab:' : 'cer:') + col, x * .87, 1.62 + y * .66, z * .87, 1, n < 1 ? .5 : 1, 1) : S(s, (n < 1 ? 'fab:' : 'cer:') + col, x * .42, .44 + y * .33, z * .42)); if (!T && n > 1) for (const d of [.03, -.03]) out.push(S(s, 'cer:' + col, x * .43 + d, .4 + y * .33, z * .43 - d)); } return out; });
/** the part of a bed, tree or bush that changes; called by vegShow() */
function cropModel(o) {
  const n = clamp(Math.floor((o.g - 1) * .75), 0, 3), g = new THREE.Group(); if (o.type === 'veg' || o.type === 'greenhouse') { const b = o.k && CROPS[o.k] ? cropBed(o.k, n, o.k === 'pumpkin' ? [.7, .85, 1, 1.25, 1.5][clamp(o.sz || 2, 0, 4)] : 1) : vegModel(n); for (const z of o.type === 'veg' ? [0] : [-.5, .5]) { const c = b.clone(); c.position.z = z; g.add(c); } if (o.w > 0 && o.type === 'veg') g.add(weedModel(Math.min(3, Math.ceil(o.w)))); return g; }
  const k = fruitKind(o); return k ? (g.add(fruitDots(k, clamp(o.g - 1, 0, 2))), g) : g;
}
const fruitKind = o => o.type === 'fruittree' ? Object.keys(FTREES)[o.c || 0] : o.type === 'berrybush' ? Object.keys(BUSH)[o.c || 0] : null;

/* ---------- what one can buy ---------- */
Object.assign(OBJ, {
  platter: { n: 'Dish on the table', w: 1, d: 1, env: 1, p: 0, cols: FOOD.map((_, i) => i), layer: 'item', acts: ['helpself', 'putaway'], sys: 1 },
  fruittree: { n: 'Fruit tree', cat: 'garden', p: 190, w: 1, d: 1, env: 3, cols: Object.values(FTREES).map(t => t[5]), slots: [{ at: [0, 1] }], acts: ['pickfruit', 'water', 'admire'], d1: 'Red for apples, dark red for cherries, blue for plums, yellow for pears.' },
  berrybush: { n: 'Berry bush', cat: 'garden', p: 70, w: 1, d: 1, env: 2, cols: Object.values(BUSH).map(t => t[5]), slots: [{ at: [0, 1] }], acts: ['pickfruit', 'water'], d1: 'One for the bowl, one for me. Two for me.' },
  herbs: { n: 'Herb box', cat: 'garden', p: 55, w: 1, d: 1, env: 2, cols: ['#b9703f', '#6f8f8a', '#f3efe6'], slots: [{ at: [0, 1] }], acts: ['pickherbs', 'water'], d1: 'Thyme, chives, and something that was here before.' },
  flowerbed: { n: 'Flower bed', cat: 'garden', p: 90, w: 2, d: 1, env: 6, cols: ['#e8604c', '#8661b0', '#f2b84b', '#f7f3ea'], slots: [{ at: [0, 1] }], acts: ['pickflowers', 'water', 'admire'], d1: 'For bouquets, apologies and Tuesdays.' },
  greenhouse: { n: 'Greenhouse', cat: 'garden', p: 1450, w: 3, d: 3, env: 7, cols: ['#f3efe6', '#4f7f6a', '#2c2e35'], slots: [{ at: [0, 2] }], acts: ['plant', 'water', 'pickveg'], d1: 'Summer, in a box. Tomatoes in January, for anybody who can wait that long.' },
  compost: { n: 'Compost bin', cat: 'garden', p: 60, w: 1, d: 1, env: -1, cols: ['#a9713f', '#5d7f4d'], slots: [{ at: [0, 1] }], acts: ['turncompost'], d1: 'Eats leftovers and turns them into bigger pumpkins.' },
  scarecrow: { n: 'Scarecrow', cat: 'garden', p: 45, w: 1, d: 1, env: 2, cols: ['#c9525a', '#4aa3d8', '#8a6a3a'], slots: [{ at: [0, 1] }], acts: ['admire'], d1: 'The birds respect him. That makes them the only ones.' },
  hive: { n: 'Bee hive', cat: 'garden', p: 260, w: 1, d: 1, env: 3, cols: ['#f2c14e', '#8fc9bd', '#f3efe6'], slots: [{ at: [0, 1] }], acts: ['honey'], d1: 'Forty thousand lodgers who pay in honey.' },
  firebowl: { n: 'Fire bowl', cat: 'garden', p: 130, w: 1, d: 1, env: 3, cols: ['#3a3d42', '#8a5a34'], light: [0, .55, 0], warm: 1, acts: ['campfire'], d1: 'Sausages on sticks. Stories on top.' },
  bunting: { n: 'Bunting', cat: 'garden', p: 35, w: 3, d: 1, soft: 1, env: 4, cols: ['#e8604c', '#4aa3d8', '#f2b84b'], acts: [], d1: 'Turns any lawn into an occasion.' },
  lampions: { n: 'String of paper lanterns', cat: 'garden', p: 80, w: 3, d: 1, soft: 1, env: 5, cols: ['#f2a13c', '#d9486b', '#f7f3ea'], light: [0, 1.7, 0], acts: [], d1: 'Everybody looks better underneath.' },
  rosearch: { n: 'Rose arch', cat: 'garden', p: 420, w: 2, d: 1, soft: 1, env: 9, cols: ['#f3b6c4', '#fffaf0', '#d9364f'], slots: [{ at: [0, 1] }], acts: ['admire'], d1: 'People who stand under it tend to say yes.' },
  posy: { n: 'Flowers from the garden', w: 1, d: 1, env: 6, p: 0, cols: ['#e8604c', '#8661b0', '#f2b84b', '#f7f3ea'], layer: 'item', acts: ['sniff'], sys: 1 },
  leafheap: { n: 'Heap of leaves', w: 1, d: 1, env: 1, p: 0, cols: ['#c9772a'], layer: 'item', acts: ['heapjump'], sys: 1 },
  snowman: { n: 'Snowman', w: 1, d: 1, env: 5, p: 0, cols: ['#d9364f', '#2f8f83', '#f2b84b'], slots: [{ at: [0, 1] }], acts: ['admire'], sys: 1 },
  towel: { n: 'Beach towel', w: 1, d: 1, env: 0, p: 0, cols: ['#4aa3d8', '#e8604c', '#f2b84b'], layer: 'item', acts: [], sys: 1 },
  gifts: { n: 'Presents', w: 1, d: 1, env: 4, p: 0, cols: ['#e8604c', '#4aa3d8', '#6bbf73'], layer: 'item', acts: ['unwrap'], sys: 1 },
  nestegg: { n: 'Painted bird', w: 1, d: 1, env: 0, p: 0, cols: ['#e8604c', '#4aa3d8', '#f2b84b', '#8661b0', '#6bbf73'], layer: 'item', acts: ['findbird'], sys: 1 },
});
Object.assign(OBJKIND, { herbs: 'cer' });
const jarBunch = (c, n, y, r) => Array.from({ length: n }, (_, i) => { const a = i * 2.4, q = r * Math.sqrt(i / n), X = Math.cos(a) * q, Z = Math.sin(a) * q, h = y + .05 - q * .35; return [C(.004, h - .06, 'leaf:#5f8a4a', X * .6, .06, Z * .6), Array.from({ length: 5 }, (_, k) => S(.022, 'fab:' + (i % 3 ? c : '#fff8ec'), X + Math.cos(k * 1.257) * .02, h, Z + Math.sin(k * 1.257) * .02, 1, .5, 1)), S(.013, 'fab:#f2c14e', X, h + .01, Z)]; });
const swag1 = (f, y0, sag) => Array.from({ length: 9 }, (_, i) => { const t = i / 8, x = -1.3 + t * 2.6, y = y0 - sag * (1 - (2 * t - 1) ** 2); return f(x, y, i); });
Object.assign(MODEL, {
  fruittree: c => [Lt([[.13, 0], [.08, .15], [.065, .8], [.05, 1.4], [0, 1.6]], 'wood:#7a5a40', 0, 0, 0, 10), limbs('wood:#7a5a40', 1.5, [5, 2, 2]), crown(190, [[0, 1.7, 0, .7, .52, .7], [.38, 1.5, .2, .42, .34, .42], [-.4, 1.55, -.15, .42, .34, .42], [.05, 1.5, -.42, .38, .3, .36]], .34, 'leaf:#6aa555', { fall: 1 })],
  berrybush: c => [crown(100, [[0, .42, 0, .44, .36, .42]], .26, 'leaf:#558f48', { fall: 1, pic: 3 }), [0, 1, 2, 3].map(i => C(.012, .5, 'wood:#6f4d35', Math.cos(i * 1.6) * .08, 0, Math.sin(i * 1.6) * .08, .006, 6))],
  herbs: c => [R(.86, .3, .42, c, 0, 0, 0, .03), B(.78, .02, .34, 'stone:#4d3728', 0, .285, 0), [-.27, 0, .27].map((x, i) => leaves([40, 26, 46][i], [[x, .42, 0, .12, .13, .13]], [.05, .16, .07][i], 'leaf:' + ['#7fa88a', '#6fae58', '#4c8a4a'][i], { w: [.5, .14, .7][i], droop: -.6 })), B(.05, .07, .01, WOOD, -.14, .3, .17)],
  flowerbed: c => [[-.44, .44].map(z => B(1.9, .12, .05, 'stone:#9a9488', 0, 0, z)), [-.93, .93].map(x => B(.05, .12, .9, 'stone:#9a9488', x, 0, 0)), B(1.82, .09, .84, 'stone:#5a4030', 0, 0, 0), leaves(120, [[-.45, .22, 0, .46, .15, .36], [.45, .22, 0, .46, .15, .36]], .14, 'leaf:#5a9a4a', { droop: -.8 }), Array.from({ length: 34 }, (_, i) => { const x = -.85 + (i * .618 % 1) * 1.7, z = -.34 + (i * .381 % 1) * .68, y = .32 + (i % 4) * .055, f = 'fab:' + [bare(c), '#fff8ec', shade(bare(c), .8)][i % 3]; return [C(.005, y - .08, 'leaf:#5f8a4a', x, .08, z), Array.from({ length: 6 }, (_, k) => S(.026, f, x + Math.cos(k * 1.047) * .026, y, z + Math.sin(k * 1.047) * .026, 1, .5, 1)), S(.017, 'fab:#f2c14e', x, y + .01, z)]; })],
  greenhouse: c => { const f = 'paint:' + bare(c), gl = glass('#dff3ee', .2); return [[-1.42, 1.42].flatMap(x => [-1.42, 0, 1.42].map(z => B(.06, 1.7, .06, f, x, 0, z))), [-1.42, 1.42].map(z => [B(2.9, .06, .06, f, 0, 1.68, z), B(2.9, .3, .05, 'brick:#b06a50', 0, 0, z), [-.7, .7].map(x => B(.05, 1.7, .05, f, x, 0, z))]), [-1.42, 1.42].map(x => [B(.06, .06, 2.9, f, x, 1.68, 0), B(.05, .3, 2.9, 'brick:#b06a50', x, 0, 0)]), B(2.94, .06, .06, f, 0, 2.4, 0), [-1.42, -.7, 0, .7, 1.42].map(x => [1, -1].map(q => { const m = B(.045, .045, 1.62, f, x, 0, 0); m.position.set(x, 2.05, q * .72); m.rotation.x = q * .46; return m; })), [1, -1].map(q => { const m = B(2.86, .012, 1.6, gl, 0, 0, 0); m.position.set(0, 2.07, q * .72); m.rotation.x = q * .46; return m; }), [-1.4, 1.4].map(z => B(2.8, 1.38, .012, gl, 0, .3, z)), [-1.4, 1.4].map(x => B(.012, 1.38, 2.8, gl, x, .3, 0)), [-.5, .5].map(z => [B(1.9, .2, .8, 'wood:#9a6a40', 0, 0, z), B(1.8, .02, .7, 'stone:#4f3829', 0, .19, z)])]; },
  compost: c => [[-.4, .4].flatMap(x => [-.36, .36].map(z => B(.07, .78, .07, c, x, 0, z))), [0, 1, 2, 3, 4].map(i => [[-.4, .4].map(x => B(.03, .11, .7, c, x, .05 + i * .15, 0)), [-.36, i > 2 ? null : .36].map(z => z && B(.78, .11, .03, c, 0, .05 + i * .15, z))]), S(.36, 'stone:#4a3525', 0, .5, 0, 1, .5, .9), leaves(26, [[0, .62, 0, .28, .08, .26]], .1, 'leaf:#8a9a4a'), S(.05, 'plas:#e98328', .1, .68, .1), rot(S(.05, 'plas:#f3c33c', -.12, .68, .05, 1.8, .5, .6), 0, .6, 0)],
  scarecrow: c => [C(.03, 1.7, 'wood:#8a6a44', 0, 0, 0), rot(C(.025, 1.3, 'wood:#8a6a44', 0, .53, 0), 0, 0, 1.5708), Q(.42, .52, .24, 'fab:' + bare(c), 0, .82, 0, .3), [-.4, .4].map(x => Q(.42, .15, .16, 'fab:' + bare(c), x, 1.1, 0, .4)), Q(.38, .36, .22, 'fab:#4d5a78', 0, .52, 0, .3), [-.62, .62].map(x => leaves(14, [[x, 1.17, 0, .08, .05, .05]], .15, 'leaf:#d9b45a', { w: .1 })), leaves(20, [[0, .5, 0, .16, .05, .1]], .18, 'leaf:#d9b45a', { w: .1, droop: 1 }), S(.15, 'fab:#e2c79a', 0, 1.5, 0, 1, 1.1, 1), S(.015, INK, -.05, 1.53, .14), S(.015, INK, .055, 1.53, .14), rot(cone(.025, .12, 'plas:#e98328', 0, 1.44, .2, 8), 1.57, 0, 0), C(.27, .02, 'fab:#c9a45a', 0, 1.6, 0), C(.15, .16, 'fab:#c9a45a', 0, 1.61, 0, .12), B(.1, .1, .01, 'fab:#8661b0', .08, .95, .13)],
  hive: c => [legs(.2, .16, .16, 'wood:#7a5436', .025), [0, 1, 2].map(i => [B(.54, .2, .46, i % 2 ? '#f3efe6' : c, 0, .16 + i * .205, 0), B(.16, .03, .02, 'wood:#7a5436', 0, .26 + i * .205, .235)]), B(.62, .05, .54, 'metal:#9aa3a8', 0, .78, 0), B(.24, .025, .06, INK, 0, .175, .225), B(.3, .015, .1, 'wood:#9a6a40', 0, .16, .28)],
  firebowl: c => [Lt([[0, 0], [.2, 0], [.16, .06], [.1, .12], [.3, .22], [.42, .36], [.4, .37], [.28, .26], [0, .22]], 'metal:' + bare(c)), [0, 1, 2, 3].map(i => rot(C(.045, .5, 'wood:#5b3a26', Math.cos(i * 1.57) * .16, .26, Math.sin(i * 1.57) * .16), Math.sin(i * 1.57) * -.6, 0, Math.cos(i * 1.57) * .6)), S(.15, glow('#ff7a2a', 1.4), 0, .3, 0, 1, .4, 1), [0, 1, 2].map(i => rot(cone(.07, .28, glow(i % 2 ? '#ffb04a' : '#ff8a30', 1.6), Math.cos(i * 2.1) * .07, .34, Math.sin(i * 2.1) * .07, 7), .1 * i, 0, .1))],
  bunting: c => [[-1.35, 1.35].map(x => [C(.025, 2.3, 'wood:#b98a5a', x, 0, 0), S(.04, 'paint:' + c, x, 2.32, 0)]), swag1((x, y, i) => [rot(C(.005, .335, '#f3efe6', x + .165, y - (i < 4 ? .02 : -.02), 0), 0, 0, 1.57 + (i - 3.5) * .06), i < 8 ? rot(C(.13, .006, 'fab:' + [bare(c), '#f7f3ea', shade(bare(c), .75), '#6bbf73'][i % 4], x + .16, y - .1, 0, .13, 3), 1.57, 0, 0) : null], 2.2, .22)],
  lampions: c => [[-1.35, 1.35].map(x => C(.025, 2.3, 'wood:#6f4d35', x, 0, 0)), swag1((x, y, i) => [rot(C(.004, .335, INK, x + .165, y, 0), 0, 0, 1.57 + (i - 3.5) * .06), i % 2 ? [S(.12, 'LAMP#' + (i % 4 > 1 ? 'ffe2a0' : bare(c).slice(1)), x, y - .16, 0, 1, .85, 1), C(.035, .015, INK, x, y - .07, 0), C(.035, .015, INK, x, y - .27, 0)] : null], 2.2, .22)],
  rosearch: c => { const o = []; for (let i = 0; i <= 26; i++) { const t = i / 26, a = Math.PI * t, x = -.78 * Math.cos(a), y = i < 7 ? i / 7 * 1.5 : i > 19 ? (26 - i) / 7 * 1.5 : 1.5 + Math.sin((i - 6.5) / 13 * Math.PI) * .72, X = i < 7 ? -.78 : i > 19 ? .78 : -.78 * Math.cos((i - 6.5) / 13 * Math.PI); o.push(S(.075, 'fab:' + (i % 3 ? bare(c) : '#fffaf0'), X, y + .05, .1 + (i % 2) * .06), S(.05, 'fab:' + shade(bare(c), .85), X + .04, y + .12, -.12), [X, y]); } const l = o.filter(e => Array.isArray(e)); return [[-.78, .78].flatMap(x => [-.18, .18].map(z => B(.05, 1.6, .05, 'paint:#fffaf0', x, 0, z))), o.filter(e => !Array.isArray(e)), leaves(260, l.map(([x, y]) => [x, y + .04, 0, .11, .13, .2]), .12, 'leaf:#4f8a4a')]; },
  posy: c => [Lt([[0, 0], [.045, 0], [.05, .06], [.035, .1], [.042, .12], [.036, .12], [.03, .1], [0, .09]], glass('#cfe9f2', .5)), jarBunch(c, 11, .24, .1), leaves(16, [[0, .15, 0, .08, .05, .08]], .07, 'leaf:#4f8f55')],
  leafheap: () => [S(.4, 'stone:#a8621f', 0, 0, 0, 1, .5, 1), ['#c9772a', '#b8471d', '#d9a53a', '#8f5a22'].map((c, i) => leaves(70, [[0, .08, 0, .5, .26, .5]], .12 + i * .004, 'leaf:' + c, { w: .7 }))],
  snowman: c => [S(.34, 'paint:#eef3f8', 0, .28, 0, 1, .92, 1), S(.25, 'paint:#eef3f8', 0, .75, 0, 1, .95, 1), S(.18, 'paint:#eef3f8', 0, 1.1, 0), S(.018, INK, -.06, 1.14, .165), S(.018, INK, .06, 1.14, .165), rot(cone(.024, .18, 'plas:#e98328', 0, 1.02, .24, 8), 1.57, 0, 0), [0, 1, 2].map(i => S(.018, INK, 0, .68 + i * .08, .245 - (i % 2) * .004)), Lt([[.16, 0], [.21, .02], [.2, .07], [.15, .06]], 'fab:' + c, 0, .93, 0, 18), rot(B(.08, .24, .03, 'fab:' + c, .1, .74, .22), -.12, 0, -.2), C(.2, .015, INK, 0, 1.24, -.01), C(.125, .16, INK, 0, 1.25, -.01), [-1, 1].map(q => rot(C(.012, .42, 'wood:#5b3a26', q * .22, .8, 0, .007, 6), 0, 0, -q * 1.1))],
  towel: c => [B(.78, .012, 1.75, 'fab:' + c, 0, 0, 0), [-.6, -.2, .2, .6].map(z => B(.785, .013, .1, 'fab:#f7f3ea', 0, 0, z))],
  gifts: c => [[-.18, 0, .1, .3, '#e8604c'], [.16, .06, .1, .24, '#4aa3d8'], [0, -.2, .16, .26, '#6bbf73'], [-.02, .02, .2, .2, '#f2b84b']].map(([x, z, h, s, k], i) => { const y = i > 2 ? .2 : 0, H = .2 - (i > 2 ? .06 : 0); return [R(s, H, s, 'paint:' + k, x, y, z, .008), B(s + .006, H + .004, .03, '#fffaf0', x, y, z), B(.03, H + .004, s + .006, '#fffaf0', x, y, z), [-1, 1].map(q => rot(S(.035, 'fab:#fffaf0', x + q * .03, y + H + .02, z, 1, .5, .5), 0, 0, q * .5))]; }),
  nestegg: c => [S(.07, 'wood:' + c, 0, .075, 0, .85, .85, 1.25), S(.045, 'wood:' + c, 0, .145, .065), rot(cone(.012, .04, 'plas:#e98328', 0, .125, .12, 6), 1.57, 0, 0), S(.007, INK, .025, .155, .098), S(.007, INK, -.025, .155, .098), rot(B(.07, .012, .09, 'wood:' + shade(c, .8), 0, .07, -.11), .4, 0, 0), S(.045, 'paint:#fffaf0', 0, .07, .035, .8, .8, .8), [0, 1, 2].map(i => S(.012, 'paint:#fffaf0', .055, .09, -.02 - i * .025))],
});
{ const f = objModel; objModel = function (type, ci) { if (type === 'platter') objCache['platter' + (ci || 0)] ||= foodModel(ci || 0, 1); return f(type, ci); }; }

/* ---------- things in the hand, on the head, and movements ---------- */
const brolly = c => () => [G3(C(.006, .72, STEEL, 0, -.05, 0), rot(ringL(.03, .007, WOOD, 0, -.07, 0), 1.57), Array.from({ length: 8 }, (_, i) => { const g = new THREE.BufferGeometry(), a = i * .7854, b = a + .7854, m = a + .3927, P = (t, r, y) => [Math.cos(t) * r, y, Math.sin(t) * r], T1 = [0, .72, 0], p = [], tri = (...q) => q.forEach(v => p.push(...v)); for (const [A, B1] of [[a, m], [m, b]]) { const e = A === a ? .56 : .5, f = A === a ? .5 : .56; tri(T1, P(B1, f * .55, .66), P(A, e * .55, .66), P(A, e * .55, .66), P(B1, f * .55, .66), P(B1, f, .5), P(A, e * .55, .66), P(B1, f, .5), P(A, e, .5)); } const q = p.length / 3, tri2 = []; for (let j = 0; j < q; j += 3) tri2.push(j, j + 1, j + 2, j, j + 2, j + 1); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(tri2); g.computeVertexNormals(); const nn = g.attributes.normal; for (let j = 0; j < nn.count; j++) nn.setXYZ(j, p[j * 3] * 1.2, .8, p[j * 3 + 2] * 1.2); return put(g, 'fab:' + (i % 2 ? c : shade(c, 1.12)), 0, 0, 0); })), 'R', [0, -.1, 0], [Math.PI, 0, 0]];
const FEASTPROPS = {
  knife: () => [G3(B(.012, .13, .03, STEEL, 0, 0, 0), C(.011, .09, INK, 0, -.09, 0)), 'R', [.01, -.09, .02], [1.9, 0, 0]],
  rake: () => [G3(C(.011, 1.2, WOOD, 0, -.75, 0), B(.4, .02, .03, 'metal:#6a7a5a', 0, -.78, 0), Array.from({ length: 9 }, (_, i) => rot(C(.005, .12, 'metal:#6a7a5a', -.18 + i * .045, -.88, .02, .004, 5), .3, 0, 0))), 'R', [0, -.08, 0]],
  snowball: () => [S(.045, 'paint:#f4f8fc', 0, 0, 0), 'R', [0, -.1, .03]], stick: () => [G3(C(.006, .7, 'wood:#7a5436', 0, 0, 0, .004, 6), S(.02, 'cer:#a8502c', 0, .7, 0, 1, 2.6, 1)), 'R', [0, -.1, .02], [1.2, 0, 0]],
  sparkler: () => [G3(C(.003, .24, STEEL, 0, 0, 0), S(.028, glow('#ffe9a8', 5), 0, .25, 0)), 'R', [0, -.1, .02], [1.2, 0, 0]], bouquet: () => [G3(jarBunch('#f3a6b4', 11, .16, .09), leaves(14, [[0, .13, 0, .09, .04, .09]], .07, 'leaf:#4f8a4a'), cone(.03, .14, 'fab:#fffaf0', 0, -.06, 0, 10)), 'R', [0, -.1, .04], [.7, 0, 0]],
  flute: () => [G3(C(.003, .07, glass('#dff1f6', .5), 0, .02, 0), C(.024, .004, glass('#dff1f6', .5), 0, .015, 0), C(.013, .09, 'cer:#f2d98a', 0, .09, 0, .019)), 'R', [.03, -.1, -.03], [Math.PI / 2, 0, 0]],
  basket: () => [G3(Lt([[0, 0], [.09, 0], [.13, .1], [.125, .1], [.085, .012], [0, .012]], 'wood:#b98a4a', 0, -.24, 0, 16), rot(ringL(.11, .008, 'wood:#9a6f38', 0, -.14, 0), 1.57), ['#cf3a26', '#5f9e45', '#e98328', '#a3c656', '#f3c33c'].map((c, i) => S(.035, 'cer:' + c, Math.cos(i * 1.26) * .06, -.13, Math.sin(i * 1.26) * .06))), 'L', [0, -.09, .02]],
  umbrella: brolly('#d9486b'), umbrella2: brolly('#3f7fb0'), umbrella3: brolly('#e0a83a'), umbrella4: brolly('#4d5560'),
};
/** hats that belong to a day and not to a wardrobe: made for a head of radius .1 around 0,0,0 */
const FHATS = {
  straw: () => [C(.2, .012, 'fab:#d9b45a', 0, .055, 0), C(.108, .085, 'fab:#d9b45a', 0, .06, -.005, .092), C(.11, .02, 'fab:#c9525a', 0, .066, -.005)], party: () => [cone(.062, .17, 'paint:#f2b84b', 0, .08, 0, 16), [0, 1, 2, 3, 4].map(i => S(.011, 'plas:' + ['#e8604c', '#4aa3d8', '#6bbf73'][i % 3], Math.cos(i * 2.4) * (.05 - i * .008), .1 + i * .026, Math.sin(i * 2.4) * (.05 - i * .008))), S(.02, 'fab:#e8604c', 0, .255, 0)],
  crown: () => [Lt([[.098, 0], [.104, .05], [.1, .05], [.094, 0]], 'metal:#e3b23c', 0, .055, 0, 20), Array.from({ length: 8 }, (_, i) => [cone(.02, .05, 'metal:#e3b23c', Math.cos(i * .785) * .1, .1, Math.sin(i * .785) * .1, 4), S(.01, 'cer:' + (i % 2 ? '#cf3a26' : '#4aa3d8'), Math.cos(i * .785) * .104, .08, Math.sin(i * .785) * .104)])],
  witch: () => [C(.21, .01, 'fab:#2c2540', 0, .055, 0), rot(cone(.1, .3, 'fab:#2c2540', 0, .06, 0, 18), -.12, 0, .1), C(.102, .03, 'fab:#e98328', 0, .065, 0)], pirate: () => [S(.12, 'fab:#23242a', 0, .07, 0, 1.55, .62, .95), B(.2, .012, .02, 'fab:#f3efe6', 0, .1, .1), S(.022, 'paint:#f3efe6', 0, .095, .112)],
  ears: () => [Lt([[.1, 0], [.106, .012], [.1, .024], [.095, .012]], 'fab:#f3efe6', 0, .05, 0, 20), [-1, 1].map(q => [rot(S(.04, 'fab:#f3efe6', q * .045, .19, 0, .7, 2.6, .45), 0, 0, -q * .16), rot(S(.026, 'fab:#f3a6b4', q * .046, .19, .012, .7, 2.6, .4), 0, 0, -q * .16)])], chef: () => [C(.1, .07, 'fab:#fffaf0', 0, .05, 0), S(.12, 'fab:#fffaf0', 0, .15, 0, 1.05, .6, 1.05)],
  wreath: () => [leaves(46, Array.from({ length: 12 }, (_, i) => [Math.cos(i * .524) * .104, .06, Math.sin(i * .524) * .104, .022, .02, .022]), .05, 'leaf:#5f9a45'), Array.from({ length: 12 }, (_, i) => S(.02, 'fab:' + ['#f3a6b4', '#fffaf0', '#f2c14e', '#8661b0'][i % 4], Math.cos(i * .524) * .114, .068, Math.sin(i * .524) * .114, 1, .7, 1))],
  veil: () => [Lt([[.09, .1], [.112, .05], [.12, -.05], [.17, -.24], [.2, -.42]], '#fffaf0', 0, 0, -.02, 24), Array.from({ length: 9 }, (_, i) => S(.018, 'fab:#fffaf0', Math.cos(i * .7) * .1, .085, Math.sin(i * .7) * .1))], bobble: () => [Lt([[.106, .02], [.112, .06], [.098, .11], [.05, .155], [0, .165]], 'fab:#c9525a', 0, 0, -.005, 20), Lt([[.108, 0], [.118, .02], [.108, .04]], 'fab:#f3efe6', 0, .025, -.005, 20), S(.032, 'fab:#f3efe6', 0, .185, -.005)],
};
const hatModel = k => geoObj('fhat' + k, () => FHATS[k]().flat(9).map(m => { if (k === 'veil' && m.geometry.type === 'LatheGeometry') m.geometry = new THREE.LatheGeometry(m.geometry.parameters.points, 24, .95, 4.38), m.material = hatModel.v = hatModel.v || new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .42, side: THREE.DoubleSide, roughness: .9, depthWrite: false }); return m; }));
