/* ============================================================
   Small repairs: clearing up survives a saved game, somebody says when the car
   has gone without them, a third place at the toy box, the headteacher keeps
   the appointment, and the map has room for fourteen houses.
   ============================================================ */
/* the plate is in the hand and the table is clear: the order goes on at the sink */
{ const f = ACTS.clean.gen; ACTS.clean.gen = function* (p, o, x, a) { const g = f(p, o, x, a); try { for (let r = g.next(); !r.done; r = g.next(yield r.value)) if (p._carry === 'plate' && a) a.save = ['washup']; } finally { g.return(); } }; }
RESUME.washup = () => ({ n: 'Clean up', ic: '🧹', key: 'clean', save: ['washup'], gen: function* (p) { p._carry = 'plate'; yield* washUp(p); p._carry = null; } });

/* gone without them. p._due: should have left today, p._missed: already said */
function mendMissed() {
  if (G.out) return; const h = hour(), D = day();
  for (const p of fam()) {
    const work = p.job && workday(p), school = !work && schoolAge(p) && isSchoolDay(); if (!work && !school) continue;
    const s = work ? jobH(p)[0] : 8, went = () => (work ? p.jBack : p.back) === D || p.away && p.away.k !== 'home' || [p._cur?.a, ...p._q].some(a => a && a.key === 'commute');
    if (h >= s - .7 && h < s + .4) { if (!went()) p._due = D; }
    else if (p._due === D && h >= s + 1.1 && p._missed !== D) { p._missed = D; if (!went() && !p.away) note(work ? `${p.first} missed the lift to work. No wages today, and a look from the boss tomorrow` : `The school bus left without ${p.first}`, work ? JOBS[p.job.t].ic : '🚌', p, 1); }
  }
}
{ const f = everyMinute; everyMinute = function () { f(); mendMissed(); }; }

/* toy box against a wall: whoever would stand in the wall takes another side or a corner */
{ const f = standCell; standCell = function (o, s) {
  const c = f(o, s); if (o.type !== 'toybox' || openCell(o, c)) return c;
  const l = OBJ.toybox.slots, used = l.filter(q => q !== s).map(q => slotCell(o, q)), free = q => !used.some(u => u[0] === q[0] && u[1] === q[1]);
  return cellsAround(o).find(q => openCell(o, q) && free(q)) || [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, b]) => [o.x + a, o.z + b]).find(([x, z]) => walkable(x, z) && free([x, z]) && openCell(o, [x, o.z]) && openCell(o, [o.x, z])) || c;
}; }
{ const f = openCell; openCell = function (o, c) { return o.type === 'toybox' && c[0] !== o.x && c[1] !== o.z ? walkable(...c) && !L.walls[edgeTo(o.x, o.z, c[0] - o.x, 0)] && !L.walls[edgeTo(o.x, o.z, 0, c[1] - o.z)] : f(o, c); }; }

/* the appointment with the headteacher belongs to the household */
Object.assign(HF, { school: null, schoolNo: 0 });
{ const f = switchHome; switchHome = function (id) { const was = G.home; f(id); if (G.home !== was && G.school) G.school = { host: G.school.host, t: Math.max(G.school.t, (day() + (hour() < 16 ? 0 : 1)) * 1440 + 17 * 60) }; }; }

/* the map has THOMES places: somebody nobody knows moves away before a fifteenth house */
function mendRoom() {
  if (G.homes.length < THOMES) return; const known = h => membersOf(h).reduce((s, q) => s + fam().reduce((t, p) => t + (p.rel[q.id]?.met ? 1 + Math.abs(p.rel[q.id].l) : 0) + (kin(p, q) ? 500 : 0), 0), 0);
  const h = G.homes.filter(h => h.id !== G.home && !h.played).sort((a, b) => known(a) - known(b))[0]; if (!h) return;
  const l = membersOf(h); for (const q of l) { q.hh = false; q.hid = -1; q.far = 1; if (!q.away) goHome(q); } G.homes = G.homes.filter(o => o !== h); news(`The ${h.n} family moved away`, '🚚');
}
{ const f = addHome; addHome = function (n, people, st) { mendRoom(); for (const p of people) delete p.far; return f(n, people, st); }; } // whoever gets a new home here does not go away with the old one
