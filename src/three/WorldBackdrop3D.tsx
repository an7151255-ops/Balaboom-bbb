import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { WorldId } from '../types';
import { createRobotMascot, RobotMood, updateRobotMascot } from './robotMascot';
import {
  buildFriendlyStarCharacter,
  buildSmartChickCharacter,
  buildSquirrelCharacter,
  createStarShape,
} from './sectionCharacters';
import {
  createRenderer,
  detectSoftwareWebGL,
  disposeHierarchy,
  scheduleNextFrame,
} from './webglUtils';

interface WorldBackdrop3DProps {
  worldId: WorldId;
  mood?: RobotMood;
  layoutMode?: 'section' | 'game';
  isRealAudioPlaying: boolean;
  calmMode: boolean;
  className?: string;
}

interface FloatAnim {
  mesh: THREE.Object3D;
  baseY: number;
  amp: number;
  speed: number;
  phase: number;
  spinY?: number;
  spinZ?: number;
}

interface ButterflyRig {
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  centerX: number;
  centerY: number;
  centerZ: number;
  radius: number;
  speed: number;
  phase: number;
}

function createGlassMaterial(isSoftwareGl: boolean, tint: number, opacity = 0.42): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: tint,
    roughness: 0.08,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    transmission: isSoftwareGl ? 0 : 0.72,
    ior: 1.48,
    thickness: 0.6,
    transparent: true,
    opacity: isSoftwareGl ? opacity : 0.88,
    depthWrite: false,
  });
}

function buildLabTable(accentColor: number): THREE.Group {
  const table = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.3 });
  const topMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.18,
    clearcoat: 0.85,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 0.35,
    roughness: 0.35,
  });

  // Grounded legs
  [
    [-1.4, -0.55],
    [1.4, -0.55],
    [-1.4, 0.55],
    [1.4, 0.55],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.35, 14), metalMat);
    leg.position.set(lx, 0.675, lz);
    leg.castShadow = true;
    table.add(leg);

    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.1, 14), rimMat);
    foot.position.set(lx, 0.05, lz);
    table.add(foot);
  });

  // Tabletop + luminous trim
  const slab = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.18, 1.55), topMat);
  slab.position.y = 1.42;
  slab.castShadow = true;
  slab.receiveShadow = true;
  table.add(slab);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.09, 1.65), rimMat);
  trim.position.y = 1.35;
  table.add(trim);

  return table;
}

function buildMicroscope(isSoftwareGl: boolean): THREE.Group {
  const scope = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, roughness: 0.28, clearcoat: 0.65 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8, roughness: 0.25 });
  const cyanGlow = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.7,
    roughness: 0.2,
  });
  const lensMat = createGlassMaterial(isSoftwareGl, 0x7dd3fc, 0.6);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 0.16, 20), steelMat);
  base.position.y = 0.08;
  scope.add(base);

  const arm = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.085, 12, 24, Math.PI * 0.9), bodyMat);
  arm.position.set(-0.08, 0.58, 0);
  arm.rotation.z = Math.PI * 0.55;
  scope.add(arm);

  const stage = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.5), steelMat);
  stage.position.set(0.14, 0.44, 0);
  scope.add(stage);

  const slideGlow = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.14), cyanGlow);
  slideGlow.position.set(0.14, 0.48, 0);
  scope.add(slideGlow);

  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.58, 16), bodyMat);
  tube.position.set(0.16, 0.92, 0);
  tube.rotation.z = -0.22;
  scope.add(tube);

  const eyepiece = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.16, 16), steelMat);
  eyepiece.position.set(0.23, 1.22, 0);
  eyepiece.rotation.z = -0.22;
  scope.add(eyepiece);

  const lens = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 14), lensMat);
  lens.position.set(0.1, 0.64, 0);
  scope.add(lens);

  return scope;
}

function buildGlassFlask(
  isSoftwareGl: boolean,
  liquidColor: number,
  height = 0.95,
  radius = 0.36
): THREE.Group {
  const flask = new THREE.Group();
  const glassMat = createGlassMaterial(isSoftwareGl, 0xe0f2fe, 0.36);
  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: liquidColor,
    emissive: liquidColor,
    emissiveIntensity: 0.38,
    roughness: 0.15,
    clearcoat: 0.95,
  });
  const corkMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.55 });

  const liquidBulb = new THREE.Mesh(
    new THREE.ConeGeometry(radius * 0.86, height * 0.52, 18),
    liquidMat
  );
  liquidBulb.position.y = height * 0.28;
  flask.add(liquidBulb);

  const glassBody = new THREE.Mesh(new THREE.ConeGeometry(radius, height * 0.78, 20), glassMat);
  glassBody.position.y = height * 0.4;
  glassBody.renderOrder = 2;
  flask.add(glassBody);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.3, radius * 0.34, height * 0.42, 16),
    glassMat
  );
  neck.position.y = height * 0.85;
  neck.renderOrder = 2;
  flask.add(neck);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.34, 0.04, 10, 20), corkMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = height * 1.06;
  flask.add(rim);

  return flask;
}

