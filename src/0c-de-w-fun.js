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
fdance|die Tanzmatte|Sie zeigt, wo die Füße hinsollen. Die Füße sehen das anders.
fpuppet|das Kasperltheater|Zwei Akte, ein Krokodil, keine zweite Besetzung.
fpaint|der Fingerfarbentisch|Zehn Pinsel, die man immer dabeihat. Vier davon werden wieder sauber.
fpic|das Fingerbild|Eine Kuh, ein Sonnenuntergang oder die Familie. Der Künstler ist gerade einen Keks holen.`];
  const acts = [String.raw`fslot|Autorennen fahren
fdance|Auf der Matte tanzen
fkar|Karaoke singen
ftower|Wackelturm spielen
fskit|Kegeln
fpuppet|Kasperltheater spielen
fpaint|Mit den Fingern malen
fmagic|Zaubern üben
fharp|Harfe spielen`];
  const bad = [String.raw`fslot|Die Rennbahn hat keinen Strom mehr, und zwar in der Kurve, die jeder unterschätzt|Schienen putzen
fdance|Der linke Pfeil der Tanzmatte hat dem Druck nachgegeben|Linken Pfeil reparieren
fkar|Die Karaokebox spielt nur noch das Vorspiel, immer wieder|Über das Vorspiel hinauskommen`];
  const lines = [String.raw`{p.s} Auto hält die Kurve für einen Vorschlag und findet sich unter dem Sofa wieder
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
{p} hat auf einer Hochzeit Harfe gespielt: {$} und ein Stück Torte im Koffer`];
  const rest = [String.raw`Join in = Mitmachen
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
Now {p} can do {t} = {p} kann jetzt etwas Neues: {t}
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
{p} hat {x} ausgegraben. Das kommt in den Kasten wie ein Kronjuwel`);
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
{p} reads the sky and says {t} for tomorrow = {p} liest den Himmel und sagt für morgen: {t}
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
  things.push(String.raw`framp|die Skateboardrampe|Geht auf beiden Seiten hoch. In der Mitte liegt man.
frocket|die Pumprakete|Wasser, Luft und keinerlei Steuerung.
fpool|das Planschbecken|Dreißig Zentimeter tief und mittags so warm wie die Kinder.
fsprink|der Rasensprenger|Gedacht für den Rasen. Den Kindern hat das niemand gesagt.
ftug|das Tauziehseil|Zwei Enden und eine Wahrheit.
fhula|die Hula-Hoop-Reifen|Passt allen. Bleibt nicht an allen.
figloo|das Iglu|Ohne Baugenehmigung errichtet. Bis jemand fragt, ist es weg.
flemon|der Limonadenstand|Zehn der Becher, zwanzig für Onkel.
fflea|der Trödeltisch|Was der Dachboden nicht mehr will. Der Dachboden der Nachbarn hat noch Platz.
fshine|der Schuhputzkasten|Zwei Bürsten, ein Tuch, und von unten lernt man viel über Leute.
fhog|das Igelhaus|Erdgeschoss, keine Treppen, ab Oktober ruhige Mieter.
fbat|der Fledermauskasten|Die Mieter schlafen den ganzen Tag, hängen herum und gehen um neun aus.
fnest|der Nistkasten|Ein Zimmer, runde Tür, Meerblick, wenn man hoch genug fliegt.
ffrog|der Froschteich|Man füllt Wasser ein und wartet. Das Orchester kommt von selbst.`);
  acts.push(String.raw`framp|Rampe fahren
