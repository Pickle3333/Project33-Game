# Dark Hallway v1 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a browser-playable rough draft where an armored character walks forever through a near-pitch-black hellish hallway with ~3 ft personal vision.

**Architecture:** Three.js scene with unlit geometry, a tight player-attached PointLight/SpotLight for the "eyes" radius, and a hallway chunk manager that spawns segments ahead and removes them behind. Hell wall appearance via MeshStandardMaterial with emissive red vein texture.

**Tech Stack:** Three.js (r160+ CDN), vanilla JavaScript (ES modules), Web Audio API for procedural/simple audio, `npx serve` for local dev.

---

### Task 1: Project scaffold

**Files:**
- Create: `index.html`
- Create: `src/main.js`
- Create: `package.json` (optional, for serve script only)

**Step 1: Create `index.html`**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>The Hallway</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { width: 100%; height: 100%; overflow: hidden; background: #000; }
    canvas { display: block; }
    #overlay {
      position: fixed; inset: 0; display: flex; align-items: center;
      justify-content: center; background: #000; color: #4a1010;
      font-family: Georgia, serif; cursor: pointer; z-index: 10;
    }
    #overlay.hidden { display: none; }
  </style>
</head>
<body>
  <div id="overlay"><p>click to enter</p></div>
  <script type="importmap">
  {
    "imports": {
      "three": "https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js",
      "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.164.1/examples/jsm/"
    }
  }
  </script>
  <script type="module" src="src/main.js"></script>
</body>
</html>
```

**Step 2: Create minimal `src/main.js`**

```javascript
import * as THREE from 'three';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
scene.fog = new THREE.FogExp2(0x000000, 0.35);

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 50);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
animate();
```

**Step 3: Run local server**

```bash
npx serve . -p 3000
```

Expected: Black page with "click to enter" overlay at http://localhost:3000

**Step 4: Commit**

```bash
git init
git add index.html src/main.js docs/
git commit -m "feat: scaffold dark hallway browser prototype"
```

---

### Task 2: Hell wall material + single hallway chunk

**Files:**
- Create: `src/materials.js`
- Create: `src/hallway.js`
- Modify: `src/main.js`

**Step 1: Create procedural vein texture in `src/materials.js`**

```javascript
import * as THREE from 'three';

