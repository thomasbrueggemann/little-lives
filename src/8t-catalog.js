/*    The catalogue: finding one thing among many hundreds.
   shopFacts(t) says what a thing is good for, shopFind() searches and filters, shopDraw()
   draws the shelf. New things need nothing here: whatever is missing in OBJ has a default.
   Optional in OBJ: wd words to be found by ("knife|messer"), ages who it is for ('lctae'). */
/** what is remembered in this browser, for every family: favourites, what was bought last, new things that were looked at */
const shopMem=(()=>{let d={};try{d=JSON.parse(store.get('shop')||'{}')||{}}catch(e){}const l=k=>Array.isArray(d[k])?d[k].filter(x=>typeof x==='string'):[];return{fav:l('fav'),rec:l('rec'),seen:l('seen')}})(),
  shopKeep=()=>store.set('shop',JSON.stringify(shopMem));
const homeShop={q:'',o:0,big:0,n:0,f:{},c:{}};
const SHOPSTEP=innerWidth>1800?64:40;

/* colours */
const SHOPCOL={red:['Red','#c93d38'],orange:['Orange','#e08a3a'],yellow:['Yellow','#e8c14a'],green:['Green','#5f9450'],blue:['Blue','#3f78b5'],purple:['Purple','#8661b0'],pink:['Pink','#e59ab0'],brown:['Brown','#8a5a35'],beige:['Beige','#e6d6b4'],black:['Black','#26282c'],grey:['Grey','#9299a0'],white:['White','#f8f7f2']};
/** the colour somebody would name when they see this one */
function shopHue(hex){
  const m=/^#(..)(..)(..)$/.exec(hex||'');if(!m)return'';const[r,g,b]=m.slice(1).map(x=>parseInt(x,16)/255),a=Math.max(r,g,b),i=Math.min(r,g,b),l=(a+i)/2,s=a===i?0:(a-i)/(1-Math.abs(2*l-1)),h=a===i?0:((a===r?(g-b)/(a-i)+6:a===g?(b-r)/(a-i)+2:(r-g)/(a-i)+4)*60)%360;
  if(l<.17)return'black';if(l>.9||l>.84&&s<.45)return'white';if(s<.13)return l<.27?'black':'grey';
  if(h<14||h>=343)return l>.72?'pink':s<.38&&l<.4?'brown':'red';if(h<43)return l>.72?'beige':l<.46||s<.5?'brown':'orange';if(h<66)return l>.77&&s<.75||s<.36?'beige':l<.36?'brown':'yellow';
  if(h<168)return s<.16?'grey':'green';if(h<250)return s<.17?'grey':h<186&&l<.42?'green':'blue';return h<305?'purple':l>.45?'pink':'purple';
}

/* what a thing is */
/** words for the kinds of things, in both languages: a beanbag has no "armchair" in its name */
const SHOPKIND={chair:'chair|stuhl',armchair:'armchair|easy chair|sessel',sofa:'sofa|couch|settee',bench:'bench|bank',table:'table|dining table|tisch|esstisch',coffee:'coffee table|low table|couchtisch|sofatisch|tisch',counter:'counter|worktop|kitchen|arbeitsplatte|theke',
  nightstand:'nightstand|bedside table|side table|nachttisch|beistelltisch|tischchen',desk:'desk|schreibtisch|tisch',computer:'computer|pc|rechner|desk|schreibtisch',fridge:'fridge|refrigerator|kuhlschrank',stove:'stove|cooker|oven|hob|herd|ofen',ksink:'sink|spule|spulbecken|waschbecken',cupboard:'cupboard|wall cupboard|hangeschrank|schrank',
  toilet:'toilet|loo|klo|toilette|wc',basin:'basin|washbasin|sink|waschbecken|waschtisch',shower:'shower|dusche',tub:'bath|bathtub|badewanne|wanne',bed0:'bed|bett',bed1:'bed|single bed|bett|einzelbett',bed2:'bed|double bed|bett|doppelbett|ehebett',crib:'cot|crib|cradle|baby bed|babybett|bettchen|wiege',dresser:'wardrobe|closet|cupboard|schrank|kleiderschrank',
  bookcase:'bookcase|bookshelf|shelf|shelves|books|regal|bucherregal|bucher',lamp:'lamp|light|floor lamp|lampe|licht|stehlampe',tlamp:'lamp|light|table lamp|lampe|licht|tischlampe|nachttischlampe',clamp:'lamp|light|ceiling lamp|chandelier|lampe|licht|deckenlampe|hangelampe|leuchter',sconce:'lamp|light|wall lamp|lampe|licht|wandlampe',
  rug:'rug|carpet|mat|teppich|laufer',painting:'picture|painting|bild|gemalde',mirror:'mirror|spiegel',curtain:'curtain|curtains|blind|vorhang|gardine|rollo',plant:'plant|pflanze|zimmerpflanze',tv:'tv|television|telly|fernseher|glotze',stereo:'stereo|hifi|music|musikanlage|musik',statue:'statue|sculpture|skulptur|figur',aquarium:'fish|fische',
  fireplace:'fire|chimney|kamin|feuer',vase:'flowers|blumen',tallvase:'flowers|blumen|vase',stairs:'stairs|treppe'};
