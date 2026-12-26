/* ============================================================
   Illness on the screen: a badge on the portrait, a line in the needs panel
   that says what helps, "Get well" and "Look after" in the menus, and
   medicine at the market. The rules are in 6h-ill.js
   ============================================================ */
const stageOf = p => { const I = p.ill, K = ILLS[I.k], u = I.pts / K.need; if (I.k === 'lungs' && (I.st ?? 100) < 70) return `strength ${Math.max(1, Math.round(I.st))} of 100`; return G.t - I.t0 < 240 ? 'just beginning' : u > .72 ? 'at its worst' : u > .35 ? 'getting better' : 'nearly over'; };
/** one sentence about what helps right now */
function adviceFor(p) {
  const I = p.ill, k = I.k; if (little(p)) return 'A small cold. Hold, feed, change, and wait until tomorrow.'; if (k === 'hic' || k === 'belly') return ILLS[k].tip; if (atRest(p) || asleep(p)) return G.t - (I.soup ?? -9999) < 300 ? 'In bed and full of soup. It cannot get any better.' : 'Bed is the right place. Soup, tea and medicine make it quicker.';
  if (I.str > 7) return k === 'lungs' ? ILLS.lungs.tip : 'Rest now, or it goes to the lungs. No work, no snow, no sport.'; if (p.away?.k === 'work' || p.away?.k === 'school') return 'Ill and out of the house. That takes three times as long.'; return ILLS[k].tip;
}
/** somebody else in the house who can do this for p */
const helperFor = (p, k) => present().filter(q => q.hh && q !== p && big(q) && !asleep(q) && !q.brk && !q._hold && NURSE[k].ok(q, p) && !(q.ill && sev(q) > .5)).sort((a, b) => rel(b, p).l - rel(a, p).l)[0];
const nurseName = (k, p, self) => self ? NURSE[k].nme?.() || NURSE[k].me : NURSE[k].nm?.() || NURSE[k].n;
/** what the selected person can do about their own illness */
function wellMenu(p) {
  const it = [], add = (n, ic, f) => it.push({ n, ic, f }), bed = sickbed(p), tub = nearest(p, 'tub'), ph = nearest(p, 'phone'), k = p.ill.k; if (little(p) || p.away) return it;
  if (bed && k !== 'hic' && !atRest(p)) add(OBJ[bed.type].cat === 'bed' ? 'Stay in bed' : 'Lie down and rest', '🛌', () => order(objAct('rest', bed)));
  for (const n of ['soup', 'tea', 'med']) { const h = n !== 'med' && helperFor(p, n); if (h) add(n === 'soup' ? `Ask ${h.first} for soup` : `Ask ${h.first} for tea`, NURSE[n].ic, () => { if (h._q.length > 7) return; enqueue(h, nurseAct(n, p)); bubble(p, NURSE[n].ic); bubble(h, '👌'); }); else if (NURSE[n].ok(p, p)) add(nurseName(n, p, 1), NURSE[n].ic, () => order(selfAct(n, p))); }
  if (k === 'hic') { const h = helperFor(p, 'boo'); if (h) add(`Get ${h.first} to say boo`, '👻', () => enqueue(h, nurseAct('boo', p))); }
  if (tub && k !== 'hic' && ACTS.bath.ok(p, tub)) add('Take a hot bath', '🛁', () => order(objAct('bath', tub)));
  const e = dueOut(p); if (e) add(e === 'school' ? 'Stay at home today' : 'Call in sick', '🤙', () => callSick(p, 1)); if (mayGo(p)) add('Go in anyway', '💪', () => goAnyway(p));
  if (ph) for (const n of ['doctor', ...(G.meds < 1 ? ['meds'] : [])]) if (PHONE[n].ok(p)) add(phoneName(n, p), PHONE[n].ic, () => order(phoneAct(n, ph))); return it;
}
/** what p can do for q */
function careMenu(p, q) { const l = Object.keys(NURSE).filter(k => NURSE[k].ok(p, q)).map(k => ({ n: nurseName(k, q), ic: NURSE[k].ic, f: () => order(nurseAct(k, q)) })), ph = nearest(p, 'phone'); if (q.hh && !little(q) && q.ill.k !== 'hic' && ph && PHONE.doctor.ok(p)) l.push({ n: phoneName('doctor', p), ic: PHONE.doctor.ic, f: () => order(phoneAct('doctor', ph)) }); return l; }
/** the group that comes first in the menu of somebody who is ill */
function illGroup(p, q) { if (!q.ill?.on || !big(p) || q.svc || q.ghost) return []; const l = q === p ? wellMenu(p) : careMenu(p, q); return l.length ? [{ n: q === p ? 'Get well' : 'Look after', ic: q === p ? '🩹' : '🩺', sub: l }] : []; }
/** runs f, which opens a menu, and puts it in front of what is in there */
function withPie(it, f) { const g = pie; pie = (a, b, t, l, back) => g(a, b, t, [...it(l), ...l], back); try { f(); } finally { pie = g; } }
{ const f = personMenu; personMenu = function (q, x, y) { const p = selP(); if (p) withPie(l => { const e = l.find(e => e.n === 'Tidy the house'); if (e && L.objs.some(o => o.type === 'bugs')) { const h = e.f; e.f = () => { h(); L.objs.filter(o => o.type === 'bugs').slice(0, 3).forEach(o => order(objAct('stomp', o))); }; } return illGroup(p, q); }, () => f(q, x, y)); }; }
/** a click on the bed is meant for whoever lies in it */
{ const f = objMenu; objMenu = function (o, x, y) { const p = selP(), q = p && G.people.find(q => q._on?.o === o && q.ill?.on && LIE[q._pose]); if (!q) return f(o, x, y); withPie(() => illGroup(p, q), () => f(o, x, y)); }; }

