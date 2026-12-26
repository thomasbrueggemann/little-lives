/* ============================================================
   Work. Ten steps in sixteen careers, contracts, colleagues with
   names, chance cards, school years, evening school and people who
   look for a job by themselves. The own shop is in the second half,
   money matters come last. Models: 3e-work.js, panels: 8m-work.js.

   All texts of cards and days are read from the list in 0c-de-work.js
   (the English half), so that they are written down only once.

   What is new in a save:
     G.work   { v, seen: [cards], glut: {kind: n}, came: day of the last visit from work }
     p.job    + c 'half'|'app', pace 'hard'|'easy'|'social', good: good days, n: days there,
              rise: extra pay, card: the open chance card, rival: id
     p.wdays     working days in all, p.idle days without income, p.own earned at home lately
     p.sch    a pupil: fav, hate (subjects), pal, foe (ids), slip: times skipped
     p.study  evening school { t: career, n: evenings, w: coursework, d: last day }
     p.deg    { t, g } what somebody has a diploma in
     q.mate   career (or 'school') of a person who exists because of it, q.boss
     G.biz, G.bank  belong to a household, see below
   ============================================================ */
Object.assign(JOBS, {
  rail: { n: 'Branch Line', ic: '🚂', sk: ['mechanical', 'logic'], h: [6, 13], off: [3, 6], pay: [145, 215, 260, 310, 430, 520, 610, 860, 1110, 1350], t: ['Platform Sweeper', 'Ticket Puncher', 'Luggage Porter', 'Points Operator', 'Stoker', 'Conductor', 'Engine Driver', 'Station Master', 'Timetable Maker', 'Railway Baron'] },
  post: { n: 'Letters & Parcels', ic: '📯', sk: ['body', 'cleaning'], h: [7, 13], off: [2, 6], pay: [135, 205, 250, 300, 420, 510, 590, 830, 1070, 1300], t: ['Stamp Licker', 'Letter Sorter', 'Parcel Stacker', 'Postal Cyclist', 'Letter Carrier', 'Counter Clerk', 'Pigeon Master', 'Head of the Sorting Office', 'Keeper of Lost Letters', 'Postmaster General'] },
  radio: { n: 'Wireless', ic: '📻', sk: ['charisma', 'creativity'], h: [17, 22], off: [0, 6], pay: [130, 200, 250, 300, 440, 540, 640, 920, 1210, 1500], t: ['Cable Roller', 'Door Creaker', 'Traffic Reporter', 'Night Voice', 'Newsreader', 'Radio Playwright', 'Morning Voice', 'Programme Maker', 'Head of the Station', 'Voice of the Nation'] },
  circus: { n: 'Travelling Circus', ic: '🎪', sk: ['body', 'creativity'], h: [14, 21], off: [0, 1], pay: [120, 190, 240, 290, 440, 550, 660, 950, 1280, 1600], t: ['Sawdust Raker', 'Elephant Washer', 'Clown’s Apprentice', 'Juggler', 'Stilt Walker', 'Knife Catcher', 'Tightrope Walker', 'Magician', 'Ringmaster', 'Wonder of the World'] },
  parks: { n: 'Parks & Hedges', ic: '🌳', sk: ['creativity', 'cleaning'], h: [8, 14], off: [5, 6], pay: [130, 195, 240, 280, 390, 470, 550, 780, 990, 1200], t: ['Leaf Raker', 'Duck Counter', 'Bench Painter', 'Flowerbed Keeper', 'Hedge Sculptor', 'Tree Doctor', 'Park Warden', 'Rose Breeder', 'Head Gardener', 'Friend of All Trees'] },
  detect: { n: 'Private Enquiries', ic: '🕵️', sk: ['logic', 'charisma'], h: [13, 20], off: [2, 3], pay: [140, 210, 270, 320, 460, 560, 660, 930, 1220, 1500], t: ['Cat Finder', 'Keyhole Polisher', 'Shadow', 'Newspaper with Holes', 'Print Duster', 'Private Eye', 'Drawing Room Detective', 'Riddle Solver', 'Head of the Agency', 'Knew It All Along'] },
});
Object.assign(PERKS, { rail: 'trainset', post: 'pigeons', radio: 'broadcast', circus: 'tightrope', parks: 'beehive', detect: 'caseboard' });
/** what one can do at home for the job, once a day */
const WORKTASK = { culinary: ['Sharpen the knives', '🔪'], medicine: ['Practise bandages', '🩹'], business: ['Polish the figures', '📊'], art: ['Sketch in a notebook', '✏️'], athletics: ['Study the tactics', '📋'], science: ['Think about the formula', '🧪'], order: ['Go through the files', '🗂️'], politics: ['Rehearse the speech', '📜'], music: ['Write a new verse', '🎼'], mischief: ['Draw a floor plan', '🗺️'], rail: ['Learn the timetable', '🕰️'], post: ['Learn the postcodes', '✉️'], radio: ['Practise tongue twisters', '👅'], circus: ['Think up a number', '🎩'], parks: ['Draw a flowerbed', '🌷'], detect: ['Ponder a riddle', '🔎'] };
const WORKMAP = [0, 1, 3, 4, 6, 7, 9], workGood = lv => [0, 1, 1, 1, 1, 2, 2, 2, 3, 3][lv] || 0;

/* ---------- the texts: "#: kind …" and the lines below it in 0c-de-work.js ---------- */
let workBookC = null;
function workBook() {
  if (workBookC) return workBookC; const B = workBookC = { card: [], school: [] };
  for (const bl of DE_MORE.join('\n').split('\n#: ').slice(1)) {
    const [head, ...ls] = bl.split('\n'), l = []; for (const s of ls) { const i = s.indexOf(' = '); if (i < 0 || s[0] === '#') break; l.push(s.slice(0, i)); }
    if (!head.startsWith('card ')) { (B[head] = B[head] || []).push(...l); continue; }
    const [a, good, bad] = head.slice(5).split(' | '), [k, r, by, base] = a.split(' '), c = { k, by, base: +base, good, bad, t: l };
    if (k === 'school') { c.who = r; c.i = 1000 + B.school.length; B.school.push(c); } else { [c.lo, c.hi] = r.split('-').map(Number); c.i = B.card.length; B.card.push(c); }
  }
  return B;
}
const workFill = (t, v) => t.replace(/\{(\w)\}/g, (m, k) => v[k] ?? m), workLine = (k, v = {}) => { const l = workBook()[k]; return l?.length ? workFill(pick(l), v) : ''; };
const isPupil = p => schoolAge(p), workAdult = p => p.age === 'adult' && p.hh;

/* ---------- saves, contracts, pay ---------- */
Object.assign(HF, { biz: null, bank: null, bossD: null, bossNo: 0, help: 0 });
/* the boss was invited by this household: whoever comes back to it finds the invitation for the next evening */
{ const f = switchHome; switchHome = function (id) { const was = G.home; f(id); if (G.home !== was && G.bossD) G.bossD = { host: G.bossD.host, id: G.bossD.id, t: Math.max(G.bossD.t, (day() + (hour() < 17 ? 0 : 1)) * 1440 + 18.5 * 60) }; }; }
function workInit(G) {
  if (G.work) return; G.work = { v: 1, seen: [], glut: {}, came: 0 };
  for (const p of G.people) { // seven steps have become ten
    if (p.job && !p.job.pt) { p.job.level = WORKMAP[p.job.level] ?? p.job.level; p.wdays = p.job.level * 3; } for (const k in p.pastJob || {}) p.pastJob[k] = Math.max(0, (WORKMAP[p.pastJob[k]] ?? 0) - 1);
    let seen = 0; p.mem = p.mem.filter(m => { const a = /^(Promoted to|Started as|Lost the job as) /.exec(m.tx); if (!a) return true; if (seen++ || !p.job) return false; m.tx = `${a[1]} ${JOBS[p.job.t].t[p.job.level]}`; return true; });
  }
}
carHook('fillDefaults', (g, G) => { g(G); workInit(G); });
function workHours(j) { const h = JOBS[j.t].h; return j.c === 'half' ? [h[0], h[0] + Math.ceil((h[1] - h[0]) / 2)] : h; }
function workRate(p) { const j = p.job; return (j.pt ? .4 : j.c === 'half' ? .55 : j.c === 'app' ? .65 : 1) * (1 + (j.rise || 0)) * (p.deg?.t === j.t ? 1.1 : 1); }
/** a pension grows with the working days of a whole life */
function pensionOf(p) { return Math.round(JOBS[p.job.t].pay[p.job.level] * clamp(.1 + (p.wdays || 0) * .012, .14, .45) / 10) * 10; }
/** whoever grows old in a job is asked, and stays in it until there is an answer */
function askRetire(p) {
  const v = pensionOf(p), T = JOBS[p.job.t].t[p.job.level], stay = () => { delete p.ret; if (p.job.c === 'half') { delete p.job.c; ui('all'); } };
  dialog({ ic: '🌅', title: `${p.first} and the alarm clock`, text: `${p.first} earns ${money(Math.round(JOBS[p.job.t].pay[p.job.level] * (1 + (p.job.rise || 0))))} a day as ${T}. A pension would be ${money(v)} a day, for life, and nobody has to get up for it.`, esc: () => { delete p.ret; }, buttons: [['Stay on', stay],
    ['Half days', () => { delete p.ret; p.job.c = 'half'; note(`${p.first} works half days from now on`, JOBS[p.job.t].ic, p); ui('all'); }],
    ['Retire', () => { delete p.ret; p.pension = v; p.job = null; remember(p, '🌅', 'Retired', 1); note(`${p.first} retires with a pension of ${money(v)} a day`, '🌅', p); snd('fanfare'); ui('all'); }]] });
}
listen('hourly', (_, H) => { if (H < 9 || H > 21 || G.out || G.trip || G.event || modal) return; for (const p of fam()) if (p.ret) { if (p.age !== 'elder' || !p.job || p.job.pt) delete p.ret; else if (!p.away && !asleep(p)) return askRetire(p); } });
/** where somebody would begin in career k: old experience, a neighbouring career, a diploma, a good school report */
function workStart(p, k) {
  let lv = p.pastJob?.[k] ?? 0, why = lv ? 'Experience counts' : ''; const up = (n, w) => { if (n > lv) { lv = n; why = w; } };
  if (p.job && !p.job.pt && p.job.t !== k && JOBS[p.job.t].sk.includes(JOBS[k].sk[0])) up(Math.min(4, p.job.level >> 1), 'Half of the old experience counts'); if (p.deg?.t === k) up(3, 'The diploma opens a door'); if (p.grad === 'A') up(1, 'Top marks open a door');
  return [lv, why];
}
function workTake(p, k, lv, c) {
  const J = JOBS[k], pt = p.age !== 'adult'; if (p.age === 'elder' && p.job && !p.job.pt) p.pension = pensionOf(p); if (p.job && !p.job.pt) (p.pastJob = p.pastJob || {})[p.job.t] = Math.max(0, p.job.level - 1);
  p.job = { t: k, level: lv, perf: 0, ...(pt && { pt: 1 }), ...(c && !pt && { c }) }; p.jDay = p.jBack = day(); p.idle = 0; ev(p, 'job'); remember(p, '💼', `Started as ${J.t[lv]}`, 1); workStaff(k); ui('all');
}
/** the vacancies of today, the same all day long */
function workOffers(p) {
  const ks = Object.keys(JOBS), n = ks.length, D = day() + p.id, l = [...new Set([0, 3, 7, 12].map(i => ks[(i + D * 5) % n]))]; if (p.deg && p.job?.t !== p.deg.t) l.unshift(p.deg.t);
  const fit = k => p.skills[JOBS[k].sk[0]] * 2 + p.skills[JOBS[k].sk[1]], best = ks.filter(k => !l.includes(k)).sort((a, b) => fit(b) - fit(a))[D % 3]; l.push(best); // the one that would suit
  return l.slice(0, 6).map((k, i) => { const [lv, why] = p.age === 'adult' ? workStart(p, k) : [0, '']; return { k, lv, why, c: p.age !== 'adult' ? 'pt' : i === 1 && lv < 3 ? 'app' : i === 2 ? 'half' : '', fit: fit(k) - 3 * (needFor(lv + 1).a || 0) }; });
}