/** who takes part, for activities that are not for everybody: l toddler, c child, t teenager, a adult, e elder */
const SHOPAGES={cribsleep:'l',pottysit:'l',pushcart:'l',windmobile:'l',highfeed:'l',babymat:'l',toys:'lc',crayons:'c',homework:'ct',hide:'ct',elixir:'ae',bills:'ae',busker:'ae',keepart:'ae',job:'a',novel:'tae',coffee:'tae',drink:'tae',studymech:'tae',tinker:'tae',hang:'tae',iron:'tae',mend:'tae',spray:'tae',photo:'tae'};
const SHOPSKILL={cooking:'spice smoothie setbuffet meal dinner grill soup studycook bake makejam helpcook brew',mechanical:'repair studymech tinker pinball',charisma:'speech drink',body:'dance workout swim kite bury',logic:'stargaze chess homework',creativity:'novel paint piano guitar toys photo letter crayons diary',cleaning:'studyclean laundry hang iron'};
/** work that a thing makes, and what goes with every thing of its kind: no reason to buy it */
const SHOPCHORE=new Set('mend repair scrub clean admire water curtain newpic petclear groceries wash bills takedown putaway weed musicoff petthink lampsw drinkpl hangit smooth beatrug cleartb windclock battery hat unhat gazepic refill foldback foamplay freshfl leanct'.split(' '));
const shopBy={};for(const s in SHOPSKILL)for(const k of SHOPSKILL[s].split(' '))shopBy[k]=s;
const shopActs=t=>(OBJ[t].acts||[]).filter(k=>ACTS[k]),shopAge=k=>PLAYG[k]?.a||PLAYS[k]?.a||SHOPAGES[k]||'lctae',shopSk=k=>ACTS[k].sk||PLAYG[k]?.sk||PLAYS[k]?.sk||shopBy[k];
const shopFact={};
/** what the filters ask for. Reckoned out once for each kind of thing */
function shopFacts(t){
  if(shopFact[t])return shopFact[t];const d=OBJ[t],acts=shopActs(t).filter(k=>!SHOPCHORE.has(k)),need={},sk=new Set();for(const[n,v]of marksOf(t))need[n]=v;for(const k of acts){const s=shopSk(k);if(s)sk.add(s)}if(d.tr?.sk)sk.add(d.tr.sk);
  const ages=d.ages||[...new Set(acts.map(shopAge).join(''))].join('')||'lctae',kid=d.cat==='kids'||!/[ae]/.test(ages)||acts.some(k=>(PLAYG[k]?.t?.[3]||PLAYS[k]?.t?.[3]||'').includes('c'));
  return shopFact[t]={need,sk,ages,kid,acts,col:(d.cols||[]).map(shopHue),room:Object.keys(BYROOM).filter(k=>belongs(t,'r:'+k))};
}
/** things that came with this edition: a short code of every older one stands here */
const shopOlds=new Set('00405r06107f0bb0e90h80hr0hu0i00ll0tg0v50wr10710i10t12q1671jp1np1sc1sy1v921y2382a02bt2cn2dq2ee2gl2jh2oe2ow2p72py2tu2ul2vb2xo2y12y230r31533u3523f23hm3mo3oj3ty3w63wd3yw40y41f43u44a4594bg4e94ec4ge4gm4hb4is4m94om4tb4y452b5a15av5cw5eo5ju5kv5n35re5x95xw5yr65l68b68i68m6ci6dg6hg6jk6mm6pl6t06wn6wp6xt6z374j75b76o7747b77cc7eg7gz7h47h77hb7jr7ld7pu7q57td7tv7wo7zc7zn81i82184r89389m8aq8ew8h08i98lv8mp8qb8sk8uj8yl93993j94596k9949b49bq9by9c39g39h19hp9jp9u79uja21a2za5aa6ua6va6wa6xahaaicamuao6atxavmayeb27b41b4qb4yb7wb93bc6bdibdrbebbhwblcbm3bphbu7c37cabcaqcc1ce5cg4cgmcguchjckucl0cl3cmfcw2cz6d6cd85dbjddyddzde2dirdl2dn4domdoxdqbdtbdvbdvcdvudzwe2he73e9zea2ediee7egtehqeo9ex2ey4ey9f1kf4jf4mf6hfaafaufawfecfh3fhefksfmifmjfmyfp8fqbfu4fwhfyxfyzg2pg5hg6jg75ge7gerghrgnygp1gtngvbgwjgx2gyrh02h1hh23h2wh5jh6uhduhe5hjzhllhoqhr0hs8htahtqhtxhz9i2ki8fia9ie7if5igtijmijsikmil5ilhinbisciw1j5oj6jjdkjegjf8jfxjj6jkpjl9jlyjssjsxjtrjvdjwijzgk0rk1gk1jk48k6ukgskhqkiaklqkn8knvkq3ku6kybkyfkzvl1el24l2cl2jl77l87l92lcvldnlgilk6lkfllsln8lnelojlolltem0wm3sm6em7cm7umc7mgrmhjmiamq9msumx9n1hn59n88n8lnf1nignitnj5njmnk4nopnq4nqgnuanvmo0no3go50o58o9ioagob8ochocqoiioijokqoo6oofoqjor0ouhoyvozfp0kp0sp1ip2np3opbnpcdpe3pfhphbppypr2pr9pysq01q2aq31q3tq6pq6tq75q9jqclqhuqjwqn0qppqqpqyzr02r0ir30r3pr7mralrb3rc2rdyre8rfdrfnrk6rnprryruzrxwrzrs0hs0vs26s9nsamsbksc5sd1sf3sk2skbskvsw1syisz6t2bt2yt35t68tb7tfrth8tivtlktratt8ttntywu2hu5zu91ua3uamublue8uf3ugquj2ul3ullunwuoyuqyus2uscuuruv8uw4uzqv1ev1lv3tv3zv4gv5ov9yvd8vf5vj5vkkvupvvgvx1vzbw6iw7bwb2wbhwc6wdzwinwj2wjlwktwkxwobwpbwqqwrfwu4x06x07x23x2bx5ux6wxarxc9xcvxdoxdxxeexi7xiyxjbxl9xlfxm6xooxp3xquxskxsqxtaxtvxu2y6vy87ya6yc8ycryejyg4yh6ypfyroywhz81z85z8qzd0zeizlfzm8zmszpmzqzzthzu8'.match(/.../g));
const shopCode=t=>(homeHash(t)%46656).toString(36).padStart(3,'0'),shopNew=t=>!shopOlds.has(shopCode(t));

