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
buildHook('toolDown', (g, px, py) => { const B2 = tool && BUILDERS[tool.k]; if (!B2) return g(px, py); const q = groundAt(px, py); if (!q) return; if (B2.cells) drag = [Math.floor(q[0]), Math.floor(q[1])]; else if (B2.line) drag = vert(q); hoverTool(px, py); });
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
    if (!tool.f) for (const o of poolStuff(l)) { pay(Math.round(OBJ[o.type].p * .8)); removeObj(o); } for (const [x, z] of l) { setFloor(idx(x, z), tool.f || (roomAt(x, z) ? 'oak' : 0)); if (L.fence) for (const [a, b] of PSIDES) if (tool.f && poolAt(x + a, z + b)) delete L.fence[edgeTo(x, z, a, b)]; } buildDone(tool.f ? 'splash' : 'place'); if (tool.f && !G.st.pool) { G.st.pool = 1; note('A pool. Put a ladder or steps in, so that people can leave it again', '🏊'); }
  },
};
