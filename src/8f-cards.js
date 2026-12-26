/* ============================================================
   Pictures instead of words: cards for wants and fears, the jar
   that shows how life is going, bubbles with faces and things
   ============================================================ */
const thingFor = { '🍔': 'fridge', '🚽': 'toilet', '🚿': 'shower', '🛏️': 'bed1', '🎮': 'tv', '🛋️': 'sofa' };
/** the picture that goes with a want: whoever it is about, the thing it is about, or its sign */
function wishPic(w) { const q = typeof w.a === 'number' && byId(w.a), t = typeof w.a === 'string' && OBJ[w.a] && !OBJ[w.a].layer ? w.a : null; return q ? `<span class="wp who"><img src="${portrait(q)}" alt=""><i>${w.ic}</i></span>` : t ? `<span class="wp who"><img class="thing" src="${thumb(t, 0)}" alt=""><i>${w.ic}</i></span>` : `<span class="wp"><i>${w.ic}</i></span>`; }
const cardFace = (w, fear) => `${wishPic(w)}<span class="wt">${esc(w.tx)}</span><b>${fear ? '−' : ''}${w.pt.toLocaleString('en-US')}${sweetsOn(w)}</b>`, cardBack = (w, fear) => `<span class="wback"><i>${fear ? '⛈️' : '⭐'}</i><b>${fear ? '−' : '+'}${w.pt.toLocaleString('en-US')}</b>${sweetsOn(w)}</span>`;
const TOLD = ['It was about time.', 'One off the list. The list gets longer anyway.', 'Somebody is humming.', 'Told you so.', 'Worth every minute of it.', 'Do not get used to it.'], OHNO = ['Everybody saw it coming. Everybody but one.', 'That one goes into the diary, underlined.', 'It could have been worse. Not by much.', 'Breathe in. Breathe out. Blame the cat.'];
const wcards = []; let wcard = null;
/** a want or fear of p has just come true: turns the card over. Gives false when nobody would see it, and the usual message has to do */
function wantCard(p, w, good) {
  if (mode !== 'live' || film || tmap || !p.hh || speed > 2 || !speed || document.hidden || wcards.length > 1) return false; const open = tab === 'wants' && p.id === G.sel && !$('#panel').classList.contains('fold') && $('#panel').offsetHeight; if (open && !p._flip) { p._flip = { w, good, t: performance.now(), i: good ? p._at ?? 0 : 0 }; setTimeout(() => { p._flip = null; ui('wants'); }, 2600); return true; } wcards.push({ p, w, good }); return true;
}
function nextCard() {
  if (wcard || !wcards.length || film || tmap || modal || mode !== 'live') return; const { p, w, good } = wcards.shift(); if (!G.people.includes(p)) return; const e = wcard = btn(`<span class="wname" translate="no">${esc(p.first)}</span><span class="wturn"><span class="want big${good ? '' : ' fear'}">${cardFace(w, !good)}</span><span class="want big wdone${good ? '' : ' fear'}">${cardBack(w, !good)}<small>${pick(good ? TOLD : OHNO)}</small></span></span>`, () => { if (!p.away) select(p); tab = 'wants'; fold(0); ui('all'); out(); }); e.id = 'wcard'; e.setAttribute('aria-live', 'polite'); e.title = w.tx; $('#overs').after(e); const out = () => { if (!e.isConnected) return; e.classList.add('out'); setTimeout(() => { e.remove(); wcard = null; nextCard(); }, 320); }; setTimeout(() => { e.classList.add('flip'); snd('whoosh'); }, 900); setTimeout(out, good ? 3900 : 4400);
}
/** a jar of the good life. Wants fill it, fears drink from it */
const JAR = s => s >= 75 ? ['Overflowing', '#f4bd4a', '#e08a1e'] : s >= 30 ? ['Well filled', '#ef8a4c', '#cb4526'] : s >= -20 ? ['Half full', '#6cb7a5', '#1f716c'] : s >= -60 ? ['Half empty', '#8a9bb0', '#50617a'] : ['Nearly empty', '#7a6f86', '#4a4158'];
function jar(p) {
  const [n, a, b] = JAR(p.aspS), y = 88 - (p.aspS + 100) / 200 * 68, h = el('div', 'jarbox', `<svg class="jar" viewBox="0 0 64 98" role="img" aria-label="How life is going"><defs><linearGradient id="jm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><clipPath id="jc"><path d="M12 20h40c5 4 7 9 7 15v48c0 6-4 10-10 10H15C9 93 5 89 5 83V35c0-6 2-11 7-15z"/></clipPath></defs><path d="M12 20h40c5 4 7 9 7 15v48c0 6-4 10-10 10H15C9 93 5 89 5 83V35c0-6 2-11 7-15z" fill="#fff" opacity=".75"/><g clip-path="url(#jc)"><g class="jfill" style="transform:translateY(${y}px)"><path class="jwave" d="M-64 3q16-6 32 0t32 0 32 0 32 0 32 0V110H-64z" fill="url(#jm)"/></g></g><path d="M12 20h40c5 4 7 9 7 15v48c0 6-4 10-10 10H15C9 93 5 89 5 83V35c0-6 2-11 7-15z" fill="none" stroke="#20363a" stroke-opacity=".28" stroke-width="2.5"/><path d="M13 34v40" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/><rect x="9" y="6" width="46" height="13" rx="4" fill="#cb4526"/><path d="M9 12h46" stroke="#fff" stroke-opacity=".35" stroke-width="2"/></svg><div><b>${n}</b><small>${p.aspPts.toLocaleString('en-US')} pts</small></div>`); h.title = 'How life is going: wishes that come true fill the jar, worries empty it. A full jar makes everything easier'; return h;
}
/** the page with the wants of p */
function drawWants(p, b) {
  const w = el('div', 'wants'), F = p._flip, put = (q, fear, done) => { const e = fear || done ? el('div', 'want') : btn('', () => { const on = !q.lock; p.wants.forEach(z => z.lock = false); q.lock = on; ui('wants'); }, 'want'); if (fear) e.classList.add('fear'); if (q.lock) e.classList.add('lock'); if (done) { e.classList.add('turning'); e.innerHTML = `<span class="wfront">${cardFace(q, fear)}</span>${cardBack(q, fear)}`; } else e.innerHTML = cardFace(q, fear) + (q.lock ? '<em>🔒</em>' : ''); e.title = fear ? 'If this happens, the jar gets emptier' : done ? q.tx : 'Click to keep this wish for tomorrow'; if (!fear && !done) e.setAttribute('aria-pressed', !!q.lock); w.append(e); };
  let l = p.wants; if (F?.good) { l = p.wants.slice(0, 3); l.splice(Math.min(F.i, l.length), 0, null); } l.forEach(q => q ? put(q) : put(F.w, 0, 1)); if (F && !F.good) put(F.w, 1, 1); p.fears.forEach(q => put(q, 1)); b.append(w); const s = el('div', 'asp'); s.append(jar(p), sweetBag(p), btn('Rewards', () => { setMode('buy'); buyCat = 'reward'; drawCatalog(); }, 'mini')); b.append(s);
}

