/* "Look after …" in the menus: one choice on the patient or on the helper. The rules are in 6y-care.js */
/** somebody in the house who can, the best liked first */
const nursHelper = p => present().filter(q => q.hh && q !== p && big(q) && q.age !== 'child' && !q.brk && !(unwell(q) && sev(q) > .5)).sort((a, b) => (dueSoon(a) ? 1 : 0) - (dueSoon(b) ? 1 : 0) || rel(p, b).l - rel(p, a).l)[0];
function nursMenu(p, q) {
  if (!q.ill?.on || little(q) || q.ill.k === 'hic' || !big(p) || p.svc || p.ghost || q.ghost || q.svc) return [];
  const it = [], add = (n, ic, f) => it.push({ n, ic, f });
  if (p !== q) {
    if (p.age !== 'child') nursHas(p, q) ? add(`Stop looking after ${q.first}`, '✋', () => { nursStop(p, q); note(`${p.first} hands back the thermometer`, '✋', p); }) : add(`Look after ${q.first}`, '💞', () => nursStart(p, q));
  } else {
    const c = nursFor(q), h = !c && nursHelper(q), f = !c && !h && nursFriend(q);
    if (h) add(`Ask ${h.first} to look after me`, '💞', () => nursStart(h, q));
    if (f) add(`Ask ${f.first} to come and look after me`, '💞', () => nursCall(q, f));
    if (c && c !== q) add(`Tell ${c.first} that is enough nursing`, '✋', () => { nursStop(c, q); note(`${c.first} hands back the thermometer`, '✋', c); });
    if (!c && !h) add('Look after myself', '🛌', () => nursStart(q, q));
    if (q.ill.bed) add('Get up again', '🚶', () => { nursUp(q); note(`${q.first} is up, against all advice`, '🚶', q); });
  }
  return it;
}
{ const f = illGroup; illGroup = function (p, q) {
  if (p === q || q.ill?.on) { const l = f(p, q); if (l.length && p !== q) l[0].n = 'One thing at a time'; return [...nursMenu(p, q), ...l]; }
  /* the patient clicks on somebody healthy */
  if (p.ill?.on && !little(p) && p.ill.k !== 'hic' && big(q) && q.age !== 'child' && !q.svc && !q.ghost && !q.away && !nursHas(q, p)) return [{ n: `Ask ${q.first} to look after me`, ic: '💞', f: () => q.hh ? nursStart(q, p) : nursCall(p, q) }];
  return f(p, q);
}; }