/* ---------- colleagues and bosses ---------- */
const workMates = t => G.people.filter(q => !q.hh && !q.svc && !q.ghost && big(q) && (q.mate === t || q.job?.t === t && !q.job.pt)), workBoss = t => workMates(t).sort((a, b) => (b.boss || 0) - (a.boss || 0) || b.job.level - a.job.level)[0];
function workHire(t, boss) {
  const made = G.people.filter(q => q.mate && q.mate !== 'school' && !q.hh), used = new Set(G.people.filter(q => q.hh && q.job).map(q => q.job.t)); let q = made.length >= 14 && made.find(q => q.away && !used.has(q.mate) && !fam().some(p => p.rel[q.id] && p.rel[q.id].d + p.rel[q.id].l > 20)); if (!q && made.length >= 20) return null;
  if (!q) { q = mkPerson({ age: 'adult', days: irnd(3, 18) }); q.away = { k: 'off' }; initRun(q); G.people.push(q); }
  q.mate = t; q.boss = +!!boss; q.job = { t, level: boss ? 8 : irnd(1, 4), perf: 10 }; if (boss) { q.look.top = pick(['suit', 'shirt', 'turtleneck']); q.pers.nice = irnd(2, 7); } return q;
}
/** makes sure that somebody is there: one boss and two others */
function workStaff(t) { let l = workMates(t); if (!l.some(q => q.boss || q.job?.level >= 8)) workHire(t, 1); for (let n = l.filter(q => !q.boss).length; n < 2; n++) workHire(t); return workMates(t); }
/** feelings that changed somewhere else: no face is drawn for somebody whom nobody has seen yet */
function workShift(p, q, v, w) { if (q._pic) return shift(p, q, v, w); const f = float; float = NIL; try { shift(p, q, v, w); } finally { float = f; } }
/** strangers and colleagues whom nobody knows live too far away for a walk along the lane */
function workFar() { const F = fam(); for (const q of G.people) { if (q.hh || !q.stray && !q.mate || !/^(off|far)$/.test(q.away?.k)) continue; if (q.stray && F.some(p => p.rel[q.id]?.d > 14)) delete q.stray; q.away.k = q.stray || !F.some(p => p.rel[q.id]?.met || p.job?.t === q.mate) ? 'far' : 'off'; } }
/** the evening line: a day at work, told in one sentence that has consequences */
function workTold(p, t) {
  const J = p.job; if (!J) return t; if (/^Promoted/.test(t)) return t; const S = workStaff(J.t), b = workBoss(J.t), l = S.filter(q => q !== b), so = J.pace === 'social' ? .2 : 0, happy = chance(.5 + p._mood * .005), x = Math.random(); let s = '';
  if (x < .42 + so && l.length) {
    const kn = l.filter(q => p.rel[q.id]?.met), q = kn.length && chance(.72) ? pick(kn) : pick(l), R = rel(p, q), ok = chance(clamp(.6 + (p.pers.nice + q.pers.nice - 10) * .03 + R.d * .004 + so + p._mood * .001, .12, .93)), sweet = ok && R.d > 14 && canRomance(p, q) && !partnerOf(p) && !partnerOf(q) && chemistry(p, q) > 0 && chance(.45);
    s = workLine(sweet ? 'crush' : ok ? 'mate +' : R.d < -14 ? 'rival' : 'mate -', { q: q.first }); workShift(p, q, ok ? [9, sweet ? 9 : 4] : [-9, -4], ok ? [8, sweet ? 8 : 3] : [-6, -3]); p.needs[ok ? 'social' : 'fun'] = clamp(p.needs[ok ? 'social' : 'fun'] + (ok ? 12 : -9));
    if (!ok && R.d < -14) { J.perf = clamp(J.perf - 6, -99, 120); if (J.rival !== q.id) { J.rival = q.id; remember(p, '🗡️', `Has a rival at work: ${q.first}`, 0); ev(p, 'rival', q.id); } } else if (ok && J.rival === q.id && R.d > 5) { J.rival = 0; remember(p, '🕊️', `Made peace with ${q.first} at work`, 1); }
  } else if (x < .56 + so && b) { s = workLine('boss ' + (happy ? '+' : '-'), { q: b.first }); workShift(p, b, happy ? [6, 3] : [-5, -2], happy ? [6, 3] : [-5, -2]); J.perf = clamp(J.perf + (happy ? 8 : -6), -99, 120); }
  else { s = workLine(`day ${J.t} ${happy ? '+' : '-'}`); p.needs.fun = clamp(p.needs.fun + (happy ? 12 : -8)); if (!happy) p.needs.comfort = clamp(p.needs.comfort - 8); else J.perf = clamp(J.perf + 4, -100, 120); }
  return s ? `${t}. ${s}` : t;
}
carHook('jobReady', (g, p) => g(p) && (p.job.good || 0) >= workGood(p.job.level + 1));
carHook('promote', (g, p) => { const t = g(p); p.job.perf = 25; p.job.good = 0; return t; });
carHook('fire', (g, p) => { if (p.age === 'elder' && !p.job.pt) p.pension = pensionOf(p); const J = p.job, v = J.pt || !(J.n >= 7 - jobOff(p).length) ? 0 : jobPay(p) * clamp(Math.floor(J.n / 4), 0, 4); if (!J.pt) (p.pastJob = p.pastJob || {})[J.t] = Math.max(0, J.level - 2); g(p); p.idle = 0; if (v) { pay(v); note(`${p.first} gets ${money(v)} of severance pay and a cardboard box`, '📦', p); } });
carHook('comeHome', (g, p) => {
  const k = p.away?.k, J = k === 'work' && p.job, n = p.needs, add = (a, v) => n[a] = clamp(n[a] + v);
  if (J) { J.n = (J.n || 0) + 1; p.wdays = (p.wdays || 0) + 1; if (p._mood > 20) J.good = (J.good || 0) + (J.prep ? 2 : 1); /* prepared for because somebody asked for it: counts twice */ delete J.prep; if (J.pace === 'hard') { J.perf += 15; add('energy', -14); add('fun', -10); } else if (J.pace === 'easy') { J.perf = Math.max(-99, J.perf - 13); add('energy', 10); add('fun', 10); } else if (J.pace === 'social') { J.perf -= 4; add('social', 12); } if (J.c === 'half') { J.perf -= 8; for (const a of ['energy', 'hunger', 'fun', 'comfort']) add(a, 14); } }
  g(p); if (J) workAfter(p, J); else if (k === 'class') classOut(p); else if (k === 'truant') slipOut(p); else if (k === 'odd') oddJobOut(p); else if (k === 'school') schAfter(p);
});
function workAfter(p, J) {
  if (p.job !== J) return; if (J.c === 'app') { for (const s of JOBS[J.t].sk) learn(p, s, 35); if (J.n >= 6) { delete J.c; J.level = Math.min(9, J.level + 1); remember(p, '📜', `Finished the apprenticeship as ${JOBS[J.t].t[J.level]}`, 1); note(`${p.first} has finished the apprenticeship: full pay from now on, as ${JOBS[J.t].t[J.level]}`, '📜', p); snd('fanfare'); ev(p, 'promo'); } }
  if (J.perf < -45 && !J.warn) { J.warn = 1; note(`The boss has had a serious word with ${p.first}. Better moods help, and so does an easier pace`, '📄', p, 1); ev(p, 'warned'); } else if (J.perf > 0) delete J.warn;
  if (G.out || G.event || hour() > 20.5 || !(day() - G.work.came >= 2) || p.away) return; const l = workMates(J.t).filter(q => atHome(q) && !q.boss && (p.rel[q.id]?.d || 0) > 12); if (l.length && chance(.17 + (J.pace === 'social' ? .15 : 0) + p.pers.outgoing * .01)) { const q = pick(l); G.work.came = day(); invite(q, 'came along from work with ' + p.first); q.x = p.x + 1; q.visit = G.t + 200; }
}

