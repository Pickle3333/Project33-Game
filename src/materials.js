import * as THREE from 'three';

function buildCanvasTexture(drawFn, repeat = [2, 1]) {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  drawFn(canvas.getContext('2d'), size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 8;
  return tex;
}

// 1. CLEAN STONE WALL TEXTURE WITH EMBEDDED SCREAMING FACES & VEINS
const wallTexture = buildCanvasTexture((ctx, size) => {
  // Dark wet charcoal base
  ctx.fillStyle = '#0a0505';
  ctx.fillRect(0, 0, size, size);

  // Subtle stone brick block shading
  ctx.fillStyle = '#120707';
  ctx.globalAlpha = 0.25;
  for (let i = 0; i < 40; i++) {
    const w = 256;
    const h = 128;
    const x = Math.floor(Math.random() * 4) * 256;
    const y = Math.floor(Math.random() * 8) * 128;
    ctx.fillRect(x, y, w, h);
  }
  ctx.globalAlpha = 1.0;

  // Clean, glowing hell-veins (thick red paint strokes)
  for (let i = 0; i < 40; i++) {
    const r = 190 + Math.random() * 65;
    const g = 15 + Math.random() * 20;
    const b = 5 + Math.random() * 10;
    ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.6 + Math.random() * 0.4})`;
    ctx.lineWidth = 2.5 + Math.random() * 3.0;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    ctx.beginPath();
    let x = Math.random() * size;
    let y = Math.random() * size;
    ctx.moveTo(x, y);
    for (let j = 0; j < 4; j++) {
      x += (Math.random() - 0.5) * 120;
      y += (Math.random() - 0.5) * 120;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Screaming face silhouettes (clean, dark, haunting shapes)
  for (let f = 0; f < 8; f++) {
    const fx = Math.random() * size;
    const fy = Math.random() * size;
    const fSize = 25 + Math.random() * 25;
    
    // Face shadow contour
    ctx.fillStyle = 'rgba(5, 1, 1, 0.7)';
    ctx.beginPath();
    ctx.ellipse(fx, fy, fSize * 0.75, fSize * 1.1, (Math.random() - 0.5) * 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Creepy red visor/highlight on face
    ctx.strokeStyle = 'rgba(90, 15, 10, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Gaping mouth
    ctx.fillStyle = 'rgba(1, 0, 0, 0.95)';
    ctx.beginPath();
    ctx.ellipse(fx, fy + fSize * 0.28, fSize * 0.25, fSize * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hollow eye sockets
    ctx.beginPath();
    ctx.ellipse(fx - fSize * 0.22, fy - fSize * 0.2, fSize * 0.15, fSize * 0.25, 0.1, 0, Math.PI * 2);
    ctx.ellipse(fx + fSize * 0.22, fy - fSize * 0.2, fSize * 0.15, fSize * 0.25, -0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Brick joint lines
  ctx.strokeStyle = 'rgba(2, 0, 0, 0.55)';
  ctx.lineWidth = 2.5;
  for (let row = 0; row < 8; row++) {
    const y = (row / 8) * size;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
    
    // vertical joints
    for (let col = 0; col < 4; col++) {
      const x = (col / 4) * size + (row % 2 === 0 ? size / 8 : 0);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + size / 8);
      ctx.stroke();
    }
  }
}, [3, 2]);

// 2. CLEAN STONE FLOOR TEXTURE
const floorTexture = buildCanvasTexture((ctx, size) => {
  ctx.fillStyle = '#080303';
  ctx.fillRect(0, 0, size, size);

  // Brick joint lines
  ctx.strokeStyle = 'rgba(2, 0, 0, 0.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const y = (i / 8) * size;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
}, [2, 6]);

// 3. CLEAN LAVA LIQUID FLOW TEXTURE
const lavaTexture = buildCanvasTexture((ctx, size) => {
  // Deep orange-red base
  ctx.fillStyle = '#cc2a00';
  ctx.fillRect(0, 0, size, size);

  // Soft glowing yellow-orange streaks
  for (let i = 0; i < 180; i++) {
    ctx.fillStyle = 'rgba(255, 90, 0, 0.15)';
    ctx.beginPath();
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.ellipse(x, y, 80 + Math.random() * 120, 10 + Math.random() * 15, Math.sin(x * 0.01) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
}, [1, 2]);

// 4. DETAILED GRITTY KNIGHT ARMOR TEXTURE WITH EMBERS
const knightTexture = buildCanvasTexture((ctx, size) => {
  // Dark charcoal base metal
  ctx.fillStyle = '#16161a';
  ctx.fillRect(0, 0, size, size);

  // Brushed steel effect
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 200; i++) {
    ctx.beginPath();
    const y = Math.random() * size;
    ctx.moveTo(0, y);
    ctx.lineTo(size, y + (Math.random() - 0.5) * 40);
    ctx.stroke();
  }

  // Steel plate joints / panel lines
  ctx.strokeStyle = 'rgba(5, 5, 6, 0.85)';
  ctx.lineWidth = 4;
  for (let i = 1; i < 4; i++) {
    const x = (i / 4) * size;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();

    const y = (i / 4) * size;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  // Scratched steel highlights on plate edges
  ctx.strokeStyle = 'rgba(150, 150, 160, 0.45)';
  ctx.lineWidth = 2.0;
  for (let i = 0; i < 150; i++) {
    ctx.beginPath();
    const x = Math.random() * size;
    const y = Math.random() * size;
    const len = 10 + Math.random() * 25;
    const angle = Math.random() * Math.PI * 2;
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }

  // Rust / soot patches
  for (let i = 0; i < 30; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const rad = 30 + Math.random() * 80;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, rad);
    const rType = Math.random();
    if (rType < 0.6) {
      grad.addColorStop(0, 'rgba(5, 2, 2, 0.7)');
      grad.addColorStop(1, 'rgba(5, 2, 2, 0)');
    } else {
      grad.addColorStop(0, 'rgba(45, 20, 10, 0.4)');
      grad.addColorStop(1, 'rgba(45, 20, 10, 0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glowing orange-red embers (Burning Cinders from within)
  for (let i = 0; i < 80; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const rad = 2 + Math.random() * 4;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, rad * 3);
    const r = 230 + Math.random() * 25;
    const g = 60 + Math.random() * 60;
    const b = 0;
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 1.0)`);
    grad.addColorStop(0.3, `rgba(${r}, ${g}, ${b}, 0.5)`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, rad * 3, 0, Math.PI * 2);
    ctx.fill();
  }
}, [1, 1]);

