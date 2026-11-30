import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { WorldId } from '../types';
import { createRobotMascot, RobotMood, updateRobotMascot } from './robotMascot';
import {
  createRenderer,
  detectSoftwareWebGL,
  disposeHierarchy,
  scheduleNextFrame,
} from './webglUtils';

interface SectionStage3DProps {
  worldId: WorldId;
  mood?: RobotMood;
  isRealAudioPlaying: boolean;
  calmMode: boolean;
  className?: string;
}

function createStarShape(outerRadius: number, innerRadius: number): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function buildSmartChickCharacter(): {
  root: THREE.Group;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  headGroup: THREE.Group;
} {
  const root = new THREE.Group();
  const yellowMat = new THREE.MeshPhysicalMaterial({
    color: 0xfdd835,
    roughness: 0.35,
    clearcoat: 0.35,
  });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.5 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xfb8c00, roughness: 0.4 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const capBlue = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.4,
    roughness: 0.3,
  });

  // Body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 20), yellowMat);
  body.scale.set(1.0, 1.05, 0.95);
  body.position.y = 0.68;
  body.castShadow = true;
  root.add(body);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.46, 18, 16), bellyMat);
  belly.scale.set(0.95, 0.9, 0.55);
  belly.position.set(0, 0.62, 0.34);
  root.add(belly);

  // Feet
  [-0.22, 0.22].forEach((fx) => {
    const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.16, 6, 10), orangeMat);
    foot.rotation.x = Math.PI / 2;
    foot.position.set(fx, 0.08, 0.1);
    root.add(foot);
  });

  // Flapping Wings
  const buildWing = (side: -1 | 1) => {
    const wg = new THREE.Group();
    wg.position.set(side * 0.58, 0.74, 0.02);
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 14), yellowMat);
    wing.scale.set(0.55, 1.1, 0.75);
    wing.position.set(side * 0.1, -0.08, 0);
    wg.add(wing);
    return wg;
  };
  const leftWing = buildWing(-1);
  const rightWing = buildWing(1);
  root.add(leftWing, rightWing);

  // Head + Eyes + Beak + Graduation Cap
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.38, 0.05);
  root.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 24, 20), yellowMat);
  head.castShadow = true;
  headGroup.add(head);

  [-0.17, 0.17].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 14), eyeMat);
    eye.position.set(ex, 0.06, 0.42);
    const sparkle = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), whiteMat);
    sparkle.position.set(0.02, 0.025, 0.06);
    eye.add(sparkle);
    headGroup.add(eye);
  });

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 12), orangeMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, -0.05, 0.5);
  headGroup.add(beak);

  // Graduation Cap
  const capBase = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.14, 16), capBlue);
  capBase.position.set(0, 0.45, 0);
  headGroup.add(capBase);

  const capBoard = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.68), capBlue);
  capBoard.position.set(0, 0.54, 0);
  capBoard.rotation.y = Math.PI / 4;
  headGroup.add(capBoard);

  const tassel = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), goldMat);
  tassel.position.set(0.28, 0.42, 0.16);
  headGroup.add(tassel);

  return { root, leftWing, rightWing, headGroup };
}

function buildSquirrelCharacter(): {
  root: THREE.Group;
  tail: THREE.Group;
  headGroup: THREE.Group;
} {
  const root = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.65 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.2 });
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.36, 10, 18), furMat);
  body.position.y = 0.55;
  body.castShadow = true;
  root.add(body);

  const tummy = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 14), creamMat);
  tummy.scale.set(0.85, 1.05, 0.5);
  tummy.position.set(0, 0.54, 0.24);
  root.add(tummy);

  const tail = new THREE.Group();
  tail.position.set(0, 0.45, -0.3);
  const tailLower = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 14), furMat);
  tailLower.scale.set(0.8, 1.35, 0.9);
  tailLower.position.set(0, 0.25, -0.18);
  const tailUpper = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 14), furMat);
  tailUpper.position.set(0, 0.62, -0.25);
  tail.add(tailLower, tailUpper);
  root.add(tail);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.15, 0.08);
  root.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 20, 18), furMat);
  headGroup.add(head);

  [-0.2, 0.2].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 10), furMat);
    ear.position.set(ex, 0.38, -0.02);
    headGroup.add(ear);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), eyeMat);
    eye.position.set(ex * 0.72, 0.04, 0.33);
    const sparkle = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), whiteMat);
    sparkle.position.set(0.018, 0.02, 0.045);
    eye.add(sparkle);
    headGroup.add(eye);
  });

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), eyeMat);
  nose.position.set(0, -0.03, 0.38);
  headGroup.add(nose);

  return { root, tail, headGroup };
}

