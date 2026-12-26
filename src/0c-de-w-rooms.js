/* German for the rooms. As in 0c-de-play.js the English half is mostly taken from the tables when the list
   is read: things from OBJ, acts from ACTS, sayings from ROOMTX (same order). Rules: top of 0b-de.js */
{
  const things = String.raw`kettle|der Wasserkessel|Pfeift, bis jemand zuhört.
blender|der Standmixer|Der Deckel ist keine Verzierung.
pedalbin|der Treteimer|Einer geht immer noch rein, sagen alle.
sortbin|der Vierfach-Trenner|Am Joghurtbecher sind schon Familien zerbrochen.
freezer|die Gefriertruhe|Auf allem darin steht „Suppe“.
spicerack|das Gewürzregal|Zwölf Gläser. Elf davon sind Paprika.
memoboard|die Küchentafel|Für Familien, die sich meistens im Vorbeigehen treffen.
sideboard|die Anrichte|Hier wohnen die guten Teller. Sie kommen selten raus.
dinnergong|der Essensgong|Beendet jedes Gespräch im Haus.
buffet|der Buffettisch|Offiziell geht niemand ein drittes Mal.
bottlerack|das Flaschenregal|Wird mit Geduld besser. Das kann nicht jeder von sich sagen.
towelrail|der Handtuchwärmer|Die besten drei Minuten eines Wintermorgens.
bathmat|die Badematte|Für den kältesten Schritt des Tages.
footbath|das Fußbad|Egal, was heute war: Die Füße mussten mit.
medcab|das Medizinschränkchen|Pflaster, Tropfen und ein Schlüssel, den niemand kennt.
toothmug|die Zahnputzablage|Für jeden eine Bürste. So die Theorie.
laundrybasket|der Wäschekorb|Drei Punkte von der Badezimmertür aus.
dryer|der Wäschetrockner|Zwei Socken gehen hinein. Wir stellen keine Fragen.
linencup|der Wäscheschrank|Spannbettlaken werden hier nicht gefaltet. Sie werden bezwungen.
sofabed|das Schlafsofa|Tagsüber ein Sofa, für Gäste nachts ein Wink mit dem Zaunpfahl.
sofabedo|das ausgeklappte Schlafsofa
clockradio|der Radiowecker|Weckt alle mit den Staumeldungen.
nightlight|das Nachtlicht|Ein kleiner Mond für die Fußleiste. Er leuchtet, wenn alle anderen Lichter aus sind.
valet|der stumme Diener|Weiß am Abend, was du am Morgen trägst.
bedtray|das Frühstückstablett|Für Menschen, die geliebt werden oder krank sind oder beides.
extinguisher|der Feuerlöscher|Alle gehen daran vorbei. Eines Abends dann nicht.
umbstand|der Schirmständer|In diesem Haus wird niemand nass, weil ein Schirm fehlt.
shoecup|der Schuhschrank|Hausschuhe an, Tag aus.
coathooks|die Garderobe|Ein Blick, und du weißt, wer zu Hause ist.
doorchime|der Türgong|Vier Melodien, eine davon erträglich.
guestbook|das Gästebuch|„Schöner Abend. Was war in der Suppe?“
heightchart|die Messlatte|Der Trick mit den Zehenspitzen ist bekannt.
blanketbox|der Deckenkorb|Genug für alle. Eine ist immer länger als die anderen.
roomfan|der Standventilator|Bringt die Hitze von der einen Seite des Zimmers auf die andere.
ironstove|der Kanonenofen|Frisst Holz und gibt Abende zurück.
windowseat|die Fensterbank zum Sitzen|Hätte gern ein Fenster im Rücken und dahinter Regen.`;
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
lierug|Sich auf den Teppich legen
beatrug|Draußen ausklopfen
smooth|Ecke glatt streichen
windclock|Uhr aufziehen
battery|Batterie wechseln
hat|Einen Hut aufsetzen
unhat|Hut wieder abnehmen
feedfish|Fisch füttern
showoff|Vom Sieg erzählen
sweepfl|Boden fegen
drawer|In die Schublade schauen
teatime|Tee für alle kochen
hotbottle|Eine Wärmflasche füllen
smoothie|Einen Smoothie mixen
whichbin|Fragen, in welche Tonne es gehört
freezeit|Reste einfrieren
spice|Sich durchs Regal riechen
memo|Etwas an die Tafel schreiben
readmemo|Die Tafel lesen
laytable|Den Tisch richtig decken
gong|Den Gong schlagen
helpbuffet|Sich bedienen
uncork|Die älteste Flasche öffnen
warmtowel|Sich in ein warmes Handtuch wickeln
soakfeet|Ein Fußbad nehmen
frommed|Ins Medizinschränkchen schauen
brushteeth|Zähne putzen
sortwash|Wäsche sortieren
sockshot|Socken in den Korb werfen
drywash|Wäsche in den Trockner geben
foldwash|Wäsche falten
foldout|Das Bett ausklappen
foldback|Das Bett wieder einklappen
layout|Kleidung für morgen herauslegen
bedbreakfast|Frühstück ans Bett bringen
foamplay|Nur ganz kurz ausprobieren
shineshoes|Schuhe putzen
pockets|Die Manteltaschen durchsuchen
chime|Eine Melodie aussuchen
chimeprank|Klingeln und wegrennen
readguests|Im Gästebuch lesen
measure|Jemanden messen
cosy|Sich unter eine Decke kuscheln
coolfan|Sich vor den Ventilator stellen
fanvoice|In den Ventilator sprechen`;
  const lines = String.raw`{p} hat die Pflanzen gegossen und sich bei einer entschuldigt
{p} hat die Pflanze gegossen. Sie tut, als wäre nichts gewesen
{p} hat alle Pflanzen gegossen. Eine davon war aus Plastik
Frische Blumen. {p} hat die alten mit ein paar freundlichen Worten verabschiedet
{p} hat Blumen hingestellt, ohne Grund. Jetzt suchen alle nach dem Grund
{p} hat das Bild lange angesehen und ist jetzt sicher, dass es verkehrt herum hängt
{p} hat jetzt ein Lieblingsbild und steht davor wie im Museum, nur in Socken
Es hängt wieder gerade. Die Wand, sagt {p}, ist ein anderes Thema
{q} hat {p.s} Füße angesehen, bis sie vom Tisch waren
{q} hat etwas über Füße auf Tischen gesagt. {p} denkt darüber nach, mit den Füßen auf dem Tisch
{p} hat die Füße hochgelegt. Die Füße hatten es nötig, sagt {p}
{p} kennt jetzt elf Arten, eine Serviette zu falten, und wird keine davon benutzen
{p} hat den Tisch abgeräumt. Zum Vorschein kam ein Tisch
{p} hat den Tisch abgeräumt. Das hielt bis zur nächsten Tasse
{p} ist mit dem Puzzle auf dem Tisch fertig, bis auf ein Teil. Das Sofa wird verhört
Das Puzzle ist fertig! {p} bittet alle, den Tisch bis zum Frühjahr nicht zu berühren
{p} hat an der Arbeitsplatte gelehnt und {q} geholfen, durch Zusehen
{p} hat das Gemüse geschnitten und ein sehr kleines Stück Finger
{p} hat alles in gleich große Stückchen geschnitten. Dem nächsten Essen wird das guttun
{p} hat auf dem Teppich gelegen und alles kennengelernt, was darin wohnt
{p} hat auf dem Teppich gelegen und an der Decke einen Riss gefunden, der wie ein Onkel aussieht
{p} hat den Teppich geklopft. Es ging dabei wirklich nur um den Teppich, sagt {p}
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
{p} hat die zweite Socke gefunden. Sie lag die ganze Zeit in der Schublade und las
{p} hat eine Kanne Tee für eine Person gekocht. Es war ein langer Abend
Der Tee ist fertig. {p} wusste noch, wer Zucker nimmt
{p} hat Tee für {n} Leute gekocht. Kurz hat niemand etwas gesagt, und genau darum geht es beim Tee
{p} hat eine Wärmflasche und will vom Leben nichts weiter
Der Deckel war nicht drauf. {p} ist jetzt Obst, die Decke auch
{p} hat aus den Resten einen Smoothie gemixt. Er ist braun, aber er meint es gut
{p} hat einen Smoothie gemixt, mit einem Glas für {q}
{p} hat etwas so Gutes gemixt, dass niemand nach dem Spinat fragt
{p} hat den Müll rausgebracht. Der Beutel hatte schon vor, allein zu gehen
{p} hat den Müll rausgebracht, nach nur vier Erinnerungen
{p} hat den Müll rausgebracht und dabei die halbe Straße getroffen
{p} hat die Tonnen geleert und das Pfand mitgebracht. Geld stinkt nicht, {p} schon ein wenig
{p} und {q} werden sich beim Joghurtbecher nicht einig. Er steht jetzt zwischen den Tonnen
{p} und {q} haben die richtige Tonne für einen Teebeutel mit Faden, Schild und Klammer gefunden
{p} hat die Reste eingefroren und auf alles „Suppe“ geschrieben
Es stand „Suppe“ drauf. Es war keine Suppe. {p} isst es trotzdem
{p} hat etwas aus dem März aufgewärmt. Der März war ein guter Monat
{p} hat an jedem Glas gerochen und das Alphabet durcheinandergeniest
{p} erkennt Kreuzkümmel jetzt am Geruch. Das nächste Essen bekommt es zu spüren
An der Tafel steht etwas für {q}. {p} hat einen Pfeil dazugemalt, damit man es nicht übersieht
{p} hat die Tafel gelesen. „Müll!“ steht da, von {q}, zweimal unterstrichen
{q} hat {p} etwas an die Tafel gemalt. Es ist ein Pferd oder eine Entschuldigung
{q} hat {p} eine Zeile an der Tafel hinterlassen. {p} hat sie dreimal gelesen und nichts weggewischt
{p} hat den Tisch gedeckt. Die Gabeln liegen auf der falschen Seite, aber sehr gerade
{p} hat den Tisch mit den guten Tellern gedeckt. Jetzt muss nur noch jemand passend dazu kochen
Heute saßen alle etwas gerader. {p} hatte den Tisch richtig gedeckt
{p} hat den Gong geschlagen. Es gab kein Essen. Es gab nur den Gong
Der Gong hat gesprochen. Niemand kann sagen, er hätte nichts gehört
Das Buffet ist eröffnet. {p} sagt, es sei genug für alle da, und sieht dabei niemanden an
Das Buffet ist so gut, dass die Gäste langsam essen, um bis ans Ende zu kommen
{q} war zum dritten Mal am Buffet, diesmal mit verstelltem Gang
{p} hat eine Flasche eingelagert und ihr gesagt, sie soll sich Zeit lassen. Jetzt sind es {n}
{p} hat eine Flasche geöffnet, die noch ein paar Tage gebraucht hätte, und weiß jetzt, warum
{p} hat eine Flasche geöffnet. Sie ist jung und hat zu allem eine Meinung
{p} hat eine Flasche geöffnet, die {n} Tage hier lag. Sie hat die Zeit gut genutzt
Eine sehr gute Flasche. {p} und {q} haben das Etikett gelesen, als hätten sie auch die Trauben gelesen
{n} Tage im Dunkeln, und dann das. {p} erzählt {q}, was das damals für ein Sommer war
{p} kam im warmen Handtuch aus dem Bad und ist für schlechte Nachrichten nicht zu sprechen
{p} hat die Füße gebadet und ein wenig auch den Boden
{p} hat den Füßen ein Bad gegönnt. Die Füße haben die Entschuldigung angenommen
{p} hat nach der Arbeit beide Füße ins warme Wasser gestellt und zehn Minuten lang keinen Beruf gehabt
{p} hat im Schränkchen nur den Schlüssel gefunden, den niemand kennt
{p} hat ein Pflaster aufgeklebt. Es gab keine Wunde, aber es hat geholfen
{p} hat etwas aus dem Schränkchen genommen. Es schmeckt, als würde es wirken
{p} hat {q.s} Zahnbürste benutzt. Das wissen nur {p} und die Bürste
{p} hat ohne Aufforderung Zähne geputzt. Die Familie misst vorsichtshalber Fieber
{p} hat die Wäsche sortiert. Die rote Socke wurde in Gewahrsam genommen
{p} versenkt {n} von 6 Socken. Die anderen wohnen jetzt auf dem Boden
{n} von 6. {p} nennt es Training, die Familie nennt es Unordnung
{n} von 6! {p} hat sich vor der Wäsche verbeugt
Der Trockner ist fertig. Eine Socke kam nicht zurück
Die Wäsche ist trocken, warm und voller kleiner Blitze
{p} hat die Wäsche gefaltet. Das Spannbettlaken wurde zusammengerollt und versteckt
{p} hat die Wäsche so ordentlich gefaltet, dass sich niemand mehr ein Handtuch zu nehmen traut
{p} hat das Bett frisch bezogen. Heute wollen alle früh schlafen
{p} hat in frischer Bettwäsche geschlafen und war bis zum Frühstück ein besserer Mensch
{p} hat das Schlafsofa ausgeklappt und sucht jetzt einen Finger, zwei Münzen und die Fernbedienung
Das Sofa ist jetzt ein Bett. {p} sagt, es sei bequem, und zwar aus der Küche
{p} hat das Bett eingeklappt. Es hat nur einmal gebissen
Erst ging der Wecker los, dann ging {p} in die Luft
{p} wurde vom Wecker geweckt. Der liegt jetzt in einer anderen Ecke
Das Radio hat {p} mit einem Lied geweckt, das den ganzen Tag bleibt
{p} hat im Dunkeln schlecht geträumt und {q} geweckt. Ein kleines Licht im Zimmer hätte geholfen
{p} hat die Kleidung für morgen herausgelegt. Sie sieht wacher aus als {p}
{p} hat das Haus in Sachen verlassen, die zusammenpassen. Es ist aufgefallen
{p} hat {q} Frühstück ans Bett gebracht. Die Krümel sind für immer eingezogen
{p} hat {q} Frühstück ans Bett gebracht, mit Blume. {q} überlegt, was heute für ein Tag ist
Der Feuerlöscher ist wieder voll. {p} fühlt sich sicher und ein bisschen enttäuscht
{p} wollte nur sehen, ob er funktioniert. Er funktioniert
{p} hatte den Feuerlöscher von der Wand, bevor jemand rufen konnte. Es ist kaum etwas verbrannt
{p} hat die Schuhe geputzt. Man kann darin sehen, wie müde man ist
{p} hat in einem Mantel Münzen gefunden. Niemand fragt, in wessen Mantel
{p} hat in einem Mantel eine alte Kinokarte gefunden und einen alten Abend dazu
{p} hat in einer Manteltasche ein Bonbon gefunden. Es war etwas Mantel dran
{p} hat den zweiten Handschuh gefunden. Der erste wurde letzte Woche weggeworfen
Vor der Tür war niemand. {q} hat zweimal nachgesehen, und {p} ist grundlos außer Atem
{p} hat im Gästebuch gelesen. {q} schreibt, als hätte es etwas zu essen gegeben
{q} ist seit dem letzten Mal nicht gewachsen. {q} verdächtigt die Wand
{q} ist {n} cm groß. Es steht jetzt an der Wand, also stimmt es
{q} ist {n} cm gewachsen, einen davon auf Zehenspitzen
{p} liegt unter einer Decke und ist nur noch mit Kakao zu erreichen
{p} und {q} teilen sich eine Decke. Über die Grenze wird noch verhandelt
{p} stand vor dem Ventilator. Es war nicht heiß. {p} friert jetzt ein wenig und fühlt sich sehr frei
{p} steht vor dem Ventilator und sagt „aah“, solange die Luft reicht
{p} hat durch den Ventilator zur Familie gesprochen: Wir kommen in Frieden
Es sollte ein Imbiss werden. {p} macht das Fenster auf
{p} hat auf dem Ofen etwas geröstet und zu heiß gegessen, wie es sich gehört
{p} hat für {n} Leute etwas geröstet. Das Zimmer riecht nach einem Winter, den man gern gehabt hätte
{p} hat auf der Fensterbank gesessen und eine Wand angesehen. Die Wand hat nicht zurückgeschaut
{p} hat eine Weile aus dem Fenster gesehen. Die Straße hat die Prüfung bestanden
{p} hat dem Wetter von innen zugesehen, und das ist die richtige Seite`;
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
Somebody has put the flowers on the list of things that somebody should do = Die Blumen stehen jetzt auf der Liste der Dinge, um die sich mal jemand kümmern müsste
One of the plants has given up standing = Eine der Pflanzen hat das Stehen aufgegeben
The clock has stopped. Nobody noticed when = Die Uhr ist stehen geblieben. Niemand weiß, wann
Something in the house says “beep”. Once an hour, at night = Etwas im Haus macht „piep“. Einmal pro Stunde, nachts
Take the rubbish out = Den Müll rausbringen
Take the rubbish out, please = Den Müll rausbringen, bitte
Warm up something frozen ({n}) = Etwas Gefrorenes aufwärmen ({n})
Set up the buffet (6 portions of groceries) = Das Buffet aufbauen (6 Portionen Vorräte)
Lay down a bottle ({$}) = Eine Flasche einlagern ({$})
Put on fresh sheets ({n} sets) = Bett frisch beziehen (noch {n})
Set the alarm = Den Wecker stellen
Set the alarm ({c}) = Den Wecker stellen ({c})
Switch it off = Ausschalten
Have it refilled ({$}) = Auffüllen lassen ({$})
Roast chestnuts = Kastanien rösten
Bake an apple = Einen Bratapfel machen
Watch the rain = Dem Regen zusehen
Watch the snow = Dem Schnee zusehen
Look out of the window = Aus dem Fenster schauen
Something nice = Etwas Nettes
A reminder = Eine Erinnerung
A drawing = Eine Zeichnung
Drink tea = Tee trinken
Raise a glass = Anstoßen
Stand up straight = Gerade stehen
See who is at the door = Nachsehen, wer an der Tür ist
A bad dream = Ein schlechter Traum
{x} has pushed something off the furniture, slowly and with eye contact = {x} hat etwas heruntergeschoben, langsam und mit Blickkontakt
{x} is lying on the jigsaw. Some of the sky is under the sofa now = {x} liegt auf dem Puzzle. Ein Teil vom Himmel liegt jetzt unter dem Sofa
Wake up = Aufwachen
the cat = die Katze
Warm up something frozen = Etwas Gefrorenes aufwärmen
Set up the buffet = Das Buffet aufbauen
Lay down a bottle = Eine Flasche einlagern
Put on fresh sheets = Das Bett frisch beziehen
Have it refilled = Auffüllen lassen
Makes the step out of the shower or the bath warmer = Macht den Schritt aus Dusche oder Wanne wärmer
A warm towel after every shower and bath = Nach jedem Duschen und Baden ein warmes Handtuch
Keeps bad dreams out of its room = Hält schlechte Träume aus seinem Zimmer fern
An umbrella for everybody in the family = Ein Schirm für alle in der Familie
Puts out a fire in a minute and often saves what is burning = Löscht ein Feuer in einer Minute und rettet oft, was brennt
Food cooked in this room turns out better = Was in diesem Raum gekocht wird, schmeckt besser
The kitchen stays clean longer = Die Küche bleibt länger sauber
Coming home does everybody good = Nach Hause zu kommen tut allen gut
Shows who is at home = Zeigt, wer zu Hause ist
Westward = Fast Westminster
Three blind clocks = Drei müde Töne
The cuckoo’s cousin = Die Cousine des Kuckucks
Just ding dong = Einfach nur Dingdong
There is no room to unfold the sofa bed. It needs two free tiles in front = Zum Ausklappen ist kein Platz. Das Schlafsofa braucht davor zwei freie Felder
{p} brought breakfast to the bed = {p} hat Frühstück ans Bett gebracht
The freezer is broken, and everything in it has thawed. The cat has been informed = Die Gefriertruhe ist kaputt, und alles darin ist aufgetaut. Die Katze wurde informiert
Still empty. Somebody has already tried out the pen = Noch leer. Den Stift hat schon jemand ausprobiert
Thank you for the chair = Danke für den Stuhl
It was raining, so we stayed = Es hat geregnet, also sind wir geblieben
Interesting curtains = Interessante Vorhänge
The toilet is hard to find, but worth it = Die Toilette ist schwer zu finden, aber es lohnt sich
A lovely evening. What was in the soup? = Ein schöner Abend. Was war in der Suppe?
Next time I bring my own slippers = Nächstes Mal bringe ich eigene Hausschuhe mit
We laughed. I do not remember at what = Wir haben gelacht. Ich weiß nicht mehr, worüber
The biscuits were good. Both of them = Die Kekse waren gut. Alle beide
Very nice. I have counted the spoons, all there = Sehr nett. Ich habe die Löffel gezählt, alle da
I did not want to go home, and for two hours I did not = Ich wollte nicht nach Hause, und zwei Stunden lang bin ich auch nicht
If you ever move, please take me with you = Falls ihr je umzieht, nehmt mich bitte mit
The best sofa in the street = Das beste Sofa der Straße
Same time next week? I have already said yes at home = Nächste Woche, gleiche Zeit? Zu Hause habe ich schon zugesagt
I have hidden a biscuit. You will find it when you need it = Ich habe einen Keks versteckt. Ihr findet ihn, wenn ihr ihn braucht
This house smells like being invited = Dieses Haus riecht nach Eingeladensein`;
  const rows = (s, f) => s ? s.split('\n').map(l => f(...l.split('|'))) : [], name = n => typeof n === 'string' ? n : 0;
  DE_MORE.push(rest, { toString: () => {
    const tx = (ROOMTX.trim() + '\n' + ROOMTX2.trim()).split('\n').map(l => /^\w+ \d \S+ (.+)$/.exec(l)[1]), de = lines.split('\n'); if (tx.length !== de.length) console.error('rooms: ' + tx.length + ' sayings, ' + de.length + ' in German');
    return [...rows(things, (k, n, d) => `@${OBJ[k].n} = ${n}${d ? `\n${OBJ[k].d1} = ${d}` : ''}`), ...rows(acts, (k, n) => name(ACTS[k].n) && `${ACTS[k].n} = ${n}`).filter(Boolean), ...tx.map((l, i) => `${l} = ${de[i]}`)].join('\n');
  } });
}
