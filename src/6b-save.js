/* ============================================================
   Saving and loading

   localStorage keys, all prefixed "littlelives.":
     slot1-3  the family:  LL2|time|tab|checksum|json   (older saves are plain json)
     bak1-3   the good save before that one
     meta1-3  what the title screen shows about the slot
     open1-3  the tab that is playing the slot right now
     past1-3  the slot as an older version of the game left it, kept once before the upgrade; the first thing to go when room is short
     prefs, seen
   Anything that starts with "_" is runtime only and never stored. What people
   are doing are running generators: they are written down by name and target
   in "run", and started again from there.
   ============================================================ */
const SAVE_V = 4, TAB = Math.random().toString(36).slice(2, 8), SLOTS = [1, 2, 3];
let slot = 1;
/** at: last time everything was safely stored · ok: did the last try work · stamp: the save in the slot that this tab knows about
    stopped: another tab took over · tell: a failure still has to be explained · place: slot chosen for a new family */
const SV = { at: 0, last: 0, due: 0, ok: true, why: '', stamp: null, json: '', stopped: 0, tell: 0, place: 0, text: '' };
const store = {
  why: '', m: {}, // m stands in when the browser refuses to store anything
  get(k) { try { return localStorage.getItem('littlelives.' + k) ?? this.m[k] ?? null; } catch (e) { return this.m[k] ?? null; } },
  set(k, v) { try { localStorage.setItem('littlelives.' + k, v); delete this.m[k]; this.why = ''; return true; } catch (e) { this.why = /quota/i.test(e.name + e.message) || e.code === 22 ? 'full' : 'blocked'; if (this.why === 'blocked') this.m[k] = v; return false; } },
  del(k) { try { localStorage.removeItem('littlelives.' + k); } catch (e) { } delete this.m[k]; },
  /** set, and if there is no room the things named in go make some, one after the other. If even that does not help they all stay */
  push(k, v, go) { let ok = this.set(k, v); const was = []; for (const g of go) { if (ok || this.why !== 'full') break; const o = this.get(g); if (o == null) continue; this.del(g); was.push([g, o]); ok = this.set(k, v); } if (!ok && was.length) { const w = this.why; for (const [g, o] of was) this.set(g, o); this.why = w; } return ok; },
};

/* ---------- the format ---------- */
function checksum(s) { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); }
const pack = (json, at) => ['LL2', at, TAB, checksum(json), json].join('|');
const header = raw => { const m = /^LL2\|(\d+)\|(\w+)\|(\w+)\|/.exec(raw || ''); return m && { at: +m[1], tab: m[2], sum: m[3], json: raw.slice(m[0].length) }; };
/** tells two versions of a slot apart without reading them */
const stampOf = raw => { if (!raw) return null; const h = header(raw); return h ? h.at + h.tab : 'v1:' + raw.length; };
const toCode = json => btoa(unescape(encodeURIComponent(json)));
/** a stored save, a file or a save code: gives back its data or throws */
function unpack(raw) {
  raw = String(raw || '').trim(); const h = header(raw); if (h) { if (checksum(h.json) !== h.sum) throw new Error('This save is damaged'); return JSON.parse(h.json); }
  if (raw[0] === '{') return JSON.parse(raw);
  let t; try { t = decodeURIComponent(escape(atob(raw.replace(/\s+/g, '')))); } catch (e) { throw new Error('That code is not complete'); } if (t[0] !== '{') throw new Error('That is not a Little Lives save'); return JSON.parse(t);
}
/** a save may come from somebody else: no text in it can turn into a part of the page, and a picture is a picture */
function harmless(v, k) { if (typeof v === 'string') return k === 'u' && !/^data:image\/\w+;base64,[\w+\/=]*$/.test(v) ? '' : v.replace(/<(?=[a-z\/!?])/gi, '‹'); if (v && typeof v === 'object') for (const i in v) v[i] = harmless(v[i], i); return v; }
const intact = raw => { try { return !!unpack(raw).people; } catch (e) { return false; } };