function buildGear(radius: number, colorHex: number, teethCount = 10): THREE.Group {
  const gear = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    metalness: 0.62,
    roughness: 0.28,
  });
  const hubMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.78,
    roughness: 0.22,
  });

  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, radius * 0.2, 12, 28), mat);
  ring.castShadow = true;
  gear.add(ring);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.42, radius * 0.42, 0.22, 18), hubMat);
  hub.rotation.x = Math.PI / 2;
  gear.add(hub);

  const spokeCount = 4;
  for (let s = 0; s < spokeCount; s++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.65, radius * 0.16, 0.14), mat);
    spoke.rotation.z = (s / spokeCount) * Math.PI;
    gear.add(spoke);
  }

  for (let i = 0; i < teethCount; i++) {
    const ang = (i / teethCount) * Math.PI * 2;
    const tooth = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 0.32, radius * 0.32, 0.22),
      mat
    );
    tooth.position.set(Math.cos(ang) * (radius + radius * 0.2), Math.sin(ang) * (radius + radius * 0.2), 0);
    tooth.rotation.z = ang;
    gear.add(tooth);
  }

  return gear;
}

function buildForestTree(scale = 1, leafTint = 0x22c55e): THREE.Group {
  const tree = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
  const leafMain = new THREE.MeshStandardMaterial({ color: leafTint, roughness: 0.68 });
  const leafLight = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.62 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 1.9, 12), trunkMat);
  trunk.position.y = 0.95;
  trunk.castShadow = true;
  tree.add(trunk);

  const c1 = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 16), leafMain);
  c1.position.set(0, 2.3, 0);
  c1.castShadow = true;
  const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.72, 14, 14), leafLight);
  c2.position.set(0.65, 1.95, 0.25);
  const c3 = new THREE.Mesh(new THREE.SphereGeometry(0.7, 14, 14), leafMain);
  c3.position.set(-0.6, 1.9, -0.2);
  const c4 = new THREE.Mesh(new THREE.SphereGeometry(0.65, 14, 14), leafLight);
  c4.position.set(0, 2.95, 0.1);
  tree.add(c1, c2, c3, c4);

  tree.scale.setScalar(scale);
  return tree;
}

function build3DFlower(petalColor: number, scale = 1): THREE.Group {
  const flower = new THREE.Group();
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.72 });
  const petalMat = new THREE.MeshPhysicalMaterial({
    color: petalColor,
    roughness: 0.32,
    clearcoat: 0.4,
  });
  const centerMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.22,
    roughness: 0.35,
  });

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.85, 8), stemMat);
  stem.position.y = 0.42;
  flower.add(stem);

  const head = new THREE.Group();
  head.position.set(0, 0.88, 0);
  head.rotation.x = 0.25;
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), petalMat);
    petal.scale.set(1.0, 0.45, 1.35);
    petal.position.set(Math.cos(ang) * 0.28, 0, Math.sin(ang) * 0.28);
    petal.rotation.y = -ang;
    head.add(petal);
  }
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 14), centerMat);
  core.position.y = 0.05;
  head.add(core);
  flower.add(head);

  flower.scale.setScalar(scale);
  return flower;
}

function buildTownBuilding(bodyHex: number, roofHex: number, width: number, height: number): THREE.Group {
  const bldg = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: bodyHex, roughness: 0.42, clearcoat: 0.35 });
  const roofMat = new THREE.MeshPhysicalMaterial({ color: roofHex, roughness: 0.28, clearcoat: 0.65 });
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfde047,
    emissiveIntensity: 0.55,
    roughness: 0.2,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, width * 0.9), bodyMat);
  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  bldg.add(body);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(width * 0.82, height * 0.45, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = height + height * 0.22;
  roof.castShadow = true;
  bldg.add(roof);

  // Glowing windows
  const rows = Math.max(1, Math.floor(height / 0.9));
  for (let r = 0; r < rows; r++) {
    [-width * 0.22, width * 0.22].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.06), winMat);
      win.position.set(wx, 0.55 + r * 0.72, width * 0.46);
      bldg.add(win);
    });
  }

  return bldg;
}

