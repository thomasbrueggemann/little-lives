'use strict'; // stays first: it covers all the scripts that are joined behind it
/* ============================================================
   Languages

   English is the source: it stands in the code, in G and in saved families.
   Other languages replace it where it is shown. While German is chosen, every
   text that enters the page is looked up in 0b-de.js, and the English one is
   kept, so switching works at once and in both directions. What has no
   translation stays English.

   People and families: names are never translated. Where a name stands alone,
   add its place to NAME_AT below, or put translate="no" on the element.
   Before code compares a text that it reads back from the page, it asks
   Lang.en(element, attribute) for the English original.
   ============================================================ */
const Lang = (() => {
  const ALL = { de: 'Deutsch', en: 'English' }, ATTR = ['title', 'aria-label', 'placeholder', 'alt'], ATTRS = ATTR.map(a => `[${a}]`).join();
  const NAME_AT = '.face span,.pf span,.pf small,#pname b,.relc b,.home small,.fam button:not(.add),.faces img';
  let id = 'en', D = null; const TOUCH = matchMedia('(hover: none) and (pointer: coarse)').matches; // a finger taps, it does not click
  const kept = new WeakMap(), done = new Map(); // node or element → its English and German texts · English text → German

  /* ---------- reading the list of translations ---------- */
  const SLOT = {
    p: '(.{1,40}?)', P: '(.{1,240}?)', f: '(.{1,40}?)', n: '(\\d[\\d,.]*)', $: '([+−-]?\\$-?\\d[\\d,]*)', c: '(\\d{1,2}:\\d\\d)',
    h: '([Hh]e|[Ss]he|him|his|her)', a: '(an?)', o: '(.{2,48}?)', O: '(.{2,240}?)', t: '(.+?)', x: '(.+?)',
  };
  const KIND = { q: 'p', r: 'p', m: 'n', k: 'n', d: 'c', u: 't', v: 't', y: 'x' }, kind = s => KIND[s[0]] || s[0];
  const rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), low = s => s.toLowerCase(), up = s => s && s[0].toUpperCase() + s.slice(1);
  function read(text) {
    const d = { is: new Map(), low: new Map(), at: new Map(), nouns: new Map(), pats: [], html: new Map() };
    for (const line of text.split('\n')) {
      const i = line.indexOf(' = '); if (i < 0 || line[0] === '#') continue; let k = line.slice(0, i).trim(), at = ''; const v = line.slice(i + 3).trim();
      if (k[0] === '@') { const m = /^(der|die|das) (.*)$/.exec(v); const o = { g: 'mfn'['der die das'.indexOf(m[1]) / 4], n: m[2] }, w = low(k.slice(1)); d.nouns.set(w, o); if (/^the /.test(w) && !d.nouns.has(w.slice(4))) d.nouns.set(w.slice(4), o); continue; } // "The paper whale" is "paper whale" inside a sentence
      if (k[0] === '[') { const e = k.indexOf('] '); at = k.slice(1, e); k = k.slice(e + 2); }
      if (/<\w/.test(k)) d.html.set(k, v);
      else if (/\{.\d?\}/.test(k)) { const slots = [], lits = k.split(/\{.\d?\}/); let n = 0; const re = '^' + k.replace(/\{(.\d?)\}|[^{]+/g, (m, s) => s ? (slots.push(s), SLOT[kind(s)]) : rx(m)) + '$'; for (const l of lits) n += l.length; d.pats.push({ k, v, at, slots, n, lit: lits.sort((a, b) => b.length - a.length)[0], ll: low(lits[0]), re: new RegExp(re, 'u'), ri: new RegExp(re, 'iu') }); }
      else if (at) d.at.set(k, [...(d.at.get(k) || []), [at, v]]); else { d.is.set(k, v); if (!d.low.has(low(k))) d.low.set(low(k), v); }
    }
    d.pats.sort((a, b) => !!b.at - !!a.at || b.n - a.n); d.pat1 = d.pats.filter(p => p.at); d.pats = d.pats.filter(p => !p.at);
    const words = p => /\p{L}/u.test(p.k.replace(/\{.\d?\}/g, '')); d.vague = d.pats.filter(p => !words(p) && (p.vague = true)); d.pats = d.pats.filter(words); return d; // "{t}, {u}" fits nearly everything, so it comes last
  }

  /* ---------- who is who: a name decides between er and sie ---------- */
  let folk = null, folkOf = '';
  const drafts = () => typeof cas === 'object' && cas ? cas.m : [], names = l => l.map(p => p.first + p.last + p.g).join();
  function people() {
    if (folk) return folk; const c = drafts(); folk = new Map();
    const add = p => { if (!p.first) return; for (const n of [p.first, p.first + ' ' + p.last]) if (!folk.has(low(n))) folk.set(low(n), { n, g: p.g }); };
    c.forEach(p => add({ ...p, last: cas.name })); if (G) { fam().forEach(add); G.people.forEach(add); Object.values(G.tree || {}).forEach(add); } return folk;
  }
  const person = (s, any) => people().get(low(s)) || (any && s.split(' ').every(w => /^[\p{Lu}\p{N}]/u.test(w)) ? { n: s, g: NAMES.f.includes(s.split(' ')[0]) ? 'f' : 'm' } : null);
  /** whom is this about, when the text itself names nobody? */
  function sex(node) {
    const e = node?.nodeType === 3 ? node.parentElement : node, b = e?.closest('.relc,.fam button,.dlg,#cas'); let p;
    if (b?.matches('.relc')) p = person(b.querySelector('b')?.textContent.replace(/[^\p{L}\p{N}'’.-]+$/u, '') || '');
    else if (b?.matches('.fam button')) p = person(b.firstChild.data || '');
    else if (b?.matches('.dlg') && G) { const t = Lang.en(b, 'aria-label') || ''; p = fam().find(p => t.includes(p.first)); }
    else if (b && typeof cas === 'object' && cas) p = cas.m[cas.i];
    return (p || (G && selP()))?.g || 'm';
  }

  /* ---------- translating one text ---------- */
  const ART = { der: ['der', 'die', 'das'], den: ['den', 'die', 'das'], dem: ['dem', 'der', 'dem'], ein: ['ein', 'eine', 'ein'], einen: ['einen', 'eine', 'ein'], in: ['in den', 'in die', 'ins'], im: ['im', 'in der', 'im'], zum: ['zum', 'zur', 'zum'] };
  const figures = s => s.replace(/([+−-]?)\$(-?)(\d+(?:,\d{3})*)/g, (m, a, b, n) => (b ? '−' : a) + n + '\u00a0$').replace(/(?<![\d.,])\d+\.\d(?![\d.])|\d{1,3}(?:,\d{3})+(?!\d)/g, n => n.includes('.') ? n.replace('.', ',') : n.replace(/,/g, '.')).replace(/ …/g, '\u00a0…').replace(/(\d) %/g, '$1\u00a0%');
  /** long German words that narrow cards would break as "Kaffeema-schine", or not at all: here they break at the seam. First a list, then a rule: the last noun of a compound, the first half of a verb. Only for text on the page, a name that is compared stays as it is */
  const SEAMS = new Map('Dreibein-hocker Planeten-mobile Strand-hütten-schrank Modell-eisenbahn Milch-schränkchen Spitzen-gardine Doppel-kocher Doppel-podest Espresso-ecke Bilderbuch-ecke Lieblings-ecke Lieblings-essen Lieblings-lied Schwarz-hahn-spüle Wasch-becken Hüpf-kästchen Munter-macher Wolken-bettchen Fisch-grät-parkett Teak-vertäfelung Deckel-schalung Schiefer-fassade Orange-farben Drüber-gekämmt hoch-gesteckt Schlaf-anzug-oberteil Kapuzen-pulli Schul-projekt Bade-zimmer-spiegel Hampel-männer Haushalts-tipps Wasser-rutsche Becher-glas-spüler Haus-aufgaben-computer Haus-aufgaben Zuckerwatte-stand Goldfisch-glas Gold-kehlchen Nimmer-müd Schwimm-reifen Geheimrats-ecken Namens-schild Gummi-stiefel Luft-matratze Garten-zwerg Weihnachts-schmuck Stereo-anlage Konzert-plakat Messing-tulpe Ritter-rüstung Tee-tischchen Stadt-rundfahrt-bus Wahrsage-zelt Urzeit-skelett Riesen-kürbis Samt-radieschen Kupfer-löffel Pfennig-markt Frühstücks-brötchen Ofen-kartoffeln Fisch-stäbchen Kohl-rouladen Brat-hähnchen Kicher-erbsen-bällchen Gewürz-plätzchen Frucht-cocktail Friedens-keks Lungen-entzündung Lebens-wunsch Lebens-mittel-vergiftung Lebens-mittel Lebens-abschnitt Heirats-antrag Liebes-gedicht Eintritts-karten Künstler-seelen Tauben-züchter-verein Gerichts-vollzieher Schlaf-wandeln Schlitt-schuh Wett-schwimmen Wett-rutschen Wasser-bomben Wasser-ballett Zungen-brecher Erfinder-preis Dienst-vorschrift Büro-klammer-sortierer Kranken-wagen-fahrer Straf-zettel-schreiber Flucht-rad-fahrer Fahrkarten-knipser General-postmeister Nachrichten-sprecher Hecken-bildhauer Schlüssel-loch-putzer Staats-bürgerschaft Sommer-sprossen Freund-schaften Sammel-stücken Laternen-kirmes Gesprächs-thema Ergebnis-tabelle Recht-schreibung Reparatur-tipps Wangen-knochen Unter-schreiben Ent-schuldigung Durch-gestrichen Veröffent-lichen zweiund-sechzig Straßen-musiker Straßen-musik Teewagen-schieber Kartoffel-schäler Abteilungs-leiter Geschäfte-macher Vorstands-mitglied Geschäfts-führer Schnell-zeichner Bilderbuch-maler Ausstellungs-macher Museums-direktor Handtuch-träger Mannschafts-kapitän Vereins-präsident Schreibtisch-polizist Haupt-kommissar Polizei-präsident Vize-bürger-meister Ausschuss-vorsitzende Hochzeits-sänger Background-sänger Schmiere-steher Schloss-knacker Schlüssel-kopierer Fahrkarten-locher Bahnhofs-vorsteher Fahrplan-macher Eisenbahn-baron Verkehrs-melder Programm-macher Sägemehl-harker Elefanten-wäscher Jahreszeiten-topf Kinder-zeichnung Landschafts-gemälde Gewächshaus-pflanze'.split(' ').map(w => [w.replace(/-/g, ''), w.replace(/-/g, '\u00ad')])), seamed = new RegExp([...SEAMS.keys()].join('|'), 'g');
  const LAST = /(?<=\p{L}{3})(?=(?:schreibtisch|unterschrank|hängeschrank|kühlschrank|versammlung|wettbewerb|geschichte|couchtisch|doppelbett|abzeichen|schindeln|stehlampe|schublade|gespräche|wandlampe|lamellen|schwänze|abdrücke|strahlen|walmdach|scheitel|fernrohr|scheuche|werkbank|latschen|leuchter|streifen|schalter|körbchen|maschine|pflaster|schaukel|muffins|porträt|fliesen|automat|gemälde|schrank|spiegel|bretter|flocken|scheibe|schwanz|gericht|ständer|laterne|pflanze|leuchte|spieler|brunnen|teppich|parkett|schnitt|vorhang|schwarm|strauch|platte|kasten|stapel|schlag|tasche|klappe|globus|gerüst|beeren|karten|muster|schuhe|sessel|kaktus|treppe|karren|schiff|dielen|kerzen|schirm|braten|rezept|statue|mosaik|haufen|tümpel|strauß|spüler|kuchen|zimmer|rennen|felder|stange|feier|stuhl|torte|album|suppe|lampe|pferd|truhe|puppe|spiel|leine|tafel|decke|tisch|kette|radio|wanne|spüle|bühne|hütte|palme|party|jacke|mauer|bogen|liege|seide|krone|wiege|regal|wagen|kleid|anzug|draht|feder|mütze|brief|kiste|jahre|netz|dach|korb|sofa|bord|bild|pult|zaun|buch|kost|hose|bett|haus|baum|bank|wand)(?:e|n|en|s|es|er|ern|in)?$)/gu, FIRST = /^(zusammen|herum|hindurch|drunter|hinunter|hinüber|hinterher|hinauf|hinaus|hinein|hinweg|herunter|herüber|heraus|herein|umher|vorbei|daneben|zurück|weiter|wieder)(?=\p{L}{5})/iu;
  const seams = (s, min = 11) => !/\p{L}{11}/u.test(s) ? s : s.replace(/\p{L}{11,}/gu, w => { if (w.length < min) return w; const v = w.replace(seamed, p => SEAMS.get(p)); return v !== w ? v : (/^(?!Automat|Theoret|Abkl|Wegsch)\p{Lu}/u.test(w) ? w.replace(LAST, '\u00ad') : w).replace(FIRST, '$1\u00ad'); });
  const room = e => e?.closest('.good,.tiles') ? 11 : e?.closest('.want') ? 12 : 15; // the shortest word that does not fit there: a word with a line of its own to go to stays whole
  const two = (v, g) => { const i = v.indexOf('|'); return i < 0 || /\{[^}]*$/.test(v.slice(0, i)) ? v : (uses = 1, g === 'f' ? v.slice(v.lastIndexOf('|') + 1) : v.slice(0, i)); }; // "Koch|Köchin"
  let uses = 0, gaps = [], lost = new Set(); // did the answer depend on the person · parts without a translation · what was already looked for in vain
  /** "das Schwarze Brett" is "Schwarzes Brett" on a label and "dem Schwarzen Brett" in a sentence: the end of a first word that is an adjective */
  const bend = (o, f) => o.n.replace(/^(\p{Ll}+|\p{Lu}\p{Ll}+)e (?=\p{Lu})/u, (m, a) => a + (!f || f === 'ein' ? { m: 'er', f: 'e', n: 'es' }[o.g] : f === 'einen' && o.g === 'n' ? 'es' : /^(dem|im|zum)$/.test(f) || o.g === 'm' && f !== 'der' ? 'en' : 'e') + ' ');
  const noun = (o, form) => { if (!form) return bend(o); const a = ART[low(form)]['mfn'.indexOf(o.g)]; return (form[0] === up(form[0]) ? up(a) : a) + ' ' + bend(o, low(form)); };
  const list = (s, f) => { const l = s.split(/, | and | & /).map(f); return l.includes(null) ? null : l.length > 1 ? l.slice(0, -1).join(', ') + ' und ' + l.at(-1) : l[0]; };
  /** fills a German sentence with what an English pattern has caught. {x} is a name or a figure, never the beginning of a sentence ("The horse has" moved out) */
  function fill(p, m, g, any) {
    const V = {}; for (const [i, s] of p.slots.entries()) { const r = m[i + 1], t = kind(s); let v = r;
      if (t === 'p') { v = person(r, any); if (!v) return null; if (s[0] === 'p') g = v.g; } if (t === 'f' && p.vague && !(G && (G.fam === r || G.homes?.some(h => h.n === r)))) return null; if (t === 'P') { v = list(r, n => person(n, any)?.n ?? null); if (!v) return null; }
      if (t === 'x' && /[^.][.!?] \p{Lu}|^(?:The|An?|It|Not|Nobody) \p{Ll}/u.test(r)) return null; if (t === 'o') { v = D.nouns.get(low(r)); if (!v) return null; } if (t === 'h') v = { g: /^(she|her)$/i.test(r) ? 'f' : 'm' }; if (t === 'O') { v = list(r, n => { const o = D.nouns.get(low(n)); return o ? n[0] === up(n[0]) ? up(noun(o)) : noun(o) : null; }); if (!v) return null; } V[s] = v; }
    for (const s of p.slots) if (kind(s) === 't') { let v = find(V[s], g, 1); if (v == null) { if (!any || p.n < 6) return null; gaps.push(V[s]); v = V[s]; } V[s] = v; }
    const de = two(p.v, g).replace(/\{(?:([\w$]\d?)(?:\.(\w+))?)?(?:\?([^|}]*)\|([^}]*))?\}/g, (_, s, form, a, b) => {
      if (a != null) { if (!s) uses = 1; const v = s ? V[s] : { g }; return typeof v === 'string' ? (v === '1' ? a : b) : v.g === 'f' ? b : a; } const v = V[s];
      if (kind(s) === 'p') return form === 's' ? v.n + (/([sßxz]|ce)$/i.test(v.n) ? '’' : 's') : v.n; if (kind(s) === 'o') return noun(v, form); return form === 'low' ? low(v[0]) + v.slice(1) : v;
    }); return /^\{[tuvoO]\}/.test(p.v) && m[0][0] !== low(m[0][0]) ? up(de) : de; // "A scarf ($18)" is "Ein Schal", not "ein Schal"
  }
  let wide = false; // has the last answer put a whole sentence into one slot? Then the text is better taken apart at the full stop
  const tryAll = (l, s, g, any, i) => { const sl = i && low(s); for (const p of l) { if (i ? !sl.includes(p.ll) : !s.includes(p.lit)) continue; const m = (i ? p.ri : p.re).exec(s), v = m && fill(p, m, g, any); if (v != null) { wide = p.slots.some((s, i) => kind(s) === 't' && /[^.][.!?] (?=\p{Lu})/u.test(m[i + 1])); return v; } } return null; };
  const EDGE = '[\\s\\uFE0F\\u200D•›✓○▶❚+−–★♥☆\\p{Extended_Pictographic}\\u{1F1E6}-\\u{1F1FF}]*', edge = new RegExp(`^(${EDGE})(.*?)(${EDGE})$`, 'su');
  /** the German for s, or null. inner: s is a part of something bigger */
  function find(s, g, inner) {
    if (!/\p{L}/u.test(s)) return s; if (lost.has(!!inner + s)) return null; let v = D.is.get(s); if (v != null) return two(v, g); if ((v = D.nouns.get(low(s)))) return s[0] === up(s[0]) ? up(noun(v)) : noun(v);
    const all = tryAll(D.pats, s, g); if (all != null && !wide) return all; const e = edge.exec(s); if (e && (e[1] || e[3])) { v = find(e[2], g, 1); if (v != null) return e[1] + v + e[3]; }
    if (/[^.]\.$/.test(s) && (v = find(s.slice(0, -1), g, 1)) != null) return v + (/[.!?…]$/.test(v) ? '' : '.');
    if (s.includes(' · ')) { const l = s.split(' · ').map(x => find(x, g, 1)); if (!l.includes(null)) return l.join(' · '); }
    for (const c of [...s.matchAll(/[.!?”…] (?=\S)/gu)].reverse()) { const a = find(s.slice(0, c.index + 1), g, 1), b = a != null && find(s.slice(c.index + 2), g, 1); if (a != null && b != null) return a + ' ' + b; }
    if (all != null) return all;
    if ((v = tryAll(D.vague, s, g)) != null) return v; if (inner) { if ((v = D.low.get(low(s))) != null) return two(v, g); if ((v = tryAll(D.pats, s, g, 0, 1)) != null) return v; } lost.add(!!inner + s); return null;
  }
  /** animals are called what they are called: a dog named Olive is not olive green, and a line about it says Olive too */
  const petFolk = () => !G ? [] : [...(G.pets || []), ...(petToday.l || []), ...(G.petstray?.q ? [G.petstray.q] : [])].map(q => q.name);
  function look(s, g) { gaps = []; uses = 0; lost.clear(); const pet = petFolk().find(n => s === n || s.startsWith(n + ', ') && !/[.,!?“”]/.test(s.slice(n.length + 2))); if (pet === s) return { v: s, uses, gaps }; let v = pet ? pet + ', ' + (find(s.slice(pet.length + 2), g, 1) ?? s.slice(pet.length + 2)) : find(s, g); if (v == null && !person(s.replace(/[\s\uFE0F\p{Extended_Pictographic}]+$/u, ''))) { v = tryAll(D.pats, s, g, 1) ?? tryAll(D.vague, s, g, 1); if (v == null) gaps = [s]; } return { v: v == null ? s : figures(v), uses, gaps }; }
  /** what node shall show instead of the English text s */
  function say(s, node) {
    if (!/[\p{L}$]|\d[.,]\d/u.test(s)) return s; if (id === 'en') return s.replace(/\b([Cc])lick\b(?! from)/g, (m, c) => c === 'C' ? 'Tap' : 'tap'); const c = s.trim(), e = node.nodeType === 3 ? node.parentElement : node, now = (G ? names(G.people) + petFolk() : '') + '/' + names(drafts()); if (now !== folkOf || done.size > 5000) { done.clear(); folk = null; folkOf = now; }
    if (e?.closest('[translate=no]') || e?.matches(NAME_AT) && !(node === e && e.matches('button'))) return s;
    if (e?.matches('.ptitle') && e.parentElement?.querySelector('.hub img') || e?.matches('.pitem') && e.firstElementChild?.textContent === '👤') { if (person(c)) return s; } // a person's own menu, or a list of people
    let r; const put = v => s.replace(c, () => v); if (e?.matches('.act span')) { const i = c.indexOf(' · '); if (i > 0) return s.replace(c.slice(0, i), say(c.slice(0, i), document.body)); }
    const here = D.at.get(c)?.find(([q]) => e?.closest(q)); if (here) return put(two(here[1], sex(node))); for (const p of D.pat1) if (c.includes(p.lit) && e?.closest(p.at)) { const m = p.re.exec(c), v = m && fill(p, m, 'm'); if (v != null) return put(figures(v)); }
    r = done.get(c); if (!r) done.set(c, r = look(c, 'm')); if (r.uses) { const g = sex(node); if (g !== 'm') { r = done.get(g + '\n' + c); if (!r) done.set(g + '\n' + c, r = look(c, g)); } }
    if (api.spy && node.isConnected) api.spy(c, r.v, r.gaps, e); return put(r.v);
  }

  /* ---------- the page ---------- */
  function text(n) { const k = kept.get(n), en = k && k.de === n.data ? k.en : n.data; if (kept.get(n.parentElement?.closest('p'))?.html) return; let de = say(en, n); if (de !== en) { if (id === 'de') de = seams(de, room(n.parentElement)); kept.set(n, { en, de }); } else kept.delete(n); if (n.data !== de) n.data = de; }
  function attr(e, a) { const now = e.getAttribute(a); if (!now) return; const k = kept.get(e) || {}, en = k[a]?.de === now ? k[a].en : now, de = say(en, e); if (de !== en) { k[a] = { en, de }; kept.set(e, k); } if (de !== now) e.setAttribute(a, de); }
  /** a paragraph with bold words or keys in it is one text */
  function para(p) { const now = p.innerHTML, k = kept.get(p)?.html, en = k?.de === now ? k.en : now, de = id === 'en' ? null : D.html.get(en); if (de == null) return; if (now !== de) p.innerHTML = de; kept.set(p, { ...kept.get(p), html: { en, de: p.innerHTML } }); }
  const each = (root, q, f) => { if (root.matches(q)) f(root); root.querySelectorAll(q).forEach(f); };
  /** shows root and everything in it in the chosen language */
  function show(root) {
    if (id === 'en' ? !TOUCH : !D) return; if (root.nodeType === 3) { if (!/^(SCRIPT|STYLE|TEXTAREA)$/.test(root.parentElement?.tagName)) text(root); return; } if (root.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA|svg|IMG|CANVAS)$/.test(root.tagName) && !root.matches(ATTRS)) return;
    each(root, 'p', p => { if (p.firstElementChild) para(p); }); const w = document.createTreeWalker(root, 4); let n; while ((n = w.nextNode())) if (/\S/.test(n.data) && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentElement.tagName)) text(n); each(root, ATTRS, e => ATTR.forEach(a => attr(e, a)));
  }
  function english(root) {
    each(root, '*', e => { const k = kept.get(e); if (!k) return; for (const a of ATTR) if (k[a] && e.getAttribute(a) === k[a].de) e.setAttribute(a, k[a].en); if (k.html && e.innerHTML === k.html.de) e.innerHTML = k.html.en; kept.delete(e); });
    const w = document.createTreeWalker(root, 4); let n; while ((n = w.nextNode())) { const k = kept.get(n); if (k?.de === n.data) n.data = k.en; kept.delete(n); }
  }
  const eye = new MutationObserver(l => { for (const r of l) { if (r.type === 'childList') { for (const n of r.addedNodes) if (n.isConnected) show(n); } else if (r.type === 'attributes') attr(r.target, r.attributeName); else if (r.target.isConnected) show(r.target); } eye.takeRecords(); });
  function turn(to) {
    if (!ALL[to]) return; if (id !== 'en' || TOUCH) { eye.disconnect(); english(document.body); } id = to; document.documentElement.lang = to; if (to !== 'en' || TOUCH) { if (to !== 'en' && !D) { let s = [DE, ...DE_MORE].join('\n'); if (TOUCH) s = s.replace(/\bKlick\b/g, 'Tipp').replace(/\bklick\b/g, 'tipp').replace(/anklicken/g, 'antippen').replace(/ klicken/g, ' tippen'); D = read(s); } show(document.body); eye.observe(document.body, { childList: true, characterData: true, attributes: true, attributeFilter: ATTR, subtree: true }); }
    document.querySelectorAll('.lang button').forEach(b => { b.classList.toggle('on', b.lang === to); b.setAttribute('aria-pressed', b.lang === to); });
  }
  /** the player's choice, or else what the browser asks for */
  function first() { let v = null; try { v = localStorage.getItem('littlelives.lang'); } catch (e) { } return ALL[v] ? v : (navigator.languages || [navigator.language || 'en']).map(l => low(l).slice(0, 2)).find(l => ALL[l]) || 'en'; }

  const api = {
    get id() { return id; },
    /** the player chooses: remembered in this browser, for every family */
    set(to) { store.set('lang', to); turn(to); },
    show,
    /** for text that does not go onto the page, like the name of a file */
    t: s => id === 'en' || !D ? s : look(s, 'm').v,
    /** the English text behind an element's text or attribute */
    en(e, a) { const k = a ? kept.get(e)?.[a] : kept.get(e.firstChild), v = a ? e.getAttribute(a) : e.textContent; return k?.de === v ? k.en : v; },
    /** two buttons, each in its own language */
    seg() { const s = el('div', 'seg lang'); s.setAttribute('translate', 'no'); s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'Deutsch / English'); for (const k in ALL) { const b = btn(ALL[k], () => api.set(k), id === k ? 'on' : ''); b.lang = k; b.setAttribute('aria-pressed', id === k); s.append(b); } return s; },
    spy: null, // test/lang.mjs listens here: English, shown, the parts without a translation, element
  };
  document.documentElement.lang = first();
  queueMicrotask(() => { const s = api.seg(); s.id = 'lang'; document.body.append(s); turn(first()); }); // when all the scripts have run
  addEventListener('storage', e => { if (e.key === 'littlelives.lang' && ALL[e.newValue]) turn(e.newValue); });
  return api;
})();