/* ---------- checking and upgrading ---------- */
const MIGRATE = { // from version n to n + 1. 3 has storeys, cars and illness, 4 all the things, places and animals after that: the game before would throw them away, so it has to refuse
  1: d => { d.opts = d.opts || {}; d.bill = d.bill || 0; },
};
const SAVE_OPTS = { aging: true, will: true, music: .5, sound: .7, season: 'auto', gfx: 'auto', walls: 'cut' };
/** what is called something else today, wherever an old save has written it down: memories, news, the ghosts’ stories */
const RENAMED = [[/\bPenny Market/g, 'Halfpenny Market'], [/^Lifetime want: /, 'Life wish: '], [/: Law & Order$/, ': Policing'], [/, (\w+) first and last\. /, (m, k) => ASPS[k] ? `, ${ASPS[k].n.toLowerCase()} first and last. ` : m]];
/** throws if d cannot be played; otherwise upgrades it and mends small gaps */
function checkSave(d) {
  const ok = v => typeof v === 'number' && isFinite(v), no = t => { throw new Error(t); }, list = v => Array.isArray(v) ? v : [];
  if (!d || !Array.isArray(d.people) || !d.lot || !Array.isArray(d.lot.objs) || !d.lot.walls) no('That is not a Little Lives save');
  d.v = d._was = d.v || 1; if (d.v > SAVE_V) { const e = new Error('This family was saved by a newer version of the game'); e.newer = 1; throw e; } while (d.v < SAVE_V) { MIGRATE[d.v]?.(d); d.v++; }
  if (!ok(d.t) || !Array.isArray(d.lot.floor) || d.lot.floor.length < LW * LD || d.lot.floor.length > LW * ROWS) no('This save is damaged');
  const seen = new Set(); d.people = d.people.filter(p => p && ok(p.id) && !seen.has(p.id) && seen.add(p.id) && STAGES.includes(p.age) && p.look && p.needs); if (!d.people.some(p => p.hh)) no('Nobody lives in this save any more');
  d.lot.objs = d.lot.objs.filter(o => o && OBJ[o.type] && ok(o.id) && ok(o.x) && ok(o.z)); d.lot.nid = Math.max(d.lot.nid || 1, ...d.lot.objs.map(o => o.id + 1)); d.nid = Math.max(d.nid || 1, ...d.people.map(p => p.id + 1));
  for (const p of d.people) {
    for (const n in NEEDS) if (!ok(p.needs[n])) p.needs[n] = 40; p.skills = p.skills || {}; for (const s in SKILLS) if (!ok(p.skills[s])) p.skills[s] = 0; p.pers = p.pers || {}; for (const t in TRAITS) if (!ok(p.pers[t])) p.pers[t] = 5;
    for (const k of ['wants', 'fears', 'mem', 'kissed', 'parents', 'likes']) p[k] = list(p[k]); p.rel = p.rel || {}; for (const k of ['x', 'z', 'face', 'days', 'aspS', 'aspPts', 'wantsDone', 'life']) if (!ok(p[k])) p[k] = { x: 13.5, z: LD + 1.5 }[k] || 0;
    if (!ASPS[p.asp]) p.asp = grown(p) || p.age === 'teen' ? 'family' : 'growup'; if (p.job && !JOBS[p.job.t]) p.job = null; if (p.job) p.job.level = clamp(p.job.level | 0, 0, JOBS[p.job.t].t.length - 1); p.first = p.first || '?'; p.last = p.last || d.fam || ''; if (p.grade != null && !ok(p.grade)) p.grade = 70;
  }
  const shave = v => { if (v && typeof v === 'object') { if (typeof v.beard === 'number') v.beard = beardFix(v.beard); for (const k in v) if (typeof v[k] === 'string') { if (v[k].length < 4000) for (const [a, b] of RENAMED) v[k] = v[k].replace(a, b); } else shave(v[k]); } }; shave(d); // family, neighbours, the dead and whatever else remembers a face
  if (!ok(d.money)) d.money = 0; d.fam = String(d.fam || d.people.find(p => p.hh).last); d.opts = { ...SAVE_OPTS, ...d.opts }; for (const k in SAVE_OPTS) if (d.opts[k] == null || (k === 'music' || k === 'sound') && !ok(d.opts[k])) d.opts[k] = SAVE_OPTS[k]; if (d.opts.gfx !== 'auto' && !QUALITY[d.opts.gfx]) d.opts.gfx = 'auto'; if (!d.people.some(p => p.id === d.sel && p.hh)) d.sel = d.people.find(p => p.hh).id; return d;
}

