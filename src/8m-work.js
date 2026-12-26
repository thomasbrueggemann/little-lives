/* ============================================================
   What one sees of work: clothes, poses, the vacancies, the Work tab,
   the shop book, the bank. Rules: 6q-work.js, models: 3e-work.js.
   ============================================================ */

/* ---------- poses, scissors ---------- */
/** balancing with both arms, one foot in front of the other */
POSE.wire = (T, t, r) => { const s = Math.sin(t * 1.7), w = Math.sin(t * .8) * .16 + Math.sin(t * 2.3) * .05, c = Math.sin(t * 2.2); T.root[2] = w * .35; T.chest[2] = -w * .6; T.head[2] = w * .4; T.armL[2] = 1.25 + w; T.armR[2] = -1.25 + w; T.foreL[0] = T.foreR[0] = -.12; T.legL[0] = c * .3; T.legR[0] = -c * .3; T.shinL[0] = Math.max(0, -c) * .5 + .08; T.shinR[0] = Math.max(0, c) * .5 + .08; T.armL[0] = s * .05; };
POSE.snip = (T, t, r) => { T.chest[0] = .12; T.armR[0] = -1.05 + Math.sin(t * 2.1) * .12; T.foreR[0] = -.85 + Math.sin(t * 9) * .06; T.armR[2] = .1; T.armL[0] = -.95 + Math.sin(t * 1.3) * .1; T.foreL[0] = -.9; T.armL[2] = -.08; T.head[0] = .16; T.head[2] = Math.sin(t * .9) * .12; };
POSE.ponder = (T, t, r) => { POSE.idle(T, t, r); T.armR[0] = -.62; T.foreR[0] = -2.1; T.armR[2] = .22; T.armL[0] = -.42; T.foreL[0] = -1.35; T.armL[2] = -.3; T.head[0] = .1 + Math.sin(t * .7) * .06; T.head[1] = Math.sin(t * .45) * .2; };
PROPS.scissors = () => [G3([-.12, .12].map(a => rot(B(.008, .11, .004, STEEL, 0, .0, 0), 0, 0, a)), [-.022, .022].map(x => Lt([[.012, -.003], [.018, -.003], [.018, .003], [.012, .003], [.012, -.003]], 'plas:#c9353f', x, -.02, 0).rotateX(1.57))), 'R', [0, -.09, .03], [1.2, 0, 0]];
PROPS.junk = () => [G3(R(.24, .16, .1, 'wood:#8a5a34', 0, 0, 0, .02), C(.045, .012, 'fab:#e9dcc0', -.05, .08, .052).rotateX(1.57), C(.006, .2, STEEL, .09, .14, 0)), 'both', [0, -.05, .3]];
if (typeof HELD === 'object') { HELD.scissors = 'R'; HELD.junk = 'both'; }

/* ---------- work clothes: the wardrobe (8j) knows how, this only says what ---------- */
if (typeof WORKFIT === 'object') {
  for (const k in WORKFIT) WORKFIT[k] = Object.fromEntries(Object.entries(WORKFIT[k]).map(([lv, v]) => [WORKMAP[lv], v])); // written for seven steps, now there are ten
  Object.assign(WORKFIT, {
    rail: { 0: 'overall:12//boots:11//flat cap:11', 3: 'waistcoat:24:9/trousers:24/boots:11/neckerchief:0/flat cap:24', 5: 'uniform shirt:12/trousers:12/smart:11/necktie:0/peaked cap:12:0', 7: 'suit:12:9/suit trousers:12/smart:11/necktie:18/peaked cap:0:18', 9: 'tuxedo:11:9/suit trousers:11/smart:11//top hat:11' },
    post: { 0: 'uniform shirt:18/shorts:12/boots:11//peaked cap:12:18', 4: 'uniform shirt:18/trousers:12/smart:11/necktie:12/peaked cap:12:18', 8: 'suit:12:18/suit trousers:12/smart:11/medal:18' },
    radio: { 0: 'hoodie:10/jeans/sneakers:9//headphones:11', 3: 'cardigan:18:9/corduroys:24/brogues:24//headphones:11', 7: 'blazer:13:11/slim jeans:11/smart:11//headphones:0' },
    circus: { 0: 'dungarees:18:9/trousers/wellies:3//straw hat', 2: 'tee:0:9:1/wide trousers:2/high-tops:5//paper crown:2', 6: 'leather jacket:0:2/leggings:11/boots:11//bowler:11', 8: 'tuxedo:0:9/trousers:11/boots:11/bow tie:2/top hat:11' },
    parks: { 0: 'dungarees:3:9//wellies:3//straw hat', 4: 'shirt:3:9:6/cargo trousers:23/boots:24//sun hat', 8: 'waistcoat:23:9/corduroys:24/boots:24/neckerchief:1/straw hat' },
    detect: { 0: 'sweater:10/jeans:12/sneakers:11//cap:12', 3: 'trench coat:15:9/trousers:24/brogues:24//fedora:24:11', 8: 'trench coat:11:9/suit trousers:11/smart:11/scarf:0/bowler:11' },
  });
}
carHook('meshObj', (g, o) => { const m = g(o); if (STOCKAT[o.type] || o.type === 'markettable' || o.type === 'shopsign' || o.type === 'trainset') shopShow(o); return m; });
carHook('syncView', (g, dt, t) => {
  g(dt, t); if (!speed) return; for (const p of G.people) if (p._show === 'wire' && p._r && !p.away && p._on) { const a = p.face, d = Math.sin(p._r.tt * .35) * .95; p._r.g.position.x += Math.sin(a) * d; p._r.g.position.z += Math.cos(a) * d; if (Math.cos(p._r.tt * .35) < 0) p._r.g.rotation.y += Math.PI; }
  for (const o of L.objs) if (o._m?.userData.loco && present().some(p => p._use === o && p._cur?.a.key === 'train')) { o._ang = (o._ang || 0) + dt * 1.1; o._m.userData.loco.rotation.y = -o._ang; }
});

