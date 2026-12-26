/* ============================================================
   Moving in, title screen, menu and help
   ============================================================ */
function chooseHouse() { const b = el('div', 'cards'), pic = cas.group?.pic; let close; if (pic) { const f = el('div', 'bigpic fampic'); f.append(pic, el('p', '', `The ${esc(cas.name)} family, before it all began`)); b.append(f); } b.append(btn('<i>🏡</i><b>The cottage</b><small>Two bedrooms, furnished, ready to live in. $6,500 left over.</small>', () => { close(); begin('cottage'); }, 'card'), btn('<i>🏠</i><b>The tall house</b><small>Three bedrooms upstairs, a balcony, fourteen steps. $1,500 left over.</small>', () => { close(); begin('tall'); }, 'card'), btn('<i>📐</i><b>An empty plot</b><small>A lawn, a mailbox and $24,000. Build it all yourself.</small>', () => { close(); begin('empty'); }, 'card')); close = dialog({ title: `Where will the ${cas.name} family live?`, body: b, wide: 1, esc: endPicture, buttons: [['Back', endPicture, 'ghost']] }); }
function begin(h) { const f = { name: cas.name, members: cas.m }; endCas(); play(() => newGame(f, h), h === 'empty' && (() => { setMode('build'); tool = { k: 'room' }; document.body.classList.add('tooling'); drawCatalog(); drawToolbar(); Object.assign(cam, { tdist: 30, tpitch: .95, tz: 14 }); if (!tips) note('Drag out a room to begin', '📐'); }) || (() => playFilm('movein', fam(), { key: 'first' }))); }
/** runs f, which starts or opens a family, and brings it on screen. A new one moves into a free slot, or into the one named in place */
function play(f, then, place) {
  busy(SV.text || 'Moving in…', () => { try {
    SV.text = ''; try { f(); } catch (e) { console.error(e); G = null; toTitle(); cannotOpen(e); return; } for (const p of fam()) if (p.age !== 'baby') { for (const o in OUTFIT) buildRig({ ...p.look, ...OUTFIT[o], outfit: o }, p.age, p.g); if (isWinter()) buildRig(warmLook(p.look), p.age, p.g); } // sew swimwear, pyjamas and coats now, not mid-game
    const run = G._run, ui0 = run?.ui; delete G._run; mode = 'x'; setMode('live'); setSpeed(run ? 0 : 1); applyOpts(); overs.splice(0).forEach(o => o.el.remove()); Object.assign(cam, { tx: 12.5, tz: 13, tyaw: .45, tpitch: .78, tdist: innerWidth < 700 ? 27 : 21 }); follow = null;
    if (ui0) { ['tx', 'tz', 'tyaw', 'tpitch', 'tdist'].forEach((k, i) => { if (isFinite(ui0.cam?.[i])) cam[k] = ui0.cam[i]; }); showStorey(clamp(ui0.lvl | 0, 0, topView())); tab = TABS[ui0.tab] ? ui0.tab : 'needs'; follow = byId(ui0.follow) || null; if (ui0.mode === 'buy' || ui0.mode === 'build') { buyCat = CATS[ui0.cat] ? ui0.cat : 'seat'; setMode(ui0.mode); } lastSpeed = [1, 2, 3].includes(ui0.speed) ? ui0.speed : 1; }
    if (run) for (const p of present()) { dressFor(p); p._f = p.face; for (let i = 0; i < 15; i++) animate(p._r, p._pose, p._r.tt = (p._r.tt || p.id) + .1, .2, p._y); } // poses do not move while the game is paused
    ui('all'); if (then) then(); if (place !== 0) settle(place); (run?.ask || []).forEach(askAgain); if (run) showResume(); if (!store.get('seen')) { store.set('seen', '1'); if (!run) { store.set('tips', ''); help(1); } } setTips();
  } catch (e) { if (!G || G._ready) throw e; console.error(e); toTitle(); cannotOpen(e); } }); // half opened it would look like a game, but never be saved
}
/** gives the running family its slot. Until then nothing is written */
function settle(place) {
  const s = place || SV.place || (slotInfo(slot) ? freePlace() : slot); if (!s) { choosePlace('All three places are taken', 'Choose the family that makes room for this one.', settle); return; }
  emptySlot(s); slot = s; SV.place = 0; SV.stamp = null; SV.json = ''; begun(); saveGame(slot, 1);
}
function begun() { claim(slot); SV.ok = true; SV.tell = 0; G._ready = 1; }
/** continues the family in slot s. If another tab has it open, that tab saves and stops first */
function openSlot(s) {
  const held = store.get('open' + s), wait = held && !held.startsWith(TAB) ? 350 : 0; if (G) G._ready = 0; slot = s; claim(s); waitScreen(SV.text = 'Welcome back…'); $('#busy').hidden = false;
  setTimeout(() => play(() => loadSlot(s), () => { const old = G._old; delete G._old; begun(); SV.at = header(store.get((old ? 'bak' : 'slot') + s))?.at || 0; SV.last = Date.now(); if (old) { const m = metaOf(G, 0); note(`The newest save was damaged. This is the one before it: day ${m.day}, ${clockOf(m)}`, '🛟', null, 1); SV.stamp = stampOf(store.get('slot' + s)); saveGame(s, 1); } showSaved(1); }, 0), wait);
}
function cannotOpen(e) { unclaim(); dialog({ ic: '🛟', title: 'This family cannot be opened', text: (e instanceof SyntaxError || e instanceof TypeError ? 'The save is damaged' : e.message) + '. Nothing was changed or deleted.', buttons: [['Main menu', NIL]] }); }
/** a question that was on the screen when the game was saved */
function askAgain([k, id, ...v]) { if (k === 'plot') { const x = G.plot.on.find(x => x.k === id); if (x) tellPlot(x); return; } const p = byId(id); if (!p) return; if (k === 'die') die(p, ...v); if (k === 'asp') chooseAspiration(p); if (k === 'card' && p.job) chanceCard(p); if (k === 'name') dialog({ ic: '🍼', title: p.g === 'f' ? 'It’s a girl!' : 'It’s a boy!', ask: [k, id], text: 'What is the baby called?', input: p.first, buttons: [['Welcome home', v => nameBaby(p, v)]] }); }
function busy(t, f) { const b = $('#busy'); waitScreen(t); b.hidden = false; requestAnimationFrame(() => setTimeout(() => { try { f(); } finally { b.hidden = true; } }, 40)); }
const READY = { name: 'Applewood', members: [
  { first: 'Clara', g: 'f', age: 'adult', asp: 'family', pers: { neat: 6, outgoing: 5, active: 3, playful: 5, nice: 6 }, look: { skin: 1, hair: 'long', hairc: 3, eyes: 1, top: 'long sleeve', topc: 1, bottom: 'trousers', botc: 6, shoe: 9, fw: .4, jaw: .3, nose: .3 }, likes: ['funny', 'artsy'], dislike: 'rich', skills: { cooking: 2 }, rel: { 1: 'partner', 2: 'parent' } },
  { first: 'Theo', g: 'm', age: 'adult', asp: 'pleasure', pers: { neat: 3, outgoing: 6, active: 4, playful: 7, nice: 5 }, look: { skin: 3, hair: 'curly', hairc: 0, eyes: 0, top: 'hoodie', topc: 4, bottom: 'trousers', botc: 10, shoe: 0, fw: .6, jaw: .7, nose: .6, glasses: true }, likes: ['cook', 'red'], dislike: 'neat', skills: { creativity: 2 }, rel: { 2: 'parent' } },
  { first: 'Juno', g: 'f', age: 'child', asp: 'growup', pers: { neat: 3, outgoing: 6, active: 7, playful: 6, nice: 3 }, look: { skin: 2, hair: 'ponytail', hairc: 2, eyes: 1, top: 'tee', topc: 2, bottom: 'shorts', botc: 4, shoe: 0, fw: .5, jaw: .3, nose: .3 }, rel: {} }] };