/* ---------- chance cards: own deck, odds from skills and character, consequences beyond money ---------- */
const workOdds = (p, c) => clamp(c.base + (SKILLS[c.by] ? p.skills[c.by] * .04 : (p.pers[c.by] - 5) * .055), .08, .93);
/** carries out codes like "p20 q8 n:fun10" and says in short what happened */
function workEffect(p, code, C) {
  const J = p.job, out = [], q = byId(C.q), f = byId(C.r); let up = '';
  for (const s of (code || '').split(' ').filter(Boolean)) {
    const [a, x] = s.includes(':') ? s.split(':') : [s[0], s.slice(1)], n = parseFloat(x);
    if (a === 'p' && J) J.perf = clamp(J.perf + n, -99, 120); else if (a === '$') { const v = Math.round((J ? jobPay(p) : 45) * n / 5) * 5; pay(v); out.push(`${v > 0 ? '+' : '−'}${money(Math.abs(v))}`); }
    else if (a === 's') { const sk = x && SKILLS[x] ? x : J ? JOBS[J.t].sk[x === '2' ? 1 : 0] : 'logic'; if (p.skills[sk] < 10) { p.skills[sk] = Math.min(10, p.skills[sk] + 1); out.push(`+1 ${SKILLS[sk]}`); ev(p, 'skill', sk); } }
    else if (a === 'q' && q) workShift(p, q, [n, n / 2], [n, n / 2]); else if (a === 'f' && f) workShift(p, f, [n * 1.6, n / 2], [n * 1.6, n / 2]); else if (a === 'b') { const b = J && workBoss(J.t); if (b) workShift(p, b, [n, n / 2], [n, n / 2]); }
    else if (a === 'g') p.grade = clamp(p.grade + n, 0, 100); else if (a === 'n') { const [, k, v] = /^([a-z]+)(-?\d+)$/.exec(x); p.needs[k] = clamp(p.needs[k] + +v); }
    else if (a === 'L' && J) { if (J.level < topLevel(p)) up = promote(p); else { pay(jobPay(p) * 2); out.push(`+${money(jobPay(p) * 2)}`); } } else if (a === 'l' && J && J.level > 0) { J.level--; J.perf = 0; out.push(`Back to ${JOBS[J.t].t[J.level]}`); ev(p, 'demoted'); }
    else if (a === 'r' && J) { J.rise = Math.min(.3, (J.rise || 0) + .05); p.aspS = clamp(p.aspS + 12); out.push('5% more pay from now on'); remember(p, JOBS[J.t].ic, 'Was talked about at work for weeks', 1); } else if (a === 'x' && J) up = 'x';
  }
  return [out.join(' · '), up];
}
function workDraw(p, C, c, v, title, ic) {
  const t = c.t.map(s => workFill(s, v)), help = SKILLS[c.by] || TRAITS[c.by][1], who = [['{q}', C.q], ['{r}', C.r]].filter(([s, id]) => c.t[0].includes(s) && byId(id)).map(x => byId(x[1])), body = el('div'); body.append(...(who.length ? [workFaces(who)] : []), el('p', 'helps', `Helps: ${help}`));
  const drop = () => { if (c.k === 'school') delete p.card; else if (p.job) delete p.job.card; };
  dialog({ ic, title, ask: ['card', p.id], text: t[0], body, buttons: [[t[1], () => {
    drop(); const ok = chance(workOdds(p, c)), J = p.job; snd(ok ? 'want' : 'bad'); const [bits, up] = workEffect(p, ok ? c.good : c.bad, C), text = ok ? t[3] : t[4];
    if (p.age !== 'child') p.aspS = clamp(p.aspS + (ok ? 4 : -4)); note(bits ? `${text} ${bits}` : text, ic, p, !ok); if (up === 'x') { if (p.job) fire(p); } else if (up) note(up, JOBS[J.t].ic, p); ui('all');
  }], [t[2], drop]] });
}
carHook('chanceCard', (g, p) => {
  const J = p.job, B = workBook(); if (!J) { if (isPupil(p)) schCard(p); return; } if (!J.card && chance(.2)) return g(p);
  let C = J.card, c = C && B.card[C.i]; if (!c) { const l = B.card.filter(c => c.k === J.t && J.level >= c.lo && J.level <= c.hi), w = G.work.seen, n = l.filter(c => !w.includes(c.i)); if (!l.length) return g(p); c = pick(n.length ? n : l); w.push(c.i); if (w.length > 60) w.shift(); const s = workStaff(J.t).filter(q => !q.boss), k = s.filter(q => p.rel[q.id]?.met); C = J.card = { i: c.i, q: pick(k.length ? k : s)?.id }; }
  workDraw(p, C, c, { q: byId(C.q)?.first || 'somebody' }, `${p.first} at work`, JOBS[J.t].ic);
});
carHook('askAgain', (g, a) => { const p = a[0] === 'card' && byId(a[1]); if (p && (p.card || !p.job)) { if (isPupil(p)) schCard(p); } else g(a); });

/* ---------- a task at home, once a day ---------- */
ACTS.worktask = {
  n: 'Prepare for work', nm: p => p.study && p.study.cw !== day() && !(p.job && p.job.task !== day()) ? 'Do the coursework' : p.job ? WORKTASK[p.job.t][0] : 'Do the coursework', icf: (o, p) => p?.job ? WORKTASK[p.job.t][1] : '📋', ad: { fun: 1 }, ok: p => p.hh && big(p) && (p.job && p.job.task !== day() || p.study && p.study.cw !== day()) && hour() > 6,
  auto: p => (p.study && p.study.cw !== day() ? 13 : 0) || (p.asp === 'fortune' ? 7 : 1) + p.pers.active * .5 + p.pers.neat * .3 - p.pers.playful * .35 + (p.job?.perf < 0 ? 2 : 0),
  gen: function* (p, o) {
    const s = o.type === 'computer' ? null : findSeat(p, true), ok = o.type === 'computer' ? yield* use(p, o) : s ? yield* use(p, s.o, s.si) : yield* goto(p, cellsAround(o)); if (!ok) return; yield* ownSpot(p); const J = p.job && p.job.task !== day() ? p.job : null, S = !J && p.study; if (!J && !S) return;
    yield* wait(p, 40, { pose: o.type === 'computer' ? 'type' : p._on ? 'sitread' : 'read', prop: o.type === 'computer' ? null : 'book', skill: JOBS[(J || S).t].sk[J ? 0 : 1], rate: .5, r: { fun: -.08 } });
    if (J && p.job === J) { J.task = day(); J.perf = clamp(J.perf + (drifting(p) ? 5 : 20), -99, 120); if (!drifting(p)) J.prep = 1; bubble(p, WORKTASK[J.t][1]); float(p, '+', '#2f8f83'); ev(p, 'do:worktask'); } else if (S && p.study === S) { S.cw = day(); S.w = (S.w || 0) + 1; bubble(p, '📐'); }
  },
};
for (const t in OBJ) if (t === 'computer' || ['table', 'bookcase'].includes(OBJ[t].as || t) && OBJ[t].acts.includes('homework')) OBJ[t].acts = [...OBJ[t].acts, 'worktask'];

/* ---------- looking for work without being told ---------- */
function workSeek() {
  if (G.opts.will === false || G.out) return; for (const p of fam()) {
    if (p.age !== 'adult' || p.job || p.away || p.ill || p.preg || p.brk || G.biz?.staff.includes(p.id) && G.biz.days.slice(-3).some(d => d[1] > 40)) continue; p.own = (p.own || 0) * .8; p.idle = (p.idle || 0) + 1; if (p.noseek > day()) continue;
    const kids = fam().some(q => little(q) && !fam().some(o => o !== p && grown(o) && !o.job)), need = (p.asp === 'fortune' ? 3 : p.asp === 'pleasure' ? -2.4 : p.asp === 'knowledge' ? 1 : 0) + (p.pers.active - 5) * .5 + (G.money < 1500 ? 4 : G.money < 5000 ? 1.5 : G.money > 25000 ? -3 : 0) + (fam().some(q => !grown(q)) ? 1 : 0) - (kids ? 5 : 0) - Math.min(5, p.own / 90) - (G.biz?.staff?.includes(p.id) ? 6 : 0) + (p.idle - 4) * .8; if (need < 2.5 || !chance(.5)) continue;
    const o = nearest(p, 'computer') || nearest(p, 'phone'); if (!o) continue; p.idle = 2; enqueue(p, { n: 'Look for a job', ic: '📰', key: 'seek', auto: true, gen: function* (a) { if (!(yield* use(a, o))) return; yield* wait(a, 18, { pose: isA(o, 'computer') ? 'type' : 'phone', prop: isA(o, 'computer') ? null : 'phone' }); if (a.job) return; const l = workOffers(a).filter(x => x.c !== 'pt').sort((x, y) => y.fit + y.lv * 2 + jobTaste(a, y.k) - x.fit - x.lv * 2 - jobTaste(a, x.k)), x = l[0]; if (!x) return; workTake(a, x.k, x.lv, x.c); note(`${a.first} has been reading the vacancies and starts as ${JOBS[x.k].t[x.lv]} on the next working day`, JOBS[x.k].ic, a); snd('want'); bubble(a, JOBS[x.k].ic); } }); break;
  }
}
/** a romantic does not dream of the archives */
const jobTaste = (p, k) => ({ fortune: ['business', 'mischief', 'politics'], knowledge: ['science', 'medicine', 'detect'], family: ['parks', 'post', 'medicine', 'culinary'], romance: ['music', 'art', 'radio'], popularity: ['radio', 'athletics', 'politics', 'music'], pleasure: ['circus', 'music', 'art', 'parks'] }[p.asp]?.includes(k) ? 3 : 0) + (p.pers.playful > 6 && ['circus', 'radio', 'mischief'].includes(k) ? 1.5 : 0) + (p.pers.neat > 6 && ['rail', 'post', 'science'].includes(k) ? 1.5 : 0) + rnd(0, 1.5);

