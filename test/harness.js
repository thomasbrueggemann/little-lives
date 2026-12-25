// paste-in test helpers: window.T.run(days), T.shot info
window.T = {
  err: [], notes: [], acts: {}, veils: [],
  hook() {
    if (this.on) return; this.on = 1; const oe = console.error; console.error = (...a) => { this.err.push(a.map(x => x && x.stack || String(x)).join(' ').slice(0, 500)); oe(...a); };
    const n = note; note = (t, ic, p, b) => { this.notes.push(`d${day() + 1} ${Math.floor(hour())}:${String(Math.floor(G.t % 60)).padStart(2, '0')} ${t}`); n(t, ic, p, b); };
    const e = enqueue; enqueue = (p, a, f) => { if (p.hh) { const k = p.first + ':' + a.n; this.acts[k] = (this.acts[k] || 0) + 1; } e(p, a, f); };
    const d = dialog; dialog = o => { this.veils.push(o.title + ' [' + (o.buttons || []).map(b => b[0]) + ']'); this.open = 1; return d(o); };
  },
  // answers questions after the tick, when the game has finished opening them
  answer() { this.open = 0; for (let i = 0, v; i < 6 && (v = [...document.querySelectorAll('.veil')].pop()); i++) { const b = v.querySelector('.card') || v.querySelector('.row button'); if (!b) break; b.onclick(new MouseEvent('click')); } },
  run(days, every = 360) {
    this.hook(); this.auto = 1; this.notes = []; this.acts = {}; this.err = []; this.veils = []; const t0 = performance.now(), log = []; let nx = G.t; const end = G.t + days * 1440;
    while (G && G.t < end) { tick(.2); if (this.open) this.answer(); if (G && G.t >= nx) { nx += every; log.push(hour().toFixed(0) + 'h ' + fam().map(p => p.first.slice(0, 3) + (p.away ? '(' + p.away.k + ')' : ':' + (p._cur?.a.n || '-') + '/' + p._pose) + ' ' + Object.values(p.needs).map(v => Math.round(v)).join(',') + ' m' + Math.round(p._mood)).join(' | ')); } }
    this.auto = 0; return { ms: Math.round(performance.now() - t0), err: this.err.slice(0, 8), log, notes: this.notes, acts: Object.entries(this.acts).sort((a, b) => b[1] - a[1]).slice(0, 40).map(a => a.join('=')).join('; '), money: G?.money, dialogs: this.veils, mess: G && L.objs.filter(o => OBJ[o.type].layer === 'item').length };
  }
};
T.perf = () => { const gl = renderer.getContext(), px = new Uint8Array(4), fin = () => { renderer.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }, out = {}, was = gfx.q, au = gfx.auto; gfx.auto = false; for (const q of [0, 1, 2, 3]) { gfx.q = q; setupTargets(); for (let i = 0; i < 6; i++) renderFrame(); fin(); const a = performance.now(); for (let i = 0; i < 24; i++) renderFrame(); fin(); out[QUALITY[q].n] = +((performance.now() - a) / 24).toFixed(2); } gfx.q = was; gfx.auto = au; setupTargets(); let n = 0; scene.traverse(o => { if (o.isInstancedMesh) n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 * o.count; }); out.instTris = Math.round(n); out.size = [gfx.w, gfx.h]; return out; };
T.start = async (fam2, house) => { if ([1, 2, 3].every(s => store.get('slot' + s))) throw new Error('all three save places are taken: the game would ask which family makes room, and T.answer() would press “Keep them” for ever. Empty the localStorage of the test browser first'); store.set('seen', '1'); play(() => newGame(JSON.parse(JSON.stringify(fam2 || READY)), house || 'cottage')); for (let i = 0; i < 300 && !(G && G.people?.length && mode !== 'title'); i++) await T.wait(100); await T.wait(1200); T.hook(); };
T.go = (p, x, z) => { stopAll(p); release(p); p.x = x + .5; p.z = z + .5; };
T.wait = ms => new Promise(r => setTimeout(r, ms));
T.cam = (x, z, d, p = .6, y = .4) => { Object.assign(cam, { tx: x, tz: z, tdist: d, tpitch: p, tyaw: y, x, z, dist: d, pitch: p, yaw: y }); };
T.obj = t => L.objs.find(o => o.type === t);
T.ready = async () => { while (!document.querySelector('#busy').hidden || typeof L === 'undefined' || !L) await T.wait(200); await T.wait(300); };
// put someone straight onto furniture and let the activity run
T.put = async (p, act, type, si = 0) => { const o = typeof type === 'string' ? T.obj(type) : type, c = cellsAround(o)[0]; T.go(p, ...c); p.wDay = day(); enqueue(p, objAct(act, o)); };
