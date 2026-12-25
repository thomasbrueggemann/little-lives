/* ============================================================
   The tools for pools, fences, roofs, ground and whole houses in the
   build catalogue. Each tool is an entry of BUILDERS:
   n: name · h: one line of help · own(t): is this thing sold here? · goods(g): fills the shelf
   hover(at): shows what would happen, returns [cost, reason] · up(at): does it, returns a reason if it cannot
   ============================================================ */
const BUILDERS = {};
/** which of these tools is in the hand, or which one sells the thing in the hand */
const builderOf = t => !t ? null : BUILDERS[t.k] ? t.k : t.k === 'place' && !t.moving ? Object.keys(BUILDERS).find(k => BUILDERS[k].own?.(t.t)) || null : null;
/** one card on the shelf. sw: css of the little picture, or a drawn image */
function buildCard(n, price, sw, on, f, hint) { const e = btn(`${sw.startsWith('data:') ? `<img src="${sw}" alt="">` : `<span class="sw" style="${sw}"></span>`}<b>${n}</b><small>${price}</small>`, f, 'good' + (on ? ' on' : '')); if (hint) e.title = hint; return e; }
/** things that stand on the lot, sold on the shelf of a building tool */
function buildThings(g, list) { for (const t of list) { const d = OBJ[t], e = buildCard(d.n, money(d.p), thumbs[t + '0'] || 'opacity:.2', tool?.t === t, () => { if (touch && tool?.t === t && !tool.moving) { const k = builderOf(tool); clearTool(); tool = BUILDERS[k].fresh(); drawCatalog(); return; } pickItem(t, 0); drawCatalog(); $('#info').textContent = d.d1; }, d.d1); e.dataset.t = t; if (d.p > G.money) e.classList.add('poor'); g.append(e); if (!thumbs[t + '0']) setTimeout(() => { if (e.isConnected) { const i = el('img'); i.alt = ''; i.src = thumb(t, 0); e.firstChild.replaceWith(i); } }, 12 * g.children.length); } }
const buildUse = t => { clearTool(); tool = t; document.body.classList.add('tooling'); drawCatalog(); };
buildHook('drawCatalog', g => {
  if (mode !== 'build') return g(); const mine = builderOf(tool), was = tool, sc = $('#goods')._bk === mine ? $('#goods').scrollLeft : 0; $('#goods')._bk = mine; if (mine) tool = null; g(); if (mine) tool = was;
  const c = $('#cats'), s = $('#goods'); for (const k in BUILDERS) c.append(btn(BUILDERS[k].n, () => buildUse(BUILDERS[k].fresh()), mine === k ? 'on' : '')); if (!mine) return;
  s.innerHTML = ''; $('#info').textContent = tool.t ? OBJ[tool.t].d1 : BUILDERS[mine].h; BUILDERS[mine].goods(s); drawToolbar(); requestAnimationFrame(() => { s.scrollLeft = sc; c.querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
});
/** how large the thing is that is being drawn: shown in front of the price */
let buildSize = '';
buildHook('costAt', (g, t = '', bad) => g(buildSize && !bad ? t ? `${buildSize} · ${t}` : buildSize : t, bad));
buildHook('hoverTool', (g, px, py, at) => {
  const B2 = tool && BUILDERS[tool.k]; buildSize = ''; if (drag && tool) { const q = at || groundAt(px, py); if (q) { if (tool.k === 'room') { const v = vert(q); buildSize = `${Math.abs(v[0] - drag[0])} × ${Math.abs(v[1] - drag[1])}`; } else if (tool.k === 'wall' || tool.k === 'raze') { const v = vert(q); buildSize = '' + Math.max(Math.abs(v[0] - drag[0]), Math.abs(v[1] - drag[1])); } else if (tool.k === 'floor' || B2?.cells) { const c = [Math.floor(q[0]), Math.floor(q[1])]; buildSize = `${Math.abs(c[0] - drag[0]) + 1} × ${Math.abs(c[1] - drag[1]) + 1}`; } } }
  if (!B2) return g(px, py, at); lastPt = [px, py]; const q = at || groundAt(px, py); tileG.clear(); if (!q) { costAt(); return; } tool.g = q; const [c, why] = B2.hover(q, px, py) || [0]; costAt(why ? why : !c ? '' : c < 0 ? `You get ${money(-c)} back` : c > G.money ? `Not enough money: ${money(c)}` : money(c), !!why || c > G.money);
});
buildHook('toolDown', (g, px, py) => { const B2 = tool && BUILDERS[tool.k]; if (!B2) return g(px, py); const q = groundAt(px, py); if (!q) return; if (B2.cells) drag = [Math.floor(q[0]), Math.floor(q[1])]; else if (B2.line) drag = vert(q); else if (B2.down) drag = B2.down(q); hoverTool(px, py); });
buildHook('toolUp', (g, px, py, shift, at) => {
  const B2 = tool && BUILDERS[tool.k]; if (!B2) { const t = tool; g(px, py, shift, at); if (t?.k === 'place' && mode === 'build' && !tool && builderOf(t)) { tool = BUILDERS[builderOf(t)].fresh(); drawCatalog(); } return; } hoverTool(px, py, at); const q = tool.g; if (!q) { drag = null; return; } const why = B2.up(q, shift); drag = null; buildSize = ''; if (why) { snd('deny'); note(why, '🙅'); tileG.clear(); costAt(); return; } if (tool) hoverTool(px, py, at);
});
/** after a change of the ground or the house: everything is worked out and drawn again */
function buildDone(sound = 'place') { snd(sound); rebuildLot(); lotVer++; ui('money'); }

/* ---------- redo ---------- */
let redoStack = [], redoing = 0;
const buildState = () => { redoing++; pushUndo(); redoing--; return undoStack.pop(); };
buildHook('pushUndo', g => { if (!redoing) redoStack = []; g(); });
buildHook('undo', g => { if (tool?.moving || !undoStack.length) return g(); const s = buildState(); redoing++; g(); redoing--; redoStack.push(s); drawToolbar(); if (mode === 'build') drawCatalog(); });
function buildRedo() { if (tool?.moving) return; const s = redoStack.pop(); if (!s) { snd('deny'); return; } const l = redoStack; undoStack.push(buildState(), s); undo(); redoStack = l; drawToolbar(); }
buildHook('setMode', (g, m) => { g(m); if (!undoStack.length) redoStack = []; });
buildHook('drawToolbar', g => { g(); if (!redoStack.length || tool?.moving || (mode !== 'buy' && mode !== 'build')) return; const e = btn(`<svg viewBox="0 0 24 24" style="transform:scaleX(-1)">${icon.undo.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><span>Redo</span>`, buildRedo), t = $('#tbar'); undoStack.length ? t.firstChild.after(e) : t.prepend(e); });
addEventListener('keydown', e => { if (!(e.metaKey || e.ctrlKey) || modal || (mode !== 'buy' && mode !== 'build') || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const k = e.key.toLowerCase(); if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); e.stopImmediatePropagation(); buildRedo(); } }, true);

/* ---------- the pool ---------- */
/** why no pool can be dug here */
function poolDigStop(x, z, set) {
  if (!inLot(x, z) || z >= LD) return 'That is outside the plot'; if (poolAt(x, z)) return ''; if (L.objs.some(o => o.type !== 'pool' && OBJ[o.type].layer !== 'item' && OBJ[o.type].layer !== 'roof' && OBJ[o.type].layer !== 'wall' && cellsOf(o).some(c => c[0] === x && c[1] === z))) return 'Something is in the way'; if (onDrive('pool', x, z, 0)) return 'The car needs this way to the street';
  for (const [a, b] of PSIDES) { const w = L.walls[edgeTo(x, z, a, b)]; if (w && (w.t === 1 || w.t > 2)) return 'A pool right behind a door ends badly'; if ((w || L.fence?.[edgeTo(x, z, a, b)]) && (set.has((z + b) * LW + x + a) || poolAt(x + a, z + b))) return 'A wall is in the way'; } return '';
}
const buildRect = q => { const a = drag || [Math.floor(q[0]), Math.floor(q[1])], c = [Math.floor(q[0]), Math.floor(q[1])], l = []; for (let z = Math.min(a[1], c[1]); z <= Math.max(a[1], c[1]); z++) for (let x = Math.min(a[0], c[0]); x <= Math.max(a[0], c[0]); x++) if (inLot(x, z)) l.push([x, z]); return l; };
/** what is in the water or on its edge there */
const poolStuff = l => L.objs.filter(o => OBJ[o.type].pool && cellsOf(o).some(c => l.some(q => q[0] === c[0] && q[1] === c[1])));
BUILDERS.pool = {
  n: 'Pool', h: 'Drag out a basin on the ground. Several of them grow together. Steps or a ladder let people out again.', cells: 1, own: t => !!OBJ[t].pool, fresh: () => ({ k: 'pool', f: 'pool' }),
  goods(g) { for (const k in Object.getOwnPropertyDescriptors(POOLS)) { const [n, p, , a, b] = POOLS[k]; g.append(buildCard(n, money(p), `background:linear-gradient(${b} 1.5px,#0000 1.5px) 0 0/12px 12px,linear-gradient(90deg,${b} 1.5px,${a} 1.5px) 0 0/12px 12px`, tool.f === k, () => { if (tool.k !== 'pool') buildUse(BUILDERS.pool.fresh()); tool.f = k; drawCatalog(); })); } g.append(buildCard('Fill it in', 'half back', 'background:#7da24e', tool.f === 0, () => { if (tool.k !== 'pool') buildUse(BUILDERS.pool.fresh()); tool.f = 0; drawCatalog(); })); buildThings(g, ['poolladder', 'poolstair', 'poollamp', 'divingboard', 'ring', 'airbed']); },
  hover(q) {
    if (seen) return [0, 'A pool has to be on the ground floor']; const l = buildRect(q), set = new Set(l.map(c => c[1] * LW + c[0])); let why = l.length ? '' : 'That is outside the plot', cst = 0; tool.l = l;
    for (const [x, z] of l) { const w = tool.f ? poolDigStop(x, z, set) : poolAt(x, z) ? '' : '-'; if (w && w !== '-') why ||= w; if (w !== '-') showCells(x, z, x, z, !!w || !tool.f); if (tool.f) cst += L.floor[idx(x, z)] === tool.f ? 0 : POOLS[tool.f][1] - (poolAt(x, z) ? POOLS[L.floor[idx(x, z)]][1] * .5 : 0); else if (poolAt(x, z)) cst -= POOLS[L.floor[idx(x, z)]][1] * .5; } tool.why = why; return [Math.round(cst), why];
  },
  up(q) {
    const [cst, why] = this.hover(q); if (why) return why; const l = tool.f ? tool.l.filter(([x, z]) => L.floor[idx(x, z)] !== tool.f) : tool.l.filter(c => poolAt(...c)); if (!l.length) return; if (cst > G.money) return 'Not enough money'; if (tool.f && present().some(p => l.some(c => c[0] === Math.floor(p.x) && c[1] === Math.floor(p.z)) && !poolAt(...cellOf(p)))) return 'Somebody is standing there'; pushUndo(); if (cst) pay(-cst);
    if (!tool.f) for (const o of poolStuff(l)) { pay(Math.round(OBJ[o.type].p * .8)); removeObj(o); } for (const [x, z] of l) { setFloor(idx(x, z), tool.f || (roomAt(x, z) ? 'oak' : 0)); if (L.fence) for (const [a, b] of PSIDES) if (tool.f && poolAt(x + a, z + b)) delete L.fence[edgeTo(x, z, a, b)]; } buildDone(tool.f ? 'splash' : 'place'); if (tool.f) for (const p of fam()) ev(p, 'pooldug'); if (tool.f && !G.st.pool) { G.st.pool = 1; note('A pool. Put a ladder or steps in, so that people can leave it again', '🏊'); }
  },
};

/* ---------- fences and gates ---------- */
/** a picture of something that is no object: fences, roofs, houses */
const buildThumb = (key, f, r = .85, y = .5) => thumbs[key] || (thumbs[key] = snap(f(), [r * 1.15, y + r * .8, r * 2.2], [0, y, 0]));
/** the cards of a shelf get their pictures one after the other */
const buildLazy = (g, e, key, f, r, y) => { if (thumbs[key]) return; setTimeout(() => { if (!e.isConnected) return; const i = el('img'); i.alt = ''; i.src = buildThumb(key, f, r, y); e.firstChild.replaceWith(i); }, 14 * g.children.length); };
/** the edge of a cell that is nearest to the pointer */
const buildEdge = q => { const x = Math.floor(q[0]), z = Math.floor(q[1]), fx = q[0] - x, fz = q[1] - z; return [[fz, wk('h', x, z)], [1 - fz, wk('h', x, z + 1)], [fx, wk('v', x, z)], [1 - fx, wk('v', x + 1, z)]].sort((a, b) => a[0] - b[0])[0][1]; };
const buildColours = (cols, c, f) => { const s = el('div', 'cols'); cols.forEach((k, i) => { const e = btn('', () => f(i), c === i ? 'on' : ''); e.style.background = bare(k); e.setAttribute('aria-label', 'Colour ' + (i + 1)); s.append(e); }); return s; };
/** why no fence can stand on this edge */
function fenceStop(k) {
  if (L.walls[k]) return 'There is a wall already'; if (!edgeFree(k)) return stairEdge(k) ? 'The stairs need this way' : 'Something is in the way'; const [a, b] = sides(k); if (waterAt(...a) && waterAt(...b)) return 'Not in the water'; if (seen && !solid(...a) && !solid(...b)) return 'There is no floor to stand on';
  if (!seen && L.objs.some(o => isCar(o) && [a, b].some(c => c[1] >= o.z && c[0] >= o.x && c[0] < o.x + foot(o)[0]) && (k[0] === 'h' ? 1 : [a, b].every(c => c[0] >= o.x && c[0] < o.x + foot(o)[0])))) return 'The car needs this way to the street'; return '';
}
const fenceCost = (f, gate) => gate ? FENCES[f].p * 2 + 30 : FENCES[f].p, fenceWorth = f => Math.round(fenceCost(f.k, f.g) * .5);
/** can somebody still come from the street to the front door? */
const buildShut = () => { refreshBlock(); const d = Object.keys(L.walls).filter(k => L.walls[k].t === 1 && +k.split(',')[1] < STOREY).flatMap(k => sides(k)).filter(c => !roomAt(...c)); return d.length > 0 && !findPath(CURB[0], CURB[1], d); };
BUILDERS.fence = {
  n: 'Fences', h: 'Drag along the ground. Then choose “Gate” and click a piece of the fence.', line: 1, fresh: () => ({ k: 'fence', f: 'picket', c: 0 }),
  goods(g) {
    const use = o => { Object.assign(tool, { rm: 0, gate: 0, all: undefined }, o); drawCatalog(); }; for (const k in FENCES) { const F = FENCES[k], e = buildCard(F.n, money(F.p), thumbs['fence' + k] || 'opacity:.2', tool.f === k && !tool.rm, () => use({ f: k, c: tool.f === k ? tool.c : 0 }), F.d); g.append(e); buildLazy(g, e, 'fence' + k, () => { const c = F.cols[0], a = G3(F.p1(c)), p = [-.5, .5].map(x => { const m = G3(F.post(c)); m.position.x = x; return m; }); return G3(a, ...p); }, 1.3, F.h * .5); }
    g.append(buildCard('Take it away', 'half back', 'background:repeating-linear-gradient(90deg,#c65b4c 0 5px,#0000 5px 12px)', !!tool.rm, () => use({ rm: 1 }))); $('#info').textContent = tool.rm ? 'Drag along the fence.' : tool.gate ? 'Click a piece of fence, or any free edge. Click a gate to close it for good.' : `${FENCES[tool.f].d} ${this.h}`;
  },
  bar(t) { if (tool.rm) return; const F = FENCES[tool.f], b2 = btn(icon.build + '<span>Gate</span>', () => { tool.gate = tool.gate ? 0 : 1; drawCatalog(); }, tool.gate ? 'on' : ''); b2.setAttribute('aria-pressed', !!tool.gate); t.append(b2, buildColours(F.cols, tool.c, i => { tool.c = i; drawToolbar(); })); },
  hover(q) {
    const v = vert(q), a = drag || v, one = tool.gate || a[0] === v[0] && a[1] === v[1], ks = tool.gate || tool.rm && one ? [buildEdge(q)] : line(a, v); tool.ks = []; let cst = 0, why = ''; if (!ks.length) { const m = new THREE.Mesh(geo('vtx', () => new THREE.CylinderGeometry(.13, .13, .6, 14)), okM); m.position.set(v[0], .3, v[1]); tileG.add(m); return [0]; }
    for (const k of ks) { const f = L.fence?.[k]; if (tool.rm) { if (f) { tool.ks.push(k); cst -= fenceWorth(f); showEdges([k], 1); } continue; } if (tool.gate && f) { tool.ks.push(k); showEdges([k]); cst += f.g ? 0 : fenceCost(f.k, 1) - fenceWorth(f); continue; } const w = fenceStop(k); if (w) { why = w; showEdges([k], 1); continue; } showEdges([k]); if (f && f.k === tool.f && !!f.g === !!tool.gate && (f.c || 0) === tool.c) continue; tool.ks.push(k); cst += fenceCost(tool.f, tool.gate) - (f ? fenceWorth(f) : 0); }
    if (!one) buildSize = '' + ks.length; return [Math.round(cst), tool.ks.length ? '' : why];
  },
  up(q) {
    const [cst, why] = this.hover(q); if (why) return why; if (!tool.ks.length) return; if (cst > G.money) return 'Not enough money'; const shut = buildShut(); pushUndo(); if (cst) pay(-cst); L.fence ||= {};
    for (const k of tool.ks) { const f = L.fence[k]; if (tool.rm) delete L.fence[k]; else if (tool.gate && f) f.g ? delete f.g : f.g = 1; else L.fence[k] = { k: tool.f, c: tool.c, ...tool.gate ? { g: 1 } : {} }; } if (!Object.keys(L.fence).length) delete L.fence; buildDone(tool.rm ? 'raze' : tool.gate ? 'latch' : 'hammer'); if (!shut && buildShut()) note('Nobody can get from the street to the front door any more. Put a gate in', '🚧');
  },
};
buildHook('drawToolbar', g => { g(); const B2 = mode === 'build' && tool && BUILDERS[tool.k]; if (!B2?.bar) return; const t = $('#tbar'), d = t.lastChild; B2.bar(t); if (d) t.append(d); });

/* ---------- garage doors, columns, arches ---------- */
OPENING.garage = [4, 340];
BUILDERS.garden = {
  n: 'Garage & garden', h: 'A garage door needs two pieces of wall side by side.', own: t => ['column', 'rosearch', 'pergola', 'awning', 'hedge', 'lantern'].includes(t), fresh: () => ({ k: 'garden', f: 0 }),
  goods(g) { GARAGES.forEach(([n, c], i) => { const e = buildCard(n, money(OPENING.garage[1]), thumbs['garage' + i] || `background:${bare(c)}`, tool.k === 'garden' && tool.f === i, () => { if (tool.k !== 'garden') buildUse({ k: 'garden', f: i }); else { tool.f = i; drawCatalog(); } }, 'Garage door'); g.append(e); }); buildThings(g, ['awning', 'column', 'rosearch', 'pergola']); },
  hover(q) {
    const k = nearEdge(q); tool.ks = null; if (!k) return [0]; const [h, x, z] = fenceXZ(k), w = L.walls[k], along = h ? q[0] - x : q[1] - z; if (w.t === 4) { const m = L.walls[garageMate(k)]?.t === 4 ? garageMate(k) : h ? wk('h', x - 1, z) : wk('v', x, z - 1); tool.ks = [k, m]; showEdges(tool.ks, 1); return [-Math.round(OPENING.garage[1] * .8)]; }
    const before = h ? wk('h', x - 1, z) : wk('v', x, z - 1), after = garageMate(k), m = L.walls[along < .5 ? before : after] ? along < .5 ? before : after : L.walls[before] ? before : after, ks = [k, m]; if (!L.walls[m]) { showEdges([k], 1); return [0, 'A garage door needs two pieces of wall side by side']; }
    let why = ''; for (const e of ks) { const ew = L.walls[e]; if (ew.t) why = 'There is a door or a window already'; else if (stairEdge(e)) why = 'The stairs need this way'; else if (seen) why = 'Cars do not climb stairs'; else if (L.objs.some(o => OBJ[o.type].layer === 'wall' && backEdge(o) === e)) why = 'A picture hangs there'; else if (L.objs.some(o => !OBJ[o.type].layer && !isCar(o) && cellsOf(o).some(c => sides(e).some(s => s[0] === c[0] && s[1] === c[1]))) || sides(e).some(c => poolAt(...c))) why = 'Something is in the way'; }
    showEdges(ks, !!why); tool.ks = ks; return [OPENING.garage[1], why];
  },
  up(q) { const [cst, why] = this.hover(q); if (why) return why; if (!tool.ks) return 'Point at a wall'; if (cst > G.money) return 'Not enough money'; pushUndo(); pay(-cst); for (const k of tool.ks) { L.walls[k].t = cst < 0 ? 0 : 4; if (cst > 0 && tool.f) L.walls[k].gd = tool.f; else delete L.walls[k].gd; } buildDone('hammer'); },
};