/* searching */
const shopNorm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u00ad’']/g,'').replace(/ß/g,'ss');
const SHOPSTOP=new Set(('a|an|the|for|of|with|to|something|some|thing|things|my|in|and|or|i|want|need|is|which|it|on|at|by|very|new|nice|us|me|can|that|one|our|your|you|ein|eine|einen|einem|einer|der|die|das|den|dem|des|fur|mit|zum|zur|zu|im|am|etwas|was|mein|meine|meinen|und|oder|ich|will|brauche|mochte|man|damit|auf|an|aus|von|sachen|dinge|unser|unsere|neu|schon').split('|'));
/** uses and wishes in both languages, and what answers them: a activity, c shelf, s kind, l where it goes, n need, k skill */
const SHOPTALK=[
  ['cook|cooking|kochen|koch|kuche','a:meal,dinner,soup,grill,micro,toast,bake,fondue s:stove'],['bake|baking|backen|kuchen|cake','a:bake,whisk s:stove'],['eat|food|hungry|hunger|essen|hungrig|snack','n:Hunger'],['drink|trinken|durst|thirsty|juice|saft','a:coffee,drink,cuppa,tea,brew,mixdrink'],['coffee|espresso|kaffee|tea|tee','a:coffee,cuppa,brew,tea'],
  ['sleep|sleeping|schlafen|mude|tired|nap|rest|ausruhen','a:sleep,nap,cribsleep,hammock'],['wash|clean|cleaning|waschen|sauber|putzen|baden','n:Hygiene a:laundry,hoover,robot,wash'],['laundry|clothes|wasche|kleider|kleidung','a:laundry,iron,hang,dress,tryon s:dresser'],['read|reading|book|books|lesen|buch|bucher','a:read,picbook,cookbook,oddread'],['write|writing|schreiben','a:novel,diary,typewrite,letter s:desk'],
  ['learn|study|skill|lernen|uben','k:*'],['work|working|office|arbeiten|arbeit|buro','a:worktask,novel,job s:desk,computer'],['homework|school|hausaufgaben|schule','a:homework,project'],['play|playing|game|games|toy|toys|spielen|spiel|spiele|spielzeug','c:play a:toys,game,padgame,pinball,chess,bricks,dolls,trains'],['music|musik|instrument|concert|konzert','c:band a:piano,guitar,dance,jam,xylo'],
  ['dance|party|guests|feast|tanzen|feier|fest|gaste|besuch','a:dance,drink,dinner,grill,karaoke,charades s:sofa'],['sport|sports|fitness|exercise|training|trainieren|muskeln','k:body'],['paint|painting|draw|art|malen|zeichnen|kunst|basteln','a:paint,crayons,numbers,pottery s:painting,statue'],['garden|outside|outdoor|outdoors|garten|draussen','c:garden'],
  ['child|children|kid|kids|kind|kinder|enkel','x:kid'],['baby|toddler|babies|kleinkind|saugling','a:cribsleep,babymat,highfeed,pottysit,windmobile,pushcart,cuddly s:crib'],['gift|present|presents|geschenk|geschenke|schenken|birthday|geburtstag','x:gift'],['light|bright|dark|licht|hell|dunkel|beleuchtung','c:light x:light'],['warm|cold|heating|warme|kalt|heizung|heizen','x:warm'],
  ['cosy|cozy|comfortable|comfy|gemutlich|bequem','n:Comfort'],['sit|sitting|seat|seats|sitzen|sitz','a:sit'],['storage|tidy|aufraumen|stauraum','s:dresser,bookcase,cupboard'],['beautiful|pretty|decoration|ornament|deko|schon|dekoration|schmuck|verschonern','c:decor'],['wall|wand','l:wall'],['ceiling|decke','l:ceil'],['window|fenster','l:win'],
  ['pet|pets|animal|animals|dog|cat|tier|tiere|hund|katze','c:pets'],['shop|sell|laden|verkaufen','c:shop'],['car|cars|auto|autos|fahren|drive','c:car'],['safe|safety|sicher|sicherheit|fire|feuer|burglar|einbrecher','c:safe'],['fun|bored|boring|spass|langweilig|langeweile','n:Fun'],['friends|company|together|freunde|zusammen|gesellschaft','n:Social'],
  ['bathroom|bad|badezimmer','c:bath'],['bedroom|schlafzimmer','r:bedroom'],['kitchen|kuche','r:kitchen'],['nursery|kinderzimmer','r:kids'],['living|wohnzimmer|lounge','r:living'],['study|arbeitszimmer','r:study'],
].map(([w,r])=>[w.split('|'),r]);
const shopRule=(t,r)=>r.split(' ').some(p=>{const d=OBJ[t],F=shopFacts(t),v=p.slice(2).split(',');switch(p[0]){case'a':return F.acts.some(k=>v.includes(k));case'c':return v.includes(d.cat);case's':return v.includes(asT({type:t}));case'l':return v.includes(d.layer);case'n':return F.need[v[0]]>1;case'k':return v[0]==='*'?F.sk.size>0:F.sk.has(v[0]);case'r':return F.room.includes(v[0]);
  case'x':return v[0]==='kid'?F.kid:v[0]==='gift'?!!d.p&&d.p<=280&&d.w*d.d===1&&!d.stair&&!['bath','safe','table','kitchen','car','shop','build','light'].includes(d.cat)&&d.layer!=='win'&&d.layer!=='rug'&&(d.cat!=='seat'):v[0]==='light'?!!d.light:v[0]==='warm'?!!d.warm||asT({type:t})==='fireplace':false}return false});
