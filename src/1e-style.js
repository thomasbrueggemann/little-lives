/* ============================================================
   Things of which there is only one each: what they cost, where they go, which shapes there are.
   gen = who makes them (3m-style.js), sh = shapes one can choose (without a choice the dice decide)
   ============================================================ */
const styFrames=['#2a2a2e','#f3efe6','#b98a55','#5b3a26','#dcb75e'],stySizes=['Small','Wide','Tall','Square','Long','Pair','Row of three'];
{
  const F={as:'painting',cols:styFrames,km:['paint','paint','wood','wood','metal'],layer:'wall',sh:stySizes},P={gen:'plant',cols:['#c2674a','#efe9dc','#3d5a68','#2c2e35','#c9a26a'],km:['stone','cer','cer','cer','fab'],as:'plant',acts:['admire']},Q={gen:'rug',as:'rug',layer:'rug',cols:['#a8483e','#2f4f6f','#c9b48f','#5f7a5a','#2c2e35','#d99a5a'],km:['fab','fab','fab','fab','fab','fab'],sh:['Medallion','Flat weave','Diamonds','Stripes','Checks','Loose shapes','Garden']};
  for(const[t,cat,p,env,x]of[
    ['gland','decor',220,6,{...F,gen:'pic',pic:'land',fm:[1,1,2,4,5,6]}],['gstill','decor',190,5,{...F,gen:'pic',pic:'still',fm:[1,1,3,0]}],['gabst','decor',260,6,{...F,gen:'pic',pic:'abstr',fm:[2,3,1,5,6,4]}],['gport','decor',340,8,{...F,gen:'pic',pic:'portr',fm:[2,2,0]}],
    ['gpost','decor',30,2,{...F,gen:'pic',pic:'post',fm:[2,2,2,5]}],['gkid','decor',10,2,{...F,gen:'pic',pic:'kid',fm:[1,0,2,5]}],['gmap','decor',75,4,{...F,gen:'pic',pic:'map',fm:[1,4,1]}],
    ['gbig','decor',640,11,{...F,gen:'pic',w:2,sh:['Landscape','Colours','Table and flowers','Old map','In three parts']}],['galbum','decor',95,5,{...F,gen:'album',pics:[],as:'photos',acts:['newpic'],sh:['One','Pair','Three','Four','Five']}],
    ['gfloor','decor',130,6,{...P,sh:['Upright','Fern','Broad leaves','Little tree','Palm','Cactus','In bloom','Climber']}],['gpot','decor',35,3,{...P,layer:'top',acts:[],sh:['Rosette','Fern','Orchid','Cactus','Trailing','Tulips','Spider plant']}],['ghang','decor',60,5,{...P,layer:'ceil',acts:[],sh:['Ivy','Pearls','Spider plant','Fern']}],['gseas','decor',25,3,{...P,gen:'season',layer:'top',acts:[]}],
    ['gvase','decor',55,3,{gen:'vase',layer:'top',cols:['#e9e2d2','#c2674a','#3f6f78','#2c2e35','#8a9a7a','#d9a83a'],km:['cer','stone','cer','cer','cer','cer'],sh:['Empty','Dry grass','Blossom twigs','Flowers']}],
    ['gsculp','decor',680,11,{gen:'sculp',cols:['#e9e5dc','#b08d4a','#3a3c40','#8a5732','#c2674a'],km:['stone','metal','stone','wood','stone'],as:'statue',acts:['admire'],sh:['Knot','Couple','Stones','Ring','Twist','Wader','Goat']}],['gfig','decor',90,4,{gen:'sculp',layer:'top',cols:['#e9e5dc','#b08d4a','#3a3c40','#8a5732','#c2674a'],km:['cer','metal','stone','wood','cer'],sh:['Knot','Couple','Stones','Ring','Twist','Wader','Goat']}],
    ['grugl','decor',340,8,{...Q,w:3,d:2}],['grugr','decor',180,5,{...Q,w:2,d:2,round:1}],['grugs','decor',170,5,{...Q,w:2,d:2}],['grugn','decor',120,3,{...Q,w:3,d:1}],
    ['gcurt','decor',95,4,{gen:'curt',as:'curtain',layer:'win',acts:['curtain'],cols:['#f3ead6','#b5574a','#5f7f95','#7d9a7a','#d99a2b','#3a3f46'],km:['fab','fab','fab','fab','fab','fab'],sh:['Full length','With a valance','Café curtain','Net','Roman blind','Slats']}],
    ['gmirr','decor',140,4,{gen:'mirr',as:'mirror',layer:'wall',slots:[{at:[0,1]}],acts:['speech','dress'],cols:styFrames,km:F.km,sh:['Round','Arch','Sunburst','Pebble','Honeycomb']}],
    ['gwall','decor',80,4,{gen:'wallx',layer:'wall',cols:['#efe9dc','#c2674a','#3f6f78','#d9a83a','#5f7a5a'],km:['cer','cer','cer','cer','cer'],sh:['Plates','Baskets','Weaving','Wreath','Flying ducks']}],
    ['gshelf','decor',110,5,{gen:'shelf',layer:'wall',cols:['#b98a55','#f3efe6','#5b3a26','#2c2e35'],km:['wood','paint','wood','paint'],sh:['One board','Two boards','Three boards','Box shelf']}],['gbooks','hobby',430,5,{...OBJ.bookcase,gen:'shelf',cols:['#b98a55','#f3efe6','#5b3a26','#2f5d55'],km:['wood','paint','wood','paint'],sh:['Tall','Ladder shelf','Staggered','With doors']}],
  ])OBJ[t]={w:1,d:1,acts:[],n:t,d1:'',...x,cat,p,env};
}
/** English name | words */
String.raw`Landscape in oils|Painted once. There is no second one, the painter checked.
Still life|Fruit that has been fresh for years.
Abstract painting|It means something. Nobody agrees what.
Portrait of somebody|Nobody knows who it is. The eyes know you, though.
Poster|For a place, a film or a fish shop.
Child’s drawing|Ten dollars, straight into the artist’s piggy bank.
Old map|Shows exactly where somebody once was.
Painting for over the sofa|Big enough to end every conversation about the wallpaper.
Album frames|Your own photographs. They hang themselves up, that is, somebody of the family does.
Greenhouse plant|No two alike. This one leans a little.
Pot plant|Small, green and quietly ambitious.
Hanging greenery|Grows downwards. Nobody has told it.
Pot of the season|Whatever is in bloom outside. The pot stays, the rest changes its mind four times a year.
Studio vase|Thrown by hand. You can still see the thumb.
Sculpture|Everybody walks around it once and says “hm”.
Little figure|For the shelf. Must be dusted with respect.
Knotted rug, large|Several winters’ work. Please wipe your feet.
Round rug|No corners to trip over. People manage anyway.
Square rug|Every one with its own pattern and its own mistake.
Runner|For corridors and people in a hurry.
Curtains made to measure|Sewn for this window and no other.
Mirror with a shape|Same face, better frame.
For the wall|Plates, baskets, ducks: whatever Aunt would have hung there.
Wall shelf with things|The things are included. So is the dust, later.
Lived-in bookcase|Read, half of it. The other half looks good.`.split('\n').forEach((l,i)=>{const[n,d]=l.split('|'),t=Object.keys(OBJ).slice(-25)[i];OBJ[t].n=n;OBJ[t].d1=d;});