/* ---------- vacancies ---------- */
const workDots = (v, n = 5) => '●'.repeat(clamp(v, 0, n)) + '○'.repeat(n - clamp(v, 0, n));
carHook('openJobs', (g, p) => {
  const b = el('div', 'cards jobs'), pt = p.age !== 'adult'; let close;
  for (const x of workOffers(p)) {
    const J = JOBS[x.k], half = x.c === 'half', h = pt ? [16, 19] : workHours({ t: x.k, c: x.c }), v = J.pay[x.lv] * (pt ? .4 : half ? .55 : x.c === 'app' ? .65 : 1), tag = half ? 'Half days' : x.c === 'app' ? 'Apprenticeship, full pay after six days' : x.why;
    b.append(btn(`<i>${J.ic}</i><b>${J.t[x.lv]}</b><small>${J.n} · ${money(Math.round(v))} a day<br>${pt ? '16:00–19:00 · Mon, Wed, Fri' : `${h[0]}:00–${h[1]}:00 · free on ${J.off.map(d => DAYS[d].slice(0, 3)).join(', ')}`}</small><small class="fit">${J.sk.map(s => `<span>${SKILLS[s]}</span> <em>${workDots(Math.round(p.skills[s] / 2))}</em>`).join('<br>')}</small>${tag ? `<small class="tag">${tag}</small>` : ''}`, () => { close(); tipDid('job'); workTake(p, x.k, x.lv, x.c === 'pt' ? '' : x.c); note(`${p.first} starts as ${J.t[x.lv]} on the next working day`, J.ic, p); snd('want'); }, 'card'));
  }
  close = dialog({ title: pt ? 'A few hours of work' : 'Today’s openings', text: p.job ? `${p.first} already works as ${JOBS[p.job.t].t[p.job.level]}. A new job replaces it.` : '', body: b, wide: 1, buttons: [['Not today', NIL, 'ghost']] });
});

