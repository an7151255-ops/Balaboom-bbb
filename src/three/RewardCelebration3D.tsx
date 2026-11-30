import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { WorldId } from '../types';
import { createRobotMascot, updateRobotMascot } from './robotMascot';
import {
  createRenderer,
  detectSoftwareWebGL,
  disposeHierarchy,
  scheduleNextFrame,
} from './webglUtils';

interface RewardCelebration3DProps {
  worldId: WorldId;
  isRealAudioPlaying: boolean;
  calmMode: boolean;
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

function buildGoldenTrophy(goldMat: THREE.Material, baseMat: THREE.Material): THREE.Group {
  const group = new THREE.Group();

  const points = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.48, 0.0),
    new THREE.Vector2(0.45, 0.18),
    new THREE.Vector2(0.16, 0.35),
    new THREE.Vector2(0.15, 0.65),
    new THREE.Vector2(0.54, 1.05),
    new THREE.Vector2(0.62, 1.55),
    new THREE.Vector2(0.54, 1.55),
    new THREE.Vector2(0.44, 1.08),
    new THREE.Vector2(0.01, 0.92),
  ];
  const cupGeo = new THREE.LatheGeometry(points, 28);
  const cup = new THREE.Mesh(cupGeo, goldMat);
  cup.castShadow = true;
  group.add(cup);

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.25, 24), baseMat);
  plinth.position.y = -0.12;
  group.add(plinth);

  [-1, 1].forEach((side) => {
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.05, 10, 20, Math.PI),
      goldMat
    );
    handle.rotation.z = side * (Math.PI / 2);
    handle.position.set(side * 0.56, 1.24, 0);
    group.add(handle);
  });

  return group;
}

