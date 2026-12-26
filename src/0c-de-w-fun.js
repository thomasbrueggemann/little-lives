/* German for the things of 3k-fun.js. As in 0c-de-play.js the English half is taken from OBJ, ACTS, PLAYBAD and
   FUNTX when the table is read; the lines stand in the order of FUNTX. Rules: top of 0b-de.js */
{
  // type | name | what the catalogue says
  const things = [String.raw`fslot|die Autorennbahn|Zwei Spuren, eine Kurve, die jeder unterschätzt.
ftower|der Wackelturm|Achtundvierzig Klötze. Irgendwer muss immer den neunundvierzigsten nehmen.
fskit|die Kegelbahn|Vier Meter lang. Das Wohnzimmer hat die Kündigung bekommen.
fmagic|die Zauberbühne|Nichts im Hut, nichts im Ärmel und ein Kaninchen, das es besser weiß.
fkar|die Karaokebox|Kennt jedes Lied. Kann keines davon wieder vergessen.
fharp|die Harfe|Siebenundvierzig Saiten. Sechsundvierzig davon sind gestimmt.
fpads|die Trommelpads|Mit Kopfhörern hört es nur der Stock darunter.
fdance|die Tanzmatte|Sie zeigt, wo die Füße hinsollen. Die Füße sehen das anders.
fpuppet|das Kasperltheater|Zwei Akte, ein Krokodil, keine zweite Besetzung.
fpaint|der Fingerfarbentisch|Zehn Pinsel, die man immer dabeihat. Vier davon werden wieder sauber.
fpic|das Fingerbild|Eine Kuh, ein Sonnenuntergang oder die Familie. Der Künstler ist gerade einen Keks holen.`],
  acts = [String.raw`fslot|Autorennen fahren
fdance|Auf der Matte tanzen
fkar|Karaoke singen
ftower|Wackelturm spielen
fskit|Kegeln
fpuppet|Kasperltheater spielen
fpaint|Mit den Fingern malen
fmagic|Zaubern üben
fharp|Harfe spielen
fpads|Einen Groove üben`],
  bad = [String.raw`fslot|Die Rennbahn hat keinen Strom mehr, und zwar in der Kurve, die jeder unterschätzt|Schienen putzen
fdance|Der linke Pfeil der Tanzmatte hat dem Druck nachgegeben|Linken Pfeil reparieren
fkar|Die Karaokebox spielt nur noch das Vorspiel, immer wieder|Über das Vorspiel hinauskommen
fpads|Ein Trommelpad klingt neuerdings wie eine Ente|Ente ausbauen`],
  lines = [String.raw`{p.s} Auto hält die Kurve für einen Vorschlag und findet sich unter dem Sofa wieder
{p} fährt allein gegen sich selbst und wird Zweiter|{p} fährt allein gegen sich selbst und wird Zweite
{p} schlägt {q} um eine Kühlerhaube
{p} hat einen fünften Pfeil erfunden. Die Matte erkennt ihn nicht an
{p} tanzt gegen die Maschine. Die Maschine schwitzt nicht
{p} schlägt {q} auf der Matte. Der Stock darunter hätte da eine Frage
{p} singt einem leeren Zimmer etwas vor und bittet es um eine Zugabe
{p} singt {q} an die Wand. Es war nicht knapp, und leise war es auch nicht
{p} hat das Mikrofon für heute Abend gewonnen. Es zurückzubekommen ist eine andere Sache
Der Turm fällt auf {p}. {q} sagt nichts, und zwar laut
Krach. {p} hat ihn nicht berührt und kann sich dafür bei {q} bedanken
Krach. Alle zeigen auf jemand anderen, {p} am überzeugendsten
Dreißig Klötze ohne Krach. Seit {p} den letzten gezogen hat, atmet hier niemand
{p.s} Kugel bleibt von Anfang bis Ende in der Rinne, und niemand sagt etwas
{p} kegelt allein und verschiebt die Linie ein wenig
{p} schlägt {q}. {q} hat jetzt eine Theorie über den Fußboden
{p} gewinnt den Kegelabend und geht auch so
Alle zehn. {p} hatte sich schon umgedreht, bevor der letzte fiel
Im zweiten Akt rutscht {p} das Krokodil von der Hand und spielt allein weiter
{p} spielt „{x}“ vor zwei Stühlen und einer Pflanze. Die Pflanze war ergriffen
{p} spielt „{x}“ vor {n} Leuten. Den besten Text hatte das Krokodil
{p} und {q} spielen „{x}“. Sie reden immer noch nicht miteinander, in der Rolle
{n} Leute haben im richtigen Moment „Hinter dir!“ gerufen. {p} verbeugt sich mit zwei vollen Händen
{p} ist das Papier ausgegangen. Gesagt hat es die Wand
{p} hat eine Kuh gemalt oder das Wetter. Es hängt jetzt an der Wand
{p} und {q} haben mit zwanzig Fingern ein Bild gemalt. Es klebt, der Tisch auch
Aus {p.s} Ärmel fällt die Münze, dann fallen die Karten, dann ein Ei
{p} lässt ein Tuch verschwinden, und niemand sieht zu. Jetzt findet es auch niemand mehr
{p} zeigt {n} Leuten einen Trick. Eine Person hat es gesehen und behält es für sich
{n} Leute haben in {p.s} Hut geschaut. Er war leer, bis er es nicht mehr war
{p} spielt Harfe wie ein Gartentor
{p} spielt immer dieselben acht Takte und kommt bis zum siebten
{p} spielt Harfe, und nebenan hören zwei auf zu streiten
{p} fährt am Schluss mit beiden Händen über alle Saiten. Es bedeutet nichts, und alle seufzen
{p} hat auf einer Hochzeit Harfe gespielt: {$} und ein Stück Torte im Koffer
{p} hält den Takt, bis man ihn braucht
{p} trommelt mit Kopfhörern. Im Zimmer hört man zwei Stöcke und jemanden atmen
{p} hat einen Groove gefunden und legt ihn nicht mehr weg
{p} trommelt etwas, zu dem die ganze Straße gehen könnte
{p} verliert einen Stock, fängt ihn auf der Zwei und wird immer sagen, das war Absicht`],
  rest = [String.raw`Join in = Mitmachen
Watch = Zuschauen
Track record by {p}: one lap in {n} seconds = Bahnrekord von {p}: eine Runde in {n} Sekunden
{p} has the high score on the dance mat: {n} points = {p} hält den Rekord auf der Tanzmatte: {n} Punkte
The neighbours have asked for a song. The song was “Silence” = Die Nachbarn haben sich ein Lied gewünscht. Es heißt „Stille“
Sang so that even the kettle went quiet = So gesungen, dass sogar der Kessel still war
Pulled the thirtieth block and nobody was breathing = Den dreißigsten Klotz gezogen, und niemand hat geatmet
Three strikes in a row, and one witness = Dreimal hintereinander alle zehn, und es gab einen Zeugen
Saw {p} do all the voices = {p} alle Stimmen spielen sehen
Painted with {p} and went to town with a green thumb = Mit {p} gemalt und mit grünem Daumen einkaufen gegangen
Found out where the rabbit is before it is there = Herausgefunden, wo das Kaninchen ist, bevor es da ist
Played the harp at a wedding and was asked to come to the next one = Auf einer Hochzeit Harfe gespielt und gleich für die nächste gebucht worden
{p} can do it now: {t} = {p} kann es jetzt: {t}
the coin behind the ear = die Münze hinter dem Ohr
the knot that is none = der Knoten, der keiner ist
the card that was yours = die Karte, die deine war
the scarf without an end = das Tuch ohne Ende
the dove = die Taube
the cabinet with nobody in it = der Schrank, in dem niemand ist
the rabbit = das Kaninchen
the floating armchair = der schwebende Sessel
The Crocodile Who Was Sorry = Das Krokodil, dem es leidtat
The Sausage Trial = Der Wurstprozess
Three Wishes and a Saucepan = Drei Wünsche und ein Kochtopf
The King Has Lost His Trousers = Der König hat keine Hose an
Grandmother and the Ghost = Großmutter und das Gespenst
The Very Small Dragon = Der sehr kleine Drache
Paint with somebody small = Mit jemand Kleinem malen
Practise a trick = Einen Trick üben
Build a tower that wobbles = Einen Turm bauen, der wackelt`];
  things.push(String.raw`fradio|das Funkgerät|Die ganze Welt hört zu. Das meiste davon schläft.
fmicro|das Mikroskop|Macht einen Kekskrümel interessant und den Küchenschwamm unerträglich.
fants|die Ameisenfarm|Vierhundert Haustiere, ein Name.
fbonsai|der Bonsai-Setzling|Drei Wochen mit der Nagelschere. Der Baum hat hundert Jahre und keine Eile.
fdummy|die Schneiderbüste|Hat als Einzige im Haus eine Figur, der alles passt.
fsoap|die Seifenküche|Lavendel, Olivenöl und ein Warnhinweis.
fpress|die Handpresse|Druckt alles dreihundertmal, auch den Fehler.
fginger|der Ingwerbiertopf|Ingwer, Zucker und Geduld. Zu viel Geduld geht auch.
fweather|die Wetterstation|Weiß, wie das Wetter ist. Wie es wird, musst du sagen.
fdetect|der Metalldetektor|Findet mit großer Begeisterung Kronkorken und ab und zu etwas anderes.`);
  acts.push(String.raw`fradio|Die Welt anfunken
fmicro|Kleine Dinge ansehen
fants|Ameisen beobachten
fbonsai|Bonsai schneiden
fbonend|Der Bonsai ist fertig
fdummy|Etwas zum Anziehen nähen
fsoap|Seife sieden
fpress|Flugblatt drucken
fginger|Ingwerbier ansetzen
fgdrink|Ingwerbier trinken
fweather|Wetter ablesen
fdetect|Im Garten nach Metall suchen`);
  bad.push(String.raw`fradio|Das Funkgerät brummt nur noch, und auch nur einen Ton|Brummen suchen
fpress|Die Handpresse hat ihren eigenen Hebelbolzen gefressen|Neuen Bolzen einsetzen`);
  lines.push(String.raw`{p} ruft die Welt. Die Welt besteht aus einem Brummen und dem Föhn von irgendwem
{p} spricht mit {x} über das Wetter. Es ist dasselbe Wetter
Nachts kommen die Stimmen von weiter her. {p} hat {x} in der Leitung und will nicht ins Bett
{p} hat wieder {x} in der Leitung. Inzwischen kennt man voneinander die Schuhgröße
{p} entdeckt ein riesiges haariges Ungeheuer. Es ist eine Wimper
{p} hat sich den Küchenschwamm angesehen. Es gibt jetzt einen neuen Küchenschwamm
{p} sieht sich {x} an und sagt alle zwei Minuten „oh“
{p} zeigt {q} {x}. {q} will alles wissen, und zwar sofort
{p} zeichnet {x} so genau, dass beim Essen niemand mehr danebensitzen will
{p} sieht zu, wie {n} Ameisen einen Krümel aneinander vorbeitragen
{n} Ameisen haben eine Straße gebaut. {p} hat schon schlechtere Planung gesehen
{p} und {q} beobachten die Ameisen. Eine davon hat einen Namen bekommen, nur weiß keiner mehr, welche
{p} schneidet einen Zweig zu viel ab und dann noch einen, damit es gleich ist
{p} schneidet dem Bonsai ein Blatt ab und entschuldigt sich
{p} schneidet dem Bonsai zwei Blätter ab und sieht ihn eine Viertelstunde lang an
Der Bonsai neigt sich jetzt ein wenig nach links, als ginge Wind. {p} wollte das so
{p} schneidet heute gar nichts ab. Das ist der schwierige Teil
{p} verkauft den Bonsai für {$}. Er hatte schon bessere Friseure
Der Bonsai hat jetzt seinen eigenen Platz. {p} wischt um ihn herum
Der Bonsai hat jetzt seinen eigenen Platz, und der Besuch redet leiser
{p} verkauft den Bonsai für {$} und fragt dreimal, wie dort das Licht ist
{q.s} neues Kleidungsstück passt der Schneiderbüste genau und sonst niemandem
{p} trägt, was {p} genäht hat, und erwähnt es
{q} hat etwas Neues zum Anziehen von {p} und dreht sich einmal öfter als nötig
{p} hat für {q} etwas zum Anziehen genäht. Der Spiegel im Flur ist besetzt
Jemand hat {p.s} Kleid durchs Fenster gesehen und {$} dafür bezahlt
{p} hat den Löffel verwechselt. Das Zimmer ist bis zur Lampe voll Schaum
{p.s} Seife riecht nach etwas. Alle versuchen, nett darüber zu reden
{n} Stück Lavendelseife. {p} darf jetzt als Letzter aus dem Bad kommen|{n} Stück Lavendelseife. {p} darf jetzt als Letzte aus dem Bad kommen
{p.s} Seife ist so gut, dass sich die Familie unaufgefordert wäscht
{p} verkauft die Seife für {$}. Die Straße riecht schon besser
{p} rührt Ingwer, Zucker und Zuversicht zusammen. Der Zucker war Salz
{p} legt den Deckel drauf und hofft
{p} hat Ingwerbier angesetzt. Es braucht zwei Tage und keine Zugluft
{p} horcht am Topf, nickt und geht
Das Ingwerbier ist fertig: sechs Flaschen. Man sollte sie nicht zu lange warten lassen
{p} trinkt das Ingwerbier aus, aus Respekt
{p} macht ein Ingwerbier auf. Das Ingwerbier macht mit
{p.s} Ingwerbier geht direkt in die Nase, wie es sich gehört
{p} hat den ganzen Garten abgesucht und den Garten gefunden
{p} hat {x} ausgegraben. Bezahlt hat es der Rasen
{p} hat {x} ausgegraben und legt es in den Kasten wie ein Kronjuwel`);
  rest.push(String.raw`Go on sewing = Weiternähen
For myself = Für mich
For {p} = Für {p}
Keep it = Behalten
Sell it for {$} = Für {$} verkaufen
{p} has made contact: {t}. A card is coming by post = {p} hat Kontakt: {t}. Eine Karte kommt mit der Post
Talked to the whole world and heard it breathe = Mit der ganzen Welt gesprochen und sie atmen gehört
Said good evening to somebody who was flying over the house = Jemandem guten Abend gesagt, der gerade über das Haus flog
Looked at everything in the house that will hold still = Alles im Haus angesehen, was stillhält
Grew a tree in three weeks and sold it in three minutes = In drei Wochen einen Baum gezogen und in drei Minuten verkauft
Kept a tree alive for three weeks with a pair of nail scissors = Drei Wochen lang einen Baum mit der Nagelschere am Leben gehalten
Filled a room with foam and walked out of it as a snowman = Ein Zimmer mit Schaum gefüllt und als Schneemann wieder herausgekommen
Had three hundred leaflets printed and one letter wrong = Dreihundert Flugblätter gedruckt und einen Buchstaben falsch
“{t}”, says {p}’s leaflet. It has never sold better = „{t}“ steht auf {p.s} Flugblatt. So gut hat es sich noch nie verkauft
“{t}”. {p}’s leaflet is on every doorstep = „{t}“. {p.s} Flugblatt liegt vor jeder Tür
{p}’s forecast for tomorrow: {t} = {p.s} Vorhersage für morgen: {t}
Dug up a ring that belonged to {p} = Einen Ring ausgegraben, der {p} gehört
{p} has dug up a ring. {q} lost it years ago and has blamed the magpie ever since = {p} hat einen Ring ausgegraben. {q} hat ihn vor Jahren verloren und seitdem die Elster verdächtigt
Dug up twelve things and knows a story for each = Zwölf Dinge ausgegraben und kennt zu jedem eine Geschichte
{p} has dug up {t}. The museum pays {$} and hangs up a photo = {p} hat {t} ausgegraben. Das Museum zahlt {$} und hängt ein Foto auf
The ginger beer has waited long enough. It has opened itself, all six bottles = Das Ingwerbier hat lange genug gewartet. Es hat sich selbst geöffnet, alle sechs Flaschen
The ant farm is very quiet = Auf der Ameisenfarm ist es sehr still
A hundred and forty ants have moved from the farm to the kitchen. They say it is bigger = Hundertvierzig Ameisen sind von der Farm in die Küche gezogen. Dort ist mehr Platz, sagen sie
Three weeks. The bonsai looks a hundred years old and knows it = Drei Wochen. Der Bonsai sieht aus wie hundert Jahre und weiß das
Five forecasts in a row were right. The local paper now prints {p}’s weather and pays {$} = Fünf Vorhersagen hintereinander haben gestimmt. Die Zeitung druckt jetzt {p.s} Wetter und zahlt {$}
Was right about the weather five times running = Fünfmal hintereinander mit dem Wetter recht behalten
{p} had said {t}. Nobody mentions it, all day = {p} hatte „{t}“ gesagt. Niemand erwähnt es, den ganzen Tag
the lighthouse on the next headland = der Leuchtturm auf der nächsten Landzunge
a farmer with a cold = ein Bauer mit Schnupfen
a ferry in the fog = eine Fähre im Nebel
a school class that wants to know everything = eine Schulklasse, die alles wissen will
a lorry driver who has not spoken since Tuesday = ein Fernfahrer, der seit Dienstag mit niemandem gesprochen hat
a weather ship = ein Wetterschiff
a monastery = ein Kloster
an expedition in the ice = eine Expedition im Eis
an island with nine inhabitants = eine Insel mit neun Einwohnern
somebody who is just flying over the house, very high = jemand, der gerade sehr hoch über das Haus fliegt
a biscuit crumb = einen Kekskrümel
the leg of a fly = ein Fliegenbein
an onion = eine Zwiebel
a drop from the pond = einen Tropfen aus dem Teich
a hair, whose is the question = ein Haar, fragt sich nur von wem
the kitchen sponge = den Küchenschwamm
a snowflake that was = eine Schneeflocke, die eine war
pollen = Blütenstaub
salt = Salz
the wing of a moth = einen Mottenflügel
jam = Marmelade
nothing, very sharp = nichts, gestochen scharf
a bottle cap = einen Kronkorken
another bottle cap = noch einen Kronkorken
a bent spoon = einen verbogenen Löffel
a toy car, slightly run over = ein leicht überfahrenes Spielzeugauto
a belt buckle = eine Gürtelschnalle
a key to nothing = einen Schlüssel für nichts
a coin with somebody’s nose on it = eine Münze mit einer fremden Nase drauf
a watch that is right twice a day = eine Uhr, die zweimal am Tag richtig geht
a silver thimble = einen silbernen Fingerhut
a tin with a letter in it = eine Dose mit einem Brief darin
an old medal = einen alten Orden
a small gold bird = einen kleinen goldenen Vogel
Cat Found, Cat Unimpressed = Katze gefunden, Katze unbeeindruckt
Council Discusses Bench Until Dark = Gemeinderat berät bis in die Nacht über Bank
Man Paints Fence, Fence Wins = Mann streicht Zaun, Zaun gewinnt
Local Marrow Too Big for Door = Kürbis passt nicht durch die Tür
Bus Arrives on Time, Nobody Ready = Bus pünktlich, niemand fertig
Who Keeps Ringing at Number Four? = Wer klingelt ständig bei Nummer vier?
Choir Seeks Tenor, Any Tenor = Chor sucht Tenor, irgendeinen
Lost: One Glove. Found: Another = Verloren: ein Handschuh. Gefunden: ein anderer
Mayor Opens New Ditch = Bürgermeisterin eröffnet neuen Raben
Fresh Fish Sings Every Friday = Jeden Freitag frischer Tisch
Public Bathing in Soup = Baden im Tee verboten
Dogs Must Be Carried, Owners on a Lead = Hunde bitte tragen, Besitzer an die Leine
a bar of soap = ein Stück Seife
a leaflet = ein Flugblatt
a bottle of ginger beer = eine Flasche Ingwerbier
a dress = ein Kleid
a bonsai = ein Bonsai
A bar of soap by {p} lies on the market table now = Ein Stück Seife von {p} liegt jetzt auf dem Markttisch
A leaflet by {p} lies on the market table now = Ein Flugblatt von {p} liegt jetzt auf dem Markttisch
A dress by {p} lies on the market table now = Ein Kleid von {p} liegt jetzt auf dem Markttisch
A bonsai by {p} lies on the market table now = Ein Bonsai von {p} liegt jetzt auf dem Markttisch
Call the world by radio = Die Welt anfunken
Look through the microscope = Durchs Mikroskop schauen
Sew something to wear = Etwas zum Anziehen nähen
Look after the bonsai = Bonsai pflegen
Look for treasure in the garden = Im Garten nach Schätzen suchen
Look in on the ants = Nach den Ameisen sehen`);
  const rows = (l, f) => l.join('\n').split('\n').map(r => f(...r.split('|')));
  DE_MORE.push({ toString: () => {
    const tx = FUNTX.join('\n').split('\n').filter(l => /^\w+ \d /.test(l)).map(l => l.replace(/^\w+ \d \S+ /, '').replaceAll('{x}', '{t}')), de = lines.join('\n').replaceAll('{x}', '{t}').split('\n');
    if (tx.length !== de.length) console.error('German lines of 0c-de-w-fun.js do not fit FUNTX', tx.length, de.length);
    return [...rows(things, (k, n, d) => `@${OBJ[k].n} = ${n}\n${OBJ[k].d1} = ${d}`), ...rows(acts, (k, n) => `${(ACTS[k] || OUTDO[k]).n} = ${n}`), ...rows(bad, (k, a, b) => `${PLAYBAD[k][0]} = ${a}\n${PLAYBAD[k][1]} = ${b}`), ...tx.map((l, i) => `${l} = ${de[i]}`), ...rest].join('\n');
  } });
}