export const WorldBackdrop3D: React.FC<WorldBackdrop3DProps> = ({
  worldId,
  mood = 'happy',
  layoutMode = 'section',
  isRealAudioPlaying,
  calmMode,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ mood, layoutMode, isRealAudioPlaying, calmMode });

  useEffect(() => {
    stateRef.current = { mood, layoutMode, isRealAudioPlaying, calmMode };
  }, [mood, layoutMode, isRealAudioPlaying, calmMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createRenderer(isSoftwareGl);
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const paletteMap: Record<
      WorldId,
      { sky: number; fog: number; ground: number; hemiSky: number; hemiGround: number; key: number; rim: number }
    > = {
      lab: {
        sky: 0x0c4a6e,
        fog: 0x075985,
        ground: 0x0369a1,
        hemiSky: 0xbae6fd,
        hemiGround: 0x1e293b,
        key: 0xfffbeb,
        rim: 0x38bdf8,
      },
      colors: {
        sky: 0x38bdf8,
        fog: 0x7dd3fc,
        ground: 0x4ade80,
        hemiSky: 0xfef9c3,
        hemiGround: 0x16a34a,
        key: 0xfff7ed,
        rim: 0xf472b6,
      },
      inclusive: {
        sky: 0x115e59,
        fog: 0x134e4a,
        ground: 0x0f766e,
        hemiSky: 0x99f6e4,
        hemiGround: 0x312e81,
        key: 0xfef3c7,
        rim: 0xc4b5fd,
      },
      robotics: {
        sky: 0x1e1b4b,
        fog: 0x1e1b4b,
        ground: 0x0f172a,
        hemiSky: 0x93c5fd,
        hemiGround: 0x1e293b,
        key: 0xf8fafc,
        rim: 0xf97316,
      },
      nature: {
        sky: 0x38bdf8,
        fog: 0xbae6fd,
        ground: 0x22c55e,
        hemiSky: 0xe0f2fe,
        hemiGround: 0x15803d,
        key: 0xfef3c7,
        rim: 0x86efac,
      },
      smart: {
        sky: 0x0ea5e9,
        fog: 0x7dd3fc,
        ground: 0x34d399,
        hemiSky: 0xfef08a,
        hemiGround: 0x059669,
        key: 0xfffbeb,
        rim: 0xa855f7,
      },
    };

    const pal = paletteMap[worldId];
    scene.background = new THREE.Color(pal.sky);
    scene.fog = new THREE.FogExp2(pal.fog, 0.015);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 110);
    camera.position.set(0, 3.3, 14.2);
    camera.lookAt(0, 1.3, 0);

    const hemi = new THREE.HemisphereLight(pal.hemiSky, pal.hemiGround, 1.05);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(pal.key, 1.65);
    keyLight.position.set(7, 13, 9);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -12;
    keyLight.shadow.camera.right = 12;
    keyLight.shadow.camera.top = 10;
    keyLight.shadow.camera.bottom = -10;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(pal.rim, 0.85);
    rimLight.position.set(-9, 6, -7);
    scene.add(rimLight);

    // Horizon Ground Terrain
    const groundMat = new THREE.MeshStandardMaterial({ color: pal.ground, roughness: 0.72 });
    const ground = new THREE.Mesh(new THREE.CylinderGeometry(28, 30, 1.2, 48), groundMat);
    ground.position.y = -0.6;
    ground.receiveShadow = true;
    scene.add(ground);

    const floatAnims: FloatAnim[] = [];
    const spinObjects: { mesh: THREE.Object3D; speedX?: number; speedY?: number; speedZ?: number }[] = [];
    const butterflies: ButterflyRig[] = [];
    let waterfallSheets: THREE.Mesh[] = [];
    let birdGroup: THREE.Group | null = null;

    // Mascot Rig Setup
    let robotRig: ReturnType<typeof createRobotMascot> | null = null;
    let chickRig: ReturnType<typeof buildSmartChickCharacter> | null = null;
    let squirrelRig: ReturnType<typeof buildSquirrelCharacter> | null = null;
    let starRig: ReturnType<typeof buildFriendlyStarCharacter> | null = null;

    const mascotPodium = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.35, 0.34, 28),
      new THREE.MeshPhysicalMaterial({
        color: worldId === 'robotics' ? 0x334155 : 0xf8fafc,
        roughness: 0.25,
        metalness: worldId === 'robotics' ? 0.55 : 0.1,
        clearcoat: 0.7,
      })
    );
    mascotPodium.position.set(-4.3, 0.17, 1.4);
    mascotPodium.receiveShadow = true;
    scene.add(mascotPodium);

    const mascotGroup = new THREE.Group();
    mascotGroup.position.set(-4.3, 0.34, 1.4);
    scene.add(mascotGroup);

    if (worldId === 'lab' || worldId === 'colors' || worldId === 'robotics') {
      robotRig = createRobotMascot();
      robotRig.root.scale.setScalar(1.38);
      robotRig.root.rotation.y = 0.42;
      mascotGroup.add(robotRig.root);

      if (worldId === 'colors') {
        const beret = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, 0.38, 0.16, 18),
          new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 })
        );
        beret.position.set(0.08, 0.58, 0);
        beret.rotation.z = -0.18;
        robotRig.headGroup.add(beret);
      }
    } else if (worldId === 'smart') {
      chickRig = buildSmartChickCharacter();
      chickRig.root.scale.setScalar(1.45);
      chickRig.root.rotation.y = 0.42;
      mascotGroup.add(chickRig.root);
    } else if (worldId === 'nature') {
      squirrelRig = buildSquirrelCharacter();
      squirrelRig.root.scale.setScalar(1.55);
      squirrelRig.root.rotation.y = 0.44;
      mascotGroup.add(squirrelRig.root);
    } else {
      starRig = buildFriendlyStarCharacter();
      starRig.root.scale.setScalar(1.45);
      starRig.root.rotation.y = 0.35;
      mascotGroup.add(starRig.root);
    }

    // ---------------------------------------------------------
    // SECTION-SPECIFIC 3D ENVIRONMENTS
    // ---------------------------------------------------------
    if (worldId === 'lab') {
      // Glowing Science Discovery Rings on Floor & Overhead Dome
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.65,
        roughness: 0.25,
      });
      [2.8, 5.2, 8.0].forEach((r) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.055, 10, 48), ringMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.03;
        scene.add(ring);
      });

      // Right 3D Discovery Lab Table + Microscope + Glowing Flasks
      const rightTable = buildLabTable(0x38bdf8);
      rightTable.position.set(4.1, 0, 0.8);
      rightTable.rotation.y = -0.28;
      scene.add(rightTable);

      const microscope = buildMicroscope(isSoftwareGl);
      microscope.position.set(4.6, 1.52, 0.7);
      microscope.rotation.y = -0.5;
      microscope.scale.setScalar(1.15);
      scene.add(microscope);

      const flaskA = buildGlassFlask(isSoftwareGl, 0xc026d3, 1.1, 0.4);
      flaskA.position.set(3.25, 1.52, 0.85);
      scene.add(flaskA);

      const flaskB = buildGlassFlask(isSoftwareGl, 0x22d3ee, 0.85, 0.32);
      flaskB.position.set(3.8, 1.52, 1.25);
      scene.add(flaskB);

      // Left Background Table with Golden Flask
      const leftBackTable = buildLabTable(0xa855f7);
      leftBackTable.position.set(-5.6, 0, -3.5);
      leftBackTable.rotation.y = 0.35;
      scene.add(leftBackTable);

      const flaskGold = buildGlassFlask(isSoftwareGl, 0xfacc15, 1.05, 0.38);
      flaskGold.position.set(-5.3, 1.52, -3.3);
      scene.add(flaskGold);

      // Floating Purple Discovery Crystal + Magnifying Glass Center-Back
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.95, 0),
        new THREE.MeshPhysicalMaterial({
          color: 0xc084fc,
          emissive: 0x7e22ce,
          emissiveIntensity: 0.45,
          roughness: 0.12,
          clearcoat: 1.0,
        })
      );
      crystal.position.set(0.2, 3.1, -2.5);
      scene.add(crystal);
      floatAnims.push({ mesh: crystal, baseY: 3.1, amp: 0.25, speed: 1.3, phase: 0, spinY: 0.8 });

      // 3D Atom Rings around Crystal
      const atomMat = new THREE.MeshStandardMaterial({
        color: 0xfde047,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.4,
      });
      [0.65, -0.65].forEach((tilt, idx) => {
        const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.045, 10, 42), atomMat);
        orbit.position.set(0.2, 3.1, -2.5);
        orbit.rotation.x = 1.1;
        orbit.rotation.y = tilt;
        scene.add(orbit);
        spinObjects.push({ mesh: orbit, speedZ: idx === 0 ? 0.55 : -0.55 });
      });

      // 3D Magnifying Glass
      const magGroup = new THREE.Group();
      const magRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.55, 0.075, 14, 30),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7, roughness: 0.25 })
      );
      const magLens = new THREE.Mesh(
        new THREE.CylinderGeometry(0.52, 0.52, 0.06, 24),
        createGlassMaterial(isSoftwareGl, 0xbae6fd, 0.45)
      );
      magLens.rotation.x = Math.PI / 2;
      const magHandle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.1, 0.95, 12),
        new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 })
      );
      magHandle.position.set(0, -0.95, 0);
      magGroup.add(magRim, magLens, magHandle);
      magGroup.position.set(2.3, 3.4, -0.6);
      magGroup.rotation.z = -0.45;
      scene.add(magGroup);
      floatAnims.push({ mesh: magGroup, baseY: 3.4, amp: 0.2, speed: 1.1, phase: 1.2 });
    } else if (worldId === 'colors') {
      // Giant 6-band 3D Rainbow Arch
      const rbColors = [0xef4444, 0xf97316, 0xfacc15, 0x22c55e, 0x3b82f6, 0x9333ea];
      rbColors.forEach((hex, idx) => {
        const arc = new THREE.Mesh(
          new THREE.TorusGeometry(6.8 - idx * 0.42, 0.21, 14, 56, Math.PI),
          new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.25, clearcoat: 0.7 })
        );
        arc.position.set(0.4, 0.2, -5.2);
        scene.add(arc);
      });

      // Rainbow Clouds at Arch Ends
      const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88 });
      [-6.2, 7.0].forEach((cx) => {
        const cg = new THREE.Group();
        [
          [0, 0, 0, 1.0],
          [0.9, -0.15, 0.2, 0.75],
          [-0.9, -0.18, 0.1, 0.72],
        ].forEach(([x, y, z, r]) => {
          const s = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 14), cloudMat);
          s.position.set(x, y, z);
          cg.add(s);
        });
        cg.position.set(cx, 0.65, -4.8);
        scene.add(cg);
      });

      // Glossy Color Mixing Vats / Glass Containers on Right Studio Bench
      const bench = buildLabTable(0xfb8c00);
      bench.position.set(4.2, 0, 0.6);
      bench.rotation.y = -0.25;
      scene.add(bench);

      [
        { x: 3.1, z: 0.8, col: 0xef4444, h: 1.15 },
        { x: 4.15, z: 0.55, col: 0xfacc15, h: 1.3 },
        { x: 5.2, z: 0.35, col: 0x3b82f6, h: 1.15 },
      ].forEach((vat, idx) => {
        const glass = buildGlassFlask(isSoftwareGl, vat.col, vat.h, 0.4);
        glass.position.set(vat.x, 1.52, vat.z);
        scene.add(glass);

        const droplet = new THREE.Mesh(
          new THREE.SphereGeometry(0.28, 18, 18),
          new THREE.MeshPhysicalMaterial({ color: vat.col, roughness: 0.12, clearcoat: 1.0 })
        );
        droplet.position.set(vat.x, 3.25 + idx * 0.22, vat.z);
        scene.add(droplet);
        floatAnims.push({ mesh: droplet, baseY: droplet.position.y, amp: 0.24, speed: 1.3 + idx * 0.2, phase: idx });
      });

      // Giant 3D Artist Palette & Paintbrush on Left Background
      const paletteGroup = new THREE.Group();
      const board = new THREE.Mesh(
        new THREE.CylinderGeometry(1.4, 1.4, 0.14, 24),
        new THREE.MeshStandardMaterial({ color: 0xfcd34d, roughness: 0.55 })
      );
      board.scale.set(1.2, 1, 0.85);
      paletteGroup.add(board);
      [0xef4444, 0x3b82f6, 0x22c55e, 0xa855f7, 0xf97316].forEach((c, idx) => {
        const ang = (idx / 5) * Math.PI * 1.4 - 1.1;
        const blob = new THREE.Mesh(
          new THREE.SphereGeometry(0.23, 14, 14),
          new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.15, clearcoat: 0.9 })
        );
        blob.scale.set(1, 0.45, 1);
        blob.position.set(Math.cos(ang) * 0.88, 0.1, Math.sin(ang) * 0.68);
        paletteGroup.add(blob);
      });
      paletteGroup.position.set(-5.8, 2.2, -3.5);
      paletteGroup.rotation.set(0.65, 0.4, 0.2);
      scene.add(paletteGroup);
      floatAnims.push({ mesh: paletteGroup, baseY: 2.2, amp: 0.16, speed: 0.9, phase: 0.5 });

      // Floating Glossy Rainbow Spheres
      [
        { x: -1.6, y: 4.1, z: -2.2, col: 0xec4899, r: 0.38 },
        { x: 1.8, y: 4.5, z: -2.6, col: 0x22c55e, r: 0.42 },
        { x: 6.4, y: 3.1, z: -1.8, col: 0xa855f7, r: 0.36 },
      ].forEach((sp, i) => {
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(sp.r, 20, 20),
          new THREE.MeshPhysicalMaterial({ color: sp.col, roughness: 0.1, clearcoat: 1.0 })
        );
        orb.position.set(sp.x, sp.y, sp.z);
        scene.add(orb);
        floatAnims.push({ mesh: orb, baseY: sp.y, amp: 0.25, speed: 1.1, phase: i * 1.1 });
      });
    } else if (worldId === 'inclusive') {
      // Soft Winding Glowing Pathway Stones (Zero flashing, gentle warm glow)
      const stoneMat = new THREE.MeshStandardMaterial({
        color: 0x99f6e4,
        emissive: 0x2dd4bf,
        emissiveIntensity: 0.28,
        roughness: 0.55,
      });
      for (let i = 0; i < 8; i++) {
        const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.72, 0.12, 20), stoneMat);
        stone.position.set(-2.2 + i * 1.15, 0.06, 2.4 - Math.sin(i * 0.65) * 2.2);
        scene.add(stone);
      }

      // Lush Calm Sensory Flowers in Turquoise, Lavender, Pink & Gold
      const flowerColors = [0xf472b6, 0xc4b5fd, 0x5eead4, 0xfde047, 0xfda4af, 0x93c5fd];
      [
        [3.6, 0, 1.4, 1.35],
        [5.3, 0, 0.2, 1.55],
        [4.5, 0, -1.6, 1.25],
        [-5.8, 0, -1.2, 1.4],
        [-2.2, 0, -3.2, 1.3],
        [1.8, 0, -3.8, 1.5],
      ].forEach(([fx, fy, fz, sc], i) => {
        const fl = build3DFlower(flowerColors[i % flowerColors.length], sc);
        fl.position.set(fx, fy, fz);
        scene.add(fl);
      });

      // Soft Floating Pastel Clouds
      const softCloudMat = new THREE.MeshStandardMaterial({ color: 0xf0fdfa, roughness: 0.92 });
      [
        [-5.5, 4.7, -5.0, 1.0],
        [0.5, 5.2, -6.2, 1.15],
        [5.8, 4.4, -4.6, 0.95],
      ].forEach(([cx, cy, cz, sc], i) => {
        const cg = new THREE.Group();
        const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.95, 14, 14), softCloudMat);
        const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.7, 14, 14), softCloudMat);
        s2.position.set(0.8, -0.15, 0);
        const s3 = new THREE.Mesh(new THREE.SphereGeometry(0.68, 14, 14), softCloudMat);
        s3.position.set(-0.8, -0.15, 0);
        cg.add(s1, s2, s3);
        cg.scale.setScalar(sc);
        cg.position.set(cx, cy, cz);
        scene.add(cg);
        floatAnims.push({ mesh: cg, baseY: cy, amp: 0.14, speed: 0.4, phase: i });
      });

      // Floating Transparent Sensory Bubbles
      const bubbleMat = createGlassMaterial(isSoftwareGl, 0xbae6fd, 0.34);
      [
        [-1.8, 2.3, 0.4, 0.42],
        [2.4, 2.8, 0.8, 0.52],
        [4.8, 3.2, -0.4, 0.38],
        [-5.5, 3.0, -0.8, 0.46],
        [0.4, 3.6, -1.5, 0.56],
      ].forEach(([bx, by, bz, br], i) => {
        const bubble = new THREE.Mesh(new THREE.SphereGeometry(br, 20, 20), bubbleMat);
        bubble.position.set(bx, by, bz);
        bubble.renderOrder = 3;
        scene.add(bubble);
        floatAnims.push({ mesh: bubble, baseY: by, amp: 0.3, speed: 0.42 + i * 0.06, phase: i * 1.3 });
      });

      // Soft Glowing Stars
      const starShape = createStarShape(0.45, 0.22);
      const starGeo = new THREE.ExtrudeGeometry(starShape, {
        depth: 0.12,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.04,
        bevelSegments: 2,
      });
      starGeo.center();
      const warmStarMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfde047,
        emissiveIntensity: 0.35,
        roughness: 0.3,
      });
      [
        [3.1, 3.8, -2.5],
        [-2.8, 4.1, -3.2],
        [6.1, 3.5, -2.2],
      ].forEach(([sx, sy, sz], i) => {
        const st = new THREE.Mesh(starGeo, warmStarMat);
        st.position.set(sx, sy, sz);
        scene.add(st);
        floatAnims.push({ mesh: st, baseY: sy, amp: 0.15, speed: 0.45, phase: i, spinY: 0.25 });
      });
    } else if (worldId === 'robotics') {
      // Glowing Cyber Workshop Floor Grid Rings
      const cyberMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.7,
        roughness: 0.25,
      });
      [2.6, 5.4, 8.2].forEach((r) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 8, 48), cyberMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.04;
        scene.add(ring);
      });

      // Futuristic Robotics Workbench on Right
      const bench = buildLabTable(0x2563eb);
      bench.position.set(4.2, 0, 0.8);
      bench.rotation.y = -0.3;
      scene.add(bench);

      // Articulated 3D Robotic Arm on the Workbench
      const armBase = new THREE.Group();
      armBase.position.set(4.1, 1.52, 0.8);
      const metalCyan = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.6, roughness: 0.28 });
      const metalOrange = new THREE.MeshStandardMaterial({ color: 0xf97316, metalness: 0.55, roughness: 0.3 });
      const darkSteel = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.24 });

      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.25, 20), darkSteel);
      pedestal.position.y = 0.125;
      armBase.add(pedestal);

      const lowerBoom = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.05, 0.24), metalCyan);
      lowerBoom.position.set(0, 0.7, 0);
      lowerBoom.rotation.z = -0.25;
      armBase.add(lowerBoom);

      const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), metalOrange);
      elbow.position.set(0.16, 1.2, 0);
      armBase.add(elbow);

      const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.85, 0.2), darkSteel);
      upperArm.position.set(-0.15, 1.55, 0.1);
      upperArm.rotation.z = 0.65;
      armBase.add(upperArm);

      const energyOrb = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: 0x14b8a6, emissiveIntensity: 0.9 })
      );
      energyOrb.position.set(-0.55, 1.82, 0.15);
      armBase.add(energyOrb);
      scene.add(armBase);
      spinObjects.push({ mesh: armBase, speedY: 0.45 });

      // Interlocking Giant Rotating 3D Metallic Gears in Background
      const g1 = buildGear(1.35, 0xf97316, 12);
      g1.position.set(1.2, 2.75, -3.5);
      scene.add(g1);
      spinObjects.push({ mesh: g1, speedZ: 0.65 });

      const g2 = buildGear(0.95, 0x38bdf8, 10);
      g2.position.set(3.45, 2.1, -3.5);
      scene.add(g2);
      spinObjects.push({ mesh: g2, speedZ: -0.92 });

      const g3 = buildGear(1.05, 0xa855f7, 10);
      g3.position.set(-1.1, 3.65, -4.1);
      scene.add(g3);
      spinObjects.push({ mesh: g3, speedZ: -0.75 });

      // Glowing Holographic Control Console Left-Back
      const consoleBox = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 1.3, 0.9),
        darkSteel
      );
      consoleBox.position.set(-5.7, 0.65, -3.2);
      consoleBox.rotation.y = 0.45;
      scene.add(consoleBox);
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(1.5, 0.85),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.8 })
      );
      screen.position.set(-5.45, 0.95, -2.75);
      screen.rotation.set(-0.35, 0.45, 0);
      scene.add(screen);
    } else if (worldId === 'nature') {
      // Rolling Sunlit Meadow Hills
      const hillMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.78 });
      const hillL = new THREE.Mesh(new THREE.SphereGeometry(8.5, 24, 16), hillMat);
      hillL.scale.set(1.5, 0.36, 0.9);
      hillL.position.set(-7.5, -1.6, -7.2);
      scene.add(hillL);

      const hillR = new THREE.Mesh(new THREE.SphereGeometry(9.0, 24, 16), hillMat);
      hillR.scale.set(1.5, 0.42, 0.95);
      hillR.position.set(7.5, -1.3, -6.8);
      scene.add(hillR);

      // Sparkling Turquoise Forest Lake
      const lakeMat = new THREE.MeshPhysicalMaterial({
        color: 0x06b6d4,
        emissive: 0x0284c7,
        emissiveIntensity: 0.2,
        roughness: 0.12,
        clearcoat: 1.0,
      });
      const lake = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.08, 32), lakeMat);
      lake.scale.set(1.4, 1, 0.85);
      lake.position.set(4.0, 0.05, 0.4);
      scene.add(lake);

      // Rocky Cliff + Cascading 3D Waterfall into the Lake
      const rockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 });
      [
        [6.1, 1.3, -2.5, 1.4],
        [4.8, 1.0, -2.7, 1.1],
        [7.2, 1.1, -2.0, 1.2],
      ].forEach(([rx, ry, rz, rr]) => {
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 0), rockMat);
        rock.position.set(rx, ry, rz);
        rock.castShadow = true;
        scene.add(rock);
      });

      const waterSheetMat = new THREE.MeshPhysicalMaterial({
        color: 0x7dd3fc,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.35,
        roughness: 0.15,
        transparent: true,
        opacity: 0.85,
      });
      const wf1 = new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.3, 0.25), waterSheetMat);
      wf1.position.set(5.5, 1.15, -1.65);
      wf1.rotation.x = 0.35;
      scene.add(wf1);
      waterfallSheets = [wf1];

      // Foam bubbles at waterfall base
      const foamMat = new THREE.MeshStandardMaterial({ color: 0xf0f9ff, roughness: 0.4 });
      for (let f = 0; f < 6; f++) {
        const foam = new THREE.Mesh(new THREE.SphereGeometry(0.24 + (f % 2) * 0.1, 10, 10), foamMat);
        foam.position.set(4.85 + f * 0.26, 0.18, -0.8 + (f % 2) * 0.22);
        scene.add(foam);
        floatAnims.push({ mesh: foam, baseY: 0.18, amp: 0.08, speed: 3.5, phase: f * 0.7 });
      }

      // Detailed 3D Forest Trees
      [
        [-6.4, 0, -2.6, 1.25, 0x16a34a],
        [-2.2, 0, -5.2, 1.35, 0x22c55e],
        [2.3, 0, -5.6, 1.15, 0x15803d],
        [7.2, 0, -3.5, 1.2, 0x22c55e],
      ].forEach(([tx, ty, tz, sc, col]) => {
        const t = buildForestTree(sc, col);
        t.position.set(tx, ty, tz);
        scene.add(t);
      });

      // Colorful Forest Wildflowers
      [0xfacc15, 0xf97316, 0xf43f5e, 0xfbbf24, 0xec4899].forEach((col, i) => {
        const fl = build3DFlower(col, 0.95);
        fl.position.set(-2.5 + i * 1.1, 0, 2.2 + (i % 2) * 0.6);
        scene.add(fl);
      });

      // Animated 3D Butterflies
      [0xf43f5e, 0xf97316, 0x38bdf8].forEach((col, idx) => {
        const bg = new THREE.Group();
        const wMat = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.35, clearcoat: 0.5 });
        const lw = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), wMat);
        lw.scale.set(1.3, 0.85, 0.15);
        lw.position.x = -0.2;
        const rw = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), wMat);
        rw.scale.set(1.3, 0.85, 0.15);
        rw.position.x = 0.2;
        bg.add(lw, rw);
        const cx = -1.2 + idx * 2.4;
        const cy = 2.6 + idx * 0.4;
        const cz = -0.5;
        bg.position.set(cx, cy, cz);
        scene.add(bg);
        butterflies.push({
          group: bg,
          leftWing: lw,
          rightWing: rw,
          centerX: cx,
          centerY: cy,
          centerZ: cz,
          radius: 0.85,
          speed: 1.3 + idx * 0.25,
          phase: idx * 2.1,
        });
      });

      // Soaring Little Bird
      birdGroup = new THREE.Group();
      const birdMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
      const birdBody = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), birdMat);
      birdBody.scale.set(1.4, 0.85, 0.85);
      const birdWing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.65), birdMat);
      birdWing.position.y = 0.08;
      birdGroup.add(birdBody, birdWing);
      birdGroup.position.set(0, 4.4, -3.5);
      scene.add(birdGroup);
    } else {
      // SMART TOWN (Ақылды балапан): Colorful Geometric Buildings, Toy Blocks, Balloons, Stars
      const townBuildings = [
        { x: 4.5, z: -2.2, body: 0x38bdf8, roof: 0xfacc15, w: 1.5, h: 2.3 },
        { x: 6.4, z: -3.6, body: 0xa855f7, roof: 0xf97316, w: 1.35, h: 2.9 },
        { x: 2.4, z: -4.4, body: 0xfb7185, roof: 0x2dd4bf, w: 1.45, h: 2.1 },
        { x: -6.2, z: -3.2, body: 0xfbbf24, roof: 0x2563eb, w: 1.4, h: 2.4 },
      ];
      townBuildings.forEach((b) => {
        const house = buildTownBuilding(b.body, b.roof, b.w, b.h);
        house.position.set(b.x, 0, b.z);
        scene.add(house);
      });

      // Giant Glossy Geometric Play Blocks & Pyramid
      const blockSpecs = [
        { x: 2.8, y: 0.48, z: 1.2, col: 0xef4444, type: 'box' },
        { x: 3.9, y: 0.48, z: 1.5, col: 0xfacc15, type: 'box' },
        { x: 3.35, y: 1.42, z: 1.35, col: 0x38bdf8, type: 'cone' },
      ];
      blockSpecs.forEach((bl) => {
        const mat = new THREE.MeshPhysicalMaterial({ color: bl.col, roughness: 0.2, clearcoat: 0.85 });
        const mesh =
          bl.type === 'box'
            ? new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), mat)
            : new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.0, 4), mat);
        mesh.position.set(bl.x, bl.y, bl.z);
        mesh.rotation.y = 0.45;
        mesh.castShadow = true;
        scene.add(mesh);
      });

      // Floating Colorful 3D Balloons
      [
        { x: -2.0, y: 3.9, z: -1.8, col: 0xf43f5e },
        { x: 0.6, y: 4.4, z: -2.5, col: 0xfacc15 },
        { x: 5.5, y: 3.8, z: -1.4, col: 0x2dd4bf },
        { x: -5.8, y: 4.1, z: -1.6, col: 0xf97316 },
      ].forEach((bal, i) => {
        const bg = new THREE.Group();
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.45, 18, 18),
          new THREE.MeshPhysicalMaterial({ color: bal.col, roughness: 0.16, clearcoat: 0.95 })
        );
        orb.scale.set(0.92, 1.12, 0.92);
        const string = new THREE.Mesh(
          new THREE.CylinderGeometry(0.015, 0.015, 1.1, 6),
          new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        string.position.y = -0.95;
        bg.add(orb, string);
        bg.position.set(bal.x, bal.y, bal.z);
        scene.add(bg);
        floatAnims.push({ mesh: bg, baseY: bal.y, amp: 0.25, speed: 1.05 + i * 0.18, phase: i * 1.4 });
      });

      // Spinning Golden Star Landmark
      const starGeo = new THREE.ExtrudeGeometry(createStarShape(0.65, 0.33), {
        depth: 0.2,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.05,
        bevelSegments: 2,
      });
      starGeo.center();
      const bigStar = new THREE.Mesh(
        starGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0xfde047,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.45,
          roughness: 0.2,
          clearcoat: 0.85,
        })
      );
      bigStar.position.set(-0.6, 3.3, -1.8);
      scene.add(bigStar);
      floatAnims.push({ mesh: bigStar, baseY: 3.3, amp: 0.2, speed: 1.2, phase: 0.7, spinY: 0.9 });
    }

    // Shared Atmospheric Instanced Sparkles / Sky Particles (>20 items via InstancedMesh)
    const sparkleCount = 34;
    const sparkleGeo = new THREE.OctahedronGeometry(0.11, 0);
    const sparkleMat = new THREE.MeshStandardMaterial({
      color: worldId === 'inclusive' ? 0x99f6e4 : 0xfef08a,
      emissive: worldId === 'inclusive' ? 0x5eead4 : 0xfacc15,
      emissiveIntensity: worldId === 'inclusive' ? 0.35 : 0.65,
      roughness: 0.25,
    });
    const sparkles = new THREE.InstancedMesh(sparkleGeo, sparkleMat, sparkleCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < sparkleCount; i++) {
      dummy.position.set(
        -9.5 + ((i * 2.85) % 19),
        1.4 + ((i * 1.35) % 4.6),
        -3.5 - (i % 4) * 1.4
      );
      dummy.scale.setScalar(0.55 + (i % 3) * 0.25);
      dummy.updateMatrix();
      sparkles.setMatrixAt(i, dummy.matrix);
    }
    sparkles.computeBoundingSphere();
    scene.add(sparkles);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 300);
      const h = Math.max(container.clientHeight, 300);
      camera.aspect = w / h;
      const isGame = stateRef.current.layoutMode === 'game';
      if (w < 640) {
        camera.fov = isGame ? 54 : 50;
        camera.position.set(0, 3.2, isGame ? 16.5 : 15.2);
      } else {
        camera.fov = isGame ? 45 : 42;
        camera.position.set(0, 3.3, isGame ? 15.6 : 14.0);
      }
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let timerId = 0;
    let isRaf = true;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const { mood: curMood, isRealAudioPlaying: speaking, calmMode: curCalm } = stateRef.current;
      const calm = curCalm || worldId === 'inclusive';
      const motionScale = worldId === 'inclusive' ? 0.28 : calm ? 0.45 : 1.0;

      if (robotRig) {
        updateRobotMascot(robotRig, elapsed, dt, {
          mood: curMood,
          isRealAudioPlaying: speaking,
          calmMode: calm,
        });
      }

      if (chickRig) {
        chickRig.root.position.y = Math.abs(Math.sin(elapsed * 2.1 * motionScale)) * 0.14;
        chickRig.leftWing.rotation.z = 0.2 + Math.sin(elapsed * 5.8 * motionScale) * 0.35;
        chickRig.rightWing.rotation.z = -0.2 - Math.sin(elapsed * 5.8 * motionScale) * 0.35;
        chickRig.headGroup.rotation.z = Math.sin(elapsed * 1.9 * motionScale) * 0.08;
      }

      if (squirrelRig) {
        squirrelRig.root.position.y = Math.sin(elapsed * 2.0 * motionScale) * 0.07;
        squirrelRig.tail.rotation.x = Math.sin(elapsed * 3.0 * motionScale) * 0.18;
        squirrelRig.headGroup.rotation.y = Math.sin(elapsed * 1.4 * motionScale) * 0.16;
      }

      if (starRig) {
        starRig.root.position.y = 0.08 + Math.sin(elapsed * 1.1 * motionScale) * 0.08;
        starRig.starBody.rotation.y = Math.sin(elapsed * 0.7 * motionScale) * 0.2;
      }

      floatAnims.forEach((f) => {
        f.mesh.position.y = f.baseY + Math.sin(elapsed * f.speed * motionScale + f.phase) * f.amp;
        if (f.spinY) f.mesh.rotation.y += dt * f.spinY * motionScale;
        if (f.spinZ) f.mesh.rotation.z += dt * f.spinZ * motionScale;
      });

      spinObjects.forEach((sp) => {
        if (sp.speedX) sp.mesh.rotation.x += dt * sp.speedX * motionScale;
        if (sp.speedY) sp.mesh.rotation.y += dt * sp.speedY * motionScale;
        if (sp.speedZ) sp.mesh.rotation.z += dt * sp.speedZ * motionScale;
      });

      butterflies.forEach((b) => {
        const t = elapsed * b.speed * motionScale + b.phase;
        b.group.position.x = b.centerX + Math.cos(t) * b.radius;
        b.group.position.y = b.centerY + Math.sin(t * 2) * 0.24;
        b.group.position.z = b.centerZ + Math.sin(t) * 0.45;
        const flap = 0.35 + Math.sin(elapsed * 12 * motionScale + b.phase) * 0.45;
        b.leftWing.rotation.z = flap;
        b.rightWing.rotation.z = -flap;
      });

      if (birdGroup) {
        const bt = elapsed * 0.55 * motionScale;
        birdGroup.position.x = Math.sin(bt) * 4.5;
        birdGroup.position.y = 4.5 + Math.cos(bt * 2) * 0.28;
        birdGroup.rotation.y = Math.cos(bt) > 0 ? 0 : Math.PI;
      }

      waterfallSheets.forEach((wf, idx) => {
        wf.scale.x = 0.96 + Math.sin(elapsed * 8 + idx) * 0.04;
      });

      sparkles.rotation.y = Math.sin(elapsed * 0.16 * motionScale) * 0.12;

      // Gentle camera parallax breathing
      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        Math.sin(elapsed * 0.22 * motionScale) * 0.35,
        2.5,
        dt
      );
      camera.lookAt(0, 1.35, 0);

      renderer.render(scene, camera);
      scheduleNextFrame(isSoftwareGl, renderer, tick, (id, raf) => {
        timerId = id;
        isRaf = raf;
      });
    };

    tick();

    return () => {
      disposed = true;
      window.removeEventListener('resize', handleResize);
      if (isRaf) cancelAnimationFrame(timerId);
      else clearTimeout(timerId);
      disposeHierarchy(scene);
      scene.environment?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [worldId]);

  return <div ref={mountRef} className={`w-full h-full ${className}`} />;
};
