import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createRenderer, detectSoftwareWebGL, disposeHierarchy, scheduleNextFrame } from './webglUtils';

interface UniverseSceneProps {
  calmMode: boolean;
}

function buildFairytaleCastleIsland(): THREE.Group {
  const group = new THREE.Group();

  const rockMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.6 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45 });
  const pinkWallMat = new THREE.MeshStandardMaterial({ color: 0xfbcfe8, roughness: 0.45 });
  const spireBlueMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 });
  const spirePurpleMat = new THREE.MeshStandardMaterial({ color: 0x9333ea, roughness: 0.35 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.45 });

  // Floating island rock & lush top
  const cone = new THREE.Mesh(new THREE.ConeGeometry(2.1, 1.9, 10), rockMat);
  cone.rotation.x = Math.PI;
  cone.position.y = -0.95;
  group.add(cone);

  const grass = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.05, 0.36, 20), grassMat);
  grass.position.y = 0.08;
  group.add(grass);

  // Main castle keep
  const keep = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.25, 1.2), wallMat);
  keep.position.set(0, 0.85, 0);
  group.add(keep);

  const centerTower = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 1.85, 16), pinkWallMat);
  centerTower.position.set(0, 1.3, 0);
  group.add(centerTower);

  const centerRoof = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.95, 16), spireBlueMat);
  centerRoof.position.set(0, 2.65, 0);
  group.add(centerRoof);

  const centerTip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), goldMat);
  centerTip.position.set(0, 3.15, 0);
  group.add(centerTip);

  // Side turrets
  [
    { x: -0.92, z: 0.25, h: 1.45, mat: spirePurpleMat },
    { x: 0.92, z: 0.25, h: 1.45, mat: spirePurpleMat },
    { x: -0.68, z: -0.45, h: 1.65, mat: spireBlueMat },
    { x: 0.68, z: -0.45, h: 1.65, mat: spireBlueMat },
  ].forEach((t) => {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, t.h, 14), wallMat);
    body.position.set(t.x, 0.25 + t.h / 2, t.z);
    group.add(body);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.68, 14), t.mat);
    roof.position.set(t.x, 0.25 + t.h + 0.32, t.z);
    group.add(roof);
  });

  // Gate arch
  const gate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.5, 12),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 })
  );
  gate.rotation.x = Math.PI / 2;
  gate.position.set(0, 0.55, 0.42);
  group.add(gate);

  return group;
}

function buildSkyRocket(): THREE.Group {
  const rocket = new THREE.Group();

  const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.22, clearcoat: 0.6 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
    roughness: 0.12,
  });
  const flameMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xfacc15,
    emissiveIntensity: 0.85,
    roughness: 0.3,
  });

  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 1.05, 18), bodyMat);
  rocket.add(fuselage);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.285, 0.55, 18), redMat);
  nose.position.y = 0.78;
  rocket.add(nose);

  const porthole = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 14), glassMat);
  porthole.position.set(0, 0.15, 0.28);
  rocket.add(porthole);

  // Fins
  [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].forEach((ang) => {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.36), redMat);
    fin.position.set(Math.sin(ang) * 0.36, -0.34, Math.cos(ang) * 0.36);
    fin.rotation.y = ang;
    rocket.add(fin);
  });

  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.65, 14), flameMat);
  flame.rotation.x = Math.PI;
  flame.position.y = -0.8;
  flame.userData.isFlame = true;
  rocket.add(flame);

  rocket.rotation.z = -0.68;
  rocket.rotation.x = 0.18;
  return rocket;
}