/* ---------- dinner with the boss, an evening with colleagues ---------- */
EVENTS.boss = { n: 'Dinner with the boss', ic: '🍷', w: ['A dinner to forget. The boss will not', 'A stiff evening. The boss looked at the clock', 'A decent evening. The boss had seconds', 'A very good evening. The boss praised the carpet', 'A splendid evening. The boss wants the recipe'] };
EVENTS.staffdo = { n: 'Colleagues’ evening', ic: '🥨', w: ['They talked about the photocopier', 'A slow evening, with nuts', 'A good evening among colleagues', 'A great evening. Nobody mentioned work', 'A famous evening. There is a new song about the canteen'] };
const bossNow = p => p.job && !p.job.pt && workBoss(p.job.t);
PHONE.boss = { n: 'Invite the boss to dinner', ic: '🍷', ok: p => { const b = bossNow(p); return !!b && !!p.job?.perf && workAdult(p) && !G.out && !G.event && !G.bossD && !(G.bossNo > day()) && hour() > 7 && hour() < 17 && atHome(b); }, f: p => { G.bossD = { host: p.id, id: bossNow(p).id, t: day() * 1440 + 18.5 * 60 }; note(`${bossNow(p).first}, the boss, comes at half past six. Cook something good and hide the odd socks`, '🍷', p); } };
PHONE.staffdo = { sub: 1, n: 'Evening with colleagues ($40)', ic: '🥨', g: 'Throw a party', ok: p => p.job && big(p) && !G.event && !G.out && G.money >= 40 && hour() > 12 && hour() < 21 && workMates(p.job.t).some(q => atHome(q) && p.rel[q.id]?.met), f: p => { pay(-40); startEvent('staffdo', p, [], 240, workMates(p.job.t).filter(q => atHome(q) && p.rel[q.id]?.met && p.rel[q.id].d > -25).slice(0, 5).map((q, i) => ({ id: q.id, t: G.t + 5 + i * 8 }))); note('The colleagues are on their way. Food, music, and no word about the photocopier', '🥨', p); snd('fanfare'); } };
function bossRules() {
  const S = G.bossD; if (!S) return; if (G.t > S.t + 90 || G.out && G.t > S.t) { G.bossD = null; G.bossNo = day() + 2; const h = byId(S.host); if (h?.job) h.job.perf = clamp(h.job.perf - 15, -99, 120); note('The boss stood at the door, and nobody opened', '🍷', h, 1); return; }
  if (!carHere(S, S.t, '#22262e', CURB[0] - 3, 10)) return; const c = S._c, h = byId(S.host), q = byId(S.id); G.bossD = null; if (!h?.hh || !h.job || G.event || !q || !atHome(q)) return; if (h.away) { G.bossNo = day() + 2; h.job.perf = clamp(h.job.perf - 15, -99, 120); note('The boss came, and the host was out', '🍷', h, 1); return; }
  invite(q, 'has come to dinner'); q.x = CURB[0] - 2.5; q.visit = G.t + 260; q.needs.hunger = 15; outOf(q, c); q._saw = []; startEvent('boss', h, [q.id], 230); G.event.s = 24; ui('all');
}
carHook('decide', (g, p) => {
  if (!p.hh) { const a = workGuest(p); if (a) return a; } const E = G.event;
  const ch = p.hh && G.biz?.open && G.biz.staff.includes(p.id) && G.opts.will !== false && L.objs.find(o => SHOP[o.type]?.chair && ACTS.shopcut.ok(p, o) && !byId(o._w)._cust?.cut); if (ch) return objAct('shopcut', ch, true); // somebody sits there and waits
  const bd = E?.k === 'boss' ? E : G.bossD && G.t > G.bossD.t - 70 ? G.bossD : null; if (bd && bd.host === p.id && !bd.cook && !(G.food?.n > 0) && G.opts.will !== false) { bd.cook = 1; const o = L.objs.find(o => !o.broken && !o.fire && OBJ[o.type].acts.includes('dinner')); if (o && ACTS.dinner.ok(p, o)) return objAct('dinner', o, true); } // nobody lets the boss go hungry
  if (E?.k === 'boss' && E.host === p.id && E.fed && !E.ate && G.food?.n > 0 && p.needs.hunger < 90 && G.opts.will !== false) { E.ate = 1; return { n: 'Eat', ic: '🍽️', auto: true, key: 'eatserved', gen: grabFood }; } // or eat alone
  return g(p);
});
/** what the boss does at dinner, and what customers do in a shop */
function workGuest(q) { if (q._cust) return shopAct(q); const E = G.event; if (E?.k !== 'boss' || !E.ids.includes(q.id)) return null; E.k = 'school'; try { return headAct(q); } finally { E.k = 'boss'; } }
carHook('endEvent', g => { const E = G.event, l = E && evLevel(E.s); g(); if (E?.k === 'boss') { const p = byId(E.host), b = byId(E.ids[0]); if (!p?.job || !b) return; p.job.perf = clamp(p.job.perf + [-35, -10, 12, 35, 60][l], -99, 120); if (l > 2) { p.job.good = (p.job.good || 0) + l - 2; p.job.rise = Math.min(.3, (p.job.rise || 0) + .05); note(`${b.first} has raised ${p.first}’s pay by 5%`, '🍷', p); } } });

/* ---------- school years ---------- */
const SUBJECTS = { maths: ['Maths', '➗', 'logic'], writing: ['Writing', '✒️', 'creativity'], nature: ['Nature study', '🐸', 'logic'], sport: ['Sport', '🤸', 'body'], music: ['Music lessons', '🎶', 'creativity'], woodwork: ['Woodwork', '🪚', 'mechanical'], kitchen: ['School kitchen', '🥣', 'cooking'], debate: ['Debating', '🗣️', 'charisma'] };
const schMates = p => G.people.filter(q => q !== p && !q.hh && !q.svc && !q.ghost && q.age === p.age);
/** subjects, a best friend and somebody who is no friend at all */
function schOf(p) {
  let s = p.sch; const ks = Object.keys(SUBJECTS); if (!s) { const best = ks.slice().sort((a, b) => p.skills[SUBJECTS[b][2]] - p.skills[SUBJECTS[a][2]] + rnd(-1.5, 1.5)); s = p.sch = { fav: best[0], hate: best[ks.length - 1 - irnd(0, 1)], slip: 0 }; }
  for (const k of ['pal', 'foe']) { let q = byId(s[k]); if (q && !q.hh && q.age !== p.age) { if (q.mate === 'school') { q.age = p.age; q.days = p.days; } else q = null; } if (q) continue; const o = byId(s[k === 'pal' ? 'foe' : 'pal']), l = schMates(p).filter(x => x !== o && !fam().some(f => f !== p && f.sch?.foe === x.id)); q = l.length > 1 ? l.sort((a, b) => k === 'pal' ? (p.rel[b.id]?.d || 0) - (p.rel[a.id]?.d || 0) + b.pers.nice - a.pers.nice : a.pers.nice - b.pers.nice)[0] : null; if (!q && G.people.filter(x => x.mate === 'school').length < 8) { q = mkPerson({ age: p.age, days: p.days, pers: k === 'foe' ? [3, 7, 7, 6, 2] : [5, 6, 5, 7, 8] }); q.mate = 'school'; q.away = { k: 'off' }; initRun(q); G.people.push(q); } s[k] = q?.id; }
  return s;
}
/** the evening line of a school day, sometimes with a test, a trip, a play or sports day */
function schTold(p, t) {
  if (!isPupil(p)) return t; const S = schOf(p), pal = byId(S.pal), foe = byId(S.foe), W = weekday(), wk = Math.floor(day() / 7), fav = SUBJECTS[S.fav], hate = SUBJECTS[S.hate], add = (n, v) => p.needs[n] = clamp(p.needs[n] + v); let s = '';
  if (W === 4) { const x = p.skills[fav[2]] * 4 + p.grade * .3 + (p._hwd === day() ? 12 : 0) + p.pers.neat * 2 + p._mood * .2 + rnd(0, 45) - 20, g = x > 48 ? 0 : x > 26 ? 1 : 2; s = [`Top marks in the test: ${fav[0]}`, `A decent test: ${fav[0]}`, `The test was about ${hate[0]}, and that is how it went`][g]; p.grade = clamp(p.grade + [9, 2, -9][g], 0, 100); if (!g) { add('fun', 15); S.top = (S.top || 0) + 1; ev(p, 'topmark'); } }
  else if (W === 2) { const k = ['trip', 'play', 'sports', 'fair'][(wk + p.id) % 4], ok = chance({ trip: .8, play: .3 + p.skills.creativity * .07 + p.pers.playful * .03, sports: .25 + p.skills.body * .08 + p.pers.active * .03, fair: .3 + p.skills.mechanical * .07 + p.skills.logic * .04 }[k]); s = workLine(`sch ${k} ${ok ? '+' : '-'}`, { q: pal?.first || 'somebody', r: foe?.first || 'somebody' }); add('fun', ok ? 25 : -5); if (pal) workShift(p, pal, [6, 3], [6, 3]); if (ok) { p.grade = clamp(p.grade + 3, 0, 100); if (k !== 'trip') { remember(p, { play: '🎭', sports: '🏅', fair: '🏆' }[k], { play: 'Was applauded in the school play', sports: 'Won something on sports day', fair: 'Won a prize for an invention at school' }[k], 1); p.aspS = clamp(p.aspS + 10); if (k === 'fair') pay(50); } } }
  else if (pal && chance(.4)) { s = workLine('sch pal', { q: pal.first }); workShift(p, pal, [7, 4], [7, 4]); add('social', 10); }
  else if (foe && (p.rel[foe.id]?.d || 0) < 12 && chance(.45)) { const ok = chance(.25 + p.skills.charisma * .05 + p.skills.body * .04); s = workLine('sch foe ' + (ok ? '+' : '-'), { r: foe.first }); workShift(p, foe, ok ? [8, 2] : [-8, -3], ok ? [9, 3] : [-3, -1]); add(ok ? 'fun' : 'comfort', ok ? 10 : -14); if (!ok) S.hurt = (S.hurt || 0) + 1; else if (rel(p, foe).d > 10) { S.hurt = 0; remember(p, '🤝', `${foe.first} is not a bully any more`, 1); s = `${foe.first} has said sorry, very quietly, to a wall`; } }
  else { const f = chance(.55), x = f ? fav : hate; s = f ? `${x[0]} today, and it could have gone on` : `A double lesson: ${x[0]}`; learn(p, x[2], f ? 40 : 15); add('fun', f ? 10 : -8); }
  return s ? `${t}. ${s}` : t;
}
function schAfter(p) { if (chance(.12) && !p.away) schCard(p); }
function schCard(p) {
  const B = workBook(), S = schOf(p); let C = p.card, c = C && B.school[C.i - 1000]; if (!c) { const l = B.school.filter(c => c.who === 'a' || c.who === (p.age === 'teen' ? 't' : 'c')), w = G.work.seen, n = l.filter(c => !w.includes(c.i)); c = pick(n.length ? n : l); w.push(c.i); if (w.length > 60) w.shift(); C = p.card = { i: c.i, q: S.pal, r: S.foe }; }
  workDraw(p, C, c, { q: byId(C.q)?.first || 'somebody', r: byId(C.r)?.first || 'somebody' }, `${p.first} at school`, '🎒');
}
/** not going: the pond is also a kind of education */
const canSkip = p => isPupil(p) && isSchoolDay() && p.wDay !== day() && !p.away && hour() < 9 && p.skipD !== day();
const skipAct = () => ({ n: 'Skip school', ic: '🐸', auto: false, gen: function* (p) { if (!canSkip(p)) return; p.skipD = p.wDay = p.back = day(); bubble(p, '🤫'); yield* leaveFor(p, 'truant', day() * 1440 + 14.5 * 60, 'Skip school'); } });
function slipOut(p) {
  const S = schOf(p), pal = byId(S.pal), n = p.needs; n.fun = clamp(n.fun + 45); n.hygiene = clamp(n.hygiene - 35); n.hunger = clamp(n.hunger - 30); n.social = clamp(n.social + 20); p.grade = clamp(p.grade - 7, 0, 100); S.slip++; const seen = chance(.3 + S.slip * .08); remember(p, '🐸', 'Spent a school day at the pond', 1); if (pal) shift(p, pal, [6, 4], [6, 4]);
  if (!seen) { note(`${p.first} is back from the pond, with wet shoes and an innocent face`, '🐸', p); return; } p.grade = clamp(p.grade - 6, 0, 100); for (const q of fam()) if (grown(q)) { shift(q, p, [-8, -3], [-4, -1]); q.needs.fun = clamp(q.needs.fun - 6); }
  note(`The school rang: ${p.first} was not there. The pond was`, '☎️', p, 1); if (S.slip % 3 === 0) { p.needs.fun = clamp(p.needs.fun - 40); p.grade = clamp(p.grade - 8, 0, 100); note(`Third time: ${p.first} has to stay after lessons and clean the frogs`, '🐸', p, 1); ev(p, 'badgrade'); }
}
PHONE.bully = { n: 'Talk to the school about a bully', ic: '🎒', ok: p => grown(p) && hour() > 7 && hour() < 17 && fam().some(q => isPupil(q) && q.sch?.hurt > 1), f: p => { for (const k of fam().filter(q => isPupil(q) && q.sch?.hurt > 1)) { const f = byId(k.sch.foe); k.sch.hurt = 0; if (!f) continue; const ok = chance(.45 + p.skills.charisma * .05); shift(k, f, ok ? [26, 6] : [-6, 0], ok ? [22, 4] : [-6, 0]); shift(k, p, [6, 5], [4, 4]); note(ok ? `The school has listened. ${f.first} and ${k.first} are painting a bench together` : `The school has listened. So has ${f.first}, at the door`, '🎒', k, !ok); } } };
/** half an afternoon of bad luck: a child that does not want to go */
function schoolWhim() { if (G.opts.will === false || G.out) return; for (const p of fam()) if (canSkip(p) && p.pers.playful > 6 && p.pers.neat < 5 && p.age === 'teen' && chance(.05)) { enqueue(p, skipAct()); return; } }

