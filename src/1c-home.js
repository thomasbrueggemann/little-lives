/* ============================================================
   Things for the home in eight styles: what they are called, cost and do.
   Their models are in 3c-home.js
   ============================================================ */
const homeS = {
  /* cl = cloth colours, cw = colours of wood and lacquer, kw = what the second kind is made of, t = table top, m = metal, a = accent, l = linen */
  co: { n: 'Country house', ic: '🐓', cl: ['#b5574a', '#7d9a7a', '#6f8fa8', '#dccba6'], cw: ['#efe8d8', '#a9bfa6', '#8fa9bd', '#b5574a'], kw: 'paint', t: 'wood:#b98a55', w: 'wood:#b98a55', m: 'metal:#6f6454', a: 'fab:#a8483e', l: 'fab:#f3ead6' },
  mo: { n: 'Plain modern', ic: '🏙️', cl: ['#8f959b', '#2f3338', '#e7e4dc', '#5f7f95'], cw: ['#f4f3ef', '#8f959b', '#2c2e35', '#d9b98c'], kw: 'paint', t: 'cer:#f4f3ef', w: 'paint:#f1f0ec', m: 'metal:#2b2d31', a: 'fab:#3a3f46', l: 'fab:#f7f5f0' },
  mi: { n: 'Mid-century', ic: '🛸', cl: ['#d99a2b', '#5f7a4f', '#c2562f', '#3f7f86'], cw: ['#8a5732', '#b5763f', '#5b3a26'], kw: 'wood', t: 'wood:#8a5732', w: 'wood:#8a5732', m: 'metal:#c9a24a', a: 'fab:#c2562f', l: 'fab:#efe3cc' },
  gr: { n: 'Grandmother’s parlour', ic: '🫖', cl: ['#a8566a', '#6d7f4f', '#5a6f9a', '#cfae82'], cw: ['#5e3322', '#7d4527', '#3a211a'], kw: 'wood', t: 'wood:#6f3d28', w: 'wood:#5e3322', m: 'metal:#b08d4a', a: 'fab:#b56576', l: 'fab:#fbf4e6' },
  st: { n: 'Student flat', ic: '🍕', cl: ['#3fa7d6', '#f2673a', '#9ccc3c', '#e85d9a'], cw: ['#e3c08d', '#f2b84b', '#3fa7d6', '#e85d9a'], kw: 'wood', t: 'wood:#e3c08d', w: 'wood:#dcb27a', m: 'metal:#b9bec4', a: 'fab:#f2b84b', l: 'fab:#ffffff' },
  el: { n: 'Elegant', ic: '🥂', cl: ['#1f5c50', '#6b2440', '#263a63', '#e9dfcb'], cw: ['#1f2226', '#efe9dc', '#1f4a42', '#5a1f33'], kw: 'cer', t: 'cer:#efebe4', w: 'cer:#1f2226', m: 'metal:#dcb75e', a: 'fab:#dcb75e', l: 'fab:#f4eee2' },
  se: { n: 'Seaside', ic: '🐚', cl: ['#4f8fb5', '#d9705e', '#7fb5a5', '#3d5a78'], cw: ['#e4dccb', '#8fb3c4', '#c7a877'], kw: 'wood', t: 'wood:#d8ccb2', w: 'wood:#dcd3c1', m: 'metal:#9fb0b5', a: 'fab:#d9705e', l: 'fab:#fbf8ef' },
  wo: { n: 'Workshop', ic: '🔩', cl: ['#8a5230', '#3a2a22', '#55606a', '#a8793f'], cw: ['#8a623d', '#5b3f28', '#a9825a'], kw: 'wood', t: 'wood:#7a5533', w: 'wood:#8a623d', m: 'metal:#3c3f44', a: 'lea:#7a4526', l: 'fab:#d8cdb8' },
};
/** what the pieces of a style are made of when it is not the wood of the house */
const homeFab = { Chair: { mo: 'plas', gr: 'fab', st: 'plas', el: 'fab', se: 'fab', wo: 'metal' }, Arm: { wo: 'lea' }, Sofa: { wo: 'lea' } };
/** kind: [what it is used like, price, room, more] */
const homeK = {
  Chair: ['chair', 90, 1], Arm: ['armchair', 380, 3], Sofa: ['sofa', 700, 4], Table: ['table', 270, 2], Coffee: ['coffee', 160, 2], Side: ['nightstand', 90, 1, { light: 0 }], Desk: ['computer', 260, 2, { as: 'desk', cat: 'table', tech: 0, acts: ['homework'] }],
  Bed: ['bed1', 380, 2, { cl: 1 }], Bedd: ['bed2', 850, 5, { cl: 1 }], Ward: ['dresser', 320, 2], Books: ['bookcase', 400, 3], Count: ['counter', 230, 1], Sink: ['ksink', 320, 1], Cup: ['counter', 130, 2, { as: 'cupboard', layer: 'wall', cat: 'kitchen' }],
  Floor: ['lamp', 110, 3, { lc: 1 }], Lamp: ['lamp', 60, 2, { as: 'tlamp', layer: 'top', light: [0, .3, 0], lc: 1 }], Ceil: ['lamp', 110, 3, { as: 'clamp', layer: 'ceil', light: [0, 2, 0], lc: 1 }], Wall: ['sconce', 90, 3, { lc: 1 }], Rug: ['rug', 190, 5, { cl: 1 }], Curt: ['rug', 80, 3, { as: 'curtain', cat: 'decor', w: 1, d: 1, layer: 'win', cl: 1 }], Pic: ['painting', 170, 5], Mirr: ['mirror', 170, 3],
};
/** how dear, how good and how lovely the things of a style are, and how many days they stay new */
const homeQ = { co: [1, 1.05, 1.1, 40], mo: [1.15, 1.1, 1.2, 36], mi: [1.5, 1.2, 1.5, 46], gr: [.8, .95, 1.1, 50], st: [.36, .78, .5, 14], el: [3.2, 1.45, 2.4, 60], se: [.9, 1, 1, 30], wo: [.95, 1.1, 1, 60] };
for (const s in homeS) for (const k in homeK) {
  const [as, p, env, x] = homeK[k], b = OBJ[as], [f, q, e, last] = homeQ[s], P = p * f, S0 = homeS[s];
  OBJ[s + k] = { ...b, n: s + k, pn: 0, as, sty: s, q, last, p: Math.round(P / (P > 1000 ? 50 : P > 200 ? 10 : 5)) * (P > 1000 ? 50 : P > 200 ? 10 : 5), env: Math.max(0, Math.round(env * e)), cols: x?.lc ? ['#f5d9a0', S0.cl[0], S0.cl[2]] : k === 'Chair' && homeFab.Chair[s] !== 'fab' ? (s === 'wo' ? ['#c9502f', '#2f3338', '#8d9298', '#4f8f8a'] : S0.cw) : s === 'el' && (k === 'Pic' || k === 'Mirr') ? ['#dcb75e', '#c9ced3', '#3c3f44'] : homeFab[k] || x?.cl ? S0.cl : S0.cw, acts: [...b.acts], d1: '', ...x };
}