/* ---------- title, menu, help ---------- */
function toTitle() { if (G) { autosave(true); unclaim(); G._ready = 0; } SV.place = 0; $('#resume')?.remove(); closePie(); clearTool(); clearWorld(); G = null; mode = 'title'; plotGrid.visible = false; document.body.dataset.mode = 'title'; A.mode = 'menu'; L = cottage(); L.objs.forEach(o => { o._u = []; meshObj(o); }); wallMode = 'roof'; rebuildLot(); lastSky = lastEnv = -99; Object.assign(cam, { x: 13, z: 12, tx: 13, tz: 12, yaw: .3, tyaw: .3, pitch: .3, tpitch: .3, dist: 27, tdist: 27 }); drawTitle(); }
function drawTitle() {
  const t = $('#title'); t.innerHTML = `<div class="tcard">${GIFT.to ? `<p class="to">${esc(GIFT.to)}</p>` : ''}<h1>${esc(GIFT.title)}</h1><p>${esc(GIFT.message)}</p><div class="tb"></div></div>`; const b = t.querySelector('.tb'), l = SLOTS.map(slotInfo).filter(Boolean).sort((a, b) => !!a.bad - !!b.bad || (b.at || 0) - (a.at || 0));
  store.set('probe', '1'); if (store.why === 'blocked') b.append(el('p', 'warn', 'This browser does not keep saves for this page. You can still play, and take your family with you as a save code.')); store.del('probe');
  l.forEach((m, n) => { const r = el('div', 'slot'), first = !n && !m.bad, name = `The ${esc(m.fam)} family`; r.append(btn(`<b>${first ? `<em>Continue</em> ${name}` : name}</b><small>${m.bad ? 'This save is damaged' : aboutSlot(m)}</small>`, () => openSlot(m.i), first ? 'main' : '')); const x = btn('✕', () => dialog({ title: `Delete the ${m.fam} family?`, text: m.bad ? 'This cannot be undone.' : `They are on day ${m.day}. This cannot be undone.`, buttons: [['Keep them', NIL], ['Delete', () => { emptySlot(m.i); drawTitle(); }]] }), 'x'); x.setAttribute('aria-label', `Delete the ${m.fam} family`); r.append(x); b.append(r); if (pastOf(m.i)) { const o = el('div', 'past'); o.append(btn('Go back to the copy from before the update', () => askPast(m))); b.append(o); } });
  b.append(btn('Create a family', () => placeFirst(() => openCas()), l.length ? 'ghost' : 'main'), btn('Play the Applewoods', () => placeFirst(() => play(() => newGame(JSON.parse(JSON.stringify(READY)), 'cottage'))), 'ghost')); const k = el('div', 'links'); k.append(btn('How to play', () => help()), btn('Load a code or file', () => loadCode())); b.append(k);
}