/* ---------- evening school ---------- */
const CLASSFEE = 240, CLASSES = 6, classOk = p => p.age === 'adult' && !p.study && !p.deg;
PHONE.study = { n: `Enrol at the evening school ($${CLASSFEE})`, ic: '🎓', ok: p => classOk(p) && (G.money >= CLASSFEE || p.grant), f: p => classChoose(p) };
const classDay = p => p.study && weekday() < 4 && p.study.d !== day() && !(p.job && !p.job.pt && workday(p) && jobH(p)[1] > 17.8);
/** somebody leaves the lot for a while; survives a save on the way to the kerb */
const workLeave = (k, until, n, ic) => ({ n, ic, auto: false, key: k, save: ['leave', k, until, n, ic], gen: a => leaveFor(a, k, until, n) }); RESUME.leave = (p, ...a) => a[1] > G.t && workLeave(...a);
carHook('dailyRoutine', (g, p) => {
  g(p); if (p.study && !p.away && !p.brk && !G.out && classDay(p) && hour() >= 18 && hour() < 19 && !p.ill && !(p.preg?.t < G.t + 300) && !fam().some(q => q.age === 'baby' && q.days < 1 && q.parents.includes(p.id)) && G.event?.host !== p.id && !G.event?.ids?.includes(p.id)) { p.study.d = day(); if (p._hold) p._hold = null; stopAll(p); if (p._on) release(p); note(`${p.first} is off to evening school, with a satchel`, '🎓', p); const u = day() * 1440 + 21.4 * 60; enqueue(p, workLeave('class', u, 'Go to evening school', '🎓')); }
});
function classOut(p) {
  const S = p.study; if (!S) return; const J = JOBS[S.t]; S.n++; for (const s of J.sk) learn(p, s, 60); p.needs.fun = clamp(p.needs.fun - 8); p.needs.social = clamp(p.needs.social + 18); p.needs.energy = clamp(p.needs.energy - 12);
  if (S.n < CLASSES) { const left = CLASSES - S.n === 1 ? 'The exam is next' : `${CLASSES - S.n} evenings to the exam`; note(`${workLine('class')} ${left}`, '🎓', p); return; }
  const x = .3 + (S.w || 0) * .07 + (p.skills[J.sk[0]] + p.skills[J.sk[1]]) * .03 + p._mood * .002, ok = chance(clamp(x, .15, .97)); if (!ok) { S.n = CLASSES - 2; note(`${p.first} has failed the exam by a comma. Two more evenings, then again`, '🎓', p, 1); remember(p, '🎓', 'Failed an exam', 0); return; }
  p.deg = { t: S.t, g: x > .8 ? 'A' : x > .55 ? 'B' : 'C' }; p.study = null; if (typeof dress === 'function') dress(p, 'formal', 240); G.unl.diploma = 1; remember(p, '🎓', `Got a diploma: ${J.n}`, 1); ev(p, 'degree'); p.aspPts += 1500; p.aspS = clamp(p.aspS + 30); snd('fanfare'); note(`${p.first} has a diploma: ${J.n}. It opens doors and adds 10% to the pay`, '🎓', p); moment('🎓', `${p.first} graduates`, [p, ...fam().filter(q => q !== p && !q.away).slice(0, 2)], 3, true); note('The frame for the diploma waits under Buy, Decor', '🖼️', p);
  if (!p.away) enqueue(p, { n: 'Celebrate', ic: '🎓', auto: true, gen: function* (a) { yield* wait(a, 8, { pose: 'cheer' }); } }); for (const q of fam()) if (q !== p && !q.away && !asleep(q) && big(q)) bubble(q, '👏');
}
carHook('growUp', (g, p, s) => { const was = p.age; g(p, s); if (p.age === 'adult' && was === 'teen') { delete p.card; if (p.hh && p.grad === 'A') { p.grant = 1; note(`${p.first} has won a scholarship: evening school costs nothing`, '🎓', p); } } });

/* ============================================================
   The own shop: a sign, something to sell, and people who come,
   look, haggle, praise and complain.

   G.biz    { n: name, open, auto: opens by itself, price -1|0|1, stars 1–5, tot: customers so far,
              staff: [ids], regs: { id: visits }, days: [[day, takings, customers, lost]], now: the same for today, vis }
   o.st     how much lies on a counter, o.q how good it is, o.goods: [[kind, value, who]] on the market table
   q._cust  a customer on the lot: { o: thing, st: where the visit stands }, never saved
   ============================================================ */