/** one of a kind: [like what, shelf, price, room, colours, more] */
const homeX = {
  corner: ['sofa', 'seat', 1480, 7, ['#7d8a96', '#c2562f', '#e2d3b0', '#5f7a4f'], { w: 3, d: 2, slots: [seat(-.86, .47, -.4), seat(.02, .47, -.4), { on: [.98, .47, .36, 3, 'sit'] }] }],
  rocker: ['armchair', 'seat', 290, 3, ['#8a623d', '#f3efe6', '#3a211a'], { slots: [seat(0, .48, .04)] }],
  pouffe: ['chair', 'seat', 85, 2, ['#a8566a', '#d99a2b', '#3f7f86', '#e2d3b0'], { slots: [seat(0, .44, .02)] }],
  stool: ['chair', 'seat', 40, 0, ['#c98f55', '#f3efe6', '#4a86c5'], { q: .85, slots: [seat(0, .48, 0)] }],
  barstool: ['chair', 'seat', 130, 1, ['#2c2e35', '#a93f49', '#8a5230'], { slots: [seat(0, .73, 0)] }],
  hallseat: ['bench', 'seat', 260, 3, ['#efe8d8', '#8fa9bd', '#7d9a7a'], { slots: [seat(-.45, .53, .03), seat(.45, .53, .03)] }],
  eggseat: ['armchair', 'seat', 890, 6, ['#d99a2b', '#c2562f', '#3f7f86'], { q: 1.4, slots: [seat(0, .5, .06)] }],
  faint: ['sofa', 'seat', 980, 7, ['#7a2b46', '#5a6f9a', '#6d7f4f'], { q: 1.25 }],
  throne: ['armchair', 'seat', 3600, 16, ['#6b2440', '#263a63'], { q: 1.6 }],
  bunk: ['bed1', 'bed', 560, 2, ['#4aa3d8', '#e8604c', '#6bbf73'], { q: .95, slots: [{ on: [0, .56, .8, 0, 'sleep'] }, { on: [0, 1.62, .8, 0, 'sleep'] }] }],
  roundbed: ['bed2', 'bed', 2400, 11, ['#8661b0', '#c9525a', '#1f5c50'], { q: 1.35 }],
  rocket: ['bed1', 'bed', 640, 5, ['#3d5a98', '#f2a03d', '#2f8f83'], { q: 1.15 }],
  moses: ['crib', 'kids', 130, 2, ['#bfe0dc', '#f6c8d0', '#f5d9a0'], { q: .9 }],
  cradle: ['crib', 'kids', 520, 6, ['#bfe0dc', '#f6c8d0', '#f5d9a0'], { q: 1.3 }],
  drawers: ['dresser', 'bed', 210, 2, ['#8a5732', '#efe8d8', '#5e3322'], {}],
  vanity: ['mirror', 'bed', 620, 6, ['#efe9dc', '#5e3322', '#1f2226'], { q: 1.25 }],
  coats: ['', 'decor', 75, 3, ['#8a623d', '#f3efe6', '#3a211a'], {}],
  coffeebar: ['', 'table', 150, 3, ['#efebe4', '#2c2e35', '#7d9a7a'], {}],
  island: ['counter', 'kitchen', 640, 4, ['#3d5a68', '#7d9a7a', '#efe8d8'], { w: 2, q: 1.2 }],
  retrofrd: ['fridge', 'kitchen', 980, 5, ['#8fc9bd', '#e8604c', '#f5d9a0'], { q: 1.4 }],
  minifrd: ['fridge', 'kitchen', 220, 0, ['#f4f4f0', '#3fa7d6', '#2c2e35'], { q: .6 }],
  tworing: ['stove', 'kitchen', 160, 0, ['#3fa7d6', '#f2673a', '#9ccc3c'], { q: .72 }],
  ironrng: ['stove', 'kitchen', 1250, 6, ['#2f5d55', '#2c2e35', '#a8483e'], { q: 1.35 }],
  pulltoi: ['toilet', 'bath', 480, 3, ['#7d4527', '#5b3a26'], { q: 1.1 }],
  goldtoi: ['toilet', 'bath', 3900, 14, ['#dcb75e'], { q: 1.4 }],
  washstd: ['basin', 'bath', 440, 4, ['#5e3322', '#efe8d8', '#1f4a42'], { q: 1.1 }],
  clawtub: ['tub', 'bath', 1700, 8, ['#fbfaf5', '#8fa9bd', '#a8566a'], { q: 1.4 }],
  rainshwr: ['shower', 'bath', 1300, 5, ['#8fa3a8', '#e7e4dc', '#3f7f86'], { q: 1.4 }],
  towels: ['', 'bath', 60, 3, ['#8fb3c4', '#e58bb0', '#d9705e'], {}],
  kclock: ['', 'decor', 40, 2, ['#e8604c', '#2f8f83', '#f2b84b'], { layer: 'wall', dial: [0, 1.75, -.402, .115] }],
  stclock: ['', 'decor', 190, 5, ['#3c3f44', '#7d9a7a'], { layer: 'wall', dial: [0, 1.7, -.188, .19] }],
  gclock: ['', 'decor', 1100, 13, ['#5e3322', '#8a5732', '#1f2226'], { dial: [0, 1.68, -.064, .15], pend: 1 }],
  cuckoo: ['', 'decor', 420, 8, ['#7d4527', '#3a211a', '#c7a877'], { layer: 'wall', dial: [0, 1.71, -.29, .066], bird: 1 }],
  aclock: ['', 'decor', 25, 1, ['#e8604c', '#8fc9bd', '#c9ced3'], { layer: 'top', dial: [0, .09, .036, .044] }],
  candle: ['', 'light', 25, 2, ['#fbf6ea', '#a8483e', '#3d5a78'], { layer: 'top', light: [0, .25, 0], warm: 0 }],
  candelab: ['', 'light', 240, 6, ['#dcb75e', '#c9ced3'], { layer: 'top', light: [0, .4, 0] }],
  tallvase: ['', 'decor', 60, 4, ['#8fc9bd', '#c2562f', '#3d5a78'], { layer: 'top' }],
  grassvase: ['', 'decor', 45, 3, ['#e7e4dc', '#c2562f', '#55606a'], { layer: 'top' }],
  ming: ['', 'decor', 1900, 16, ['#3d5a98', '#a8483e'], { layer: 'top' }],
  fruit: ['', 'decor', 35, 2, ['#f3efe6', '#8fa9bd', '#8a5732'], { layer: 'top' }],
  goldfish: ['', 'decor', 70, 4, ['#ecd9ae', '#e58bb0', '#6fb6d6'], { layer: 'top' }],
  snowglobe: ['', 'decor', 55, 3, ['#a8483e', '#d9a52e', '#3d5a78'], { layer: 'top' }],
  bust: ['', 'decor', 380, 8, ['#e9e5dc', '#8a8f8a', '#b08d4a'], { layer: 'top' }],
  cactlet: ['', 'decor', 15, 1, ['#c2562f', '#f2b84b', '#8fa9bd'], { layer: 'top' }],
  orchid: ['', 'decor', 95, 6, ['#d98ab8', '#fbfaf5', '#d9b43c'], { layer: 'top' }],
  bonsai: ['', 'decor', 260, 7, ['#3f6f78', '#8a4a32'], { layer: 'top' }],
  photo: ['', 'decor', 30, 3, ['#8a5732', '#dcb75e', '#f3efe6'], { layer: 'top', pics: [[0, .125, .0126, .15, .2, -.16]] }],
  photos: ['painting', 'decor', 120, 7, ['#8a5732', '#2c2e35', '#dcb75e'], { pics: [[-.32, 1.72, -.423, .25, .19], [0, 1.78, -.423, .21, .25], [.31, 1.7, -.423, .23, .19], [-.18, 1.42, -.423, .29, .21], [.18, 1.42, -.423, .23, .27]] }],
  wshelf: ['', 'decor', 90, 4, ['#8a5732', '#f3efe6', '#2c2e35'], { layer: 'wall' }],
  pshelf: ['', 'decor', 75, 5, ['#c7a877', '#f3efe6', '#5b3a26'], { layer: 'wall' }],
  moose: ['painting', 'decor', 340, 8, ['#8a6a4a', '#b8a88a', '#6f8fa8'], {}],
  rubber: ['plant', 'decor', 95, 5, ['#e7e4dc', '#c2562f', '#3d5a68'], {}],
  palm: ['plant', 'decor', 240, 8, ['#c9a26a', '#e7e4dc', '#2c2e35'], {}],
  cactus: ['plant', 'decor', 70, 4, ['#c2562f', '#f2b84b', '#8fa9bd'], {}],
  cheese: ['plant', 'decor', 160, 7, ['#e7e4dc', '#2c2e35', '#c2562f'], {}],
  fernstand: ['plant', 'decor', 130, 6, ['#5e3322', '#efe8d8', '#1f2226'], {}],
  olive: ['plant', 'decor', 280, 8, ['#c9b79a', '#8d9298', '#b5674a'], {}],
  hangpl: ['', 'decor', 55, 5, ['#f3efe6', '#c2562f', '#8fc9bd'], { layer: 'ceil' }],
  stonehand: ['statue', 'decor', 690, 11, ['#e9e5dc', '#8a8f8a', '#c2562f'], {}],
  bigegg: ['statue', 'decor', 1250, 15, ['#e6ddca', '#8fc9bd', '#a8566a'], {}],
  armour: ['statue', 'decor', 1600, 16, ['#c9ced3', '#8a7a5c', '#4a4d52'], {}],
  planets: ['', 'light', 180, 6, ['#ffd27a', '#ffb0a0'], { layer: 'ceil', light: [0, 2, 0] }],
  cases: ['', 'decor', 160, 5, ['#7a4526', '#3d5a78', '#a8483e'], {}],
  screen: ['', 'decor', 320, 8, ['#e9dfcb', '#1f4a42', '#a8483e'], { w: 2 }],
  disco: ['', 'light', 360, 5, ['#c9ced3', '#dcb75e'], { layer: 'ceil', light: [0, 2, 0] }],
  blobs: ['', 'light', 65, 4, ['#f2673a', '#9ccc3c', '#b08ad9'], { layer: 'top', light: [0, .3, 0] }],
  ironfire: ['fireplace', 'decor', 690, 8, ['#3c3f44', '#2f5d55', '#7a3a32'], { w: 1, light: [0, .5, .4] }],
  marbfire: ['fireplace', 'decor', 3200, 20, ['#dcb75e', '#efebe4', '#8a8f8a'], {}],
};
for (const k in homeX) { const [as, cat, p, env, cols, x] = homeX[k], b = OBJ[as] || { w: 1, d: 1 }; OBJ[k] = { ...b, n: k, as: as || undefined, pn: 0, cat, p, env, cols, q: x.q || (as ? 1 : undefined), acts: b.acts && b.layer === x.layer ? [...b.acts] : [], d1: '', ...x }; }
/** what they are called and what they are like, in the order above: English name | words | German name | words */
String.raw`Ladder-back chair|The seat is real rush. So is the creak.|der Sprossenstuhl|Der Sitz ist echtes Binsengeflecht. Das Knarren auch.
Farmhouse armchair|Built for one person and one hen.|der Bauernsessel|Gebaut für einen Menschen und ein Huhn.
Manor sofa|Has seen three christenings and a goat.|das Gutshofsofa|Hat drei Taufen erlebt und eine Ziege.
Farmhouse table|Seats the whole harvest, if everybody keeps their elbows in.|der Bauerntisch|Reicht für die ganze Ernte, wenn alle die Ellbogen einziehen.
Blanket chest|A table with a lid. The trumpet is still in it.|die Deckentruhe|Ein Tisch mit Deckel. Die Trompete ist noch drin.
Milk cupboard|No milk. One drawer, and a smell of apples.|das Milchschränkchen|Keine Milch. Eine Schublade und ein Duft nach Äpfeln.
Letter desk|For letters that begin with “My dear”.|das Briefpult|Für Briefe, die mit „Meine Liebe“ beginnen.
Attic bed|You hear the rain in it, even downstairs.|das Kammerbett|Man hört darin den Regen, auch im Erdgeschoss.
Squire’s bed|Wide enough for two and their wellingtons.|das Gutsherrenbett|Breit genug für zwei samt Gummistiefeln.
Linen wardrobe|Lavender keeps the moths away. The moths have got used to it.|der Wäscheschrank|Lavendel vertreibt die Motten. Die Motten haben sich daran gewöhnt.
Vicarage bookcase|Sermons at the top, crime at the bottom.|das Pfarrhausregal|Oben Predigten, unten Krimis.
Pantry counter|Behind one of the doors is the good jam.|der Vorratsschrank|Hinter einer der Türen steht die gute Marmelade.
Butler sink|Deep enough for a ham, or a toddler.|die Butlerspüle|Tief genug für einen Schinken oder ein Kleinkind.
Plate cupboard|The good plates live here. You will never see them.|der Tellerschrank|Hier wohnt das gute Geschirr. Du wirst es nie sehen.
Turned floor lamp|Somebody did this by hand, on a wet Sunday.|die Drechsellampe|Das hat jemand von Hand gemacht, an einem nassen Sonntag.
Candlestick lamp|Gave up candles in 1950 and never looked back.|die Leuchterlampe|Hat 1950 mit den Kerzen aufgehört und es nie bereut.
Cartwheel lamp|Once drove to market. Now it just hangs.|die Wagenradlampe|Fuhr früher auf den Markt. Heute hängt sie nur noch herum.
Stable lantern|The horse has moved out.|die Stalllaterne|Das Pferd ist ausgezogen.
Plaited rug|Made from eleven old shirts.|der Flickenteppich|Aus elf alten Hemden.
Gingham curtains|Cheerful, even when it rains sideways.|der Karovorhang|Fröhlich, auch wenn es waagerecht regnet.
Portrait of a hen|She sat for it, for three weeks.|das Hennenporträt|Sie hat dafür Modell gesessen, drei Wochen lang.
Barn mirror|Kind to hats.|der Scheunenspiegel|Schmeichelt Hüten.
Shell chair|One piece of plastic with very good posture.|der Schalenstuhl|Ein Stück Plastik mit sehr guter Haltung.
Cube armchair|It is a cube. You will like it.|der Würfelsessel|Es ist ein Würfel. Er wird dir gefallen.
Block sofa|So low that getting up counts as sport.|das Blocksofa|So niedrig, dass Aufstehen als Sport zählt.
White table|Shows every crumb, and who dropped it.|der Klartisch|Zeigt jeden Krümel und wer ihn fallen ließ.
Flat coffee table|Hides the magazines you actually read.|der Flachtisch|Versteckt die Zeitschriften, die du wirklich liest.
Open cube|Put something in it, or do not. That is the whole idea.|der Hohlwürfel|Leg etwas hinein oder lass es. Das ist die ganze Idee.
Thin desk|Too thin for drawers. The pens live in hope.|der Dünnschreibtisch|Zu dünn für Schubladen. Die Stifte hoffen noch.
Platform bed|Nothing under it. Not even monsters.|das Podestbett|Nichts darunter. Nicht einmal Ungeheuer.
Wide platform bed|Two sides, no opinions.|das Doppelpodest|Zwei Seiten, keine Meinung.
Plain wardrobe|Contains fourteen grey jumpers.|der Glattschrank|Enthält vierzehn graue Pullover.
Cube shelves|The books lean in the stylish direction.|das Würfelregal|Die Bücher lehnen in die elegante Richtung.
Smooth counter|Nobody can find the handle. It is the black line.|der Glattunterschrank|Niemand findet den Griff. Es ist der schwarze Strich.
Black tap sink|The tap looks like a question mark. The question is who washes up.|die Schwarzhahnspüle|Der Hahn sieht aus wie ein Fragezeichen. Die Frage ist, wer abwäscht.
Flush cupboard|Fingerprints follow within the hour.|der Glatthängeschrank|Fingerabdrücke folgen innerhalb einer Stunde.
Arc lamp|Leans over your shoulder and reads along.|die Bogenlampe|Beugt sich über deine Schulter und liest mit.
Globe lamp|A small moon with a switch.|die Kugellampe|Ein kleiner Mond mit Schalter.
Paper moon|Everybody had one once. It was never wrong.|der Papiermond|Jeder hatte mal einen. Er war nie falsch.
Slot light|Shines up, shines down, stays out of everything else.|die Schlitzleuchte|Leuchtet nach oben, leuchtet nach unten, mischt sich sonst nicht ein.
Quiet rug|Says nothing, very softly.|der Stillteppich|Sagt nichts, und das sehr weich.
Roller blind|Goes up by itself once a year, at four in the morning.|das Rollo|Geht einmal im Jahr von selbst hoch, um vier Uhr früh.
Line on white|Took a second. And thirty years before that.|das Linienbild|Dauerte eine Sekunde. Und dreißig Jahre davor.
Edge mirror|Just you, with corners.|der Kantenspiegel|Nur du, mit Ecken.
Plywood chair|Curved by steam, and by people leaning back.|der Schichtholzstuhl|Von Dampf gebogen und von Leuten, die kippeln.
Low lounge chair|Makes every visitor cross their legs.|der Loungesessel|In ihm schlägt jeder Besuch die Beine übereinander.
Twelve-button sofa|Somebody has counted.|das Knopfsofa|Zwölf Knöpfe. Jemand hat nachgezählt.
Oval walnut table|No corners, no head of the table, no peace.|der Ovaltisch|Keine Ecken, kein Kopfende, keine Ruhe.
Surfboard table|Named after a shape, not a sport.|der Surfbretttisch|Nach einer Form benannt, nicht nach einem Sport.
Drawer on legs|Stands as if it were about to dance.|die Beinschublade|Steht da, als wollte sie gleich tanzen.
Compass desk|Slanting legs, straight thoughts.|der Zirkeltisch|Schräge Beine, gerade Gedanken.
Slat-back bed|Good for leaning back and thinking about rockets.|das Lattenbett|Gut zum Anlehnen und An-Raketen-Denken.
Walnut double bed|Lift-off nightly at eleven.|das Nussbaumbett|Abflug jeden Abend um elf.
Walnut wardrobe|Smells of polish and optimism.|der Nussbaumschrank|Riecht nach Politur und Zuversicht.
Room divider|Divides the room, and opinions.|der Raumteiler|Teilt den Raum und die Meinungen.
Walnut counter|For cheese on sticks.|der Nussbaumunterschrank|Für Käse am Spieß.
Atomic sink|The future as seen from 1958. With hot water.|die Atomspüle|Die Zukunft, von 1958 aus gesehen. Mit warmem Wasser.
Cocktail cupboard|Contains umbrellas, very small ones.|der Cocktailschrank|Enthält Schirme, sehr kleine.
Tripod lamp|Three legs, one bright idea.|die Dreibeinlampe|Drei Beine, eine helle Idee.
Mushroom lamp|Do not pick it.|die Pilzlampe|Bitte nicht pflücken.
Starburst lamp|Explodes, but politely.|die Sternenlampe|Explodiert, aber höflich.
Double cone lamp|Two cones, one switch, endless parties.|die Tütenlampe|Zwei Tüten, ein Schalter, endlose Partys.
Boomerang rug|You throw it out, and a year later you buy it again.|der Bumerangteppich|Man wirft ihn weg und kauft ihn ein Jahr später wieder.
Atomic curtains|The dots have no meaning. Scholars disagree.|der Punktevorhang|Die Punkte bedeuten nichts. Die Forschung ist uneins.
Three shapes|The round one is the main character.|das Dreiformenbild|Die runde Form ist die Hauptfigur.
Tilting mirror|Agrees with you from every angle.|der Kippspiegel|Gibt dir aus jedem Winkel recht.
Balloon-back chair|For guests who sit up straight.|der Medaillonstuhl|Für Gäste, die gerade sitzen.
Wing armchair|The wings keep out draughts and modern ideas.|der Ohrensessel|Die Ohren halten Zugluft ab und neue Ideen.
Fringed sofa|The doily must not move. The doily has moved.|das Fransensofa|Das Deckchen darf nicht verrutschen. Es ist verrutscht.
Sunday table|The lace stays on, whoever is coming.|der Sonntagstisch|Die Spitzendecke bleibt drauf, egal wer kommt.
Tea table|There is always one more biscuit. It is always the last one.|das Teetischchen|Es gibt immer noch einen Keks. Es ist immer der letzte.
Draped table|Nobody knows what is underneath. Nobody asks.|der Rocktisch|Keiner weiß, was darunter ist. Keiner fragt.
Bureau|Six tiny drawers, all with string in them.|der Sekretär|Sechs winzige Schubladen, in allen ist Schnur.
Feather bed|You climb in on Monday and are found on Thursday.|das Federbett|Montags steigt man ein, donnerstags wird man gefunden.
Marriage bed|Ninety years in the family. It has stories and does not tell them.|das Ehebett|Neunzig Jahre in der Familie. Es weiß viel und sagt nichts.
Wedding wardrobe|At the back hangs a coat nobody dares to throw away.|der Hochzeitsschrank|Hinten hängt ein Mantel, den niemand wegzuwerfen wagt.
Carved bookcase|The encyclopaedia stops at R.|der Schnitzschrank|Das Lexikon hört bei R auf.
Baking counter|Flour in every joint since 1931.|der Backschrank|Seit 1931 Mehl in jeder Ritze.
Enamel sink|Wash, dry, gossip.|die Emaillespüle|Waschen, trocknen, tratschen.
China cupboard|Rattles when somebody says something rude.|der Porzellanschrank|Klirrt, wenn jemand etwas Unanständiges sagt.
Fringed floor lamp|Forty watts, four hundred tassels.|die Fransenlampe|Vierzig Watt, vierhundert Fransen.
Silk lamp|A light that flatters everyone over sixty.|die Seidenlampe|Ein Licht, das allen über sechzig schmeichelt.
Glass tulip lamp|Three tulips. The fourth was the cat.|die Tulpenlampe|Drei Tulpen. Die vierte war die Katze.
Brass tulip|Polished on Fridays.|die Messingtulpe|Wird freitags poliert.
Parlour carpet|It has a right way round, and you are standing on it.|der Salonteppich|Er hat eine richtige Seite, und du stehst drauf.
Lace curtains|You can see everything from behind them.|die Spitzengardine|Dahinter sieht man alles.
Great-aunt in oval|Her eyes follow whoever ate the last biscuit.|das Großtantenbild|Ihre Augen folgen dem, der den letzten Keks gegessen hat.
Dressing mirror|Has been told that it is not the fairest either.|der Ankleidespiegel|Auch ihm hat man gesagt, dass er nicht der Schönste ist.
Garden party chair|Plastic. Every uncle has broken one.|der Plastikstuhl|Jeder Onkel hat schon einen zerbrochen.
Beanbag|Getting in is easy.|der Sitzsack|Hineinkommen ist leicht.
Pallet sofa|Two pallets, one mattress and a lot of confidence.|das Palettensofa|Zwei Paletten, eine Matratze und viel Selbstvertrauen.
Door on trestles|The handle is still on. Please knock.|der Türtisch|Die Klinke ist noch dran. Bitte anklopfen.
Pallet on wheels|Rolls away when you need it most.|der Rolltisch|Rollt weg, wenn man ihn am dringendsten braucht.
Lemonade crate|It held lemonade. It now holds everything.|die Limokiste|Darin war Limonade. Jetzt ist alles darin.
Board on boxes|The thesis is on it somewhere.|der Kistenschreibtisch|Irgendwo darauf liegt die Abschlussarbeit.
Pallet bed|Squeaks in C major.|das Palettenbett|Quietscht in C-Dur.
Almost double bed|There is a gap in the middle. It has a name.|das Fastdoppelbett|In der Mitte ist ein Spalt. Er hat einen Namen.
Clothes rail|Also a wall, if friends stay over.|die Kleiderstange|Auch eine Wand, wenn Freunde übernachten.
Bricks and boards|Holds two hundred books and its breath.|das Ziegelregal|Hält zweihundert Bücher und den Atem an.
Flat-pack counter|Three screws left over. Probably not important.|der Bausatzschrank|Drei Schrauben übrig. Bestimmt nicht wichtig.
Second-hand sink|The hot tap is the cold tap.|die Gebrauchtspüle|Der warme Hahn ist der kalte Hahn.
Pasta cupboard|Contains pasta. Only pasta.|der Nudelschrank|Enthält Nudeln. Nur Nudeln.
Broomstick lamp|In a bucket of sand. The broom is missing.|die Besenstiellampe|In einem Eimer Sand. Der Besen fehlt.
Bottle lamp|Emptied and wired on the same evening.|die Flaschenlampe|Am selben Abend geleert und verkabelt.
Bare bulb|Minimalism, not by choice.|die Glühbirne|Minimalismus, unfreiwillig.
Fairy lights|It is always somebody’s birthday.|die Lichterkette|Irgendwer hat immer Geburtstag.
Shaggy rug|Contains two coins, a key and a biscuit.|der Zottelteppich|Enthält zwei Münzen, einen Schlüssel und einen Keks.
Bed sheet curtain|The pegs are the expensive part.|der Lakenvorhang|Das Teure daran sind die Klammern.
Postcards on a string|From places other people went to.|die Postkartenleine|Von Orten, an denen andere waren.
Cracked mirror|Seven years of bad luck, all used up by the last tenant.|der Sprungspiegel|Sieben Jahre Pech, alle vom Vormieter verbraucht.
Gold-leg chair|It costs more if you lean back.|der Goldbeinstuhl|Kippeln kostet extra.
Cocktail armchair|Velvet. No crumbs, please. No rivets either.|der Cocktailsessel|Samt. Bitte keine Krümel. Und keine Nieten.
Velvet sofa|Nobody has ever eaten crisps on it and confessed.|das Samtsofa|Noch nie hat jemand gestanden, darauf Chips gegessen zu haben.
Marble table|Weighs as much as a small horse. Cold elbows.|der Marmortisch|Wiegt so viel wie ein kleines Pferd. Kalte Ellbogen.
Marble coffee table|For books about other people’s houses.|der Marmorcouchtisch|Für Bücher über die Häuser anderer Leute.
Gold drum|Not a drum. The children have checked.|die Goldtrommel|Keine Trommel. Die Kinder haben nachgesehen.
Lacquer desk|For signing things.|der Lackschreibtisch|Zum Unterschreiben.
Velvet single bed|For one person of importance.|das Samtbett|Für eine einzelne wichtige Person.
Grand velvet bed|The cushions need a room of their own.|das Prunkbett|Die Kissen brauchen ein eigenes Zimmer.
Lacquer wardrobe|Closes with a sound like money.|der Lackschrank|Schließt mit einem Geräusch wie Geld.
Gilded bookcase|The books were bought by the metre.|das Goldregal|Die Bücher wurden meterweise gekauft.
Marble counter|For a chef, or for somebody who orders in.|der Marmorunterschrank|Für Spitzenköche oder Leute, die bestellen.
Gold tap sink|The water is the same.|die Goldhahnspüle|Das Wasser ist dasselbe.
Lacquer cupboard|Behind it: one truffle.|der Lackhängeschrank|Dahinter: ein Trüffel.
Gilded floor lamp|Dims when somebody mentions money.|die Goldstehlampe|Wird dunkler, wenn jemand von Geld spricht.
Crystal lamp|Throws small rainbows at the wrong moment.|die Kristalllampe|Wirft kleine Regenbögen im falschen Moment.
Crystal chandelier|Two hundred crystals. Dust them one at a time.|der Kronleuchter|Zweihundert Kristalle. Bitte einzeln abstauben.
Gilt wall lamp|Two arms, neither of them any help.|die Goldwandlampe|Zwei Arme, und keiner packt mit an.
Silk rug|Take off your shoes. And your socks.|der Seidenteppich|Schuhe aus. Socken auch.
Velvet curtains|They close like a theatre. The play is your street.|der Samtvorhang|Geht zu wie im Theater. Gespielt wird deine Straße.
Still life with lobster|The lobster was paid extra.|das Hummerstillleben|Der Hummer bekam eine Zulage.
Gilded mirror|Makes everybody two centimetres taller.|der Goldspiegel|Macht jeden zwei Zentimeter größer.
Canvas chair|Shout “Action!” and somebody sits down.|der Regiestuhl|Ruf „Action!“, und jemand setzt sich.
Wicker armchair|Prints a pattern on the backs of your knees.|der Korbsessel|Druckt ein Muster in die Kniekehlen.
Veranda sofa|Creaks like a ship. Nobody has been seasick so far.|das Verandasofa|Knarrt wie ein Schiff. Seekrank wurde noch keiner.
Driftwood table|The sea took nine years over it.|der Treibholztisch|Das Meer hat neun Jahre daran gearbeitet.
Half a boat|The other half is a bookcase.|das Halbboot|Die andere Hälfte ist ein Bücherregal.
Little barrel|Held herrings. On warm days you remember.|das Fässchen|Darin waren Heringe. An warmen Tagen merkt man es.
Harbour desk|For logbooks, and letters that go into bottles.|das Hafenpult|Für Logbücher und Briefe, die in Flaschen kommen.
Cabin bed|Small, snug, and never sails without you.|das Kojenbett|Klein, gemütlich und sticht nie ohne dich in See.
Captain’s bed|The treasure is in the drawer. It is socks.|das Kapitänsbett|Der Schatz ist in der Schublade. Es sind Socken.
Beach hut wardrobe|The nicest hut on the beach, and it does not leak.|der Strandhüttenschrank|Die schönste Hütte am Strand, und sie ist dicht.
Boat bookcase|Stands on its end. The books are the crew.|das Bootsregal|Steht hochkant. Die Bücher sind die Mannschaft.
Boathouse counter|Salt in the grain, sand in the drawers.|der Bootshausschrank|Salz im Holz, Sand in den Schubladen.
Galley sink|Fish were cleaned here. It has been forgiven.|die Kombüsenspüle|Hier wurden Fische geputzt. Es ist verziehen.
Galley cupboard|Nothing in it rattles, not even in a storm.|der Kombüsenschrank|Darin klappert nichts, nicht einmal bei Sturm.
Driftwood lamp|Found it. Plugged it in.|die Treibholzlampe|Gefunden. Eingesteckt.
Lighthouse lamp|Small ships have come dangerously close.|die Leuchtturmlampe|Kleine Schiffe sind schon gefährlich nahe gekommen.
Fisherman’s lamp|Swings when somebody dances upstairs.|die Fischerlampe|Schaukelt, wenn oben jemand tanzt.
Porthole light|Moonlight in any weather.|das Bullauge|Mondschein bei jedem Wetter.
Beach towel rug|A towel that has settled down.|der Strandteppich|Ein Handtuch, das sesshaft geworden ist.
Sailcloth curtains|They billow even when the window is shut.|der Segeltuchvorhang|Bläht sich sogar bei geschlossenem Fenster.
Ship in rough weather|Has been about to arrive since 1884.|das Sturmschiffbild|Kommt seit 1884 gleich an.
Rope mirror|For checking your sunburn.|der Tauspiegel|Zur Kontrolle des Sonnenbrands.
Canteen chair|Survived four hundred lunch breaks.|der Kantinenstuhl|Hat vierhundert Mittagspausen überlebt.
Pipe armchair|The plumbing is only for show.|der Rohrsessel|Die Rohre sind nur zur Zierde.
Foreman’s sofa|Looks tougher than whoever sleeps on it.|das Meistersofa|Sieht härter aus als die, die darauf schlafen.
Long board table|Every scratch was somebody’s Tuesday.|der Bohlentisch|Jeder Kratzer war jemandes Dienstag.
Factory trolley|Retired. Dreams of rails.|der Fabrikwagen|In Rente. Träumt von Schienen.
Oil drum|Empty. Probably.|das Ölfass|Leer. Wahrscheinlich.
Foreman’s desk|For plans, and for plans B.|der Meisterschreibtisch|Für Pläne und für Pläne B.
Pipe bed|Does not rust, unless you cry a lot.|das Rohrbett|Rostet nicht, außer man weint viel.
Big pipe bed|Put together with a spanner, and with feeling.|das Rohrdoppelbett|Zusammengebaut mit Schraubenschlüssel und Gefühl.
Locker|The last one forgot his sandwich in it.|der Spind|Der Letzte hat sein Pausenbrot darin vergessen.
Pipe shelves|Plumbing for literature.|das Rohrregal|Installation für Literatur.
Steel counter|Can take a hammer. Has taken a hammer.|der Stahlunterschrank|Hält einen Hammer aus. Hat einen Hammer ausgehalten.
Factory sink|One tap, two temperatures: no and yes.|die Fabrikspüle|Ein Hahn, zwei Temperaturen: nein und ja.
Wire cupboard|You can see the biscuits. That is the cruel part.|der Drahtschrank|Man sieht die Kekse. Das ist das Gemeine.
Film lamp|For reading, or for questioning suspects.|die Filmlampe|Zum Lesen oder zum Verhören.
Jointed lamp|Nods when you are right.|die Gelenklampe|Nickt, wenn du recht hast.
Factory lamp|Hung over a machine. Now it hangs over soup.|die Fabriklampe|Hing über einer Maschine. Jetzt hängt sie über der Suppe.
Cage lamp|The bulb is harmless. The cage is a habit.|die Käfiglampe|Die Birne ist harmlos. Der Käfig ist Gewohnheit.
Patched rug|More patch than rug.|der Patchworkteppich|Mehr Flicken als Teppich.
Slatted blind|Look out between two slats, like a private detective.|die Jalousie|Schau zwischen zwei Lamellen hinaus wie ein Privatdetektiv.
Blueprint|Of a machine that was never built, for good reasons.|die Blaupause|Von einer Maschine, die aus gutem Grund nie gebaut wurde.
Riveted mirror|Sixteen rivets. It takes no risks.|der Nietenspiegel|Sechzehn Nieten. Er geht kein Risiko ein.
Corner sofa|Room for three and one argument about the corner.|das Ecksofa|Platz für drei und einen Streit um die Ecke.
Rocking chair|Gets nowhere, but with rhythm.|der Schaukelstuhl|Kommt nicht vom Fleck, aber im Takt.
Pouffe|Neither chair nor cushion. It has made its peace with that.|der Pouf|Weder Stuhl noch Kissen. Er hat sich damit abgefunden.
Three-legged stool|Never wobbles. Do ask a mathematician why.|der Dreibeinhocker|Wackelt nie. Frag einen Mathematiker, warum.
Bar stool|Everybody looks more interesting up there.|der Barhocker|Da oben sieht jeder interessanter aus.
Hall bench|Three drawers: gloves, keys, one glove.|die Flurbank|Drei Schubladen: Handschuhe, Schlüssel, ein Handschuh.
Egg chair|Nobody can hear you in there. Nobody can find you either.|der Eiersessel|Da drin hört dich keiner. Findet dich auch keiner.
Fainting couch|For bad news and good novels.|die Ohnmachtsliege|Für schlechte Nachrichten und gute Romane.
Discount throne|Whoever sits on it starts giving orders.|der Rabattthron|Wer darauf sitzt, fängt an, Befehle zu erteilen.
Bunk bed|Upstairs is better. Downstairs says so too, through its teeth.|das Etagenbett|Oben ist es besser. Unten gibt das zähneknirschend zu.
Round bed|There is no wrong side to get out of.|das Rundbett|Man kann nicht mit der falschen Seite aufstehen.
Rocket bed|Ten, nine, eight, asleep.|das Raketenbett|Zehn, neun, acht, eingeschlafen.
Wicker cradle|Light enough to carry, if you ever get to put the baby down.|das Körbchen|Leicht zu tragen, falls man das Baby je ablegen darf.
Heirloom cradle|Five generations have screamed in it.|die Familienwiege|Fünf Generationen haben darin geschrien.
Chest of drawers|The bottom one sticks. It always has.|die Kommode|Die unterste klemmt. Schon immer.
Vanity table|Nine bulbs, one opinion: yours.|der Schminktisch|Neun Lampen, eine Meinung: deine.
Coat stand|One of the coats belongs to nobody.|der Garderobenständer|Einer der Mäntel gehört niemandem.
Café table|For two cups and a long pause.|der Cafétisch|Für zwei Tassen und eine lange Pause.
Kitchen island|All good parties end up standing around it.|die Kochinsel|Jede gute Party endet stehend um sie herum.
Round-shouldered fridge|Hums the hits of 1956.|der Rundkühlschrank|Summt die Hits von 1956.
Mini fridge|Room for half a pizza and one good intention.|der Minikühlschrank|Platz für eine halbe Pizza und einen guten Vorsatz.
Two-ring cooker|One ring works. They take turns.|der Doppelkocher|Eine Platte geht. Sie wechseln sich ab.
Iron range|Your bread will be praised. You will act surprised.|der Eisenherd|Dein Brot wird gelobt. Du tust überrascht.
Pull-chain toilet|A waterfall, operated by hand.|die Kettentoilette|Ein Wasserfall mit Handbetrieb.
Golden toilet|Yes. Really.|die Goldtoilette|Ja. Wirklich.
Washstand|Marble on top, a cold floor below.|der Waschtisch|Oben Marmor, unten ein kalter Boden.
Claw-foot bath|It looks as if it could leave at any moment.|die Löwenfußwanne|Sieht aus, als könnte sie jeden Moment gehen.
Rain shower|All the rain you want, without the weather.|die Regendusche|So viel Regen, wie du willst, ohne das Wetter.
Towel ladder|Leads nowhere. Smells of soap.|die Handtuchleiter|Führt nirgendwohin. Riecht nach Seife.
Kitchen clock|Right all day. Nobody thanks it.|die Küchenuhr|Geht den ganzen Tag richtig. Niemand dankt es ihr.
Station clock|Makes everybody walk a little faster.|die Bahnhofsuhr|Alle gehen ein wenig schneller.
Grandfather clock|Has seen off four owners and a removal van.|die Standuhr|Hat vier Besitzer und einen Umzugswagen überdauert.
Cuckoo clock|Every hour, on the hour, somebody jumps.|die Kuckucksuhr|Jede volle Stunde erschrickt jemand.
Alarm clock|The least loved thing in the house.|der Wecker|Das unbeliebteste Ding im Haus.
Candlestick|One candle. Everybody looks ten years younger.|die Kerze|Eine einzige Kerze. Alle sehen zehn Jahre jünger aus.
Candelabra|For dinners at which somebody says something important.|der Kerzenleuchter|Für Abende, an denen jemand etwas Wichtiges sagt.
Vase of tulips|They open when nobody is looking.|die Tulpenvase|Sie gehen auf, wenn keiner hinsieht.
Dried grasses|Dead, but in a tasteful way.|die Gräservase|Tot, aber geschmackvoll.
Very old vase|Almost certainly real. Do not turn it over.|die Altvase|Mit ziemlicher Sicherheit echt. Bitte nicht umdrehen.
Fruit bowl|An apple a day. The banana is only a model.|die Obstschale|Jeden Tag ein Apfel. Die Banane ist nur Dekoration.
Goldfish bowl|He goes round. He is always pleased to be back.|das Goldfischglas|Er schwimmt im Kreis. Er freut sich immer, zurück zu sein.
Snow globe|Give it a shake. The people inside are used to it.|die Schneekugel|Schüttel sie ruhig. Die Leute darin sind es gewohnt.
Bust of somebody|Important, by the look of the nose.|die Büste|Der Nase nach jemand Wichtiges.
Little cactus|Needs nothing. Wants nothing. Pricks.|der Minikaktus|Braucht nichts. Will nichts. Sticht.
Orchid|Flowers for five months, sulks for seven.|die Orchidee|Blüht fünf Monate, schmollt sieben.
Bonsai|A hundred years old and still not tall enough for the swing.|der Bonsai|Hundert Jahre alt und immer noch zu klein für die Schaukel.
Photo frame|Shows the newest picture from your album.|der Bilderrahmen|Zeigt das neueste Bild aus eurem Album.
Wall of photos|Your album, where visitors cannot avoid it.|die Fotowand|Euer Album, wo kein Besuch daran vorbeikommt.
Two wall shelves|For books, and for the things that hold up books.|das Wandregal|Für Bücher und für das, was die Bücher stützt.
Plant shelf|The one in the middle wants to get down.|das Pflanzenbord|Die in der Mitte will herunter.
Paper moose|Made of newspaper. He knows what happened in 1998.|der Pappelch|Aus Zeitungspapier. Er weiß, was 1998 los war.
Rubber plant|Survives students, holidays and cold tea.|der Gummibaum|Überlebt Studenten, Ferien und kalten Tee.
Potted palm|A holiday that stays.|die Zimmerpalme|Ein Urlaub, der bleibt.
Big cactus|Hugs only on request.|der Riesenkaktus|Umarmungen nur auf Anfrage.
Swiss cheese plant|The holes are supposed to be there.|die Monstera|Die Löcher gehören so.
Fern on a stand|Tickles everybody who walks past.|die Farnsäule|Kitzelt jeden, der vorbeigeht.
Olive tree|One olive every four years.|der Olivenbaum|Alle vier Jahre eine Olive.
Hanging plant|Watering it is a matter of aim.|die Hängepflanze|Gießen ist hier Zielsache.
Stone hand|It is waiting for the bill.|die Steinhand|Sie wartet auf die Rechnung.
Big egg|Nobody knows what is inside. It is warm.|das Riesenei|Keiner weiß, was drin ist. Es ist warm.
Suit of armour|Empty. We have knocked.|die Ritterrüstung|Leer. Wir haben geklopft.
Hanging planets|Four planets and a sun. Budget cuts.|das Planetenmobile|Vier Planeten und eine Sonne. Es wurde gespart.
Packed suitcases|For a journey that was called off in 1962.|der Kofferstapel|Für eine Reise, die 1962 abgesagt wurde.
Folding screen|Hides whatever you did not have time to tidy.|der Paravent|Verbirgt, was du nicht mehr aufräumen konntest.
Mirror ball|Turns any room into a Saturday.|die Discokugel|Macht aus jedem Zimmer einen Samstag.
Blob lamp|Nothing happens in it, and you cannot look away.|die Blubberlampe|Es passiert nichts darin, und man kann nicht wegsehen.
Iron stove|Eats a tree a winter and purrs.|der Kaminofen|Frisst im Winter einen Baum und schnurrt dabei.
Marble fireplace|For standing next to, with one elbow on it.|der Marmorkamin|Zum Danebenstehen, mit einem Ellbogen darauf.`.split('\n').forEach((l, i) => {
  const t = [...Object.keys(homeS).flatMap(s => Object.keys(homeK).map(k => s + k)), ...Object.keys(homeX)][i], [n, d1, de, wd] = l.split('|'); Object.assign(OBJ[t], { n, d1 }); DE_MORE.push(`@${n} = ${de}\n${d1} = ${wd}`);
});

