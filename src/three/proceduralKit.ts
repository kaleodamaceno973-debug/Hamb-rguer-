import * as THREE from 'three';

export interface ProceduralTextures {
  bunTop: THREE.CanvasTexture;
  patty: THREE.CanvasTexture;
  cheese: THREE.CanvasTexture;
  lettuce: THREE.CanvasTexture;
  tomato: THREE.CanvasTexture;
  spark: THREE.CanvasTexture;
  smoke: THREE.CanvasTexture;
}

function createCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function makeTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.min(4, maxAnisotropy);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy = 2): ProceduralTextures {
  // 1. Brioche bun crust
  const [bunCanvas, bunCtx] = createCanvas(256);
  const bunGrad = bunCtx.createLinearGradient(0, 0, 0, 256);
  bunGrad.addColorStop(0, '#c87328');
  bunGrad.addColorStop(0.55, '#dd8d39');
  bunGrad.addColorStop(0.88, '#efb76e');
  bunGrad.addColorStop(1, '#9d4c16');
  bunCtx.fillStyle = bunGrad;
  bunCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 0.6 + Math.random() * 1.8;
    bunCtx.fillStyle = Math.random() > 0.5 ? 'rgba(92, 42, 12, 0.16)' : 'rgba(255, 215, 160, 0.14)';
    bunCtx.beginPath();
    bunCtx.arc(x, y, r, 0, Math.PI * 2);
    bunCtx.fill();
  }

  // 2. Smash patty Maillard crust
  const [pattyCanvas, pattyCtx] = createCanvas(256);
  pattyCtx.fillStyle = '#422014';
  pattyCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 1 + Math.random() * 3.5;
    const palette = ['#261009', '#5a2b1a', '#743b24', '#1b0b06', '#8d4d2c'];
    pattyCtx.fillStyle = palette[i % palette.length];
    pattyCtx.globalAlpha = 0.45 + Math.random() * 0.4;
    pattyCtx.beginPath();
    pattyCtx.arc(x, y, r, 0, Math.PI * 2);
    pattyCtx.fill();
  }
  pattyCtx.globalAlpha = 1;

  // 3. Cheddar melt
  const [cheeseCanvas, cheeseCtx] = createCanvas(128);
  const cGrad = cheeseCtx.createRadialGradient(64, 64, 8, 64, 64, 72);
  cGrad.addColorStop(0, '#ffc43d');
  cGrad.addColorStop(1, '#e8951c');
  cheeseCtx.fillStyle = cGrad;
  cheeseCtx.fillRect(0, 0, 128, 128);

  // 4. Crisp lettuce
  const [lettuceCanvas, lettuceCtx] = createCanvas(128);
  lettuceCtx.fillStyle = '#4f9c37';
  lettuceCtx.fillRect(0, 0, 128, 128);
  lettuceCtx.strokeStyle = '#9be068';
  lettuceCtx.lineWidth = 2;
  for (let i = 0; i < 18; i++) {
    lettuceCtx.beginPath();
    lettuceCtx.moveTo(64, 128);
    lettuceCtx.quadraticCurveTo(
      64 + (Math.random() - 0.5) * 60,
      64,
      Math.random() * 128,
      Math.random() * 40
    );
    lettuceCtx.stroke();
  }

  // 5. Tomato slice
  const [tomatoCanvas, tomatoCtx] = createCanvas(128);
  tomatoCtx.fillStyle = '#c92a2a';
  tomatoCtx.fillRect(0, 0, 128, 128);
  tomatoCtx.fillStyle = '#e8594a';
  tomatoCtx.beginPath();
  tomatoCtx.arc(64, 64, 48, 0, Math.PI * 2);
  tomatoCtx.fill();
  tomatoCtx.fillStyle = '#f8c36e';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    tomatoCtx.beginPath();
    tomatoCtx.ellipse(64 + Math.cos(a) * 28, 64 + Math.sin(a) * 28, 3, 1.5, a, 0, Math.PI * 2);
    tomatoCtx.fill();
  }

  // 6. Ember spark particle
  const [sparkCanvas, sparkCtx] = createCanvas(64);
  const sGrad = sparkCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
  sGrad.addColorStop(0, 'rgba(255, 240, 190, 1)');
  sGrad.addColorStop(0.35, 'rgba(232, 84, 30, 0.85)');
  sGrad.addColorStop(1, 'rgba(232, 84, 30, 0)');
  sparkCtx.fillStyle = sGrad;
  sparkCtx.fillRect(0, 0, 64, 64);

  // 7. Grill smoke puff
  const [smokeCanvas, smokeCtx] = createCanvas(128);
  const smGrad = smokeCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
  smGrad.addColorStop(0, 'rgba(244, 235, 221, 0.28)');
  smGrad.addColorStop(0.55, 'rgba(210, 196, 182, 0.12)');
  smGrad.addColorStop(1, 'rgba(20, 16, 16, 0)');
  smokeCtx.fillStyle = smGrad;
  smokeCtx.fillRect(0, 0, 128, 128);

  return {
    bunTop: makeTexture(bunCanvas, maxAnisotropy, true),
    patty: makeTexture(pattyCanvas, maxAnisotropy, true),
    cheese: makeTexture(cheeseCanvas, maxAnisotropy, true),
    lettuce: makeTexture(lettuceCanvas, maxAnisotropy, true),
    tomato: makeTexture(tomatoCanvas, maxAnisotropy, true),
    spark: makeTexture(sparkCanvas, 1, true),
    smoke: makeTexture(smokeCanvas, 1, true),
  };
}

