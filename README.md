# The Violet Curse

A 2D top-down gothic adventure puzzle game for the web browser.

Evelyn wakes before an ancient castle drowned in violet light, with no memory of her past. Inside are seven sealed rooms, one for each of the Seven Deadly Sins. Solve each room's puzzle, collect the seven Cursed Seals, and light the seven petals of the purple rose to learn who Evelyn really is and break the curse.

## How to play

| Action | Keys |
| --- | --- |
| Move (4 directions) | `W` `A` `S` `D` or arrow keys |
| Interact | `E` |
| Continue dialogue | `E`, `Space`, `Enter` or mouse click |
| Close a puzzle panel | `Esc` |

**Language:** pick **English** or **华文** (Simplified Chinese) on the Start screen. The choice is remembered, and covers every line of dialogue, puzzle and interface text (`js/i18n.js`).

**On phones and tablets** an on-screen pad and a gold **E** button appear: drag the pad to move, tap **E** to interact, and tap the screen to continue dialogue. Landscape gives the biggest view; in portrait the controls sit below the game. On Android, the ⛶ button switches to fullscreen. Add `?touch` to the URL to force touch controls on any device.

Glowing sparkles mark objects you can examine. The game autosaves after each seal, so you can pick up again with **Continue** on the title screen.

## Running it

It's a static site with no build step:

- **Easiest:** open `index.html` in a modern browser (Chrome, Edge or Firefox).
- **Local server (recommended):** run `python -m http.server 8765` in this folder, then open http://localhost:8765.
- **GitHub Pages:** go to *Settings → Pages → Deploy from branch → `main` / root*.

## Game structure

```
Castle Gates (opening) → Forgotten Passage → GRAND HALL (hub)
                                              ├─ Portrait Corridor (west)
                                              ├─ Spiral Staircase (east, opens after Greed)
                                              ├─ 7 sin rooms (doors unlock in story order)
                                              └─ Cursed Chapel (rose sigil, after 7 seals)
```

| # | Sin | Room | Puzzle |
|---|-----|------|--------|
| 1 | Pride | The Hall of Vanity | Pick the statue that matches the portrait, read the vanity glass, and enter its symbols into the throne (mirrors show them backwards) |
| 2 | Greed | The Gilded Library | Turn the upside-down book upright and push it in, take the golden key, and unlock the cabinet |
| 3 | Envy | The Gallery of Reflections | Rotate four mirrors upright, then pick the true reflection |
| 4 | Gluttony | The Endless Banquet | Arrange five courses in the order the old menu describes |
| 5 | Lust | The Violet Conservatory | Light the magical flowers in order, then choose the real (thorned) rose |
| 6 | Wrath | The Crimson Forge | Kindle three energy channels in order, then set the engine's flow levels |
| 7 | Sloth | The Sleeping Sanctuary | Find three clock parts, fit them in order, set the time, and wind the clock |

A wrong answer always gives feedback or a hint and lets you try again without restarting the room. Each seal triggers a memory flashback, and Evelyn's dialogue changes as she remembers more.

## Project files

```
index.html        page layout: canvas, HUD, dialogue, panels, title and victory screens
css/style.css     all UI styling
js/sprites.js     draws Evelyn from the sprite sheet (4 directions × 4-frame walk), statue/mirror variants, roses, the pixel clock
js/engine.js      state and save, input, movement and collision, dialogue, flashbacks, panels, rendering, audio
js/rooms.js       every room: walkable areas, hotspots, triggers, story events and puzzles
js/i18n.js        English / Chinese text and the language switch
js/touch.js       phone and tablet controls
js/main.js        boot, title screen, opening sequence, victory screen
assets/rooms/     room backgrounds (r0–r11)
assets/sprites/   pixel art: Evelyn sheet (+ stone version, single frames), roses, clock parts
tools/            asset generators: gen_evelyn_from_ref.py (Evelyn), gen_portrait.py (dialogue portrait), gen_ref_assets.py (roses & clock), sources in tools/ref/
assets/portrait_evelyn.png  dialogue portrait (bust)
```

**Developer tip:** press `F2` in-game to show walkable areas (green), blockers (red), exits (blue), interaction radii (yellow) and triggers (cyan).

## Out of scope (spec §6)

No multiplayer, online accounts or leaderboards, voice acting, combat or enemy AI, multiple endings, or in-game purchases.