const SHOP = {
  cakecase: { n: 'Bakery', ic: '🥐', do: 'Bake for the counter', sk: 'cooking', cost: 4, val: 13, cap: 12, per: 6, mins: 50, pose: 'cook', fade: .5, one: 'a cake', at: 'stove', b: ['🥐', '🧁', '🍞'] },
  flowerstand: { n: 'Flower shop', ic: '💐', do: 'Tie bouquets', sk: 'creativity', cost: 7, val: 20, cap: 10, per: 5, mins: 40, pose: 'cook', fade: .3, one: 'a bouquet', b: ['🌷', '🌻', '💐'] },
  bookbarrow: { n: 'Second-hand books', ic: '📚', do: 'Sort and price books', sk: 'logic', cost: 8, val: 23, cap: 12, per: 6, mins: 45, pose: 'read', prop: 'book', fade: 0, one: 'a book', b: ['📚', '📖', '🤓'] },
  mendbench: { n: 'Repair shop', ic: '🔧', do: 'Repair what was brought', sk: 'mechanical', cost: 5, val: 46, cap: 6, per: 1, mins: 34, pose: 'cook', prop: 'wrench', fade: 0, brings: 1, b: ['🔧', '📻', '⏰'] },
  barberchair: { n: 'Hair salon', ic: '💈', do: 'Cut hair', sk: 'creativity', cost: 0, val: 44, cap: 0, mins: 26, chair: 1, b: ['💇', '💈', '✂️'] },
  markettable: { n: 'Own goods', ic: '🧺', do: 'Make something to sell', sk: 'creativity', cost: 6, val: 24, cap: 8, per: 2, mins: 55, pose: 'cook', fade: 0, own: 1, b: ['🧺', '🖼️', '🧸'] },
};
const GOODS = { painting: ['a painting', '🖼️'], novel: ['a novel', '📕'], machine: ['a machine', '⚙️'], veg: ['a basket of vegetables', '🥕'], jam: ['a jar of jam', '🍯'], pot: ['a crooked pot', '🏺'], toy: ['a wooden duck', '🦆'], sock: ['a pair of socks', '🧦'], honey: ['a jar of honey', '🍯'] };
const shopThings = () => L.objs.filter(o => SHOP[o.type]), shopTill = () => L.objs.find(o => o.type === 'shoptill'), shopRank = B => !B ? 0 : B.tot >= 160 ? 4 : B.tot >= 80 ? 3 : B.tot >= 35 ? 2 : B.tot >= 10 ? 1 : 0;
const RANKS = ['A table by the road', 'Known on the lane', 'Known in the village', 'People come by bus', 'An institution'], shopCap = o => SHOP[o.type].cap + (shopRank(G.biz) > 2 ? 4 : 0), shopFull = o => SHOP[o.type].own ? (o.goods || []).length : o.st || 0;
const shopNow = B => B.now?.[0] === day() ? B.now : (B.now && (B.days.push(B.now), B.days.length > 14 && B.days.shift()), B.now = [day(), 0, 0, 0]);
function shopOf(p) { return G.biz || (G.biz = { n: `${G.fam} & Co.`, open: 0, auto: 0, price: 0, stars: 2.5, tot: 0, staff: p ? [p.id] : [], regs: {}, days: [], now: null, vis: 0 }); }
/** something made at home goes onto the market table instead of being sold for whatever it brings */
function workSell(k, v, p, t) {
  p.own = (p.own || 0) + v; if (p.hh) G.earn += v; const g = G.work.glut; g[k] = (g[k] || 0) + 1; const o = p.hh && !G.out && L.objs.find(o => o.type === 'markettable' && (o.goods || []).length < shopCap(o)); if (!o || k === 'veg' && v < 12) return false;
  shopOf(p); (o.goods = o.goods || []).push([k, Math.round(v * 1.25), p.id]); meshObj(o); if (k !== 'veg') note(`${GOODS[k][0][0].toUpperCase() + GOODS[k][0].slice(1)} by ${p.first} lies on the market table now`, GOODS[k][1], p); return true;
}
/** the lane has only so many walls: who sells the same thing every day gets less for it */
const workGlut = k => 1 / (1 + (G.work.glut[k] || 0) * .16);
function shopOpen(on, p) {
  const B = shopOf(p); if (!!on === !!B.open) return; B.open = +!!on; for (const o of L.objs) if (o.type === 'shopsign') meshObj(o); shopNow(B); snd(on ? 'bell' : 'drawer');
  if (on) { B.bad = chance(.12) && B.tot > 6 ? pick(['inspector', 'thief', 'sour', 'press']) : ''; if (B.bad === 'sour') { const o = shopThings().find(o => SHOP[o.type].fade && o.st > 2); if (o) { o.st = Math.floor(o.st / 2); shopShow(o); note('A bad morning: half of the goods have gone off in the night', '🥀', p, 1); } } return; }
  for (const q of present()) if (q._cust && !q._cust.paid) shopLeave(q); const [D, v, n, l] = B.now; if (n || l && D % 3 === 0) note(`The shop is closed. ${n} customer${n === 1 ? '' : 's'}, ${money(v)} in the till${l ? `, and ${l} went away without anything` : ''}`, '🏪', p); for (const id of B.staff) { const s = byId(id); if (s && n > 5) ev(s, 'goodshop'); }
}
const shopStars = (d, B = G.biz) => { const was = Math.round(B.stars * 2); B.stars = clamp(B.stars + (d > 0 ? d * (5.2 - B.stars) / 3 : d), 1, 5); if (Math.round(B.stars * 2) !== was) for (const o of L.objs) if (o.type === 'shopsign') meshObj(o); };
/** who is behind the counter or close enough to hear the bell */
const shopClerk = () => present().filter(p => p.hh && p._cur?.a.key === 'tend' && p._use)[0];
function shopTake(q, v, what, clerk) {
  const B = G.biz, N = shopNow(B), R = B.regs; v = Math.max(1, Math.round(v)); pay(v); N[1] += v; N[2]++; B.tot++; snd('cash', q); float(q, `+${money(v)}`, '#2f8f83'); if (clerk) { bump(clerk, 'earned', v); clerk.own = (clerk.own || 0) + v; learn(clerk, 'charisma', 4); shift(clerk, q, [4, 1], [4, 1]); }
  if (!q.stray) { const n = R[q.id] = (R[q.id] || 0) + 1; if (n === 3) { note(`${q.first} is a regular now, and has a favourite corner`, '🏪', q); shopStars(.2); for (const id of B.staff) { const p = byId(id); if (p?.hh) shift(p, q, [8, 6], [8, 6]); } } }
  const r = shopRank(B); if (r > (B.rank || 0)) { B.rank = r; note(`${B.n}: ${RANKS[r]}`, '🏪'); snd('goal'); news(`${B.n}: ${RANKS[r]}`, '🏪'); for (const id of B.staff) { const p = byId(id); if (p?.hh) { remember(p, '🏪', `The shop has grown: ${RANKS[r]}`, 1); ev(p, 'shoprank'); } } for (const o of L.objs) if (o.type === 'shopsign') meshObj(o); }
}
function shopLeave(q, why) { const c = q._cust; q._cust = null; if (c && why) { shopNow(G.biz)[3]++; shopStars(-.12); } if (!q.hh) goHome(q); }
/** the reason of a customer to come: something that is there, or a chair and somebody who can cut */
function shopTarget(q) { const l = shopThings().filter(o => SHOP[o.type].chair ? !o._w && !(o._u || []).some(Boolean) : SHOP[o.type].brings ? (o.st || 0) < shopCap(o) : shopFull(o) > 0); return l.length ? pick(l) : null; }
/** somebody from far away, never the same twice: at most four of them are kept, and they change their faces */
function shopStranger() {
  let q = G.people.find(q => q.stray && q.away?.k === 'far' && !fam().some(p => p.rel[q.id]?.d > 14)); if (!q) { if (G.people.filter(q => q.stray).length > 4) return null; q = mkPerson({ age: 'adult' }); q.stray = 1; q.away = { k: 'far' }; initRun(q); G.people.push(q); return q; }
  if (chance(.45)) return q; const g = pick(['f', 'm']), n = mkPerson({ g, age: chance(.2) ? 'elder' : 'adult' }); for (const k of ['g', 'age', 'first', 'last', 'look', 'pers', 'likes', 'dislike', 'asp', 'int', 'ugh']) q[k] = n[k]; q.hairWas = null; q.rel = {}; for (const p of G.people) delete p.rel[q.id]; if (q._r) { dropRig(q._r); q._r = null; } q._pic = null; return q;
}
/** may p work in the shop now? No children; teenagers neither in school hours nor at night */
const shopHand = p => p.hh && big(p) && p.age !== 'child' && (p.age !== 'teen' || hour() >= 6 && hour() < 22 && !(isSchoolDay() && hour() >= 7.4 && hour() < 14.5));
function shopRules() {
  const B = G.biz; if (!B || G.out) return; for (const q of G.people) if (q._cust && q.away) { if (q._cust.o._w === q.id) q._cust.o._w = 0; q._cust = null; } // they left by another way, for example because the family drove to town
  const h = hour(), st = B.staff.map(byId).filter(p => p?.hh && !p.away && !asleep(p) && shopHand(p));
  if (!B.open) { if (B.auto && h >= 9 && h < 17 && !(B.shut === day()) && G.opts.will !== false && st.length && shopThings().length && L.objs.some(o => o.type === 'shopsign') && !G.event) shopOpen(1, st[0]); return; }
  if (h >= 19 || h < 7 || B.auto && !st.length || !L.objs.some(o => o.type === 'shopsign') || G.event && isParty(G.event)) { shopOpen(0, st[0]); return; }
  const inn = present().filter(q => q._cust); if (inn.length >= 2 + (shopRank(B) >> 1) + (shopThings().length > 2 ? 1 : 0)) return; const rate = .016 * (.45 + B.stars / 3.4) * (1 + shopRank(B) * .22) * [1.2, 1, .75][B.price + 1] * (isWinter() ? .85 : 1) * (h < 9 || h > 18 ? .4 : 1) * Math.min(1.35, .8 + shopThings().length * .15); if (!chance(rate)) return;
  const regs = Object.entries(B.regs).filter(([, n]) => n > 2).map(([id]) => byId(+id)).filter(q => q && atHome(q) && !q.hh), t = towns().filter(q => atHome(q) && big(q) && !q.stray && !q.head); let q = regs.length && chance(.35) ? pick(regs) : t.length && chance(.6 - shopRank(B) * .08) ? pick(t) : shopStranger(); if (!q || !/^(off|far)$/.test(q.away?.k)) return;
  const o = shopTarget(q); if (!o) { if (chance(.2)) shopNow(B)[3]++; return; } bring(q, chance(.5) ? -8 : LW + 8); q.visit = G.t + 150; q._cust = { o, st: 'come', t: G.t, d: B.vis++ }; if (SHOP[o.type].chair) o._w = q.id; if (B.bad === 'inspector' && B.vis % 2) { B.bad = ''; q._cust.insp = 1; } else if ((B.bad === 'thief' || q.stray && chance(.03)) && !SHOP[o.type].chair && !SHOP[o.type].brings) { B.bad = ''; q._cust.thief = 1; } else if (B.bad === 'press') { B.bad = ''; q._cust.press = 1; }
}
/** one visit from the kerb to the kerb; whoever was interrupted goes on where the visit stood */
function shopAct(q) {
  const c = q._cust, o = c.o, S = SHOP[o.type], B = G.biz; if (!B || !L.objs.includes(o) || (!B.open && !c.paid)) { shopLeave(q); return null; }
  return { n: 'Shop', ic: '🛍️', key: 'cust', auto: false, get save() { return ['cust', o.id, c.paid]; }, gen: function* (p) { try { yield* shopVisit(p, c, o, S, B); } finally { if (o._w === p.id) o._w = 0; if (p._cust === c && c.st === 'out') p._cust = null; } } };
}
RESUME.cust = (q, id, paid) => { const o = objById(id); if (!o || paid || !G.biz?.open) { goHome(q); return null; } q._cust = { o, st: 'come', t: G.t }; if (SHOP[o.type].chair) o._w = q.id; return shopAct(q); };
const shopSay = (q, k, v) => { const t = workLine(k, v); if (t && !(G.biz.said > G.t - 200)) { G.biz.said = G.t; note(t, '🏪', q); } };
function* shopVisit(q, c, o, S, B) {
  const what = S.own ? o.goods?.[Math.floor(rnd(0, o.goods.length))] : null, item = what ? GOODS[what[0]][0] : S.one, near = cellsAround(o); if (!(yield* goto(q, near, 0, 1))) { c.st = 'out'; shopLeave(q); return; } const [ox, oz] = center(o); q.face = angTo(q, ox, oz);
  if (c.insp) { yield* wait(q, 10, { pose: 'ponder', tick: dt => { if (chance(dt * .3)) bubble(q, '🔍'); } }); const r = roomAt(q.x, q.z), mess = L.objs.filter(x => roomAt(x.x + .5, x.z + .5) === r && (x.type === 'dish' || x.type === 'puddle' || (x.dirt || 0) > 50 || x.broken)).length; shopStars(mess ? -.7 : .8); note(mess ? `An inspector was in the shop and counted ${mess} thing${mess === 1 ? '' : 's'} that should not lie there` : 'An inspector was in the shop, looked for dust and found a compliment', '📋', q, mess > 0); c.st = 'out'; shopLeave(q); return; }
  if (S.chair) { yield* shopChair(q, c, o, S, B); return; }
  if (S.brings) { yield* wait(q, 3, { pose: 'hold', prop: 'junk' }); if ((o.st || 0) >= shopCap(o)) { bubble(q, '📦'); c.st = 'out'; shopLeave(q, 1); return; } o.st = (o.st || 0) + 1; shopShow(o); bubble(q, pick(S.b)); snd('place', q); const cl = shopClerk(); yield* wait(q, 4, { pose: 'talk' }); if (cl) shift(cl, q, [3, 1], [3, 1]); if (chance(.3)) shopSay(q, 'shop bring', { q: q.first }); (o.own = o.own || []).push(q.stray ? 0 : q.id); c.st = 'out'; shopLeave(q); return; }
  yield* wait(q, rnd(5, 9) + (o.type === 'bookbarrow' ? 8 : 0), { pose: o.type === 'bookbarrow' ? 'read' : 'ponder', prop: o.type === 'bookbarrow' ? 'book' : null, tick: dt => { if (chance(dt * .18)) bubble(q, pick(S.b)); } });
  if (!L.objs.includes(o) || shopFull(o) < 1) { bubble(q, '🤷'); c.st = 'out'; shopLeave(q, 1); return; }
  const good = S.own ? 5 + ((what && byId(what[2])?.skills.creativity) || 3) * .4 : o.q || 3, clerk = shopClerk(); let k = [.82, 1, 1.32][B.price + 1], buy = chance(clamp(.5 + good * .045 + B.stars * .04 + [.16, 0, -.24][B.price + 1] + (clerk ? clerk.skills.charisma * .02 + .06 : 0) + (B.regs[q.id] > 2 ? .15 : 0), .1, .97));
  if (c.thief) { const see = clerk && chance(.35 + clerk.skills.logic * .06); if (!see) { shopGive(o, what); bubble(q, '🤫'); c.st = 'out'; shopNow(B)[3]++; note(`Something is missing from the shop: ${item}. So is a customer`, '🕵️', null, 1); q._rush = 1; shopLeave(q); return; } bubble(clerk, '👀'); note(`${clerk.first} has seen it. ${q.first} put ${item} back and looked at the ceiling`, '👀', clerk); shift(clerk, q, [-15, -5], [-8, -3]); c.st = 'out'; shopLeave(q); return; }
  if (!buy) { bubble(q, B.price > 0 ? '💸' : good < 4 ? '😕' : '🤔'); if (good < 3.5 && chance(.5)) { shopStars(-.15); shopSay(q, 'shop bad', { q: q.first, o: item }); } c.st = 'out'; shopLeave(q, B.price > 0); return; }
  const till = shopTill(); let cl = clerk; if (till) { const free = openCell(till, slotCell(till, OBJ.shoptill.slots[1])); if (!(free ? yield* use(q, till, 1) : yield* goto(q, (l => l.length ? l : around(clerk || q))(cellsAround(till).filter(c => !present().some(p => p !== q && String(cellOf(p)) === String(c)))), 0, 1))) { c.st = 'out'; shopLeave(q, 1); return; } const t0 = G.t; while (!(cl = shopClerk()) && G.t - t0 < 16) { if (chance(.02)) { bubble(q, '🛎️'); snd('bell', q); } yield* wait(q, .6, { pose: 'idle' }); } if (!cl) { bubble(q, '😤'); if (chance(.5)) shopSay(q, 'shop wait', { q: q.first }); c.st = 'out'; shopLeave(q, 1); return; } q.face = angTo(q, cl.x, cl.z); cl.face = angTo(cl, q.x, q.z); }
  if (cl && chance(.16 + q.pers.playful * .015 + (B.price > 0 ? .15 : 0))) { yield* wait(q, 7, { pose: 'argue', tick: dt => { if (chance(dt * .4)) bubble(chance(.5) ? q : cl, pick(['💰', '🙃', '✋', '🤏'])); } }); const win = chance(.3 + cl.skills.charisma * .06); if (win) { learn(cl, 'charisma', 12); bubble(q, '🙄'); } else { k *= .8; bubble(q, '😏'); } if (chance(.35)) shopSay(q, win ? 'haggle +' : 'haggle -', { q: q.first, o: item }); } else yield* wait(q, 3, { pose: cl ? 'talk' : 'idle' });
  if (shopFull(o) < 1) { c.st = 'out'; shopLeave(q, 1); return; } const w = shopGive(o, what), n = S.own ? 1 : Math.min(1 + shopFull(o), S.fade && chance(.45) ? 2 : 1); if (n > 1) shopGive(o); c.paid = 1; shopTake(q, (w ? w[1] : S.val * (.7 + good * .085)) * n * k * (cl ? 1 : .85), item, cl);
  bubble(q, good > 6 ? '🤩' : pick(S.b)); shopStars(good > 6 ? .22 : good > 4 ? .1 : good > 2.5 ? .02 : -.12); if (w?.[0] === 'novel') wag(`${q.first} has bought a novel by ${byId(w[2])?.first || 'somebody'} and reads it while walking`); if (c.press) { shopStars(.6); note('That customer was from the paper. Tomorrow the whole village reads about the shop', '🗞️', q); news(`${B.n}: worth a detour`, '🏪'); } else if (chance(.3)) shopSay(q, 'shop ' + (good > 4.5 ? '+' : '-') + ' ' + o.type, { q: q.first }); if (chance(.12) && G.t < q.visit) yield* shopChat(q, cl); c.st = 'out'; shopLeave(q);
}
function* shopChat(q, cl) { if (!cl || !cl.hh) return; yield* wait(q, 8, { pose: 'talk', r: { social: 1 }, tick: dt => { if (chance(dt * .3)) { bubble(q, TOPICS[pick(q.int)][1]); babble(q, ''); } } }); shift(cl, q, [5, 2], [5, 2]); }
const shopGive = (o, w) => { if (SHOP[o.type].own) { const i = Math.max(0, o.goods.indexOf(w)); w = o.goods.splice(i, 1)[0]; meshObj(o); return w; } o.st = Math.max(0, (o.st || 0) - 1); shopShow(o); return null; };
/** hair falls, and nobody knows yet how it will look */
function* shopChair(q, c, o, S, B) {
  if (!(yield* use(q, o))) { c.st = 'out'; shopLeave(q, 1); return; } o._w = q.id; const t0 = G.t; c.st = 'sit'; while (!c.done && G.t - t0 < 45 && (B.open || c.cut)) { if (!c.cut && G.t - t0 > 26) break; yield* wait(q, 1, { pose: 'sit', tick: dt => { if (!c.cut && chance(dt * .05)) bubble(q, '💇'); } }); }
  release(q); o._w = 0; if (!c.done) { bubble(q, '😤'); if (chance(.5)) shopSay(q, 'shop wait', { q: q.first }); c.st = 'out'; shopLeave(q, 1); return; }
  const g = c.done, cl = byId(c.by); c.paid = 1; shopTake(q, S.val * (.6 + g * .11) * [.82, 1, 1.32][B.price + 1], '', cl?.hh ? cl : null); yield* wait(q, 5, { pose: g > 4 ? 'cheer' : 'cry' }); bubble(q, g > 6 ? '🤩' : g > 3.5 ? '😊' : '😱'); shopStars(g > 6 ? .26 : g > 3.5 ? .08 : -.35); if (chance(.4) || g < 3) shopSay(q, 'shop ' + (g > 3.5 ? '+' : '-') + ' barberchair', { q: q.first }); c.st = 'out'; shopLeave(q);
}
function hairCut(q, g) {
  const l = q.look, long = ['long', 'bob', 'waves', 'braids', 'bun', 'ponytail', 'fringe', 'pixie', 'pigtails'], short = ['short', 'crop', 'side part', 'quiff', 'curly', 'spiky', 'buzz']; if (g <= 3.5 && !q.hairWas) q.hairWas = [l.hair, l.hairc, day() + 2]; // it grows out
  l.hair = g > 3.5 ? pick((q.g === 'f' ? long : short).filter(h => h !== l.hair)) : pick(['bald', 'spiky', 'pigtails', 'buzz']); if (g <= 3.5 && chance(.6)) l.hairc = pick([8, 9]); else if (q.g === 'f' && chance(.25)) l.hairc = irnd(0, 6); if (q._r) { const o = q._r; freshRig(q); for (const k of ['cur', 'y', 'lay', 'tt', 'fNow', 'phase']) if (o[k] !== undefined) q._r[k] = o[k]; } burst(q.x, 1.5, q.z, 14, g > 3.5 ? ['#ffe9a8', '#ffffff'] : ['#d2578f', '#3c6fb0'], { v: .7, up: 1, size: .09 });
}
/* what the family can do in the shop */
Object.assign(ACTS, {
  shopflip: { n: 'Open the shop', nm: () => G.biz?.open ? 'Close the shop' : 'Open the shop', ic: '🪧', ok: p => shopHand(p) && !G.out, gen: function* (p, o) { if (!(yield* goto(p, cellsAround(o), 0, 1))) return; const B = shopOf(p), on = !B.open; if (on && !shopThings().length) { note('A sign alone sells nothing. Under Buy, Own shop, there are counters and tables', '🪧', p); return; } if (on && (hour() < 7 || hour() >= 19)) { note('Customers come between seven and seven', '🪧', p); return; } yield* wait(p, 2, { pose: 'wave' }); if (!B.staff.includes(p.id) && !B.staff.length) B.staff.push(p.id); if (!on) B.shut = day(); shopOpen(on, p); if (on && !shopThings().some(o => shopFull(o) || SHOP[o.type].chair || SHOP[o.type].brings)) note('The shop is open, but the shelves are empty. Click a counter to fill it', '🏪', p); } },
  shopbook: { n: 'Shop book', ic: '📒', ok: p => p.hh && !!G.biz, gen: function* (p, o) { if (!(yield* goto(p, cellsAround(o), 0, 1))) return; openTill(); } },
  tend: { n: 'Serve customers', ic: '🏪', ad: { fun: 1 }, ok: p => shopHand(p) && !!G.biz?.open && !present().some(q => q !== p && q._cur?.a.key === 'tend'), auto: p => G.biz?.open ? (G.biz.staff.includes(p.id) ? 34 : 0) + (present().some(q => q._cust) ? 8 : 0) : 0,
    gen: function* (p, o) { if (!(yield* use(p, o, 0))) return; const t0 = G.t; yield* wait(p, 240, { pose: 'idle', skill: 'charisma', rate: .25, tick: dt => { const q = present().find(q => q._cust && dist(q, p) < 3.4); pose(p, q ? 'talk' : 'idle'); if (q) p.face = angTo(p, q.x, q.z); else if (chance(dt * .02)) bubble(p, pick(['🧮', '🫖', '🪰'])); }, until: () => !G.biz?.open || !shopHand(p) || p.needs.bladder < -45 || p.needs.hunger < -45 || p.needs.energy < -45 || G.t - t0 > 60 && p.needs.fun < -60 || shopThings().some(x => SHOP[x.type].chair && byId(x._w)?._on && !present().some(q => q._cur?.a.key === 'shopcut')) }); } },
  shopfill: { n: 'Fill the counter', nm: (p, o) => SHOP[o.type].do, icf: o => SHOP[o.type].ic, ad: { fun: 1 }, ok: (p, o) => { const S = SHOP[o.type]; return shopHand(p) && !S.chair && (S.brings ? o.st > 0 : shopFull(o) + S.per <= shopCap(o) && G.money >= S.cost * S.per); }, auto: (p, o) => G.biz?.staff.includes(p.id) && hour() > 6 && hour() < 20 ? SHOP[o.type].brings ? 24 : shopFull(o) < shopCap(o) * .45 ? 26 : 0 : 0,
    gen: function* (p, o) {
      const S = SHOP[o.type], own = S.at && L.objs.find(x => isA(x, S.at) && !x.broken && !x.fire && freeSlot(p, x) >= 0); shopOf(p); if (own) { if (!(yield* use(p, own))) return; } else if (!(yield* goto(p, cellsAround(o), 0, 1))) return; if (!own) { const [x, z] = center(o); p.face = angTo(p, x, z); }
      yield* wait(p, S.mins - p.skills[S.sk] * 1.5, { pose: S.pose, prop: S.prop, skill: S.sk, r: { fun: S.own ? .1 : -.02 }, tick: dt => { if (chance(dt * .08)) bubble(p, pick(S.b)); if (S.brings && chance(dt * .4)) snd('ratch', p); } }); if (!L.objs.includes(o)) return; const g = clamp(p.skills[S.sk] * .85 + p._mood * .015 + rnd(.4, 1.8), .5, 10); if (own) { p._rush = 0; if (!(yield* goto(p, cellsAround(o), 0, 1))) return; }
      if (S.brings) { if (!(o.st > 0)) return; o.st--; const id = (o.own || []).shift(), q = id && byId(id); shopShow(o); const v = Math.round(S.val * (.6 + g * .1) * [.82, 1, 1.32][shopOf(p).price + 1]); if (g < 2.2) { shopStars(-.3); note(`${p.first} has repaired it. It now does something else`, '🔧', p, 1); } else shopStars(g > 6 ? .24 : .1); const B = G.biz, N = shopNow(B); pay(v - S.cost); N[1] += v; N[2]++; B.tot++; p.own = (p.own || 0) + v; float(p, `+${money(v)}`, '#2f8f83'); snd('fixed', p); if (q && g >= 2.2) { shift(p, q, [5, 2], [5, 2]); B.regs[q.id] = (B.regs[q.id] || 0) + 1; } if (chance(.2) && g >= 2.2) shopSay(p, 'shop + mendbench', { q: q?.first || p.first }); return; }
      const n = Math.min(S.per, shopCap(o) - shopFull(o)); pay(-S.cost * n); if (S.own) { for (let i = 0; i < n; i++) (o.goods = o.goods || []).push([pick(p.skills.cooking > p.skills.creativity ? ['jam', 'sock', 'jam'] : p.skills.mechanical > p.skills.creativity ? ['toy', 'toy', 'pot'] : ['pot', 'sock', 'toy']), Math.round(S.val * (.7 + g * .09)), p.id]); meshObj(o); } else { o.q = ((o.q || 0) * (o.st || 0) + g * n) / ((o.st || 0) + n); o.st = (o.st || 0) + n; shopShow(o); } bubble(p, S.ic); snd('place', p); ev(p, 'do:shopfill');
    } },
  shopcut: { n: 'Cut hair', ic: '✂️', ad: { fun: 1 }, ok: (p, o) => shopHand(p) && !!o._w && !!byId(o._w)?._on, auto: p => G.biz?.staff.includes(p.id) ? 60 : 4, gen: function* (p, o) {
    const q = byId(o._w), c = q?._cust; if (!c || c.cut) return; c.cut = p.id; try { if (!(yield* goto(p, cellsAround(o), 1, 1)) || !q._on) return; p.face = angTo(p, q.x, q.z); const S = SHOP.barberchair; yield* wait(p, S.mins - p.skills.creativity, { pose: 'snip', prop: 'scissors', skill: 'creativity', rate: 1.1, r: { fun: .1 }, tick: dt => { if (chance(dt * .9)) snd('ratch', p); if (chance(dt * .5)) burst(q.x, 1.15, q.z, 2, [HAIRC[q.look.hairc] || '#7d4a26'], { v: .3, up: .1, size: .06 }); } }); if (q._cust !== c || !q._on) return; const g = clamp(p.skills.creativity * .75 + p.skills.charisma * .1 + p._mood * .015 + rnd(.3, 3), .3, 10); hairCut(q, g); c.by = p.id; c.done = g; learn(p, 'charisma', 5); ev(p, 'do:shopcut'); } finally { if (!c.done) c.cut = 0; }
  } },
});