/* ---------- bubbles ---------- */
const TALKOF = Object.fromEntries(Object.entries(TOPICS).map(([k, v]) => [v[1], k]));
/** what is in the bubble: a thing from the house, a face, or the sign, with a small mark for “love it” or “no thanks” */
function bubbleArt(p, ic, think) {
  const t = think && thingFor[ic]; if (t) { const o = L.objs.find(o => isA(o, t)), k = o?.type || t; return `<img class="thing" src="${thumb(k, 0)}" alt=""><i>${ic}</i>`; } if (think) return ic; const q = p._hold || G.people.find(o => o._hold === p); if (!q) return ic; const k = TALKOF[ic];
  if (k) return q.int?.includes(k) ? `${ic}<i>❤️</i>` : ic; if (p._mad > G.t - 5 || rel(p, q).s && chance(.7) || !chance(.3)) return ic; const l = G.people.filter(o => o !== p && o !== q && !o.svc && !o.ghost && Math.abs(p.rel[o.id]?.d || 0) > 18); if (!l.length) return ic; const o = pick(l); return `<img src="${portrait(o)}" alt=""><i>${p.rel[o.id].s ? '❤️' : p.rel[o.id].d > 0 ? '👍' : '👎'}</i>`;
}
let muse = 9;
/** now and then somebody with nothing to do thinks of what they want, or of what they would rather not see */
function tickThoughts(dt) {
  nextCard(); if (!G || !speed || speed > 2 || film || modal || (muse -= dt) > 0) return; muse = rnd(7, 15); const l = fam().filter(p => !p.away && p._r && big(p) && !asleep(p) && !p._hold && !p._busySoc && !overs.some(o => o.p === p && o.k === 'b') && p.wants.length); if (!l.length) return; const p = pick(l), bad = p._mood < 0 && p.fears.length && chance(.4), w = pick(bad ? p.fears : p.wants), o = { p, k: 'b', el: el('div', 'bub think wish' + (bad ? ' dread' : ''), wishPic(w)), t: 3.4 }; o.el.setAttribute('aria-hidden', 'true'); $('#overs').append(o.el); overs.push(o);
}