const SHOPTINT=Object.entries({red:'red|rot',orange:'orange',yellow:'yellow|gelb|golden',green:'green|grun',blue:'blue|blau|turquoise|turkis',purple:'purple|violet|violett|lila',pink:'pink|rosa|rose',brown:'brown|braun',beige:'beige|cream|creme',black:'black|schwarz',grey:'grey|gray|grau',white:'white|weiss'}).flatMap(([k,l])=>l.split('|').map(w=>[w,k]));
const shopTint=w=>SHOPTINT.find(([n])=>w===n||w.length-n.length<3&&w.startsWith(n)&&/^(e|er|es|en|em|r|s|n|ish)$/.test(w.slice(n.length)))?.[1];
/** the words of every thing in the language of the page and in English: name, kind, the rest, description */
let shopIx=null;
function shopIndex(){
  if(shopIx?.l===Lang.id)return shopIx.m;const m=new Map(),say=s=>s?shopNorm(s+' '+Lang.t(s)):'',acts={};for(const k in ACTS)acts[k]=typeof ACTS[k].n==='string'?say(ACTS[k].n):'';
  for(const t in OBJ){const d=OBJ[t];if(d.sys)continue;m.set(t,[say(d.n),' '+(SHOPKIND[asT({type:t})]||'').replace(/\|/g,' ')+' '+shopNorm((d.wd||'')+(d.gen?'|unique|einzelstück|unikat':'')).replace(/\|/g,' ')+' '+t.toLowerCase(),say(d.sty&&homeS[d.sty]?.n)+' '+say(CATS[d.cat])+' '+shopFacts(t).room.map(k=>say(BYROOM[k])).join(' '),shopFacts(t).acts.map(k=>acts[k]).join(' '),say(d.d1)].map(s=>' '+s.replace(/[^\p{L}\p{N}]+/gu,' ')))}
  shopIx={l:Lang.id,m};return m;
}
/** how well a word fits, 0 not at all. W: name, kind, shelf and style, activities, description */
const SHOPW=[[8,5],[10,3],[4,0],[3,0],[0,0]];
function shopHit(W,w){let s=0;W.forEach((x,i)=>{const at=x.indexOf(w);if(at<0)return;s=Math.max(s,x.includes(' '+w+' ')?SHOPW[i][0]+2:x.includes(' '+w)?SHOPW[i][0]:w.length>2?SHOPW[i][1]:0)});return s}
/** one letter wrong, missing, too many or swapped */
function shopNear(a,b){if(Math.abs(a.length-b.length)>1||a[0]!==b[0]&&a[1]!==b[1])return false;let i=0;while(i<a.length&&a[i]===b[i])i++;const x=a.slice(i),y=b.slice(i);return x.slice(1)===y.slice(1)||x===y.slice(1)||x.slice(1)===y||x[0]===y[1]&&x[1]===y[0]&&x.slice(2)===y.slice(2)}
/** what was typed, taken apart: { w words, max price, dear 1 or -1, col } */
function shopAsk(q){
  const A={w:[],max:0,min:0,dear:0,col:'',near:''};let s=' '+shopNorm(q)+' ';const num=x=>+x.replace(/[.,](?=\d{3}\b)/g,'').replace(',','.');
  s=s.replace(/\b(under|below|less than|up to|max|maximal|unter|bis|hochstens|weniger als)\s*\$?\s*(\d[\d.,]*)\s*\$?|<\s*\$?(\d[\d.,]*)/g,(m,a,b,c)=>{A.max=num(b||c);return' '}).replace(/\b(over|above|more than|from|uber|ab|mehr als|mindestens)\s*\$?\s*(\d[\d.,]*)\s*\$?/g,(m,a,b)=>{A.min=num(b);return' '}).replace(/\$\s*(\d[\d.,]*)|(\d[\d.,]*)\s*\$/g,(m,a,b)=>{A.max||=num(a||b);return' '});
  for(const w of s.split(/[^\p{L}\p{N}]+/u)){if(!w||SHOPSTOP.has(w))continue;if(/^(cheap|cheapest|cheaper|inexpensive|gunstig|billig|preiswert)(e|er|es|en|ste|sten)?$/.test(w)){A.dear=-1;continue}if(/^(expensive|dear|luxury|luxurious|teuer|teure|luxus|edel)(e|er|es|en|ste|sten|r|s|n)?$/.test(w)){A.dear=1;continue}const c=shopTint(w);if(c){A.col=c;continue}A.w.push(w)}
  return A;
}
/** when something fits well, what only fits a little is left out */
const shopTop=l=>{const m=Math.max(0,...l.map(x=>x[1]))*.42;return l.filter(x=>x[1]>=m)};
/** every thing that fits: [[type, points]]. Tries the spelling and the halves of long German words before it gives up */
function shopFind(q,list){
  const A=shopAsk(q),ix=shopIndex(),stem=w=>w.length>4?w.replace(/(ern|en|er|es|em|e|s|n)$/,''):w;let out=[];
  const run=words=>shopTop(list.map(t=>{const d=OBJ[t],W=ix.get(t);if(!W||A.max&&!(d.p<=A.max)||A.min&&!(d.p>=A.min)||A.col&&!shopFacts(t).col.includes(A.col))return null;let s=0;for(const[w,rules]of words){let h=shopHit(W,w);if(h<3&&w.length>4)h=Math.max(h,shopHit(W,stem(w))-1);if(h<6&&rules.some(r=>shopRule(t,r)))h=6;if(!h)return null;s+=h}return[t,s]}).filter(Boolean));
  const rules=w=>SHOPTALK.filter(([l])=>l.some(x=>x===w||w.length>3&&x.startsWith(w)||x.length>3&&w.startsWith(x)&&w.length-x.length<3)).map(r=>r[1]);out=run(A.w.map(w=>[w,rules(w)]));
  if(!out.length&&A.w.length){
    const all=new Set(),known=w=>rules(w).length>0||[...ix.values()].some(W=>shopHit(W,w)>2);for(const W of ix.values())for(const x of(W[0]+W[1]).split(' '))if(x.length>3)all.add(x);for(const[l]of SHOPTALK)for(const x of l)all.add(x);
    /* two words in one: Kinderbett, Gartenstuhl */
    const split=w=>{for(let i=w.length-3;i>2;i--){const a=w.slice(0,i),b=w.slice(i);if(all.has(b)||SHOPTALK.some(([l])=>l.includes(b)))for(const x of[a,a.replace(/s$/,''),a.replace(/n$/,'')])if(x.length>2&&(all.has(x)||SHOPTALK.some(([l])=>l.includes(x))))return[x,b]}};
    let ch=0;const v=A.w.flatMap(w=>{if(known(w))return[w];const h=split(w);if(h)return h;const n=w.length>3&&[...all].find(x=>shopNear(w,x));if(n)ch=1;return[n||w]});out=run(v.map(w=>[w,rules(w)]));if(ch&&out.length)A.near=v.join(' ');
    if(!out.length&&(v.length>1||A.col||A.max)){const f=[A.col,A.max,A.min];A.col='';A.max=A.min=0;out=list.map(t=>[t,v.reduce((n,w)=>n+(shopHit(ix.get(t),w)>=5||rules(w).some(r=>shopRule(t,r))?1:0),0)*2+(shopFacts(t).col.includes(f[0])?1:0)]);const m=Math.max(0,...out.map(x=>x[1]));out=m>1?out.filter(x=>x[1]===m):[];A.some=out.length>0;if(!A.some)[A.col,A.max,A.min]=f}
  }
  return[out,A];
}

