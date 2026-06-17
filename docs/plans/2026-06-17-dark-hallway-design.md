# Dark Hallway — Design Document

**Date:** 2026-06-17  
**Status:** Approved  
**Phase:** v1 rough draft (walkable prototype)

---

## Vision

An emergent mystery horror experience where the player — an armored, Dark Souls–style figure — walks through an endless hellish dimension. The full game will feature AI-driven events, typed actions, and a narrator that speaks the player's thoughts while the world generates ahead. **v1 proves only the atmosphere:** walking forward in near-total darkness through a tunnel that feels like a cave.

Normal life and the red-door threshold are deferred. The player spawns directly in the hallway.

---

## Core Feel

| Pillar | Description |
|--------|-------------|
| **Darkness** | Cave/tunnel — no light sources. Visibility is ~3 ft "personal vision" only. |
| **Uncertainty** | Every step reveals a little more. Walls are only clear when you're close. |
| **Hellish** | Red vein/squiggle accents on walls; ambiguous texture (brick? flesh? undecided). |
| **Character** | Third-person armored warrior — survival fantasy, not a monster. |
| **Mystery** | No ending, no events in v1. Just walk forever into black. |

---

## v1 Scope

### In

- Browser-based 3D prototype (Three.js)
- Third-person camera, slightly low behind shoulders
- WASD movement + mouse look
- Modular hallway streaming (spawn ahead, despawn behind)
- ~3 ft personal vision radius (spotlight attached to player, tight falloff)
- Hellish wall material: dark base + faint red vein lines + subtle wet sheen
- Placeholder armored character (dark silhouette with metal glint until proper model)
- Footstep audio + low ambient drone
- Fullscreen-friendly layout

### Out (later phases)

- Normal life intro
- Red door threshold
- Side doors, turns, lit areas
- Typed actions + AI director
- Narrator / TTS thought buffer
- Downloadable build

---

## Visibility Model

No environmental lighting in v1. The world is unlit except a **player-attached vision cone**:

- Effective readable range: **~3 ft (1 m)**
- Tight falloff — beyond that, pure black
- Feels like eyes adjusting in a cave, not a flashlight
- Armor catches the edge of the vision radius (metal rim highlight shader or secondary faint point)

Future: rare side passages with distinct light (embers, cracks, door undercuts) break the darkness rhythm.

---

## Environment

### Hallway modules

- Straight segments, 8–12 m long
- Width ~2.5 m, height ~3 m
- Slight random width/height variance between chunks
- Recycled 3–4 pieces shuffled — seams hidden by darkness

### Walls

- Ambiguous hell shader (procedural)
- Dark charcoal / dried-blood brown base
- Red squiggle/vein emissive lines (low intensity — visible only inside vision radius)
- Slight normal-map depth so brick vs. organic reads differently depending on angle
- Wet floor with minimal reflectivity inside vision range

---

## Character

- Third-person armored figure (Dark Souls 3 cover-art energy)
- v1: stylized placeholder — dark plate silhouette, shoulder mass, helmet shape, metal edge highlights
- Animation: walk cycle + idle
- Visible to player at all times within the 3 ft bubble

---

## Audio

- Footsteps: reverb-heavy, stone/wet surface
- Ambient: low drone, distant undefined rumble (no melodic content)
- No music in v1
- No jump scares

---

## Controls

| Input | Action |
|-------|--------|
| W / A / S / D | Move |
| Mouse | Look / turn |
| (future) Text input | Player actions for AI director |

---

## Technical Architecture (v1)

```
index.html
  └── main.js          — scene setup, render loop
  └── player.js        — movement, vision light, camera
  └── hallway.js       — modular chunk streaming
  └── materials.js     — hell wall shader
  └── audio.js         — ambient + footsteps
```

**Stack:** Three.js (CDN), vanilla JS, no build step for v1 rough draft.

---

## Success Criteria (v1)

1. Open browser → fullscreen dark hallway → immediate dread
2. Walking forward feels uncertain — must step to see walls
3. Can walk indefinitely without hitting a wall or visible end
4. Armored character visible in the vision bubble
5. Red hell accents on walls readable only up close
6. Runs locally via simple static server or `file://` with minor caveats

---

## Future Phases (reference)

1. **v2** — Side doors, turns, lit pockets, hallway variants
2. **v3** — AI director + typed actions + narrator TTS buffer
3. **v4** — Normal life intro, red door threshold, emergent endings
4. **v5** — Downloadable build (Electron or native)