function buildFriendlyStarCharacter(): {
  root: THREE.Group;
  starBody: THREE.Mesh;
} {
  const root = new THREE.Group();
  const starShape = createStarShape(0.72, 0.38);
  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.07,
    bevelSegments: 3,
  });
  starGeo.center();

  const starMat = new THREE.MeshPhysicalMaterial({
    color: 0xfde047,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.25,
    roughness: 0.28,
    clearcoat: 0.65,
  });

  const starBody = new THREE.Mesh(starGeo, starMat);
  starBody.position.y = 0.95;
  root.add(starBody);

  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });
  const cheekMat = new THREE.MeshBasicMaterial({ color: 0xfb7185 });
  [-0.16, 0.16].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), eyeMat);
    eye.position.set(ex, 0.06, 0.19);
    starBody.add(eye);

    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), cheekMat);
    cheek.scale.set(1.2, 0.7, 0.5);
    cheek.position.set(ex * 1.45, -0.05, 0.18);
    starBody.add(cheek);
  });

  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.09, 0.02, 8, 16, Math.PI),
    eyeMat
  );
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.04, 0.19);
  starBody.add(smile);

  return { root, starBody };
}

export const SectionStage3D: React.FC<SectionStage3DProps> = ({
  worldId,
  mood = 'happy',
  isRealAudioPlaying,
  calmMode,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ mood, isRealAudioPlaying, calmMode });

  useEffect(() => {
    stateRef.current = { mood, isRealAudioPlaying, calmMode };
  }, [mood, isRealAudioPlaying, calmMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createRenderer(isSoftwareGl);
    const width = Math.max(container.clientWidth, 260);
    const height = Math.max(container.clientHeight, 150);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgMap: Record<WorldId, number> = {
      lab: 0x0284c7,
      colors: 0xf59e0b,
      inclusive: 0x0f766e,
      robotics: 0x1e40af,
      nature: 0x15803d,
      smart: 0x6d28d9,
    };
    scene.background = new THREE.Color(bgMap[worldId]);
    scene.fog = new THREE.FogExp2(bgMap[worldId], 0.032);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(0, 1.6, 6.4);
    camera.lookAt(0, 0.9, 0);

    const hemi = new THREE.HemisphereLight(0xf8fafc, 0x334155, 1.0);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.65);
    keyLight.position.set(5, 8, 6);
    keyLight.castShadow = !isSoftwareGl;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.8);
    rimLight.position.set(-6, 4, -4);
    scene.add(rimLight);

    // Stage floor disc
    const floorColors: Record<WorldId, number> = {
      lab: 0x38bdf8,
      colors: 0xfde047,
      inclusive: 0x5eead4,
      robotics: 0x60a5fa,
      nature: 0x4ade80,
      smart: 0xc4b5fd,
    };
    const stageFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(4.4, 4.6, 0.35, 32),
      new THREE.MeshStandardMaterial({ color: floorColors[worldId], roughness: 0.72 })
    );
    stageFloor.position.y = -0.22;
    stageFloor.receiveShadow = true;
    scene.add(stageFloor);

    // Character & Section Props
    let robotRig: ReturnType<typeof createRobotMascot> | null = null;
    let chickRig: ReturnType<typeof buildSmartChickCharacter> | null = null;
    let squirrelRig: ReturnType<typeof buildSquirrelCharacter> | null = null;
    let starRig: ReturnType<typeof buildFriendlyStarCharacter> | null = null;

    const animProps: { mesh: THREE.Object3D; speed: number; baseY: number; spin?: boolean }[] = [];

    if (worldId === 'lab' || worldId === 'colors' || worldId === 'robotics') {
      robotRig = createRobotMascot();
      robotRig.root.scale.setScalar(0.95);
      robotRig.root.position.set(-1.35, 0, 0.3);
      robotRig.root.rotation.y = 0.25;
      scene.add(robotRig.root);

      if (worldId === 'colors') {
        // Painter beret on robot head
        const beret = new THREE.Mesh(
          new THREE.CylinderGeometry(0.42, 0.36, 0.14, 18),
          new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 })
        );
        beret.position.set(0.08, 0.56, 0);
        beret.rotation.z = -0.18;
        robotRig.headGroup.add(beret);
      }
    } else if (worldId === 'smart') {
      chickRig = buildSmartChickCharacter();
      chickRig.root.position.set(-1.35, 0, 0.3);
      chickRig.root.rotation.y = 0.28;
      scene.add(chickRig.root);
    } else if (worldId === 'nature') {
      squirrelRig = buildSquirrelCharacter();
      squirrelRig.root.position.set(-1.35, 0, 0.3);
      squirrelRig.root.rotation.y = 0.32;
      scene.add(squirrelRig.root);
    } else {
      starRig = buildFriendlyStarCharacter();
      starRig.root.position.set(-1.35, 0.1, 0.3);
      scene.add(starRig.root);
    }

    // Section-specific 3D Background Props
    if (worldId === 'lab') {
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.55, 0),
        new THREE.MeshPhysicalMaterial({
          color: 0xa855f7,
          emissive: 0x7e22ce,
          emissiveIntensity: 0.4,
          roughness: 0.15,
          clearcoat: 1.0,
        })
      );
      crystal.position.set(1.5, 1.35, -0.4);
      scene.add(crystal);
      animProps.push({ mesh: crystal, speed: 1.4, baseY: 1.35, spin: true });

      [
        { x: 0.55, color: 0xe879f9, h: 0.72 },
        { x: 2.35, color: 0x38bdf8, h: 0.6 },
      ].forEach((fl) => {
        const flaskGroup = new THREE.Group();
        const bulb = new THREE.Mesh(
          new THREE.ConeGeometry(0.32, fl.h, 16),
          new THREE.MeshPhysicalMaterial({
            color: fl.color,
            emissive: fl.color,
            emissiveIntensity: 0.25,
            roughness: 0.2,
            clearcoat: 0.9,
          })
        );
        bulb.position.y = fl.h / 2;
        const neck = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.12, 0.32, 12),
          new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.2 })
        );
        neck.position.y = fl.h + 0.12;
        flaskGroup.add(bulb, neck);
        flaskGroup.position.set(fl.x, 0, -0.2);
        scene.add(flaskGroup);
        animProps.push({ mesh: flaskGroup, speed: 1.0, baseY: 0 });
      });
    } else if (worldId === 'colors') {
      const rbColors = [0xef4444, 0xf97316, 0xfacc15, 0x22c55e, 0x3b82f6, 0x9333ea];
      rbColors.forEach((hex, idx) => {
        const arc = new THREE.Mesh(
          new THREE.TorusGeometry(1.75 - idx * 0.15, 0.065, 12, 32, Math.PI),
          new THREE.MeshStandardMaterial({ color: hex, roughness: 0.3 })
        );
        arc.position.set(1.25, 0.15, -1.1);
        scene.add(arc);
      });
      [
        { x: 0.65, y: 1.1, color: 0xef4444 },
        { x: 1.55, y: 1.5, color: 0x3b82f6 },
        { x: 2.35, y: 0.95, color: 0x22c55e },
      ].forEach((sp, i) => {
        const sphere = new THREE.Mesh(
          new THREE.SphereGeometry(0.28, 18, 18),
          new THREE.MeshPhysicalMaterial({ color: sp.color, roughness: 0.18, clearcoat: 0.95 })
        );
        sphere.position.set(sp.x, sp.y, 0.1);
        scene.add(sphere);
        animProps.push({ mesh: sphere, speed: 1.1 + i * 0.25, baseY: sp.y });
      });
    } else if (worldId === 'inclusive') {
      const pastelColors = [0x99f6e4, 0xfde68a, 0xfbcfe8, 0xbae6fd];
      pastelColors.forEach((hex, i) => {
        const lantern = new THREE.Mesh(
          new THREE.SphereGeometry(0.26, 16, 16),
          new THREE.MeshStandardMaterial({
            color: hex,
            emissive: hex,
            emissiveIntensity: 0.28,
            roughness: 0.5,
          })
        );
        lantern.position.set(0.3 + i * 0.72, 0.95 + (i % 2) * 0.45, -0.5);
        scene.add(lantern);
        animProps.push({ mesh: lantern, speed: 0.45, baseY: lantern.position.y });
      });
    } else if (worldId === 'robotics') {
      const gearMatA = new THREE.MeshStandardMaterial({
        color: 0xf97316,
        metalness: 0.45,
        roughness: 0.35,
      });
      const gearMatB = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        metalness: 0.45,
        roughness: 0.35,
      });
      [
        { x: 0.9, y: 1.15, mat: gearMatA, r: 0.55 },
        { x: 2.05, y: 0.8, mat: gearMatB, r: 0.42 },
      ].forEach((g) => {
        const gearGroup = new THREE.Group();
        const ring = new THREE.Mesh(new THREE.TorusGeometry(g.r, 0.1, 10, 24), g.mat);
        gearGroup.add(ring);
        for (let t = 0; t < 8; t++) {
          const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.14), g.mat);
          const a = (t / 8) * Math.PI * 2;
          tooth.position.set(Math.cos(a) * (g.r + 0.1), Math.sin(a) * (g.r + 0.1), 0);
          tooth.rotation.z = a;
          gearGroup.add(tooth);
        }
        gearGroup.position.set(g.x, g.y, -0.4);
        scene.add(gearGroup);
        animProps.push({ mesh: gearGroup, speed: 0.8, baseY: g.y, spin: true });
      });
    } else if (worldId === 'nature') {
      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
      const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.65 });
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.1, 12), trunkMat);
      trunk.position.y = 0.55;
      const crown1 = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 16), leafMat);
      crown1.position.set(0, 1.35, 0);
      const crown2 = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 14), leafMat);
      crown2.position.set(0.42, 1.1, 0.1);
      tree.add(trunk, crown1, crown2);
      tree.position.set(1.55, 0, -0.6);
      scene.add(tree);

      const butterfly = new THREE.Group();
      const wingMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4 });
      const lw = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), wingMat);
      lw.scale.set(1.2, 0.8, 0.2);
      lw.position.x = -0.16;
      const rw = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), wingMat);
      rw.scale.set(1.2, 0.8, 0.2);
      rw.position.x = 0.16;
      butterfly.add(lw, rw);
      butterfly.position.set(0.4, 1.45, 0.2);
      scene.add(butterfly);
      animProps.push({ mesh: butterfly, speed: 1.7, baseY: 1.45 });
    } else {
      // Smart blocks & floating star
      const blockColors = [0xef4444, 0x38bdf8, 0xfacc15];
      blockColors.forEach((hex, idx) => {
        const block = new THREE.Mesh(
          new THREE.BoxGeometry(0.55, 0.55, 0.55),
          new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.25, clearcoat: 0.7 })
        );
        block.position.set(0.75 + idx * 0.68, 0.32 + (idx === 1 ? 0.55 : 0), -0.35);
        block.rotation.y = 0.35 * idx;
        scene.add(block);
      });
      const starShape = createStarShape(0.42, 0.21);
      const starGeo = new THREE.ExtrudeGeometry(starShape, {
        depth: 0.12,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.04,
        bevelSegments: 2,
      });
      starGeo.center();
      const smartStar = new THREE.Mesh(
        starGeo,
        new THREE.MeshStandardMaterial({
          color: 0xfde047,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.5,
          roughness: 0.25,
        })
      );
      smartStar.position.set(1.5, 1.65, 0.1);
      scene.add(smartStar);
      animProps.push({ mesh: smartStar, speed: 1.2, baseY: 1.65, spin: true });
    }

    // Floating background particles (InstancedMesh)
    const particleCount = 24;
    const particleMesh = new THREE.InstancedMesh(
      new THREE.OctahedronGeometry(0.08, 0),
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfacc15,
        emissiveIntensity: 0.45,
        roughness: 0.3,
      }),
      particleCount
    );
    const dummy = new THREE.Object3D();
    for (let i = 0; i < particleCount; i++) {
      dummy.position.set(-4 + ((i * 1.45) % 8), 0.5 + ((i * 0.7) % 2.4), -1.8 - (i % 3) * 0.7);
      dummy.scale.setScalar(0.6 + (i % 3) * 0.25);
      dummy.updateMatrix();
      particleMesh.setMatrixAt(i, dummy.matrix);
    }
    particleMesh.computeBoundingSphere();
    scene.add(particleMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 220);
      const h = Math.max(container.clientHeight, 130);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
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
      const motionScale = calm ? 0.35 : 1.0;

      if (robotRig) {
        updateRobotMascot(robotRig, elapsed, dt, {
          mood: curMood,
          isRealAudioPlaying: speaking,
          calmMode: calm,
        });
      }

      if (chickRig) {
        chickRig.root.position.y = Math.abs(Math.sin(elapsed * 2.2 * motionScale)) * 0.14;
        chickRig.leftWing.rotation.z = 0.2 + Math.sin(elapsed * 6 * motionScale) * 0.35;
        chickRig.rightWing.rotation.z = -0.2 - Math.sin(elapsed * 6 * motionScale) * 0.35;
        chickRig.headGroup.rotation.z = Math.sin(elapsed * 2 * motionScale) * 0.08;
      }

      if (squirrelRig) {
        squirrelRig.root.position.y = Math.sin(elapsed * 2.1 * motionScale) * 0.08;
        squirrelRig.tail.rotation.x = Math.sin(elapsed * 3.2 * motionScale) * 0.18;
        squirrelRig.headGroup.rotation.y = Math.sin(elapsed * 1.4 * motionScale) * 0.16;
      }

      if (starRig) {
        starRig.root.position.y = 0.1 + Math.sin(elapsed * 1.2 * motionScale) * 0.09;
        starRig.starBody.rotation.y = Math.sin(elapsed * 0.8 * motionScale) * 0.22;
      }

      animProps.forEach((p, idx) => {
        p.mesh.position.y = p.baseY + Math.sin(elapsed * p.speed * motionScale + idx) * 0.14 * motionScale;
        if (p.spin) {
          p.mesh.rotation.z += dt * 0.75 * motionScale;
          if (worldId === 'lab' || worldId === 'smart') {
            p.mesh.rotation.y += dt * 0.9 * motionScale;
          }
        }
      });

      particleMesh.rotation.y = Math.sin(elapsed * 0.2 * motionScale) * 0.1;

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