/* ---------- the Work tab ---------- */
const PACES = { '': ['As usual', '🙂', 'A normal day'], hard: ['Work hard', '🔥', 'Promotions come sooner, and so does the evening tiredness'], easy: ['Take it easy', '🍃', 'Comes home rested. The boss notices'], social: ['Chat a lot', '☕', 'Good for friendships at work, not for the figures'] };
const workSeg = (o, now, f) => { const s = el('div', 'seg'); for (const k in o) { const b = btn(o[k][0], () => { f(k); ui('all'); }, k === String(now || '') ? 'on' : ''); if (o[k][2]) b.title = o[k][2]; b.setAttribute('aria-pressed', k === String(now || '')); s.append(b); } return s; };
const workFaces = (l, f, tx) => { const d = el('div', 'faces'); for (const q of l) { const h = `<img src="${portrait(q)}" alt=""><small>${esc(tx ? tx(q) : q.first)}</small>`, b = f ? btn(h, () => f(q), 'face1') : el('div', 'face1', h); d.append(b); } return d; };
/** what a colleague is to p, for the People tab */
function workTie(p, q) { if (isPupil(p) && p.sch?.foe === q.id) return '🎒 Bully'; if (isPupil(p) && p.sch?.pal === q.id) return '🎒 School friend'; if (q.mate === 'school') return '🎒 Classmate'; if (!p.job || q.hh || !(q.mate === p.job.t || q.job?.t === p.job.t)) return ''; return p.job.rival === q.id ? '💼 Rival at work' : q === workBoss(p.job.t) ? '💼 Boss' : '💼 Colleague'; }
listen('drawPanel', () => {
  const p = selP(), b = $('#pbody'); if (!p || !b) return; if (tab !== 'work' || little(p)) return; const add = (...l) => b.append(...l.filter(Boolean)), bar = el('div', 'wbar');
  if (p.job && !p.job.pt) {
    const J = p.job, S = workMates(J.t).filter(q => p.rel[q.id]?.met).sort((a, c) => (c.boss || 0) - (a.boss || 0) || p.rel[c.id].d - p.rel[a.id].d).slice(0, 6), need = workGood(J.level + 1) - (J.good || 0), w = el('div', 'job more');
    const bits = [J.level < 9 && need > 0 && `Good days until the promotion: ${need}`, J.c && (J.c === 'half' ? 'Half days, a little more than half the pay' : `Apprenticeship: ${Math.max(1, 6 - (J.n || 0))} day${6 - (J.n || 0) > 1 ? 's' : ''} until full pay`), J.rise && `${Math.round(J.rise * 100)}% extra pay, by merit`].filter(Boolean); if (bits.length) w.append(el('p', '', bits.join(' · ')));
    w.append(el('p', 'cap2', 'How to work'), workSeg(PACES, J.pace, k => { if (k) J.pace = k; else delete J.pace; })); if (S.length) w.append(el('p', 'cap2', 'At work'), workFaces(S, q => { tab = 'people'; ui('all'); }, q => q.first + (q === workBoss(J.t) ? ' 👑' : J.rival === q.id ? ' ⚡' : ''))); add(w);
    bar.append(J.c === 'app' ? '' : btn(J.c === 'half' ? 'Full days' : 'Half days', () => { if (p.away?.k === 'work') { snd('deny'); note('That has to wait until everybody is home', '🏠'); return; } if (J.c === 'half') delete J.c; else J.c = 'half'; note(J.c ? `${p.first} works half days from now on` : `${p.first} works full days again`, JOBS[J.t].ic, p); ui('all'); }, 'mini'), btn('Other jobs', () => { const a = jobAct(p); if (a) order(a); else note('A computer or a telephone knows the vacancies', '📰', p); }, 'mini'), p.age === 'elder' ? btn('Retire', () => askRetire(p), 'mini') : btn('Resign', () => dialog({ ic: '📦', title: `${p.first} wants to resign?`, text: `${JOBS[J.t].n} will manage. The experience stays. ${p.first} will not look for anything new for a week, unless you say so.`, buttons: [['Resign', () => { (p.pastJob = p.pastJob || {})[J.t] = Math.max(0, J.level - 1); p.job = null; p.idle = -3; p.noseek = day() + 7; remember(p, '📦', `Left the job as ${JOBS[J.t].t[J.level]}`, 1); ui('all'); }], ['Stay', NIL, 'ghost']] }), 'mini'));
    if (p.age === 'adult' && ((p.wdays || 0) >= 16 || p.days >= 20)) bar.append(btn('Retire early', () => dialog({ ic: '🪑', title: 'Retire early?', text: `${p.first} would get a pension of ${money(Math.round(pensionOf(p) * .75))} a day, for life. Every further working day makes it larger.`, buttons: [['Retire', () => { p.pension = Math.round(pensionOf(p) * .75); p.job = null; p.noseek = 99999; remember(p, '🪑', 'Retired early', 1); note(`${p.first} has put the alarm clock into the drawer`, '🪑', p); snd('fanfare'); ui('all'); }], ['Not yet', NIL, 'ghost']] }), 'mini'));
  } else if (p.age === 'elder' && !p.job) { const a = nearest(p, 'phone'); if (a) bar.append(btn('A few hours of work', () => order(phoneAct('job', a)), 'mini')); }
  if (p.age === 'adult' && p.pension && !p.job) add(el('div', 'job more', `<p>Retired early, with ${money(p.pension)} a day.</p>`));
  if (p.study) add(el('div', 'job more', `<h3>🎓 Evening school: ${JOBS[p.study.t].n}</h3><p>Monday to Thursday, 18:30–21:30 · ${p.study.n} of ${CLASSES} evenings · coursework: ${p.study.w || 0}</p><div class="meter"><i style="width:${p.study.n / CLASSES * 100}%;background:#6bbf73"></i></div>`)); else if (p.deg) add(el('div', 'job more', `<p>🎓 Diploma: ${JOBS[p.deg.t].n}, grade ${p.deg.g}</p>`));
  if (isPupil(p)) { const S = schOf(p), pal = byId(S.pal), foe = byId(S.foe); add(el('div', 'job more', `<p>${SUBJECTS[S.fav][1]} Likes: ${SUBJECTS[S.fav][0]} · ${SUBJECTS[S.hate][1]} Dreads: ${SUBJECTS[S.hate][0]}</p><p>${[pal && `💛 Best friend: ${esc(pal.first)}`, foe && (p.rel[foe.id]?.d || 0) < 12 && `⚡ Bully: ${esc(foe.first)}`].filter(Boolean).join(' · ')}</p>`)); if (canSkip(p)) bar.append(btn('Skip school', () => order(skipAct()), 'mini')); }
  if (G.biz && p.age !== 'child') bar.append(btn('Shop book', () => openTill(), 'mini')); if (grown(p) && !G.out) bar.append(btn('Bank', () => openBank(), 'mini')); if (classOk(p) && !p.job?.pt) bar.append(btn('Evening school', () => { const a = nearest(p, 'phone'); if (!a) note('The telephone knows the evening school', '🎓', p); else if (!PHONE.study.ok(p)) note(`Evening school costs ${money(CLASSFEE)}`, '🎓', p, 1); else order(phoneAct('study', a)); }, 'mini')); if (bar.children.length) add(bar);
});
listen('growUp', (_, p) => { if (p.age === 'elder') { p.study = null; delete p.noseek; } });