/** back to the family as it was before a new version of the game opened it */
function askPast(m) {
  const raw = pastOf(m.i); if (!raw) { drawTitle(); return; } const d = metaOf(unpack(raw));
  dialog({ ic: '🕰️', title: 'Go back to before the update?', text: `The ${d.fam} family is on day ${d.day}, ${clockOf(d)} again. Everything they have done since then is lost.`, buttons: [['Leave it as it is', NIL], ['Go back', () => { const ok = backToPast(m.i); drawTitle(); if (!ok) dialog({ ic: '🛟', title: 'That did not work', text: 'There is no room for the copy. Nothing was changed.' }); }]] });
}

/* ---------- slots, codes and files ---------- */
const freePlace = () => SLOTS.find(i => !slotInfo(i)) || 0, two = n => String(n).padStart(2, '0'), clockOf = m => `${two(m.h)}:${two(m.m)}`;
/** a moment in real time, in words */
function when(at) { if (!at) return ''; const d = new Date(at), n = new Date(), days = Math.round((new Date(n).setHours(0, 0, 0, 0) - new Date(at).setHours(0, 0, 0, 0)) / 864e5), t = `${two(d.getHours())}:${two(d.getMinutes())}`; return n - d < 6e4 && n >= d ? 'just now' : days === 0 ? `today ${t}` : days === 1 ? `yesterday ${t}` : `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })} ${t}`; }
const aboutSlot = m => `Day ${m.day} · ${m.n} ${m.n === 1 ? 'person' : 'people'} · ${money(m.money)}${m.at ? ' · saved ' + when(m.at) : ''}`;
/** asks for one of the three places; a family that lives there is only replaced after a second question */
function choosePlace(title, text, f, back) {
  const b = el('div', 'cards places'); let close; for (const i of SLOTS) { const m = slotInfo(i), here = G?._ready && i === slot; const c = btn(`<i>${m ? '🏠' : '➕'}</i><b>${m ? `The ${esc(m.fam)} family` : 'Free place'}</b><small>${here ? 'You are playing here' : m ? (m.bad ? 'This save is damaged' : aboutSlot(m)) : 'Nothing is lost'}</small>`, () => { close(); if (!m) f(i); else dialog({ title: `Replace the ${m.fam} family?`, text: 'Their save is deleted. This cannot be undone.', esc: () => choosePlace(title, text, f, back), buttons: [['Keep them', () => choosePlace(title, text, f, back)], ['Replace', () => f(i)]] }); }, 'card'); c.disabled = here; b.append(c); }
  close = dialog({ title, text, body: b, wide: 1, buttons: [back === undefined ? ['Main menu', () => toTitle(), 'ghost'] : ['Back', back || NIL, 'ghost']] });
}
/** before starting something new: is there room? */
function placeFirst(f) { SV.place = 0; if (freePlace()) f(); else choosePlace('All three places are taken', 'Choose the family that makes room for a new one.', i => { SV.place = i; f(); }, 0); }
function loadCode() {
  const b = el('div', 'loadbox'), a = el('textarea'), i = el('input'), why = el('p', 'fee bad'); let d; const ready = () => { try { d = checkSave(unpack(a.value)); return true; } catch (e) { why.textContent = !a.value.trim() ? 'Paste a code first, or choose a file.' : e instanceof SyntaxError || e instanceof TypeError ? 'That code is not complete' : e.message; return false; } }; a.id = 'code'; a.placeholder = 'Paste the save code here'; a.setAttribute('aria-label', 'Save code'); i.type = 'file'; i.hidden = true; i.onchange = () => { const f = i.files[0]; i.value = ''; if (f) f.text().then(t => { a.value = t; if (ready()) { close(); takeIn(d); } }, () => why.textContent = 'That file could not be read'); }; const pick1 = btn('Choose a file instead', () => i.click(), 'mini'); b.append(a, pick1, why, i);
  const close = dialog({ title: 'Load a save code or file', text: 'It moves a family between computers. Your other families stay as they are.', body: b, buttons: [['Load', () => takeIn(d), '', ready], ['Cancel', NIL]] });
}
function takeIn(d) { placeFirst(() => { SV.text = 'Welcome back…'; play(() => loadGame(d)); }); }
/** the running family as text for a file or a code */
const gameText = () => JSON.stringify(snapshot());
function copyCode() { const c = toCode(gameText()), ok = () => note('Save code copied. Paste it somewhere safe', '📋'); try { navigator.clipboard.writeText(c).then(ok, () => showCode(c)); } catch (e) { showCode(c); } }
function showCode(c, text) { const a = el('textarea'); a.value = c; a.readOnly = true; a.setAttribute('aria-label', 'Save code'); dialog({ title: 'Your save code', text: text || 'Select everything and copy it.', body: a }); a.focus(); a.select(); }
const framed = (() => { try { return self !== top; } catch (e) { return true; } })();
function saveFile() {
  const j = gameText(); if (framed) { showCode(toCode(j), 'This page is not allowed to save files. Copy this code and keep it somewhere safe; it does the same.'); return; }
  const a = el('a'), u = URL.createObjectURL(new Blob([pack(j, Date.now())], { type: 'text/plain' })); a.href = u; a.download = Lang.t(`Little Lives - ${G.fam.replace(/[^\p{L}\p{N} _-]/gu, '') || 'family'} - day ${day() + 1}.txt`); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); note('Saved to your downloads', '📄');
}