export interface BurgerLayerRef {
  id: string;
  group: THREE.Group;
  targetY: number;
  startY: number;
  rotOffset: number;
}

export interface ProceduralBurgerRig {
  root: THREE.Group;
  layers: BurgerLayerRef[];
  dispose: () => void;
}

function createSmashPattyGeometry(radius: number, height: number, seedOffset: number): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(radius, radius * 1.04, height, 40, 3);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const dist = Math.hypot(x, z);
    if (dist > radius * 0.5) {
      const angle = Math.atan2(z, x);
      const lacy =
        Math.sin(angle * 7 + seedOffset) * 0.08 +
        Math.cos(angle * 13 - seedOffset * 1.3) * 0.05 +
        Math.sin(angle * 23 + seedOffset * 0.5) * 0.03;
      const factor = 1 + lacy * (dist / radius);
      pos.setX(i, x * factor);
      pos.setZ(i, z * factor);
      pos.setY(i, y + Math.sin(angle * 9 + seedOffset) * 0.015);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

function createMeltingCheeseGeometry(size: number): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(size, 0.045, size, 12, 1, 12);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    const edgeFactor = Math.max(0, (r - size * 0.36) / (size * 0.34));
    const droop = Math.pow(edgeFactor, 1.8) * 0.24;
    const wave = Math.sin(x * 4.5 + z * 3.2) * 0.014;
    pos.setY(i, y - droop + wave);
  }
  geo.computeVertexNormals();
  return geo;
}

function createLettuceGeometry(radius: number): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(radius, radius * 0.85, 0.04, 44, 2, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const angle = Math.atan2(z, x);
    const dist = Math.hypot(x, z) / radius;
    const ruffle = Math.sin(angle * 14) * 0.075 * dist + Math.cos(angle * 9) * 0.045 * dist;
    const radialWobble = 1 + Math.sin(angle * 11) * 0.08 * dist;
    pos.setX(i, x * radialWobble);
    pos.setZ(i, z * radialWobble);
    pos.setY(i, y + ruffle);
  }
  geo.computeVertexNormals();
  return geo;
}

function createBriocheTopGeometry(radius: number): THREE.BufferGeometry {
  const points: THREE.Vector2[] = [];
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    if (t < 0.78) {
      const a = (t / 0.78) * (Math.PI / 2);
      const r = Math.sin(a) * radius;
      const y = Math.cos(a) * (radius * 0.44);
      points.push(new THREE.Vector2(r, y));
    } else {
      const bt = (t - 0.78) / 0.22;
      const r = THREE.MathUtils.lerp(radius, radius * 0.96, bt);
      const y = THREE.MathUtils.lerp(0, -0.14, bt);
      points.push(new THREE.Vector2(r, y));
    }
  }
  points.push(new THREE.Vector2(0, -0.14));
  const geo = new THREE.LatheGeometry(points, 40);
  geo.computeVertexNormals();
  return geo;
}

export interface BurgerBuildConfig {
  patties?: number;
  pattyColor?: number;
  cheeseColor?: number;
  sauceColor?: number;
  includeLettuce?: boolean;
  includeTomato?: boolean;
  includeBacon?: boolean;
  lightweight?: boolean;
}