/* ---------- the shop book ---------- */
function openTill() {
  const B = shopOf(), b = el('div', 'shopbook'), N = shopNow(B), r = shopRank(B), next = [10, 35, 80, 160][r], stars = Math.round(B.stars); let close; const again = () => { close(); openTill(); };
  b.append(el('p', 'stars', `${'★'.repeat(stars)}${'☆'.repeat(5 - stars)} <small>${B.stars.toFixed(1)}</small>`), el('p', '', `<span>${RANKS[r]}</span> · <span>${B.tot} customer${B.tot === 1 ? '' : 's'} so far</span>${next ? ` · <span>${next - B.tot} to the next step</span>` : ''}`));
  const l = [...B.days, N].slice(-14), mx = Math.max(60, ...l.map(d => d[1])), ch = el('div', 'bars'); for (const d of l) { const e = el('i'); e.style.height = Math.max(3, d[1] / mx * 100) + '%'; e.title = `Day ${d[0] + 1}: ${money(d[1])}`; if (d === N) e.className = 'now'; ch.append(e); } b.append(ch, el('p', '', `Today: ${N[2]} customer${N[2] === 1 ? '' : 's'}, ${money(N[1])}${N[3] ? ` · ${N[3]} went away without anything` : ''}`));
  b.append(el('p', 'cap2', 'Prices'), workSeg({ lo: ['Cheap', '', 'More customers, happier faces'], mid: ['Fair'], hi: ['Steep', '', 'Few buy, many haggle'] }, ['lo', 'mid', 'hi'][B.price + 1], k => { B.price = ['lo', 'mid', 'hi'].indexOf(k) - 1; again(); }));
  const things = shopThings(); b.append(el('p', 'cap2', 'On offer')); if (!things.length) b.append(el('p', 'hint', 'Nothing yet. Under Buy, Own shop, there are counters and tables.')); for (const o of things) { const S = SHOP[o.type], n = shopFull(o), cap = shopCap(o); b.append(el('div', 'ware', `<b>${S.ic} ${S.n}</b>${S.chair ? '<small>Needs somebody who can cut hair</small>' : `<div class="meter"><i style="width:${n / cap * 100}%;background:${n ? '#6bbf73' : '#e8604c'}"></i></div><small>${S.brings ? `${n} waiting` : `${n} of ${cap}`}</small>`}`)); }
  b.append(el('p', 'cap2', 'Who works in the shop')); const f = el('div', 'faces'); for (const p of fam().filter(p => big(p) && p.age !== 'child')) { const e = btn(`<img src="${portrait(p)}" alt=""><small>${esc(p.first)}</small>`, () => { B.staff = B.staff.includes(p.id) ? B.staff.filter(i => i !== p.id) : [...B.staff, p.id]; again(); }, 'face1' + (B.staff.includes(p.id) ? ' on' : '')); e.setAttribute('aria-pressed', B.staff.includes(p.id)); f.append(e); } b.append(f, workSeg({ 0: ['Open by hand'], 1: ['Open every morning at nine'] }, B.auto || '0', k => { B.auto = +k; again(); }));
  const rg = Object.entries(B.regs).filter(([, n]) => n > 2).sort((a, c) => c[1] - a[1]).map(([i, n]) => [byId(+i), n]).filter(x => x[0]).slice(0, 8); if (rg.length) b.append(el('p', 'cap2', 'Regulars'), workFaces(rg.map(x => x[0]), null, q => `${q.first} · ${B.regs[q.id]}×`));
  close = dialog({ ic: '🏪', title: B.n, body: b, wide: 1, buttons: [['Close', NIL], ['Rename', () => dialog({ ic: '🪧', title: 'What is the shop called?', input: B.n, buttons: [['Write it on the sign', v => { if (v) B.n = v; openTill(); }]] }), 'ghost']] });
}

