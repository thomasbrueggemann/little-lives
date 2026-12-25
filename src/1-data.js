'use strict';
/* ============================================================
   TITLE SCREEN: change these lines to personalise it
   ============================================================ */
const GIFT = {
  title: 'Little Lives',
  to: '', // optional small line above the title
  message: 'A little neighbourhood of your own, because some games are too good to lose. Build a house, start a family, burn the dinner.',
};

/* ---------- helpers ---------- */
const clamp = (v, a = -100, b = 100) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const irnd = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const chance = p => Math.random() < p;
const cap = s => s[0].toUpperCase() + s.slice(1);
const money = n => (Math.round(n) < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');

/* ---------- lot ---------- */
const LW = 26, LD = 22;           // lot width / depth in tiles
const WALLH = 2.6;

/* ---------- needs ---------- */
const NEEDS = {
  hunger: { n: 'Hunger', dec: .17 }, comfort: { n: 'Comfort', dec: .2 },
  bladder: { n: 'Bladder', dec: .24 }, hygiene: { n: 'Hygiene', dec: .13 },
  energy: { n: 'Energy', dec: .15 }, fun: { n: 'Fun', dec: .17 },
  social: { n: 'Social', dec: .11 }, room: { n: 'Room', dec: 0 },
};

/* ---------- ages ---------- */
const STAGES = ['baby', 'toddler', 'child', 'teen', 'adult', 'elder'];
const STAGE = {
  baby: { n: 'Baby', days: 2, s: .42 }, toddler: { n: 'Toddler', days: 3, s: .5 },
  child: { n: 'Child', days: 6, s: .7 }, teen: { n: 'Teen', days: 8, s: .92 },
  adult: { n: 'Adult', days: 26, s: 1 }, elder: { n: 'Elder', days: 12, s: .97 },
};
const grown = p => p.age === 'adult' || p.age === 'elder';
const little = p => p.age === 'baby' || p.age === 'toddler';

/* ---------- personality ---------- */
const TRAITS = {
  neat: ['Sloppy', 'Neat'], outgoing: ['Shy', 'Outgoing'], active: ['Lazy', 'Active'],
  playful: ['Serious', 'Playful'], nice: ['Grouchy', 'Nice'],
};
const SKILLS = {
  cooking: 'Cooking', mechanical: 'Mechanical', charisma: 'Charisma', body: 'Body',
  logic: 'Logic', creativity: 'Creativity', cleaning: 'Cleaning',
};

/* ---------- looks ---------- */
const LIKES = {
  neat: ['tidy people', p => p.pers.neat >= 7], active: ['fit people', p => p.skills.body >= 3 || p.pers.active >= 8],
  funny: ['playful people', p => p.pers.playful >= 7], shy: ['quiet types', p => p.pers.outgoing <= 3],
  blonde: ['light hair', p => p.look.hairc === 4 || p.look.hairc === 5], dark: ['dark hair', p => p.look.hairc <= 1],
  red: ['red hair', p => p.look.hairc === 3 || p.look.hairc === 6], bright: ['dyed hair', p => p.look.hairc >= 8],
  cook: ['good cooks', p => p.skills.cooking >= 4], brainy: ['clever minds', p => p.skills.logic >= 3],
  artsy: ['artists', p => p.skills.creativity >= 3], rich: ['high earners', p => p.job && p.job.level >= 6],
};

/* ---------- aspirations ---------- */
const ASPS = {
  family: { n: 'Family', ic: '🏡', c: '#5fae6a', d: 'A full table and a loud house.' },
  romance: { n: 'Romance', ic: '🌹', c: '#d9486b', d: 'Butterflies, always butterflies.' },
  fortune: { n: 'Fortune', ic: '💰', c: '#d9a52e', d: 'Career ladders and nice sofas.' },
  knowledge: { n: 'Knowledge', ic: '🔭', c: '#4a86c5', d: 'Learn everything. Then more.' },
  popularity: { n: 'Popularity', ic: '🎉', c: '#e07b39', d: 'Know everyone. Be known.' },
  pleasure: { n: 'Pleasure', ic: '🛁', c: '#9a62b8', d: 'Hot tubs, naps and good food.' },
  growup: { n: 'Growing up', ic: '🎈', c: '#48a9a6', d: 'Play, learn, be loved.' },
};
/* three per aspiration; everyone gets one of them for life (p.lw) */
const LIFEWANTS = {
  family: [{ t: 'Raise three children', f: p => kidsOf(p).filter(k => grown(k) || k.age === 'teen').length >= 3 }, { t: 'See two grandchildren born', f: p => grandkidsOf(p).length >= 2 }, { t: 'See two children grow into adults', f: p => kidsOf(p).filter(grown).length >= 2 }],
  romance: [{ t: 'Share a first kiss with four people', f: p => (p.kissed || []).length >= 4 }, { t: 'Go on six great dates', f: p => (p.st.date || 0) >= 6 }, { t: 'Go steady with three people', f: p => (p.st.steady || 0) >= 3 }],
  fortune: [{ t: 'Reach the top of a career', f: p => p.job && !p.job.pt && p.job.level >= 9 }, { t: 'Have $60,000 in the bank', f: () => G.money >= 60000 }, { t: 'Earn $20,000 in wages', f: p => (p.st.earned || 0) >= 20000 }],
  knowledge: [{ t: 'Master three skills', f: p => Object.values(p.skills).filter(s => s >= 10).length >= 3 }, { t: 'Reach level 5 in all seven skills', f: p => Object.values(p.skills).every(s => s >= 5) }, { t: 'Meet a ghost and discover a comet', f: p => p.st.ghost && p.st.comet }],
  popularity: [{ t: 'Have eight friends at once', f: p => friendsOf(p).length >= 8 }, { t: 'Throw five great parties', f: p => (p.st.party || 0) >= 5 }, { t: 'Have three best friends at once', f: p => G.people.filter(q => q !== p && isBest(p, q) && !p.rel[q.id].kin).length >= 3 }],
  pleasure: [{ t: 'Make thirty wants come true', f: p => (p.wantsDone || 0) >= 30 }, { t: 'Eat fifteen splendid meals', f: p => (p.st.feast || 0) >= 15 }, { t: 'Have eight wonderful outings', f: p => (p.st.outing || 0) >= 8 }],
};

/* ---------- careers: levels 0..6 ---------- */
const JOBS = {
  culinary: { n: 'Culinary', ic: '🍳', sk: ['cooking', 'charisma'], h: [12, 19], off: [0, 1], pay: [130, 200, 240, 290, 400, 480, 560, 800, 1020, 1250],
    t: ['Potato Peeler', 'Soup Stirrer', 'Sauce Apprentice', 'Station Cook', 'Kitchen Captain', 'Pastry Poet', 'Head of the Kitchen', 'Restaurant Keeper', 'Star Collector', 'Palate of the Nation'] },
  medicine: { n: 'Medicine', ic: '🩺', sk: ['logic', 'mechanical'], h: [8, 15], off: [5, 6], pay: [170, 250, 300, 350, 480, 570, 660, 900, 1150, 1400],
    t: ['Tea Trolley Pusher', 'Ambulance Driver', 'Plaster Hand', 'Night Nurse', 'House Doctor', 'Ward Doctor', 'Knee Expert', 'Master of the Scalpel', 'Head of the Hospital', 'Miracle Worker'] },
  business: { n: 'Business', ic: '💼', sk: ['charisma', 'logic'], h: [9, 16], off: [5, 6], pay: [150, 230, 280, 330, 470, 560, 640, 920, 1210, 1500],
    t: ['Paperclip Sorter', 'Coffee Fetcher', 'Number Checker', 'Team Leader', 'Head of Department', 'Deal Maker', 'Board Member', 'Managing Director', 'Owner of the Building', 'Owner of the Street'] },
  art: { n: 'Art', ic: '🎨', sk: ['creativity', 'charisma'], h: [11, 17], off: [2, 6], pay: [120, 190, 240, 290, 420, 510, 600, 870, 1160, 1450],
    t: ['Brush Washer', 'Pavement Artist', 'Portrait Sketcher', 'Picture Book Painter', 'Gallery Painter', 'Muralist', 'Exhibition Maker', 'Museum Director', 'Famous Name', 'Old Master Still Living'] },
  athletics: { n: 'Athletics', ic: '⚽', sk: ['body', 'charisma'], h: [10, 16], off: [3, 4], pay: [140, 210, 260, 310, 440, 530, 620, 890, 1140, 1400],
    t: ['Towel Carrier', 'Ball Pumper', 'Bench Warmer', 'Squad Member', 'Team Captain', 'Goal Machine', 'National Player', 'Trainer', 'Club President', 'Monument of Sport'] },
  science: { n: 'Science', ic: '🔬', sk: ['logic', 'cleaning'], h: [9, 15], off: [5, 6], pay: [160, 240, 290, 340, 470, 560, 650, 910, 1180, 1450],
    t: ['Beaker Rinser', 'Button Presser', 'Data Collector', 'Researcher', 'Head of the Laboratory', 'Professor', 'Discoverer', 'Prize Winner', 'Genius on Duty', 'Namesake of a Theory'] },
  order: { n: 'Law & Order', ic: '🚓', sk: ['body', 'logic'], h: [9, 16], off: [1, 2], pay: [150, 220, 270, 320, 450, 540, 640, 880, 1140, 1400],
    t: ['Ticket Writer', 'Lantern Patrol', 'Desk Officer', 'Beat Officer', 'Investigator', 'Case Cracker', 'Head of the Watch', 'Superintendent', 'Police President', 'Conscience of the City'] },
  politics: { n: 'Politics', ic: '🏛️', sk: ['charisma', 'creativity'], h: [9, 15], off: [4, 5], pay: [140, 210, 260, 320, 460, 560, 650, 930, 1220, 1500],
    t: ['Leaflet Folder', 'Door Knocker', 'Speech Carrier', 'Councillor', 'Deputy Mayor', 'Committee Chair', 'Mayor', 'Minister', 'Party Leader', 'Head of State'] },
  music: { n: 'Music', ic: '🎸', sk: ['creativity', 'body'], h: [16, 22], off: [0, 1, 2], pay: [130, 210, 260, 320, 470, 580, 680, 980, 1320, 1650],
    t: ['Busker', 'Wedding Singer', 'Band Member', 'Backing Vocals', 'Session Player', 'Opening Act', 'Headliner', 'Chart Topper', 'Stadium Filler', 'Living Legend'] },
  mischief: { n: 'Mischief', ic: '🎩', sk: ['mechanical', 'body'], h: [17, 23], off: [3, 4], pay: [160, 250, 300, 360, 500, 600, 690, 950, 1250, 1550],
    t: ['Lookout', 'Lock Fiddler', 'Key Copier', 'Escape Cyclist', 'Card Sharp', 'Safe Whisperer', 'Roof Climber', 'Elegant Thief', 'Harbour Boss', 'The Great Unknown'] },
};
/* what level 5 of each career unlocks in the catalogue, under Career */
const PERKS = { culinary: 'oven', medicine: 'skeleton', business: 'podium', art: 'wheel', athletics: 'climb', science: 'lab', order: 'course', politics: 'globe', music: 'drums', mischief: 'safe' };
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const CARDS = [
  ['A colleague left an unlabelled lunch in the fridge. You are starving.', 'Eat it', 'Leave it', .5, 'It was the boss’s lunch, and it was meant for you as a thank-you. Bonus!', 'It belonged to the boss. There was shouting.'],
  ['The big presentation starts in five minutes and the slides are gone.', 'Improvise', 'Ask for more time', .6, 'You spoke from the heart, with one joke about penguins. Standing ovation.', 'You described the wrong company for twenty minutes.'],
  ['You find a wallet with a lot of cash outside the office.', 'Hand it in', 'Walk past', .8, 'The owner is your boss’s mother. She adores you now.', 'It took three hours of paperwork and nobody said thanks.'],
  ['The new coffee machine is making a sound like a trombone.', 'Fix it yourself', 'Unplug it', .5, 'You fixed it, and it now makes hot chocolate. You are a legend.', 'Coffee on the ceiling. Coffee on the carpet. Coffee on the client.'],
  ['A rival asks you to swap shifts, with a suspicious smile.', 'Swap', 'Politely refuse', .45, 'It happened to be the day the CEO visited. Perfect timing.', 'It was stocktaking day. Every spoon was counted twice.'],
  ['Your team wants to enter the local bake-off under your name.', 'Go for it', 'No thanks', .6, 'First prize! The trophy is a golden whisk.', 'The cake collapsed on the mayor.'],
  // the seventh value says what is at stake besides money, the eighth which career it belongs to
  ['A stranger on the bus offers to teach you everything they know, for the price of a sandwich.', 'Share the sandwich', 'Read your book', .6, 'They used to be the best in the business. You took notes on a napkin.', 'They knew a great deal about sandwiches.', 'skill'],
  ['Head office wants a volunteer for the project nobody understands.', 'Volunteer', 'Study your shoes', .45, 'It turned out to be the project everybody talks about now.', 'Nobody understands it still, and now it is your fault.', 'level'],
  ['The lift stops between two floors. The new boss is in it with you.', 'Tell your best story', 'Press the button', .6, 'Forty minutes later you are on first-name terms.', 'You told the one about the boss. That boss.', 'level'],
  ['There is a free seat on a training course, starting now.', 'Take it', 'Finish your work first', .7, 'Dull chairs, brilliant teacher. You learned a lot.', 'The course was about filing. You were already good at filing.', 'skill'],
  ['A guest sends back the soup. For the third time.', 'Taste it in front of them', 'Make a new one', .5, 'You agreed with the guest, loudly. The critic at table nine wrote it all down.', 'It was fine soup. The guest owned the building.', 'level', 'culinary'],
  ['A crate of very fresh, very unknown mushrooms has arrived.', 'Put them on the menu', 'Send them back', .5, 'The dish of the year, says the paper.', 'Everybody saw colours. Nobody paid.', 'pay', 'culinary'],
  ['The patient in bed four insists that he is the doctor.', 'Ask for his advice', 'Call the ward', .55, 'He was the doctor. He showed you a trick with the stethoscope.', 'He was not the doctor. He had already done two rounds.', 'skill', 'medicine'],
  ['Two ambulances, one of you.', 'Take the loud one', 'Radio for help', .5, 'The right call, made quickly. The chief shook your hand.', 'It was a cat with a siren impression.', 'level', 'medicine'],
  ['A client wants the contract signed on a rowing boat.', 'Row', 'Suggest the office', .55, 'Signed, sealed, slightly wet. The biggest deal this year.', 'The contract swam away.', 'pay', 'business'],
  ['A collector wants to buy the painting you use as a doorstop.', 'Name a silly price', 'Give it away', .55, 'They paid it without blinking. You need a new doorstop.', 'They laughed, and told the other collectors.', 'pay', 'art'],
  ['The final is tomorrow and your knee makes a clicking noise.', 'Play anyway', 'Sit it out', .45, 'You scored, with the other knee.', 'You heard the click from the stretcher.', 'level', 'athletics'],
  ['The blue liquid is bubbling. It should be the green liquid.', 'Add salt', 'Leave the building', .5, 'It cures hiccups. You named it after yourself.', 'The laboratory now has a skylight.', 'level', 'science'],
  ['A suspicious van has been parked outside the bank for an hour.', 'Knock on the window', 'Write a ticket', .55, 'Three robbers, all very surprised. Front page.', 'A family from out of town, all very surprised. Also front page.', 'level', 'order'],
  ['A reporter asks what you really think of your own party.', 'Be honest', 'Smile and wave', .5, 'Honesty! The voters had almost forgotten the word.', 'They printed all of it. In capitals.', 'level', 'politics'],
  ['The singer has lost their voice ten minutes before the show.', 'Step up', 'Turn up the drums', .5, 'The encore lasted longer than the concert.', 'You know now which notes you cannot reach.', 'level', 'music'],
  ['The safe is open. The room is empty. It is all a bit too easy.', 'Go in', 'Go home', .4, 'It was simply a very careless bank.', 'It was a surprise party for the police.', 'pay', 'mischief'],
  ['The office parrot has begun to repeat what people say about the boss.', 'Teach it something nicer', 'Open a window', .55, 'It now says “what a tie” whenever he comes in. He has bought eleven ties and thinks the world of you.', 'It learned the new sentence, and who said the old ones.', 'level'],
  ['Somebody has written “see me” on your report. It is not signed.', 'See everybody, one by one', 'Write “no” underneath', .6, 'The ninth door was the right one. They wanted to say well done.', 'You have now confessed nine different things to nine different people.'],
  ['The company has a new motto. It has a spelling mistake in it, forty metres wide.', 'Say so', 'Admire the colours', .5, 'They turned the mistake into the new name of the company. You get a share.', 'The founder’s daughter painted it. She is six. She cried.'],
  ['Your chair has been replaced with a rubber ball. It is supposed to be healthy.', 'Sit on it with dignity', 'Bring your own chair', .6, 'You are two centimetres taller and somehow more convincing.', 'You left the meeting earlier than planned, through the door, bouncing.', 'skill'],
  ['A child on work experience asks what it is that you actually do.', 'Explain it honestly', 'Say “meetings”', .55, 'While you explained, you understood it yourself. For the first time.', 'The child asked why. Seven times. You have no answer to the seventh.', 'skill'],
  ['Table six has proposed with a ring in the dessert. Table seven has eaten it.', 'Wait, with a sieve', 'Tell table six', .5, 'Nobody ever knew. The tip was larger than the ring.', 'Table seven said yes.', 'pay', 'culinary'],
  ['A patient has swallowed a whistle and is quite proud of it.', 'Conduct', 'Send for a spoon', .5, 'He gave a small concert and the whistle came out with the applause.', 'The whole ward has asked for a whistle.', 'level', 'medicine'],
  ['Two directors each want you to vote against the other. Both have sent fruit.', 'Vote for the fruit', 'Be on holiday', .55, 'They took it as a compromise candidate. The melon has been excellent.', 'You were outvoted by a melon.', 'level', 'business'],
  ['The gallery has hung your picture upside down. It has never had so many visitors.', 'Sign it again, the other way up', 'Turn it round', .6, 'A critic calls it your best period. It has lasted since lunch.', 'Now it is the wrong way up from both sides.', 'pay', 'art'],
  ['The mascot is ill. There is a costume. It is a carrot.', 'Be the carrot', 'Be busy', .6, 'The crowd sang for the carrot. They wanted the carrot to take the penalty. The carrot scored.', 'You were chased by the other team’s rabbit.', 'level', 'athletics'],
  ['The experiment has begun to answer questions.', 'Ask it about your salary', 'Unplug it', .5, 'It thought about it and then wrote a very good letter to your boss.', 'It knew a great deal about your salary, and laughed.', 'pay', 'science'],
  ['An anonymous call: the statue in the park is going to be stolen tonight. Again.', 'Hide inside it', 'Send a trainee', .5, 'They carried you as far as the bridge. Then you said good evening.', 'They carried you as far as the coast.', 'level', 'order'],
  ['You are about to open a bridge. The bridge is not finished.', 'Open half of it', 'Give a very long speech', .55, '“Halfway to the future,” writes the paper. You did not say that, but you did not deny it.', 'You cut the ribbon. The ribbon had been holding something.', 'level', 'politics'],
  ['A couple wants your saddest song for their wedding.', 'Play it', 'Play it faster', .5, 'Everybody cried, in a good way, and booked you for the divorce.', 'There was no divorce. There was no wedding either.', 'pay', 'music'],
  ['The house you wanted to burgle has left you a note and a plate of biscuits.', 'Eat the biscuits', 'Leave a note too', .5, 'The next page of the note was a job offer.', 'The next page of the note was from the police. Nice handwriting.', 'level', 'mischief'],
];
/* conversation topics: everybody loves three and cannot stand one */
const TOPICS = { garden: ['gardening', '🌱'], sport: ['sport', '⚽'], food: ['food', '🍲'], cash: ['money', '💰'], pets: ['animals', '🐈'], space: ['space', '🪐'], music: ['music', '🎸'], travel: ['travel', '✈️'], work: ['work', '💼'], weather: ['the weather', '⛅'], films: ['films', '🎬'], ghosts: ['ghost stories', '👻'], books: ['books', '📚'], health: ['health', '🩺'] };

/* ---------- cooking: [name, icon, cooking level, minutes, filling] ---------- */
const RECIPES = [['Cheese on toast', '🧀', 0, 20, 78], ['Tomato soup', '🍅', 0, 26, 82], ['Spaghetti', '🍝', 1, 30, 86], ['Vegetable curry', '🍛', 2, 34, 90], ['Fish pie', '🥧', 3, 38, 92], ['Mushroom risotto', '🍚', 4, 40, 94], ['Sunday roast', '🍗', 5, 44, 100], ['Handmade dumplings', '🥟', 6, 44, 100], ['Paella', '🥘', 7, 46, 104], ['Salmon in pastry', '🐟', 8, 46, 108], ['Lobster gratin', '🦞', 9, 48, 112], ['Seven-course supper', '🍽️', 10, 56, 125]];
const FOODCAP = 40, UNIT = 5;          // room in one fridge, price of one portion of groceries

/* ---------- places to go: h = opening hours, crowd = [fewest, most] neighbours there ---------- */
const PLACES = {
  park: { n: 'Linden Park', ic: '🌳', d: 'Ducks, a pond full of fish, a grill and a chess table. Always free.', h: [6, 23], fee: 0, crowd: [3, 5] },
  cafe: { n: 'The Copper Spoon', ic: '☕', d: 'Eat well and leave the washing-up to somebody else.', h: [8, 23], fee: 0, crowd: [3, 5] },
  market: { n: 'Penny Market', ic: '🛒', d: 'Cheap groceries, flowers, books of tricks and a raffle.', h: [8, 20], fee: 0, crowd: [2, 4] },
  library: { n: 'The Paper Lantern', ic: '📚', d: 'A quiet library. Skills grow half as fast again here.', h: [8, 21], fee: 0, crowd: [2, 4], sk: { cooking: 1.5, mechanical: 1.5, cleaning: 1.5, logic: 1.5, charisma: 1.5, creativity: 1.5 } },
  gym: { n: 'Stretch & Splash', ic: '🏋️', d: 'Machines, hot tubs and showers that somebody else cleans.', h: [7, 22], fee: 15, crowd: [2, 5], sk: { body: 1.6 } },
  club: { n: 'The Velvet Radish', ic: '🪩', d: 'Dancing, pinball and fruit cocktails until four. No children.', h: [18, 28], fee: 20, crowd: [4, 6], old: 1 },
};
const MENU = { cafe: [['Soup of the day', '🥣', 14, 62, 4], ['Pasta', '🍝', 24, 85, 6], ['Chef’s surprise', '🍽️', 48, 110, 10], ['Cake and coffee', '🍰', 12, 34, 6]], park: [['Ice cream', '🍦', 6, 26, 6], ['Hot dog', '🌭', 9, 50, 3]], market: [['Baked potato', '🥔', 8, 52, 3], ['Waffle', '🧇', 7, 34, 5]], library: [['Biscuit', '🍪', 4, 22, 3]], gym: [['Green smoothie', '🥬', 8, 38, 2]], club: [['Bowl of chips', '🍟', 10, 48, 4]] };

/* ---------- catalogue ----------
   w,d footprint · front faces +z · env = room score · acts = interactions
   slots: {on:[x,y,z,face,pose]} sits on it · {at:[x,z]} stands in front
   as: counts as that other type · q: how well it does its job (1 is normal)
   tr: {sk,rate,pose,n,ic} trains a skill · pn: a name that keeps its capital letter in a sentence · job: career that unlocks it · hon: goals that unlock it */
const seat = (x, y, z) => ({ on: [x, y, z, 0, 'sit'] });
const CATS = {
  seat: 'Seating', table: 'Surfaces', kitchen: 'Kitchen', bath: 'Bathroom', bed: 'Bedroom', tech: 'Electronics',
  hobby: 'Hobbies', kids: 'Kids', decor: 'Decor', light: 'Lighting', garden: 'Garden', safe: 'Safety', career: 'Career', reward: 'Rewards',
};
const OBJ = {
  chair: { n: 'Beechwood chair', cat: 'seat', p: 80, w: 1, d: 1, soft: 1, env: 1, cols: ['#c98f55', '#f3efe6', '#5b3a26', '#2f8f83'], slots: [seat(0, .48, .02)], acts: ['sit'], d1: 'Four legs, no complaints. Put it at a table.' },
  armchair: { n: 'Sunday armchair', pn: 1, cat: 'seat', p: 350, w: 1, d: 1, env: 3, cols: ['#e8604c', '#2f8f83', '#f2b84b', '#7d8a96'], slots: [seat(0, .47, .06)], acts: ['sit', 'nap'], d1: 'Swallows remote controls whole.' },
  sofa: { n: 'Long weekend sofa', cat: 'seat', p: 620, w: 2, d: 1, env: 4, cols: ['#3f7f86', '#e8604c', '#d9c7a8', '#8661b0'], slots: [seat(-.45, .47, .06), seat(.45, .47, .06)], acts: ['sit', 'nap'], d1: 'Seats two, naps one.' },
  bench: { n: 'Garden bench', cat: 'garden', p: 180, w: 2, d: 1, env: 2, cols: ['#a9713f', '#f3efe6'], slots: [seat(-.45, .47, .03), seat(.45, .47, .03)], acts: ['sit'], d1: 'For watching the neighbours, discreetly.' },
  table: { n: 'Dinner table', cat: 'table', p: 240, w: 2, d: 1, env: 2, cols: ['#c98f55', '#f3efe6', '#5b3a26'], acts: ['homework'], d1: 'Where families happen.' },
  coffee: { n: 'Coffee table', cat: 'table', p: 130, w: 2, d: 1, env: 2, cols: ['#c98f55', '#f3efe6', '#5b3a26'], acts: [], d1: 'Shin-height, as tradition demands.' },
  counter: { n: 'Kitchen counter', cat: 'table', p: 200, w: 1, d: 1, env: 1, cols: ['#f3efe6', '#7fb5a5', '#3d5a68', '#c98f55'], acts: [], d1: 'Cooks faster next to one. Collects keys, letters and one screw.' },
  nightstand: { n: 'Nightstand', cat: 'table', p: 90, w: 1, d: 1, env: 2, cols: ['#c98f55', '#f3efe6', '#5b3a26'], light: [0, .95, 0], acts: [], d1: 'With a small, sleepy lamp.' },
  fridge: { n: 'Hum & Chill fridge', pn: 1, cat: 'kitchen', p: 600, w: 1, d: 1, env: 1, cols: ['#f4f4f0', '#8fc9bd', '#e8604c', '#b9bec4'], slots: [{ at: [0, 1] }], acts: ['snack', 'meal', 'dinner', 'groceries'], d1: 'Never empty. Do not ask how.' },
  stove: { n: 'Gas stove', cat: 'kitchen', p: 450, w: 1, d: 1, env: 1, cols: ['#f4f4f0', '#8fc9bd', '#b9bec4'], slots: [{ at: [0, 1] }], acts: ['dinner', 'repair'], d1: 'Occasionally dinner. Occasionally fire.' },
  ksink: { n: 'Kitchen sink', cat: 'kitchen', p: 300, w: 1, d: 1, env: 1, cols: ['#f3efe6', '#7fb5a5', '#3d5a68', '#c98f55'], slots: [{ at: [0, 1] }], acts: ['wash'], d1: 'Includes everything but.' },
  grill: { n: 'Backyard grill', cat: 'kitchen', p: 320, w: 1, d: 1, env: 1, cols: ['#2c2e35', '#e8604c'], slots: [{ at: [0, 1] }], acts: ['grill', 'repair'], d1: 'Smells like the summer holidays, and slightly like your eyebrows.' },
  toilet: { n: 'Plain old toilet', cat: 'bath', p: 300, w: 1, d: 1, env: 0, cols: ['#ffffff', '#f6c8d0', '#bfe0dc'], slots: [seat(0, .45, .02)], acts: ['pee', 'scrub'], d1: 'You will miss it when it is gone.' },
  basin: { n: 'Bathroom sink', cat: 'bath', p: 220, w: 1, d: 1, env: 1, cols: ['#ffffff', '#f6c8d0', '#bfe0dc'], slots: [{ at: [0, 1] }], acts: ['wash'], d1: 'Sing twice while washing hands.' },
  shower: { n: 'Rainy day shower', cat: 'bath', p: 500, w: 1, d: 1, env: 1, cols: ['#bfe0dc', '#f6c8d0', '#cfd8e6'], slots: [{ on: [0, .1, 0, 0, 'shower'] }], acts: ['shower', 'scrub'], d1: 'Quick, hot, good acoustics.' },
  tub: { n: 'Bubble bath', cat: 'bath', p: 850, w: 2, d: 1, env: 3, cols: ['#ffffff', '#f6c8d0', '#bfe0dc'], slots: [{ on: [-.35, .2, 0, 1, 'bath'] }], acts: ['bath', 'scrub'], d1: 'Bubbles up to the chin.' },
  bed1: { n: 'Single bed', cat: 'bed', p: 350, w: 1, d: 2, env: 2, cols: ['#4aa3d8', '#e8604c', '#6bbf73', '#8661b0', '#f2b84b'], slots: [{ on: [0, .585, .8, 0, 'sleep'] }], acts: ['sleep', 'nap'], d1: 'Room for one, plus blanket.' },
  bed2: { n: 'Double bed', cat: 'bed', p: 800, w: 2, d: 2, env: 5, cols: ['#e8604c', '#2f8f83', '#d9c7a8', '#8661b0'], slots: [{ on: [-.46, .585, .8, 0, 'sleep'] }, { on: [.46, .585, .8, 0, 'sleep'] }], acts: ['sleep', 'nap'], d1: 'One of you will steal the duvet.' },
  crib: { n: 'Cloud crib', cat: 'kids', p: 250, w: 1, d: 1, env: 2, cols: ['#f3efe6', '#c98f55'], slots: [{ on: [0, .47, .5, 0, 'sleep'] }], acts: ['cribsleep'], d1: 'Babies and toddlers sleep here, in theory.' },
  dresser: { n: 'Wardrobe', cat: 'bed', p: 280, w: 1, d: 1, env: 2, cols: ['#c98f55', '#f3efe6', '#5b3a26'], slots: [{ at: [0, 1] }], acts: ['dress'], d1: 'Change clothes, hair and mind. Mostly mind.' },
  tv: { n: 'Big glow TV', cat: 'tech', p: 700, w: 2, d: 1, env: 2, cols: ['#c98f55', '#f3efe6', '#5b3a26'], slots: [], acts: ['tv', 'repair'], tech: 1, d1: 'Three hundred channels of weather.' },
  stereo: { n: 'Boogie stereo', cat: 'tech', p: 380, w: 1, d: 1, env: 2, cols: ['#2c2e35', '#e8604c', '#c98f55'], slots: [], acts: ['dance', 'musicoff', 'repair'], tech: 1, d1: 'Turns kitchens into discos.' },
  computer: { n: 'Homework machine', cat: 'tech', p: 1000, w: 1, d: 2, env: 2, cols: ['#c98f55', '#f3efe6', '#5b3a26'], slots: [{ on: [-.06, .48, .02, 2, 'sit'] }], acts: ['game', 'chat', 'novel', 'job', 'homework', 'repair'], tech: 1, d1: 'Games, jobs, novels. Mostly games.' },
  phone: { n: 'Telephone', cat: 'tech', p: 60, w: 1, d: 1, env: 1, cols: ['#e8604c', '#2f8f83', '#f3efe6'], slots: [{ at: [0, 1] }], acts: ['phone'], d1: 'Friends, pizza and parties live in here. So does Aunt Maud.' },
  bookcase: { n: 'Bookcase', cat: 'hobby', p: 400, w: 1, d: 1, env: 4, cols: ['#c98f55', '#f3efe6', '#5b3a26'], slots: [{ at: [0, 1] }], acts: ['read', 'studycook', 'studymech', 'studyclean', 'homework'], d1: 'Study cooking before you cook. Please.' },
  easel: { n: 'Painter’s easel', cat: 'hobby', p: 350, w: 1, d: 1, env: 2, cols: ['#c98f55', '#5b3a26'], slots: [{ at: [0, 1] }], acts: ['paint'], d1: 'Paint, improve, sell to strangers.' },
  piano: { n: 'Upright piano', cat: 'hobby', p: 1800, w: 2, d: 2, env: 7, cols: ['#5b3a26', '#2c2e35', '#f3efe6'], slots: [{ on: [0, .48, .03, 2, 'sit'] }], acts: ['piano', 'busk'], d1: 'Builds creativity, and patience in the next room.' },
  chess: { n: 'Chess table', cat: 'hobby', p: 450, w: 3, d: 1, env: 3, cols: ['#c98f55', '#5b3a26'], slots: [{ on: [-.8, .48, 0, 1, 'sit'] }, { on: [.8, .48, 0, 3, 'sit'] }], acts: ['chess'], d1: 'Logic for two, or for one with a very good memory.' },
  treadmill: { n: 'Treadmill', cat: 'hobby', p: 900, w: 1, d: 2, env: 0, cols: ['#2c2e35', '#e8604c'], slots: [{ on: [0, .18, .15, 2, 'run'] }], acts: ['workout'], d1: 'Go nowhere, but healthily.' },
  telescope: { n: 'Telescope', cat: 'hobby', p: 550, w: 1, d: 1, env: 2, cols: ['#f3efe6', '#e8604c'], slots: [{ at: [0, 1] }], acts: ['stargaze', 'comet'], d1: 'Best at night, best outside. Point it at the sky. The sky is up.' },
  mirror: { n: 'Tall mirror', cat: 'hobby', p: 150, w: 1, d: 1, env: 3, cols: ['#c98f55', '#f3efe6', '#d9a52e'], slots: [{ at: [0, 1] }], acts: ['speech', 'dress'], d1: 'Practise speeches. Win every argument.' },
  toybox: { n: 'Toy box', cat: 'kids', p: 120, w: 1, d: 1, env: 2, cols: ['#4aa3d8', '#e8604c', '#f2b84b'], slots: [{ at: [0, 1] }, { at: [1, 0] }, { at: [-1, 0] }], acts: ['toys'], d1: 'The lid never closes again.' },
  cake: { n: 'Birthday cake', cat: 'kids', p: 40, w: 1, d: 1, env: 3, cols: ['#f6c8d0', '#bfe0dc', '#f5d35e'], slots: [{ at: [0, 1] }], acts: ['birthday'], d1: 'Blow out the candles to grow up early.' },
  plant: { n: 'Leafy friend', cat: 'decor', p: 90, w: 1, d: 1, env: 5, cols: ['#e8604c', '#f3efe6', '#2f8f83'], acts: ['admire'], d1: 'Thrives on compliments.' },
  painting: { n: 'Hill at sunset', cat: 'decor', p: 200, w: 1, d: 1, layer: 'wall', env: 7, cols: ['#d9a52e', '#5b3a26', '#f3efe6'], acts: ['admire'], d1: 'Needs a wall. The hill is made up, the sunset is not.' },
  rug: { n: 'Woven rug', cat: 'decor', p: 160, w: 3, d: 2, layer: 'rug', env: 6, cols: ['#e8604c', '#2f8f83', '#f2b84b', '#8661b0'], acts: [], d1: 'Really ties the room together.' },
  vase: { n: 'Fresh flowers', cat: 'decor', p: 110, w: 1, d: 1, env: 7, cols: ['#e58bb0', '#f5d35e', '#8661b0'], acts: ['admire'], d1: 'From the market this morning.' },
  fireplace: { n: 'Fireplace', cat: 'decor', p: 900, w: 2, d: 1, env: 10, cols: ['#b06b4f', '#e9e2d4', '#7d8a96'], slots: [], light: [0, .5, .5], warm: 1, acts: ['admire'], d1: 'Crackles politely.' },
  xmas: { n: 'Festive tree', cat: 'decor', p: 120, w: 1, d: 1, env: 9, cols: ['#e8604c', '#d9a52e', '#4aa3d8'], light: [0, 1.2, 0], acts: ['present', 'admire'], d1: 'One present per person, per day. The needles stay until August.' },
  catbed: { n: 'Cat (with basket)', cat: 'decor', p: 200, w: 1, d: 1, env: 4, cols: ['#d98a3d', '#3a3a3f', '#e9e2d4', '#8b8f96'], acts: [], d1: 'The basket is decorative. The cat knows.' },
  lamp: { n: 'Floor lamp', cat: 'light', p: 90, w: 1, d: 1, env: 3, cols: ['#f5d9a0', '#e8604c', '#8fc9bd'], light: [0, 1.7, 0], acts: [], d1: 'Turns itself on at dusk. It has never been told when dusk is.' },
  lantern: { n: 'Garden lantern', cat: 'light', p: 70, w: 1, d: 1, env: 2, cols: ['#2c2e35', '#f3efe6'], light: [0, 1, 0], acts: [], d1: 'For paths, late arrivals and people who said they would be back by nine.' },
  tree: { n: 'Maple tree', cat: 'garden', p: 150, w: 1, d: 1, env: 2, cols: ['#6fae58', '#d98a3d', '#c9525a'], acts: [], d1: 'Two hundred years, instantly.' },
  pine: { n: 'Pine tree', cat: 'garden', p: 140, w: 1, d: 1, env: 2, cols: ['#3f7d57', '#4f9068'], acts: [], d1: 'Smells like a car.' },
  roses: { n: 'Rose bush', cat: 'garden', p: 60, w: 1, d: 1, env: 3, cols: ['#d9486b', '#f5d35e', '#f7f3ea'], acts: ['admire'], d1: 'Mind the thorns.' },
  hedge: { n: 'Hedge', cat: 'garden', p: 40, w: 1, d: 1, env: 1, cols: ['#4f8f4f'], acts: [], d1: 'Good hedges, good neighbours.' },
  hottub: { n: 'Hot tub', cat: 'garden', p: 2800, w: 2, d: 2, env: 6, cols: ['#a9713f', '#7d8a96'], slots: [{ on: [-.5, .12, -.5, 0, 'soak'] }, { on: [.5, .12, -.5, 0, 'soak'] }, { on: [-.5, .12, .5, 2, 'soak'] }, { on: [.5, .12, .5, 2, 'soak'] }], acts: ['soak'], d1: 'Seats four. Solves most problems.' },
  moneytree: { n: 'Money tree', cat: 'reward', asp: 6000, p: 0, w: 1, d: 1, env: 6, cols: ['#6bbf73'], slots: [{ at: [0, 1] }], acts: ['harvest'], d1: 'Grows back every day. The bank would like a cutting.' },
  elixir: { n: 'Elixir of youth', cat: 'reward', asp: 10000, p: 0, w: 1, d: 1, env: 6, cols: ['#4aa3d8'], slots: [{ at: [0, 1] }], acts: ['elixir'], d1: 'Three days younger per sip. Five sips. Tastes of pencil.' },
  energizer: { n: 'The Recharger', cat: 'reward', asp: 8000, p: 0, w: 1, d: 1, env: 6, cols: ['#e8604c'], slots: [{ on: [0, .15, 0, 0, 'shower'] }], acts: ['recharge'], d1: 'Fills every need, once a day. Nobody has asked from where.' },
  trophy: { n: 'Golden snail', cat: 'reward', asp: 2500, p: 0, w: 1, d: 1, env: 20, cols: ['#e3b23c'], acts: ['admire'], d1: 'Nobody knows why. Everybody is impressed.' },
  // better, cheaper and stranger things
  bed0: { n: 'Camp bed', as: 'bed1', cat: 'bed', p: 140, w: 1, d: 2, q: .72, env: 0, cols: ['#7d8a5a', '#4a86c5'], slots: [{ on: [0, .435, .8, 0, 'sleep'] }], acts: ['sleep', 'nap'], d1: 'Sleep, but less of it per hour.' },
  bed3: { n: 'Four-poster bed', as: 'bed2', cat: 'bed', p: 2900, w: 2, d: 2, q: 1.45, env: 13, cols: ['#8661b0', '#e8604c', '#2f8f83', '#f3e3c3'], slots: [{ on: [-.46, .585, .8, 0, 'sleep'] }, { on: [.46, .585, .8, 0, 'sleep'] }], acts: ['sleep', 'nap'], d1: 'A whole night in five hours. Curtains included.' },
  recliner: { n: 'Cloud recliner', as: 'armchair', cat: 'seat', p: 1250, w: 1, d: 1, q: 1.7, env: 5, cols: ['#5b3a26', '#2c2e35', '#c9525a'], slots: [seat(0, .47, .06)], acts: ['sit', 'nap'], d1: 'People have been lost in it for days.' },
  tvs: { n: 'Little telly', as: 'tv', cat: 'tech', p: 240, w: 1, d: 1, q: .72, env: 0, cols: ['#e8604c', '#2f8f83', '#f3efe6'], slots: [], acts: ['tv', 'repair'], tech: 1, d1: 'Hit the left side if it hums.' },
  tvl: { n: 'Cinema screen', as: 'tv', cat: 'tech', p: 3400, w: 2, d: 1, q: 1.5, env: 6, cols: ['#2c2e35', '#f3efe6'], slots: [], acts: ['tv', 'repair'], tech: 1, d1: 'The weather has never looked this good.' },
  pinball: { n: 'Pinball machine', cat: 'tech', p: 1150, w: 1, d: 2, env: 3, cols: ['#e8604c', '#4aa3d8', '#8661b0'], slots: [{ at: [0, 1.5] }], acts: ['pinball', 'repair'], tech: 1, d1: 'Tilt is a matter of opinion.' },
  espresso: { n: 'Espresso corner', cat: 'kitchen', p: 420, w: 1, d: 1, env: 2, cols: ['#c9525a', '#2c2e35', '#8fc9bd'], slots: [{ at: [0, 1] }], acts: ['coffee', 'repair'], d1: 'Borrow energy from tomorrow.' },
  range: { n: 'Grand range cooker', as: 'stove', cat: 'kitchen', p: 1600, w: 1, d: 1, q: 1.5, env: 4, cols: ['#2f5d55', '#c9525a', '#f4f4f0'], slots: [{ at: [0, 1] }], acts: ['dinner', 'repair'], d1: 'Cooks faster, tastes better, rarely burns.' },
  larder: { n: 'Larder fridge', as: 'fridge', cat: 'kitchen', p: 1700, w: 1, d: 1, q: 2, env: 3, cols: ['#b9bec4', '#2c2e35', '#8fc9bd'], slots: [{ at: [0, 1] }], acts: ['snack', 'meal', 'dinner', 'groceries'], d1: 'Holds twice the groceries. Lights up inside.' },
  dishwasher: { n: 'Dishwasher', cat: 'kitchen', p: 540, w: 1, d: 1, env: 1, cols: ['#f4f4f0', '#b9bec4', '#8fc9bd'], slots: [{ at: [0, 1] }], acts: ['repair'], d1: 'Ends more arguments than any therapist.' },
  bar: { n: 'Juice bar', cat: 'kitchen', p: 950, w: 2, d: 1, env: 6, cols: ['#8661b0', '#c98f55', '#2f8f83'], slots: [{ at: [-.5, 1] }, { at: [.5, 1] }], acts: ['drink'], d1: 'Tiny umbrellas, big ideas.' },
  crate: { n: 'Crate of old books', as: 'bookcase', cat: 'hobby', p: 130, w: 1, d: 1, q: .75, env: 0, cols: ['#c98f55', '#7d8a96'], slots: [{ at: [0, 1] }], acts: ['read', 'studycook', 'studymech', 'studyclean', 'homework'], d1: 'Some pages are missing. Usually the important ones.' },
  guitar: { n: 'Six-string guitar', cat: 'hobby', p: 390, w: 1, d: 1, env: 3, cols: ['#c98f55', '#c9525a', '#2c2e35'], slots: [{ at: [0, 1] }], acts: ['guitar', 'busk'], d1: 'Three chords and a lot of feeling.' },
  bench2: { n: 'Tinkerer’s bench', cat: 'hobby', p: 520, w: 2, d: 1, env: 0, cols: ['#c98f55', '#7d8a96'], slots: [{ at: [0, 1] }], acts: ['tinker'], d1: 'Build odd machines and sell them, before anybody asks what they do.' },
  punchbag: { n: 'Punchbag', cat: 'hobby', p: 340, w: 1, d: 1, env: 0, cols: ['#c9525a', '#2c2e35', '#4a86c5'], slots: [{ at: [0, 1] }], acts: ['train'], tr: { sk: 'body', rate: 1, pose: 'box', n: 'Hit the bag', ic: '🥊', r: { energy: -.12, hygiene: -.3, fun: .15 } }, d1: 'It never hits back.' },
  aquarium: { n: 'Aquarium', cat: 'decor', p: 680, w: 2, d: 1, env: 9, cols: ['#c98f55', '#f3efe6', '#2c2e35'], slots: [{ at: [0, 1] }], acts: ['fishfood', 'admire'], d1: 'Feed them daily. They remember. That is a myth about their memory.' },
  poster: { n: 'Concert poster', cat: 'decor', p: 45, w: 1, d: 1, layer: 'wall', env: 3, cols: ['#e8604c', '#4aa3d8', '#f2b84b', '#8661b0'], acts: [], d1: 'You were not there, but it looks like it.' },
  bigart: { n: 'Serious painting', cat: 'decor', p: 1300, w: 1, d: 1, layer: 'wall', env: 17, cols: ['#d9a52e', '#2c2e35'], acts: ['admire'], d1: 'Nobody dares to ask what it is.' },
  statue: { n: 'Marble nobody', cat: 'decor', p: 760, w: 1, d: 1, env: 12, cols: ['#e9e5dc', '#8a8f8a'], acts: ['admire'], d1: 'Half off, because half is missing.' },
  sconce: { n: 'Wall lamp', cat: 'light', p: 85, w: 1, d: 1, layer: 'wall', env: 3, cols: ['#f5d9a0', '#e8604c', '#8fc9bd'], light: [0, 1.7, -.3], acts: [], d1: 'All the light, none of the floor.' },
  swing: { n: 'Garden swing', cat: 'kids', p: 380, w: 2, d: 1, env: 3, cols: ['#e8604c', '#4aa3d8', '#c98f55'], slots: [{ on: [-.42, .5, 0, 0, 'swing'] }, { on: [.42, .5, 0, 0, 'swing'] }], acts: ['swing'], d1: 'Officially for children.' },
  sandbox: { n: 'Sandbox', cat: 'kids', p: 170, w: 2, d: 2, env: 2, cols: ['#c98f55', '#4aa3d8', '#e8604c'], slots: [{ at: [-.5, 1.5] }, { at: [.5, 1.5] }, { at: [1.5, .5] }, { at: [-1.5, .5] }], acts: ['toys'], d1: 'Will be in your shoes for years.' },
  veg: { n: 'Vegetable bed', cat: 'garden', p: 160, w: 2, d: 1, env: 2, cols: ['#c98f55', '#7d8a96'], slots: [{ at: [0, 1] }], acts: ['plant', 'water', 'pickveg'], d1: 'Water it four days in a row and eat for free.' },
  pond: { n: 'Fish pond', cat: 'garden', p: 1200, w: 3, d: 2, env: 10, cols: ['#8f9a8a', '#c9b79a'], slots: [{ at: [-1, 1.5] }, { at: [1, 1.5] }, { at: [0, -1.5] }], acts: ['fish', 'ducks'], d1: 'With ducks. With fish. With opinions.' },
  fountain: { n: 'Fountain', cat: 'garden', p: 1750, w: 2, d: 2, env: 15, cols: ['#d8d2c6', '#8a8f8a'], slots: [{ at: [0, 1.5] }], acts: ['coin', 'admire'], d1: 'One wish per coin. No refunds.' },
  alarm: { n: 'Burglar alarm', cat: 'safe', p: 260, w: 1, d: 1, layer: 'wall', env: 0, cols: ['#f3efe6'], acts: [], d1: 'Wakes the house, calls the police and disapproves of cats.' },
  smoke: { n: 'Smoke alarm', cat: 'safe', p: 110, w: 1, d: 1, layer: 'wall', env: 0, cols: ['#f3efe6'], acts: [], d1: 'Calls the fire brigade. Also hates toast.' },
  // earned at work
  oven: { n: 'Wood-fired oven', job: 'culinary', cat: 'career', p: 0, w: 1, d: 1, env: 7, cols: ['#b06b4f'], warm: 1, light: [0, .8, .3], slots: [{ at: [0, 1] }], acts: ['train'], tr: { sk: 'cooking', rate: 1.8, pose: 'cook', n: 'Bake bread', ic: '🍞', r: { fun: .2 } }, d1: 'Trains cooking, smells of holidays.' },
  skeleton: { n: 'Gerald the skeleton', pn: 1, job: 'medicine', cat: 'career', p: 0, w: 1, d: 1, env: 3, cols: ['#f3efe0'], slots: [{ at: [0, 1] }], acts: ['train'], tr: { sk: 'logic', rate: 1.8, pose: 'read', prop: 'book', n: 'Study anatomy', ic: '🦴', r: { fun: .1 } }, d1: 'Trains logic. A patient listener.' },
  podium: { n: 'Speaker’s podium', job: 'business', cat: 'career', p: 0, w: 1, d: 1, env: 4, cols: ['#5b3a26'], slots: [{ on: [0, .12, -.18, 0, 'speech'] }], acts: ['train'], tr: { sk: 'charisma', rate: 1.8, pose: 'speech', n: 'Give a talk', ic: '🎤', r: { fun: .1, social: .2 } }, d1: 'Trains charisma. The glass of water is for the pauses.' },
  wheel: { n: 'Potter’s wheel', job: 'art', cat: 'career', p: 0, w: 1, d: 1, env: 4, cols: ['#a9713f'], slots: [{ at: [0, 1] }], acts: ['train'], tr: { sk: 'creativity', rate: 1.8, pose: 'cook', n: 'Throw a pot', ic: '🏺', r: { fun: .3, hygiene: -.2 } }, d1: 'Trains creativity. Every pot is a surprise.' },
  climb: { n: 'Climbing wall', job: 'athletics', cat: 'career', p: 0, w: 2, d: 1, env: 3, cols: ['#c9b79a'], slots: [{ on: [0, .7, .02, 2, 'climb'] }], acts: ['train'], tr: { sk: 'body', rate: 1.8, pose: 'climb', n: 'Climb', ic: '🧗', r: { energy: -.14, hygiene: -.3, fun: .3 } }, d1: 'Trains body. Do not look down.' },
  lab: { n: 'Chemistry table', job: 'science', cat: 'career', p: 0, w: 2, d: 1, env: 3, cols: ['#e9ecef'], light: [0, 1.1, 0], slots: [{ at: [0, 1] }], acts: ['train'], tr: { sk: 'logic', rate: 1.8, pose: 'cook', n: 'Mix things', ic: '⚗️', r: { fun: .2 } }, d1: 'Trains logic. Mostly harmless.' },
  course: { n: 'Fitness frame', job: 'order', cat: 'career', p: 0, w: 2, d: 1, env: 0, cols: ['#4a86c5'], slots: [{ on: [0, .34, .1, 0, 'chin'] }], acts: ['train'], tr: { sk: 'body', rate: 1.8, pose: 'chin', n: 'Do pull-ups', ic: '💪', r: { energy: -.14, hygiene: -.3 } }, d1: 'Trains body, the hard way. There is no other way up.' },
  globe: { n: 'Statesman’s globe', job: 'politics', cat: 'career', p: 0, w: 1, d: 1, env: 9, cols: ['#4a86c5'], slots: [{ at: [0, 1] }], acts: ['train'], tr: { sk: 'charisma', rate: 1.8, pose: 'talk', n: 'Rehearse a debate', ic: '🌍', r: { fun: .1 } }, d1: 'Trains charisma. Some borders are out of date.' },
  drums: { n: 'Drum kit', job: 'music', cat: 'career', p: 0, w: 2, d: 2, env: 5, cols: ['#c9525a'], slots: [{ on: [0, .48, -.42, 0, 'drum'] }], acts: ['train'], tr: { sk: 'creativity', rate: 1.8, pose: 'drum', n: 'Play the drums', ic: '🥁', r: { fun: .8 }, snd: 1 }, d1: 'Trains creativity and the neighbours.' },
  safe: { n: 'Practice safe', job: 'mischief', cat: 'career', p: 0, w: 1, d: 1, env: 2, cols: ['#5b6670'], slots: [{ at: [0, 1] }], acts: ['train'], tr: { sk: 'mechanical', rate: 1.8, pose: 'crouch', n: 'Crack the safe', ic: '🔐', r: { fun: .2 } }, d1: 'Trains mechanical. For research only.' },
  // earned with goals
  gnome: { n: 'Kevin the gnome', pn: 1, hon: 6, cat: 'career', p: 0, w: 1, d: 1, env: 10, cols: ['#c9525a', '#4a86c5'], acts: ['admire'], d1: 'He was here before you.' },
  jukebox: { n: 'Golden jukebox', as: 'stereo', hon: 14, cat: 'career', p: 0, w: 1, d: 1, q: 1.4, env: 14, cols: ['#d9a52e', '#c9525a'], slots: [], light: [0, 1, .3], acts: ['dance', 'musicoff', 'repair'], tech: 1, d1: 'Plays only songs you like.' },
  carousel: { n: 'Carousel horse', hon: 22, cat: 'career', p: 0, w: 1, d: 2, env: 18, cols: ['#f3efe6', '#8661b0'], slots: [{ on: [0, .92, 0, 0, 'sit'] }], acts: ['ride'], d1: 'Rescued from a fair that no longer exists.' },
  broom: { n: 'The tireless broom', cat: 'reward', asp: 12000, p: 0, w: 1, d: 1, env: 5, cols: ['#c98f55'], acts: ['admire'], d1: 'Tidies the whole house every night, unseen. Do not thank it.' },
  cap: { n: 'Thinking cap', cat: 'reward', asp: 5000, p: 0, w: 1, d: 1, env: 5, cols: ['#4a86c5'], slots: [{ at: [0, 1] }], acts: ['think'], d1: 'Learn twice as fast for ten hours, once a day. It itches.' },
  // placed by the game, not for sale
  till: { n: 'Counter', w: 2, d: 1, env: 2, p: 0, cols: ['#c98f55', '#2f8f83', '#8661b0', '#c9525a'], slots: [{ at: [0, 1] }, { at: [.6, 1] }], acts: ['order', 'treat'], sys: 1 },
  stall: { n: 'Market stall', w: 2, d: 1, env: 4, p: 0, cols: ['#e8604c', '#4aa3d8', '#6bbf73', '#f2b84b'], slots: [{ at: [-.5, 1] }, { at: [.5, 1] }], acts: ['shop', 'browse'], sys: 1 },
  swag: { n: 'Love letter and flowers', w: 1, d: 1, env: 9, p: 0, cols: ['#d9486b'], acts: ['smell'], sys: 1 },
  mailbox: { n: 'Mailbox', w: 1, d: 1, env: 0, p: 0, cols: ['#e8604c'], slots: [{ at: [0, 1] }, { at: [1, 0] }, { at: [-1, 0] }], acts: ['bills', 'street'], sys: 1 },
  dish: { n: 'Dirty dish', w: 1, d: 1, env: -8, p: 0, cols: ['#ffffff'], layer: 'item', acts: ['clean'], sys: 1 },
  puddle: { n: 'Puddle', w: 1, d: 1, env: -10, p: 0, cols: ['#8ec5dd'], layer: 'item', acts: ['clean'], sys: 1 },
  urn: { n: 'Memorial', w: 1, d: 1, env: 0, p: 0, cols: ['#b9bec4'], acts: ['mourn'], sys: 1 },
};

const FLOORS = {
  oak: ['Oak boards', 6, 'wood', '#c9955c', '#b9854d'], dark: ['Dark boards', 8, 'wood', '#7a4e33', '#6c432b'],
  white: ['Washed boards', 8, 'wood', '#e3d8c6', '#d6c9b4'], check: ['Black & white', 10, 'check', '#f5f3ee', '#3a3d45'],
  mint: ['Mint tile', 9, 'tile', '#bfe0d2', '#a9cfc0'], cream: ['Cream tile', 9, 'tile', '#efe6d5', '#dccfb8'],
  terra: ['Terracotta', 9, 'tile', '#cf8a68', '#b9765a'], plumc: ['Plum carpet', 9, 'carpet', '#7d5a86', '#73507c'], honey: ['Honey parquet', 11, 'wood', '#dba75f', '#c98f47'], slate: ['Slate tile', 11, 'tile', '#6b747c', '#59616a'],
  blue: ['Blue carpet', 7, 'carpet', '#5c86ad', '#547da3'], rose: ['Rose carpet', 7, 'carpet', '#cf8a92', '#c67f88'],
  moss: ['Moss carpet', 7, 'carpet', '#87a16f', '#7e9867'], stone: ['Garden stone', 5, 'stone', '#b8b2a6', '#a8a195'],
};
const PAPERS = {
  siding: ['Clapboard', 4, 'siding', '#f4ead6', '#e2d5bb'], sidblue: ['Blue clapboard', 4, 'siding', '#9dbfca', '#8aafbb'],
  brick: ['Brick', 6, 'brick', '#b8654a', '#d9b8a3'], plain: ['Warm white', 3, 'plain', '#f3ead9', '#f3ead9'],
  sage: ['Sage', 3, 'plain', '#b9ccb0', '#b9ccb0'], peach: ['Peach', 3, 'plain', '#f3c6a5', '#f3c6a5'],
  sky: ['Sky stripes', 5, 'stripe', '#cfe3ec', '#b7d3e0'], candy: ['Rose stripes', 5, 'stripe', '#f6dadd', '#eec3c9'],
  lemon: ['Lemon', 3, 'plain', '#f3e09a', '#f3e09a'], night: ['Midnight', 4, 'plain', '#3a4560', '#3a4560'], mocha: ['Mocha stripes', 5, 'stripe', '#d9c4a8', '#c6ad8c'], ruby: ['Ruby panel', 7, 'panel', '#f3e3d0', '#9a4048'],
  teal: ['Teal panel', 7, 'panel', '#f0e6d2', '#3f8a86'], plum: ['Plum panel', 7, 'panel', '#eadbe6', '#7d5a86'],
  bath: ['Bath tile', 6, 'tiles', '#eef5f3', '#a9d3cb'], flora: ['Garden print', 8, 'flora', '#f4ecd8', '#6fa07a'],
};

/* ---------- names & neighbours ---------- */
const NAMES = {
  f: ['Mara', 'Ella', 'Juno', 'Clara', 'Ivy', 'Nora', 'Lena', 'Tilda', 'Rosa', 'Ada', 'Freya', 'Mina', 'Paula', 'Zoe', 'Edith', 'Wanda', 'Amara', 'Bea', 'Carla', 'Dagny', 'Elif', 'Fern', 'Greta', 'Hana', 'Ines', 'Josie', 'Kaia', 'Leila', 'Maren', 'Nell', 'Odile', 'Petra', 'Runa', 'Sanna', 'Tess', 'Uma', 'Vera', 'Willa', 'Yara', 'Agnes', 'Birdie', 'Celeste', 'Dora', 'Esme'],
  m: ['Theo', 'Jonas', 'Felix', 'Oskar', 'Emil', 'Hugo', 'Milo', 'Anton', 'Ravi', 'Kofi', 'Leo', 'Bruno', 'Silas', 'Otto', 'Noah', 'Casper', 'Arlo', 'Bjarne', 'Cato', 'Dev', 'Elio', 'Finn', 'Gideon', 'Henrik', 'Idris', 'Jasper', 'Kai', 'Luca', 'Magnus', 'Nico', 'Olin', 'Piet', 'Quentin', 'Rasmus', 'Sami', 'Tomas', 'Ulrik', 'Viggo', 'Wilbur', 'Yusuf', 'Amos', 'Barney', 'Caspian', 'Ezra'],
};
const LASTS = ['Applewood', 'Fennel', 'Birdwhistle', 'Marlow', 'Pepperkorn', 'Lindqvist', 'Okafor', 'Tanaka', 'Bramble', 'Quill', 'Moreau', 'Dandelion', 'Ashworth', 'Brook', 'Castellan', 'Demir', 'Elderflower', 'Forsberg', 'Gupta', 'Hollis', 'Ibarra', 'Juniper', 'Kowalski', 'Larkin', 'Mendes', 'Nakamura', 'Osei', 'Plum', 'Rossi', 'Sorrel', 'Thistle', 'Vance'];
const NEIGHBOURS = [ // the people of Marrow Lane. Their houses, ties, memories and secrets are in 6c-story.js, which knows them by their first name
  { first: 'Odile', last: 'Fennel', g: 'f', age: 'adult', days: 14, asp: 'family', pers: [7, 5, 6, 4, 7], skills: { cooking: 7, creativity: 3 }, work: ['culinary', 4], look: { skin: 1, hair: 'bun', hairc: 2, eyes: 1, top: 'shirt', topc: 9, bottom: 'jeans', botc: 6, fw: .4, jaw: .35, nose: .4 }, bio: 'Sets the table for five. Four people live here.' },
  { first: 'Agnes', last: 'Fennel', g: 'f', age: 'elder', days: 4, asp: 'knowledge', pers: [6, 3, 2, 3, 5], look: { skin: 2, hair: 'bun', hairc: 7, eyes: 2, top: 'dress', topc: 4, bottom: 'skirt', botc: 7, fw: .6, jaw: .6, nose: .85, glasses: 1 }, bio: 'Says there are no biscuits left. There are.' },
  { first: 'Casper', last: 'Fennel', g: 'm', age: 'teen', days: 3, asp: 'knowledge', pers: [3, 3, 6, 5, 6], look: { skin: 2, hair: 'curly', hairc: 3, eyes: 1, top: 'hoodie', topc: 10, bottom: 'jeans', botc: 6, fw: .55, jaw: .6, nose: .7 }, bio: 'Plays the drums in a band that is mostly Lotte.' },
  { first: 'Willa', last: 'Fennel', g: 'f', age: 'child', days: 2, asp: 'growup', pers: [6, 6, 7, 6, 6], look: { skin: 2, hair: 'pigtails', hairc: 3, eyes: 2, top: 'tee', topc: 2, topd: 1, bottom: 'shorts', botc: 4, fw: .6, jaw: .5, nose: .75, freck: 1 }, bio: 'Has measured the pond. Twice.' },
  { first: 'Gus', last: 'Pepperkorn', g: 'm', age: 'adult', days: 12, asp: 'family', pers: [4, 6, 5, 7, 10], skills: { cooking: 2, cleaning: 4 }, work: ['business', 3], look: { skin: 3, hair: 'crop', hairc: 2, eyes: 4, top: 'tee', topc: 3, bottom: 'trousers', botc: 6, fw: .8, jaw: .6, nose: .5, beard: 4 }, bio: 'Makes his own jam. Will give you jam.' },
  { first: 'Pip', last: 'Pepperkorn', g: 'm', age: 'child', days: 2, asp: 'growup', pers: [2, 8, 9, 9, 6], look: { skin: 3, hair: 'spiky', hairc: 2, eyes: 4, top: 'tee', topc: 1, bottom: 'shorts', botc: 6, fw: .7, jaw: .5, nose: .4 }, bio: 'Collects snails. Names them all Kevin.' },
  { first: 'Dario', last: 'Moreau', g: 'm', age: 'adult', days: 13, asp: 'romance', pers: [5, 9, 5, 6, 5], skills: { creativity: 6, charisma: 4 }, work: ['music', 3], look: { skin: 2, hair: 'long', hairc: 0, eyes: 1, top: 'long sleeve', topc: 0, bottom: 'trousers', botc: 11, fw: .4, jaw: .6, nose: .6, beard: 1 }, bio: 'Brings flowers to the supermarket.' },
  { first: 'Lotte', last: 'Moreau', g: 'f', age: 'teen', days: 3, asp: 'popularity', pers: [5, 7, 6, 7, 5], skills: { creativity: 4 }, look: { skin: 2, hair: 'ponytail', hairc: 8, eyes: 3, top: 'hoodie', topc: 8, bottom: 'trousers', botc: 11, fw: .42, jaw: .4, nose: .3 }, bio: 'In a band. The band is mostly her.' },
  { first: 'Kenji', last: 'Tanaka', g: 'm', age: 'adult', days: 14, asp: 'fortune', pers: [9, 5, 6, 2, 4], skills: { logic: 5, cleaning: 5 }, look: { skin: 1, hair: 'short', hairc: 0, eyes: 0, top: 'suit', topc: 6, bottom: 'trousers', botc: 6, fw: .5, jaw: .5, nose: .45 }, bio: 'Irons his socks. Owns three umbrellas.' },
  { first: 'Vera', last: 'Tanaka', g: 'f', age: 'adult', days: 13, asp: 'knowledge', pers: [7, 4, 4, 5, 6], skills: { logic: 5, mechanical: 3 }, work: ['medicine', 4], look: { skin: 2, hair: 'waves', hairc: 1, eyes: 3, top: 'turtleneck', topc: 4, bottom: 'pencil skirt', botc: 11, fw: .42, jaw: .35, nose: .28 }, bio: 'Has been about to say something since the spring.' },
  { first: 'Hana', last: 'Tanaka', g: 'f', age: 'child', days: 3, asp: 'growup', pers: [9, 4, 4, 4, 7], skills: { logic: 3 }, look: { skin: 1, hair: 'fringe', hairc: 0, eyes: 3, top: 'shirt', topc: 9, bottom: 'skirt', botc: 6, fw: .45, jaw: .4, nose: .35 }, bio: 'Straight As. Notices everything.' },
  { first: 'Beatrix', last: 'Bramble', g: 'f', age: 'elder', days: 3, asp: 'popularity', pers: [6, 9, 3, 4, 3], look: { skin: 1, hair: 'bun', hairc: 7, eyes: 2, top: 'dress', topc: 7, bottom: 'skirt', botc: 7, fw: .5, jaw: .5, nose: .6, glasses: 3 }, bio: 'Knows everything about everyone. Will tell you.' },
  { first: 'Barnaby', last: 'Bramble', g: 'm', age: 'elder', days: 3, asp: 'pleasure', pers: [3, 2, 3, 6, 4], skills: { logic: 6 }, look: { skin: 1, hair: 'receding', hairc: 7, eyes: 2, top: 'polo', topc: 3, bottom: 'trousers', botc: 10, fw: .5, jaw: .55, nose: .62, beard: 2 }, bio: 'Has not spoken to his sister for thirty-one years. Keeps a list.' },
  { first: 'Imani', last: 'Okafor', g: 'f', age: 'adult', days: 11, asp: 'knowledge', pers: [8, 4, 4, 4, 7], skills: { logic: 7, creativity: 4 }, work: ['science', 4], look: { skin: 5, hair: 'curly', hairc: 0, eyes: 0, top: 'hoodie', topc: 6, bottom: 'trousers', botc: 10, fw: .45, jaw: .4, nose: .5, glasses: 1 }, bio: 'Has a telescope and opinions about Pluto.' },
  { first: 'Amara', last: 'Okafor', g: 'f', age: 'teen', days: 2, asp: 'knowledge', pers: [4, 7, 5, 8, 5], look: { skin: 5, hair: 'afro', hairc: 0, eyes: 0, top: 'tee', topc: 2, topd: 3, bottom: 'jeans', botc: 6, fw: .5, jaw: .4, nose: .5 }, bio: 'Reads other people’s notebooks. Only the good ones.' },
  { first: 'Saga', last: 'Lindqvist', g: 'f', age: 'adult', days: 10, asp: 'pleasure', pers: [2, 7, 3, 10, 6], skills: { charisma: 4 }, work: ['art', 1], look: { skin: 0, hair: 'braids', hairc: 5, eyes: 2, top: 'tee', topc: 2, bottom: 'shorts', botc: 4, fw: .4, jaw: .3, nose: .3, freck: 1 }, bio: 'Has never once been on time.' },
  { first: 'Otto', last: 'Brown', g: 'm', age: 'adult', days: 15, asp: 'family', pers: [7, 2, 5, 4, 8], skills: { cooking: 9, cleaning: 4 }, look: { skin: 2, hair: 'curly', hairc: 0, eyes: 2, top: 'turtleneck', topc: 10, bottom: 'trousers', botc: 11, fw: .62, jaw: .7, nose: .85, beard: 2, glasses: 4 }, bio: 'Lodger. Pays in coins. Wears sunglasses in the bath.' },
  { first: 'Mina', last: 'Thistle', g: 'f', age: 'adult', days: 8, asp: 'fortune', pers: [6, 6, 7, 4, 6], skills: { body: 4, logic: 4 }, work: ['order', 4], look: { skin: 3, hair: 'ponytail', hairc: 1, eyes: 4, top: 'shirt', topc: 6, bottom: 'trousers', botc: 11, fw: .45, jaw: .45, nose: .4 }, bio: 'Detective. Has a wall with photographs and red string.' },
  { first: 'Jasper', last: 'Thistle', g: 'm', age: 'adult', days: 9, asp: 'family', pers: [4, 7, 8, 8, 7], skills: { mechanical: 6, body: 5 }, work: ['mischief', 6], look: { skin: 0, hair: 'quiff', hairc: 6, eyes: 1, top: 'jacket', topc: 11, bottom: 'jeans', botc: 11, fw: .4, jaw: .6, nose: .5 }, bio: 'Works nights at the biscuit factory. Never has any biscuits.' },
  { first: 'Nell', last: 'Thistle', g: 'f', age: 'toddler', days: 1, asp: 'growup', pers: [3, 7, 8, 8, 6], look: { skin: 1, hair: 'short', hairc: 6, eyes: 4, top: 'tee', topc: 8, bottom: 'shorts', botc: 6 } },
  { first: 'Arlo', last: 'Thistle', g: 'm', age: 'baby', asp: 'growup', pers: [5, 5, 5, 6, 7], look: { skin: 2, hairc: 1, eyes: 1, topc: 2 } },
];

/* ---------- socials ----------
   base acceptance, [daily, lifetime] on success / failure, min & max relationship to show */
const SOCIAL = {
  chat: { n: 'Chat', ic: '💬', cat: 'Friendly', base: 45, up: [6, 1], down: [-3, 0], dur: 14, b: ['☀️', '🎬', '🐟', '🎸', '⚽', '🍕', '✈️', '🐈', '🏠', '📚'] },
  compliment: { n: 'Compliment', ic: '🌟', cat: 'Friendly', base: 25, up: [8, 2], down: [-5, -1], dur: 8, b: ['🌟', '👏', '👗'] },
  gossip: { n: 'Gossip', ic: '🤫', cat: 'Friendly', base: 22, up: [8, 1], down: [-6, -1], dur: 14, b: ['🤫', '👀', '😱'], tr: 'outgoing' },
  hug: { n: 'Hug', ic: '🤗', cat: 'Friendly', base: -8, up: [11, 3], down: [-7, -1], dur: 7, min: 15, close: 'hug', b: ['🤗'], tr: 'nice' },
  secret: { n: 'Share a secret', ic: '🗝️', cat: 'Friendly', base: 0, up: [10, 5], down: [-6, -2], dur: 12, min: 40, b: ['🗝️', '🤐'] },
  joke: { n: 'Tell a joke', ic: '😄', cat: 'Funny', base: 28, up: [8, 1], down: [-6, 0], dur: 10, b: ['🐧', '🍌', '🤣'], fun: 10, tr: 'playful' },
  tickle: { n: 'Tickle', ic: '🪶', cat: 'Funny', base: 2, up: [9, 2], down: [-8, -1], dur: 7, min: 15, b: ['🪶', '🤣'], fun: 14, tr: 'playful' },
  pillow: { n: 'Pillow fight', ic: '🪽', cat: 'Funny', base: 5, up: [10, 3], down: [-7, -1], dur: 12, min: 25, b: ['💥', '🪽'], fun: 25, tr: 'playful', pose: 'flail' },
  ask: { n: 'Ask about interests', ic: '❓', cat: 'Friendly', base: 40, up: [4, 2], down: [-3, 0], dur: 10, b: ['❓', '💭'] },
  advice: { n: 'Give a pep talk', ic: '📣', cat: 'Friendly', base: 18, up: [8, 4], down: [-6, -1], dur: 12, sk: ['charisma', 3], b: ['📣', '💪', '🌈'] },
  show: { n: 'Entertain', ic: '🎪', cat: 'Funny', base: 26, up: [11, 3], down: [-7, -1], dur: 14, sk: ['charisma', 5], b: ['🎪', '🪄', '🎩'], fun: 22, tr: 'playful', pose: 'speech' },
  toast: { n: 'Make a toast', ic: '🥂', cat: 'Friendly', base: 30, up: [12, 6], down: [-7, -2], dur: 12, sk: ['charisma', 7], min: 25, b: ['🥂', '🎉'], pose: 'speech' },
  sorry: { n: 'Apologise', ic: '🕊️', cat: 'Friendly', base: 12, up: [16, 4], down: [-5, -1], dur: 10, max: 5, b: ['🕊️', '😔'] },
  flowers: { n: 'Give flowers', ic: '💐', cat: 'Friendly', base: 60, up: [16, 6], down: [-4, -1], dur: 9, item: 'roses', b: ['💐', '😍'] },
  flirt: { n: 'Flirt', ic: '😉', cat: 'Romantic', rom: 1, base: 8, up: [9, 3], down: [-9, -2], dur: 9, b: ['😉', '🌹', '💘'] },
  serenade: { n: 'Serenade', ic: '🎶', cat: 'Romantic', rom: 1, base: -2, up: [12, 4], down: [-9, -2], dur: 14, min: 20, b: ['🎶', '🎵', '❤️'] },
  kiss: { n: 'Kiss', ic: '💋', cat: 'Romantic', rom: 1, base: -22, up: [15, 6], down: [-14, -4], dur: 7, min: 30, close: 'hug', b: ['💋', '❤️'] },
  steady: { n: 'Ask to go steady', ic: '💞', cat: 'Romantic', rom: 1, base: -35, up: [15, 10], down: [-14, -6], dur: 9, min: 50, b: ['💞'], status: 'steady' },
  engage: { n: 'Propose', ic: '💍', cat: 'Romantic', rom: 1, base: -50, up: [20, 15], down: [-22, -10], dur: 12, min: 65, b: ['💍'], status: 'engaged', pose: 'kneel' },
  marry: { n: 'Get married now', ic: '💒', cat: 'Romantic', rom: 1, base: -30, up: [25, 20], down: [-40, -25], dur: 16, min: 65, close: 'hug', b: ['💒', '🎊'], status: 'married' },
  argue: { n: 'Argue', ic: '😤', cat: 'Mean', mean: 1, up: [-12, -3], dur: 11, b: ['😤', '🗯️', '⚡'] },
  insult: { n: 'Insult', ic: '🙄', cat: 'Mean', mean: 1, up: [-15, -5], dur: 7, b: ['🐷', '🤡', '🗑️'] },
  prank: { n: 'Play a prank', ic: '🎭', cat: 'Mean', mean: 1, up: [-9, -2], dur: 8, b: ['🎭', '🤣'], fun: 18 },
  breakup: { n: 'Break up', ic: '💔', cat: 'Mean', mean: 1, up: [-50, -30], dur: 10, b: ['💔'], split: 1 },
};