export function buildProceduralBurger(
  textures: ProceduralTextures,
  config: BurgerBuildConfig = {}
): ProceduralBurgerRig {
  const {
    patties = 2,
    pattyColor = 0xffffff,
    cheeseColor = 0xffffff,
    sauceColor = 0xe8541e,
    includeLettuce = true,
    includeTomato = true,
    includeBacon = true,
    lightweight = false,
  } = config;

  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Materials
  const bunMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.bunTop,
      roughness: 0.48,
      metalness: 0.02,
    })
  );
  const bunCutMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe6b97a,
      roughness: 0.85,
      metalness: 0,
    })
  );
  const pattyMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.patty,
      color: pattyColor,
      roughness: 0.56,
      metalness: 0.05,
    })
  );
  const cheeseMat = track(
    lightweight
      ? new THREE.MeshStandardMaterial({
          map: textures.cheese,
          color: cheeseColor,
          roughness: 0.25,
          metalness: 0.02,
        })
      : new THREE.MeshPhysicalMaterial({
          map: textures.cheese,
          color: cheeseColor,
          roughness: 0.22,
          metalness: 0.02,
          clearcoat: 0.65,
          clearcoatRoughness: 0.2,
        })
  );
  const lettuceMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.lettuce,
      roughness: 0.42,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
  );
  const tomatoMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.tomato,
      roughness: 0.25,
      metalness: 0.02,
    })
  );
  const pickleMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x4b772b,
      roughness: 0.35,
      metalness: 0.02,
    })
  );
  const onionMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x8d2b57,
      roughness: 0.38,
      metalness: 0.02,
    })
  );
  const baconMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x7c261b,
      roughness: 0.35,
      metalness: 0.04,
    })
  );
  const sauceMat = track(
    new THREE.MeshStandardMaterial({
      color: sauceColor,
      roughness: 0.18,
      metalness: 0.04,
    })
  );
  const sesameMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf7e6c4,
      roughness: 0.55,
      metalness: 0,
    })
  );

  const layers: BurgerLayerRef[] = [];
  let cursorY = -0.82;

  const pushLayer = (id: string, group: THREE.Group, heightStep: number, rotOffset = 0) => {
    group.position.y = cursorY;
    root.add(group);
    layers.push({
      id,
      group,
      targetY: cursorY,
      startY: cursorY + 3.2 + layers.length * 0.45,
      rotOffset,
    });
    cursorY += heightStep;
  };

  // 1. Bottom bun
  const bottomBunGroup = new THREE.Group();
  const bottomBunGeo = track(new THREE.CylinderGeometry(1.12, 1.04, 0.34, 36));
  const bottomBunMesh = new THREE.Mesh(bottomBunGeo, [bunMat, bunCutMat, bunMat]);
  bottomBunMesh.castShadow = true;
  bottomBunMesh.receiveShadow = true;
  bottomBunGroup.add(bottomBunMesh);
  pushLayer('bottom_bun', bottomBunGroup, 0.26);

  // 2. Patties + melting cheese
  for (let p = 0; p < patties; p++) {
    const pattyGroup = new THREE.Group();
    const pattyGeo = track(createSmashPattyGeometry(1.16, 0.21, p * 2.1 + 0.5));
    const pattyMesh = new THREE.Mesh(pattyGeo, pattyMat);
    pattyMesh.castShadow = true;
    pattyMesh.receiveShadow = true;
    pattyGroup.add(pattyMesh);
    pushLayer(`patty_${p + 1}`, pattyGroup, 0.14, p * 0.4);

    const cheeseGroup = new THREE.Group();
    const cheeseGeo = track(createMeltingCheeseGeometry(1.94));
    const cheeseMesh = new THREE.Mesh(cheeseGeo, cheeseMat);
    cheeseMesh.rotation.y = p % 2 === 0 ? 0.22 : 0.96;
    cheeseMesh.castShadow = true;
    cheeseGroup.add(cheeseMesh);
    pushLayer(`cheese_${p + 1}`, cheeseGroup, 0.14, p * 0.3);
  }

  // Optional crispy bacon strips
  if (includeBacon) {
    const baconGroup = new THREE.Group();
    const baconGeo = track(new THREE.BoxGeometry(1.72, 0.05, 0.32, 10, 1, 2));
    const bPos = baconGeo.attributes.position;
    for (let i = 0; i < bPos.count; i++) {
      const bx = bPos.getX(i);
      bPos.setY(i, bPos.getY(i) + Math.sin(bx * 4.5) * 0.032);
    }
    baconGeo.computeVertexNormals();

    for (let i = 0; i < 2; i++) {
      const strip = new THREE.Mesh(baconGeo, baconMat);
      strip.position.set(0, 0, i === 0 ? -0.26 : 0.26);
      strip.rotation.y = i === 0 ? 0.28 : -0.22;
      strip.castShadow = true;
      baconGroup.add(strip);
    }
    pushLayer('bacon', baconGroup, 0.09);
  }

  // 3. Lettuce
  if (includeLettuce) {
    const lettuceGroup = new THREE.Group();
    const lettuceGeo = track(createLettuceGeometry(1.22));
    const lettuceMesh = new THREE.Mesh(lettuceGeo, lettuceMat);
    lettuceMesh.castShadow = true;
    lettuceGroup.add(lettuceMesh);
    pushLayer('lettuce', lettuceGroup, 0.11);
  }

  // 4. Tomato + Pickles + Red Onion
  if (includeTomato) {
    const vegGroup = new THREE.Group();
    const tomatoGeo = track(new THREE.CylinderGeometry(0.56, 0.56, 0.08, 24));
    const t1 = new THREE.Mesh(tomatoGeo, tomatoMat);
    t1.position.set(-0.38, 0, 0.22);
    t1.rotation.z = 0.05;
    const t2 = new THREE.Mesh(tomatoGeo, tomatoMat);
    t2.position.set(0.36, 0.02, -0.24);
    t2.rotation.z = -0.04;
    vegGroup.add(t1, t2);

    const pickleGeo = track(new THREE.CylinderGeometry(0.26, 0.26, 0.045, 16));
    for (let i = 0; i < 3; i++) {
      const pk = new THREE.Mesh(pickleGeo, pickleMat);
      const a = (i / 3) * Math.PI * 2 + 0.4;
      pk.position.set(Math.cos(a) * 0.48, 0.06, Math.sin(a) * 0.48);
      vegGroup.add(pk);
    }

    const onionGeo = track(new THREE.TorusGeometry(0.42, 0.04, 8, 24));
    for (let i = 0; i < 2; i++) {
      const on = new THREE.Mesh(onionGeo, onionMat);
      on.rotation.x = Math.PI / 2;
      on.position.set(i === 0 ? -0.22 : 0.24, 0.085, i === 0 ? -0.18 : 0.16);
      vegGroup.add(on);
    }
    pushLayer('veggies', vegGroup, 0.14);
  }

  // 5. Ember Sauce ribbon
  const sauceGroup = new THREE.Group();
  const curvePts: THREE.Vector3[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const a = t * Math.PI * 4;
    const r = 0.2 + t * 0.62;
    curvePts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(t * Math.PI) * 0.03, Math.sin(a) * r));
  }
  const sauceCurve = new THREE.CatmullRomCurve3(curvePts);
  const sauceGeo = track(new THREE.TubeGeometry(sauceCurve, 36, 0.055, 8, false));
  const sauceMesh = new THREE.Mesh(sauceGeo, sauceMat);
  sauceGroup.add(sauceMesh);
  pushLayer('sauce', sauceGroup, 0.08);

  // 6. Top Brioche Crown + Instanced Sesame Seeds
  const topBunGroup = new THREE.Group();
  const topBunGeo = track(createBriocheTopGeometry(1.13));
  const topBunMesh = new THREE.Mesh(topBunGeo, bunMat);
  topBunMesh.castShadow = true;
  topBunMesh.receiveShadow = true;
  topBunGroup.add(topBunMesh);

  const seedGeo = track(new THREE.SphereGeometry(0.028, 6, 5));
  seedGeo.scale(1.6, 0.55, 0.9);
  const seedCount = 68;
  const seeds = new THREE.InstancedMesh(seedGeo, sesameMat, seedCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < seedCount; i++) {
    const phi = Math.acos(1 - (i + 0.5) / (seedCount * 1.15));
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const rx = 1.09;
    const ry = 0.49;
    const x = Math.sin(phi) * Math.cos(theta) * rx;
    const y = Math.cos(phi) * ry;
    const z = Math.sin(phi) * Math.sin(theta) * rx;
    if (y < 0.08) {
      dummy.position.set(0, -10, 0);
      dummy.scale.setScalar(0.001);
    } else {
      dummy.position.set(x, y + 0.015, z);
      dummy.lookAt(x * 2, y * 3, z * 2);
      dummy.rotateX(Math.PI / 2);
      dummy.scale.setScalar(0.85 + (i % 4) * 0.12);
    }
    dummy.updateMatrix();
    seeds.setMatrixAt(i, dummy.matrix);
  }
  seeds.instanceMatrix.needsUpdate = true;
  seeds.computeBoundingSphere();
  topBunGroup.add(seeds);

  pushLayer('top_bun', topBunGroup, 0.45);

  return {
    root,
    layers,
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}

