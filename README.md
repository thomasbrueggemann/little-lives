<p align="center"><img src="pwa/logo.svg" width="128" alt=""></p>
<h1 align="center">Little Lives</h1>
<p align="center">A 3D life simulation that runs in the browser: create a family, build a house and see what happens. In English and German.</p>

<p align="center"><b><a href="https://thomasbrueggemann.github.io/little-lives/">Play Little Lives</a></b></p>
<p align="center">Or download <a href="Little%20Lives.html">Little Lives.html</a> and open it in a browser. It works offline.</p>

![A family at home in the cottage on a summer afternoon](images/day.jpg)

| A winter evening | The town |
| --- | --- |
| ![The family outside the snowy cottage](images/winter.jpg) | ![The town from above, with homes and places to visit](images/town.jpg) |
| **A house with an upper floor, and a car** | **Upstairs** |
| ![A two-storey house with a balcony and a car on the drive](images/house.jpg) | ![Bedrooms, stairs and a bathroom on the first floor](images/upstairs.jpg) |

![A neighbour brings a cake and a question about the past](images/story.jpg)

## What you can do

- **Create a family** of up to eight people, from babies to elders, with their own looks, personality and life goal. Children take after both parents. Or start with the ready-made Applewoods.
- **Look after them.** People have eight needs, have wishes and worries, learn skills and remember what happened to them. If life goes badly for too long, they break down. With free will on, they also decide for themselves.
- **Shape their lives.** Find friends, fall in love, get jealous, marry, have or adopt children, go to school, build a career in one of ten lines of work, throw parties, grow old. Family trees and memories keep track.
- **Feelings go one way at a time.** Somebody can adore a person who barely notices. For sweets, which you earn by fulfilling wishes, people can be talked into things.
- **Take care of each other.** Colds, flu and worse go round. Soup, tea, rest and a doctor help.
- **Go out.** Visit the park, café, market, library, gym and club, alone, with friends or on a date.
- **Own a car.** Drive to work and into town, teach a teenager to drive, or restore a rusty classic.
- **Meet the neighbours.** Eight households have homes, secrets, old feuds and a story that starts when you play them. Your choices are remembered and come back days later.
- **Look back.** The family book collects pictures of big moments, letters and a chronicle. First kisses, weddings and births get a short film.
- **Expect surprises.** Burglars, kitchen fires, broken appliances, job decisions and the odd ghost.
- **Build and furnish** a house on an empty plot, or move into the furnished cottage. Up to three storeys with stairs and balconies, walls, doors, windows, archways, floors, wallpaper and furniture.
- **Watch the day go by**, with sunlight through the windows, lamps at night, and snow in winter.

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