/** the rewards of the new careers do something for others too, once a day */
const WORKFUN = {
  pigeons: p => { const l = towns().filter(q => p.rel[q.id]?.met && p.rel[q.id].d > 0), q = l.length && pick(l); if (!q) return; shift(p, q, [5, 3], [6, 4]); note(`A pigeon has come back with greetings from ${q.first}, and with a crumb`, '🕊️', p); },
  broadcast: p => { for (const q of towns().filter(q => big(q)).sort(() => Math.random() - .5).slice(0, 4)) if (p.rel[q.id]?.met) shift(p, q, [2, 1], [5, 1]); if (chance(.4)) wag(`${p.first} was on the wireless and greeted the bin men by name`); bubble(p, '📻'); },
  beehive: p => { if (chance(.14)) { p.needs.comfort = clamp(p.needs.comfort - 30); bubble(p, '🐝'); note(`${p.first} has been stung, by a bee with a point to make`, '🐝', p); return; } G.stock = Math.min(foodCap(), G.stock + 1); if (!workSell('honey', 28, p)) { pay(28); note(`${p.first} has filled a jar with honey and sold it for ${money(28)}`, '🍯', p); } },
  caseboard: p => { const l = G.people.filter(q => q !== p && !q.svc && q.int && p.rel[q.id]?.met && q.int.some(k => !(p.rel[q.id].k || '').includes(k))), q = l.length && pick(l); if (!q) return; const R = rel(p, q), k = q.int.find(k => !(R.k || '').includes(k)); R.k = ((R.k || '') + ' ' + k).trim(); note(`All strings lead to ${q.first}: it was about ${TOPICS[k][0].toLowerCase()} all along`, '🧵', p); },
  tightrope: p => { for (const q of present()) if (q !== p && !asleep(q) && dist(q, p) < 6 && big(q)) { bubble(q, '👏'); q.needs.fun = clamp(q.needs.fun + 12); } if (chance(.2 - p.skills.body * .02)) { p.needs.comfort = clamp(p.needs.comfort - 18); note(`${p.first} has fallen off the rope, with style`, '🎪', p); } },
  trainset: p => { for (const q of present()) if (q !== p && !asleep(q) && dist(q, p) < 5) { q.needs.fun = clamp(q.needs.fun + 14); bubble(q, '🚂'); if (q.age === 'child' && q.hh) shift(q, p, [4, 2], [3, 2]); } },
};
{ const f = ACTS.train.gen; ACTS.train.gen = function* (p, o, x, A) { const t0 = G.t; yield* f(p, o, x, A); if (p.hh && WORKFUN[o.type] && G.t - t0 > 12 && o.fun !== day() && L.objs.includes(o)) { o.fun = day(); WORKFUN[o.type](p, o); } }; }

