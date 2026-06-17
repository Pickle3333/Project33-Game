import * as THREE from 'three';

// --- ANIMATING PORTAL CANVAS ---
const portalCanvas = document.createElement('canvas');
const pSize = 512;
portalCanvas.width = pSize;
portalCanvas.height = pSize;
const pCtx = portalCanvas.getContext('2d');

export const portalTexture = new THREE.CanvasTexture(portalCanvas);

// Update portal canvas animation
export function updatePortal(time) {
  // Clear and draw background radial gradient (dark crimson-red to black)
  const half = pSize / 2;
  const bgGrad = pCtx.createRadialGradient(half, half, 10, half, half, half);
  bgGrad.addColorStop(0, '#5a0a0a');
  bgGrad.addColorStop(0.5, '#1e0202');
  bgGrad.addColorStop(1, '#000000');
  pCtx.fillStyle = bgGrad;
  pCtx.fillRect(0, 0, pSize, pSize);

  // Swirling smoke/mist ellipses
  pCtx.globalCompositeOperation = 'screen';
  pCtx.globalAlpha = 0.25;
  for (let i = 0; i < 6; i++) {
    const angle = time * (0.8 + i * 0.3) + i * 2.0;
    const radius = 40 + i * 25;
    const sx = half + Math.cos(angle) * radius;
    const sy = half + Math.sin(angle * 0.8) * radius;
    const sizeX = 80 + i * 20;
    const sizeY = 40 + i * 10;

    const smokeGrad = pCtx.createRadialGradient(sx, sy, 0, sx, sy, sizeX);
    smokeGrad.addColorStop(0, i % 2 === 0 ? 'rgba(255, 30, 0, 0.45)' : 'rgba(120, 10, 0, 0.6)');
    smokeGrad.addColorStop(0.5, 'rgba(50, 2, 2, 0.25)');
    smokeGrad.addColorStop(1, 'rgba(0,0,0,0)');

    pCtx.fillStyle = smokeGrad;
    pCtx.beginPath();
    pCtx.ellipse(sx, sy, sizeX, sizeY, angle * 0.5, 0, Math.PI * 2);
    pCtx.fill();
  }
  pCtx.globalCompositeOperation = 'source-over';
  pCtx.globalAlpha = 1.0;

  // Glowing red squiggly energy border (flickering crackle)
  pCtx.strokeStyle = '#ff1a00';
  pCtx.shadowColor = '#ff1a00';
  pCtx.shadowBlur = 15;
  pCtx.lineWidth = 4.0;
  pCtx.lineCap = 'round';
  pCtx.lineJoin = 'round';

  pCtx.beginPath();
  const padding = 15;
  const corners = [
    { x: padding, y: padding },
    { x: pSize - padding, y: padding },
    { x: pSize - padding, y: pSize - padding },
    { x: padding, y: pSize - padding }
  ];

  // Draw squiggly rectangle connecting the corners
  for (let c = 0; c < 4; c++) {
    const start = corners[c];
    const end = corners[(c + 1) % 4];
    
    if (c === 0) pCtx.moveTo(start.x, start.y);

    const steps = 18;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const lx = start.x + (end.x - start.x) * t;
      const ly = start.y + (end.y - start.y) * t;
      
      // Add time-based squiggly pertubations
      const noise = Math.sin(time * 24 + t * 45 + c * 10) * 4.5 * (0.6 + Math.random() * 0.4);
      
      if (c === 0 || c === 2) {
        // Horizontal lines - perturb Y
        pCtx.lineTo(lx, ly + noise);
      } else {
        // Vertical lines - perturb X
        pCtx.lineTo(lx + noise, ly);
      }
    }
  }
  pCtx.closePath();
  pCtx.stroke();

  // Reset shadow for subsequent drawings
  pCtx.shadowBlur = 0;

  // Let Three.js know texture has updated
  portalTexture.needsUpdate = true;
}

// --- DOOR CANVAS TEXTURE ---
const doorCanvas = document.createElement('canvas');
doorCanvas.width = 256;
doorCanvas.height = 512;
const dCtx = doorCanvas.getContext('2d');

// Paint wood grain and beveled panels
dCtx.fillStyle = '#6e1414'; // Crimson wood base
dCtx.fillRect(0, 0, 256, 512);

// Wood grain streaks
dCtx.strokeStyle = 'rgba(50, 5, 5, 0.15)';
dCtx.lineWidth = 1.0;
for (let i = 0; i < 120; i++) {
  dCtx.beginPath();
  const x = Math.random() * 256;
  dCtx.moveTo(x, 0);
  dCtx.lineTo(x + (Math.random() - 0.5) * 10, 512);
  dCtx.stroke();
}