/* the filters */
const SHOPNEED={Hunger:'🍽️',Comfort:'🛋️',Energy:'💤',Hygiene:'🧼',Bladder:'🚽',Fun:'🎈',Social:'💬',Looks:'✨'};
/** group: [title, choices {value: [label, icon or colour]}, test (thing, value)] */
const SHOPSIEVE={
  sty:['Furniture style',()=>Object.fromEntries(homeKeys.map(k=>[k,[homeS[k].n,homeS[k].ic]])),(t,v)=>OBJ[t].sty===v],
  col:['Colour',()=>Object.fromEntries(Object.entries(SHOPCOL).map(([k,v])=>[k,[v[0],v[1]]])),(t,v)=>shopFacts(t).col.includes(v)],
  room:['For which room',()=>Object.fromEntries(Object.entries(BYROOM).map(([k,v])=>[k,[v]])),(t,v)=>shopFacts(t).room.includes(v)],
  need:['Good for',()=>Object.fromEntries(Object.entries(SHOPNEED).map(([k,v])=>[k,[k,v]])),(t,v)=>shopFacts(t).need[v]>1],
  sk:['Practises',()=>Object.fromEntries(Object.entries(SKILLS).map(([k,v])=>[k,[v]])),(t,v)=>shopFacts(t).sk.has(v)],
  max:['Price',()=>Object.fromEntries([['can',['I can afford it','💰']],...[100,300,1000].map(n=>[n,[`Up to ${money(n)}`]])]),(t,v)=>v==='can'?OBJ[t].p<=G.money:OBJ[t].p<=+v],
  more:['Only',()=>({kid:['For children','🧸'],nu:['New things','🆕'],fav:['Favourites','♥'],own:['Already here','🏠']}),(t,v)=>v==='kid'?shopFacts(t).kid:v==='nu'?shopNew(t):v==='fav'?shopMem.fav.includes(t):shopOwn().has(t)],
};
const shopFree=()=>Object.keys(homeShop.f).filter(k=>homeShop.f[k]);
const shopPass=(t,not)=>shopFree().every(k=>k===not||SHOPSIEVE[k][2](t,homeShop.f[k]));
const shopReal=t=>{const d=OBJ[t];return!d.sys&&d.cat!=='build'&&!!CATS[d.cat]};
/** how many of each kind stand in the house */
let shopOwned=null,shopOwnedAt='';
function shopOwn(){const k=L.objs.length+'/'+(L.objs[L.objs.length-1]?.id||0);if(!shopOwned||shopOwnedAt!==k){shopOwned=new Map();for(const o of L.objs)shopOwned.set(o.type,(shopOwned.get(o.type)||0)+1);shopOwnedAt=k}return shopOwned}
const shopWorth=t=>{const d=OBJ[t],f=homeShop.f,F=shopFacts(t);if(f.need)return F.need[f.need]*100+(d.q||1)*10+(d.env||0);if(f.sk)return(d.tr?.sk===f.sk?d.tr.rate*100:50)+(d.q||1)*10;return Object.values(F.need).reduce((a,b)=>a+b*b,0)*10+(d.q||1)*30+(d.env||0)};
const shopPrice=t=>OBJ[t].asp||OBJ[t].p||(homeShop.o===1?-1:1e6),SHOPORDER=['Cheap first','Dear first','By style','Best first'],shopSort=(l,o)=>l.sort((a,b)=>o===1?shopPrice(b)-shopPrice(a):o===2?homeKeys.indexOf(OBJ[a].sty)-homeKeys.indexOf(OBJ[b].sty)||shopPrice(a)-shopPrice(b):o===3?shopWorth(b)-shopWorth(a)||shopPrice(a)-shopPrice(b):shopPrice(a)-shopPrice(b));
const homeSeen=()=>({all:'Everything',...(shopMem.rec.some(t=>OBJ[t])?{rec:'Bought lately'}:{}),...(shopMem.fav.some(t=>OBJ[t])?{fav:'Favourites'}:{})});
/** what stands on shelf k; 8f-cards asks here */
function homeSift(k,l){
  if(k==='all')l=Object.keys(OBJ).filter(t=>shopReal(t)&&OBJ[t].p&&!OBJ[t].asp&&!OBJ[t].job&&!OBJ[t].hon);else if(k==='rec'||k==='fav')return shopMem[k].filter(t=>OBJ[t]&&!OBJ[t].sys);return shopSort(l,homeShop.o);
}
/** what is shown now: { l things, more how many stand on other shelves, A what was asked } */
function shopList(){
  const S=homeShop;if(S.q.trim()){const[hits,A]=shopFind(S.q,Object.keys(OBJ).filter(shopReal)),l=hits.filter(([t])=>shopPass(t)),o=A.dear>0?1:S.o,pt=new Map(l),b=t=>Math.min(3,Math.floor(pt.get(t)/A.w.length/4));shopSort(l.map(x=>x[0]),o);const s=shopSort(l.map(x=>x[0]),o);return{l:o||A.dear?s:s.sort((x,y)=>b(y)-b(x)),more:0,A}}
  const all=goodsIn(buyCat),l=all.filter(t=>shopPass(t));return{l,more:shopFree().length&&buyCat!=='all'?homeSift('all',[]).filter(t=>shopPass(t)&&!l.includes(t)).length:0,A:null};
}
/** the colour a thing is shown in: chosen on its card, or the one that was looked for */
const shopTone=(t,A)=>homeShop.c[t]??Math.max(0,shopFacts(t).col.indexOf(A?.col||homeShop.f.col||'-'));

/* the page about one thing */
const SHOPWHO=[['l','For the very small'],['lc','For small children'],['c','For children'],['ct','For children and teenagers'],['tae','From teenagers up'],['ae','For grown-ups']];
const shopFor=t=>{const a=shopFacts(t).ages;if(!shopActs(t).some(k=>!SHOPCHORE.has(k))&&!OBJ[t].ages)return'';return SHOPWHO.find(([k])=>k.length===a.length&&[...k].every(c=>a.includes(c)))?.[1]||''};
const SHOPPLACE={wall:'Hangs on a wall',top:'Stands on a table or a counter',ceil:'Hangs from the ceiling',win:'Hangs at a window'};
{
  const gc=goodCard;goodCard=function(t){
    const was=$('#goodcard')?.dataset.t;gc(t);const e=$('#goodcard');if(!e||!t||was===t)return;const d=OBJ[t],F=shopFacts(t),n=shopOwn().get(t)||0,line=(ic,s)=>e.append(el('p','gline',`<i>${ic}</i><span>${s}</span>`));if(d.gen)line('🎲','No two alike');
    const c=tool?.t===t?tool.c:$(`#goods [data-t="${t}"]`)?.dataset.c;if(+c)e.querySelector('img').src=thumb(t,+c);
    const acts=F.acts.filter(k=>typeof ACTS[k].n==='string');if(acts.length)line(ACTS[acts[0]].ic||'👉',acts.slice(0,3).map(k=>`<u>${ACTS[k].n}</u>`).join(' · ')+(acts.length>3?` <u>+${acts.length-3}</u>`:''));
    if(d.use)line('✨',`<u>${d.use}</u>`);const who=shopFor(t),two=(d.slots||[]).length;if(who)line('👤',`<u>${who}</u>`);if(two>1)line('👥',`<u>Room for ${two}</u>`);if(SHOPPLACE[d.layer])line('📌',`<u>${SHOPPLACE[d.layer]}</u>`);
    const pro=fam().filter(p=>p.job&&JOBS[p.job.k]?.sk.some(s=>F.sk.has(s)));if(pro.length)line('💼',`<u>Useful at work for ${pro.map(p=>esc(p.first)).join(', ')}</u>`);
    if(n)line('🏠',`<u>${n} in the house already</u>`);if(shopNew(t)&&!shopMem.seen.includes(t)){shopMem.seen.push(t);shopKeep();$(`#goods [data-t="${t}"] .hnew`)?.remove()}
  };
}