export const RewardCelebration3D: React.FC<RewardCelebration3DProps> = ({
  worldId,
  isRealAudioPlaying,
  calmMode,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ isRealAudioPlaying, calmMode });

  useEffect(() => {
    stateRef.current = { isRealAudioPlaying, calmMode };
  }, [isRealAudioPlaying, calmMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isInclusive = worldId === 'inclusive';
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
    scene.background = new THREE.Color(isInclusive ? 0x0f766e : 0x1e1b4b);
    scene.fog = new THREE.FogExp2(isInclusive ? 0x0f766e : 0x1e1b4b, 0.025);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.set(0, 1.9, 8.6);
    camera.lookAt(0, 1.15, 0);

    const hemi = new THREE.HemisphereLight(0xfef9c3, 0x312e81, 1.1);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfffbeb, 1.85);
    sun.position.set(6, 10, 8);
    scene.add(sun);

    const rim = new THREE.DirectionalLight(0x38bdf8, 0.9);
    rim.position.set(-6, 5, -4);
    scene.add(rim);

    // Rich Metallic Gold & Pedestal Materials
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xfacc15,
      emissive: 0xd97706,
      emissiveIntensity: 0.22,
      metalness: 0.72,
      roughness: 0.22,
      clearcoat: 0.75,
    });
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.45,
      metalness: 0.3,
    });

    // 1. Huge Golden 3D Star (center-top focal crown)
    const bigStarShape = createStarShape(1.15, 0.56);
    const bigStarGeo = new THREE.ExtrudeGeometry(bigStarShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.08,
      bevelSegments: 3,
    });
    bigStarGeo.center();
    const bigStar = new THREE.Mesh(bigStarGeo, goldMat);
    bigStar.position.set(0, 2.35, -0.35);
    scene.add(bigStar);

    // 2. Golden 3D Trophy (left)
    const trophy = buildGoldenTrophy(goldMat, baseMat);
    trophy.position.set(-2.35, -0.25, 0.25);
    trophy.scale.setScalar(1.05);
    scene.add(trophy);

    // 3. Happy Dancing 3D Robot Mascot (right)
    const robot = createRobotMascot();
    robot.root.position.set(2.25, -0.2, 0.35);
    robot.root.rotation.y = -0.25;
    robot.root.scale.setScalar(1.1);
    scene.add(robot.root);

    // 4. Instanced Exploding Sparkling 3D Stars (48 stars)
    const starBurstCount = 48;
    const smallStarGeo = new THREE.OctahedronGeometry(0.16, 0);
    const smallStarMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfacc15,
      emissiveIntensity: 0.65,
      roughness: 0.2,
    });
    const starInstanced = new THREE.InstancedMesh(smallStarGeo, smallStarMat, starBurstCount);

    const starOrigins: { angle: number; speed: number; ySpeed: number; phase: number; color: THREE.Color }[] = [];
    const palette = [0xfdd835, 0x38bdf8, 0xf43f5e, 0x4ade80, 0xa855f7, 0xfb8c00];
    for (let i = 0; i < starBurstCount; i++) {
      const col = new THREE.Color(palette[i % palette.length]);
      starInstanced.setColorAt(i, col);
      starOrigins.push({
        angle: (i / starBurstCount) * Math.PI * 2 + (i % 5) * 0.2,
        speed: 1.6 + (i % 4) * 0.55,
        ySpeed: 0.6 + (i % 3) * 0.35,
        phase: (i * 0.37) % 3.5,
        color: col,
      });
    }
    if (starInstanced.instanceColor) starInstanced.instanceColor.needsUpdate = true;
    scene.add(starInstanced);

    // 5. Instanced Floating Rainbow Particles (60 particles)
    const particleCount = 60;
    const particleGeo = new THREE.SphereGeometry(0.085, 8, 8);
    const particleMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 0.35,
      roughness: 0.3,
    });
    const rainbowParticles = new THREE.InstancedMesh(particleGeo, particleMat, particleCount);
    const particleData: { x: number; baseY: number; z: number; speed: number; phase: number }[] = [];
    for (let i = 0; i < particleCount; i++) {
      rainbowParticles.setColorAt(i, new THREE.Color(palette[i % palette.length]));
      particleData.push({
        x: ((i % 12) - 5.5) * 1.15,
        baseY: -1.5 + (i % 5) * 0.9,
        z: -2.2 + (i % 4) * 0.85,
        speed: 0.45 + (i % 4) * 0.18,
        phase: i * 0.45,
      });
    }
    if (rainbowParticles.instanceColor) rainbowParticles.instanceColor.needsUpdate = true;
    scene.add(rainbowParticles);

    const dummy = new THREE.Object3D();
    // Initial matrix pass before bounding sphere
    for (let i = 0; i < starBurstCount; i++) {
      dummy.position.set(0, 1.8, 0);
      dummy.updateMatrix();
      starInstanced.setMatrixAt(i, dummy.matrix);
    }
    starInstanced.computeBoundingSphere();

    for (let i = 0; i < particleCount; i++) {
      const p = particleData[i];
      dummy.position.set(p.x, p.baseY, p.z);
      dummy.updateMatrix();
      rainbowParticles.setMatrixAt(i, dummy.matrix);
    }
    rainbowParticles.computeBoundingSphere();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 260);
      const h = Math.max(container.clientHeight, 240);
      camera.aspect = w / h;
      if (w < 640) {
        camera.fov = 52;
        trophy.position.set(-1.6, -0.3, 0.15);
        robot.root.position.set(1.6, -0.25, 0.25);
      } else {
        camera.fov = 42;
        trophy.position.set(-2.35, -0.25, 0.25);
        robot.root.position.set(2.25, -0.2, 0.35);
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
      const calm = stateRef.current.calmMode || isInclusive;
      const motionScale = calm ? 0.38 : 1.0;

      // Dancing mascot
      updateRobotMascot(robot, elapsed, dt, {
        mood: 'celebrate',
        isRealAudioPlaying: stateRef.current.isRealAudioPlaying,
        calmMode: calm,
      });

      // Giant Golden 3D Star spin + gentle float
      bigStar.rotation.y += dt * 1.15 * motionScale;
      bigStar.position.y = 2.35 + Math.sin(elapsed * 2.1 * motionScale) * 0.16;

      // Golden Trophy gentle celebratory sway
      trophy.rotation.y = Math.sin(elapsed * 1.4 * motionScale) * 0.25;
      trophy.position.y = -0.25 + Math.abs(Math.sin(elapsed * 1.9 * motionScale)) * 0.12;

      // Exploding sparkling stars outward loop (smooth, never flashing)
      for (let i = 0; i < starBurstCount; i++) {
        const s = starOrigins[i];
        const cycle = ((elapsed * 0.55 * motionScale + s.phase) % 3.2) / 3.2; // 0..1
        const radius = 0.6 + cycle * 4.8;
        dummy.position.set(
          Math.cos(s.angle) * radius,
          1.7 + Math.sin(cycle * Math.PI) * 1.9 * s.ySpeed - cycle * 0.8,
          Math.sin(s.angle) * (radius * 0.45) - 0.5
        );
        const scale = Math.sin(cycle * Math.PI) * 1.15;
        dummy.scale.setScalar(Math.max(0.05, scale));
        dummy.rotation.set(elapsed * 1.4 * motionScale, elapsed * 1.8 * motionScale, 0);
        dummy.updateMatrix();
        starInstanced.setMatrixAt(i, dummy.matrix);
      }
      starInstanced.instanceMatrix.needsUpdate = true;

      // Floating rainbow particles
      for (let i = 0; i < particleCount; i++) {
        const p = particleData[i];
        const y = ((p.baseY + elapsed * p.speed * motionScale + 2.5) % 6.0) - 1.5;
        dummy.position.set(
          p.x + Math.sin(elapsed * 0.9 * motionScale + p.phase) * 0.25,
          y,
          p.z
        );
        dummy.scale.setScalar(0.75 + Math.sin(elapsed * 1.8 * motionScale + p.phase) * 0.22);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        rainbowParticles.setMatrixAt(i, dummy.matrix);
      }
      rainbowParticles.instanceMatrix.needsUpdate = true;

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

  return <div ref={mountRef} className="w-full h-full" />;
};