export const UniverseScene: React.FC<UniverseSceneProps> = ({ calmMode }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef({ calmMode });

  useEffect(() => {
    propsRef.current = { calmMode };
  }, [calmMode]);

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
    const skyColor = new THREE.Color(0x4fc3f7);
    scene.background = skyColor;
    scene.fog = new THREE.FogExp2(0xbae6fd, 0.013);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 2.2, 13.5);
    camera.lookAt(0, 0.5, 0);

    // Bright sunny outdoor fairytale lighting
    const hemi = new THREE.HemisphereLight(0xf0f9ff, 0x4ade80, 1.05);
    scene.add(hemi);

    const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.65);
    sunLight.position.set(8, 14, 10);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.7);
    rimLight.position.set(-9, 5, -6);
    scene.add(rimLight);

    // Lush rolling green meadow hills along the bottom
    const meadowMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.75 });
    const deepMeadowMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.8 });
    const pathMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.88 });

    const backHillLeft = new THREE.Mesh(new THREE.SphereGeometry(11, 24, 18), deepMeadowMat);
    backHillLeft.scale.set(1.6, 0.42, 0.9);
    backHillLeft.position.set(-7.5, -5.1, -6.5);
    scene.add(backHillLeft);

    const backHillRight = new THREE.Mesh(new THREE.SphereGeometry(11, 24, 18), deepMeadowMat);
    backHillRight.scale.set(1.6, 0.44, 0.9);
    backHillRight.position.set(7.5, -5.2, -6.5);
    scene.add(backHillRight);

    const frontMeadow = new THREE.Mesh(new THREE.SphereGeometry(16, 28, 18), meadowMat);
    frontMeadow.scale.set(1.85, 0.34, 0.95);
    frontMeadow.position.set(0, -6.1, -1.5);
    frontMeadow.receiveShadow = true;
    scene.add(frontMeadow);

    // Winding garden path on the lower-left/center meadow
    const pathMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.85, 0.16, 20), pathMat);
    pathMesh.scale.set(1.3, 1, 2.2);
    pathMesh.position.set(-1.5, -2.55, 2.8);
    pathMesh.rotation.y = 0.25;
    scene.add(pathMesh);

    // Wooden picket fence on lower-right meadow
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.8 });
    const fenceGroup = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.85, 0.12), fenceMat);
      post.position.set(3.2 + i * 0.72, -2.1, 3.8 - i * 0.12);
      fenceGroup.add(post);
    }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 0.08), fenceMat);
    rail.position.set(5.0, -1.95, 3.5);
    rail.rotation.y = 0.16;
    fenceGroup.add(rail);
    scene.add(fenceGroup);

    // Fluffy White 3D Clouds
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
    const clouds: { group: THREE.Group; baseX: number; speed: number }[] = [];
    const cloudConfigs: [number, number, number, number][] = [
      [-8.5, 4.4, -7.5, 1.15],
      [-2.5, 5.2, -10.5, 0.95],
      [3.8, 5.4, -10.0, 1.05],
      [8.8, 4.1, -8.0, 1.1],
    ];
    cloudConfigs.forEach(([cx, cy, cz, sc], idx) => {
      const cGroup = new THREE.Group();
      const s1 = new THREE.Mesh(new THREE.SphereGeometry(1.15, 14, 14), cloudMat);
      const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.85, 14, 14), cloudMat);
      s2.position.set(0.95, -0.18, 0.1);
      const s3 = new THREE.Mesh(new THREE.SphereGeometry(0.8, 14, 14), cloudMat);
      s3.position.set(-0.95, -0.22, 0.1);
      cGroup.add(s1, s2, s3);
      cGroup.scale.setScalar(sc);
      cGroup.position.set(cx, cy, cz);
      scene.add(cGroup);
      clouds.push({ group: cGroup, baseX: cx, speed: 0.15 + idx * 0.04 });
    });

    // Floating Fairytale Castle Island (right horizon)
    const castleIsland = buildFairytaleCastleIsland();
    castleIsland.position.set(6.7, 0.7, -5.8);
    castleIsland.scale.setScalar(0.92);
    scene.add(castleIsland);

    // Small companion floating tree island next to castle
    const miniTreeIsland = new THREE.Group();
    const miniRock = new THREE.Mesh(
      new THREE.ConeGeometry(0.85, 0.9, 8),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 })
    );
    miniRock.rotation.x = Math.PI;
    miniRock.position.y = -0.45;
    const miniTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 0.85, 0.2, 14),
      meadowMat
    );
    const miniTrunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.14, 0.55, 8),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 })
    );
    miniTrunk.position.y = 0.35;
    const miniCrown = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 })
    );
    miniCrown.position.y = 0.78;
    miniTreeIsland.add(miniRock, miniTop, miniTrunk, miniCrown);
    miniTreeIsland.position.set(9.6, 1.5, -7.4);
    scene.add(miniTreeIsland);

    // Soaring Red-and-White Rocket (upper-right sky)
    const rocket = buildSkyRocket();
    rocket.position.set(6.4, 4.3, -4.4);
    rocket.scale.setScalar(0.95);
    scene.add(rocket);

    // Instanced golden stars & meadow flowers (>20 items grouped via InstancedMesh)
    const starCount = 26;
    const starGeo = new THREE.OctahedronGeometry(0.14, 0);
    const starMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfacc15,
      emissiveIntensity: 0.55,
      roughness: 0.25,
    });
    const skyStars = new THREE.InstancedMesh(starGeo, starMat, starCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < starCount; i++) {
      dummy.position.set(
        -10 + ((i * 3.7) % 20),
        1.8 + ((i * 1.9) % 4.4),
        -7.5 - (i % 4)
      );
      dummy.scale.setScalar(0.65 + (i % 3) * 0.25);
      dummy.updateMatrix();
      skyStars.setMatrixAt(i, dummy.matrix);
    }
    skyStars.computeBoundingSphere();
    scene.add(skyStars);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 280);
      const h = Math.max(container.clientHeight, 280);
      camera.aspect = w / h;
      if (w < 640) {
        camera.fov = 56;
        castleIsland.position.set(3.2, 1.8, -6.5);
        rocket.position.set(2.9, 4.9, -4.5);
      } else if (w < 1024) {
        camera.fov = 48;
        castleIsland.position.set(5.4, 1.1, -6.0);
        rocket.position.set(5.2, 4.4, -4.4);
      } else {
        camera.fov = 42;
        castleIsland.position.set(6.7, 0.75, -5.8);
        rocket.position.set(6.3, 4.25, -4.4);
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
      const { calmMode: calm } = propsRef.current;

      const motionScale = calm ? 0.35 : 1.0;

      // Gentle hover float on castle, mini island, rocket, clouds
      castleIsland.position.y = 0.75 + Math.sin(elapsed * 0.75 * motionScale) * 0.14 * motionScale;
      miniTreeIsland.position.y = 1.5 + Math.cos(elapsed * 0.9 * motionScale) * 0.12 * motionScale;
      rocket.position.y = 4.25 + Math.sin(elapsed * 1.4 * motionScale) * 0.16 * motionScale;
      rocket.traverse((obj) => {
        if (obj.userData.isFlame) {
          obj.scale.y = 0.9 + Math.sin(elapsed * 14) * 0.18;
        }
      });

      clouds.forEach((c, idx) => {
        c.group.position.x = c.baseX + Math.sin(elapsed * c.speed * motionScale + idx) * 0.45;
      });

      skyStars.rotation.y = Math.sin(elapsed * 0.15) * 0.06;

      // Subtle camera breathing
      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        Math.sin(elapsed * 0.25 * motionScale) * 0.2,
        3,
        dt
      );
      camera.lookAt(0, 0.55, 0);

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
  }, []);

  return <div ref={mountRef} className="w-full h-full" />;
};
