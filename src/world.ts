import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { sceneManifest, type MonsterKind, type RockKind, type TreeKind, type VariantSpec } from './sceneManifest';

const terrainSize = sceneManifest.terrainMeters.width;

export function terrainHeight(x: number, z: number): number {
  return (
    Math.sin(x * 0.024) * 5.5 +
    Math.cos(z * 0.018) * 4.2 +
    Math.sin((x + z) * 0.011) * 3.8
  );
}

export function createBenchmarkScene(container: HTMLElement) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#90a9bd');
  scene.fog = new THREE.FogExp2('#90a9bd', 0.0036);

  const camera = new THREE.PerspectiveCamera(55, container.clientWidth / container.clientHeight, 0.1, 1400);
  camera.position.set(190, 135, 210);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 12, 0);
  controls.maxDistance = 480;
  controls.minDistance = 35;
  controls.enableDamping = true;

  scene.add(new THREE.HemisphereLight('#dce9ff', '#40513c', 1.8));

  const sun = new THREE.DirectionalLight('#fff2d3', 3.3);
  sun.position.set(-120, 180, 90);
  sun.castShadow = true;
  sun.shadow.camera.left = -260;
  sun.shadow.camera.right = 260;
  sun.shadow.camera.top = 260;
  sun.shadow.camera.bottom = -260;
  sun.shadow.mapSize.set(2048, 2048);
  scene.add(sun);

  scene.add(createTerrain());
  scene.add(createWaterRibbon());
  scene.add(createAssetField());
  scene.add(createDummyCharacter());
  scene.add(createMonsterSet());
  scene.add(createBoundaryMarkers());

  const resize = () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  };

  window.addEventListener('resize', resize);

  let frameId = 0;
  const clock = new THREE.Clock();
  const animate = () => {
    const elapsed = clock.getElapsedTime();
    scene.traverse((object) => {
      if (object.userData.floatPhase !== undefined) {
        object.position.y = object.userData.baseY + Math.sin(elapsed * 1.8 + object.userData.floatPhase) * 1.8;
        object.rotation.y += 0.01;
      }
    });
    controls.update();
    renderer.render(scene, camera);
    frameId = window.requestAnimationFrame(animate);
  };
  animate();

  return {
    scene,
    camera,
    renderer,
    dispose() {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

function createTerrain() {
  const geometry = new THREE.PlaneGeometry(terrainSize, terrainSize, 128, 128);
  geometry.rotateX(-Math.PI / 2);
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i += 1) {
    const x = positions.getX(i);
    const z = positions.getZ(i);
    positions.setY(i, terrainHeight(x, z));
  }
  geometry.computeVertexNormals();

  const material = new THREE.MeshStandardMaterial({
    color: '#5c7b48',
    roughness: 0.92,
    metalness: 0.02,
    vertexColors: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = '500m x 500m procedural terrain';
  mesh.receiveShadow = true;
  return mesh;
}

function createWaterRibbon() {
  const group = new THREE.Group();
  group.name = 'shallow terrain stream';
  const material = new THREE.MeshPhysicalMaterial({
    color: '#6aa9bd',
    transparent: true,
    opacity: 0.68,
    roughness: 0.25,
    metalness: 0,
  });
  for (let i = -9; i <= 9; i += 1) {
    const x = i * 24;
    const z = Math.sin(i * 0.75) * 52;
    const tile = new THREE.Mesh(new THREE.BoxGeometry(28, 0.18, 14), material);
    tile.position.set(x, terrainHeight(x, z) + 0.45, z);
    tile.rotation.y = Math.cos(i * 0.6) * 0.32;
    tile.receiveShadow = true;
    group.add(tile);
  }
  return group;
}

function createAssetField() {
  const group = new THREE.Group();
  group.name = 'tree and rock variations';

  const treeOrigins: Record<TreeKind, THREE.Vector3[]> = {
    pine: [new THREE.Vector3(-190, 0, -150), new THREE.Vector3(-145, 0, -180), new THREE.Vector3(-95, 0, -130)],
    willow: [new THREE.Vector3(82, 0, -135), new THREE.Vector3(128, 0, -92), new THREE.Vector3(174, 0, -126)],
    bamboo: [new THREE.Vector3(-175, 0, 102), new THREE.Vector3(-132, 0, 142), new THREE.Vector3(-92, 0, 94)],
  };

  (Object.keys(sceneManifest.trees) as TreeKind[]).forEach((kind) => {
    sceneManifest.trees[kind].forEach((variant, index) => {
      const tree = createTree(kind, variant);
      placeOnTerrain(tree, treeOrigins[kind][index]);
      group.add(tree);
    });
  });

  const rockOrigins = [
    new THREE.Vector3(-15, 0, -112),
    new THREE.Vector3(36, 0, -165),
    new THREE.Vector3(94, 0, 52),
    new THREE.Vector3(158, 0, 118),
    new THREE.Vector3(-48, 0, 162),
  ];

  (Object.keys(sceneManifest.rocks) as RockKind[]).forEach((kind, kindIndex) => {
    sceneManifest.rocks[kind].forEach((variant, variantIndex) => {
      const rock = createRock(kind, variant, variantIndex);
      const offset = new THREE.Vector3(variantIndex * 18, 0, variantIndex * -12);
      placeOnTerrain(rock, rockOrigins[kindIndex].clone().add(offset));
      group.add(rock);
    });
  });

  return group;
}

function createTree(kind: TreeKind, variant: VariantSpec) {
  const group = new THREE.Group();
  group.name = variant.id;

  const trunkMaterial = new THREE.MeshStandardMaterial({ color: '#6b4d35', roughness: 0.8 });
  const leafMaterial = new THREE.MeshStandardMaterial({ color: variant.tint, roughness: 0.86 });

  if (kind === 'pine') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2, 18 * variant.scale, 8), trunkMaterial);
    trunk.position.y = 9 * variant.scale;
    group.add(cast(trunk));
    for (let level = 0; level < 3; level += 1) {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry((9 - level * 1.8) * variant.scale, 18 * variant.scale, 10),
        leafMaterial,
      );
      cone.position.y = (19 + level * 8) * variant.scale;
      group.add(cast(cone));
    }
  } else if (kind === 'willow') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.8, 20 * variant.scale, 9), trunkMaterial);
    trunk.position.y = 10 * variant.scale;
    trunk.rotation.z = 0.12;
    group.add(cast(trunk));
    const crown = new THREE.Mesh(new THREE.SphereGeometry(11 * variant.scale, 16, 10), leafMaterial);
    crown.scale.set(1.2, 0.75, 1.15);
    crown.position.y = 25 * variant.scale;
    group.add(cast(crown));
    for (let strand = 0; strand < 9; strand += 1) {
      const vine = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.16, 13 * variant.scale, 5), leafMaterial);
      const angle = (strand / 9) * Math.PI * 2;
      vine.position.set(Math.cos(angle) * 8 * variant.scale, 17 * variant.scale, Math.sin(angle) * 8 * variant.scale);
      vine.rotation.z = Math.cos(angle) * 0.28;
      group.add(cast(vine));
    }
  } else {
    for (let stalk = 0; stalk < 7; stalk += 1) {
      const angle = (stalk / 7) * Math.PI * 2;
      const radius = stalk % 2 === 0 ? 3.8 : 1.8;
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.72, (24 + stalk * 1.4) * variant.scale, 7),
        new THREE.MeshStandardMaterial({ color: stalk % 2 === 0 ? '#78a857' : variant.tint, roughness: 0.74 }),
      );
      stem.position.set(Math.cos(angle) * radius, 12 * variant.scale, Math.sin(angle) * radius);
      stem.rotation.z = Math.cos(angle) * 0.08;
      group.add(cast(stem));
    }
  }

  group.scale.setScalar(variant.scale);
  group.rotation.y = variant.scale * Math.PI;
  return group;
}