/* ---------- the bank ---------- */
function openBank() {
  const B = bankOf(), b = el('div', 'bank'), P = sharePrice(); let close; const again = () => { close(); openBank(); ui('money'); }, row = (ic, h, tx, ...bs) => { const d = el('div', 'bankrow', `<i>${ic}</i><div><b>${h}</b><small>${tx}</small></div>`), r = el('div', 'bbtns'); for (const [n, f, ok] of bs) { const e = btn(n, () => { f(); snd('coins'); again(); }, 'mini'); e.disabled = !ok; r.append(e); } d.append(r); b.append(d); };
  row('🐖', `Savings: ${money(B.save)}`, 'A little interest every day. Out of reach of burglars and bailiffs.', ['+$500', () => { pay(-500); B.save += 500; }, G.money >= 500], ['+$5,000', () => { pay(-5000); B.save += 5000; }, G.money >= 5000], ['Take out', () => { pay(B.save); B.save = 0; }, B.save > 0]);
  const mx = loanMax(); row('📜', `Loan: ${money(B.loan)}`, B.loan ? `${money(B.inst)} a day until it is paid` : `Up to ${money(mx)}, paid back in 20 instalments with 15% on top`, ['Borrow $1,000', () => { pay(1000); B.loan += 1150; B.inst = Math.ceil(B.loan / 20); }, B.loan + 1000 <= mx], ['Borrow $5,000', () => { pay(5000); B.loan += 5750; B.inst = Math.ceil(B.loan / 20); }, B.loan + 5000 <= mx], ['Pay back', () => { const v = Math.min(B.loan, G.money); pay(-v); B.loan -= v; if (!B.loan) B.inst = 0; }, B.loan > 0 && G.money > 0]);
  row('☂️', 'Insurance', B.ins ? `${money(INSURE)} a day. Pays for what burns or is stolen` : `For ${money(INSURE)} a day it pays 80% of what burns or is stolen`, [B.ins ? 'Cancel it' : 'Sign', () => { B.ins = +!B.ins; }, 1]);
  row('📈', `Toothpick shares: ${B.n}`, `One costs ${money(P)} today. Goes up, goes down, asks nobody`, ['Buy 5', () => { pay(-Math.round(P * 5)); B.n += 5; }, G.money >= P * 5], ['Buy 25', () => { pay(-Math.round(P * 25)); B.n += 25; }, G.money >= P * 25], ['Sell all', () => { pay(Math.round(P * B.n)); B.n = 0; }, B.n > 0]);
  const w = homeLot() ? lotWorth(homeLot()) : 0, half = Math.round(w * .5 / 100) * 100, rent = Math.round(w * .022 / 5) * 5; if (B.rent) { const back = Math.round(B.sold * 1.1); row('🔑', 'The house belongs to a landlord', `${money(B.rent)} rent with every bill`, [`Buy it back for ${money(back)}`, () => { pay(-back); B.rent = B.sold = 0; }, G.money >= back]); } else row('🔑', 'Sell the house and rent it', `${money(half)} at once, then ${money(rent)} rent with every bill. Nobody has to move`, ['Sell', () => { pay(half); B.sold = half; B.rent = rent; note('The house has a landlord now. He likes to look at the gutters', '🔑'); }, w > 4000]);
  close = dialog({ ic: '🏦', title: 'Bank and insurance', body: b, wide: 1, buttons: [['Close', NIL]] });
}