/* ---------- panel and portraits ---------- */
listen('drawPanel', () => {
  const p = selP(); if (tab !== 'needs' || !p?.ill?.on) return; const K = ILLS[p.ill.k], e = el('div', 'illrow' + (p.ill.k === 'lungs' ? ' bad' : ''), `<i>${K.ic}</i><div><b></b><div class="meter"><i></i></div><small></small></div>`); const l = wellMenu(p);
  if (l.length) e.append(btn('Get well', ev => { if (!wellMenu(p).length) { snd('deny'); return ui('all'); } const r = e.getBoundingClientRect(); pie(r.left + r.width / 2, Math.max(120, r.top - 160), { n: K.n, ic: K.ic }, wellMenu(p)); }, 'mini')); $('#pbody').prepend(e); illRow();
});
function illRow() { const p = selP(), e = $('#pbody .illrow'); if (!p?.ill?.on) { if (e) ui('all'); return; } if (!e) { if (tab === 'needs') ui('all'); return; } setTx(e.querySelector('b'), `${ILLS[p.ill.k].n}: ${stageOf(p)}`); setTx(e.querySelector('small'), adviceFor(p)); const m = e.querySelector('.meter i'), low = p.ill.k === 'lungs' && (p.ill.st ?? 100) < 70, v = low ? p.ill.st : 100 * (1 - Math.min(1, p.ill.pts / ILLS[p.ill.k].need)); m.style.width = Math.max(3, v) + '%'; m.style.background = low ? moodCol(p.ill.st * 2 - 100) : 'var(--teal)'; }
let illT = 0;
listen('updateUI', () => { const t = performance.now(); if (t < illT || mode === 'title' || mode === 'cas') return; illT = t + 300; document.querySelectorAll('#family .face').forEach(e => { const q = byId(+e.dataset.id), k = q?.ill?.on ? ILLS[q.ill.k].ic : ''; if ((e.dataset.ill || '') !== k) { if (k) e.dataset.ill = k; else delete e.dataset.ill; } }); if (tab === 'needs') illRow(); });

/* ---------- at the market ---------- */
{ const f = openShop; openShop = function (p) {
  const g = dialog; dialog = o => { let close; if (illOn()) { const v = 30, e = btn(`<i>💊</i><b>Medicine</b><small>${G.meds > 5 ? 'The bathroom cabinet is full' : `Two doses for the bathroom cabinet. There ${G.meds === 1 ? 'is' : 'are'} ${G.meds} at home`}</small><small class="ok">${money(v)}</small>`, () => { if (G.money < v || G.meds > 5) { snd('deny'); return; } pay(-v); G.meds += 2; close(); note('Two doses of medicine for home. The label has more words than the bottle has drops', '💊', p); ui('all'); openShop(p); }, 'card' + (G.money >= v && G.meds < 6 ? '' : ' off')); o.body.append(e); } return close = g(o); }; try { f(p); } finally { dialog = g; }
}; }
