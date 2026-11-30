import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createRobotMascot, RobotMood, updateRobotMascot } from './robotMascot';
import { detectSoftwareWebGL, disposeHierarchy, scheduleNextFrame } from './webglUtils';

interface RobotMascotCanvasProps {
  mood: RobotMood;
  isRealAudioPlaying: boolean;
  calmMode?: boolean;
  className?: string;
}

export const RobotMascotCanvas: React.FC<RobotMascotCanvasProps> = ({
  mood,
  isRealAudioPlaying,
  calmMode = false,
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
    const alphaRenderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    alphaRenderer.outputColorSpace = THREE.SRGBColorSpace;
    alphaRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    alphaRenderer.toneMappingExposure = 1.12;
    alphaRenderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    alphaRenderer.shadowMap.enabled = !isSoftwareGl;
    alphaRenderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 140);
    const height = Math.max(container.clientHeight, 140);
    alphaRenderer.setSize(width, height);
    alphaRenderer.domElement.style.display = 'block';
    alphaRenderer.domElement.style.width = '100%';
    alphaRenderer.domElement.style.height = '100%';
    container.appendChild(alphaRenderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(alphaRenderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 30);
    camera.position.set(0, 1.14, 3.85);
    camera.lookAt(0, 1.04, 0);

    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x99f6e4, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.65);
    keyLight.position.set(3, 5, 4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.75);
    rimLight.position.set(-3, 2, -3);
    scene.add(rimLight);

    const robot = createRobotMascot();
    robot.root.rotation.y = 0.14;
    scene.add(robot.root);

    // Soft contact shadow disk underneath hovering robot
    const shadowGeo = new THREE.CircleGeometry(0.65, 24);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x0f766e,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = -0.05;
    scene.add(shadowDisc);

    if (!isSoftwareGl) {
      alphaRenderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let timerId = 0;
    let isRaf = true;
    let disposed = false;

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 120);
      const h = Math.max(container.clientHeight, 120);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      alphaRenderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      updateRobotMascot(robot, elapsed, dt, stateRef.current);
      alphaRenderer.render(scene, camera);
      scheduleNextFrame(isSoftwareGl, alphaRenderer, tick, (id, raf) => {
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
      alphaRenderer.dispose();
      if (alphaRenderer.domElement.parentNode === container) {
        container.removeChild(alphaRenderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className={`w-full h-full ${className}`} />;
};