// --- MATERIAL FACTORY FUNCTIONS ---

export function createHellWallMaterial() {
  return new THREE.MeshStandardMaterial({
    map: wallTexture,
    color: 0x5a2424,
    roughness: 0.35, // Low roughness = wet stone specular highlights
    metalness: 0.1,
    emissiveMap: wallTexture,
    emissive: new THREE.Color(0x8a1c1c),
    emissiveIntensity: 0.22,
  });
}

export function createFloorMaterial() {
  return new THREE.MeshStandardMaterial({
    map: floorTexture,
    color: 0x3d1212,
    roughness: 0.28, // Shiny wet floor
    metalness: 0.2,
  });
}

export function createKnightMaterial() {
  return new THREE.MeshStandardMaterial({
    map: knightTexture,
    color: 0x9aa8b8,
    roughness: 0.18,
    metalness: 0.92,
    emissiveMap: knightTexture,
    emissive: new THREE.Color(0xff2200),
    emissiveIntensity: 0.12,
  });
}

export function createKnightTrimMaterial() {
  return new THREE.MeshStandardMaterial({
    color: 0x1a0808,
    roughness: 0.75,
    metalness: 0.35,
  });
}

// Nether-stronghold / stone-brick blocks for lava bridges
const strongholdTexture = buildCanvasTexture((ctx, size) => {
  ctx.fillStyle = '#3a3538';
  ctx.fillRect(0, 0, size, size);

  const brickW = size / 4;
  const brickH = size / 8;
  for (let row = 0; row < 8; row++) {
    const y = row * brickH;
    const offset = row % 2 === 0 ? 0 : brickW / 2;
    for (let col = -1; col < 5; col++) {
      const x = col * brickW + offset;
      const shade = 0.85 + Math.random() * 0.2;
      ctx.fillStyle = `rgb(${Math.floor(58 * shade)}, ${Math.floor(53 * shade)}, ${Math.floor(56 * shade)})`;
      ctx.fillRect(x + 2, y + 2, brickW - 4, brickH - 4);
    }
  }

  ctx.strokeStyle = 'rgba(10, 8, 10, 0.9)';
  ctx.lineWidth = 3;
  for (let row = 0; row <= 8; row++) {
    const y = row * brickH;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  for (let row = 0; row < 8; row++) {
    const y = row * brickH;
    const offset = row % 2 === 0 ? 0 : brickW / 2;
    for (let col = -1; col < 5; col++) {
      const x = col * brickW + offset;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + brickH);
      ctx.stroke();
    }
  }

  for (let i = 0; i < 18; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillStyle = 'rgba(18, 12, 14, 0.35)';
    ctx.beginPath();
    ctx.arc(x, y, 4 + Math.random() * 10, 0, Math.PI * 2);
    ctx.fill();
  }
}, [2, 2]);

export function createStrongholdBlockMaterial() {
  return new THREE.MeshStandardMaterial({
    map: strongholdTexture,
    color: 0x6a6268,
    roughness: 0.82,
    metalness: 0.05,
  });
}

export function createLavaMaterial() {
  return new THREE.MeshStandardMaterial({
    map: lavaTexture,
    color: 0xff3b00,
    emissiveMap: lavaTexture,
    emissive: new THREE.Color(0xff2200),
    emissiveIntensity: 2.5, // Bright glowing lava
    roughness: 0.15,
  });
}