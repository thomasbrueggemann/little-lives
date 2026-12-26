/* ============================================================
   What is being carried when the game is saved. A harvest on its way to
   the fridge or a cake on its way to the table is in no list of the save.
   So the activity notes what it has just taken, and after loading that is
   back where it came from and the activity starts again.
   ============================================================ */
const CARRIES = { pickveg: ['g', 'w', 'k'], pickfruit: ['g', 'pk'], takeout: ['oven'], helpself: ['n'], leftovers: [] }; // key: what changes at the thing it is taken from; what is put away counts as in the fridge at once
const leftSum = () => FG().left.reduce((n, e) => n + e.n, 0);
/** the box in the fridge that has just become lighter */
const leftFrom = was => { const e = was.find(e => !(FG().left.find(f => f.i === e.i && f.d === e.d && f.q === e.q)?.n >= e.n)); return e && { i: e.i, q: e.q, d: e.d }; };
for (const k in CARRIES) {
  const g = ACTS[k].gen, F = CARRIES[k], fridge = k === 'leftovers';
  ACTS[k].gen = function* (p, o, x, A = {}) {
    const it = g(p, o, x, A), step = dt => {
      if (mine || A.save) return it.next(dt); const was = fridge ? FG().left.map(e => ({ ...e })) : plain(o), n = leftSum(), r = it.next(dt);
      const took = fridge ? leftSum() < n && leftFrom(was) : !L.objs.includes(o) || F.some(f => JSON.stringify(plain(o[f])) !== JSON.stringify(was[f])); if (took && !A.save) mine = A.save = ['putback', k, o.id, fridge ? took : was, A.auto ? 1 : 0]; return r;
    }; let mine = null, r = step(); try { while (!r.done) { if (mine && /eat/.test(p._pose)) { if (A.save === mine) A.save = null; } const dt = yield r.value; r = step(dt); } } finally { if (!r.done) it.return(); }
  };
}
RESUME.putback = (p, k, id, was, au) => {
  let o = objById(id);
  if (k === 'leftovers') { const l = FG().left, e = l.find(e => e.i === was.i && e.d === was.d && e.q === was.q); e ? e.n++ : l.push({ ...was, n: 1 }); }
  else if (!o) { const { id: i, type, x, z, r, c, ...rest } = was; o = addObj(type, x, z, r, c, rest); lotVer++; }
  else { for (const f of CARRIES[k]) if (was[f] === undefined) delete o[f]; else o[f] = was[f]; if (OBJ[o.type].cat === 'garden' || o.g != null) vegShow(o); else meshObj(o); }
  return o && ACTS[k].ok(p, o) ? objAct(k, o, !!au) : null;
};