/* ---------- money over a long life ----------
   G.bank { save, loan, inst: per day, ins: insured, n: shares, rent: per bill, sold: what the landlord paid } */
const bankOf = () => G.bank || (G.bank = { save: 0, loan: 0, inst: 0, ins: 0, n: 0, rent: 0, sold: 0 }), sharePrice = () => G.work.sh || (G.work.sh = 100), INSURE = 14;
const loanMax = () => Math.round(clamp(500 + fam().filter(p => p.job && !p.job.pt).reduce((s, p) => s + jobPay(p) * 9, 0) + (bankOf().sold ? 0 : lotWorth(homeLot()) * .15), 500, 20000) / 500) * 500;
function bankDay() {
  const B = G.bank, W = G.work, was = sharePrice(); W.sh = Math.round(clamp(was * (chance(.035) ? rnd(.6, .8) : chance(.04) ? rnd(1.12, 1.3) : rnd(.955, 1.05)), 20, 900) * 10) / 10; if (!B) return;
  if (B.save) { const v = Math.min(45, Math.round(B.save * .004)); B.save += v; } if (B.ins) { if (G.money < INSURE) { B.ins = 0; note('No money for the insurance any more. It said goodbye politely', '☂️', null, 1); } else pay(-INSURE); }
  if (B.loan) { const v = Math.min(B.loan, B.inst); if (G.money >= v || B.save >= v) { if (G.money >= v) pay(-v); else B.save -= v; B.loan -= v; if (!B.loan) { note('The loan is paid off. The bank sent a pencil', '🏦'); B.inst = 0; for (const p of fam()) if (grown(p)) p.aspS = clamp(p.aspS + 10); } } else { B.loan = Math.round(B.loan * 1.03 + 5); note('The instalment could not be paid. The bank has written it down, with interest', '🏦', null, 1); } }
  if (B.n && Math.abs(W.sh / was - 1) > .15) note(W.sh > was ? `Toothpick shares have jumped to ${money(W.sh)}` : `Toothpick shares have fallen to ${money(W.sh)}`, '📈', null, W.sh < was); if (B.rent && day() % 3 === 0) { G.bill = (G.bill || 0) + B.rent; G.billDay = G.billDay ?? day(); }
}
/** the insurance pays for what burns or is carried away */
function insured(o, why) { const B = G.bank, v = B?.ins ? Math.round(OBJ[o.type].p * .8) : 0; if (v < 20) return; pay(v); note(`The insurance pays ${money(v)} for the ${thing(o.type)}, after eleven questions`, '☂️'); }
{ const f = SVC.burglar.done; SVC.burglar.done = c => { f(c); if (G.bank?.ins && c.d.loot?.length && !c.d.got) { const v = Math.round(c.d.loot.reduce((s, o) => s + OBJ[o.type].p, 0) * .4); pay(v); note(`The policy doubles that: ${money(v)} more`, '☂️'); } }; }
carHook('burnt', (g, o, p) => { const had = L.objs.includes(o); g(o, p); if (had && !L.objs.includes(o)) insured(o); });
PHONE.bank = { n: 'Bank and insurance', ic: '🏦', ok: p => grown(p), f: () => openBank() };
PHONE.oddjob = { n: 'Ask for odd jobs today', ic: '🧺', ok: p => big(p) && p.age !== 'child' && p.age !== 'elder' && !G.out && p.oddD !== day() && hour() > 6 && hour() < 16 && !(p.job && workday(p)) && !(isPupil(p) && isSchoolDay() && hour() < 15), f: p => { p.oddD = day(); const u = G.t + 240; enqueue(p, workLeave('odd', u, 'Do odd jobs', '🧺')); } };
function oddJobOut(p) { const v = Math.round(irnd(9, 15) * 5 + p.skills.body * 4), n = p.needs; n.energy = clamp(n.energy - 28); n.hygiene = clamp(n.hygiene - 25); n.hunger = clamp(n.hunger - 25); n.fun = clamp(n.fun - 10); pay(v); bump(p, 'earned', v); p.own = (p.own || 0) + v; note(`${workLine('odd')} ${p.first} brings home ${money(v)}`, '🧺', p); }
/** a pot of soup from somebody who has noticed that the light is off */
function poorHelp() { if (G.money > 60 || G.out || G.help > day() - 6 || fam().some(p => p.job && !p.job.pt) || (G.bank?.save || 0) > 100) return; const p = fam().find(grown), q = p && friendsOf(p).filter(q => !q.hh && grown(q) && atHome(q)).sort((a, b) => p.rel[b.id].d - p.rel[a.id].d)[0]; G.help = day(); if (!p) return; if (q) { pay(120); G.stock = Math.min(foodCap(), G.stock + 6); note(`${q.first} left soup and an envelope with ${money(120)} at the door, and ran away`, '🥣', p); remember(p, '🥣', `${q.first} helped when the money was gone`, 1); shift(p, q, [8, 6], [2, 2]); } else note('The money is gone. The telephone knows ways out: odd jobs, the bank, a job', '💸', p, 1); }

/* ---------- the clock ---------- */
carHook('hourly', (g, H) => {
  g(H); const W = G.work; for (const k in W.glut) W.glut[k] = Math.max(0, W.glut[k] - .055); if (H === 9 || H === 15) workSeek(); if (H === 8) schoolWhim(); if (H === 10) { bankDay(); poorHelp(); } workFar();
  if (H === 5) { for (const o of L.objs) { const S = SHOP[o.type]; if (S?.fade && o.st) { const n = Math.floor(o.st * S.fade); if (n) { o.st -= n; shopShow(o); } } } for (const q of G.people) if (q.hairWas && day() >= q.hairWas[2]) { [q.look.hair, q.look.hairc] = q.hairWas; q.hairWas = null; if (q._r) freshRig(q); q._pic = null; } }
});
listen('everyMinute', () => { bossRules(); shopRules(); });
carHook('switchHome', (g, id) => { if (G.biz?.open) { G.biz.open = 0; } for (const q of G.people) q._cust = null; g(id); });
