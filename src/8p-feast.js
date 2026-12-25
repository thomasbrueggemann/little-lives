/* ============================================================
   Food, garden, weather and feasts: windows and sounds.
     openCookbook(p, o, key)   every dish: what one can do, what is missing
     openPartyPlan(p, kind)    kind of party, guests, food, place, extras
     TOWN.year                 season, forecast, the next feast, garden and larder
   ============================================================ */
Object.assign(FX, {
  thunder: (t, o) => emit(few('thunder', 3, () => { const d = D.puff(3.4, 130, .5, .03, 1.5); D.mix(d, D.puff(.5, 700, .6, .002, .2), 0, .5); for (let i = 0; i < 7; i++) D.mix(d, D.puff(.9, rnd(70, 190), .7, .05, .4), rnd(.1, 1.9) * SR, rnd(.4, 1)); return D.ends(d); }), { t: t + rnd(.1, .6), v: .5, out: o }),
  rain: (t, o, k, x = 1) => emit(few('rain', 2, () => { const d = D.filt(D.noise(4.6), 'bp', 2100, .35); for (let i = 0; i < 90; i++) D.mix(d, D.puff(.03, rnd(900, 3200), 3, .001, .012), rnd(.1, 4.3) * SR, rnd(.1, .5)); return D.env(d, t => Math.min(1, t / .8, (4.6 - t) / .8)); }), { t, v: .07 * x, out: o }),
  mince: (t, o, k) => { for (let i = 0; i < 3; i++) emit(few('mince', 3, () => D.ends(D.mix(knock(rnd(520, 640), .05), D.puff(.02, 2600, 1.2, .001, .01), 0, .5))), { t: t + i * .17, v: .13 * k, out: o }); },
  rocket: (t, o) => emit(few('rocket', 3, () => { const d = D.puff(1.1, 240, .7, .002, .18); for (let i = 0; i < 40; i++) D.mix(d, D.puff(.03, rnd(1800, 5200), 2, .001, .012), rnd(.12, .95) * SR, rnd(.1, .4)); return D.ends(d); }), { t, v: .2, out: o }),
  timer: (t, o) => tune('glock', [[96, 0, .1], [96, .12, .1], [96, .24, .3]], t, .12, o),
  kettle: (t, o, k) => emit(wave('kettle', () => D.ends(D.env(D.sweep(1.5, 1500, 2350, .4), t => Math.sin(Math.min(1, t / 1.5) * Math.PI)))), { t, v: .03 * k, out: o }),
});
const dishPics = {}, dishImg = i => { const m = el('img', 'dishp'); m.alt = ''; homeEye(m, () => dishPics[i] ||= snap(foodModel(i, 1).clone(), [.44, .62, .7], [0, .06, 0])); return m; };
const BOOKPARTS = [['b', 'Breakfast'], ['ld', 'Lunch and dinner'], ['st', 'Small and sweet'], ['k', 'Baking']];
/** why p cannot cook it now, or '' */
const dishLack = (p, i, all) => !canDish(p, i) ? `Cooking level ${FOOD[i].R[2]}` : dishCost(i, all) > G.stock ? 'Not enough groceries' : !FOOD[i].raw && !stoveReady() ? 'A stove is missing' : '';
function openCookbook(p, o, k) {
  let part = { b: 0, l: 1, d: 1 }[mealOf()], close; const b = el('div', 'town'), s = el('div', 'seg'), c = el('div', 'tbody'), all = k !== 'meal'; b.append(s, c);
  const draw = () => {
    s.innerHTML = c.innerHTML = ''; c.scrollTop = 0; BOOKPARTS.forEach(([, n], i) => { const e = btn(n, () => { part = i; redraw(s, draw); }, i === part ? 'on' : ''); e.setAttribute('aria-pressed', i === part); s.append(e); });
    const g = el('div', 'cards dishes'), l = FOOD.map((f, i) => i).filter(i => i !== JAM && [...BOOKPARTS[part][0]].some(a => FOOD[i].at.includes(a))).map(i => [dishLack(p, i, all), i]).sort((a, b) => !!a[0] - !!b[0] || FOOD[a[1]].R[2] - FOOD[b[1]].R[2]);
    for (const [no, i] of l) {
      const f = FOOD[i], T = tasteOf(p), who = fam().filter(q => big(q)), love = who.filter(q => tasteOf(q).f === i && (q === p || tasteOf(q).kf)), hate = who.filter(q => tasteOf(q).kh && tasteOf(q).h === i), info1 = [`${dishCost(i, all)} portions`, `${Math.round(f.R[3] * (all ? .85 : .6))} min`, f.v ? 'no meat' : null].filter(Boolean).join(' · ');
      const e = btn(`<b>${esc(dishName(i))}</b><small>${info1}</small>${f.S && dishSeason(i) ? `<small class="ok">In season</small>` : ''}${cropFor(i) ? '<small class="ok">From the garden</small>' : ''}${T.c[i] ? `<small>Cooked ${T.c[i]} times, at best ${dishWord(T.q[i] || 4) || 'good'}</small>` : no ? '' : '<small>Never tried</small>'}${love.length ? `<small>❤️ ${love.map(q => esc(q.first)).join(', ')}</small>` : ''}${hate.length ? `<small>🤢 ${hate.map(q => esc(q.first)).join(', ')}</small>` : ''}${no ? `<small class="shut">${no}</small>` : ''}`, () => {
        if (no) { snd('deny'); return; } close(); const bk = !/[bldt]/.test(f.at) || part > 1 && f.at.includes('k'), st = bk ? nearest(p, 'stove') : null, at = bk ? st : k === 'dinner' && isA(o, 'fridge') ? stoveReady() && nearest(p, 'stove') || o : o; if (at) order(objAct(bk ? 'bake' : k, at, false, f.R)); }, 'card' + (no ? ' off' : '')); e.prepend(dishImg(i)); g.append(e);
    } c.append(g);
  }; draw(); const F = FG(); close = dialog({ ic: '📖', title: 'Cookbook', wide: 1, own: 1, text: F.fam ? `The recipe of the family: ${dishName(F.fam.i)}` : '', body: b, buttons: [['Close', NIL]] });
}
function openPartyPlan(p, k0) {
  let P = null, close; const ks = Object.keys(PARTY).filter(k => PARTY[k][2] && !isYear(k) && EVENTS[k]), can = ks.filter(k => mayParty(k, p)), b = el('div', 'plan'); P = newPlan(p, k0 && mayParty(k0, p) ? k0 : can[0] || 'party');
  const choice = (t, l, key, r) => { const f = el('div', 'fld', `<label>${t}</label>`), s = el('div', 'seg'); l.forEach(([n, v]) => { const e = btn(n, () => { P[key] = v; redraw(b, draw); }, P[key] === v ? 'on' : ''); e.setAttribute('aria-pressed', P[key] === v); s.append(e); }); f.append(s); return f; };
  const draw = () => {
    b.innerHTML = ''; const g = el('div', 'fld', '<label>What is it?</label>'), s = el('div', 'seg'); for (const k of isYear(P.k) ? [P.k] : ks) { if (!mayParty(k, p) && k !== P.k) continue; const e = btn(`${EVENTS[k].ic} ${EVENTS[k].n}`, () => { P = newPlan(p, k); redraw(b, draw); }, k === P.k ? 'on' : ''); e.setAttribute('aria-pressed', k === P.k); s.append(e); } g.append(s); b.append(g);
    if (P.k === 'birthday') b.append(choice('Whose birthday?', fam().filter(big).map(q => [esc(q.first), q.id]), 'who'));
    const l = guestList(p, P.k).slice(0, 14), f = el('div', 'fld', `<label>Guests: ${P.g.length}</label>`), w = el('div', 'pickf'); for (const q of l) { const on = P.g.includes(q.id), e = btn(`<img src="${portrait(q)}" alt=""><span>${esc(q.first)}</span>`, () => { if (on) P.g = P.g.filter(i => i !== q.id); else if (P.g.length < 8) P.g.push(q.id); else { snd('deny'); return; } redraw(b, draw); }, 'pf' + (on ? ' on' : '')); e.setAttribute('aria-pressed', on); w.append(e); } f.append(l.length ? w : el('p', 'hint', 'Nobody to invite yet. Just the family, then')); b.append(f);
    b.append(choice('Food', [['We cook ourselves', 0], ['Two dishes on the table', 1], ['A whole buffet', 2]], 'f')); if (P.k !== 'poolparty' && P.k !== 'party') b.append(choice('Where?', [['In the house', 'house'], ['In the garden', 'garden']], 'w')); if (P.k !== 'wake') b.append(choice('Decoration', [['None', 0], ['Yes, please', 1]], 'd'));
    if (PARTY[P.k][2].includes('speech')) b.append(choice('Speech', [['Short', 0], ['Proper', 1], ['Funny, hopefully', 2]], 's')); if (P.k === 'wedding') b.append(choice('Rose arch and bouquet', [['Pink', 0], ['White', 1], ['Red', 2]], 'b'));
    if (P.k !== 'wake') b.append(choice('Music', [['What the radio plays', 0], ['For dancing', 'club'], ['Quiet', 'date']], 'mu')); if (ELEGANT.includes(P.k)) b.append(choice('What to wear', [['As everybody likes', 0], ['Dressed up', 1]], 'e'));
    const c = planCost(P); b.append(el('p', 'fee', `Together: ${money(c)}${G.money < c ? '. That is more than there is' : ''}`));
  }; draw(); close = dialog({ ic: '📋', title: isYear(P.k) ? EVENTS[P.k].n : 'Plan a party', wide: 1, body: b, buttons: [['Send the invitations', () => giveParty(p, P), 'main', () => mayParty(P.k, p) && G.money >= planCost(P)], ['Rather not', NIL]] });
}
TOWN.year = ['Year', (c, done) => {
  const S = seasonNow(), n = nextFeast(), F = FG(), W = WXK[wxOf().k]; c.append(el('div', 'tline', `<b>${W.ic} ${SEASN[S][0]}, ${wxTemp()}°</b><small>${G.opts.season === 'cycle' ? `Day ${seasonDay() + 1} of ${WXD}` : 'The season stays as it is. It can be changed in the options'}</small>`));
  const r = el('div', 'fcast'); for (let i = 0; i < 5; i++) { const w = wxOf(day() + i); r.append(el('div', 'fc', `<small>${i ? DAYS[(weekday() + i) % 7] : 'Today'}</small><i>${WXK[w.k].ic}</i><small>${WXK[w.k].n}</small>`)); } c.append(r);
  if (n) { const [k, i] = n, e = el('div', 'yrow', `<i class="big">${EVENTS[k].ic}</i><div><b>${EVENTS[k].n}</b><small>${i ? i === 1 ? 'Tomorrow' : `In ${i} days` : 'Today'}</small><small>${YEARTX[k]}</small></div>`); if (!i && !G.event && !G.out && !F.done[k + day()]) e.append(btn('Celebrate', () => { done(); const p = selP(); openPartyPlan(p, k); }, 'mini')); c.append(e); }
  const crops = Object.keys(F.crop).filter(k => F.crop[k] > 0).map(k => [F.crop[k], cropInfo(k)[F.crop[k] === 1 ? 0 : 1], cropInfo(k)[2]]); if (F.honey) crops.push([F.honey, F.honey === 1 ? 'jar of honey' : 'jars of honey', '🍯']); if (F.jam) crops.push([F.jam, F.jam === 1 ? 'jar of jam' : 'jars of jam', '🍯']); c.append(el('h3', '', 'From the garden')); c.append(crops.length ? el('div', 'larder', crops.map(([n, t, ic]) => `<span><i>${ic}</i> <b>${n}</b> <em>${t}</em></span>`).join('')) : el('p', 'hint', 'Nothing in the larder yet. Beds, trees and hives are under Buy, Garden'));
  const m = Object.keys(EVENTS).filter(k => isYear(k) && F.done[k] != null); if (m.length) { c.append(el('h3', '', 'Celebrated')); for (const k of m) c.append(el('div', 'mem', `<i>${EVENTS[k].ic}</i><span>${EVENTS[k].n}</span><small>Day ${F.done[k] + 1}</small>`)); }
}];
