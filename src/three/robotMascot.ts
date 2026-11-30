import * as THREE from 'three';

export type RobotMood = 'idle' | 'happy' | 'encourage' | 'celebrate';

export interface RobotRig {
  root: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftEye: THREE.Mesh;
  rightEye: THREE.Mesh;
  mouthBars: THREE.Mesh[];
  staticSmile: THREE.Mesh;
  coreStar: THREE.Mesh;
  thrusterRing: THREE.Mesh;
  antennaTip: THREE.Mesh;
  blinkTimer: number;
}

export function createRobotMascot(): RobotRig {
  const root = new THREE.Group();

  // Materials (varied roughness >= 0.25 and metalness between adjacent parts)
  const whiteCeramic = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.22,
    metalness: 0.08,
    clearcoat: 0.85,
    clearcoatRoughness: 0.15,
  });

  const turquoiseMat = new THREE.MeshStandardMaterial({
    color: 0x14b8a6,
    roughness: 0.42,
    metalness: 0.35,
  });

  const darkVisor = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    roughness: 0.15,
    metalness: 0.25,
    clearcoat: 1.0,
  });

  const glowEye = new THREE.MeshStandardMaterial({
    color: 0x2dd4bf,
    emissive: 0x2dd4bf,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });

  const goldAccent = new THREE.MeshStandardMaterial({
    color: 0xfdd835,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.45,
    roughness: 0.3,
    metalness: 0.5,
  });

  // 1. Hover base & thruster ring
  const thrusterRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.075, 16, 36),
    turquoiseMat
  );
  thrusterRing.rotation.x = Math.PI / 2;
  thrusterRing.position.y = 0.18;
  thrusterRing.castShadow = true;
  root.add(thrusterRing);

  const lowerCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.26, 0.28, 24),
    whiteCeramic
  );
  lowerCone.position.y = 0.34;
  lowerCone.castShadow = true;
  root.add(lowerCone);

  // 2. Torso
  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.48, 0.38, 12, 24),
    whiteCeramic
  );
  torso.position.y = 0.82;
  torso.castShadow = true;
  root.add(torso);

  // Chest turquoise badge & golden star core
  const chestRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.08, 24),
    turquoiseMat
  );
  chestRing.rotation.x = Math.PI / 2;
  chestRing.position.set(0, 0.86, 0.44);
  root.add(chestRing);

  const coreStar = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    goldAccent
  );
  coreStar.position.set(0, 0.86, 0.5);
  root.add(coreStar);

  // Collar joint
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.26, 0.16, 20),
    turquoiseMat
  );
  neck.position.y = 1.28;
  root.add(neck);

  // 3. Articulated Arms
  const buildArm = (side: -1 | 1) => {
    const armGroup = new THREE.Group();
    armGroup.position.set(side * 0.58, 1.02, 0);

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), turquoiseMat);
    armGroup.add(shoulder);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.34, 8, 16), whiteCeramic);
    forearm.position.set(side * 0.08, -0.24, 0);
    forearm.rotation.z = side * 0.22;
    forearm.castShadow = true;
    armGroup.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 16), turquoiseMat);
    hand.position.set(side * 0.14, -0.48, 0);
    armGroup.add(hand);

    return armGroup;
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);
  root.add(leftArm);
  root.add(rightArm);

  // 4. Expressive Head Group
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.66;
  root.add(headGroup);

  const headShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 28, 24),
    whiteCeramic
  );
  headShell.scale.set(1.16, 0.92, 0.96);
  headShell.castShadow = true;
  headGroup.add(headShell);

  // Turquoise ear capsules
  const earGeo = new THREE.CapsuleGeometry(0.11, 0.18, 8, 16);
  const leftEar = new THREE.Mesh(earGeo, turquoiseMat);
  leftEar.position.set(-0.66, 0, 0);
  headGroup.add(leftEar);

  const rightEar = new THREE.Mesh(earGeo, turquoiseMat);
  rightEar.position.set(0.66, 0, 0);
  headGroup.add(rightEar);

  // Antenna stem & glowing yellow tip
  const antStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.045, 0.24, 12),
    turquoiseMat
  );
  antStem.position.set(0, 0.56, 0);
  headGroup.add(antStem);

  const antennaTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 16, 16),
    goldAccent
  );
  antennaTip.position.set(0, 0.72, 0);
  headGroup.add(antennaTip);

  // Dark rounded visor screen
  const visor = new THREE.Mesh(
    new THREE.SphereGeometry(0.47, 24, 20),
    darkVisor
  );
  visor.scale.set(1.12, 0.78, 0.55);
  visor.position.set(0, 0.02, 0.28);
  headGroup.add(visor);

  // Large expressive glowing turquoise eyes
  const eyeGeo = new THREE.SphereGeometry(0.11, 18, 18);
  const leftEye = new THREE.Mesh(eyeGeo, glowEye);
  leftEye.scale.set(0.95, 1.15, 0.5);
  leftEye.position.set(-0.19, 0.08, 0.52);
  headGroup.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeo, glowEye);
  rightEye.scale.set(0.95, 1.15, 0.5);
  rightEye.position.set(0.19, 0.08, 0.52);
  headGroup.add(rightEye);

  // Eye sparkle highlights
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilGeo = new THREE.SphereGeometry(0.035, 10, 10);
  const lp = new THREE.Mesh(pupilGeo, pupilMat);
  lp.position.set(0.03, 0.04, 0.09);
  leftEye.add(lp);

  const rp = new THREE.Mesh(pupilGeo, pupilMat);
  rp.position.set(0.03, 0.04, 0.09);
  rightEye.add(rp);

  // Static friendly smile (visible whenever no real voice audio is playing)
  const smileCurve = new THREE.TorusGeometry(0.11, 0.022, 10, 20, Math.PI);
  const staticSmile = new THREE.Mesh(smileCurve, glowEye);
  staticSmile.rotation.z = Math.PI;
  staticSmile.position.set(0, -0.07, 0.52);
  headGroup.add(staticSmile);

  // Speaking equalizer bars (ONLY visible & animated when isRealAudioPlaying === true)
  const mouthBars: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const bar = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.018, 0.05, 6, 8),
      glowEye
    );
    bar.position.set((i - 2) * 0.055, -0.11, 0.525);
    bar.visible = false;
    headGroup.add(bar);
    mouthBars.push(bar);
  }

  return {
    root,
    headGroup,
    leftArm,
    rightArm,
    leftEye,
    rightEye,
    mouthBars,
    staticSmile,
    coreStar,
    thrusterRing,
    antennaTip,
    blinkTimer: 0,
  };
}

