import * as THREE from 'three';

export function createStarShape(outerRadius: number, innerRadius: number): THREE.Shape {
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

export interface SmartChickRig {
  root: THREE.Group;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  headGroup: THREE.Group;
}

export function buildSmartChickCharacter(): SmartChickRig {
  const root = new THREE.Group();
  const yellowMat = new THREE.MeshPhysicalMaterial({
    color: 0xfdd835,
    roughness: 0.3,
    clearcoat: 0.45,
  });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.5 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xfb8c00, roughness: 0.38 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const capBlue = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.45,
    roughness: 0.28,
  });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 20), yellowMat);
  body.scale.set(1.0, 1.05, 0.95);
  body.position.y = 0.68;
  body.castShadow = true;
  root.add(body);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.46, 18, 16), bellyMat);
  belly.scale.set(0.95, 0.9, 0.55);
  belly.position.set(0, 0.62, 0.34);
  root.add(belly);

  [-0.22, 0.22].forEach((fx) => {
    const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.16, 6, 10), orangeMat);
    foot.rotation.x = Math.PI / 2;
    foot.position.set(fx, 0.08, 0.1);
    root.add(foot);
  });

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

export interface SquirrelRig {
  root: THREE.Group;
  tail: THREE.Group;
  headGroup: THREE.Group;
}

export function buildSquirrelCharacter(): SquirrelRig {
  const root = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.62 });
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
  head.castShadow = true;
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

export interface FriendlyStarRig {
  root: THREE.Group;
  starBody: THREE.Mesh;
}

export function buildFriendlyStarCharacter(): FriendlyStarRig {
  const root = new THREE.Group();
  const starShape = createStarShape(0.75, 0.4);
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
    emissiveIntensity: 0.22,
    roughness: 0.26,
    clearcoat: 0.75,
  });

  const starBody = new THREE.Mesh(starGeo, starMat);
  starBody.position.y = 0.95;
  starBody.castShadow = true;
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