// Draw 6 panels with beveled lighting highlights/shadows
const panels = [
  { x: 25, y: 30, w: 90, h: 120 }, { x: 141, y: 30, w: 90, h: 120 }, // Top Row
  { x: 25, y: 180, w: 90, h: 150 }, { x: 141, y: 180, w: 90, h: 150 }, // Middle Row
  { x: 25, y: 360, w: 90, h: 120 }, { x: 141, y: 360, w: 90, h: 120 }  // Bottom Row
];

panels.forEach(p => {
  // Panel Recess Fill
  dCtx.fillStyle = '#4c0d0d';
  dCtx.fillRect(p.x, p.y, p.w, p.h);

  // Bevel Highlights (Top & Left edges)
  dCtx.strokeStyle = '#a62424';
  dCtx.lineWidth = 3.5;
  dCtx.beginPath();
  dCtx.moveTo(p.x, p.y + p.h);
  dCtx.lineTo(p.x, p.y);
  dCtx.lineTo(p.x + p.w, p.y);
  dCtx.stroke();

  // Bevel Shadows (Bottom & Right edges)
  dCtx.strokeStyle = '#2b0606';
  dCtx.lineWidth = 3.5;
  dCtx.beginPath();
  dCtx.moveTo(p.x, p.y + p.h);
  dCtx.lineTo(p.x + p.w, p.y + p.h);
  dCtx.lineTo(p.x + p.w, p.y);
  dCtx.stroke();
});

const doorTexture = new THREE.CanvasTexture(doorCanvas);

export function createPortalThreshold() {
  const portalGroup = new THREE.Group();
  portalGroup.position.set(0, 0, 0);

  // Materials
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x241d1d,
    roughness: 0.78,
    metalness: 0.12
  });

  const gateMat = new THREE.MeshBasicMaterial({
    map: portalTexture,
    transparent: true
  });

  // 1. Dark Stone Door Frame / Arch
  // Left Pillar
  const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.2, 0.4), stoneMat);
  leftPillar.position.set(-1.45, 1.6, 0);
  portalGroup.add(leftPillar);

  // Right Pillar
  const rightPillar = leftPillar.clone();
  rightPillar.position.x = 1.45;
  portalGroup.add(rightPillar);

  // Header
  const header = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.35, 0.4), stoneMat);
  header.position.set(0, 3.375, 0);
  portalGroup.add(header);

  // Left Stone Wall Panel (housing the red door)
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.2, 0.4), stoneMat);
  leftWall.position.set(-2.3, 1.6, 0);
  portalGroup.add(leftWall);

  // 2. Closed Red Panel Door (on the left wall, matching storyboard)
  const doorMat = new THREE.MeshStandardMaterial({
    map: doorTexture,
    color: 0xbb3333,
    roughness: 0.65,
    metalness: 0.15
  });
  
  const doorSlab = new THREE.Mesh(new THREE.BoxGeometry(0.72, 2.05, 0.06), doorMat);
  doorSlab.position.set(-2.3, 1.05, 0.21); // slightly forward from wall
  portalGroup.add(doorSlab);

  // Antique Brass Doorknob
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37, // gold/brass
    roughness: 0.18,
    metalness: 0.9
  });
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 16), brassMat);
  knob.position.set(-2.02, 1.0, 0.25);
  portalGroup.add(knob);

  // Decorative Gothic Brackets
  const leftBracket = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.15, 0.45), stoneMat);
  leftBracket.position.set(-1.15, 3.1, 0);
  leftBracket.rotation.z = -0.6;
  portalGroup.add(leftBracket);

  const rightBracket = leftBracket.clone();
  rightBracket.position.x = 1.15;
  rightBracket.rotation.z = 0.6;
  portalGroup.add(rightBracket);

  // 3. Animating Portal Plane
  const portalPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.2), gateMat);
  portalPlane.position.set(0, 1.6, -0.05);
  portalGroup.add(portalPlane);

  // 4. Red Light Spill
  const portalLight = new THREE.PointLight(0xff0d00, 4.5, 6, 1.5);
  portalLight.position.set(0, 1.6, 0.35);
  portalLight.name = "portalLight"; // Named for animation flicker
  portalGroup.add(portalLight);

  // Initial draw
  updatePortal(0);

  return portalGroup;
}
