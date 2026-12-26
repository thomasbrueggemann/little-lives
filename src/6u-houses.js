/* ============================================================
   Ready-made houses with an upper storey. In these plans a z after
   atop(…) counts like on the ground floor: atop puts everything one
   storey higher.
   ============================================================ */
/** the same tiles and edges, one storey up */
const atop = l => l.replace(/((?:[hv]| )\d+),(\d+)/g, (m, a, z) => `${a},${+z + STOREY}`), dye = (a, b) => { for (const k in L.walls) for (const s of ['a', 'b']) if (L.walls[k][s] === a) L.walls[k][s] = b; };
const upRect = (x0, z0, x1, z1, floor, paper) => { fillFloor(x0, z0 + STOREY, x1, z1 + STOREY, floor); if (paper) paintRect(x0, z0 + STOREY, x1, z1 + STOREY, paper); };
Object.assign(HOUSES, {
  tall: m => {
    L = newLot(); rectWalls(6, 6, 20, 15, 'siding', 'plain'); inner([run('v', 6, 15, 11), run('v', 6, 15, 14), run('h', 11, 14, 8)].join(' ')); fillFloor(6, 6, 11, 15, 'oak'); fillFloor(11, 8, 14, 15, 'honey'); fillFloor(11, 6, 14, 8, 'mint'); fillFloor(14, 6, 20, 15, 'cream'); paintRect(6, 6, 11, 15, 'teal'); paintRect(11, 8, 14, 15, 'lemon'); paintRect(11, 6, 14, 8, 'bath'); paintRect(14, 6, 20, 15, 'peach');
    walls(1, 'h12,15 h12,8 v20,10'); walls(3, 'v11,13 v14,12 v14,13'); walls(2, 'h7,15 h9,15 h13,15 h15,15 h17,15 v6,8 v6,12 v20,7 v20,12 h8,6 h12,6 h16,6 h18,6');
    rectWalls(6, 6 + STOREY, 20, 15 + STOREY, 'siding', 'plain'); inner(atop([run('v', 6, 15, 11), run('v', 6, 15, 14), run('h', 6, 11, 10), run('h', 14, 20, 9)].join(' '))); upRect(11, 6, 14, 15, 'honey', 'lemon'); upRect(6, 6, 11, 10, 'moss', 'sage'); upRect(6, 10, 11, 15, 'blue', 'sky'); upRect(14, 6, 20, 9, 'mint', 'bath'); upRect(14, 9, 20, 15, 'rose', 'flora'); upRect(10, 15, 15, 16, 'white');
    walls(1, atop('v11,6 v11,12 v14,7 v14,11 h12,15')); walls(2, atop('h7,15 h9,15 h16,15 h18,15 v6,7 v6,12 v20,7 v20,12 h8,6 h12,6 h17,6'));
    street(12, 15); fillFloor(20, 8, 24, 13, 'stone');
    lay('stairs 11,8; toilet 11,6; basin 13,6; bookcase 6,6; painting 9,6; stereo 10,6; tv 6,8,1; rug 7,8; coffee 8,8,1; sofa 10,8,3; armchair 8,11,2; lamp 6,11; plant 6,14; mirror 13,10,3; lamp 11,14; fridge 14,6; counter 15,6; stove 16,6; ksink 17,6; counter 18,6; phone 19,6; table 16,11; chair 16,10; chair 17,10; chair 16,12,2; chair 17,12,2; plant 19,14; lamp 14,14; painting 19,9,3; sconce 13,7,3');
    lay(atop('bed2 17,9; nightstand 16,9; nightstand 19,9; dresser 19,13,3; lamp 14,14; painting 15,9; toilet 15,6; basin 16,6; shower 17,6; tub 18,8,2; lamp 19,6,0,2; bed1 6,10; bed1 8,10,0,2; lamp 7,10; toybox 6,14,2; bookcase 9,14,2; poster 10,13,3; bed1 6,8,1,1; computer 8,6; easel 10,8,3; lamp 6,6; plant 13,14; painting 13,9,3; sconce 13,10,3; plant 10,15; bench 13,15'));
    lay('grill 22,9,3; bench 22,12,2; mailbox 12,21; tree 2,3; pine 23,2; tree 2,17,0,1; pine 3,9; tree 21,18,0,2; roses 7,15; roses 8,15,0,1; roses 16,15; roses 17,15,0,1; roses 18,15; lantern 10,18; lantern 15,19; hedge 0,21; hedge 1,21; hedge 2,21; hedge 3,21; hedge 22,21; hedge 23,21; hedge 24,21; hedge 25,21'); return furnish(m);
  },
  // everything in pairs, three times as many books, and a window for listening to guitars
  tanaka2: homeFrom('tall', 'plant 6,14; armchair 8,11; stereo 10,6; painting 9,6; tree 2,17; pine 3,9; roses 7,15; roses 8,15; roses 16,15; roses 17,15; roses 18,15; bench 22,12' + atop('; bed1 8,10; toybox 6,14; easel 10,8; bed1 6,8; poster 10,13; plant 10,15'), 'bookcase 7,6; bookcase 9,6; bookcase 10,6; statue 9,17; statue 15,17; hedge 7,15; hedge 8,15; hedge 9,15; hedge 15,15; hedge 16,15; hedge 17,15; tree 4,18; tree 21,16; armchair 7,11,2; armchair 9,11,2' + atop('; bookcase 6,8,1; bookcase 6,9,1; bookcase 10,14,2; safe 9,6; globe 9,10; guitar 14,13,1'), () => dye('siding', 'sidblue')),
  // a bedroom under the sky, and a roof terrace with a very good view of the Lindqvists
  okafor2: m => {
    L = newLot(); rectWalls(7, 6, 18, 15, 'brick', 'plain'); inner([run('h', 7, 11, 9), run('v', 6, 9, 10), run('v', 9, 15, 11)].join(' ')); fillFloor(7, 6, 18, 15, 'oak'); fillFloor(7, 6, 10, 9, 'mint'); fillFloor(7, 9, 11, 15, 'blue'); fillFloor(13, 6, 18, 9, 'terra'); paintRect(7, 6, 18, 15, 'sage'); paintRect(7, 6, 10, 9, 'bath'); paintRect(7, 9, 11, 15, 'sky'); walls(1, 'h13,15 v10,8 v11,13'); walls(2, 'h8,15 h15,15 h17,15 v7,7 v7,11 v18,8 v18,12 h11,6 h15,6');
    rectWalls(7, 6 + STOREY, 13, 15 + STOREY, 'brick', 'night'); upRect(7, 6, 13, 15, 'plumc', 'night'); upRect(13, 6, 18, 15, 'white'); walls(1, atop('v13,11')); walls(2, atop('v13,8 v13,13 v7,8 v7,12 h9,15 h9,6')); street(13, 15);
    lay('spiral 11,6; toilet 7,6; basin 8,6; shower 9,6; lamp 7,8; bed1 7,9; lamp 8,9; dresser 10,9; poster 7,12,1; bookcase 7,13,1; easel 9,14,2; fridge 13,6; counter 14,6; stove 15,6; ksink 16,6; counter 17,6; table 14,10; chair 14,9; chair 15,9; chair 14,11,2; phone 17,9,3; computer 16,12,3; sofa 15,14,2; bookcase 11,10,1; bookcase 11,11,1; globe 11,14; lamp 17,14; painting 17,10,3');
    lay(atop('bed2 7,6; nightstand 9,6; dresser 7,10,1; bookcase 7,13,1; bookcase 7,14,1; globe 10,14; lamp 12,14; lamp 7,9; rug 8,10; telescope 15,10; telescope 16,13; bench 14,6; lantern 17,6; plant 13,14; plant 17,14'));
    lay('telescope 4,13; mailbox 12,21; tree 2,3; pine 23,4; tree 22,17; bench 20,17; roses 8,15; roses 10,15; roses 15,15; roses 17,15; hedge 0,21; hedge 1,21; hedge 2,21; hedge 24,21; hedge 25,21'); return furnish(m);
  },
});
