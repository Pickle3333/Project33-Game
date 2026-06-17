import * as THREE from 'three';
import { createKnightMaterial, createKnightTrimMaterial } from './materials.js';

const MOVE_SPEED = 1.4;
const MOUSE_SENSITIVITY = 0.0025;
const TURN_SPEED = 1.8;
const FACING_LERP = 10;
const PLAYER_RADIUS = 0.32;
const WALL_PADDING = 0.08;
const PITCH_LIMIT = 0.75;
const CAM_DISTANCE = 3.1;
const CAM_HEIGHT = 1.55;
const CAM_SIDE = 0.65;

export function createPlayer(getHalfWidthAt) {
  const player = new THREE.Group();

  // --- KNIGHT CHARACTER MODEL ---
  const knightGroup = new THREE.Group();
  knightGroup.name = "knight";
  player.add(knightGroup);

  const armorMat = createKnightMaterial();
  const trimMat = createKnightTrimMaterial();

  const underMat = new THREE.MeshStandardMaterial({
    color: 0x120c0c,
    roughness: 0.9,
    metalness: 0.05,
  });

  const visorMat = new THREE.MeshBasicMaterial({
    color: 0xff0d00,      // Glowing red visor slit
  });

  // Torso / Chestplate (tapered shape)
  const chestplateGeo = new THREE.CylinderGeometry(0.19, 0.14, 0.26, 16);
  const chestplate = new THREE.Mesh(chestplateGeo, armorMat);
  chestplate.position.y = 0.92;
  knightGroup.add(chestplate);

  // Abdomen (connecting joints)
  const abGeo = new THREE.CylinderGeometry(0.13, 0.14, 0.12, 16);
  const abdomen = new THREE.Mesh(abGeo, underMat);
  abdomen.position.y = 0.76;
  knightGroup.add(abdomen);

  // Faulds / hip plates (flush with leg joints — no dangling panels)
  const fauldsGeo = new THREE.CylinderGeometry(0.14, 0.16, 0.1, 16);
  const faulds = new THREE.Mesh(fauldsGeo, armorMat);
  faulds.position.y = 0.62;
  knightGroup.add(faulds);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.14), trimMat);
  belt.position.y = 0.67;
  knightGroup.add(belt);

  // Helmet Group
  const helmetGroup = new THREE.Group();
  helmetGroup.position.set(0, 1.12, 0);

  // Cylinder base
  const helmBase = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.1, 0.16, 16), armorMat);
  helmetGroup.add(helmBase);

  // Sphere dome
  const helmTop = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), armorMat);
  helmTop.position.y = 0.08;
  helmetGroup.add(helmTop);

  // Gothic pointed visor (Cone rotated forward)
  const visorCone = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.12, 4), armorMat);
  visorCone.rotation.x = Math.PI / 2; // point forward
  visorCone.rotation.y = Math.PI / 4; // rotate so it looks like a diamond faceplate
  visorCone.position.set(0, 0.02, -0.06);
  visorCone.scale.set(1.1, 0.75, 1.3);
  helmetGroup.add(visorCone);

  // Visor glowing red slit
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.015, 0.04), visorMat);
  visor.position.set(0, 0.03, -0.115);
  helmetGroup.add(visor);

  // Black dried tear streak
  const tearMat = new THREE.MeshBasicMaterial({ color: 0x050505 });
  const tear = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.075, 0.015), tearMat);
  tear.position.set(-0.042, -0.018, -0.118);
  helmetGroup.add(tear);

  // Plume/Crest on top (tattered feathers)
  const plumeMat = new THREE.MeshStandardMaterial({
    color: 0x5a1010, // dark red
    roughness: 0.95,
    metalness: 0.05
  });
  const plume1 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.06, 0.15), plumeMat);
  plume1.position.set(0, 0.15, 0.06);
  plume1.rotation.x = -0.4;
  helmetGroup.add(plume1);

  const plume2 = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.05, 0.14), plumeMat);
  plume2.position.set(0, 0.11, 0.13);
  plume2.rotation.x = -0.75;
  helmetGroup.add(plume2);

  knightGroup.add(helmetGroup);

  // Layered Pauldrons (Shoulders)
  const leftPauldronGroup = new THREE.Group();
  leftPauldronGroup.position.set(-0.22, 0.96, 0);
  
  const lp1 = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.14), armorMat);
  lp1.rotation.z = -0.2;
  leftPauldronGroup.add(lp1);

  const lp2 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.12), armorMat);
  lp2.position.set(-0.02, -0.05, 0);
  lp2.rotation.z = -0.35;
  leftPauldronGroup.add(lp2);

  knightGroup.add(leftPauldronGroup);

  const rightPauldronGroup = new THREE.Group();
  rightPauldronGroup.position.set(0.22, 0.96, 0);
  
  const rp1 = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.14), armorMat);
  rp1.rotation.z = 0.2;
  rightPauldronGroup.add(rp1);

  const rp2 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.12), armorMat);
  rp2.position.set(0.02, -0.05, 0);
  rp2.rotation.z = 0.35;
  rightPauldronGroup.add(rp2);

  knightGroup.add(rightPauldronGroup);

  // Left Leg Group (pivot at hip)
  const leftLegGroup = new THREE.Group();
  leftLegGroup.position.set(-0.1, 0.58, 0);
  
  // Upper Leg (Thigh / Cuisse)
  const leftThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.22, 8), armorMat);
  leftThigh.position.y = -0.11;
  leftLegGroup.add(leftThigh);

  // Knee Guard (Poleyn)
  const leftKnee = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), armorMat);
  leftKnee.position.y = -0.22;
  leftLegGroup.add(leftKnee);

  // Lower Leg (Shin / Greave)
  const leftShin = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.22, 8), armorMat);
  leftShin.position.y = -0.33;
  leftLegGroup.add(leftShin);

  // Foot (Sabaton / Pointed Foot)
  const leftFoot = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.045, 0.13), armorMat);
  leftFoot.position.set(0, -0.44, -0.03);
  leftFoot.rotation.x = 0.05;
  leftLegGroup.add(leftFoot);

  knightGroup.add(leftLegGroup);

  // Right Leg Group (pivot at hip)
  const rightLegGroup = new THREE.Group();
  rightLegGroup.position.set(0.1, 0.58, 0);
  
  // Upper Leg (Thigh / Cuisse)
  const rightThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.22, 8), armorMat);
  rightThigh.position.y = -0.11;
  rightLegGroup.add(rightThigh);

  // Knee Guard (Poleyn)
  const rightKnee = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), armorMat);
  rightKnee.position.y = -0.22;
  rightLegGroup.add(rightKnee);

  // Lower Leg (Shin / Greave)
  const rightShin = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.22, 8), armorMat);
  rightShin.position.y = -0.33;
  rightLegGroup.add(rightShin);

  // Foot (Sabaton / Pointed Foot)
  const rightFoot = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.045, 0.13), armorMat);
  rightFoot.position.set(0, -0.44, -0.03);
  rightFoot.rotation.x = 0.05;
  rightLegGroup.add(rightFoot);

  knightGroup.add(rightLegGroup);

  // Left Arm Group (pivot at shoulder)
  const leftArmGroup = new THREE.Group();
  leftArmGroup.position.set(-0.23, 0.94, 0);
  
  // Upper Arm (Rerebrace)
  const leftUpperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.20, 8), armorMat);
  leftUpperArm.position.y = -0.10;
  leftArmGroup.add(leftUpperArm);

  // Elbow Guard (Couter)
  const leftElbow = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), armorMat);
  leftElbow.position.y = -0.20;
  leftArmGroup.add(leftElbow);

  // Forearm (Vambrace)
  const leftForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 0.20, 8), armorMat);
  leftForearm.position.y = -0.30;
  leftArmGroup.add(leftForearm);

  // Gauntlet (Hand)
  const leftGauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.07), armorMat);
  leftGauntlet.position.y = -0.40;
  leftArmGroup.add(leftGauntlet);

  knightGroup.add(leftArmGroup);

  // Right Arm Group (pivot at shoulder)
  const rightArmGroup = new THREE.Group();
  rightArmGroup.position.set(0.23, 0.94, 0);
  
  // Upper Arm (Rerebrace)
  const rightUpperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.20, 8), armorMat);
  rightUpperArm.position.y = -0.10;
  rightArmGroup.add(rightUpperArm);

  // Elbow Guard (Couter)
  const rightElbow = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), armorMat);
  rightElbow.position.y = -0.20;
  rightArmGroup.add(rightElbow);

  // Forearm (Vambrace)
  const rightForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 0.20, 8), armorMat);
  rightForearm.position.y = -0.30;
  rightArmGroup.add(rightForearm);

  // Gauntlet (Hand)
  const rightGauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.07), armorMat);
  rightGauntlet.position.y = -0.40;
  rightArmGroup.add(rightGauntlet);

  knightGroup.add(rightArmGroup);

  // --- TATTERED CAPE ---
  const capeGroup = new THREE.Group();
  capeGroup.position.set(0, 0.94, 0.08); // attached to back of chest
  
  const capeMat = new THREE.MeshStandardMaterial({
    color: 0x180909,      // Very dark crimson/black fabric
    roughness: 0.9,
    metalness: 0.1,
    side: THREE.DoubleSide
  });

  const capePlates = [];
  // 3 panels hanging down
  for (let i = 0; i < 3; i++) {
    const capePanel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.65, 0.012), capeMat);
    const pivot = new THREE.Group();
    capePanel.position.y = -0.325;
    pivot.add(capePanel);
    
    pivot.position.x = (i - 1) * 0.12;
    pivot.rotation.y = (i - 1) * 0.12;
    pivot.rotation.x = 0.1 + Math.random() * 0.05;
    
    capeGroup.add(pivot);
    capePlates.push(pivot);
  }
  knightGroup.add(capeGroup);

  // --- LIGHTS ATTACHED TO PLAYER ---
  // Warm personal vision light (front)
  const visionLight = new THREE.PointLight(0xffeedd, 3.8, 6.2, 1.8);
  visionLight.position.set(0, 1.25, -0.35); // in front of neck/chest
  player.add(visionLight);

  // Subtle dark red backlight to illuminate armor rim/pauldrons
  const backLight = new THREE.PointLight(0x6a1010, 2.5, 3.2, 2.0);
  backLight.position.set(0, 1.35, 0.45); // behind helmet
  player.add(backLight);

  const keys = {
    w: false,
    a: false,
    s: false,
    d: false,
    arrowleft: false,
    arrowright: false,
    arrowup: false,
    arrowdown: false,
  };
  let cameraYaw = 0;
  let playerFacing = 0;
  let pitch = 0.22;
  let bobPhase = 0;
  let totalTime = 0;

  const camQuat = new THREE.Quaternion();
  const camEuler = new THREE.Euler(0, 0, 0, 'YXZ');
  const camForward = new THREE.Vector3();
  const camRight = new THREE.Vector3();
  const moveDir = new THREE.Vector3();
  const camOffset = new THREE.Vector3();

  function onKeyDown(e) {
    const k = e.key.toLowerCase();
    if (k in keys) keys[k] = true;
    if (e.key === 'ArrowLeft') keys.arrowleft = true;
    if (e.key === 'ArrowRight') keys.arrowright = true;
    if (e.key === 'ArrowUp') keys.arrowup = true;
    if (e.key === 'ArrowDown') keys.arrowdown = true;
  }

  function onKeyUp(e) {
    const k = e.key.toLowerCase();
    if (k in keys) keys[k] = false;
    if (e.key === 'ArrowLeft') keys.arrowleft = false;
    if (e.key === 'ArrowRight') keys.arrowright = false;
    if (e.key === 'ArrowUp') keys.arrowup = false;
    if (e.key === 'ArrowDown') keys.arrowdown = false;
  }

  function onMouseMove(e) {
    if (document.pointerLockElement) {
      cameraYaw -= e.movementX * MOUSE_SENSITIVITY;
      pitch -= e.movementY * MOUSE_SENSITIVITY;
      pitch = THREE.MathUtils.clamp(pitch, -PITCH_LIMIT, PITCH_LIMIT);
    }
  }

  function shortestAngleDelta(from, to) {
    let diff = to - from;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return diff;
  }

  function isMoving() {
    return keys.w || keys.a || keys.s || keys.d;
  }

  function clampToWalls(pos) {
    const halfW = getHalfWidthAt(pos.z) - PLAYER_RADIUS - WALL_PADDING;
    pos.x = THREE.MathUtils.clamp(pos.x, -halfW, halfW);
    return pos;
  }

  function tryMove(move) {
    const pos = player.position;

    if (Math.abs(move.z) > 0.0001) {
      const nextZ = pos.clone();
      nextZ.z += move.z;
      clampToWalls(nextZ);
      pos.z = nextZ.z;
    }

    if (Math.abs(move.x) > 0.0001) {
      const nextX = pos.clone();
      nextX.x += move.x;
      clampToWalls(nextX);
      pos.x = nextX.x;
    }
  }

  function update(delta, camera) {
    totalTime += delta;

    // Cape wind sway
    const capeSpeed = isMoving() ? 11 : 4.5;
    const capeAngle = isMoving() ? 0.35 : 0.12;
    capePlates.forEach((plate, i) => {
      plate.rotation.x = capeAngle + Math.sin(totalTime * capeSpeed + i * 1.5) * 0.06;
      plate.rotation.z = Math.sin(totalTime * (capeSpeed * 0.8) + i * 2.0) * 0.04;
    });

    if (keys.arrowleft) cameraYaw += TURN_SPEED * delta;
    if (keys.arrowright) cameraYaw -= TURN_SPEED * delta;
    if (keys.arrowup) pitch += TURN_SPEED * 0.7 * delta;
    if (keys.arrowdown) pitch -= TURN_SPEED * 0.7 * delta;
    pitch = THREE.MathUtils.clamp(pitch, -PITCH_LIMIT, PITCH_LIMIT);

    camEuler.set(0, cameraYaw, 0, 'YXZ');
    camQuat.setFromEuler(camEuler);

    camForward.set(0, 0, -1).applyQuaternion(camQuat);
    camForward.y = 0;
    camForward.normalize();

    camRight.set(1, 0, 0).applyQuaternion(camQuat);
    camRight.y = 0;
    camRight.normalize();

    moveDir.set(0, 0, 0);
    if (keys.w) moveDir.add(camForward);
    if (keys.s) moveDir.sub(camForward);
    if (keys.a) moveDir.sub(camRight);
    if (keys.d) moveDir.add(camRight);

    const moving = moveDir.lengthSq() > 0;
    if (moving) {
      moveDir.normalize();
      const targetFacing = Math.atan2(moveDir.x, moveDir.z);
      const facingDelta = shortestAngleDelta(playerFacing, targetFacing);
      playerFacing += facingDelta * Math.min(1, FACING_LERP * delta);
      player.rotation.y = playerFacing;

      const move = moveDir.clone().multiplyScalar(MOVE_SPEED * delta);
      tryMove(move);
      bobPhase += delta * 7.5;

      const swing = Math.sin(bobPhase) * 0.45;
      leftLegGroup.rotation.x = swing;
      rightLegGroup.rotation.x = -swing;
      leftArmGroup.rotation.x = -swing * 0.7;
      rightArmGroup.rotation.x = swing * 0.7;

      const bob = Math.abs(Math.sin(bobPhase)) * 0.025;
      knightGroup.position.y = -bob;
      knightGroup.rotation.y = Math.sin(bobPhase) * 0.04;
    } else {
      player.rotation.y = playerFacing;
      // Smooth return to neutral
      leftLegGroup.rotation.x += (0 - leftLegGroup.rotation.x) * 10 * delta;
      rightLegGroup.rotation.x += (0 - rightLegGroup.rotation.x) * 10 * delta;
      leftArmGroup.rotation.x += (0 - leftArmGroup.rotation.x) * 10 * delta;
      rightArmGroup.rotation.x += (0 - rightArmGroup.rotation.x) * 10 * delta;
      knightGroup.position.y += (0 - knightGroup.position.y) * 10 * delta;
      knightGroup.rotation.y += (0 - knightGroup.rotation.y) * 10 * delta;
    }

    // Third-person camera: offset to the side so the full knight silhouette is visible
    camOffset.set(CAM_SIDE, CAM_HEIGHT, CAM_DISTANCE);
    camOffset.applyAxisAngle(new THREE.Vector3(1, 0, 0), pitch);
    camOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraYaw);

    camera.position.copy(player.position).add(camOffset);
    camera.lookAt(
      player.position.x,
      player.position.y + 0.95,
      player.position.z
    );

    return moving;
  }

  return {
    player,
    onKeyDown,
    onKeyUp,
    onMouseMove,
    update,
    isMoving,
  };
}