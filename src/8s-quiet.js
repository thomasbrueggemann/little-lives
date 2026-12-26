/* While time flies the player sees at once what has to be known or decided. Everything else waits, is told in one line
   as soon as the clock slows down (or at nine in the evening) and can be read in the book under News.
   0 a small thing · 1 daily business · 3 a wish that came true (counted by itself) · 2 has to be seen. What no rule knows has to be seen, so nothing important can get lost. */
const SMALLRE = /^\S+ (?:loves [\w ’-]+|has found a favourite dish|cannot stand this|eats no meat|sighs\.|says that|is having a lively chat|has closed a door|is sleeping on the sofa|opens one eye|is (?:sulking|singing a cushion|flirting with the mailbox|selling old teabags|explaining the universe|dancing with a saucepan)|remembers what floors|drops everything to be silly|feels like pizza|is clearing up\. Nobody|picks up a plate|sits down with the homework|wanted to have a look at that|put a log on|tastes it|tells \S+ (?:with some pride|what still hurts))|have a secret handshake|^At the table \S+ looks|ghost has been tidying up|has thought about it\. The|is standing somewhere else this morning|has grown hair|walks through the garden|^\d+ people |^Forks are standing|pulled out \d+ fork/;
const DAILYRE = /^Food is ready|^Fresh from the oven|reached [\w ]+ level \d+$|finished h(?:er|is) homework$|’s grade is now [ABC]|is home with homework|lift to work is here$|^The school bus is here|^Groceries are on the way|portions of groceries|^Bills paid$|^\S+ earned \$|^New recipe|^Pizza is on its way|^The pizza is here|has a bag of sweets|^Repaired\.|sold an? .+ for \$|brings home \d|came to the party$|came along from work|came home from school with \S+$|is no longer furious|novel is \d+% done$|“The Hedge” has come|has made something worth keeping|this is \S+\. \S+ is pleased/;
let smallLoud = 0, smallAt = -1e9, smallWas = 0; // smallLoud: how many tellers of small things are speaking right now
for (const n of ['selfTell', 'talkLine', 'playSay', 'oddSay', 'laneHear', 'leaflet', 'laneForks', 'petRove', 'gnomeWalks', 'laneOwed', 'treatTime']) if (typeof window[n] === 'function') buildHook(n, (g, ...a) => { smallLoud++; try { return g(...a); } finally { smallLoud--; } });
buildHook('petSay', (g, q, t, ic, loud, bad) => { if (loud || bad) return g(q, t, ic, loud, bad); smallLoud++; try { return g(q, t, ic, loud, bad); } finally { smallLoud--; } });
const WISHRE = /^\S+: .+\. \+(1,)?\d{1,3} points$/; // the great ones are shown at once
const noteRank = (t, bad) => bad ? 2 : smallLoud || SMALLRE.test(t) ? 0 : DAILYRE.test(t) ? 1 : WISHRE.test(t) ? 3 : 2;
/* The same thing about somebody else is not news again for a while: how many days a text rests, no matter whose name is in it.
   First what everybody can see for themselves. Small things rest eight days, small wishes six. What is bad, new or was ordered by the player is always told. */
const RESTS = [[/’s lift to work is here$|^The school bus is here|^Groceries are on the way|^Bills paid$|“The Hedge” has come|^There is money in the tin/, 20], [/writes about you\. It is in the news$|bought a magazine|is on top of the world|^Food is ready|^Fresh from the oven|^New recipe|has eaten the bedside soup/, 8], [/portions of groceries|finished h(?:er|is) homework$|^There are not enough beds/, 6], [/ reached [\w ]+ level [1-3]$| is dropping by$/, 2], [/came to the party$|is well again$/, 1]], said = new Map(); let saidOf = null;
function saidLately(t, r) {
  const n = RESTS.find(e => e[0].test(t))?.[1] ?? [8, 0, 0, 6][r]; if (!n) return false; if (saidOf !== G) { saidOf = G; said.clear(); }
  const names = new Set(G.people.flatMap(p => [p.first, p.last])), k = t.split(/([^\p{L}-]+)/u).map(w => names.has(w) ? '@' : w).join('').replace(/\d[\d,.]*/g, '#'), at = said.get(k); if (at != null && G.t >= at && G.t < at + n * 1440) return true; said.set(k, G.t); return false;
}
/** the player has ordered it, so the player hears how it went */
const noteAsked = p => p?.hh && p._cur && !p._cur.a.auto && p._cur.a.key !== 'commute';
/** tells in one line what has waited */
let smallTold = null;
function tellSmall() {
  const n = G._small || 0; if (!n || !G.small?.length) return; G._small = 0; const l = G.small.slice(0, n), w = l.filter(e => e.r === 3), k = n - w.length, e = w[0] || l.find(e => !e.r) || l[0]; smallAt = G.t;
  smallTold(`${w.length > 1 ? `${w.length} wishes came true. ` : ''}${k > 1 ? `Meanwhile, ${k} small things. ` : ''}${e.t}`, n > 1 ? '🗒️' : e.ic); const f = $('#toasts').firstChild; if (n > 1 && f) f.onclick = () => { f.remove(); dialog({ ic: '🗒️', title: 'Small things', body: smallList(), buttons: [['Close', NIL]] }); };
}
function smallList() { const b = el('div'); for (const e of G.small || []) b.append(el('div', 'mem', `<i>${e.ic}</i><span>${esc(e.t)}</span><small>Day ${Math.floor(e.at / 1440) + 1} · ${String(Math.floor(e.at % 1440 / 60)).padStart(2, '0')}:${String(Math.floor(e.at % 60)).padStart(2, '0')}</small>`)); return b; }
buildHook('note', (g, t, ic = '💬', p, bad) => {
  smallTold = g; const r = noteRank(t, bad); if (G && mode === 'live' && !bad && !(r ? noteAsked(p) : fam().some(noteAsked)) && saidLately(t, r)) { if (!r && p?.hh && !p.away) bubble(p, ic); return; } if (!G || mode !== 'live' || r === 2 || !film && speed < 2 || r === 1 && noteAsked(p) || !film && speed === 2 && (r === 3 || G.t - smallAt > (r ? 150 : 360))) { if (r < 2 && G) smallAt = G.t; return g(t, ic, p, bad); }
  const l = G.small || (G.small = []); l.unshift({ t, ic, r, at: Math.round(G.t) }); l.length = Math.min(l.length, 40); G._small = Math.min(l.length, (G._small || 0) + 1); if (!r && p?.hh && !p.away) bubble(p, ic);
});
listen('updateUI', () => { if (mode !== 'live' || film) return; if (speed > 1) smallWas = 1; else if (smallWas && !modal && !$('#toasts .bad')) { smallWas = 0; tellSmall(); } });
listen('hourly', () => { if (hour() >= 21 && hour() < 22 && speed > 1) tellSmall(); });