/* the shelf */
const shopLike=t=>{const l=shopMem.fav,i=l.indexOf(t);if(i<0)l.unshift(t);else l.splice(i,1);shopKeep();snd('click');for(const e of document.querySelectorAll('#goods [data-t]'))if(e.dataset.t===t)e.classList.toggle('fav',i<0);drawToolbar()};
/** bought: remembered for the shelf "Bought lately" */
function homeSaw(t){shopMem.rec=[t,...shopMem.rec.filter(x=>x!==t)].slice(0,30);shopKeep()}
function shopCard(t,A){
  const d=OBJ[t],lk=lockOf(t),n=shopOwn().get(t),cols=d.cols||[],c=Math.min(shopTone(t,A),Math.max(0,cols.length-1)),m=marksOf(t).slice(0,2).map(([k,v])=>SHOPNEED[k]?`<b>${SHOPNEED[k]}</b>${v}`:'').join(' ');
  const e=btn(`<img alt=""><b>${d.n}</b><small>${d.asp?d.asp.toLocaleString('en-US')+' pts':lk?'🔒':d.job||d.hon?'A gift':money(d.p)}${d.sty&&homeS[d.sty]?` <em>${homeS[d.sty].ic}</em>`:''}</small><i class="hmk">${m}</i>${cols.length>1?`<span class="hdots">${cols.slice(0,6).map((x,i)=>`<u data-c="${i}" style="--c:${x}"${i===c?' class="on"':''}></u>`).join('')}</span>`:''}<span class="hown"${n?'':' hidden'}>${n?`${n}×`:''}</span>${shopNew(t)&&!shopMem.seen.includes(t)?'<span class="hnew">New</span>':''}<span class="hfav" aria-hidden="true">♥</span>`,ev=>{
    if(ev.target.closest?.('.hfav')){shopLike(t);return}if(lk){snd('deny');note(lk,'🔒');$('#info').textContent=lk;return}
    const u=ev.target.closest?.('u[data-c]'),k=u?+u.dataset.c:+e.dataset.c||0;if(u){homeShop.c[t]=k;shopTurn(e,k)}if(touch&&tool?.t===t&&!tool.moving&&tool.c===k){clearTool();return}pickItem(t,k);$('#info').textContent=d.d1||'';
  },'good'+(lk?' off':'')+(shopMem.fav.includes(t)?' fav':''));
  e.title=d.d1||'';e.dataset.t=t;e.dataset.c=c;const im=e.querySelector('img');if(thumbs[t+c])im.src=thumbs[t+c];else homeEye(im,()=>thumb(t,+e.dataset.c));return e;
}
/** the card shows another colour */
function shopTurn(e,k){if(+e.dataset.c===k)return;e.dataset.c=k;e.querySelectorAll('u[data-c]').forEach(u=>u.classList.toggle('on',+u.dataset.c===k));e.querySelector('img').src=thumb(e.dataset.t,k);const g=$('#goodcard');if(g?.dataset.t===e.dataset.t)g.querySelector('img').src=thumb(e.dataset.t,k)}
/** pictures are made one after the other, and only for what can be seen */
const homeEye=(()=>{const todo=new Map();let on=0;const go=()=>{const e=todo.keys().next().value;if(!e){on=0;return}const f=todo.get(e);todo.delete(e);if(e.isConnected)e.src=f();setTimeout(go,6)},io=new IntersectionObserver(l=>{for(const x of l)if(x.isIntersecting&&x.target._f){todo.set(x.target,x.target._f);x.target._f=null;io.unobserve(x.target);if(!on){on=1;setTimeout(go,0)}}},{rootMargin:'0px 200px'});return(e,f)=>{e._f=f;io.observe(e)}})();
/** a long shelf is put up in pieces: the next one when its end comes near */
const shopEnd=new IntersectionObserver(l=>{if(l.some(x=>x.isIntersecting)&&shopNext)shopNext()},{rootMargin:'0px 500px 300px 500px'});let shopNext=null;
/** the whole catalogue of the buy mode: tabs c, goods g */
function shopDraw(c,g){
  const S=homeShop,SH=shelves(),find=!!S.q.trim();if(!SH[buyCat]&&!belongsTo(buyCat))buyCat=Object.keys(SH)[0];const s2=btn(byRoom?'By room':'By kind',()=>sortBy(!byRoom),'sortby');s2.title='Sort the catalogue by room or by kind';c.append(s2);
  for(const k in SH)c.append(btn(SH[k],()=>{buyCat=k;S.q='';$('#shopq').value='';g._key='';drawCatalog()},!find&&buyCat===k?'on':''));
  const{l,more,A}=shopList(),key=[buyCat,S.q,S.o,JSON.stringify(S.f)].join('|');if(g._was!==key){g._was=key;S.n=SHOPSTEP;g._top=0}else if(g._top){const y=g._top;requestAnimationFrame(()=>g.scrollTop=y)}g.onscroll=()=>g._top=g.scrollTop;
  let at=0;const end=el('span','hend'),add=to=>{const f=document.createDocumentFragment();for(;at<Math.min(to,l.length);at++)f.append(shopCard(l[at],A));end.before(f);if(at>=l.length){shopEnd.unobserve(end);end.remove();shopNext=null;if(more)g.append(btn(`<b>${more} more on other shelves</b><small>Show all</small>`,()=>{buyCat='all';drawCatalog()},'good hmore'))}};
  g.append(end);shopNext=()=>{S.n=at+SHOPSTEP;add(S.n);markGoods();if(shopNext){shopEnd.unobserve(end);shopEnd.observe(end)}};add(S.n);if(shopNext)shopEnd.observe(end);
  if(!l.length&&!more)g.append(el('p','hint',find?'Nothing by that name. The shop is sorry, but not very.':'Nothing on this shelf fits.'));
  $('#info').textContent=A?.near&&l.length?`Perhaps this was meant: ${A.near}`:A?.some?'Nothing has all of that. This comes close.':buyCat==='reward'&&!find?`${selP()?.first} has ${selP()?.aspPts.toLocaleString('en-US')} wish points to spend. Wishes earn them.`:buyCat==='career'&&!find?'Gifts for people who get far at work, and for families who reach their goals.':find||shopFree().length?l.length===1?'One thing':`${l.length} things`:'Pick something, or click furniture in the house to move or sell it.';
  shopBar();markGoods();
}
/** a shelf that is not among the tabs at the moment: the list on the phone has both orders */
const belongsTo=k=>!!CATS[k]||!!BYROOM[k.slice(2)]&&k.startsWith('r:')||k in homeSeen();
{
  const mg=markGoods;markGoods=function(){mg();if(mode!=='buy')return;const own=shopOwn();document.querySelectorAll('#goods [data-t]').forEach(e=>{const n=own.get(e.dataset.t)||0,h=e.querySelector('.hown');if(h){h.hidden=!n;setTx(h,n?n+'×':'')}})};
  /* dots under the mouse show the thing in that colour at once */
  addEventListener('pointerover',e=>{if(mode!=='buy'||e.pointerType==='touch')return;const u=e.target.closest?.('#goods u[data-c]');if(u)shopTurn(u.closest('.good'),+u.dataset.c)});
}

