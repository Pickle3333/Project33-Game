import * as THREE from 'three';
import { createPlayer } from './player.js';
import { HallwayManager } from './hallwayManager.js';
import { AudioManager } from './audio.js';
import { createPortalThreshold, updatePortal } from './portal.js';

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true });
} catch (err) {
  throw new Error('WebGL not available — try another browser or update graphics drivers');
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020000);
scene.fog = new THREE.FogExp2(0x080303, 0.08); // lower density crimson-grey fog

const ambientLight = new THREE.AmbientLight(0x1a0606, 0.6); // dim red ambient light
scene.add(ambientLight);

const camera = new THREE.PerspectiveCamera(68, innerWidth / innerHeight, 0.05, 12);
camera.position.set(0, 1.55, 0);

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.body.appendChild(renderer.domElement);

const hallway = new HallwayManager(scene);
hallway.update(0);

const playerCtrl = createPlayer((z) => hallway.getHalfWidthAt(z));
scene.add(playerCtrl.player);

const portal = createPortalThreshold();
scene.add(portal);

const audio = new AudioManager();

document.addEventListener('keydown', playerCtrl.onKeyDown);
document.addEventListener('keyup', playerCtrl.onKeyUp);
document.addEventListener('mousemove', playerCtrl.onMouseMove);

function onEnter() {
  audio.start();
  renderer.domElement.requestPointerLock().catch(() => {});
}

if (window.__gameEntered) {
  onEnter();
} else {
  document.addEventListener('game-enter', onEnter, { once: true });
}

const clock = new THREE.Clock();
let totalTime = 0;

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);
  totalTime += delta;

  // Update swirling portal animation
  updatePortal(totalTime);

  // Dynamic light flickering for portal and lava lights
  scene.traverse((node) => {
    if (node.isPointLight) {
      if (node.name === 'portalLight') {
        const baseIntensity = 4.5;
        const noise = Math.sin(totalTime * 18) * 0.4 + (Math.random() - 0.5) * 0.35;
        node.intensity = Math.max(0.5, baseIntensity + noise);
      } else if (node.name === 'lavaLight') {
        const baseIntensity = 3.5;
        const seed = node.position.z * 13.7;
        const noise = Math.sin(totalTime * 12 + seed) * 0.5 + (Math.random() - 0.5) * 0.4;
        node.intensity = Math.max(1.0, baseIntensity + noise);
      }
    }
  });

  const moving = playerCtrl.update(delta, camera);
  hallway.update(playerCtrl.player.position.z);
  audio.updateFootsteps(moving, delta);

  renderer.render(scene, camera);
}

animate();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});