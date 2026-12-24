<p align="center"><img src="pwa/logo.svg" width="128" alt=""></p>
<h1 align="center">Little Lives</h1>
<p align="center">A 3D life simulation that runs in the browser: create a family, build a house and see what happens.</p>

<!-- PLAY: once the website is live, replace the next line with:
<p align="center"><b><a href="https://thomasbrueggemann.com/little-lives/">Play Little Lives</a></b></p>
-->
<p align="center"><b>To play, download <a href="Little%20Lives.html">Little Lives.html</a> and open it in a browser.</b></p>

![A family at home in the cottage on a summer afternoon](images/day.jpg)

| Winter evening | Buying furniture |
| --- | --- |
| ![Two people hugging outside the snowy cottage](images/winter.jpg) | ![Placing an armchair in the living room](images/buy.jpg) |

## What you can do

- **Create a family** of up to eight people, from babies to elders, with their own looks, personality and aspiration. Or start with the ready-made Applewoods.
- **Look after them.** People have eight needs, get wants and fears, learn skills and remember what happened to them. With free will on, they also decide for themselves.
- **Shape their lives.** Find friends, fall in love, marry, have or adopt children, go to school, build a career, throw parties, grow old.
- **Build and furnish** a house on an empty plot, or move into the furnished cottage. Walls, doors, windows, archways, floors, wallpaper and furniture.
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
| `R` | Turn an object while placing it |
| `N` | Next person |

It needs a browser with WebGL 2, which all current ones have. The picture quality adapts to the computer; you can also set it in the game menu.

## Install it as an app

This works with the website version. After the first visit it also runs without internet.

- **Chrome or Edge:** click *Install as an app* on the title screen, or the install icon in the address bar.
- **iPhone or iPad:** in Safari, tap *Share*, then *Add to Home Screen*.
- **Safari on a Mac:** choose *File*, then *Add to Dock*.

## Saving

The game saves by itself while you play, and there is a save button in the menu. Families are kept in the browser's local storage on that device, in three slots. Nothing is sent anywhere.

Clearing the browser's website data also deletes the saved families. To keep a copy, or to move a family to another browser or device, use *Copy save code* in the menu and *Load a save code* on the title screen.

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
| `test/` | Helpers for trying things out in the browser console |
| `images/` | Screenshots for this page |

## Credits

3D rendering uses [three.js](https://threejs.org) r149, under the MIT licence. See [`vendor/three-LICENSE.txt`](vendor/three-LICENSE.txt).
