/* ============================================================
   Things for living room, kitchen, bath, bedroom and hall that each do something of their own.
   Models: 3j-rooms.js · what one does with them: 6zz-rooms2.js · German: 0c-de-w-rooms.js
   ============================================================ */
{const F=[{at:[0,1]}],W={layer:'wall',w:1,d:1},T={layer:'top',w:1,d:1};
Object.assign(OBJ,{
  /* kitchen and dining room */
  kettle:{n:'Kettle',cat:'kitchen',p:35,env:0,cols:['#c9302c','#f3efe6','#5f8f8a','#c9ced3'],acts:['teatime','hotbottle'],d1:'Whistles until somebody listens.',...T},
  blender:{n:'Blender',cat:'kitchen',p:75,env:0,cols:['#f3efe6','#c9302c','#2c2e35','#8fc9bd'],acts:['smoothie'],d1:'The lid is not decoration.',tech:1,...T},
  pedalbin:{n:'Pedal bin',cat:'kitchen',p:35,w:1,d:1,env:1,cols:['#c9ced3','#c9302c','#f3efe6','#2c2e35'],slots:F,acts:['binout'],d1:'There is always room for one more, says everybody.'},
  sortbin:{n:'Four-bin sorter',cat:'kitchen',p:160,w:1,d:1,env:1,cols:['#f3efe6','#c98f55','#2c2e35'],slots:F,acts:['binout','whichbin'],d1:'The yoghurt pot has divided families.'},
  freezer:{n:'Chest freezer',cat:'kitchen',p:380,w:1,d:1,env:0,cols:['#f4f4f0','#8fc9bd','#b9bec4'],slots:F,acts:['freezeit','thaw','repair'],d1:'Everything in it is labelled “soup”.',tech:1},
  spicerack:{n:'Spice rack',cat:'kitchen',p:110,env:2,cols:['#b98a55','#6a4128','#f1f0ec'],acts:['spice'],d1:'Twelve jars. Eleven are paprika.',...W},
  memoboard:{n:'Kitchen blackboard',cat:'kitchen',p:40,env:1,cols:['#8a5732','#f1f0ec','#c9302c'],acts:['memo','readmemo'],d1:'For families who mostly meet in passing.',...W},
  sideboard:{n:'Sideboard',cat:'table',p:420,w:2,d:1,env:3,cols:['#8a5732','#f1f0ec','#5b3a26','#6f8f86'],slots:[{at:[-.5,1]},{at:[.5,1]}],acts:['laytable'],d1:'The good plates live here. They seldom go out.'},
  dinnergong:{n:'Dinner gong',cat:'table',p:120,w:1,d:1,env:2,cols:['#6a3d25','#2c2e35','#b98a55'],slots:F,acts:['gong'],d1:'Ends every conversation in the house.'},
  buffet:{n:'Buffet table',cat:'table',p:560,w:2,d:1,env:3,cols:['#fbf7ec','#7d2f3a','#2f5f56'],slots:[{at:[-.5,1]},{at:[.5,1]}],acts:['setbuffet','helpbuffet'],d1:'Nobody goes a third time, officially.'},
  bottlerack:{n:'Bottle rack',cat:'table',p:280,w:1,d:1,env:3,cols:['#7a5533','#2c2e35','#c9a26a'],slots:F,acts:['laydown','uncork'],d1:'Improves with patience. So few things do.'},
  /* bath and laundry */
  towelrail:{n:'Heated towel rail',cat:'bath',p:180,env:2,cols:['#c9ced3','#f3efe6','#2c2e35','#c9a24a'],acts:['warmtowel'],d1:'The best three minutes of a winter morning.',tech:1,...W},
  bathmat:{n:'Bath mat',cat:'bath',p:30,w:1,d:1,layer:'rug',env:1,cols:['#8fc9bd','#f3efe6','#e8a3b5','#5f7f95'],acts:[],d1:'For the coldest step of the day.'},
  footbath:{n:'Foot bath',cat:'bath',p:70,w:1,d:1,env:0,cols:['#8fc9e8','#e8a3b5','#f3efe6'],slots:[{on:[0,.45,-.26,0,'soakfeet']}],acts:['soakfeet'],d1:'Whatever the day was, it went through the feet.'},
  medcab:{n:'Medicine cabinet',cat:'bath',p:140,env:1,cols:['#f4f4f0','#8fa9bd','#b98a55'],acts:['frommed'],d1:'Plasters, drops and one key nobody knows.',...W},
  toothmug:{n:'Toothbrush shelf',cat:'bath',p:25,env:1,cols:['#8fc9bd','#f3efe6','#e8a3b5'],acts:['brushteeth'],d1:'One brush each. That is the theory.',...W},
  laundrybasket:{n:'Laundry basket',cat:'bath',p:40,w:1,d:1,env:1,cols:['#c9a26a','#f3efe6','#8fa9bd'],slots:F,acts:['sortwash','sockshot'],d1:'Three points from the bathroom door.'},
  dryer:{n:'Tumble dryer',cat:'bath',p:620,w:1,d:1,env:0,cols:['#f4f4f0','#b9bec4','#8fc9bd'],slots:F,acts:['drywash','repair'],d1:'Two socks go in. We do not ask questions.',tech:1},
  linencup:{n:'Linen cupboard',cat:'bath',p:340,w:1,d:1,env:2,cols:['#f1f0ec','#a9bfa6','#8a5732','#8fa9bd'],slots:F,acts:['foldwash','freshbed'],d1:'Fitted sheets are not folded here. They are subdued.'},
  /* bedroom */
  sofabed:{n:'Sofa bed',cat:'bed',p:690,w:2,d:1,env:3,cols:['#5f8f8a','#c9674f','#8f959b','#d99a2b'],slots:[{on:[-.45,.47,.06,0,'sit']},{on:[.45,.47,.06,0,'sit']}],acts:['sit','nap','foldout'],soft:1,as:'sofa',d1:'By day a sofa, by night an opinion about guests.'},
  sofabedo:{n:'Sofa bed, unfolded',sys:1,p:690,w:2,d:2,env:2,cols:['#5f8f8a','#c9674f','#8f959b','#d99a2b'],q:.85,soft:1,as:'bed2',d1:''},
  clockradio:{n:'Clock radio',cat:'bed',p:55,env:0,cols:['#2c2e35','#f3efe6','#c9302c'],acts:['setalarm'],d1:'Wakes everybody with the traffic news.',tech:1,...T},
  nightlight:{n:'Night light',cat:'light',p:20,env:1,cols:['#ffe3a0','#bfe3ee','#f6c3cf'],acts:[],light:[0,.62,-.3],d1:'A small moon for the skirting board. It is on when all the others are off.',...W},
  valet:{n:'Clothes valet',cat:'bed',p:80,w:1,d:1,env:1,cols:['#8a5732','#2c2e35','#c9a26a'],slots:F,acts:['layout'],d1:'Knows in the evening what you will wear in the morning.'},
  bedtray:{n:'Breakfast tray',cat:'bed',p:45,env:1,cols:['#c98f55','#f3efe6','#8fc9bd'],acts:['bedbreakfast'],d1:'For people who are loved, or ill, or both.',...T},
  /* hall */
  extinguisher:{n:'Fire extinguisher',cat:'safe',p:80,env:-1,cols:['#d8342c'],acts:['refill','foamplay'],d1:'Everybody walks past it. Then one evening nobody does.',...W},
  umbstand:{n:'Umbrella stand',cat:'decor',p:45,w:1,d:1,env:2,cols:['#c9a26a','#2f5f56','#8fa9bd'],slots:F,acts:[],d1:'Nobody in this house gets wet for want of an umbrella.'},
  shoecup:{n:'Shoe cupboard',cat:'decor',p:75,w:1,d:1,env:1,cols:['#f1f0ec','#b98a55','#6f8f86'],slots:F,acts:['shineshoes'],d1:'Slippers on, day off.'},
  coathooks:{n:'Coat hooks',cat:'decor',p:50,env:1,cols:['#b98a55','#f1f0ec','#6a4128'],acts:['pockets'],d1:'One look, and you know who is at home.',...W},
  doorchime:{n:'Door chime',cat:'decor',p:60,env:2,cols:['#dcb75e','#c9ced3','#b98a55'],acts:['chime'],d1:'Four melodies, one of them bearable.',...W},
  guestbook:{n:'Guest book',cat:'decor',p:30,env:1,cols:['#7d2f3a','#2f5f56','#263a63'],acts:['readguests'],d1:'“Lovely evening. What was in the soup?”',...T},
  heightchart:{n:'Height chart',cat:'kids',p:15,env:1,cols:['#f2c230','#8fc9bd','#e8a3b5'],acts:['measure'],d1:'Standing on tiptoe has been tried.',...W},
  /* living room */
  blanketbox:{n:'Basket of blankets',cat:'seat',p:60,w:1,d:1,env:2,cols:['#c9a26a','#8a623d','#f3efe6'],slots:F,acts:['cosy'],d1:'Enough for everybody. One is always longer than the others.'},
  roomfan:{n:'Standing fan',cat:'decor',p:70,w:1,d:1,env:0,cols:['#f3efe6','#8fc9bd','#2c2e35'],slots:F,acts:['coolfan','fanvoice'],d1:'Moves the heat from one side of the room to the other.',tech:1},
  ironstove:{n:'Cast-iron stove',cat:'decor',p:560,w:1,d:1,env:5,cols:['#2f3236','#5b2f2a','#33473f'],slots:F,acts:['admire','stoke','chestnuts'],light:[0,.6,.45],warm:1,as:'fireplace',d1:'Eats wood and gives back evenings.'},
  windowseat:{n:'Window seat',cat:'seat',p:340,w:2,d:1,env:3,cols:['#8fa9bd','#c9674f','#7d9a7a','#d99a2b'],slots:[{on:[-.45,.47,-.1,0,'sit']},{on:[.45,.47,-.1,0,'sit']}],acts:['sit','watchrain'],soft:1,as:'sofa',d1:'Wants a window behind it and rain in front of that.'},
});
OBJ.sofabedo.slots=OBJ.bed2.slots;OBJ.sofabedo.acts=[...OBJ.bed2.acts.filter(a=>a!=='mend'),'foldback'];}