/** the kind of thing something is used like: a throne is an armchair */
const asT = o => OBJ[o.type].as || o.type;
/** parts of the models that are put on later: curtains, windows, doors */
const homeParts = {};
/** colours of the front door and of the doors inside */
const homeDoorC = { co: ['paint:#7d9a7a', 'wood:#c79a66'], mo: ['paint:#33383f', 'paint:#eef0ef'], mi: ['paint:#d99a2b', 'wood:#a56a3f'], gr: ['wood:#4a2a1f', 'wood:#6f3d28'], st: ['paint:#3fa7d6', 'paint:#f4f2ec'], el: ['cer:#1f2226', 'paint:#efe9dc'], se: ['paint:#4f8fb5', 'paint:#e4dccb'], wo: ['paint:#8f4a35', 'wood:#8a623d'] };
/** paints, papers, panels and tiles: key, name, price, kind, two colours, German name */
String.raw`coBead|Beadboard and cream|7|bead|#f6efdc|#a9bfa6|Nut und Feder, Creme
coGing|Kitchen gingham|5|gingham|#fbf6ea|#c9635a|Küchenkaro
coRose|Dog roses|8|rose|#f5efdf|#b5574a|Heckenrosen
coSprg|Sprigs on blue|6|sprig|#c9d8e0|#fbf8ef|Zweiglein auf Blau
coLime|Limewash|4|wash|#eee4cf|#d9c9a6|Kalkfarbe
coShip|White planks|7|plank|#f3eee2|#cfc6b2|Weiße Bretter
moGrey|Dove grey|4|wash|#d6d9da|#c6cacc|Taubengrau
moConc|Bare concrete|9|conc|#b4b5b3|#8f918f|Sichtbeton
moSlat|Oak slats|12|slat|#c79a66|#33291f|Eichenlamellen
moHalf|Half black|5|half|#f1f0ec|#33383f|Halb schwarz
moLine|One thin line|6|line|#f4f3ef|#2f3338|Eine dünne Linie
moMetr|Long white tiles|9|metro|#f6f7f5|#c4c9c8|Lange weiße Fliesen
miDrop|Teardrops|8|drop|#efe3cc|#d99a2b|Tropfen
miBoom|Boomerangs|8|boom|#dfe6d6|#3f7f86|Bumerangs
miTeak|Teak panelling|13|slat|#8a5732|#4a2c18|Teakvertäfelung
miHalf|Mustard below|5|half|#f3ead6|#d99a2b|Senfgelber Sockel
miSuns|Sunbursts|9|burst|#f2e6cf|#c2562f|Sonnenstrahlen
miOliv|Olive|3|wash|#8d9a6a|#7f8c5e|Olivgrün
grDama|Red damask|11|damask|#8f3848|#a84d5c|Roter Damast
grDamg|Green damask|11|damask|#4f6249|#64785c|Grüner Damast
grRose|Cabbage roses|9|rose|#efe4cf|#a8566a|Kohlrosen
grWain|Dark wainscot|13|wains|#cfae82|#4a2a1f|Dunkle Täfelung
grStri|Parlour stripes|7|reg|#e6d3b1|#8f5a5f|Salonstreifen
grLace|Lace border|6|lace|#d9b9bd|#fbf4e6|Spitzenbordüre
stBrik|Whitewashed brick|6|brik|#ebe7de|#cfcac0|Geweißelte Ziegel
stPost|Old newspapers|2|news|#ece5d3|#55514a|Alte Zeitungen
stHalf|Two leftover pots|2|half|#f7f3ea|#3fa7d6|Zwei Restetöpfe
stDots|Confetti|4|dots|#fbfaf5|#f2673a|Konfetti
stChip|Woodchip|1|chip|#f1ece0|#ddd6c6|Raufaser
elWain|White wainscot|16|wains|#e9e3d6|#f7f3ea|Weiße Täfelung
elNavy|Navy with gilt frames|19|wains|#34507f|#34507f|Nachtblau mit Goldrahmen
elFeat|Gold fans|15|fan|#1f4a42|#dcb75e|Goldene Fächer
elMarb|Marble slabs|22|marb|#efebe4|#a9a39a|Marmorplatten
elSilk|Champagne silk|13|damask|#e6d8bd|#f1e7d3|Champagnerseide
seWave|Little waves|7|wave|#eaf2f2|#4f8fb5|Kleine Wellen
seShip|Sea-blue planks|7|plank|#a9c9d6|#7fa5b5|Meerblaue Bretter
seBead|Sand and beadboard|7|bead|#e9dcc0|#fbf8ef|Sand und Holzsockel
seFish|A shoal|8|fish|#d3e6e8|#d9705e|Ein Fischschwarm
seMosa|Sea glass mosaic|12|mosaic|#dfeeea|#7fb5a5|Mosaik aus Meerglas
woLogs|Log wall|8|log|#a9774a|#5b3a22|Blockhauswand
woPlyw|Plywood|4|ply|#dcb98a|#b88d58|Sperrholz
woBrik|Sooty brick|7|brik|#7d4a3a|#4a3d37|Rußige Ziegel
woTins|Corrugated iron|6|corr|#a7afb3|#6f787d|Wellblech
kStars|Night with stars|6|stars|#34426b|#f3dd8a|Nacht mit Sternen
kBalls|Hot air balloons|8|ball|#d8ebf2|#e8604c|Heißluftballons
kLibra|Painted library|17|books|#5b3a26|#8a5732|Gemalte Bibliothek
kWoods|Birch wood|14|birch|#dfe6da|#f6f4ec|Birkenwald
baHexa|White honeycomb|10|hexa|#f4f6f4|#aebdbb|Weiße Waben
baRose|Rose tiles|9|metro|#efc9cc|#f7ebe8|Rosa Fliesen
baDelf|Blue picture tiles|14|delft|#f6f5ee|#3d5a98|Blaue Bildfliesen`.split('\n').forEach(l => { const [k, n, p, kd, a, b, de] = l.split('|'); PAPERS[k] = [n, +p, kd, a, b, k.slice(0, 2)]; DE_MORE.push(n + ' = ' + de); });
String.raw`coWide|Wide farm boards|9|wide|#b98a5a|#a87a4c|Breite Dielen
coBric|Brick floor|9|clink|#b06a4f|#d1bda6|Ziegelboden
coTile|Painted cement tiles|13|patt|#efe6d2|#6f8fa8|Gemusterte Zementfliesen
moTerr|Terrazzo|14|terr|#e6e3dc|#5f7f95|Terrazzo
moConc|Polished concrete|11|conc|#b9bab8|#a4a6a4|Polierter Beton
moPale|Pale herringbone|15|herr|#e0c9a4|#d3b98f|Helles Fischgrätparkett
moBigs|Large grey tiles|12|big|#c4c6c5|#a9acab|Große graue Fliesen
miCork|Cork|8|cork|#c79a62|#8a5c30|Kork
miHerr|Walnut herringbone|17|herr|#8a5a38|#74482b|Nussbaumparkett
miShag|Orange shag|10|shag|#d1793c|#b8602a|Orangefarbener Flokati
grBask|Basket parquet|14|bask|#a86f42|#8d5932|Würfelparkett
grCarp|Flowered carpet|11|flor|#7d2f3e|#d9b06a|Blumenteppich
grLino|Old lino|4|octa|#d9cdb0|#7d4c3a|Altes Linoleum
stLami|Printed laminate|3|wide|#d9b98a|#cda876|Laminat mit Holzdruck
stLino|Bright lino squares|4|check|#3fa7d6|#f4f2ec|Bunte Linoleumfelder
stFelt|Needle felt|2|carpet|#6d737a|#5d636a|Nadelfilz
elMarb|Marble with a black star|26|star|#f0ece5|#23262b|Marmor mit schwarzem Stern
elVers|Palace parquet|24|vers|#b07a45|#8d5b30|Schlossparkett
elVelv|Green velvet carpet|16|loz|#1f4a42|#3a6b60|Grüner Samtteppich
seDrif|Driftwood boards|9|wide|#cfc5b2|#bcb09b|Treibholzdielen
seSand|Sisal|7|sisal|#d6c39a|#b9a274|Sisal
seHexa|Blue honeycomb|12|hexa|#e9f0ee|#7fa9b8|Blaue Waben
woOily|Oily boards|5|wide|#7a5a3c|#5f432b|Ölige Bohlen
woChek|Steel plate|10|steel|#8c9296|#5f666b|Riffelblech
woRubb|Rubber studs|7|stud|#2f3338|#4a5057|Noppengummi
baMosa|Penny mosaic|13|penny|#f1f2ee|#2f3338|Pfennigmosaik
kRoad|Town carpet|9|road|#6fa66a|#6d7178|Straßenteppich
ouDeck|Garden decking|7|deck|#a77e55|#8f6843|Holzterrasse
ouClin|Clinker path|6|clink|#8f5346|#a99c8c|Klinkerweg
ouGrav|Gravel|3|grav|#c9c1b1|#8f8778|Kies
ouCobb|Cobbles|7|cobb|#8f9190|#5f625f|Kopfsteinpflaster
ouSlab|Slabs in the grass|4|step|#b5b1a5|#5f7d3c|Platten im Gras`.split('\n').forEach(l => { const [k, n, p, kd, a, b, de] = l.split('|'); FLOORS['f' + k] = [n, +p, kd, a, b, k.slice(0, 2)]; DE_MORE.push(n + ' = ' + de); });
