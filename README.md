<p align="center"><img src="pwa/logo.svg" width="128" alt=""></p>
<h1 align="center">Little Lives</h1>
<p align="center">A 3D life simulation that runs in the browser: create a family, build a house and see what happens. In English and German.</p>

<p align="center"><b><a href="https://thomasbrueggemann.github.io/little-lives/">Play Little Lives</a></b></p>
<p align="center">Or download <a href="Little%20Lives.html">Little Lives.html</a> and open it in a browser. It works offline.</p>

![Dinner at the cottage on a summer evening](images/day.jpg)

| | |
|---|---|
| ![Three people talking on the lawn in straw hats](images/people.jpg) | ![The town from above, with homes and places to visit](images/town.jpg) |
| ![A stone manor with a balcony and two fountains in autumn](images/house.jpg) | ![Bedrooms, stairs and a bathroom on the first floor](images/upstairs.jpg) |
| ![An evening at the fair with a big wheel and a carousel](images/fair.jpg) | ![A lake with rowing boats, a campfire and a beach](images/lake.jpg) |
| ![The family outside the snowy cottage](images/winter.jpg) | ![The public baths with a pool and a slide](images/baths.jpg) |

![Tug-of-war, a paddling pool and a lemonade stand in front of the cottage](images/garden.jpg)

![A neighbour brings a cake and a question about the past](images/story.jpg)

## What you can do

- **Create a family** of up to eight people, from babies to elders, with their own face, build, wardrobe, personality and life goal. Children take after both parents. Or start with the ready-made Applewoods.
- **Look after them.** People have eight needs, wishes and worries, and they remember what happened to them. If life goes badly for too long, they break down. With free will on, they also decide for themselves.
- **Get to know them.** Everyone has hobbies that grow and cool down, favourite topics, quirks, tastes and moods that last. Two people with free time rarely do the same thing.
- **Shape their lives.** Find friends, fall in love, get jealous, marry, have or adopt children, go to school, grow old. A family tree, a diary and a family book keep track of several generations.
- **Go to work.** Sixteen careers with ten steps each, colleagues with names, small jobs, evening classes, or a shop of your own. Now and then something happens that no training prepared you for.
- **Cook, garden and celebrate.** More than seventy dishes, vegetable beds, a grill, dinner parties, birthdays, weddings, costume parties and the feast days of the lane.
- **Go out.** Park, lake, baths, café, restaurant, market, library, gym, two clubs, a fashion shop, a museum, allotments and a fair. Go alone, with friends or on a date, or take a holiday from the station.
- **Play.** Tug-of-war, a puppet theatre, karaoke, a skateboard ramp, sandcastles until the rain comes, a lemonade stand that earns a little. Beginners fail in public, masters show off.
- **Keep animals.** Dogs and cats with a character of their own, tricks to learn and bad habits to lose.
- **Own a car.** Drive to work and into town, teach a teenager to drive, or restore a rusty classic.
- **Meet the neighbours.** Eight households have homes, secrets, old feuds and a story that starts when you play them. Your choices are remembered and come back days later.
- **Expect surprises.** Burglars, kitchen fires, colds, a visit from the bailiff, ghosts, and odder things that follow rules you can find out. How often the odd things happen is up to you.
- **Build and furnish.** Up to three storeys, straight and winding stairs, balconies, roofs, fences, garages and swimming pools, and more than five hundred things to buy, with a search that understands “red armchair” and “something to cook with”. Or move into one of 25 finished houses.
- **Watch the day go by**, with sunlight through the windows, lamps at night, fog, storms, autumn leaves and snow.

## Controls

| | |
| --- | --- |
| Click furniture or a person | See what is possible |
| Click the ground | Walk there |
| Drag, or `W` `A` `S` `D` | Move the camera |
| Scroll or pinch | Zoom |
| Right-drag, or `Q` `E` | Turn the camera |
| `Space`, `1` `2` `3` | Pause, game speed |
| `F1` `F2` `F3` | Live, buy, build |
| `H` | Change the wall view |
| `Page Up` `Page Down` | One storey up or down |
| `R` | Turn an object while placing it |
| `N` | Next person |
| `T` | Town: places, homes, goals |
| `C` | Take a picture for the family book |
| `Ctrl` or `Cmd` + `S` | Save |

It needs a browser with WebGL 2, which all current ones have. The picture quality adapts to the computer; you can also set it in the game menu.

## Languages

The game follows the language of the browser, German or English. You can change it at the top right of the title screen or in the game menu, and the browser remembers it. New texts are written in English in the code and get their German line in `src/0b-de.js` or one of the `src/0c-de-*.js` files. `node test/lang.mjs` lists what is still missing.

## Install it as an app

This works with the website version. After the first visit it also runs without internet.

- **Chrome or Edge:** click *Install as an app* on the title screen, or the install icon in the address bar.
- **iPhone or iPad:** in Safari, tap *Share*, then *Add to Home Screen*.
- **Safari on a Mac:** choose *File*, then *Add to Dock*.

## Saving

Use the *Save* button while you play, or let the game save by itself. *Continue* on the title screen picks up where you stopped. Families are kept in the browser's local storage on that device, in three slots, each with a backup. Nothing is sent anywhere.

Clearing the browser's website data also deletes the saved families. To keep a copy, or to move a family to another browser or device, use a save file or save code from the game menu and load it on the title screen.

## Build

Everything, including models, textures, sounds and music, is made in code. The only thing you need is [Node.js](https://nodejs.org).

```bash
node build.mjs
```

This writes `Little Lives.html`, a single file that works offline with a double click, and `docs/`, the website. To release a new version, build, commit and push.

| Folder | Contents |
| --- | --- |
| `src/` | The game. The numbered scripts are joined in order |
| `pwa/` | Logo, icons, app manifest and offline support |
| `docs/` | The built website. Do not edit it by hand |
| `vendor/` | three.js |
| `test/` | Helpers for trying things out, in the browser console or with a separate Chrome |
| `images/` | Screenshots for this page |

## Credits

3D rendering uses [three.js](https://threejs.org) r149, under the MIT licence. See [`vendor/three-LICENSE.txt`](vendor/three-LICENSE.txt).
