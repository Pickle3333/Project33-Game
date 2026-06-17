# Project33 — The Hallway

A browser-based horror prototype built with Three.js. Walk through an endless hellish hallway as an armored knight, with tight personal vision, procedural segments, and lava bridges inspired by Minecraft nether strongholds.

## Quick start

1. Install [Node.js](https://nodejs.org) (LTS)
2. Double-click `START GAME.bat` (Windows) or run:

```bash
npm install
npm start
```

3. Open http://localhost:3000 and click to enter

## Controls

- **W A S D** — move (character turns to face movement direction)
- **S** — walk toward camera (turns 180° to face you)
- **Mouse** — orbit camera
- **Arrow keys** — look (backup)

## Project structure

```
src/
  main.js           — scene setup, render loop
  player.js         — knight character, camera, movement
  hallway.js        — hallway & lava bridge segments
  hallwayManager.js — infinite streaming
  materials.js      — procedural textures
  portal.js         — end-of-hallway portal
  audio.js          — footsteps & ambient
docs/plans/         — design documents
```

## Status

**v0.1** — walkable atmosphere prototype. See `docs/plans/` for the full vision and roadmap.