/* ---------- evening school ---------- */
function classChoose(p) {
  const b = el('div', 'cards jobs'); let close; const fee = p.grant ? 0 : CLASSFEE; for (const k in JOBS) { const J = JOBS[k]; b.append(btn(`<i>${J.ic}</i><b>${J.n}</b><small class="fit">${J.sk.map(s => `<span>${SKILLS[s]}</span> <em>${workDots(Math.round(p.skills[s] / 2))}</em>`).join('<br>')}</small>`, () => { close(); if (G.money < fee) { note('Not enough money for that', '💸', p, 1); return; } pay(-fee); p.grant = 0; p.study = { t: k, n: 0, w: 0, d: -1 }; remember(p, '🎓', `Began evening school: ${J.n}`, 1); note(`${p.first} goes to evening school from Monday to Thursday at half past six. Coursework at a table or computer helps in the exam`, '🎓', p); snd('want'); ui('all'); }, 'card')); }
  close = dialog({ ic: '🎓', title: 'What would you like to study?', text: 'Six evenings and an exam. The diploma opens the door on the fourth step and adds 10% to the pay.', body: b, wide: 1, buttons: [['Not today', NIL, 'ghost']] });
}

/* ---------- wants, fears, goals ---------- */
WANTS.push(
  ['do:shopfill', () => 'Make something for the shop', '🧺', 700, { fortune: 3, knowledge: 1, family: 2 }, () => G.biz?.open ? [null] : []], ['goodshop', () => 'A good day in the shop', '🏪', 1500, { fortune: 4, popularity: 2 }, p => G.biz?.staff.includes(p.id) ? [null] : []],
  ['degree', () => 'Get a diploma', '🎓', 4000, { knowledge: 4, fortune: 2 }, p => p.study ? [null] : []], ['boss', () => 'A splendid dinner with the boss', '🍷', 2000, { fortune: 3, popularity: 2 }, p => workAdult(p) && p.job && p.job.level > 1 ? [null] : []], ['staffdo', () => 'A great evening with colleagues', '🥨', 1500, { popularity: 3, pleasure: 2 }, p => p.job && workMates(p.job.t).some(q => p.rel[q.id]?.d > 10) ? [null] : []],
  ['topmark', () => 'Top marks in a test', '💯', 1200, { growup: 2, knowledge: 4 }, p => isPupil(p) ? [null] : []], ['do:worktask', () => 'Be well prepared for work', '📋', 400, { fortune: 3, knowledge: 1 }, p => p.job && p.job.task !== day() ? [null] : []]);
FEARS.push(['rival', () => 'A rival at work', '🗡️', 900, p => p.job && !p.job.rival ? [null] : []], ['warned', () => 'A serious word with the boss', '📄', 1000, p => p.job && !p.job.warn ? [null] : []]);
GOALS.push(['shop10', 'Serve ten customers in your own shop', '🏪', 300, () => (G.biz?.tot || 0) >= 10], ['shop160', 'Turn the shop into an institution', '🎖️', 1500, () => shopRank(G.biz || { tot: 0 }) > 3], ['diploma', 'Get a diploma at the evening school', '🎓', 500, () => anyFam(p => p.deg)]);
Object.assign(HOMEOF, { shop: 'study' });
TIPS.push(['orders', () => mode === 'live' && tab === 'skills' && G.t > 2160, () => 'What you ask somebody to do is learned twice as fast as what they pick up by the way.'], ['ownshop', () => mode === 'live' && day() > 3 && !G.biz && G.money > 900, () => 'Too many pictures, cakes or ideas? Under Buy there is a shelf called Own shop. A sign and a table are enough to begin.'], ['pace', () => mode === 'live' && tab === 'work' && !!selP()?.job && !selP().job.pt, p => `Under Work you decide how ${p.first} works: hard, easy, or mostly at the coffee machine.`], ['prep', () => mode === 'live' && tab === 'work' && selP()?.job?.level > 1 && !selP().job.pt, () => 'Ask somebody to prepare for work: the next good day at work then counts double.']);