/* ---------- writing it down ---------- */
/** one entry of somebody's to-do list. An activity may carry save: [name, ...plain values] to be rebuilt by RESUME[name] */
function noteAct(p, a, now) {
  const c = { n: a.n, ic: a.ic }, w = a.who && (byId(a.to) || G.people.find(q => q !== p && q.first === a.who && q._hold === p) || G.people.find(q => q !== p && q.first === a.who && !q.away)); if (a.key) c.k = a.key; if (a.o?.id) c.o = a.o.id; if (w) c.w = w.id; if (a.auto) c.au = 1; if (a.save) c.x = a.save; if (a.paid) c.pd = 1; // money or food is gone already: not a second time
  if (now) { c.now = 1; c.p = p._pose; if (p._carry) c.f = p._carry; if (p._on?.o.type) { c.s = p._on.si[0]; if (!c.k && c.p === 'sleep' && isA(p._on.o, 'crib')) { c.k = 'cribsleep'; c.o = p._on.o.id; } } } return c;
}
/** questions that are still open on the screen and must be asked again */
const openQuestions = () => [...document.querySelectorAll('.dlg[data-ask]')].map(e => JSON.parse(e.dataset.ask));
/** a copy without the runtime parts. JSON.stringify with a filter would first turn every 3D model into JSON, which takes 70 ms */
const plain = v => Array.isArray(v) ? v.map(plain) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(e => e[0][0] !== '_').map(e => [e[0], plain(e[1])])) : v;
/** the whole game as plain data */
function snapshot() {
  G.people.forEach(p => { p.crib = p.age === 'baby' && p._on?.o.id || null; }); const d = plain(G), r2 = v => Math.round(v * 100) / 100; d.v = SAVE_V; d.lot = trimLot(d.lot);
  for (const q of d.people) { const p = byId(q.id); if (p._mine) q.look = plain(p._mine); /* not paid for yet */ if (p._on?.exit) { q.x = p._on.exit[0] + .5; q.z = p._on.exit[1] + .5; } else if (p._carried && p.age !== 'baby') { q.x = p._carried.x; q.z = p._carried.z; } const st = p._st ? p : p._carried?._st && p._carried; if (st) { const c = footing(st); q.x = c[0] + .5; q.z = c[1] + .5; } }
  if (tool?.moving) d.lot.objs.push(plain(tool.moving)); // furniture in the hand goes back to where it stood
  const run = d.run = { ui: { cam: [cam.tx, cam.tz, cam.tyaw, cam.tpitch, cam.tdist].map(r2), speed: speed || lastSpeed || 1, mode: mode === 'buy' || mode === 'build' ? mode : 'live', tab, cat: buyCat, follow: follow?.id, lvl: seen }, here: [], nap: [], acts: {}, ask: openQuestions() };
  for (const p of G.people) { if (p.away) continue; if (!p.hh) run.here.push(p.id); if (p._bs) run.nap.push(p.id); const l = [...(p._cur ? [noteAct(p, p._cur.a, 1)] : []), ...(p._q || []).map(a => noteAct(p, a))]; if (l.length) run.acts[p.id] = l; }
  return d;
}