/* bathroom and stove for every style. Name and description are made of two halves each: the thing | the style */
{
  const A={co:'Farmhouse|Landhaus|The hens approve.|Die Hühner sind einverstanden.',mo:'Loft|Loft|You have to look for the handle.|Den Griff muss man suchen.',mi:'Fifties|Retro|Older than it looks, and proud of both.|Älter, als es aussieht, und stolz auf beides.',gr:'Parlour|Salon|Grandmother would have dusted it by now.|Großmutter hätte es längst abgestaubt.',st:'Shared-flat|Studenten|Half of it is paid for.|Zur Hälfte ist es bezahlt.',el:'Grand|Prunk|Comes with a cloth for fingerprints.|Mit Tuch gegen Fingerabdrücke.',se:'Beach-house|Strandhaus|There is sand in it already.|Sand ist schon drin.',wo:'Workshop|Werkstatt|Eleven bolts hold it together. Twelve came with it.|Elf Schrauben halten es zusammen. Zwölf lagen bei.'},
  K={Loo:'toilet|300|1|toilet|die |toilette|The quietest room in the house.|Das stillste Zimmer im Haus.',Basi:'basin|290|2|washstand|der |waschtisch|Mirror included, compliments are not.|Spiegel inklusive, Komplimente nicht.',Bath:'tub|900|4|bathtub|die |wanne|Up to the chin, please.|Bitte bis zum Kinn.',Stov:'stove|470|2|stove|der |herd|Four rings and a door that stays shut.|Vier Platten und eine Tür, die zubleibt.',Frid:'fridge|620|2|fridge|der |kühlschrank|The light goes off when you shut it. Probably.|Das Licht geht aus, wenn man zumacht. Vermutlich.'};let de='';
  for(const s in homeS)for(const k in K){const[a,b,c,d]=A[s].split('|'),[as,p,env,n,art,w,x,y]=K[k].split('|'),[f,q,e,last]=homeQ[s],P=p*f,u=P>1000?50:P>200?10:5,N=a+' '+n;OBJ[s+k]={...OBJ[as],n:N,pn:0,as,sty:s,q,last,p:Math.round(P/u)*u,env:Math.round(env*e),cols:homeS[s].cw,acts:[...OBJ[as].acts],d1:x+' '+c};de+=`@${N} = ${art}${b}${w}\n${x} ${c} = ${y} ${d}\n`}
  DE_MORE.push(de);
}