function createRock(kind: RockKind, variant: VariantSpec, variantIndex: number) {
  const group = new THREE.Group();
  group.name = variant.id;
  const material = new THREE.MeshStandardMaterial({ color: variant.tint, roughness: 0.95, metalness: 0.03 });
  const segments = kind === 'river_stone' ? 12 : 7;
  const geometry = kind === 'slate_slab'
    ? new THREE.BoxGeometry(13, 3.2, 8, 2, 1, 2)
    : new THREE.DodecahedronGeometry(6.5 + variantIndex * 2.2, 0);
  const rock = new THREE.Mesh(geometry, material);
  rock.scale.set(1.1 * variant.scale, (kind === 'granite_spire' ? 1.9 : 0.75 + variantIndex * 0.35) * variant.scale, 0.9 * variant.scale);
  rock.rotation.set(0.18 * variantIndex, variant.scale * segments, -0.14 * variantIndex);
  group.add(cast(rock));
  return group;
}

function createDummyCharacter() {
  const group = new THREE.Group();
  group.name = 'dummy_explorer_character';
  const variant = sceneManifest.characters.dummy[0];
  buildHumanoid(group, variant.tint, '#e2c098', variant.scale);
  placeOnTerrain(group, new THREE.Vector3(0, 0, 8));
  return group;
}

