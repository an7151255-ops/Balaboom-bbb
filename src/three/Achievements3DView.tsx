import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ProgressState } from '../types';
import { createRobotMascot, updateRobotMascot } from './robotMascot';
import { createRenderer, detectSoftwareWebGL, disposeHierarchy, scheduleNextFrame } from './webglUtils';

interface Achievements3DViewProps {
  progress: ProgressState;
  isRealAudioPlaying: boolean;
  calmMode: boolean;
}

export const Achievements3DView: React.FC<Achievements3DViewProps> = ({
  progress,
  isRealAudioPlaying,
  calmMode,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ progress, isRealAudioPlaying, calmMode });

  useEffect(() => {
    stateRef.current = { progress, isRealAudioPlaying, calmMode };
  }, [progress, isRealAudioPlaying, calmMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createRenderer(isSoftwareGl);
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 300);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);
    scene.fog = new THREE.FogExp2(0x0f172a, 0.025);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.set(0, 4.2, 9.8);
    camera.lookAt(0, 0.8, 0);

    const hemi = new THREE.HemisphereLight(0x99f6e4, 0x312e81, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfef3c7, 1.7);
    keyLight.position.set(6, 10, 7);
    keyLight.castShadow = !isSoftwareGl;
    scene.add(keyLight);

    // Central Magical Garden Island
    const gardenGroup = new THREE.Group();
    const meadow = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 2.7, 0.6, 32),
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.7 })
    );
    meadow.position.y = -0.3;
    meadow.receiveShadow = true;
    gardenGroup.add(meadow);

    const soilRim = new THREE.Mesh(
      new THREE.CylinderGeometry(2.7, 1.9, 0.8, 24),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 })
    );
    soilRim.position.y = -0.95;
    gardenGroup.add(soilRim);
    scene.add(gardenGroup);

    // Celebrating Robot Mascot
    const robot = createRobotMascot();
    robot.root.scale.setScalar(0.9);
    robot.root.position.set(0, 0, 0.2);
    scene.add(robot.root);

    // Growing Magical Garden Flowers (based on progress.gardenPlants)
    const plantCount = Math.max(1, stateRef.current.progress.gardenPlants);
    const flowerPalette = [0xfdd835, 0xfb8c00, 0x38bdf8, 0xf43f5e, 0xa855f7, 0x2dd4bf];
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 });

    for (let i = 0; i < plantCount; i++) {
      const angle = (i / Math.max(plantCount, 6)) * Math.PI * 2 + 0.3;
      const rad = 1.45 + (i % 3) * 0.45;
      const fGroup = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.45, 8), stemMat);
      stem.position.y = 0.22;
      fGroup.add(stem);

      const petalMat = new THREE.MeshStandardMaterial({
        color: flowerPalette[i % flowerPalette.length],
        emissive: flowerPalette[i % flowerPalette.length],
        emissiveIntensity: 0.2,
        roughness: 0.35,
      });
      const blossom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), petalMat);
      blossom.position.y = 0.48;
      fGroup.add(blossom);

      fGroup.position.set(Math.cos(angle) * rad, 0, Math.sin(angle) * rad);
      gardenGroup.add(fGroup);
    }

    // Orbiting Unlockable Planets
    const planetDefs = [
      { id: 'earth-spark', radius: 0.48, dist: 4.5, y: 1.8, color: 0x38bdf8, speed: 0.35 },
      { id: 'aqua-sphere', radius: 0.42, dist: 5.2, y: 2.3, color: 0x2dd4bf, speed: 0.28 },
      { id: 'prism-ring', radius: 0.5, dist: 5.8, y: 1.4, color: 0xfb8c00, speed: 0.22 },
      { id: 'flora-orb', radius: 0.46, dist: 6.4, y: 2.6, color: 0x43a047, speed: 0.19 },
      { id: 'robo-star', radius: 0.54, dist: 7.0, y: 1.9, color: 0x8e44ad, speed: 0.16 },
    ];

    const planetMeshes: { mesh: THREE.Group; dist: number; y: number; speed: number; offset: number }[] = [];
    planetDefs.forEach((pd, idx) => {
      const unlocked = stateRef.current.progress.unlockedPlanets.includes(pd.id);
      const pGroup = new THREE.Group();
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(pd.radius, 20, 20),
        new THREE.MeshStandardMaterial({
          color: unlocked ? pd.color : 0x334155,
          emissive: unlocked ? pd.color : 0x000000,
          emissiveIntensity: unlocked ? 0.25 : 0,
          roughness: unlocked ? 0.35 : 0.9,
          metalness: unlocked ? 0.3 : 0.1,
        })
      );
      pGroup.add(sphere);

      if (pd.id === 'prism-ring' && unlocked) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(pd.radius * 1.5, 0.06, 10, 28),
          new THREE.MeshStandardMaterial({ color: 0xfdd835, roughness: 0.3 })
        );
        ring.rotation.x = 1.1;
        pGroup.add(ring);
      }

      scene.add(pGroup);
      planetMeshes.push({ mesh: pGroup, dist: pd.dist, y: pd.y, speed: pd.speed, offset: idx * 1.3 });
    });

    // Instanced Achievement Stars
    const starDisplayCount = Math.min(Math.max(stateRef.current.progress.starsCount, 6), 40);
    const starMesh = new THREE.InstancedMesh(
      new THREE.OctahedronGeometry(0.16, 0),
      new THREE.MeshStandardMaterial({ color: 0xfdd835, emissive: 0xf59e0b, emissiveIntensity: 0.65 }),
      starDisplayCount
    );
    const dummy = new THREE.Object3D();
    for (let i = 0; i < starDisplayCount; i++) {
      const a = (i / starDisplayCount) * Math.PI * 2;
      const r = 3.8 + (i % 4) * 1.2;
      dummy.position.set(Math.cos(a) * r, 0.8 + (i % 5) * 0.65, Math.sin(a) * r - 1.5);
      dummy.updateMatrix();
      starMesh.setMatrixAt(i, dummy.matrix);
    }
    starMesh.computeBoundingSphere();
    scene.add(starMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let timerId = 0;
    let isRaf = true;
    let disposed = false;

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 240);
      const h = Math.max(container.clientHeight, 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const motionScale = stateRef.current.calmMode ? 0.35 : 1.0;

      updateRobotMascot(robot, elapsed, dt, {
        mood: 'celebrate',
        isRealAudioPlaying: stateRef.current.isRealAudioPlaying,
        calmMode: stateRef.current.calmMode,
      });

      gardenGroup.rotation.y += dt * 0.14 * motionScale;
      starMesh.rotation.y -= dt * 0.08 * motionScale;

      planetMeshes.forEach((p) => {
        const angle = elapsed * p.speed * motionScale + p.offset;
        p.mesh.position.set(
          Math.cos(angle) * p.dist,
          p.y + Math.sin(elapsed + p.offset) * 0.18,
          Math.sin(angle) * p.dist - 1.0
        );
        p.mesh.rotation.y += dt * 0.4;
      });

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
  }, [progress.gardenPlants, progress.starsCount, progress.unlockedPlanets.length]);

  return <div ref={mountRef} className="w-full h-full" />;
};