/* ---------- the save button and what it says ---------- */
const disk = '<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M5 3h12l4 4v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm2 2v5h8V5zm5 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/></svg>', tick0 = '<svg viewBox="0 0 24 24"><path d="M9.5 19.5 3 13l2.5-2.5 4 4L18.5 5.5 21 8z"/></svg>';
const saveBtn = btn(`<i>${disk}${tick0}</i><b>Save</b><small></small>`, () => saveGame() || SV.stopped || cannotSave()); saveBtn.id = 'b-save';
{ const m = matchMedia('(max-width:680px),(max-height:560px)'), put = () => m.matches ? $('#b-menu').before(saveBtn) : $('#ctl').append(saveBtn); m.addEventListener('change', put); put(); }
function showSaved(quiet) { const b = saveBtn; b.classList.toggle('bad', !SV.ok); b.classList.remove('done'); if (SV.ok) { if (SV.at === SV.last) { void b.offsetWidth; b.classList.add('done'); } if (!quiet) note(`Saved at ${two(new Date(SV.at).getHours())}:${two(new Date(SV.at).getMinutes())}`, '💾'); } showSaved.tick(); }
showSaved.tick = () => { const t = !SV.ok ? 'Not saved' : SV.at ? 'saved ' + when(SV.at).replace('today ', '') : ''; if (saveBtn.lastChild._tx !== t) { setTx(saveBtn.lastChild, t); saveBtn.title = `Save (${/Mac|iP/.test(navigator.platform) ? '⌘S' : 'Ctrl+S'})${t ? ', ' + t : ''}`; saveBtn.setAttribute('aria-label', 'Save' + (t ? ', ' + t : '')); } if (SV.tell && G && !modal && !document.hidden) { SV.tell = 0; cannotSave(); } };
/** stops the clock while a dialog about saving is open */
function pausedDialog(o) { const was = speed; if (mode === 'live') setSpeed(0); o.buttons = o.buttons.map(([n, f, c]) => [n, () => { if (G && mode === 'live') setSpeed(was); f(); }, c]); o.esc = o.buttons[o.buttons.length - 1][1]; dialog(o); }
function cannotSave() {
  const T = { full: ['There is no room left to save', 'The storage of this browser is full. Keep a save code or a file now, or delete another family on the main menu.'], blocked: ['This browser does not keep saves', 'It blocks storage for this page, which is common in private windows. The family is gone when this tab closes, so take a save code with you.'] }[SV.why] || ['Saving did not work', 'The save before this one is still there. Keep a save code or a file to be safe.'];
  pausedDialog({ ic: '💾', title: T[0], text: T[1], buttons: [['Copy save code', copyCode], ...(framed ? [] : [['Save to a file', saveFile]]), ['Go on playing', () => { }]] });
}
/** the same family is open twice */
function otherTab(kind) {
  if (SV.stopped) return; SV.stopped = 1; if (mode === 'live') setSpeed(0);
  if (kind === 'opened') { G._ready = 0; for (const W of windows.splice(0)) { W.d.parentNode.remove(); modal--; } closePie(); dialog({ ic: '🪟', title: 'This family is open in another tab', text: 'They go on living there. This tab has stopped, so that the two do not overwrite each other.', buttons: [['Play here instead', () => openSlot(slot)], ['Main menu', toTitle]] }); return; }
  const m = slotInfo(slot); dialog({ ic: '🪟', title: 'Something else was saved here', text: m && !m.bad ? `Another tab saved the ${m.fam} family on day ${m.day}, ${clockOf(m)}, in this place, ${when(m.at)}. Here it is day ${day() + 1}, ${clockOf(metaOf(G, 0))}. Which one do you want to keep?` : 'Another tab left a damaged save in this place. Do you want to keep the family that is open here?', buttons: [...(m && !m.bad ? [['Open the other one', () => openSlot(slot)]] : []), ['Keep this one', () => { claim(slot); SV.stamp = stampOf(store.get('slot' + slot)); saveGame(); }]] });
}
/** a reopened family waits for the player */
function showResume() {
  $('#resume')?.remove(); if (mode !== 'live') return; const b = btn('▶ <b>Go on</b>', () => setSpeed(lastSpeed || 1), 'main'); b.id = 'resume'; b.title = 'Space'; document.body.append(b); const t = setInterval(() => { if (speed || mode !== 'live' || !b.isConnected) { clearInterval(t); b.remove(); } }, 100);
}
addEventListener('keydown', e => { if (!(e.ctrlKey || e.metaKey) || e.altKey || e.key.toLowerCase() !== 's') return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat && G?._ready) saveBtn.click(); }, true);