function createMonsterSet() {
  const group = new THREE.Group();
  group.name = 'dummy monster set';
  const origins: Record<MonsterKind, THREE.Vector3> = {
    raider: new THREE.Vector3(58, 0, 24),
    armored_brute: new THREE.Vector3(88, 0, 62),
    crawler: new THREE.Vector3(118, 0, 12),
    horned_beast: new THREE.Vector3(148, 0, 58),
    wisp: new THREE.Vector3(176, 0, 18),
  };

  (Object.keys(sceneManifest.monsters) as MonsterKind[]).forEach((kind) => {
    sceneManifest.monsters[kind].forEach((variant, index) => {
      const monster = createMonster(kind, variant);
      placeOnTerrain(monster, origins[kind].clone().add(new THREE.Vector3(index * 14, 0, index * 18)));
      group.add(monster);
    });
  });

  return group;
}

function createMonster(kind: MonsterKind, variant: VariantSpec) {
  const group = new THREE.Group();
  group.name = variant.id;
  if (kind === 'raider' || kind === 'armored_brute') {
    buildHumanoid(group, variant.tint, '#d0a67c', variant.scale * (kind === 'armored_brute' ? 1.22 : 1));
  } else if (kind === 'crawler') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(5 * variant.scale, 12, 8), new THREE.MeshStandardMaterial({ color: variant.tint }));
    body.scale.set(1.7, 0.55, 1);
    body.position.y = 4 * variant.scale;
    group.add(cast(body));
    for (let leg = 0; leg < 6; leg += 1) {
      const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 8 * variant.scale, 5), new THREE.MeshStandardMaterial({ color: '#342538' }));
      limb.position.set((leg - 2.5) * 2.1, 2.1, leg % 2 === 0 ? 4 : -4);
      limb.rotation.z = Math.PI / 2.8;
      group.add(cast(limb));
    }
  } else if (kind === 'horned_beast') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(13, 8, 7), new THREE.MeshStandardMaterial({ color: variant.tint }));
    body.position.y = 7 * variant.scale;
    body.scale.setScalar(variant.scale);
    group.add(cast(body));
    const hornMat = new THREE.MeshStandardMaterial({ color: '#ded7bf', roughness: 0.7 });
    [-1, 1].forEach((side) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(1.2, 6, 7), hornMat);
      horn.position.set(side * 3.5 * variant.scale, 13 * variant.scale, -3 * variant.scale);
      horn.rotation.x = Math.PI / 2;
      group.add(cast(horn));
    });
  } else {
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(4.5 * variant.scale, 20, 12),
      new THREE.MeshStandardMaterial({ color: variant.tint, emissive: variant.tint, emissiveIntensity: 0.65 }),
    );
    orb.position.y = 15 * variant.scale;
    group.userData.floatPhase = variant.scale * 7;
    group.userData.baseY = terrainHeight(176, 18);
    group.add(orb);
    const light = new THREE.PointLight(variant.tint, 1.8, 48);
    light.position.y = 15 * variant.scale;
    group.add(light);
  }
  return group;
}

function buildHumanoid(group: THREE.Group, clothColor: string, skinColor: string, scale: number) {
  const cloth = new THREE.MeshStandardMaterial({ color: clothColor, roughness: 0.72 });
  const skin = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.65 });
  const dark = new THREE.MeshStandardMaterial({ color: '#263034', roughness: 0.8 });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(2.6 * scale, 7 * scale, 5, 10), cloth);
  torso.position.y = 9 * scale;
  group.add(cast(torso));

  const head = new THREE.Mesh(new THREE.SphereGeometry(2.25 * scale, 14, 10), skin);
  head.position.y = 16 * scale;
  group.add(cast(head));

  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.7 * scale, 5.2 * scale, 4, 8), cloth);
    arm.position.set(side * 3.2 * scale, 10 * scale, 0);
    arm.rotation.z = side * 0.35;
    group.add(cast(arm));

    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.8 * scale, 5.5 * scale, 4, 8), dark);
    leg.position.set(side * 1.1 * scale, 3.2 * scale, 0);
    group.add(cast(leg));
  });
}

function createBoundaryMarkers() {
  const group = new THREE.Group();
  group.name = '500 meter terrain boundary markers';
  const material = new THREE.MeshStandardMaterial({ color: '#d8c36e', roughness: 0.6 });
  const half = terrainSize / 2;
  [
    [-half, -half],
    [half, -half],
    [half, half],
    [-half, half],
  ].forEach(([x, z]) => {
    const marker = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 16, 8), material);
    marker.position.set(x, terrainHeight(x, z) + 8, z);
    group.add(cast(marker));
  });
  return group;
}

function placeOnTerrain(object: THREE.Object3D, position: THREE.Vector3) {
  object.position.set(position.x, terrainHeight(position.x, position.z), position.z);
}

function cast<T extends THREE.Object3D>(object: T): T {
  object.castShadow = true;
  object.receiveShadow = true;
  return object;
}
