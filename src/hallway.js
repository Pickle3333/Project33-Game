import * as THREE from 'three';
import {
  createHellWallMaterial,
  createFloorMaterial,
  createLavaMaterial,
  createStrongholdBlockMaterial,
} from './materials.js';

export const SEGMENT_LENGTH = 10;
export const BASE_WIDTH = 2.5;
export const BASE_HEIGHT = 3;
const WALL_THICKNESS = 0.12;

function createArch(width, height, thickness, depth, material, isBridge = false) {
  const arch = new THREE.Group();
  const halfW = width / 2;

  // Pillars (extend down to the lava plane if it's a bridge)
  const baseDepth = isBridge ? 1.8 : 0;
  // Shaft height: from floor (or lava) to capital base
  const yStart = height - 0.6; // capital top height
  const colH = yStart + baseDepth;

  // Center X of each column
  const colX = halfW - thickness / 2;

  // Left and Right Columns
  for (const xSign of [-1, 1]) {
    const colGroup = new THREE.Group();
    
    // Column Base
    const baseGeo = new THREE.BoxGeometry(thickness * 1.5, 0.12, thickness * 1.5);
    const baseMesh = new THREE.Mesh(baseGeo, material);
    baseMesh.position.y = 0.06 - baseDepth;
    colGroup.add(baseMesh);

    // Column Shaft
    const shaftGeo = new THREE.CylinderGeometry(thickness * 0.7, thickness * 0.7, colH - 0.24, 16);
    const shaftMesh = new THREE.Mesh(shaftGeo, material);
    shaftMesh.position.y = (colH - 0.24) / 2 + 0.12 - baseDepth;
    colGroup.add(shaftMesh);

    // Column Capital
    const capGeo = new THREE.BoxGeometry(thickness * 1.4, 0.12, thickness * 1.4);
    const capMesh = new THREE.Mesh(capGeo, material);
    capMesh.position.y = colH - 0.06 - baseDepth;
    colGroup.add(capMesh);

    colGroup.position.x = xSign * colX;
    arch.add(colGroup);
  }

  // Gothic pointed arch ribs
  // dx is the half-width between columns
  const dx = colX;
  const dy = height - yStart; // height difference from capital to apex

  // Pointed arch math: find radius R of the intersecting arcs
  const R = (dx * dx + dy * dy) / (2 * dx);
  const A = Math.acos((R - dx) / R);

  // Left Rib
  const leftRibGeo = new THREE.TorusGeometry(R, thickness * 0.5, 8, 36, A);
  const leftRib = new THREE.Mesh(leftRibGeo, material);
  leftRib.position.set(-dx + R, yStart, 0);
  leftRib.rotation.z = Math.PI - A;
  arch.add(leftRib);

  // Right Rib
  const rightRibGeo = new THREE.TorusGeometry(R, thickness * 0.5, 8, 36, A);
  const rightRib = new THREE.Mesh(rightRibGeo, material);
  rightRib.position.set(dx - R, yStart, 0);
  rightRib.rotation.z = 0;
  arch.add(rightRib);

  return arch;
}

function createStrongholdBridge(width, length, material) {
  const bridge = new THREE.Group();
  const blockSize = 0.5;
  const cols = Math.max(2, Math.round(width / blockSize));
  const rows = Math.max(2, Math.round(length / blockSize));
  const actualWidth = cols * blockSize;
  const actualLength = rows * blockSize;
  const blockHeight = 0.42;
  const walkY = 0.04;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const block = new THREE.Mesh(
        new THREE.BoxGeometry(blockSize * 0.97, blockHeight, blockSize * 0.97),
        material
      );
      block.position.set(
        (col - (cols - 1) / 2) * blockSize,
        walkY - blockHeight / 2,
        (row - (rows - 1) / 2) * blockSize
      );
      bridge.add(block);
    }
  }

  bridge.userData.topY = walkY;
  bridge.userData.width = actualWidth;
  bridge.userData.length = actualLength;
  return bridge;
}

function createBridgePillars(width, floorY, material, rng) {
  const pillars = new THREE.Group();
  const pillarWidth = 0.55;
  const pillarDepth = 0.55;
  const lavaY = -1.8;
  const pillarHeight = floorY - lavaY;
  const halfW = width / 2 - pillarWidth / 2 - 0.05;

  const pillarPositions = [
    [-halfW, -3.0],
    [halfW, -3.0],
    [-halfW, 0],
    [halfW, 0],
    [-halfW, 3.0],
    [halfW, 3.0],
  ];

  for (const [x, z] of pillarPositions) {
    const jitter = (rng(30) - 0.5) * 0.08;
    const shaft = new THREE.Mesh(
      new THREE.BoxGeometry(pillarWidth, pillarHeight, pillarDepth),
      material
    );
    shaft.position.set(x + jitter, lavaY + pillarHeight / 2, z + jitter);
    pillars.add(shaft);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(pillarWidth * 1.15, 0.14, pillarDepth * 1.15),
      material
    );
    cap.position.set(x + jitter, floorY - 0.07, z + jitter);
    pillars.add(cap);
  }

  return pillars;
}