const byTouch = () => touch || matchMedia('(hover:none)').matches, cmdKey = /Mac|iP/.test(navigator.platform) ? '⌘' : 'Ctrl';
function help(first) {
  const b = el('div', 'help'), sec = (t, ...l) => { const d = el('div', '', `<h3>${t}</h3>`); for (const p of l) d.append(el('p', '', p)); b.append(d); };
  if (first) { sec('👆 You are in charge', 'Click furniture or people to see what is possible, or the ground to walk there. Click an order top left to cancel it.'); sec('⭐ Needs and wants', 'Keep the <b>needs</b> green and make <b>wants</b> come true. Wants earn points for magical <b>rewards</b>.'); sec('💡 No need to study', 'Small hints show you around, one step at a time. The game saves by itself.'); }
  else {
    sec('Living', 'Click furniture or people to see what is possible. Click the ground to walk there. Orders line up top left; click one to cancel.', 'Fill <b>needs</b>, chase <b>wants</b>, dodge <b>fears</b>. Wants earn points for magical <b>rewards</b>.', 'Find a job at the computer or phone. Skills, friends and a good mood bring promotions.', '<b>Sweets</b> 🍬 talk other people into things. Feelings can be one-sided: under People you see what each feels for the other.');
    if (byTouch()) sec('Camera', 'Drag with one finger to move. Pinch to zoom, and turn two fingers to turn. The round buttons at the edge turn the view and cut the walls.'); else { sec('Camera', 'Drag to move, scroll to zoom, right-drag or <kbd>Q</kbd> <kbd>E</kbd> to turn. <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> also moves.'); }
    sec('Buying and building', 'The clock stops while you buy or build. Click your own furniture there to move, turn or sell it. <b>Undo</b> takes back every step until you return to Live.');
    sec('Upstairs', 'Put up stairs with <b>Build</b>, press the arrow up and draw a room there. It needs a room below it, gravity insists. The two arrows, or Page Up and Page Down, choose the storey you look at.');
    if (!byTouch()) sec('Keys', `<kbd>Space</kbd> pause · <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> speed · <kbd>F1</kbd> live · <kbd>F2</kbd> buy · <kbd>F3</kbd> build · <kbd>H</kbd> walls · <kbd>C</kbd> take a picture · <kbd>R</kbd> turn an object · <kbd>N</kbd> next person · <kbd>T</kbd> town · <kbd>Esc</kbd> back · <kbd>${cmdKey}</kbd> <kbd>Z</kbd> undo · <kbd>${cmdKey}</kbd> <kbd>S</kbd> save`);
    sec('Saving', 'The game saves by itself all the time, and when you close it. <b>Continue</b> on the main menu brings you back to the same moment.');
  }
  dialog({ title: first ? 'Welcome home' : 'How to play', body: b, wide: 1, buttons: first ? [['Let’s live', NIL], ['Tell me more', () => help()]] : [['Got it', NIL], ...(G && !tips ? [['Show the first hints again', () => setTips('')]] : [])] });
}
function menu() {
  const b = el('div', 'opts'), o = G.opts, row = (n, e) => { const r = el('div', 'fld'); r.append(el('label', '', n), e); b.append(r); }, sl = (k, n) => { const i = el('input'); i.type = 'range'; i.min = 0; i.max = 1; i.step = .05; i.value = o[k]; i.setAttribute('aria-label', n); i.oninput = () => { o[k] = +i.value; applyOpts(); }; return i; }, sg = (l, get, set) => { const s = el('div', 'seg'); const d = () => { s.innerHTML = ''; l.forEach(([k, n]) => s.append(btn(n, () => { set(k); redraw(s, d); applyOpts(); }, get() === k ? 'on' : ''))); }; d(); return s; }; const was = speed; setSpeed(0); let close; const back = () => setSpeed(was);
  row('Language', Lang.seg()); row('Music', sl('music', 'Music')); row('Sounds', sl('sound', 'Sounds')); row('Season', sg([['cycle', 'In turn'], ['auto', 'By calendar'], ...SEASONS.map(s => [s, SEASN[s][0]])], () => o.season, v => o.season = v)); row('Aging', sg([[true, 'On'], [false, 'Off']], () => o.aging, v => o.aging = v)); row('Free will', sg([[true, 'On'], [false, 'Off']], () => o.will, v => o.will = v)); row('Illness', sg([[true, 'On'], [false, 'Off']], () => o.ill !== false, v => o.ill = v)); row('Strange things', sg([['often', 'Often'], ['rarely', 'Rarely'], ['never', 'Never']], () => o.odd || 'rarely', v => o.odd = v)); row('Little films', sg([[true, 'On'], [false, 'Off']], () => o.film !== false, v => o.film = v)); row('Graphics', sg([['auto', 'Auto'], ...QUALITY.map((q, i) => [i, q.n])], () => o.gfx, v => o.gfx = v));
  const st = el('p', 'saveline'), say = () => { const i = slotInfo(slot); st.textContent = SV.ok && i?.at ? `Last saved ${when(i.at)}, in this browser.` : SV.ok ? 'Saved in this browser.' : 'Not saved. Keep a save code or a file.'; }; say(); const r = el('div', 'row saves'); r.append(btn('Save now', () => { saveGame() || SV.stopped || cannotSave(); say(); }), btn('Save a copy…', () => choosePlace('Save a copy', 'The copy stays as it is now. You go on playing where you are.', i => { const ok = saveGame(i); note(ok ? `Copy saved in place ${i}` : 'The copy could not be saved', '💾', null, !ok); }, 0)), btn('Save to a file', saveFile), btn('Copy save code', copyCode), btn('How to play', () => help()), btn('Main menu', () => { const go = () => { close(); toTitle(); }; if (!saveGame(slot, 1) && !SV.stopped && SV.why !== 'blocked') dialog({ title: 'Leave without saving?', text: 'The last changes could not be saved and would be lost.', buttons: [['Stay', NIL], ['Leave', go]] }); else if (!SV.stopped) go(); })); b.append(st); b.append(r); close = dialog({ title: `The ${G.fam} family`, body: b, wide: 1, buttons: [['Back to the game', back]] });
}
function applyOpts() { if (!G) return; volumes(); const o = G.opts; gfx.auto = o.gfx === 'auto'; if (!gfx.auto && gfx.q !== o.gfx) { gfx.q = o.gfx; setupTargets(); } if (gfx.auto) gfx.maxQ = undefined; lastSky = lastEnv = -99; store.set('prefs', JSON.stringify({ music: o.music, sound: o.sound, season: o.season, gfx: o.gfx })); }
function gameOver() { setSpeed(0); G._ready = 0; const m = slotInfo(slot); dialog({ ic: '🕯️', title: 'The house is quiet now', text: `The story of the ${G.fam} family ends on day ${day() + 1}. On the main menu their place is free for another one.`, esc: false, buttons: [['Main menu', () => { emptySlot(slot); unclaim(); G = null; toTitle(); }], ...(m && !m.bad ? [[`Go back to day ${m.day}, ${clockOf(m)}`, () => openSlot(slot)]] : [])] }); }
