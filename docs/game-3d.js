import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.182.0/build/three.module.js';

const stage = document.querySelector('#game-3d-stage');
const preview = document.querySelector('#game-preview');
if (!stage || !preview) throw new Error('Game preview is missing');

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
} catch (error) {
  throw new Error('3D preview unavailable', { cause: error });
}

renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.65;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.append(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
const root = new THREE.Group();
scene.add(root);
scene.add(new THREE.HemisphereLight(0xfff8e8, 0x8b5b37, 2.1));
const sun = new THREE.DirectionalLight(0xffffff, 3.5);
sun.position.set(-3, 7, 5);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -5;
sun.shadow.camera.right = 5;
sun.shadow.camera.top = 5;
sun.shadow.camera.bottom = -5;
sun.shadow.bias = -0.0005;
scene.add(sun);
const glow = new THREE.DirectionalLight(0xffca7b, 1.5);
glow.position.set(4, 3, -4);
scene.add(glow);

const material = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.76, ...extra });
const plateMat = material(0xfff6e7, { roughness: 0.35, metalness: 0.03 });
const rimMat = material(0xffe4bd, { roughness: 0.45 });
const riceMat = material(0xfff9e9, { roughness: 0.9 });
const riceGrainMat = material(0xffffff, { roughness: 0.87 });
const leafMats = [material(0x739b48, { side: THREE.DoubleSide }), material(0x9cbd68, { side: THREE.DoubleSide }), material(0x5f8c42, { side: THREE.DoubleSide })];

function mesh(geometry, mat, parent = root) {
  const object = new THREE.Mesh(geometry, mat);
  object.castShadow = true;
  object.receiveShadow = true;
  parent.add(object);
  return object;
}

function seeded(seed) {
  let value = seed >>> 0;
  return () => ((value = (1664525 * value + 1013904223) >>> 0) / 4294967296);
}

const random = seeded(840107);
const photoTextures = { plain: null, cheese: null };
for (const kind of Object.keys(photoTextures)) {
  const image = new Image();
  image.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.getContext('2d').drawImage(image, 0, 0);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    photoTextures[kind] = texture;
    rebuild(current);
    render();
  };
  image.src = `./assets/cutlet-${kind}.png`;
}
const plate = mesh(new THREE.CylinderGeometry(2.55, 2.43, 0.17, 96), plateMat);
plate.position.y = 0.02;
const rim = mesh(new THREE.TorusGeometry(2.34, 0.075, 12, 96), rimMat);
rim.rotation.x = Math.PI / 2;
rim.position.y = 0.15;
const plateInset = mesh(new THREE.CylinderGeometry(2.17, 2.17, 0.015, 96), material(0xfffdf4, { roughness: 0.45 }));
plateInset.position.y = 0.113;
const tableShadow = new THREE.Mesh(new THREE.CircleGeometry(2.9, 64), new THREE.ShadowMaterial({ opacity: 0.18 }));
tableShadow.rotation.x = -Math.PI / 2;
tableShadow.position.y = -0.11;
tableShadow.receiveShadow = true;
root.add(tableShadow);

const rice = mesh(new THREE.SphereGeometry(0.57, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2), riceMat);
rice.scale.set(1.2, 0.77, 0.82);
rice.position.set(-1.12, 0.18, -0.87);
for (let i = 0; i < 105; i++) {
  const a = random() * Math.PI * 2;
  const r = Math.sqrt(random()) * 0.56;
  const x = Math.cos(a) * r;
  const z = Math.sin(a) * r * 0.7;
  const y = 0.18 + 0.44 * Math.sqrt(Math.max(0, 1 - (x / 0.68) ** 2 - (z / 0.47) ** 2));
  const grain = mesh(new THREE.CapsuleGeometry(0.013, 0.055, 2, 4), riceGrainMat);
  grain.position.set(-1.12 + x, y, -0.87 + z);
  grain.rotation.set(Math.PI / 2, a, random() * Math.PI);
}

for (let i = 0; i < 9; i++) {
  const leaf = mesh(new THREE.SphereGeometry(0.36, 16, 10), leafMats[i % leafMats.length]);
  leaf.scale.set(0.9 + random() * 0.35, 0.1, 0.48 + random() * 0.2);
  leaf.position.set(0.9 + random() * 0.67, 0.23 + i * 0.013, -0.88 + random() * 0.54);
  leaf.rotation.y = random() * Math.PI;
}
for (let i = 0; i < 4; i++) {
  const tomato = mesh(new THREE.SphereGeometry(0.105, 16, 12), material(0xd74c34, { roughness: 0.3 }));
  tomato.position.set(0.92 + random() * 0.6, 0.31, -0.99 + random() * 0.32);
}