export function buildSideModelForSnapshot(
  variant: string,
  textures: ProceduralTextures
): { group: THREE.Group; dispose: () => void } {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };

  if (variant.startsWith('smash_') || variant.startsWith('chicken_') || variant.startsWith('veggie_')) {
    const isTriple = variant === 'smash_triple';
    const isChicken = variant.startsWith('chicken_');
    const isVeggie = variant.startsWith('veggie_');
    const isSpicy = variant === 'smash_spicy' || variant === 'chicken_nashville' || variant === 'chicken_chipotle';

    const rig = buildProceduralBurger(textures, {
      patties: isTriple ? 3 : variant === 'smash_classic' ? 1 : 2,
      pattyColor: isChicken ? 0xe5a44c : isVeggie ? 0x6f432b : 0xffffff,
      cheeseColor: variant === 'smash_goat' || variant === 'smash_truffle' ? 0xf7eed7 : 0xffffff,
      sauceColor: isSpicy ? 0xc92a2a : variant === 'smash_truffle' ? 0x3b2d23 : 0xe8541e,
      includeLettuce: variant !== 'smash_oklahoma',
      includeTomato: variant !== 'smash_oklahoma' && variant !== 'smash_truffle',
      includeBacon: variant === 'smash_double' || variant === 'smash_bourbon' || variant === 'smash_triple',
      lightweight: false,
    });
    group.add(rig.root);
    return {
      group,
      dispose: () => {
        rig.dispose();
        for (const d of disposables) d.dispose();
      },
    };
  }

  if (variant.startsWith('fries_') || variant === 'onion_rings') {
    const cupMat = track(
      new THREE.MeshStandardMaterial({ color: 0x8b5a36, roughness: 0.75, metalness: 0 })
    );
    const cupGeo = track(new THREE.CylinderGeometry(0.75, 0.56, 0.9, 24));
    const cup = new THREE.Mesh(cupGeo, cupMat);
    cup.position.y = -0.35;
    group.add(cup);

    if (variant === 'onion_rings') {
      const ringMat = track(new THREE.MeshStandardMaterial({ color: 0xd99238, roughness: 0.65 }));
      const ringGeo = track(new THREE.TorusGeometry(0.36, 0.11, 10, 24));
      for (let i = 0; i < 6; i++) {
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.position.set((i % 2 === 0 ? -0.15 : 0.15), 0.1 + i * 0.12, (i % 3) * 0.08 - 0.08);
        ring.rotation.set(Math.PI / 2.2 + i * 0.1, i * 0.3, 0);
        group.add(ring);
      }
    } else {
      const fryColor = variant === 'fries_sweet' ? 0xe06c28 : 0xf2ba49;
      const fryMat = track(new THREE.MeshStandardMaterial({ color: fryColor, roughness: 0.55 }));
      const fryGeo = track(new THREE.BoxGeometry(0.11, 1.05, 0.11));
      for (let i = 0; i < 22; i++) {
        const fry = new THREE.Mesh(fryGeo, fryMat);
        const a = (i / 22) * Math.PI * 2;
        const rad = (i % 3) * 0.18 + 0.12;
        fry.position.set(Math.cos(a) * rad, 0.18 + (i % 4) * 0.07, Math.sin(a) * rad);
        fry.rotation.set((Math.random() - 0.5) * 0.4, a, (Math.random() - 0.5) * 0.4);
        group.add(fry);
      }
      if (variant === 'fries_cheddar') {
        const meltMat = track(new THREE.MeshStandardMaterial({ color: 0xf2b33d, roughness: 0.25 }));
        const meltGeo = track(new THREE.SphereGeometry(0.55, 16, 12));
        meltGeo.scale(1.1, 0.3, 1.1);
        const melt = new THREE.Mesh(meltGeo, meltMat);
        melt.position.y = 0.45;
        group.add(melt);
      }
    }
  } else if (variant === 'sauce_cup') {
    const tubMat = track(new THREE.MeshStandardMaterial({ color: 0x2a2321, roughness: 0.4 }));
    const tubGeo = track(new THREE.CylinderGeometry(0.65, 0.48, 0.5, 24));
    const tub = new THREE.Mesh(tubGeo, tubMat);
    const sauceGeo = track(new THREE.CylinderGeometry(0.6, 0.58, 0.12, 24));
    const sMat = track(new THREE.MeshStandardMaterial({ color: 0xe8541e, roughness: 0.18 }));
    const sauce = new THREE.Mesh(sauceGeo, sMat);
    sauce.position.y = 0.22;
    group.add(tub, sauce);
  } else if (variant.startsWith('drink_')) {
    const isLemon = variant === 'drink_lemonade';
    const bodyColor =
      variant === 'drink_ipa' ? 0xf2b33d : isLemon ? 0xf3e47b : 0xc92a2a;
    const canMat = track(
      new THREE.MeshStandardMaterial({
        color: bodyColor,
        roughness: isLemon ? 0.18 : 0.3,
        metalness: isLemon ? 0.1 : 0.72,
      })
    );
    const rimMat = track(new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.85, roughness: 0.2 }));
    const bodyGeo = track(new THREE.CylinderGeometry(0.54, 0.54, 1.55, 28));
    const rimGeo = track(new THREE.CylinderGeometry(0.48, 0.54, 0.12, 28));
    const body = new THREE.Mesh(bodyGeo, canMat);
    const top = new THREE.Mesh(rimGeo, rimMat);
    top.position.y = 0.82;
    group.add(body, top);
  } else if (variant.startsWith('dessert_')) {
    if (variant === 'dessert_cheesecake') {
      const cakeGeo = track(new THREE.CylinderGeometry(0.85, 0.85, 0.65, 3, 1, false, 0, Math.PI / 2.2));
      const cakeMat = track(new THREE.MeshStandardMaterial({ color: 0xf4e3be, roughness: 0.6 }));
      const topMat = track(new THREE.MeshStandardMaterial({ color: 0x6f3216, roughness: 0.5 }));
      const slice = new THREE.Mesh(cakeGeo, [cakeMat, topMat, cakeMat]);
      slice.rotation.y = 0.7;
      group.add(slice);
    } else if (variant === 'dessert_cookie') {
      const cookieMat = track(new THREE.MeshStandardMaterial({ color: 0xc58547, roughness: 0.7 }));
      const cookieGeo = track(new THREE.CylinderGeometry(0.85, 0.88, 0.22, 24));
      const cookie = new THREE.Mesh(cookieGeo, cookieMat);
      const scoopMat = track(new THREE.MeshStandardMaterial({ color: 0xf7efdc, roughness: 0.5 }));
      const scoopGeo = track(new THREE.SphereGeometry(0.42, 20, 16));
      const scoop = new THREE.Mesh(scoopGeo, scoopMat);
      scoop.position.y = 0.32;
      group.add(cookie, scoop);
    } else {
      const browMat = track(new THREE.MeshStandardMaterial({ color: 0x3b1e14, roughness: 0.65 }));
      const browGeo = track(new THREE.BoxGeometry(1.2, 0.45, 0.9));
      const brownie = new THREE.Mesh(browGeo, browMat);
      group.add(brownie);
    }
  } else {
    // Combo box + burger + fries
    const boxMat = track(new THREE.MeshStandardMaterial({ color: 0x9b6b43, roughness: 0.82 }));
    const trayGeo = track(new THREE.BoxGeometry(2.4, 0.28, 1.55));
    const tray = new THREE.Mesh(trayGeo, boxMat);
    tray.position.y = -0.65;
    group.add(tray);

    const rig = buildProceduralBurger(textures, { patties: 2, lightweight: true });
    rig.root.scale.setScalar(0.64);
    rig.root.position.set(-0.45, 0.1, 0);
    group.add(rig.root);

    const cupMat = track(new THREE.MeshStandardMaterial({ color: 0xe8541e, roughness: 0.5 }));
    const cup = new THREE.Mesh(track(new THREE.CylinderGeometry(0.36, 0.28, 0.55, 16)), cupMat);
    cup.position.set(0.68, -0.25, -0.15);
    group.add(cup);
    const fryMat = track(new THREE.MeshStandardMaterial({ color: 0xf2ba49, roughness: 0.55 }));
    const fryGeo = track(new THREE.BoxGeometry(0.07, 0.65, 0.07));
    for (let i = 0; i < 8; i++) {
      const f = new THREE.Mesh(fryGeo, fryMat);
      f.position.set(0.68 + ((i % 3) - 1) * 0.1, 0.08, -0.15 + (i % 2) * 0.1);
      f.rotation.z = (Math.random() - 0.5) * 0.35;
      group.add(f);
    }

    return {
      group,
      dispose: () => {
        rig.dispose();
        for (const d of disposables) d.dispose();
      },
    };
  }

  return {
    group,
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}