/* more papers, paints and floors: P or F and key | name | price | kind | two colours | German. The 7th value: not for neighbours who had a house before */
String.raw`PcoFern|Fern green paint|4|wash|#7f9a72|#73906a|Farngrün
PcoBlue|Blue sprigs on cream|6|sprig|#f6efdf|#5f7f9a|Blaue Zweiglein
PmoInk|Ink|4|wash|#3a4150|#333a48|Tintenblau
PmoClay|Clay below, chalk above|5|half|#f1ebe2|#b9745a|Unten Lehm, oben Kreide
PmiSunb|Sunbursts in teal|9|burst|#e4ece6|#2f6a6e|Petrolfarbene Strahlen
PmiFan|Teal fans|10|fan|#2f6a6e|#e6c98a|Petrolfächer
PgrPlum|Plum damask|11|damask|#5b3a52|#74506a|Pflaumendamast
PgrVine|Forest stripes|7|stripe|#3f5a48|#4d6b56|Waldstreifen
PstPink|Bubblegum check|3|gingham|#fff6f6|#e88aa8|Kaugummikaro
PstMint|Mint waves|4|wave|#e2f3ea|#4fae8f|Minzwellen
PelBlak|Black hexagons|14|hexa|#26282d|#5a5d64|Schwarze Waben
PelRose|Old rose panelling|18|wains|#c79a9a|#d8b0ae|Altrosa Täfelung
PseTile|Harbour tiles|12|metro|#7fb0c4|#e9f1f2|Hafenfliesen
PseCora|Coral stripes|5|stripe|#fbf3ea|#eaa28e|Korallenstreifen
PwoRust|Rust|5|conc|#a5613f|#8a4b30|Rost
PwoPine|Pine boards|9|plank|#c99a62|#a87a4a|Kiefernbretter
FcoBlue|Blue and white kitchen tiles|10|check|#f1ede2|#5f7f9a|Blau-weiße Küchenfliesen
FmoGrey|Smoked herringbone|16|herr|#8b8378|#777066|Geräuchertes Fischgrät
FmiTerr|Terrazzo in apricot|14|terr|#ecc9a8|#8a4a32|Terrazzo in Aprikose
FgrRuby|Ruby carpet with diamonds|13|loz|#6e2233|#8f3a4a|Rubinteppich mit Rauten
FstBoar|Painted boards|5|wide|#8fc0c9|#82b3bd|Gestrichene Dielen
FelHexa|Black and gold honeycomb|22|hexa|#24262c|#b8954a|Waben in Schwarz und Gold
FsePebb|Sand-coloured pebbles|11|penny|#e5d6b8|#b59f78|Sandfarbene Kiesel
FwoIron|Chequer of slate and oak|15|bask|#6d5a45|#4d4a48|Schiefer und Eiche im Wechsel`.split('\n').forEach(l=>{const[k,n,p,kd,a,b,de]=l.split('|'),P=k[0]==='P';(P?PAPERS:FLOORS)[(P?'':'f')+k.slice(1)]=[n,+p,kd,a,b,k.slice(1,3),1];DE_MORE.push(n+' = '+de)});