frocket|Rakete starten
fpool|Planschen
fsprink|Durch den Sprenger laufen
fcastle|Sandburg bauen
figlo|Im Iglu sitzen
figloo|Ein Iglu bauen
ftug|Tauziehen
fhula|Hula-Hoop machen
fguest|Leise hineinschauen
flemon|Limonade verkaufen
fflea|Trödel verkaufen
fshine|Schuhe putzen`);
  bad.push(String.raw`frocket|Die Rakete liegt nebenan auf dem Dach|Klingeln und Rakete holen`);
  lines.push(String.raw`{p} fährt an. Das Brett macht allein weiter, und zwar sehr gut
{p} fährt allein auf der Rampe, und den guten Sprung hat niemand gesehen
{p} schlägt {q} auf der Rampe um einen blauen Fleck
{p} bleibt einen Moment länger oben, als die Rampe vorgesehen hatte
{p.s} Rakete fällt um und gießt {p.s} Schuhe
{p} zählt allein herunter und sagt zweimal null
{p.s} Rakete fliegt höher als die von {q}. Jetzt suchen beide ihre
{p} gewinnt den Wettlauf ins All. Das Material liegt in der Hecke
{p} sitzt im Planschbecken wie ein König mit sehr wenig Land
{n} Leute im Planschbecken. Das Wasser steht draußen
{p} hat beide Füße in {q.s} Becken gestellt und gibt sie nicht mehr her
{p} läuft durch den Sprenger, als wäre es ein Versehen
Der Sprenger gießt {p} und das Gemüse. Beide wachsen
{p.s} Burg ist ein Hügel. Am Hügel wird noch gebaut
{p} hat eine Sandburg gebaut. Sie steht, bis es regnet
{p} und {q} haben eine Burg gebaut. Für den Graben ist {q} zuständig
Vier Türme, ein Graben, eine Fahne. {p} nimmt Buchungen an
{p} und {q} sitzen im Iglu und erzählen sich, wie warm es ist
{p.s} Seite hat gewonnen. {q} sitzt im Gras und nimmt es dem Gras übel
{p.s} Seite gewinnt, und die andere legt sich geschlossen hin
{p.s} Reifen dreht sich einmal und sucht dann den Boden
{p} lässt den Reifen allein kreisen und zählt laut, mit Aufrunden
{p.s} Reifen kreist noch, als der von {q} längst liegt
{p} gewinnt mit dem Reifen und isst dabei einen Apfel
{p} sagt ihnen Hallo, so laut eine kleine Stimme kann. Jetzt sind sie ausgegangen
{p} schaut ganz leise hinein. Es wohnt noch niemand da, und geweckt wurde auch keiner
{p} schaut hinein und sieht {x}
{p} zeigt {q}: {x}. Vier Minuten lang sagt niemand ein Wort
{q} trinkt {p.s} Limonade tapfer aus. Der Zucker steht noch in der Küche
{p} wartet hinter der Limonade. Die Limonade verliert die Hoffnung
{p} hat {n} Becher Limonade für {$} verkauft und zählt zweimal nach
{n} Becher, {$}. {p} denkt über eine zweite Straße nach
{p} hat den ganzen Nachmittag auf die alten Sachen aufgepasst. Es sind noch alle da
{p} hat {n} alte Sachen für {$} verkauft. Der Dachboden atmet auf
{n} Sachen weg, {$} in der Dose. {p} würde auch den Tisch verkaufen
{p} hat {q.s} Schuh geputzt, die Socke und etwas vom Bein
{p} sitzt am Kasten. Alle tragen Sandalen
{p} hat {n} Paar Schuhe für {$} poliert. Man könnte sich darin rasieren
{n} Paar, {$}. Die Leute machen einen Umweg, um an {p} vorbeizukommen`);
  rest.push(String.raw`{p}’s rocket went {n} metres up. That is the record of the house = {p.s} Rakete ist {n} Meter hoch geflogen. Das ist Hausrekord
{p}’s rocket lies on the roof next door. {t} = {p.s} Rakete liegt nebenan auf dem Dach. {t}
It is the third this year = Es ist die dritte in diesem Jahr
Somebody has to ring there now = Jetzt muss da jemand klingeln
{p} keeps the hoop up for {n} rounds without looking down = {p} hält den Reifen {n} Runden lang oben, ohne hinzusehen
{p} pays {$} for the ugly vase. Nobody dares to laugh until the gate has closed = {p} zahlt {$} für die hässliche Vase. Gelacht wird erst, als das Gartentor zu ist
Buy something = Etwas kaufen
Turned round once in the air above the ramp and came down on the board = Über der Rampe einmal in der Luft gedreht und auf dem Brett gelandet
Built a sandcastle with four towers, a moat and a tenant = Eine Sandburg mit vier Türmen, Graben und Mieter gebaut
Sold eight cups of lemonade in one day and felt like a company = An einem Tag acht Becher Limonade verkauft und sich wie eine Firma gefühlt
Shone sixteen shoes in one day and recognises people by them = An einem Tag sechzehn Schuhe geputzt und Leute daran wiedererkannt
Sold the whole attic and bought some of it back = Den ganzen Dachboden verkauft und einen Teil zurückgekauft
The rain has moved into the sandcastle and taken it along = Der Regen ist in die Sandburg eingezogen und hat sie mitgenommen
The igloo is a puddle now. It was a good puddle, as houses go = Das Iglu ist jetzt eine Pfütze. Für ein Haus eine gute Pfütze
Built an igloo with help and lived in it until supper = Mit Hilfe ein Iglu gebaut und bis zum Abendessen darin gewohnt
Built an igloo alone and lived in it until supper = Allein ein Iglu gebaut und bis zum Abendessen darin gewohnt
{p} and {q} have built an igloo. There is already a rule about shoes = {p} und {q} haben ein Iglu gebaut. Es gibt schon eine Regel wegen der Schuhe
{p} has built an igloo and is not at home for anybody = {p} hat ein Iglu gebaut und ist für niemanden zu Hause
nobody at home = niemanden
a hedgehog who snores = einen Igel, der schnarcht
two hedgehogs who avoid each other = zwei Igel, die sich aus dem Weg gehen
a hedgehog with young as big as chestnuts = eine Igelin mit Jungen, groß wie Kastanien
a bat, upside down = eine Fledermaus, kopfüber
five bats in a row = fünf Fledermäuse in einer Reihe
a whole nursery, upside down = eine ganze Kinderstube, kopfüber
a tit with a straw in its beak = eine Meise mit einem Halm im Schnabel
five eggs and a stern look = fünf Eier und einen strengen Blick
five open beaks = fünf offene Schnäbel
only water, and that is quite still = nur Wasser, und das ist ganz still
a cloud of spawn = eine Wolke Laich
two hundred tadpoles and no plan = zweihundert Kaulquappen und keinen Plan
frogs on every stone = Frösche auf jedem Stein
A hedgehog has moved in under the leaves. It brought its own = Unter dem Laub ist ein Igel eingezogen. Eigenes Laub hat er mitgebracht
The hedgehog has company now. One hears them at supper = Der Igel hat jetzt Gesellschaft. Beim Abendessen hört man sie
There are small hedgehogs in the hedgehog house, still quite soft = Im Igelhaus gibt es kleine Igel, noch ganz weich
The young hedgehogs have left, one after the other and without a word = Die jungen Igel sind gegangen, einer nach dem anderen und ohne ein Wort
Something has moved into the bat box. It only comes out when nobody can see it = In den Fledermauskasten ist etwas eingezogen. Es kommt nur heraus, wenn man es nicht sieht
There are five bats in the box now. The mosquitoes are thinking of leaving = Im Kasten sind jetzt fünf Fledermäuse. Die Mücken denken ans Wegziehen
The bats have young. They are the size of a thumb and hold on tight = Die Fledermäuse haben Junge. Sie sind daumengroß und halten sich gut fest
The young bats fly by themselves now, mostly around things = Die jungen Fledermäuse fliegen jetzt selbst, meistens um Sachen herum
A pair of tits has looked at the nest box twice and taken it = Ein Meisenpaar hat den Nistkasten zweimal besichtigt und genommen
There are eggs in the nest box. The father stands about and looks important = Im Nistkasten liegen Eier. Der Vater steht herum und sieht wichtig aus
The eggs in the nest box have hatched, and now everybody is hungry = Im Nistkasten ist geschlüpft worden, und jetzt haben alle Hunger
The young tits have flown. One of them needed to be talked to for a long time = Die jungen Meisen sind ausgeflogen. Einer musste man lange zureden
There is something like tapioca in the frog pond. It is looking at us = Im Froschteich schwimmt etwas wie Grießbrei. Es schaut uns an
The frog pond is full of tadpoles. They have no idea what is coming = Der Froschteich ist voller Kaulquappen. Sie ahnen nicht, was kommt
The first frogs sit on the edge of the pond and rehearse = Die ersten Frösche sitzen am Teichrand und proben
The frogs have set out. A few have stayed for the acoustics = Die Frösche sind losgezogen. Ein paar sind wegen der Akustik geblieben
Saw three hedgehogs no bigger than chestnuts = Drei Igel gesehen, nicht größer als Kastanien
Stood in the garden at dusk and heard the young bats set out = In der Dämmerung im Garten gestanden und die jungen Fledermäuse losfliegen gehört
Was there when the smallest tit let go of the edge = Dabei gewesen, als die kleinste Meise den Rand losließ
Sat by the pond until the frogs forgot about it and began = So lange am Teich gesessen, bis die Frösche es vergaßen und anfingen
Send up the rocket = Rakete steigen lassen
Clear out the attic and sell it = Dachboden ausräumen und verkaufen
Earn something with shoes = Mit Schuhen etwas verdienen
Pull at the same rope = An einem Strang ziehen
See who has moved into the garden = Nachsehen, wer im Garten eingezogen ist`);
  const rows = (l, f) => l.join('\n').split('\n').map(r => f(...r.split('|')));
  DE_MORE.push({ toString: () => {
    const tx = FUNTX.join('\n').split('\n').filter(l => /^\w+ \d /.test(l)).map(l => l.replace(/^\w+ \d \S+ /, '').replaceAll('{x}', '{t}')), de = lines.join('\n').replaceAll('{x}', '{t}').split('\n');
    if (tx.length !== de.length) console.error('German lines of 0c-de-w-fun.js do not fit FUNTX', tx.length, de.length);
    return [...rows(things, (k, n, d) => `@${OBJ[k].n} = ${n}\n${OBJ[k].d1} = ${d}`), ...rows(acts, (k, n) => `${(ACTS[k] || OUTDO[k]).n} = ${n}`), ...rows(bad, (k, a, b) => `${PLAYBAD[k][0]} = ${a}\n${PLAYBAD[k][1]} = ${b}`), ...tx.map((l, i) => `${l} = ${de[i]}`), ...rest].join('\n');
  } });
}