/* ---------- starting again ---------- */
/** the first payment of an activity that was paid for before saving is given back */
function* paidAlready(it) { try { let r = it.next(), back = 1; while (!r.done) { const dt = yield, m = G.money; r = it.next(dt); if (back && G.money < m) { G.money = m; back = 0; } } } finally { it.return(); } }
const RESUME = {}; // name: (person, ...values) => activity
function redoAct(p, c) {
  const k = c.k || '', o = c.o && objById(c.o), q = c.w && byId(c.w), au = !!c.au, act = (gen, x) => ({ n: c.n, ic: c.ic, key: c.k, auto: au, gen, ...x }), eating = c.now && (c.p === 'siteat' || c.p === 'eat');
  if (c.x) { const a = RESUME[c.x[0]]?.(p, ...c.x.slice(1)); if (a && c.pd) a.paid = 1; return a; }
  if (k === 'commute') { const w = /school/i.test(c.n) ? 'school' : 'work', end = w === 'school' ? 14.5 : p.job && jobH(p)[1], until = day() * 1440 + end * 60; return end && act(a => leaveFor(a, w, until, c.n)); }
  if (c.now && G.food && ['dinner', 'grill', 'eatserved'].includes(k) && (eating || k === 'eatserved' || c.f !== 'plate')) { if (eating || c.f === 'plate') G.food.n++; return act(grabFood); }
  if (eating) return act(a => eat(a, 40, 2)); if (k === 'eatserved') return G.food && act(grabFood);
  if (o && ACTS[k]) { if (!c.pd && !ACTS[k].ok(p, o)) return null; const a = objAct(k, o, au); if (c.pd) a.paid = 1; return c.now && c.f === 'plate' && ['meal', 'dinner'].includes(k) ? { ...a, gen: z => paidAlready(a.gen(z)) } : a; }
  if (k.startsWith('soc:')) return q && !q.away && SOCIAL[k.slice(4)] && socialAct(k.slice(4), q, au); if (k.startsWith('care:')) return q && !q.away && CARE[k.slice(5)] && careAct(k.slice(5), q, au);
  if (k === 'phone') { const t = nearest(p, 'phone'), h = Object.keys(PHONE).find(h => PHONE[h].n.replace(/ \(.*/, '') === c.n), v = G.people.find(q => q.away?.k === 'off' && 'Invite ' + q.first === c.n); return t && (h ? PHONE[h].ok(p) && phoneAct(h, t) : v && inviteAct(v, t)); }
  if (k === 'cat') return G.pets[0] && petAct('stroke', G.pets[0], au);
  if (k === 'faint') return act(function* (a) { const x = a.x, z = a.z; lieAt(a, x, z, .02, a.face); pose(a, 'sleep'); a._on = { o: {}, si: [], exit: [Math.floor(x), Math.floor(z)] }; yield* wait(a, 200, { r: { energy: .3 }, until: () => a.needs.energy > -40 }); });
  if (/^Put out/.test(c.n)) { const f = L.objs.find(o => o.fire); return f && act(a => extinguish(a, f)); }
  if (!p.hh) { const far = Math.sin(p.face) < 0 ? -12 : LW + 12; if (c.n === 'Go home') return act(function* (a) { yield* goto(a, [[far, LD + 1], [far, LD]]); a.away = { k: 'off' }; }); if (p.visit) return act(function* (a) { yield* goto(a, [doorCell().inn]); }); return act(function* (a) { yield* goto(a, [[far, LD + 1]]); a.away = { k: 'off' }; }); }
  return null;
}
/** put everybody back to what they were doing; runs right after startWorld */
function wakeUp(run) {
  lastMin = Math.floor(G.t); lastHour = Math.floor(G.t / 60); // this hour has already happened: no second birthday, no second bill
  for (const id of run.here || []) { const p = byId(id); if (p && !p.hh) { p.away = null; if (!p._r) freshRig(p); } } for (const p of G.people) if (p.age === 'baby' && p._r) pose(p, 'baby'); for (const id of run.nap || []) { const p = byId(id); if (p) { p._bs = 1; pose(p, 'sleep'); } }
  for (const p of present()) { if (p.age !== 'baby' && !walkable(Math.floor(p.x), Math.floor(p.z)) && inLot(Math.floor(p.x), Math.floor(p.z))) { const c = findNearCell(p); p.x = c[0] + .5; p.z = c[1] + .5; } } for (const p of G.people) p._mood = mood(p);
  tickCats(0);
  const now = []; for (const id in run.acts || {}) { const p = byId(+id); if (!p || p.away || p.age === 'baby') continue; for (const c of run.acts[id]) { let a = null; try { a = redoAct(p, c); } catch (e) { console.warn('could not resume ' + c.n, e); } if (!a) continue; if (c.now) now.push([c.s || 0, p, a]); else p._q.push(a); } }
  now.sort((a, b) => a[0] - b[0]); for (const [, p, a] of now) { if (p._cur || p._hold) { p._q.unshift(a); continue; } p._cur = { a, it: a.gen(p) }; advance(p, 0); }
  for (const o of L.objs) if (o.fire && !present().some(p => [p._cur?.a, ...p._q].some(a => a && /^Put out/.test(a.n)))) { const p = present().filter(q => q.hh && grown(q) && !asleep(q))[0]; if (p) { stopAll(p); enqueue(p, { n: 'Put out the fire', ic: '🧯', auto: false, gen: q => extinguish(q, o) }); } }
  if (G.party && G.party.end - G.t > 280) { const n = present().filter(q => q.visit).length, h = byId(G.party.host); if (h) G.people.filter(q => !q.hh && q.away?.k === 'off' && q.age !== 'child' && !little(q)).sort((a, b) => (h.rel[b.id]?.d || 0) - (h.rel[a.id]?.d || 0)).slice(0, Math.max(0, 5 - n)).forEach(q => invite(q, 'came to the party')); }
}
/** opens a save: text in any of the formats, or its data. Leaves G._run for restoreView */
function loadGame(x) { const d = harmless(checkSave(typeof x === 'string' ? unpack(x) : x)), run = d.run || {}; delete d.run; clearWorld(); G = d; L = G.lot; if (typeof fillDefaults === 'function') fillDefaults(G); startWorld(false); wakeUp(run); G._run = run; }
/** before an old save is written anew: a copy of its text. Without room for it the family is opened all the same */
function keepPast(s, raw) { if (store.get('past' + s) === raw) return; store.del('past' + s); if (!store.set('past' + s, raw)) store.del('past' + s); }
/** the copy from before the update, or null if there is none or the slot is still the same */
const pastOf = s => { const raw = store.get('past' + s); return raw && raw !== store.get('slot' + s) && intact(raw) ? raw : null; };
/** puts it back into its slot. What was there is only given up once the copy is safely in place */
function backToPast(s) { const raw = pastOf(s); if (!raw || !store.push('slot' + s, raw, ['bak' + s])) return false; store.del('bak' + s); store.del('meta' + s); return true; }
/** opens a slot, and the backup if the newest save is damaged */
function loadSlot(s) {
  let err = null; for (const k of ['slot', 'bak']) { const raw = store.get(k + s); if (!raw) continue; try { loadGame(raw); SV.stamp = stampOf(store.get('slot' + s)); SV.json = ''; if (k === 'bak') G._old = 1; if (G._was < SAVE_V) keepPast(s, raw); return; } catch (e) { G = null; if (e.newer) throw e; err = err || e; } } throw err || new Error('There is nothing in this slot');
}

/* ---------- saving ---------- */
const metaOf = (d, at) => ({ fam: d.fam, day: Math.floor(d.t / 1440) + 1, n: d.people.filter(p => p.hh).length, money: d.money, at, wd: (Math.floor(d.t / 1440) + 5) % 7, h: Math.floor(d.t / 60) % 24, m: Math.floor(d.t % 60 / 5) * 5 });
/** true when the family is safely stored. A game that is only half loaded, or over, is never written */
function saveGame(s = slot, quiet) {
  if (!G || !G._ready || !fam().length) return false; const cur = store.get('slot' + s), own = s === slot; if (own && cur && stampOf(cur) !== SV.stamp) { SV.last = Date.now(); if (!document.hidden) otherTab('conflict'); return false; }
  const at = Date.now(), past = [s, ...SLOTS.filter(i => i !== s)].map(i => 'past' + i); let d, json; try { d = snapshot(); json = JSON.stringify(d); checkSave(JSON.parse(json)); } catch (e) { console.error(e); return saved(false, 'error', quiet); }
  if (own && cur && SV.ok && json === SV.json) return saved(true, '', quiet);
  if (own && cur && intact(cur)) { const b = header(store.get('bak' + s)), h = header(cur); if (!b || !h || Math.abs(h.at - b.at) > 6e4) store.push('bak' + s, cur, past); }
  const raw = pack(json, at); let ok = store.push('slot' + s, raw, [...past, 'bak' + s]); const why = store.why; if (ok && store.get('slot' + s) !== raw) ok = false;
  if (ok || why === 'blocked') store.set('meta' + s, JSON.stringify(metaOf(d, at))); if (!own) { if (ok) for (const k of ['bak', 'past']) store.del(k + s); return ok; } if (ok || why === 'blocked') { SV.stamp = stampOf(store.get('slot' + s)); SV.json = json; } return saved(ok, why, quiet);
}
function saved(ok, why, quiet) { SV.last = Date.now(); SV.due = 0; SV.why = why; const was = SV.ok; SV.ok = ok; if (ok) SV.at = SV.last; else if (was && quiet) SV.tell = 1; showSaved(quiet); return ok; }
/** called every game hour and after building; at most every eight seconds unless the page is about to go */
const autosave = now => { if (!G || !G._ready || !fam().length) return; if (now !== true && Date.now() - SV.last < 8e3) { SV.due = 1; return; } saveGame(slot, 1); };
const emptySlot = s => { for (const k of ['slot', 'bak', 'meta', 'past']) store.del(k + s); };
/** what the title screen needs to know about a slot, or null if it is free */
function slotInfo(i) {
  const raw = store.get('slot' + i), bak = store.get('bak' + i); if (!raw && !bak) return null; let m = null; try { m = JSON.parse(store.get('meta' + i)); } catch (e) { } const h = header(raw); if (m?.fam && (h ? h.at === m.at : m.at == null) && intact(raw)) return { ...m, i };
  for (const r of [raw, bak]) try { const d = unpack(r); if (d.fam && d.people.some(p => p.hh)) return { ...metaOf(d, header(r)?.at), i, old: r !== raw }; } catch (e) { } return { i, fam: m?.fam || '', at: m?.at, bad: 1 };
}

/* ---------- two tabs: the one that opened the family last goes on ---------- */
const claim = s => { SV.stopped = 0; store.set('open' + s, TAB + ':' + Date.now()); }, unclaim = () => { if ((store.get('open' + slot) || '').startsWith(TAB)) store.del('open' + slot); };
addEventListener('storage', e => {
  const m = /^littlelives\.(open|slot|meta)([123])$/.exec(e.key || ''); if (!m) return; if (G) { if (m[1] === 'open' && e.newValue && +m[2] === slot && G._ready) { saveGame(slot, 1); otherTab('opened'); } } else if (mode === 'title' && !modal) drawTitle();
});

/* ---------- never leave without saving ---------- */
addEventListener('beforeunload', e => { autosave(true); if (G?._ready && !SV.ok) { e.preventDefault(); e.returnValue = ''; } }); addEventListener('pagehide', () => { autosave(true); unclaim(); }); document.addEventListener('freeze', () => autosave(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) autosave(true); });
setInterval(() => { if (G && G._ready && mode !== 'title') { const t = Date.now() - SV.last; if ((SV.due && t > 8e3) || t > 45e3) autosave(true); } showSaved.tick?.(); }, 1000);
