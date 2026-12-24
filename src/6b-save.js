/* ============================================================
   Saving and loading
   ============================================================ */
function serialize() { G.people.forEach(p => { p.crib = p.age === 'baby' && p._on?.o.id || null; }); return JSON.stringify(G, function (k, v) { if (k[0] === '_') return undefined; return v; }); }
function snapshotPeople(s) { const d = JSON.parse(s); d.people.forEach(q => { const p = byId(q.id); if (p?._on?.exit) { q.x = p._on.exit[0] + .5; q.z = p._on.exit[1] + .5; } if (q.age === 'baby' && !q.crib && p?._r) { const k = 1.62 - p._r.P.tall / 2; q.x = p.x - Math.sin(p.face) * k; q.z = p.z - Math.cos(p.face) * k; } }); return JSON.stringify(d); }
const store = { get(k) { try { return localStorage.getItem('littlelives.' + k); } catch (e) { return this.m?.[k] ?? null; } }, set(k, v) { try { localStorage.setItem('littlelives.' + k, v); return true; } catch (e) { (this.m = this.m || {})[k] = v; return false; } }, del(k) { try { localStorage.removeItem('littlelives.' + k); } catch (e) { } if (this.m) delete this.m[k]; } };
let slot = 1;
function saveGame(s = slot) { if (!G) return; const ok = store.set('slot' + s, snapshotPeople(serialize())); store.set('meta' + s, JSON.stringify({ fam: G.fam, day: day() + 1, n: fam().length, money: G.money })); return ok; }
const autosave = () => { if (G && fam().length) saveGame(); };
function loadGame(json) { const d = JSON.parse(json); if (!d || !d.people || !d.lot) throw new Error('That is not a Little Lives save'); clearWorld(); G = d; L = G.lot; startWorld(false); }
addEventListener('beforeunload', autosave); document.addEventListener('visibilitychange', () => { if (document.hidden) autosave(); });