export function createHellWallMaterial() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0a0606';
  ctx.fillRect(0, 0, size, size);

  // noise grain
  for (let i = 0; i < 8000; i++) {
    const v = Math.random() * 30;
    ctx.fillStyle = `rgb(${v}, ${v * 0.3}, ${v * 0.3})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
  }

  // red veins
  ctx.strokeStyle = 'rgba(120, 20, 20, 0.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    ctx.beginPath();
    let x = Math.random() * size;
    let y = Math.random() * size;
    ctx.moveTo(x, y);
    for (let j = 0; j < 6; j++) {
      x += (Math.random() - 0.5) * 80;
      y += (Math.random() - 0.5) * 80;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);

  return new THREE.MeshStandardMaterial({
    map: tex,
    emissiveMap: tex,
    emissive: new THREE.Color(0x3a0808),
    emissiveIntensity: 0.15,
    roughness: 0.85,
    metalness: 0.05,
    color: new THREE.Color(0x1a0a0a),
  });
}

export function createFloorMaterial() {
  return new THREE.MeshStandardMaterial({
    color: 0x080404,
    roughness: 0.3,
    metalness: 0.2,
  });
}
```

**Step 2: Create `src/hallway.js` chunk builder**

```javascript
import * as THREE from 'three';
import { createHellWallMaterial, createFloorMaterial } from './materials.js';

const SEGMENT_LENGTH = 10;
const HALL_WIDTH = 2.5;
const HALL_HEIGHT = 3;

export function createHallSegment(zOffset = 0) {
  const group = new THREE.Group();
  group.position.z = zOffset;

  const wallMat = createHellWallMaterial();
  const floorMat = createFloorMaterial();

  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(HALL_WIDTH, 0.1, SEGMENT_LENGTH),
    floorMat
  );
  floor.position.y = 0;
  group.add(floor);

  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, HALL_HEIGHT, SEGMENT_LENGTH),
    wallMat
  );
  leftWall.position.set(-HALL_WIDTH / 2, HALL_HEIGHT / 2, 0);
  group.add(leftWall);

  const rightWall = leftWall.clone();
  rightWall.position.x = HALL_WIDTH / 2;
  group.add(rightWall);

  const ceiling = new THREE.Mesh(
    new THREE.BoxGeometry(HALL_WIDTH, 0.1, SEGMENT_LENGTH),
    wallMat
  );
  ceiling.position.y = HALL_HEIGHT;
  group.add(ceiling);

  return group;
}
```

**Step 3: Add one segment to scene in `main.js`, position camera inside**

**Step 4: Verify** — run server, see faint red-veined walls only near camera (temporary ambient until vision light added)

**Step 5: Commit** — `feat: add hell wall material and hallway segment`

---

### Task 3: Player vision light (~3 ft)

**Files:**
- Create: `src/player.js`
- Modify: `src/main.js`

**Step 1: Create player group with vision light**

```javascript
import * as THREE from 'three';

const VISION_DISTANCE = 1.0; // ~3 ft in meters

export function createPlayer() {
  const player = new THREE.Group();

  // Vision "eyes" — tight point light
  const vision = new THREE.PointLight(0xffeedd, 2.5, VISION_DISTANCE, 2);
  vision.position.set(0, 1.6, 0);
  player.add(vision);

  // Subtle fill so armor rim is readable
  const rim = new THREE.PointLight(0x8a2020, 0.4, 1.5, 2);
  rim.position.set(0, 1.4, -0.3);
  player.add(rim);

  return { player, vision };
}
```

**Step 2: Disable scene ambient — only player lights illuminate**

```javascript
// No AmbientLight. Scene is pure black outside vision radius.
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.6;
```

**Step 3: Verify** — walls visible ~1 m ahead, black beyond. Step forward (manual camera nudge) to confirm cave feel.

**Step 4: Commit** — `feat: add 3ft player vision light`

---

### Task 4: Armored placeholder character + third-person camera

**Files:**
- Modify: `src/player.js`
- Modify: `src/main.js`

**Step 1: Build placeholder armor from boxes**

- Torso, shoulders (wider), helmet, legs
- Dark MeshStandardMaterial, metalness 0.7, roughness 0.4, color 0x1a1410
- Group as `characterMesh`, child of player

**Step 2: Third-person camera**

```javascript
const CAMERA_OFFSET = new THREE.Vector3(0, 1.8, 2.5);
// Each frame: camera.position.copy(player.position).add(CAMERA_OFFSET)
// camera.lookAt(player.position.x, player.position.y + 1.4, player.position.z - 2)
```

**Step 3: Verify** — armored silhouette visible in vision bubble, camera follows from behind

**Step 4: Commit** — `feat: add armored placeholder and third-person camera`

---

### Task 5: WASD movement + pointer lock

**Files:**
- Modify: `src/player.js`
- Modify: `src/main.js`
- Modify: `index.html` (click-to-enter triggers pointer lock)

**Step 1: Pointer lock on overlay click**

```javascript
overlay.addEventListener('click', () => {
  renderer.domElement.requestPointerLock();
  overlay.classList.add('hidden');
});
```

**Step 2: WASD movement relative to player facing**

- Speed: 1.5 m/s (slow, deliberate)
- Mouse X rotates player yaw
- S / W forward-back along facing

**Step 3: Verify** — walk hallway, darkness ahead, walls appear as you approach

**Step 4: Commit** — `feat: add WASD movement and pointer lock`

---

### Task 6: Infinite hallway streaming

**Files:**
- Modify: `src/hallway.js`
- Create: `src/hallwayManager.js`
- Modify: `src/main.js`

**Step 1: Create `HallwayManager` class**

```javascript
export class HallwayManager {
  constructor(scene) {
    this.scene = scene;
    this.segments = [];
    this.segmentLength = 10;
    this.visibleAhead = 3;
    this.visibleBehind = 1;
  }

  update(playerZ) {
    // spawn segments until ahead buffer filled
    // remove segments behind player beyond buffer
  }
}
```

**Step 2: Initialize 4 segments on load, stream as player walks**

**Step 3: Verify** — walk 50+ m, no visible end, no seams in darkness, stable FPS

**Step 4: Commit** — `feat: add infinite hallway streaming`

---

### Task 7: Audio atmosphere

**Files:**
- Create: `src/audio.js`
- Modify: `src/main.js`

**Step 1: Ambient drone** — Web Audio API oscillator + lowpass filter, very quiet

**Step 2: Footsteps** — play short noise burst on interval when moving, reverb via ConvolverNode or simple delay

**Step 3: Start audio on click-to-enter (browser autoplay policy)**

**Step 4: Commit** — `feat: add ambient drone and footsteps`

---

### Task 8: Polish pass

**Files:**
- Modify: various

**Step 1:** Tune fog density + light falloff until 3 ft feels right  
**Step 2:** Add subtle camera bob when walking  
**Step 3:** Add slight hallway dimension variance per segment  
**Step 4:** Resize handler for window  
**Step 5:** Final playtest checklist from design doc  

**Step 6: Commit** — `feat: polish dark hallway v1 atmosphere`

---

## Testing Checklist

- [ ] Only ~3 ft visible; beyond is black
- [ ] No environmental light sources visible
- [ ] WASD + mouse feel responsive
- [ ] Walk 60+ seconds without seam glitches
- [ ] Red veins on walls visible up close only
- [ ] Armored character always in view
- [ ] Audio starts on click
- [ ] Works in Chrome + Firefox

---

## Dev Commands

```bash
# Start local server
npx serve . -p 3000

# Open
start http://localhost:3000   # Windows
```