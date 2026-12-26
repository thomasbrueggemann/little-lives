/* German for the rooms. As in 0c-de-play.js the English half is mostly taken from the tables when the list
   is read: things from OBJ, acts from ACTS, sayings from ROOMTX (same order). Rules: top of 0b-de.js */
{
  const things = String.raw``;
  const acts = String.raw`lampsw|Licht
drinkpl|Pflanzen gießen
freshfl|Frische Blumen hinstellen
gazepic|Eine Weile ansehen
hangit|Gerade hängen
feetup|Füße hochlegen
leafmag|In einer Zeitschrift blättern
cleartb|Abräumen
tablejig|Auf dem Tisch puzzeln
leanct|Sich anlehnen und reden
prepveg|Gemüse schneiden
lierug|Auf den Teppich legen
beatrug|Draußen ausklopfen
smooth|Ecke glatt streichen
windclock|Uhr aufziehen
battery|Batterie wechseln
hat|Einen Hut aufsetzen
unhat|Hut wieder abnehmen
feedfish|Fisch füttern
showoff|Vom Sieg erzählen
sweepfl|Boden fegen
drawer|In die Schublade schauen`;
  const lines = String.raw`{p} hat die Pflanzen gegossen und sich bei einer entschuldigt
{p} hat die Pflanze gegossen. Sie tut, als wäre nichts gewesen
{p} hat alle Pflanzen gegossen. Eine davon war aus Plastik
Frische Blumen. {p} hat die alten mit ein paar freundlichen Worten hinausgebracht
{p} hat Blumen hingestellt, ohne Grund. Jetzt suchen alle nach dem Grund
{p} hat das Bild lange angesehen und ist jetzt sicher, dass es verkehrt herum hängt
{p} hat jetzt ein Lieblingsbild und steht davor wie im Museum, nur in Socken
Es hängt wieder gerade. Die Wand, sagt {p}, ist ein anderes Thema
{q} hat {p.s} Füße angesehen, bis sie vom Tisch waren
{q} hat etwas über Füße auf Tischen gesagt. {p} denkt darüber nach, mit den Füßen auf dem Tisch
{p} hat die Füße hochgelegt. Die Füße hatten es nötig, sagt {p}
{p} kennt jetzt elf Arten, eine Serviette zu falten, und wird keine davon benutzen
{p} hat den Tisch abgeräumt. Darunter war ein Tisch
{p} hat den Tisch abgeräumt. Das hielt bis zur nächsten Tasse
{p} ist mit dem Puzzle auf dem Tisch fertig, bis auf ein Teil. Das Sofa wird verhört
Das Puzzle ist fertig! {p} bittet alle, den Tisch bis zum Frühjahr nicht zu berühren
{p} hat an der Arbeitsplatte gelehnt und {q} geholfen, durch Zusehen
{p} hat das Gemüse geschnitten und ein sehr kleines Stück Finger
{p} hat alles in gleich große Stückchen geschnitten. Das nächste Essen wird es danken
{p} hat auf dem Teppich gelegen und alles kennengelernt, was darin wohnt
{p} hat auf dem Teppich gelegen und an der Decke einen Riss gefunden, der wie ein Onkel aussieht
{p} hat den Teppich geklopft. Es ging um den Teppich, sagt {p}
Der Teppich ist geklopft. Drei Knöpfe und ein halber Keks lassen grüßen
{p} hat den Teppich geklopft, und siehe da, er hat ein Muster
{p} ist über die Teppichecke gestolpert und hat sie angesehen, als wäre es Absicht gewesen
{p} ist über den Teppich gestolpert, hat die Ecke glatt gestrichen und niemandem etwas gesagt
{p} hat die Uhr aufgezogen. Sie geht wie vorher, nur selbstbewusster
{p} hat die Uhr aufgezogen. Seit Dienstag war es zwanzig nach vier
Das Piepen hat aufgehört. {p} steht unter dem Rauchmelder und traut der Stille nicht
Jemand aus Stein trägt jetzt einen Hut. {p} weiß von nichts
Der Fisch wurde heute zum {n}. Mal gefüttert. Er sagt nichts, aber er wird runder
{p} hat den Fisch gefüttert. Er kam hoch, schaute und ging wieder an die Arbeit
{p} hat {q} erzählt, wie der Pokal gewonnen wurde. {q} fiel ein Termin ein
{p} hat {q} erzählt, wie der Pokal gewonnen wurde, mit allen Vorrunden
{q} weiß jetzt, wie {p} den Pokal gewonnen hat, und hat an den richtigen Stellen genickt
{p} hat die Geschichte vom Pokal so gut erzählt, dass {q} sich erinnert, dabei gewesen zu sein
{p} hat den Boden gefegt. Der Staub ist nebenan eingezogen, unter dem Sofa
{p} hat in der Schublade ein paar Münzen gefunden und einen Schlüssel, der nirgends passt
{p} hat in der Schublade ein Stück Schokolade gefunden. Es ist nicht mehr da
{p} hat in der Schublade einen alten Brief gefunden und zweimal gelesen
{p} hat in der Schublade die Taschenlampe gefunden. Die Batterien liegen in einer anderen Schublade
{p} hat die zweite Socke gefunden. Sie lag die ganze Zeit in der Schublade und las`;
  const rest = String.raw`This one on = Diese an
This one off = Diese aus
The whole room on = Ganzes Zimmer an
The whole room off = Ganzes Zimmer aus
The whole house on = Ganzes Haus an
The whole house off = Ganzes Haus aus
By themselves again = Wieder von allein
Put in flowers from the garden = Blumen aus dem Garten holen
Put in fresh flowers ({$}) = Frische Blumen kaufen ({$})
Puzzle on = Weiterpuzzeln
Spread out a jigsaw = Ein Puzzle ausbreiten
Trip over the rug = Über den Teppich stolpern
Has a favourite picture and will not say why = Hat ein Lieblingsbild und verrät nicht, warum
Somebody has put the flowers on the list of things that somebody should do = Die Blumen stehen jetzt auf der Liste der Dinge, die jemand tun müsste
One of the plants has given up standing = Eine der Pflanzen hat das Stehen aufgegeben
The clock has stopped. Nobody noticed when = Die Uhr ist stehen geblieben. Niemand weiß, wann
Something in the house says “beep”. Once an hour, at night = Etwas im Haus macht „piep“. Einmal pro Stunde, nachts`;
  const rows = (s, f) => s ? s.split('\n').map(l => f(...l.split('|'))) : [], name = n => typeof n === 'string' ? n : 0;
  DE_MORE.push(rest, { toString: () => {
    const tx = ROOMTX.trim().split('\n').map(l => /^\w+ \d \S+ (.+)$/.exec(l)[1]), de = lines.split('\n'); if (tx.length !== de.length) console.error('rooms: ' + tx.length + ' sayings, ' + de.length + ' in German');
    return [...rows(things, (k, n, d) => `@${OBJ[k].n} = ${n}\n${OBJ[k].d1} = ${d}`), ...rows(acts, (k, n) => name(ACTS[k].n) && `${ACTS[k].n} = ${n}`).filter(Boolean), ...tx.map((l, i) => `${l} = ${de[i]}`)].join('\n');
  } });
}