function createWallCrack(rngVal) {
  const crackGroup = new THREE.Group();
  const crackMat = new THREE.MeshBasicMaterial({
    color: 0xff3b00,
  });

  let x = 0;
  let y = 0;
  const segments = 3 + Math.floor(rngVal * 3);
  for (let i = 0; i < segments; i++) {
    const len = 0.14 + rngVal * 0.16;
    const angle = (rngVal * 2 - 1) * 0.5 + (i % 2 === 0 ? 0.25 : -0.25);
    const thick = 0.008 + rngVal * 0.012;

    const segment = new THREE.Mesh(new THREE.BoxGeometry(thick, len, 0.01), crackMat);
    segment.position.set(x, y + len / 2, 0);
    segment.rotation.z = angle;
    crackGroup.add(segment);

    x += Math.sin(-angle) * len;
    y += Math.cos(-angle) * len;
  }

  return crackGroup;
}

export function createHallSegment(zOffset = 0, seed = 0) {
  const group = new THREE.Group();
  group.position.z = zOffset;

  const rng = (n) => {
    const x = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  // 28% chance of spawning a bridge segment (starting from segment index 1)
  const isBridge = (seed > 0) && (rng(21) > 0.72);

  const width = isBridge ? 1.2 : BASE_WIDTH + (rng(1) - 0.5) * 0.4;
  const height = BASE_HEIGHT + (rng(2) - 0.5) * 0.3;
  const halfWidth = width / 2;

  group.userData.halfWidth = halfWidth;
  group.userData.height = height;
  group.userData.segmentIndex = seed;
  group.userData.isBridge = isBridge;

  const wallMat = createHellWallMaterial();
  const floorMat = createFloorMaterial();
  const strongholdMat = createStrongholdBlockMaterial();

  if (isBridge) {
    const bridge = createStrongholdBridge(width, SEGMENT_LENGTH, strongholdMat);
    group.add(bridge);

    const floorY = bridge.userData.topY;
    const pillars = createBridgePillars(width, floorY, strongholdMat, rng);
    group.add(pillars);
  } else {
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.08, SEGMENT_LENGTH),
      floorMat
    );
    floor.position.y = 0;
    group.add(floor);
  }

  if (!isBridge) {
    const leftWall = new THREE.Mesh(
      new THREE.BoxGeometry(WALL_THICKNESS, height, SEGMENT_LENGTH),
      wallMat
    );
    leftWall.position.set(-halfWidth, height / 2, 0);
    group.add(leftWall);

    const rightWall = leftWall.clone();
    rightWall.position.x = halfWidth;
    group.add(rightWall);

    const ceiling = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.08, SEGMENT_LENGTH),
      wallMat
    );
    ceiling.position.y = height;
    group.add(ceiling);
  } else {
    // Hand-painted lava material
    const lavaMat = createLavaMaterial();

    // Lava plane beneath
    const lavaPlane = new THREE.Mesh(
      new THREE.BoxGeometry(8.0, 0.1, SEGMENT_LENGTH),
      lavaMat
    );
    lavaPlane.position.y = -1.8;
    group.add(lavaPlane);

    // Warm upward glow
    const lavaLight = new THREE.PointLight(0xff4400, 3.5, 8.0, 1.25);
    lavaLight.position.set(0, -1.0, 0);
    lavaLight.name = "lavaLight";
    group.add(lavaLight);
  }

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x280e0e,
    roughness: 0.65,
    metalness: 0.2,
  });

  if (!isBridge) {
    for (const side of [-1, 1]) {
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.18, SEGMENT_LENGTH),
        trimMat
      );
      trim.position.set(side * (halfWidth - 0.06), 0.09, 0);
      group.add(trim);
    }
  }

  // --- ENVIRONMENT DRESSINGS ---

  if (!isBridge) {
    for (const zLoc of [-3.3, 0, 3.3]) {
      const arch = createArch(width, height, 0.07, 0.18, wallMat, false);
      arch.position.z = zLoc;
      group.add(arch);
    }
  }

  // 2. Glowing Embers/Wall Cracks (only if there are walls)
  if (!isBridge) {
    if (rng(5) > 0.45) {
      const crack = createWallCrack(rng(6));
      const crackY = 0.8 + rng(7) * 1.3;
      const crackZ = (rng(8) - 0.5) * SEGMENT_LENGTH * 0.7;
      crack.position.set(-halfWidth + 0.015, crackY, crackZ);
      crack.rotation.y = Math.PI / 2;
      group.add(crack);
    }

    if (rng(9) > 0.45) {
      const crack = createWallCrack(rng(10));
      const crackY = 0.8 + rng(11) * 1.3;
      const crackZ = (rng(12) - 0.5) * SEGMENT_LENGTH * 0.7;
      crack.position.set(halfWidth - 0.015, crackY, crackZ);
      crack.rotation.y = -Math.PI / 2;
      group.add(crack);
    }
  }

  // 3. Scattered Floor Rubble
  const rubbleCount = Math.floor(rng(13) * 5);
  const rubbleMat = new THREE.MeshStandardMaterial({
    color: 0x2a0f0f,
    roughness: 0.85,
    metalness: 0.15,
  });

  for (let i = 0; i < rubbleCount; i++) {
    const rx = (rng(14 + i * 3) - 0.5) * (width - 0.3);
    const rz = (rng(15 + i * 3) - 0.5) * SEGMENT_LENGTH;
    const size = 0.04 + rng(16 + i * 3) * 0.12;

    const stone = new THREE.Mesh(
      new THREE.BoxGeometry(size, size * (0.45 + rng(17 + i * 3) * 0.55), size * 1.1),
      rubbleMat
    );
    stone.position.set(rx, 0.04 + size * 0.25, rz);
    stone.rotation.set(
      rng(18 + i * 3) * Math.PI,
      rng(19 + i * 3) * Math.PI,
      rng(20 + i * 3) * Math.PI
    );
    group.add(stone);
  }

  return group;
}