/* ---------- who is selected: a small house over the head, because everybody needs a roof ---------- */
const marker = (() => {
  const g = new THREE.Group(), roofM = stdMat({ color: '#3fae5a', emissive: '#3fae5a', emissiveIntensity: .55, roughness: .3, side: THREE.DoubleSide }, { snow: false }), wall = stdMat({ color: '#fff9ee', emissive: '#fff1d8', emissiveIntensity: .35, roughness: .5 }, { snow: false }), lit = stdMat({ color: '#ffd27a', emissive: '#ffb84a', emissiveIntensity: 1.6 }, { snow: false }), add = (q, m, x, y, z) => { const o = new THREE.Mesh(q, m); o.position.set(x, y, z); g.add(o); return o; };
  const s = new THREE.Shape(); s.moveTo(-.15, 0); s.lineTo(.15, 0); s.lineTo(.15, .1); s.lineTo(0, .23); s.lineTo(-.15, .1); const body = new THREE.ExtrudeGeometry(s, { depth: .2, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }); body.translate(0, 0, -.1); add(body, wall, 0, 0, 0); for (const k of [-1, 1]) { add(roundBox(.045, .27, .31, .02, 3), roofM, k * .098, .19, 0).rotation.z = k * .857; add(new THREE.CircleGeometry(.042, 16), lit, 0, .095, k * .1135).rotation.y = k < 0 ? Math.PI : 0; } add(roundBox(.05, .09, .05, .012, 2), roofM, .075, .25, -.05);
  const ring = new THREE.Mesh(new THREE.RingGeometry(.33, .4, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#3fae5a', transparent: true, opacity: .7, depthWrite: false })); ring.renderOrder = 3; scene.add(g, ring); g.visible = ring.visible = false; g.userData = { roofM, ring }; g.traverse(o => o.castShadow = false); return g;
})();
const heart = marker; // the album hides it by this name while it takes a picture
function showMarker(p, t) {
  const on = !!p && !p.away && !!p._r && mode === 'live' && !film && !wantPic && lvl(p._r.g.position.z) <= topSeen(), { roofM, ring } = marker.userData; marker.visible = on; ring.visible = on && !p._on && !p._v?.cl && p._r.lay < .3; if (!on) return; const ly = p._r.lay > .5, h = p._r.g.position, up = wyOf(h.z) + (p._r.gy || 0), k = ly ? 1.62 - p._r.P.tall * .4 : 0, c = moodCol(p._mood), still = calm.matches; marker.position.set(h.x - Math.sin(p._f) * k, up + (ly ? p._r.y + .62 : p._r.y + p._r.P.tall + .17) + (still ? 0 : Math.sin(t * 2.2) * .03), wzOf(h.z) - Math.cos(p._f) * k); marker.rotation.y = still ? cam.yaw : t * .9; marker.scale.setScalar(clamp(cam.dist / 15, .7, 1.9)); roofM.color.set(c); roofM.emissive.set(c); ring.position.set(h.x, up + .035, wzOf(h.z)); ring.material.color.set(c); ring.scale.setScalar(p._r.P.q * (still ? 1 : 1 + Math.sin(t * 3) * .05));
}

/* ---------- the catalogue: by kind or by room, with marks for what a thing is good for ---------- */
const BYROOM = { living: 'Living room', kitchen: 'Kitchen', bedroom: 'Bedroom', bath: 'Bathroom', study: 'Study', kids: 'Kids’ room', garden: 'Outside' }, inRoom = {
  living: 'coffee tv tvs tvl stereo bookcase piano lamp sconce bar pinball nightstand', kitchen: 'chair table counter lamp phone smoke plant curtain clamp', bedroom: 'nightstand lamp mirror rug plant armchair curtain clamp tlamp', bath: 'mirror lamp plant curtain clamp', study: 'computer phone lamp chair armchair crate bookcase desk curtain clamp tlamp', kids: 'bed0 crate poster lamp bookcase desk curtain clamp tlamp', garden: 'lantern grill statue bench fountain table chair' };
const HOMEOF = { seat: 'living', table: 'living', kitchen: 'kitchen', bath: 'bath', bed: 'bedroom', tech: 'living', hobby: 'study', play: 'study', band: 'living', kids: 'kids', decor: 'living', light: 'living', garden: 'garden', safe: 'kitchen' }; let byRoom = false;
const belongs = (t, k) => { const d = OBJ[t]; return k.startsWith('r:') ? !['career', 'reward'].includes(d.cat) && (inRoom[k.slice(2)].split(' ').includes(k === 'r:garden' ? t : d.as || t) || HOMEOF[d.cat] === k.slice(2) && !(t === 'phone' || k === 'r:living' && (asT({ type: t }) === 'chair' || inRoom.garden.split(' ').includes(t)))) : d.cat === k; };
/** the tabs of the catalogue */
const shelves = () => byRoom ? { ...Object.fromEntries(Object.entries(BYROOM).map(([k, n]) => ['r:' + k, n])), career: CATS.career, reward: CATS.reward, ...homeSeen() } : { ...CATS, ...homeSeen() };
function sortBy(room) { if (byRoom === room) return; const t = tool?.k === 'place' && !tool.moving ? tool.t : null; byRoom = room; if (!['career', 'reward'].includes(buyCat)) buyCat = Object.keys(shelves()).find(k => t ? belongs(t, k) : 1); drawCatalog(); }
const goodsIn = k => homeSift(k, Object.keys(OBJ).filter(t => !OBJ[t].sys && belongs(t, k)));
/** marks out of five for each thing it is good for. The numbers are the ones the game reckons with */
const MARKS = { hunger: ['Hunger', 156], comfort: ['Comfort', 77], energy: ['Energy', 189], hygiene: ['Hygiene', 105], bladder: ['Bladder', 130], fun: ['Fun', 78], social: ['Social', 34] };
function marksOf(t) {
  const d = OBJ[t], r = {}, l = []; for (const k of d.acts || []) { const A = ACTS[k]; if (A?.ad) for (const n in A.ad) r[n] = Math.max(r[n] || 0, A.ad[n] * (d.q || 1)); } for (const n in MARKS) if (r[n] > 13) l.push([MARKS[n][0], clamp(Math.round(r[n] / MARKS[n][1] * 5), 1, 5)]); l.sort((a, b) => b[1] - a[1]); if (d.env > 0) l.push(['Looks', clamp(Math.ceil(Math.sqrt(d.env / 17) * 5), 1, 5)]); return l.slice(0, 4);
}
/** the page about the thing in the hand, or the one under the mouse */
function goodCard(t) {
  let e = $('#goodcard'); if (!t || mode !== 'buy') { e?.remove(); return; } if (e?.dataset.t === t) return; const n = !e; if (n) { e = el('div', 'pod'); e.id = 'goodcard'; $('#cost').after(e); } const d = OBJ[t]; e.dataset.t = t;
  e.innerHTML = `<img src="${thumb(t, 0)}" alt=""><div><b>${d.n}</b><em>${d.asp ? d.asp.toLocaleString('en-US') + ' pts' : d.job || d.hon ? 'A gift' : money(d.p)}</em></div><p>${esc(d.d1 || '')}</p><dl>${marksOf(t).map(([k, v]) => `<dt>${k}</dt><dd aria-label="${v} of 5">${'<i></i>'.repeat(v)}${'<i class="no"></i>'.repeat(5 - v)}</dd>`).join('')}${d.tr && SKILLS[d.tr.sk] ? `<dt>Trains</dt><dd class="tr">${SKILLS[d.tr.sk]}</dd>` : ''}</dl>`; if (n && !calm.matches) e.classList.add('new');
}
const heldGood = () => tool?.k === 'place' && !tool.moving ? tool.t : null;
addEventListener('pointerover', e => { if (mode !== 'buy' || e.pointerType === 'touch') return; const g = e.target.closest?.('#goods [data-t]'); if (g) goodCard(g.dataset.t); else if (!heldGood() || $('#goodcard')?.dataset.t !== heldGood()) goodCard(heldGood()); }); addEventListener('focusin', e => { const g = mode === 'buy' && e.target.closest?.('#goods [data-t]'); if (g) goodCard(g.dataset.t); });
