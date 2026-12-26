/* ============================================================
   Money: what comes in, what goes out, and what people do with the rest.
   G.earn = wages since the last bill, G.treat = how much a day people may spend
   on small things of their own (both belong to the household).
   ============================================================ */
Object.assign(HF, { earn: 0, treat: 30, treated: 0 });
{ const f = comeHome; comeHome = function (p) { const m = G.money, own = p.hh; f(p); if (own && G.money > m) G.earn += G.money - m; }; }
/** per three days: water, power, soap, clothes, school things */
const LIVING = { baby: 40, toddler: 40, child: 70, teen: 85, adult: 110, elder: 90 };
/** the bill of three days, in three parts. Wages are taxed above a first slice; whoever earns little is let off the rest */
function houseBill() {
  const l = fam(), lot = lotWorth(homeLot()); let house = 40 + lot * .021 + l.length * 15, live = l.reduce((s, p) => s + LIVING[p.age], 0);
  const pens = l.reduce((s, p) => s + (p.pension && (p.age === 'elder' || !p.job) ? p.pension * 3 : 0), 0), E = G.earn + pens, tax = .45 * Math.max(0, G.earn + pens - 500) + .2 * Math.max(0, G.earn + pens - 1500);
  const most = Math.max(60, (house + live) * .4, E * .7 + G.money * .06), k = Math.min(1, most / (house + live + tax)); G.earn = 0;
  return { house: Math.round(house * k), live: Math.round(live * k), tax: Math.round(tax * k), eased: k < 1 };
}
/** three days after the reminder something is added */
listen('hourly', (_, H) => { if (H === 10 && G.billDay != null && day() - G.billDay === 4 && G.bill > 0) { const v = Math.round(G.bill * .12); G.bill += v; note(`The bills are still lying there. A late fee of ${money(v)} has joined them`, '✉️', null, 1); } });

/* ---------- small things people buy for themselves ---------- */
/** price, sign, what is said, what it gives, who */
const TREATS = [
  [8, '🍬', p => `${p.first} bought a bag of sweets and is not sharing`, { fun: 22 }, 'child'], [14, '🗞️', p => `${p.first} bought a magazine about other people’s gardens`, { fun: 18, comfort: 6 }], [22, '📚', p => `${p.first} ordered a paperback with a very dramatic cover`, { fun: 30 }],
  [28, '🧸', p => `${p.first} has a new small dinosaur, and it already has a name`, { fun: 40, social: 8 }, 'child'], [30, '🧁', p => `${p.first} had cakes delivered. “For the household,” says ${p.first}, chewing`, { hunger: 14, fun: 20 }],
  [55, '🧣', p => `${p.first} bought a scarf that goes with nothing and feels wonderful`, { comfort: 30, fun: 18 }], [75, '🎟️', p => `${p.first} went halves on cinema tickets with a friend`, { fun: 45, social: 30 }], [140, '💆', p => `${p.first} had somebody come and knead the shoulders`, { comfort: 60, fun: 25 }],
  [190, '🎧', p => `${p.first} bought very good headphones and can no longer hear anybody`, { fun: 55, comfort: 10 }],
];
const TREATCAPS = [0, 15, 30, 80, 200];
function treatTime() {
  if (G.out || !(G.treat > 0) || G.money < 700 + (G.bill || 0) * 2) return;
  let left = G.treat; const who = fam().filter(p => !p.away && !little(p) && !asleep(p) && p.needs.fun < 85).sort((a, b) => a.needs.fun - b.needs.fun);
  for (const p of who.slice(0, G.money > 6000 ? 2 : 1)) {
    const l = TREATS.filter(t => t[0] <= left && (!t[4] || t[4] === p.age) && (p.age !== 'child' || t[0] < 40)); if (!l.length) continue;
    const t = pick(l.slice(-4)); left -= t[0]; pay(-t[0]); for (const n in t[3]) p.needs[n] = clamp(p.needs[n] + t[3][n]); bubble(p, t[1]); ev(p, 'treat');
    if (day() - G.treated >= 3) { G.treated = day(); note(t[2](p), t[1], p); }
  }
}
listen('hourly', (_, H) => {
  if (H === 17) treatTime();
  if (H === 12 && day() % 7 === 5 && G.money > 7000 && !G.out && fam().some(p => grown(p))) note('There is money in the tin and a suitcase under the bed. Holidays begin at the counter in Marrow Junction', '🧳');
});
PHONE.treat = { n: 'Money for treats', nm: () => G.treat ? `Treats: up to ${money(G.treat)} a day` : 'Treats: none', ic: '👛', ok: p => grown(p), f: p => { G.treat = TREATCAPS[(TREATCAPS.indexOf(G.treat) + 1) % TREATCAPS.length]; note(G.treat ? `Everybody may now spend up to ${money(G.treat)} a day on small joys` : 'No more small joys. The purse is shut', '👛', p); } };

/* ---------- wishes that cost something ---------- */
WANTS.push(['buy:big', () => 'Buy something really good', '💎', 1500, { fortune: 5, pleasure: 3, family: 2, popularity: 2, romance: 1, knowledge: 1, growup: 1 }, p => p.age !== 'child' && G.money > 4000 ? [null] : []],
  ['holiday', () => 'Go on a holiday', '🧳', 1800, { pleasure: 5, family: 4, romance: 4, popularity: 3, fortune: 1, knowledge: 2, growup: 2 }, () => G.money > 3500 ? [null] : []]);
{ const f = addObj; addObj = function (type, ...a) { const m = mode, o = f(type, ...a); if (m === 'buy' && OBJ[type]?.p >= 1000) for (const p of fam()) ev(p, 'buy:big'); return o; }; }
{ const f = travelNow; travelNow = function () { f(); if (G.out?.hol) for (const p of fam()) if (!p.away) ev(p, 'holiday'); }; }