const lemonRind = mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.055, 32), material(0xe8aa32));
lemonRind.position.set(1.54, 0.22, 1.05);
lemonRind.rotation.z = 0.18;
const lemonInside = mesh(new THREE.CylinderGeometry(0.258, 0.258, 0.058, 32), material(0xffea8e));
lemonInside.position.set(1.54, 0.251, 1.05);
lemonInside.rotation.z = 0.18;

const food = new THREE.Group();
root.add(food);

function crumbTexture(rough, deep) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const context = canvas.getContext('2d');
  context.fillStyle = deep ? '#a95823' : '#d98c35';
  context.fillRect(0, 0, 256, 256);
  const rng = seeded(rough ? 2304 : 1138);
  for (let i = 0; i < (rough ? 2900 : 3800); i++) {
    const light = rng() > 0.52;
    context.fillStyle = light ? (deep ? '#dd9143' : '#f2bd68') : (deep ? '#7c3c19' : '#a96629');
    context.globalAlpha = 0.22 + rng() * 0.5;
    const size = (rough ? 2 : 1) + rng() * (rough ? 5 : 3);
    context.fillRect(rng() * 256, rng() * 256, size, size * (0.5 + rng()));
  }
  context.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(0.55, 0.75);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function cutletShape(wide) {
  const x = wide ? 1.7 : 1.52;
  const z = wide ? 0.95 : 0.85;
  const shape = new THREE.Shape();
  shape.moveTo(-x * 0.94, 0);
  shape.bezierCurveTo(-x * 1.1, -z * 0.6, -x * 0.58, -z * 1.08, 0, -z);
  shape.bezierCurveTo(x * 0.65, -z * 1.09, x * 1.07, -z * 0.56, x, 0);
  shape.bezierCurveTo(x * 1.03, z * 0.58, x * 0.6, z * 1.04, 0, z);
  shape.bezierCurveTo(-x * 0.66, z * 1.08, -x * 1.06, z * 0.58, -x * 0.94, 0);
  return shape;
}

function addDrizzle(color, y, radius, seed) {
  const rng = seeded(seed);
  const mat = material(color, { roughness: color === 0x65341f ? 0.2 : 0.38 });
  for (let line = 0; line < 5; line++) {
    const points = [];
    for (let j = 0; j <= 12; j++) {
      const x = -1.14 + j * 0.19;
      const z = -0.12 + line * 0.27 + Math.sin(j * 1.2 + line * 0.8) * 0.07;
      points.push(new THREE.Vector3(x, y + rng() * 0.025, z));
    }
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 48, radius, 6, false), mat, food);
  }
}