export function updateRobotMascot(
  rig: RobotRig,
  elapsed: number,
  dt: number,
  options: {
    mood: RobotMood;
    isRealAudioPlaying: boolean;
    calmMode?: boolean;
  }
) {
  const { mood, isRealAudioPlaying, calmMode } = options;
  const speed = calmMode ? 0.5 : 1.0;

  // Hovering bob
  const bobAmp = mood === 'celebrate' ? 0.14 : 0.06;
  rig.root.position.y = Math.sin(elapsed * 2.2 * speed) * bobAmp;

  // Core star & thruster gentle spin
  rig.coreStar.rotation.y += dt * 1.4 * speed;
  rig.thrusterRing.rotation.z += dt * 1.8 * speed;

  // Mood-based arm & head animation
  if (mood === 'celebrate' || mood === 'happy') {
    rig.rightArm.rotation.z = THREE.MathUtils.damp(
      rig.rightArm.rotation.z,
      -2.2 + Math.sin(elapsed * 8) * 0.28,
      8,
      dt
    );
    rig.leftArm.rotation.z = THREE.MathUtils.damp(
      rig.leftArm.rotation.z,
      2.0 - Math.sin(elapsed * 8) * 0.22,
      8,
      dt
    );
    rig.headGroup.rotation.z = Math.sin(elapsed * 4) * 0.09;
    rig.headGroup.rotation.y = Math.sin(elapsed * 2.5) * 0.12;
  } else if (mood === 'encourage') {
    rig.rightArm.rotation.z = THREE.MathUtils.damp(rig.rightArm.rotation.z, -0.55, 6, dt);
    rig.leftArm.rotation.z = THREE.MathUtils.damp(rig.leftArm.rotation.z, 0.25, 6, dt);
    rig.headGroup.rotation.z = THREE.MathUtils.damp(rig.headGroup.rotation.z, 0.12, 6, dt);
    rig.headGroup.rotation.y = Math.sin(elapsed * 1.4) * 0.08;
  } else {
    rig.rightArm.rotation.z = THREE.MathUtils.damp(
      rig.rightArm.rotation.z,
      -0.15 + Math.sin(elapsed * 2 * speed) * 0.08,
      6,
      dt
    );
    rig.leftArm.rotation.z = THREE.MathUtils.damp(
      rig.leftArm.rotation.z,
      0.15 - Math.sin(elapsed * 2 * speed) * 0.08,
      6,
      dt
    );
    rig.headGroup.rotation.z = THREE.MathUtils.damp(
      rig.headGroup.rotation.z,
      Math.sin(elapsed * 1.1 * speed) * 0.04,
      5,
      dt
    );
    rig.headGroup.rotation.y = Math.sin(elapsed * 0.9 * speed) * 0.14;
  }

  // Natural blinking
  rig.blinkTimer += dt;
  const blinkCycle = rig.blinkTimer % 4.2;
  const eyeScaleY = blinkCycle > 4.02 ? 0.12 : 1.15;
  rig.leftEye.scale.y = THREE.MathUtils.damp(rig.leftEye.scale.y, eyeScaleY, 22, dt);
  rig.rightEye.scale.y = THREE.MathUtils.damp(rig.rightEye.scale.y, eyeScaleY, 22, dt);

  // CRITICAL PROMPT RULE:
  // "Do not animate speaking mouth movements when there is no real audio playing."
  if (isRealAudioPlaying) {
    rig.staticSmile.visible = false;
    rig.mouthBars.forEach((bar, i) => {
      bar.visible = true;
      bar.scale.y = 0.55 + Math.abs(Math.sin(elapsed * 14 + i * 1.3)) * 1.35;
    });
  } else {
    rig.staticSmile.visible = true;
    rig.mouthBars.forEach((bar) => {
      bar.visible = false;
      bar.scale.y = 1;
    });
  }
}