/* the line above the shelf: search, filter, order */
let shopBar=NIL;
const shopPaper=()=>mode==='build'&&(tool?.k==='floor'||tool?.k==='paper');
{
  const bar=el('div');bar.id='shopbar';const inp=el('input');inp.type='search';inp.id='shopq';inp.placeholder='Search';inp.setAttribute('aria-label','Search the catalogue');inp.autocomplete='off';let wait=0;
  inp.oninput=()=>{clearTimeout(wait);wait=setTimeout(()=>{homeShop.q=inp.value;$('#goods')._key='';drawCatalog()},140)};inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){inp.value=homeShop.q='';inp.blur();$('#shop').classList.remove('hfind');drawCatalog()}};
  const say=(e,t)=>{e.title=t;e.setAttribute('aria-label',t);return e},again=()=>{$('#goods')._key='';drawCatalog()};
  const find=say(btn('🔎',()=>{const on=$('#shop').classList.toggle('hfind');if(on)inp.focus();else{inp.value=homeShop.q='';again()}},'hglass'),'Search'),pic=el('select','hpick');pic.setAttribute('aria-label','Shelf');pic.onchange=()=>{buyCat=pic.value;homeShop.q=inp.value='';again()};
  const sieve=btn('',()=>shopPanel(),'hsieve'),ord=btn('',()=>{homeShop.o=(homeShop.o+1)%SHOPORDER.length;if(shopPaper())homeShop.o%=3;again()},'hord'),chips=el('div','hchips'),fur=say(btn('🛋️ <span>Furnish a room</span>',homeAsk,'hfur'),'Furnish a room'),tall=say(btn(icon.up,()=>{homeShop.big ^=1;document.body.classList.toggle('hbig',!!homeShop.big);measureHud();drawCatalog()},'htall'),'Larger catalogue');
  bar.append(pic,inp,find,sieve,chips,ord,fur,tall);$('#cats').before(bar);
  /** shown again after every change */
  shopBar=()=>{
    const buy=mode==='buy',look=shopPaper();bar.hidden=!(buy||look);$('#shop').classList.toggle('hbuy',buy);if(bar.hidden){shopPanel(0);return}const f=homeShop.f,on=shopFree().filter(k=>buy||k==='sty'||k==='col');
    sieve.innerHTML=`Filter${on.length?` <i>${on.length}</i>`:''}`;sieve.classList.toggle('on',!!on.length);ord.textContent=SHOPORDER[homeShop.o];fur.hidden=!buy;chips.innerHTML='';
    for(const k of on){const[n,ic]=SHOPSIEVE[k][1]()[f[k]]||['',''],e=btn(`${ic?.[0]==='#'?`<s style="background:${ic}"></s>`:ic||''} <span>${n}</span> ×`,()=>{delete f[k];again()});e.setAttribute('aria-label',`Without this filter: ${n}`);chips.append(e)}
    pic.hidden=!buy;if(buy){pic.innerHTML='';const grp=(n,l)=>{const g=el('optgroup');g.label=n;for(const k in l){const o=el('option','',l[k]);o.value=k;g.append(o)}pic.append(g)};grp('By kind',{...CATS,...homeSeen()});grp('By room',Object.fromEntries(Object.entries(BYROOM).map(([k,n])=>['r:'+k,n])));pic.value=buyCat}
    if($('#shopsieve'))shopPanel(1);
  };
}
/** the panel with all the filters. v: 0 closes it, 1 draws it again, nothing turns it on or off */
function shopPanel(v){
  let e=$('#shopsieve');if(v===0||v===undefined&&e){e?.remove();document.body.classList.remove('hsift');return}const at=e?.scrollTop||0;if(!e){e=el('div','pod');e.id='shopsieve';e.setAttribute('role','group');e.setAttribute('aria-label','Filter');$('#hud').append(e);document.body.classList.add('hsift')}
  e.innerHTML='';const S=homeShop,f=S.f,look=shopPaper(),again=()=>{$('#goods')._key='';drawCatalog()},base=look?[]:S.q.trim()?shopFind(S.q,Object.keys(OBJ).filter(shopReal))[0].map(x=>x[0]):homeSift('all',[]);
  for(const k in SHOPSIEVE){if(look&&k!=='sty'&&k!=='col')continue;const[n,opt,ok]=SHOPSIEVE[k],row=el('div','hrow2',`<b>${n}</b>`),box=el('div'),rest=base.filter(t=>shopPass(t,k)),O=opt();for(const v2 in O){const[nm,ic]=O[v2],b=btn(ic?.[0]==='#'?`<s style="background:${ic}"></s>`:`${ic?ic+' ':''}<span>${nm}</span>`,()=>{if(f[k]===v2)delete f[k];else f[k]=v2;again()},(f[k]===v2?'on':'')+(ic?.[0]==='#'?' hcol':''));if(ic?.[0]==='#'){b.title=nm;b.setAttribute('aria-label',nm)}b.setAttribute('aria-pressed',f[k]===v2);if(!look&&f[k]!==v2&&!rest.some(t=>ok(t,v2)))b.classList.add('nil');box.append(b)}row.append(box);e.append(row)}
  const n=look?0:shopList(),foot2=el('div','row'),ok=btn(look?'Done':n.l.length+n.more===1?'Show the one thing':`Show ${n.l.length+n.more} things`,()=>shopPanel(0),'main');if(shopFree().length)foot2.append(btn('Clear all',()=>{S.f={};again()}));foot2.append(ok);e.append(foot2);e.scrollTop=at;
}
/** wallpapers, floors, doors and windows: pictures, search, style and colour */
{
  const dc=drawCatalog;drawCatalog=function(){
    dc();if(mode==='buy')return;shopBar();const g=$('#goods'),k=tool?.k,look=shopPaper();if(mode!=='build')return;
    if(look){
      const T=k==='floor'?FLOORS:PAPERS,ids=Object.keys(T),A=shopAsk(homeShop.q),s=homeShop.f.sty,col=A.col||homeShop.f.col,o=homeShop.o%3,l=[...g.children].map((e,i)=>[e,ids[i]]).filter(x=>x[1]),hue=d=>[d[3],d[4]].map(shopHue);
      for(const[e,id]of l){const d=T[id],txt=' '+shopNorm(`${d[0]} ${Lang.t(d[0])} ${SHOPSTUFF[d[2]]||''} ${homeS[d[5]]?homeS[d[5]].n+' '+Lang.t(homeS[d[5]].n):''}`);if(s&&d[5]!==s||col&&!hue(d).includes(col)||A.max&&d[1]>A.max||A.w.some(w=>!txt.includes(w))){e.remove();continue}const q=e.querySelector('.sw'),m=el('img','hsw');m.alt='';q.replaceWith(m);homeEye(m,()=>homeSwatch(id,k==='paper'));if(homeS[d[5]])e.querySelector('small').append(el('em','',' '+homeS[d[5]].ic))}
      l.filter(([e])=>e.isConnected).sort((a,b)=>o===2?homeKeys.indexOf(T[a[1]][5])-homeKeys.indexOf(T[b[1]][5]):col?hue(T[b[1]]).indexOf(col)*-1+hue(T[a[1]]).indexOf(col)||T[a[1]][1]-T[b[1]][1]:(T[a[1]][1]-T[b[1]][1])*(o?-1:1)).forEach(([e])=>g.append(e));if(!g.querySelector('.hsw'))g.append(el('p','hint','Nothing on this shelf fits.'));
    }else if(OPENING[k]&&k!=='garage'){g.innerHTML='';const A={round:'Round arch',beam:'Timber and braces',pillar:'Pillars',beads:'Bead curtain',cloth:'Velvet, tied back',linen:'Linen, tied back'},ar=k==='arch';for(const s0 of['',...(ar?Object.keys(A):[...homeKeys,...Object.keys(OPENS).filter(q=>OPENS[q].t===OPENING[k][0])])]){const O=OPENS[s0],own=O&&tool.s?.slice(0,-1)===s0,s=O?own?tool.s:s0+0:s0,im=el('img'),e=btn(`<b>${O?O.n:s?ar?A[s]:homeS[s].n:'Plain and white'}</b><small>${money(OPENING[k][1]+openX(s))}</small>`,()=>{tool.s=s||undefined;drawCatalog()},'good'+((tool.s||'')===s?' on':''));im.alt='';e.prepend(im);g.append(e);homeEye(im,()=>thumbs['hd'+k+s]||=snap(O?openModel(s).g:ar?s?homeParts.arch[s]():doorFrame():k==='door'?s?homeLeaf(s,1).translateX(-.395):G3(doorLeaf('paint:#2f7f78').translateX(-.395)):s?homeWin(s):winModel(),k!=='window'?[1.6,1.7,O?5.8:5.1]:O?[1.3,1.9,3.1]:[.6,1.6,2],[0,k!=='window'?O?1.12:1.04:O?1.3:1.42,0]))}}
  };
  /* what is in the hand: keep it in mind, more of the same style, one more of what already stands there */
  const tb=drawToolbar;drawToolbar=function(){
    tb();const t=$('#tbar');if(!t||mode!=='buy'||tool?.k!=='place'||!CATS[OBJ[tool.t].cat])return;const last=t.lastElementChild,k=tool.t,d=OBJ[k],add=(h,n,f,c)=>{const e=btn(h,f,c);e.title=n;e.setAttribute('aria-label',n);last.before(e);return e};
    if(tool.moving){if(d.p&&!d.asp&&!lockOf(k))add('＋<span>One more</span>','One more of these',()=>{const c=tool.c;cancelMove();pickItem(k,c)})}
    else{const on=shopMem.fav.includes(k),e=add('♥','Favourite',()=>shopLike(k),on?'hlove':'');e.setAttribute('aria-pressed',on);if(d.sty&&homeShop.f.sty!==d.sty)add(homeS[d.sty].ic+'<span>More like this</span>',homeS[d.sty].n,()=>{homeShop.f={sty:d.sty};homeShop.q=$('#shopq').value='';buyCat='all';$('#goods')._key='';drawCatalog()},'hlike')}
  };
}
const SHOPSTUFF={};for(const[k,w]of Object.entries({'wood wide plank herr bask vers deck lami log slat wains bead':'wood boards parquet holz parkett dielen bretter','tile check metro hexa octa penny mosaic terr patt step marb clink fish':'tiles fliesen kacheln','shag carpet sisal loz felt':'carpet teppich teppichboden','brick brik':'brick backstein ziegel','stripe line road':'stripes streifen gestreift','rose sprig damask flor fan':'flowers blumen geblumt','stone grav cobb conc':'stone stein','star stars dots chip burst boom wave gingham':'pattern muster gemustert'}))for(const x of k.split(' '))SHOPSTUFF[x]=w;