let current = {};
let generatedTexture;
function rebuild(choice) {
  current = choice;
  generatedTexture?.dispose();
  while (food.children.length) {
    const child = food.children[0];
    food.remove(child);
    child.geometry?.dispose();
    if (Array.isArray(child.material)) child.material.forEach(item => item.dispose());
    else child.material?.dispose();
  }
  const thick = choice.meat === 'thick';
  const rough = choice.coat === 'rough';
  const deep = choice.fry === 'deep';
  const unselected = !choice.fry;
  const depth = thick ? 0.34 : 0.2;
  const topY = 0.2 + depth;
  const texture = crumbTexture(rough, deep);
  generatedTexture = texture;
  const topMaterial = material(unselected ? 0xd6a46d : deep ? 0x9f622f : 0xc98438, { map: texture, roughness: 0.92 });
  const sideMaterial = material(unselected ? 0x9a6542 : deep ? 0x7d3e1d : 0xa76028, { roughness: 0.96 });
  const cutletGeometry = new THREE.ExtrudeGeometry(cutletShape(!thick), {
    depth, bevelEnabled: true, bevelThickness: 0.065, bevelSize: 0.065,
    bevelSegments: rough ? 2 : 4, curveSegments: 18, steps: 1
  });
  const position = cutletGeometry.getAttribute('position');
  const uv = cutletGeometry.getAttribute('uv');
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, position.getX(i) / 3.55 + 0.5, position.getY(i) / 2.14 + 0.5);
  }
  uv.needsUpdate = true;
  const cutlet = mesh(cutletGeometry, [topMaterial, sideMaterial], food);
  cutlet.rotation.x = -Math.PI / 2;
  cutlet.position.set(-0.13, 0.2, 0.45);

  const photoTexture = photoTextures[choice.topping === 'cheese' && photoTextures.cheese ? 'cheese' : 'plain'];
  if (photoTexture) {
    const photo = mesh(new THREE.PlaneGeometry(thick ? 3.15 : 3.5, thick ? 1.93 : 2.1), new THREE.MeshBasicMaterial({
      map: photoTexture,
      color: deep ? 0xc99878 : 0xffffff,
      transparent: true,
      alphaTest: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false
    }), food);
    photo.rotation.x = -Math.PI / 2;
    photo.position.set(-0.13, topY + 0.12, 0.45);
    photo.castShadow = false;
  }

  const crumbGeometry = new THREE.IcosahedronGeometry(rough ? 0.053 : 0.027, 0);
  const crumbMat = material(unselected ? 0xd9b38a : deep ? 0xc77935 : 0xf3b85d, { roughness: 1 });
  const count = rough ? 125 : 50;
  const crumbs = new THREE.InstancedMesh(crumbGeometry, crumbMat, count);
  const dummy = new THREE.Object3D();
  const rng = seeded(rough ? 719 : 345);
  for (let i = 0; i < count; i++) {
    const a = rng() * Math.PI * 2;
    const r = Math.sqrt(rng()) * 0.9;
    dummy.position.set(-0.13 + Math.cos(a) * r * (thick ? 1.46 : 1.6), topY + 0.08 + rng() * 0.03, 0.45 + Math.sin(a) * r * (thick ? 0.79 : 0.88));
    dummy.rotation.set(rng() * 3, rng() * 3, rng() * 3);
    dummy.scale.setScalar(0.25 + rng() * 0.6);
    dummy.updateMatrix();
    crumbs.setMatrixAt(i, dummy.matrix);
  }
  crumbs.castShadow = true;
  food.add(crumbs);

  if (choice.topping === 'sauce') addDrizzle(0x65341f, topY + 0.12, 0.065, 840);
  if (choice.topping === 'cheese' && !photoTextures.cheese) addDrizzle(0xffd769, topY + 0.12, 0.073, 107);
}

let yaw = 0.17;
let polar = 0.98;
let dragging = false;
let lastX = 0;
let lastY = 0;
function positionCamera() {
  const radius = 7.8;
  camera.position.set(Math.sin(yaw) * Math.sin(polar) * radius, Math.cos(polar) * radius, Math.cos(yaw) * Math.sin(polar) * radius);
  camera.lookAt(0, 0.16, 0);
}
stage.addEventListener('pointerdown', event => {
  dragging = true;
  lastX = event.clientX;
  lastY = event.clientY;
  stage.setPointerCapture(event.pointerId);
});
stage.addEventListener('pointermove', event => {
  if (!dragging) return;
  yaw -= (event.clientX - lastX) * 0.009;
  polar = THREE.MathUtils.clamp(polar + (event.clientY - lastY) * 0.006, 0.42, 1.36);
  lastX = event.clientX;
  lastY = event.clientY;
  positionCamera();
  render();
});
stage.addEventListener('pointerup', () => { dragging = false; });
stage.addEventListener('pointercancel', () => { dragging = false; });
stage.addEventListener('keydown', event => {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
  event.preventDefault();
  if (event.key === 'ArrowLeft') yaw -= 0.16;
  if (event.key === 'ArrowRight') yaw += 0.16;
  if (event.key === 'ArrowUp') polar = THREE.MathUtils.clamp(polar - 0.1, 0.42, 1.36);
  if (event.key === 'ArrowDown') polar = THREE.MathUtils.clamp(polar + 0.1, 0.42, 1.36);
  positionCamera();
  render();
});

function resize() {
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  if (!width || !height) return;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  render();
}
function render() { renderer.render(scene, camera); }
new ResizeObserver(resize).observe(stage);
window.addEventListener('tonkatsu:change', event => {
  rebuild(event.detail);
  render();
});
rebuild({ meat: null, coat: null, fry: null, topping: null });
positionCamera();
preview.classList.add('has-3d');
document.querySelector('#game-drag-hint').hidden = false;
resize();
