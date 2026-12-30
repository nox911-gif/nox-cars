import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// ============ helpers ============
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const approach = (v, t, step) => (v < t ? Math.min(t, v + step) : Math.max(t, v - step));
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261230);
window.addEventListener('error', (e) => { $('err').textContent = 'خطأ: ' + (e.message || e); });

// ============ settings & constants ============
const isTouchDevice = ('ontouchstart' in window) || navigator.maxTouchPoints > 0 || window.innerWidth <= 820;
const settings = {
  quality: isTouchDevice ? 'medium' : 'high',
  timeMode: 'auto', fog: 1, steerSens: 1, orbitSens: 1,
  master: 0.8, engine: 0.8, fx: 0.6, fps: false,
  touchUI: isTouchDevice
};
if (isTouchDevice) document.body.classList.add('touch');

const QUALITY = {
  low:    { pr: 0.75, shadow: 1024, aniso: 1,  shadows: false },
  medium: { pr: 1,    shadow: 1024, aniso: 4,  shadows: true },
  high:   { pr: 1.5,  shadow: 2048, aniso: 8,  shadows: true },
  ultra:  { pr: 2,    shadow: 4096, aniso: 16, shadows: true }
};
const WEATHER = {
  clear:  { fog: 0.00022, cloud: 0.2,  rain: 0, wet: 0,    sunK: 1.05, turb: 3,  dark: 0 },
  cloudy: { fog: 0.00055, cloud: 0.9,  rain: 0, wet: 0,    sunK: 0.5,  turb: 7,  dark: 0.15 },
  rain:   { fog: 0.0011,  cloud: 1,    rain: 1, wet: 1,    sunK: 0.28, turb: 9,  dark: 0.35 },
  fog:    { fog: 0.0065,  cloud: 0.35, rain: 0, wet: 0.25, sunK: 0.35, turb: 12, dark: 0.2 }
};
const WEATHER_AR = { clear: 'صافٍ', cloudy: 'غائم', rain: 'مطر', fog: 'ضباب' };
let weather = 'clear';
const wcur = { ...WEATHER.clear };
const GEARS = [3.6, 2.25, 1.55, 1.18, 0.94, 0.76];
const FD = 3.5;
const IDLE = 800;

// ============ cars (realistic dimensions & proportions) ============
const CARS = [
  { id: 'camry', name: 'تويوتا كامري', cls: 'سيدان', color: '#e9edf2', L: 4.88, W: 1.84, H: 1.44, cg: 0.16, bt: 0.80, cab: [-0.22, 0.18], rake: [0.62, 0.48], trunk: 0.08, R: 0.33, wb: 2.82, steerMax: 0.56, mass: 1480, torque: 260, hp: 203, topKmh: 215, Iz: 2550, brakeG: 1.0, awd: false, eng: 0.92, extras: ['spoiler', 'grille_wide', 'led_bar'] },
  { id: 'hilux', name: 'تويوتا هايلوكس', cls: 'بيك أب', color: '#d4d8dd', L: 5.32, W: 1.88, H: 1.82, cg: 0.27, bt: 0.98, cab: [-0.04, 0.20], rake: [0.18, 0.26], trunk: -0.02, bed: true, R: 0.37, wb: 3.08, steerMax: 0.54, mass: 2020, torque: 450, hp: 204, topKmh: 185, Iz: 4100, brakeG: 0.88, awd: true, eng: 0.65, extras: ['rollbar', 'bullbar', 'chrome_mirrors'] },
  { id: 'bahbahani', name: 'بهبهاني', cls: 'كلاسيك دفع رباعي', color: '#8f1d21', L: 5.10, W: 1.98, H: 1.94, cg: 0.26, bt: 1.04, cab: [-0.40, 0.24], rake: [0.10, 0.16], trunk: 0.02, R: 0.38, wb: 3.02, steerMax: 0.52, mass: 2350, torque: 490, hp: 290, topKmh: 180, Iz: 4700, brakeG: 0.86, awd: true, eng: 0.78, extras: ['chrome', 'rack', 'chrome_mirrors'] },
  { id: 'landcruiser', name: 'تويوتا لاندكروزر', cls: 'دفع رباعي فاخر', color: '#f2ede4', L: 4.98, W: 1.98, H: 1.95, cg: 0.28, bt: 1.06, cab: [-0.42, 0.26], rake: [0.12, 0.20], trunk: 0.02, R: 0.40, wb: 2.85, steerMax: 0.52, mass: 2560, torque: 650, hp: 409, topKmh: 205, Iz: 5100, brakeG: 0.90, awd: true, eng: 0.72, extras: ['chrome', 'rack', 'spare', 'chrome_mirrors', 'led_bar'] },
  { id: 'shas', name: 'تويوتا شاص', cls: 'بيك أب صحراوي', color: '#cbb589', L: 5.05, W: 1.88, H: 1.96, cg: 0.32, bt: 1.04, cab: [0.04, 0.24], rake: [0.06, 0.10], trunk: -0.02, bed: true, R: 0.39, wb: 3.16, steerMax: 0.54, mass: 2180, torque: 430, hp: 228, topKmh: 175, Iz: 4400, brakeG: 0.85, awd: true, eng: 0.76, extras: ['snorkel', 'roundlights', 'bullbar', 'spare'] }
];
let selectedCar = 0;
let carColor = null;

// ============ renderer / scenes ============
const canvas = $('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const pmrem = new THREE.PMREMGenerator(renderer);
const camera = new THREE.PerspectiveCamera(60, 1, 0.3, 6000);
const maxAniso = renderer.capabilities.getMaxAnisotropy();

const world = new THREE.Scene();
const sky = new Sky();
sky.scale.setScalar(4500);
sky.renderOrder = -10;
world.add(sky);
const envScene = new THREE.Scene();
const envSky = new Sky();
envSky.scale.setScalar(900);
envScene.add(envSky);

function setSkyUniforms(s, sunVec, turb) {
  const u = s.material.uniforms;
  u.sunPosition.value.copy(sunVec);
  u.turbidity.value = turb;
  u.rayleigh.value = 1.4;
  u.mieCoefficient.value = 0.005;
  u.mieDirectionalG.value = 0.82;
}

// lights
const sunTarget = new THREE.Object3D();
const sun = new THREE.DirectionalLight(0xffffff, 3.2);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -120, right: 120, top: 120, bottom: -120, near: 10, far: 850 });
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.03;
sun.target = sunTarget;
world.add(sun, sunTarget);
const moon = new THREE.DirectionalLight(0x9fb8ff, 0.25);
world.add(moon);
const hemi = new THREE.HemisphereLight(0xc2dcff, 0x7a6a52, 0.78);
world.add(hemi);

// ============ terrain ============
function terrainH(x, z) {
  const box = Math.max(Math.abs(x), Math.abs(z));
  const r = Math.hypot(x, z);
  const dk = smooth(740, 900, box);
  let h = dk * (Math.sin(x * 0.011 + Math.sin(z * 0.007) * 2.2) * 5.5 + Math.sin(z * 0.017 + x * 0.005) * 3.2 + Math.sin((x - z) * 0.031) * 1.2);
  const mk = smooth(1500, 2100, r);
  h += mk * (Math.abs(Math.sin(x * 0.0017 + 1.3) * Math.cos(z * 0.0021 - 0.4)) * 180 + Math.abs(Math.sin((x + z) * 0.0009)) * 60 + 25);
  let f = 1;
  if (Math.abs(x) > 700) f = Math.min(f, smooth(14, 26, Math.abs(z)));
  if (Math.abs(z) > 700) f = Math.min(f, smooth(14, 26, Math.abs(x)));
  return h * f;
}

function sandTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#d9bd8a'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 12000; i++) {
    g.fillStyle = Math.random() < 0.5 ? 'rgba(255,244,210,0.12)' : 'rgba(115,78,34,0.12)';
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4800 / 9, 4800 / 9);
  return t;
}
function facadeTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#f3efe6'; g.fillRect(0, 0, 256, 256);
  for (let y = 24; y < 220; y += 48) {
    for (let x = 16; x < 240; x += 40) {
      g.fillStyle = Math.random() > 0.25 ? '#1c2d42' : '#2c4866';
      g.fillRect(x, y, 24, 30);
    }
  }
  g.fillStyle = '#b9ad93'; g.fillRect(0, 236, 256, 20);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const sandTex = sandTexture(); sandTex.anisotropy = 8;
const facadeTex = facadeTexture();

const SIZE = 4800, SEG = 280;
const groundGeo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
groundGeo.rotateX(-Math.PI / 2);
{
  const p = groundGeo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, terrainH(p.getX(i), p.getZ(i)));
  groundGeo.computeVertexNormals();
}
const groundMat = new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.94 });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.receiveShadow = true; world.add(ground);

// ============ roads ============
const roads = [];
const roadMat = new THREE.MeshStandardMaterial({ color: 0x26282c, roughness: 0.78 });
const lineMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 0.55 });
const dashGeo = new THREE.BoxGeometry(0.26, 0.025, 3.6);
const dashes = [];
function road(cx, cz, sx, sz) {
  roads.push({ x0: cx - sx / 2, x1: cx + sx / 2, z0: cz - sz / 2, z1: cz + sz / 2 });
  const geo = new THREE.PlaneGeometry(sx, sz); geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, roadMat); m.position.set(cx, 0.05, cz); m.receiveShadow = true; world.add(m);
  const along = sx > sz ? 'x' : 'z';
  const len = along === 'x' ? sx : sz;
  for (let t = -len / 2 + 4; t < len / 2 - 4; t += 8) {
    const p = along === 'x' ? cx + t : cz + t;
    const mod = ((p % 140) + 140) % 140;
    if (sx <= 30 || sz <= 30 ? true : (mod > 12 && mod < 128)) dashes.push(along === 'x' ? [cx + t, cz] : [cx, cz + t], along);
  }
}
for (let k = -5; k <= 5; k++) { road(k * 140, 0, 18, 1400); road(0, k * 140, 1400, 18); }
road(1500, 0, 1600, 28); road(-1500, 0, 1600, 28); road(0, 1500, 28, 1600); road(0, -1500, 28, 1600);
{
  const dashPts = [];
  for (let i = 0; i < dashes.length; i += 2) dashPts.push({ p: dashes[i], along: dashes[i + 1] });
  const im = new THREE.InstancedMesh(dashGeo, lineMat, dashPts.length);
  const d = new THREE.Object3D();
  dashPts.forEach((e, i) => {
    d.position.set(e.p[0], 0.07, e.p[1]);
    d.rotation.set(0, e.along === 'x' ? Math.PI / 2 : 0, 0);
    d.updateMatrix(); im.setMatrixAt(i, d.matrix);
  });
  world.add(im);
}
function onRoad(x, z) {
  for (const r of roads) if (x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) return true;
  return false;
}

// ============ obstacles & city ============
const obstacles = [];
const city = new THREE.Group(); world.add(city);
const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.6 });
const PALETTE = ['#e8dcc2', '#d9c39b', '#f1ede4', '#c9b48a', '#e2d3b5'];

function addBox(x, z, w, d, h, color, dark) {
  const geo = new THREE.BoxGeometry(w, h, d); geo.translate(0, h / 2, 0);
  const t = facadeTex.clone(); t.anisotropy = QUALITY[settings.quality].aniso;
  t.repeat.set(Math.max(1, w / 9), Math.max(1, h / 7)); t.needsUpdate = true;
  const m = new THREE.MeshStandardMaterial({ color, map: dark ? null : t, roughness: 0.82 });
  const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, 0, z);
  mesh.castShadow = true; mesh.receiveShadow = true; city.add(mesh);
  obstacles.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
}
const trunkGeo = new THREE.CylinderGeometry(0.2, 0.32, 1, 8); trunkGeo.translate(0, 0.5, 0);
const frondGeo = new THREE.ConeGeometry(0.5, 4.2, 4); frondGeo.scale(1, 1, 0.35);
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7a5a3a, roughness: 0.9 });
const frondMat = new THREE.MeshStandardMaterial({ color: 0x3f6e2c, roughness: 0.7, side: THREE.DoubleSide });
function palm(x, z, h) {
  const g = new THREE.Group();
  const t = new THREE.Mesh(trunkGeo, trunkMat); t.scale.y = h; t.castShadow = true; g.add(t);
  for (let i = 0; i < 7; i++) {
    const f = new THREE.Group(); f.position.y = h; f.rotation.y = (i / 7) * Math.PI * 2 + rand() * 0.3;
    const m = new THREE.Mesh(frondGeo, frondMat); m.position.set(1.95, -0.7, 0); m.rotation.z = -(Math.PI / 2 + 0.35);
    m.castShadow = true; f.add(m); g.add(f);
  }
  g.position.set(x, 0, z); city.add(g);
  obstacles.push({ x0: x - 0.4, x1: x + 0.4, z0: z - 0.4, z1: z + 0.4 });
}
function wall(x, z, lx, lz, h) {
  const geo = new THREE.BoxGeometry(lx, h, lz); geo.translate(0, h / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xcdbd9a, roughness: 0.9 }));
  m.position.set(x, 0, z); m.castShadow = true; m.receiveShadow = true; city.add(m);
  obstacles.push({ x0: x - lx / 2, x1: x + lx / 2, z0: z - lz / 2, z1: z + lz / 2 });
}
function buildings(cx, cz) {
  const n = 1 + Math.floor(rand() * 3);
  for (let k = 0; k < n; k++) {
    const w = 16 + rand() * 26, d = 16 + rand() * 26;
    const h = 10 + Math.pow(rand(), 1.6) * 60 + (Math.hypot(cx, cz) < 300 ? 25 * rand() : 0);
    const x = cx + (rand() - 0.5) * (110 - w), z = cz + (rand() - 0.5) * (110 - d);
    addBox(x, z, w, d, h, PALETTE[Math.floor(rand() * PALETTE.length)], false);
  }
}
function compound(cx, cz) {
  const S = 96, H = 3.2, T = 1.2;
  wall(cx, cz - S / 2, S, T, H); wall(cx - S / 2, cz, T, S, H); wall(cx + S / 2, cz, T, S, H);
  const seg = S / 2 - 7;
  wall(cx - (S / 2 + 7) / 2, cz + S / 2, seg, T, H); wall(cx + (S / 2 + 7) / 2, cz + S / 2, seg, T, H);
  addBox(cx - 20, cz - 20, 14, 12, 6, '#f3ecdf', true);
  addBox(cx + 18, cz - 16, 14, 12, 6, '#f3ecdf', true);
  addBox(cx - 6, cz + 20, 14, 12, 6, '#f3ecdf', true);
  palm(cx + 28, cz + 26, 7); palm(cx - 30, cz + 30, 6.5);
}
function park(cx, cz) {
  const g = new THREE.Mesh(new THREE.PlaneGeometry(110, 110), new THREE.MeshStandardMaterial({ color: 0x6f8f4a, roughness: 1 }));
  g.rotation.x = -Math.PI / 2; g.position.set(cx, 0.04, cz); g.receiveShadow = true; city.add(g);
  for (let i = 0; i < 5; i++) palm(cx + (rand() - 0.5) * 90, cz + (rand() - 0.5) * 90, 6 + rand() * 3);
}
function mosque(cx, cz) {
  addBox(cx, cz, 30, 30, 7, '#f4f2ec', true);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(9, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), whiteMat);
  dome.position.set(cx, 7, cz); dome.castShadow = true; city.add(dome);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const mx = cx + sx * 17, mz = cz + sz * 17;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, 40, 16), whiteMat);
    shaft.position.set(mx, 20, mz); shaft.castShadow = true; city.add(shaft);
    obstacles.push({ x0: mx - 1.4, x1: mx + 1.4, z0: mz - 1.4, z1: mz + 1.4 });
  }
}
function fuelStation(x, z) {
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(16, 0.6, 16), whiteMat);
  canopy.position.set(x, 6.2, z); canopy.castShadow = true; city.add(canopy);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(16.2, 0.2, 16.2), new THREE.MeshStandardMaterial({ color: 0xb3261e }));
  stripe.position.set(x, 6.55, z); city.add(stripe);
  const pumpMat = new THREE.MeshStandardMaterial({ color: 0xb3261e, roughness: 0.5 });
  for (const sx of [-7, 7]) for (const sz of [-7, 7]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6, 0.5), whiteMat);
    p.position.set(x + sx, 3, z + sz); p.castShadow = true; city.add(p);
    obstacles.push({ x0: x + sx - 0.25, x1: x + sx + 0.25, z0: z + sz - 0.25, z1: z + sz + 0.25 });
  }
  for (const dz of [-3, 3]) {
    const pump = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.5, 0.6), pumpMat);
    pump.position.set(x, 0.75, z + dz); pump.castShadow = true; city.add(pump);
    obstacles.push({ x0: x - 0.4, x1: x + 0.4, z0: z + dz - 0.3, z1: z + dz + 0.3 });
  }
}

const stations = [[-3, -3], [3, 3], [3, -2], [-2, 2]];
const mosqueCell = [1, 2];
for (let i = -5; i <= 4; i++) for (let j = -5; j <= 4; j++) {
  const x0 = i * 140, z0 = j * 140, cx = x0 + 70, cz = z0 + 70;
  if (i === mosqueCell[0] && j === mosqueCell[1]) { mosque(cx, cz); continue; }
  if (stations.some(([a, b]) => a === i && b === j)) { fuelStation(x0 + 30, z0 + 30); buildings(cx + 20, cz); continue; }
  const roll = rand();
  if (roll < 0.12) { compound(cx, cz); continue; }
  if (roll < 0.2) { park(cx, cz); continue; }
  buildings(cx, cz);
}

for (let k = 0; k < 40; k++) {
  const x = (rand() * 2 - 1) * 2000, z = (rand() * 2 - 1) * 2000;
  if (Math.max(Math.abs(x), Math.abs(z)) < 760) continue;
  if ((Math.abs(x) > 690 && Math.abs(z) < 32) || (Math.abs(z) > 690 && Math.abs(x) < 32)) continue;
  palm(x, z, 6 + rand() * 4);
}
{
  const rockGeo = new THREE.DodecahedronGeometry(1, 0);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x8a7158, roughness: 0.95, flatShading: true });
  const N = 450;
  const rocks = new THREE.InstancedMesh(rockGeo, rockMat, N);
  rocks.castShadow = true; rocks.receiveShadow = true;
  const dm = new THREE.Object3D(); let placed = 0;
  while (placed < N) {
    const x = (rand() * 2 - 1) * 2250, z = (rand() * 2 - 1) * 2250;
    if (Math.max(Math.abs(x), Math.abs(z)) < 760) continue;
    if ((Math.abs(x) > 690 && Math.abs(z) < 32) || (Math.abs(z) > 690 && Math.abs(x) < 32)) continue;
    const s = 0.6 + rand() * rand() * 4;
    dm.position.set(x, terrainH(x, z) + s * 0.2, z);
    dm.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    dm.scale.set(s * (0.8 + rand() * 0.6), s * (0.5 + rand() * 0.4), s * (0.8 + rand() * 0.6));
    dm.updateMatrix(); rocks.setMatrixAt(placed++, dm.matrix);
  }
  rocks.instanceMatrix.needsUpdate = true; world.add(rocks);
}

// clouds, stars & rain
const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.3, depthWrite: false });
const cloudGeo = new THREE.SphereGeometry(1, 14, 10);
const clouds = [];
for (let i = 0; i < 30; i++) {
  const g = new THREE.Group();
  for (let k = 0; k < 5; k++) {
    const m = new THREE.Mesh(cloudGeo, cloudMat);
    m.scale.set(60 + rand() * 50, 25 + rand() * 20, 50 + rand() * 40);
    m.position.set((rand() - 0.5) * 120, (rand() - 0.5) * 15, (rand() - 0.5) * 70);
    g.add(m);
  }
  g.position.set((rand() * 2 - 1) * 3000, 300 + rand() * 120, (rand() * 2 - 1) * 3000);
  world.add(g); clouds.push(g);
}
const starGeo = new THREE.BufferGeometry();
{
  const sp = new Float32Array(1500 * 3);
  for (let i = 0; i < 1500; i++) {
    const u = rand(), th = rand() * Math.PI * 2, r = Math.sqrt(1 - u * u);
    sp.set([r * Math.cos(th) * 3800, u * 3800, r * Math.sin(th) * 3800], i * 3);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
}
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false }));
world.add(stars);

const RAIN_N = 1200;
const rainBase = new Float32Array(RAIN_N * 3);
for (let i = 0; i < RAIN_N; i++) { rainBase[i * 3] = (rand() * 2 - 1) * 60; rainBase[i * 3 + 1] = rand() * 60; rainBase[i * 3 + 2] = (rand() * 2 - 1) * 60; }
const rainGeo = new THREE.BufferGeometry();
const rainPos = new Float32Array(RAIN_N * 6);
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainMat = new THREE.LineBasicMaterial({ color: 0xcfe3ff, transparent: true, opacity: 0, depthWrite: false });
const rain = new THREE.LineSegments(rainGeo, rainMat);
rain.frustumCulled = false; world.add(rain);
let rainT = 0;

function radialTex(hex) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, hex); grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const dustTex = radialTex('rgba(255,255,255,1)');
const PARTS = 160; const parts = [];
for (let i = 0; i < PARTS; i++) {
  const sm = new THREE.SpriteMaterial({ map: dustTex, color: 0xd8bf95, transparent: true, opacity: 0, depthWrite: false });
  const s = new THREE.Sprite(sm); s.visible = false; world.add(s);
  parts.push({ s, life: 0, max: 1, vel: new THREE.Vector3(), size: 1 });
}
let partIdx = 0;
function spawnPart(pos, vel, size, life, color) {
  const p = parts[partIdx]; partIdx = (partIdx + 1) % PARTS;
  p.s.position.copy(pos); p.vel.copy(vel); p.life = life; p.max = life; p.size = size;
  p.s.material.color.set(color); p.s.visible = true;
}
function updateParts(dt) {
  for (const p of parts) {
    if (p.life <= 0) continue;
    p.life -= dt; p.s.position.addScaledVector(p.vel, dt); p.vel.multiplyScalar(0.98);
    const k = Math.max(0, p.life / p.max);
    const sc = p.size * (1.2 + (1 - k) * 2.5);
    p.s.scale.set(sc, sc, 1); p.s.material.opacity = k * 0.55;
    if (p.life <= 0) p.s.visible = false;
  }
}

// ============ REALISTIC SMOOTH CAR & FIXED WHEELS ============
const tyreMat = new THREE.MeshStandardMaterial({ color: 0x181818, roughness: 0.88, metalness: 0.05 });
const rimMat = new THREE.MeshStandardMaterial({ color: 0xd5dbe3, metalness: 0.96, roughness: 0.16 });
const chromeMat = new THREE.MeshStandardMaterial({ color: 0xedf1f7, metalness: 1.0, roughness: 0.1 });
const discMat = new THREE.MeshStandardMaterial({ color: 0x4b5058, metalness: 0.78, roughness: 0.35 });
const caliperMat = new THREE.MeshStandardMaterial({ color: 0xb01e1e, roughness: 0.4, metalness: 0.3 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.65, metalness: 0.25 });
const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0a1420, metalness: 0.15, roughness: 0.02, transparent: true, opacity: 0.46, clearcoat: 1.0, envMapIntensity: 1.8 });
const leatherMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.72 });

function extrudeZ(shape, depth, bevel) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel,
    bevelSegments: 6, curveSegments: 24
  });
  g.translate(0, 0, -depth / 2);
  g.rotateY(Math.PI / 2); // shape.x -> -Z (المقدمة باتجاه -Z)
  g.computeVertexNormals();
  return g;
}

// إصلاح الكفرات جذرياً: دوران الكفر حول محور X (الأمام/الخلف)، والتفاف الدركسون حول محور Y
function tyreGeom(R, w) {
  const r0 = R * 0.64;
  const pts = [
    new THREE.Vector2(r0, -w),
    new THREE.Vector2(R - 0.055, -w),
    new THREE.Vector2(R - 0.015, -w + 0.025),
    new THREE.Vector2(R, -w + 0.06),
    new THREE.Vector2(R, w - 0.06),
    new THREE.Vector2(R - 0.015, w - 0.025),
    new THREE.Vector2(R - 0.055, w),
    new THREE.Vector2(r0, w)
  ];
  const g = new THREE.LatheGeometry(pts, 36);
  g.rotateZ(Math.PI / 2); // محور الإطار أصبح محور X (الكفر واقف بشكل صحيح على الأرض)
  g.computeVertexNormals();
  return g;
}

function buildWheel(R, offroad) {
  const pivot = new THREE.Group();
  const steer = new THREE.Group(); // يلتف حول Y (يمين/يسار)
  const spin = new THREE.Group();  // يدور حول X (دوران مع السرعة)
  pivot.add(steer);
  steer.add(spin);

  const w = offroad ? 0.135 : 0.115;
  // الإطار المطاطي
  const tyre = new THREE.Mesh(tyreGeom(R, w), tyreMat);
  tyre.castShadow = true;
  tyre.receiveShadow = true;
  spin.add(tyre);

  // الجنط الداخلي
  const rimCyl = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.64, R * 0.64, w * 1.68, 32), darkMat);
  rimCyl.rotation.z = Math.PI / 2;
  spin.add(rimCyl);

  // حافة الجنط الخارجية
  const rimRing = new THREE.Mesh(new THREE.TorusGeometry(R * 0.61, 0.022, 12, 36), rimMat);
  rimRing.rotation.y = Math.PI / 2;
  const ringLeft = rimRing.clone(); ringLeft.position.x = -w * 0.85;
  const ringRight = rimRing.clone(); ringRight.position.x = w * 0.85;
  spin.add(ringLeft, ringRight);

  // الأذرع (Spokes)
  const spokes = offroad ? 6 : 10;
  for (let k = 0; k < spokes; k++) {
    const a = (k / spokes) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.BoxGeometry(w * 1.75, R * 0.56, offroad ? 0.055 : 0.032), rimMat);
    sp.position.set(0, Math.sin(a) * R * 0.28, Math.cos(a) * R * 0.28);
    sp.rotation.x = -a;
    spin.add(sp);
  }

  // مركز الجنط (Hub cap)
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.18, R * 0.2, w * 1.88, 20), chromeMat);
  hub.rotation.z = Math.PI / 2;
  spin.add(hub);

  // الهوب والكاليبر داخل الجنط
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.45, R * 0.45, 0.035, 24), discMat);
  disc.rotation.z = Math.PI / 2;
  steer.add(disc);
  const cal = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.1), caliperMat);
  cal.position.set(0, R * 0.28, -R * 0.25);
  steer.add(cal);

  return { pivot, steer, spin };
}

function buildCar(s) {
  const g = new THREE.Group();
  const L = s.L, W = s.W, hl = L / 2, cg = s.cg, bt = s.bt, H = s.H;
  const cx0 = s.cab[0] * L, cx1 = s.cab[1] * L, rr = s.rake[0], rf = s.rake[1];
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: s.color, metalness: 0.48, roughness: 0.22,
    clearcoat: 1.0, clearcoatRoughness: 0.04, envMapIntensity: 1.45
  });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4d6, emissiveIntensity: 0.45 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0x990000, emissive: 0xff1e1e, emissiveIntensity: 0.45 });
  const drlMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  // هيكل سفلي ناعم جداً بمنحنيات (بدون حواف صندوقية)
  const body = new THREE.Shape();
  body.moveTo(-hl + 0.18, cg);
  body.lineTo(hl - 0.22, cg);
  body.quadraticCurveTo(hl + 0.02, cg, hl + 0.02, cg + 0.22);
  body.lineTo(hl, bt - 0.14);
  body.quadraticCurveTo(hl - 0.02, bt + 0.02, hl - 0.32, bt);
  body.lineTo(cx1, bt + 0.02);
  body.lineTo(cx0, bt + 0.02);
  body.lineTo(-hl + 0.18, bt + s.trunk);
  body.quadraticCurveTo(-hl, bt + s.trunk - 0.02, -hl, bt + s.trunk - 0.22);
  body.lineTo(-hl, cg + 0.2);
  body.quadraticCurveTo(-hl, cg, -hl + 0.18, cg);
  const bodyMesh = new THREE.Mesh(extrudeZ(body, W - 0.18, 0.09), bodyMat);
  bodyMesh.castShadow = true; bodyMesh.receiveShadow = true;
  g.add(bodyMesh);

  // كبينة زجاجية ناعمة ومنحنية
  const gs = new THREE.Shape();
  gs.moveTo(cx0 - 0.02, bt - 0.01);
  gs.quadraticCurveTo(cx0 + rr * 0.4, H - 0.12, cx0 + rr + 0.04, H - 0.07);
  gs.lineTo(cx1 - rf - 0.04, H - 0.07);
  gs.quadraticCurveTo(cx1 - rf * 0.35, H - 0.1, cx1 + 0.02, bt - 0.01);
  gs.closePath();
  g.add(new THREE.Mesh(extrudeZ(gs, W * 0.85, 0.045), glassMat));

  // سقف منحني
  const rs = new THREE.Shape();
  rs.moveTo(cx0 + rr, H - 0.08);
  rs.quadraticCurveTo((cx0 + cx1) / 2, H + 0.04, cx1 - rf, H - 0.08);
  rs.lineTo(cx1 - rf, H - 0.01);
  rs.quadraticCurveTo((cx0 + cx1) / 2, H + 0.08, cx0 + rr, H - 0.01);
  rs.closePath();
  const roof = new THREE.Mesh(extrudeZ(rs, W - 0.22, 0.04), bodyMat);
  roof.castShadow = true; g.add(roof);

  // أقواس رفارف بارزة فوق الكفرات الأربعة
  const tw = W / 2 - 0.09, hz = s.wb / 2;
  const archGeo = new THREE.TorusGeometry(s.R + 0.07, 0.055, 10, 24, Math.PI);
  for (const [lx, lz] of [[-tw, -hz], [tw, -hz], [-tw, hz], [tw, hz]]) {
    const arch = new THREE.Mesh(archGeo, s.id === 'camry' ? bodyMat : darkMat);
    arch.rotation.y = Math.PI / 2;
    arch.position.set(lx + (lx < 0 ? -0.02 : 0.02), s.R + 0.03, lz);
    g.add(arch);
  }

  // مرايا جانبية
  const mirZ = -cx1 + 0.3;
  const mMat = s.extras.includes('chrome_mirrors') ? chromeMat : bodyMat;
  for (const sx of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.12), mMat);
    m.position.set(sx * (W / 2 + 0.07), bt + 0.18, mirZ);
    m.castShadow = true; g.add(m);
  }

  // صدامات وشبك أمامي
  const bmpMat = s.extras.includes('chrome') ? chromeMat : darkMat;
  const fBump = new THREE.Mesh(new THREE.BoxGeometry(W + 0.02, 0.24, 0.22), bmpMat);
  fBump.position.set(0, cg + 0.15, -hl - 0.02); fBump.castShadow = true; g.add(fBump);
  const rBump = new THREE.Mesh(new THREE.BoxGeometry(W + 0.02, 0.24, 0.20), bmpMat);
  rBump.position.set(0, cg + 0.16, hl + 0.02); rBump.castShadow = true; g.add(rBump);

  const grilleH = s.id === 'camry' ? 0.24 : (bt - cg) * 0.48;
  const grilleW = s.extras.includes('grille_wide') ? W * 0.78 : W * 0.62;
  const grille = new THREE.Mesh(new THREE.BoxGeometry(grilleW, grilleH, 0.08), s.extras.includes('chrome') ? chromeMat : darkMat);
  grille.position.set(0, cg + (bt - cg) * 0.56, -hl + 0.03); g.add(grille);

  // لوحات أرقام سعودية
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xf6f6f6, roughness: 0.4 });
  const fPlate = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.02), plateMat);
  fPlate.position.set(0, cg + 0.18, -hl - 0.13); g.add(fPlate);
  const rPlate = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.02), plateMat);
  rPlate.position.set(0, cg + 0.22, hl + 0.13); g.add(rPlate);

  // حوض البيك أب (هايلوكس وشاص)
  if (s.bed) {
    const bedZ0 = -cx0, bedZ1 = hl, bedLen = bedZ1 - bedZ0;
    for (const sx of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.48, bedLen), bodyMat);
      rail.position.set(sx * (W / 2 - 0.045), bt - 0.02, (bedZ0 + bedZ1) / 2);
      rail.castShadow = true; g.add(rail);
    }
    const tail = new THREE.Mesh(new THREE.BoxGeometry(W * 0.94, 0.46, 0.08), bodyMat);
    tail.position.set(0, bt - 0.02, hl - 0.03); g.add(tail);
    const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(W * 0.9, 0.05, bedLen), darkMat);
    bedFloor.position.set(0, bt - 0.24, (bedZ0 + bedZ1) / 2); g.add(bedFloor);
  }

  // إضافات خاصة بكل موديل
  if (s.extras.includes('spoiler')) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(W * 0.82, 0.05, 0.16), bodyMat);
    sp.position.set(0, bt + s.trunk + 0.05, hl - 0.14); sp.castShadow = true; g.add(sp);
  }
  if (s.extras.includes('rollbar')) {
    const barZ = -cx0 + 0.18;
    const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, W * 0.86, 12), chromeMat);
    topBar.rotation.z = Math.PI / 2; topBar.position.set(0, H - 0.05, barZ); g.add(topBar);
    for (const sx of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.85, 10), chromeMat);
      leg.position.set(sx * (W * 0.42), bt + 0.35, barZ + 0.22); leg.rotation.x = 0.5; g.add(leg);
    }
  }
  if (s.extras.includes('bullbar')) {
    const bb = new THREE.Mesh(new THREE.BoxGeometry(W * 0.65, 0.32, 0.08), darkMat);
    bb.position.set(0, cg + 0.44, -hl - 0.11); g.add(bb);
  }
  if (s.extras.includes('snorkel')) {
    const sn = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.05, 12), darkMat);
    sn.position.set(W / 2 - 0.02, bt + 0.45, -cx1 + 0.22); sn.rotation.x = 0.18; g.add(sn);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.14), darkMat);
    cap.position.set(W / 2 - 0.02, H - 0.04, -cx1 + 0.32); g.add(cap);
  }
  if (s.extras.includes('rack')) {
    const len = (cx1 - cx0) * 0.78, zc = -(cx0 + cx1) / 2;
    for (const sx of [-0.62, 0.62]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, len), darkMat);
      r.position.set(sx, H + 0.05, zc); g.add(r);
    }
    for (const dz of [-len / 2.6, 0, len / 2.6]) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.04, 0.06), darkMat);
      c.position.set(0, H + 0.08, zc + dz); g.add(c);
    }
  }

  // الداخلية
  const dashZ = -cx1 + 0.35, seatZ = dashZ + 0.85, wheelZ = dashZ + 0.35;
  const dash = new THREE.Mesh(new THREE.BoxGeometry(W * 0.84, 0.32, 0.5), darkMat);
  dash.position.set(0, bt + 0.22, dashZ - 0.1); g.add(dash);
  for (const sx of [-0.36, 0.36]) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.5), leatherMat);
    base.position.set(sx, bt - 0.02, seatZ);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.65, 0.1), leatherMat);
    back.position.set(sx, bt + 0.3, seatZ + 0.22);
    g.add(base, back);
  }
  if (!s.bed) {
    const rear = new THREE.Mesh(new THREE.BoxGeometry(W * 0.8, 0.5, 0.45), leatherMat);
    rear.position.set(0, bt + 0.2, seatZ + 1.0); g.add(rear);
  }

  const gaugeCanvas = document.createElement('canvas');
  gaugeCanvas.width = 512; gaugeCanvas.height = 256;
  const gaugeTex = new THREE.CanvasTexture(gaugeCanvas);
  gaugeTex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.2), new THREE.MeshBasicMaterial({ map: gaugeTex }));
  screen.position.set(-0.36, bt + 0.42, dashZ - 0.34); screen.rotation.x = -0.35; g.add(screen);

  const wrap = new THREE.Group();
  wrap.position.set(-0.36, bt + 0.48, wheelZ); wrap.rotation.x = -0.45;
  const steerWheelSpin = new THREE.Group(); wrap.add(steerWheelSpin);
  steerWheelSpin.add(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 10, 28), leatherMat));
  for (let k = 0; k < 3; k++) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.025, 0.02), darkMat);
    sp.rotation.z = (k / 3) * Math.PI; steerWheelSpin.add(sp);
  }
  g.add(wrap);

  // الأبواب
  const doors = [];
  const doorH = bt - cg + 0.12;
  const doorLen = 0.88;
  for (const side of [-1, 1]) for (const pz of [seatZ - 0.5, ...(s.bed ? [] : [seatZ + 0.48])]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * (W / 2 - 0.01), cg + 0.14, pz);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.05, doorH, doorLen), bodyMat);
    panel.position.set(0, doorH / 2, doorLen / 2); panel.castShadow = true; pivot.add(panel);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, 0.18), s.extras.includes('chrome') ? chromeMat : darkMat);
    handle.position.set(side * 0.035, doorH * 0.68, doorLen * 0.72); pivot.add(handle);
    g.add(pivot);
    doors.push({ pivot, side, open: 0 });
  }

  // الكفرات الأربعة (مصلّحة بالكامل)
  const wheels = [];
  const isOffroad = s.id !== 'camry';
  for (const [lx, lz] of [[-tw, -hz], [tw, -hz], [-tw, hz], [tw, hz]]) {
    const w = buildWheel(s.R, isOffroad);
    w.pivot.position.set(lx, s.R, lz);
    g.add(w.pivot);
    wheels.push({ ...w, lx, lz, front: lz < 0 });
  }
  // كفر احتياطي خلفي مثبت بشكل صحيح
  if (s.extras.includes('spare')) {
    const sp = new THREE.Mesh(tyreGeom(s.R * 0.92, 0.12), tyreMat);
    sp.position.set(0, bt + 0.08, hl + 0.16);
    sp.rotation.y = Math.PI / 2;
    g.add(sp);
  }

  // الإضاءة الأمامية والخلفية (واقعية مع شريط DRL)
  const lampY = cg + (bt - cg) * 0.62;
  for (const sx of [-1, 1]) {
    const hd = s.extras.includes('roundlights')
      ? new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 24), headMat)
      : new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.06), headMat);
    if (s.extras.includes('roundlights')) hd.rotation.x = Math.PI / 2;
    hd.position.set(sx * (W / 2 - 0.30), lampY, -hl + 0.01);
    g.add(hd);
    if (s.extras.includes('led_bar')) {
      const drl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.025, 0.065), drlMat);
      drl.position.set(sx * (W / 2 - 0.30), lampY - 0.065, -hl + 0.01);
      g.add(drl);
    }
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.06), tailMat);
    tl.position.set(sx * (W / 2 - 0.30), cg + (bt - cg) * 0.68, hl - 0.01);
    g.add(tl);
  }
  const spots = [];
  for (const sx of [-1, 1]) {
    const sp = new THREE.SpotLight(0xfff1d6, 0, 115, 0.55, 0.42, 1.4);
    sp.position.set(sx * (W / 2 - 0.35), lampY, -hl);
    sp.target.position.set(sx * (W / 2 - 0.35), 0.25, -hl - 35);
    g.add(sp, sp.target);
    spots.push(sp);
  }

  return {
    group: g, wheels, doors, spots, bodyMat, headMat, tailMat, steerWheelSpin,
    gaugeCanvas, gaugeTex,
    eye: new THREE.Vector3(-0.36, bt + 0.45, seatZ + 0.05),
    hoodPos: new THREE.Vector3(0, bt + 0.18, -hl + 0.3)
  };
}

// ============ car state & physics ============
let car = null;
function spawnCar(index) {
  if (car) world.remove(car.group);
  const spec = CARS[index];
  const built = buildCar(spec);
  if (carColor) built.bodyMat.color.set(carColor);
  world.add(built.group);
  car = {
    spec, ...built,
    x: 0, z: 0, h: 0, vx: 0, vy: 0, r: 0,
    steer: 0, thr: 0, brk: 0, gear: 0, rpm: IDLE, rev: false, fdrive: 0,
    awd: spec.awd, wheelspin: false, slip: 0, axLong: 0, ayLat: 0, mu: 1, onRoadNow: true,
    groundY: 0, pO: 0, pV: 0, rO: 0, rV: 0,
    lightMode: 0, doorsTarget: 0, crashes: 0
  };
}
spawnCar(0);

function toWorld(c, lx, lz) {
  const ch = Math.cos(c.h), sh = Math.sin(c.h);
  return [c.x + lx * ch + lz * sh, c.z - lx * sh + lz * ch];
}
function tyre(a) { return Math.sin(1.4 * Math.atan(6 * a)); }

function physics(c, dt, inp) {
  const s = c.spec, m = s.mass, G = 9.81, R = s.R, lf = s.wb / 2, lr = s.wb / 2;
  const mu = c.mu;
  const rev = inp.rev;
  if (!rev) {
    if (c.gear < 0) c.gear = 0;
    const rpmNow = Math.abs(c.vx) / (2 * Math.PI * R) * 60 * GEARS[c.gear] * FD;
    if (rpmNow > 6300 && c.gear < GEARS.length - 1) c.gear++;
    else if (rpmNow < 1650 && c.gear > 0) c.gear--;
  }
  const ratio = rev ? 3.2 : GEARS[c.gear] * FD;
  let rpm = Math.abs(c.vx) / (2 * Math.PI * R) * 60 * ratio;
  rpm = clamp(Math.max(rpm, IDLE + inp.thr * 1800), IDLE, 7000);
  c.rpm = rpm;
  const x = (rpm - 3800) / 3600;
  const curve = clamp(1 - 0.52 * x * x, 0.4, 1);
  let Fdrive = inp.thr * s.torque * curve * ratio * 0.92 / R;
  if (rev) Fdrive = -Fdrive;
  if (!rev && c.vx > s.topKmh / 3.6) Fdrive = 0;
  if (rev && c.vx < -9.5) Fdrive = 0;
  const cap = (c.awd ? 1.05 : 0.6) * mu * m * G * 1.1;
  let wheelspin = false;
  if (Fdrive > cap) { Fdrive = cap; wheelspin = true; }
  if (Fdrive < -cap) { Fdrive = -cap; wheelspin = true; }
  c.wheelspin = wheelspin;
  c.brk = inp.brk;
  const Fb = inp.brk * s.brakeG * m * G;
  const delta = c.steer * s.steerMax / (1 + Math.abs(c.vx) * 0.028);
  const Dr0 = 0.55 * m * G * mu;
  const N = 4, h = dt / N;
  for (let i = 0; i < N; i++) {
    const sgn0 = Math.sign(c.vx);
    const vxa = Math.max(Math.abs(c.vx), 1.0);
    const af = Math.atan2(c.vy + lf * c.r, vxa) - delta;
    const ar = Math.atan2(c.vy - lr * c.r, vxa);
    const rearMu = (inp.hb ? 0.35 : 1) * (wheelspin ? 0.86 : 1);
    const Fyf = -Dr0 * tyre(af);
    const Fyr = -Dr0 * rearMu * tyre(ar);
    const drag = 0.42 * c.vx * Math.abs(c.vx);
    const roll = Math.abs(c.vx) > 0.2 ? 0.012 * m * G * Math.sign(c.vx) : 0;
    let Fx = Fdrive - drag - roll;
    if (Math.abs(c.vx) > 0.05) Fx -= Math.sign(c.vx) * Fb;
    const ax = (Fx - Fyf * Math.sin(delta)) / m + c.vy * c.r;
    const ay = (Fyf * Math.cos(delta) + Fyr) / m - c.vx * c.r;
    const yawAcc = (lf * Fyf * Math.cos(delta) - lr * Fyr) / s.Iz * smooth(0, 2.2, Math.abs(c.vx));
    c.vx += ax * h; c.vy += ay * h; c.r += yawAcc * h;
    if (inp.brk > 0 && Math.sign(c.vx) !== sgn0 && sgn0 !== 0) c.vx = 0;
    c.axLong = ax; c.ayLat = ay;
    c.slip = Math.max(Math.abs(af), Math.abs(ar));
  }
  c.r = clamp(c.r, -3.2, 3.2);
}

function collide(c) {
  const R = 1.35;
  const fx = -Math.sin(c.h), fz = -Math.cos(c.h), lx = -Math.cos(c.h), lz = Math.sin(c.h);
  for (const o of obstacles) {
    const qx = clamp(c.x, o.x0, o.x1), qz = clamp(c.z, o.z0, o.z1);
    const dx = c.x - qx, dz = c.z - qz;
    const d2 = dx * dx + dz * dz;
    if (d2 >= R * R) continue;
    let nx, nz, pen; const d = Math.sqrt(d2);
    if (d > 1e-4) { nx = dx / d; nz = dz / d; pen = R - d; }
    else {
      const ex = Math.min(c.x - o.x0, o.x1 - c.x), ez = Math.min(c.z - o.z0, o.z1 - c.z);
      if (ex < ez) { nx = c.x - o.x0 < o.x1 - c.x ? -1 : 1; nz = 0; }
      else { nz = c.z - o.z0 < o.z1 - c.z ? -1 : 1; nx = 0; }
      pen = R;
    }
    c.x += nx * pen; c.z += nz * pen;
    const wx = fx * c.vx + lx * c.vy, wz = fz * c.vx + lz * c.vy;
    const vn = wx * nx + wz * nz;
    if (vn < 0) {
      const e = 0.25;
      const nwx = wx - (1 + e) * vn * nx, nwz = wz - (1 + e) * vn * nz;
      c.vx = fx * nwx + fz * nwz; c.vy = lx * nwx + lz * nwz; c.r *= 0.5;
      if (-vn > 3) onCrash(-vn);
    }
  }
}

// ============ audio ============
let actx = null, master, engOsc, engFilter, engGain, noiseBuf, tyreGain, tyreFilter, windGain;
function initAudio() {
  if (actx) return;
  try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  master = actx.createGain(); master.gain.value = settings.master; master.connect(actx.destination);
  engOsc = actx.createOscillator(); engOsc.type = 'sawtooth';
  engFilter = actx.createBiquadFilter(); engFilter.type = 'lowpass'; engFilter.frequency.value = 500;
  engGain = actx.createGain(); engGain.gain.value = 0;
  engOsc.connect(engFilter).connect(engGain).connect(master); engOsc.start();
  noiseBuf = actx.createBuffer(1, actx.sampleRate * 2, actx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const tsrc = actx.createBufferSource(); tsrc.buffer = noiseBuf; tsrc.loop = true;
  tyreFilter = actx.createBiquadFilter(); tyreFilter.type = 'bandpass'; tyreFilter.frequency.value = 1800; tyreFilter.Q.value = 1.2;
  tyreGain = actx.createGain(); tyreGain.gain.value = 0;
  tsrc.connect(tyreFilter).connect(tyreGain).connect(master); tsrc.start();
  const wsrc = actx.createBufferSource(); wsrc.buffer = noiseBuf; wsrc.loop = true;
  const wf = actx.createBiquadFilter(); wf.type = 'lowpass'; wf.frequency.value = 600;
  windGain = actx.createGain(); windGain.gain.value = 0;
  wsrc.connect(wf).connect(windGain).connect(master); wsrc.start();
}
function playCrash(strength) {
  if (!actx) return;
  const src = actx.createBufferSource(); src.buffer = noiseBuf;
  const f = actx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
  const g = actx.createGain(); const now = actx.currentTime;
  g.gain.setValueAtTime(settings.fx * strength, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
  src.connect(f).connect(g).connect(master); src.start(now, Math.random()); src.stop(now + 0.65);
}
function onCrash(imp) {
  car.crashes++; cam.shake = Math.min(0.8, imp * 0.02);
  playCrash(clamp(imp / 15, 0.2, 1));
}
function updateAudio() {
  if (!actx) return;
  master.gain.setTargetAtTime(settings.master, actx.currentTime, 0.05);
  const active = state === 'world';
  const freq = (car.rpm / 60) * 2 * car.spec.eng;
  engOsc.frequency.setTargetAtTime(freq, actx.currentTime, 0.03);
  engFilter.frequency.setTargetAtTime(400 + inp.thr * 1400, actx.currentTime, 0.05);
  const eg = active ? settings.engine * (0.1 + 0.35 * inp.thr + 0.1 * smooth(0, 30, Math.abs(car.vx))) : 0;
  engGain.gain.setTargetAtTime(eg * 0.5, actx.currentTime, 0.05);
  const slipK = clamp(car.slip * 4, 0, 1) * smooth(4, 12, Math.abs(car.vx)) + (inp.hb && Math.abs(car.vx) > 4 ? 0.6 : 0) + (car.wheelspin ? 0.4 : 0);
  tyreGain.gain.setTargetAtTime(active ? settings.fx * 0.35 * clamp(slipK, 0, 1) : 0, actx.currentTime, 0.05);
  windGain.gain.setTargetAtTime(active ? settings.fx * 0.12 * smooth(10, 40, Math.abs(car.vx)) : 0, actx.currentTime, 0.2);
}

// ============ input (keyboard + touch + gamepad) ============
const keys = {};
const tkeys = { left: false, right: false, up: false, down: false, hb: false };
const inp = { thr: 0, brk: 0, steer: 0, hb: false, rev: false };
const cam = { mode: 0, modes: ['chase', 'far', 'hood', 'interior'], dist: 8.2, orbit: 0, shake: 0, pos: new THREE.Vector3(), look: new THREE.Vector3(), init: false };
const MODE_AR = ['خارجية', 'بعيدة', 'من الغطاء', 'داخلية'];

window.addEventListener('keydown', (e) => {
  initAudio(); keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (e.code === 'Escape') {
    if (state === 'world') setState('pause');
    else if (state === 'pause') setState('world');
    return;
  }
  if (state !== 'world') return;
  if (e.code === 'KeyC') cam.mode = (cam.mode + 1) % 4;
  if (e.code === 'KeyO') car.doorsTarget = car.doorsTarget ? 0 : 1;
  if (e.code === 'KeyL') car.lightMode = (car.lightMode + 1) % 3;
  if (e.code === 'KeyF') car.awd = !car.awd;
  if (e.code === 'KeyR') resetCar();
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });
window.addEventListener('pointerdown', () => initAudio(), { once: true });

for (const btn of document.querySelectorAll('[data-tkey]')) {
  const k = btn.dataset.tkey;
  const on = (e) => { e.preventDefault(); initAudio(); tkeys[k] = true; btn.classList.add('on'); };
  const off = (e) => { e.preventDefault(); tkeys[k] = false; btn.classList.remove('on'); };
  btn.addEventListener('pointerdown', on);
  btn.addEventListener('pointerup', off);
  btn.addEventListener('pointercancel', off);
  btn.addEventListener('pointerleave', off);
}
$('tPause').onclick = () => setState(state === 'world' ? 'pause' : 'world');
$('tCam').onclick = () => { cam.mode = (cam.mode + 1) % 4; };
$('tLight').onclick = () => { car.lightMode = (car.lightMode + 1) % 3; };
$('tDoor').onclick = () => { car.doorsTarget = car.doorsTarget ? 0 : 1; };
$('tAwd').onclick = () => { car.awd = !car.awd; };
$('tReset').onclick = () => resetCar();

function gamepadState() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const p = pads && pads[0]; if (!p) return null;
  const ax = p.axes[0] || 0;
  const rt = p.buttons[7] ? p.buttons[7].value : 0;
  const lt = p.buttons[6] ? p.buttons[6].value : 0;
  return { steer: Math.abs(ax) > 0.1 ? -ax : 0, thr: rt, brk: lt, hb: !!(p.buttons[0] && p.buttons[0].pressed) };
}

function readInput(dt) {
  const gp = gamepadState();
  const up = keys.KeyW || keys.ArrowUp || tkeys.up;
  const dn = keys.KeyS || keys.ArrowDown || tkeys.down;
  const lf = keys.KeyA || keys.ArrowLeft || tkeys.left;
  const rt = keys.KeyD || keys.ArrowRight || tkeys.right;
  let steerT = (lf ? 1 : 0) - (rt ? 1 : 0);
  if (gp && gp.steer !== 0) steerT = gp.steer;
  const sens = settings.steerSens;
  if (gp && gp.steer !== 0) car.steer = steerT;
  else car.steer = approach(car.steer, steerT, dt * (steerT ? 3.8 : 6.0) * sens);
  const rev = dn && Math.abs(car.vx) < 1.5 && !up && !(gp && gp.thr > 0.05);
  const thrT = rev ? 0.92 : (up ? 1 : (gp ? gp.thr : 0));
  inp.thr = approach(inp.thr, thrT, dt * 2.6);
  inp.brk = (!rev && dn) ? 1 : (gp ? gp.brk : 0);
  inp.hb = !!(keys.Space || tkeys.hb || (gp && gp.hb));
  inp.rev = rev; car.rev = rev;
}

// ============ world update ============
let worldHour = 10, envTimer = 1;
const sunVec = new THREE.Vector3(1, 0.5, 0.3).normalize();
const SUNSET = { dayCol: new THREE.Color(0xbfd9ef), nightCol: new THREE.Color(0x0b1019) };
const warm = new THREE.Color(0xff9d5c), white = new THREE.Color(0xfff3e0);
const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3();
let elev = 0;

function updateSunAndEnv(dt) {
  const th = ((worldHour - 6) / 24) * Math.PI * 2;
  elev = Math.sin(th);
  sunVec.set(Math.cos(th), elev, 0.3).normalize();
  const day = smooth(-0.05, 0.25, elev), dark = wcur.dark;
  sun.color.copy(warm).lerp(white, smooth(0, 0.4, elev));
  sun.intensity = Math.max(0, smooth(-0.05, 0.12, elev)) * 3.3 * wcur.sunK * (1 - 0.3 * dark);
  moon.intensity = (1 - day) * 0.25;
  hemi.intensity = lerp(0.16, 0.92, day) * (1 - 0.35 * dark);
  const fogCol = SUNSET.nightCol.clone().lerp(SUNSET.dayCol, day).lerp(new THREE.Color(0x6e7a88), wcur.dark);
  if (!world.fog) world.fog = new THREE.FogExp2(fogCol, wcur.fog);
  world.fog.color.copy(fogCol); world.fog.density = wcur.fog / settings.fog;
  hemi.color.copy(fogCol).lerp(new THREE.Color(0xffffff), 0.3);
  stars.material.opacity = (1 - smooth(-0.05, 0.15, elev)) * 0.9 * (1 - wcur.cloud * 0.6);
  cloudMat.opacity = clamp(0.06 + wcur.cloud * 0.8, 0, 1);
  cloudMat.color.setRGB(1 - wcur.rain * 0.5 - dark * 0.3, 1 - wcur.rain * 0.45 - dark * 0.3, 1 - wcur.rain * 0.35 - dark * 0.25);
  setSkyUniforms(sky, sunVec, wcur.turb);
  envTimer += dt;
  if (envTimer > 0.7) {
    envTimer = 0; setSkyUniforms(envSky, sunVec, wcur.turb);
    const rt = pmrem.fromScene(envScene, 0, 0.1, 1000);
    if (world.userData.env) world.userData.env.dispose();
    world.userData.env = rt; world.environment = rt.texture;
  }
  roadMat.roughness = lerp(0.78, 0.28, wcur.wet);
  roadMat.color.setHex(0x26282c).multiplyScalar(1 - 0.25 * wcur.wet);
  groundMat.roughness = lerp(0.94, 0.6, wcur.wet);
}

function updateWeather(dt) {
  const T = WEATHER[weather], k = Math.min(1, dt * 0.8);
  for (const key of Object.keys(T)) wcur[key] += (T[key] - wcur[key]) * k;
  rain.position.copy(camera.position); rain.position.y -= 30; rainT += dt;
  const pos = rainGeo.attributes.position.array;
  for (let i = 0; i < RAIN_N; i++) {
    const bx = rainBase[i * 3], bz = rainBase[i * 3 + 2];
    const y = ((rainBase[i * 3 + 1] - rainT * 40) % 60 + 60) % 60 - 30;
    pos[i * 6] = bx; pos[i * 6 + 1] = y; pos[i * 6 + 2] = bz;
    pos[i * 6 + 3] = bx - 0.1; pos[i * 6 + 4] = y + 1.2; pos[i * 6 + 5] = bz;
  }
  rainGeo.attributes.position.needsUpdate = true;
  rainMat.opacity = 0.4 * wcur.rain; rain.visible = wcur.rain > 0.02;
  for (const cl of clouds) { cl.position.x += dt * 6; if (cl.position.x > 3000) cl.position.x = -3000; }
}

function updateCar(dt) {
  const c = car, s = c.spec;
  c.onRoadNow = onRoad(c.x, c.z);
  c.mu = (c.onRoadNow ? 1 : 0.65) * (1 - 0.2 * wcur.wet);
  physics(c, dt, inp);
  const fx = -Math.sin(c.h), fz = -Math.cos(c.h), lx = -Math.cos(c.h), lz = Math.sin(c.h);
  c.x += (fx * c.vx + lx * c.vy) * dt;
  c.z += (fz * c.vx + lz * c.vy) * dt;
  c.h += c.r * dt;
  collide(c);
  c.x = clamp(c.x, -2330, 2330); c.z = clamp(c.z, -2330, 2330);

  const tw = s.W / 2 - 0.09, hz = s.wb / 2;
  const gh = [];
  for (const [lx2, lz2] of [[-tw, -hz], [tw, -hz], [-tw, hz], [tw, hz]]) {
    const [wx, wz] = toWorld(c, lx2, lz2); gh.push(terrainH(wx, wz));
  }
  const front = (gh[0] + gh[1]) / 2, rear = (gh[2] + gh[3]) / 2, left = (gh[0] + gh[2]) / 2, right = (gh[1] + gh[3]) / 2;
  const baseH = (gh[0] + gh[1] + gh[2] + gh[3]) / 4;
  c.groundY = lerp(c.groundY, baseH, 1 - Math.exp(-dt * 20));
  const pitchGeo = Math.atan2(front - rear, s.wb);
  const rollGeo = Math.atan2(right - left, tw * 2);
  const pT = clamp(c.axLong * 0.011, -0.06, 0.06);
  const rT = clamp(-c.ayLat * 0.009, -0.07, 0.07);
  c.pV += ((pT - c.pO) * 90 - c.pV * 14) * dt; c.pO += c.pV * dt;
  c.rV += ((rT - c.rO) * 90 - c.rV * 14) * dt; c.rO += c.rV * dt;
  c.group.position.set(c.x, c.groundY, c.z);
  c.group.rotation.order = 'YXZ';
  c.group.rotation.set(pitchGeo + c.pO, c.h, rollGeo + c.rO);

  // دوران والتفاف الكفرات بشكل صحيح 100%
  for (const w of c.wheels) {
    w.steer.rotation.y = w.front ? c.steer * s.steerMax : 0;
    w.spin.rotation.x -= (c.vx / s.R) * dt;
  }
  if (c.steerWheelSpin) c.steerWheelSpin.rotation.z = c.steer * 1.4;
  c.group.updateMatrixWorld(true);

  for (const d of c.doors) {
    d.open = approach(d.open, c.doorsTarget ? 1.05 : 0, dt * 1.4);
    d.pivot.rotation.y = d.side * d.open;
  }
  const auto = wcur.dark > 0.1 || elev < 0.08;
  const lightsOn = c.lightMode === 1 || (c.lightMode === 0 && auto);
  for (const sp of c.spots) sp.intensity = approach(sp.intensity, lightsOn ? 75 : 0, dt * 200);
  c.headMat.emissiveIntensity = lightsOn ? 2.2 : 0.45;
  c.tailMat.emissiveIntensity = c.brk > 0.05 ? 2.8 : 0.45;

  if (!c.onRoadNow && Math.abs(c.vx) > 5) {
    for (const w of c.wheels) {
      if (w.front) continue;
      w.pivot.getWorldPosition(tmpV);
      tmpV2.set((Math.random() - 0.5) * 2, Math.random() * 1.2, (Math.random() - 0.5) * 2).multiplyScalar(1.4);
      tmpV2.addScaledVector(new THREE.Vector3(fx, 0, fz), -Math.abs(c.vx) * 0.25);
      if (Math.random() < 0.55) spawnPart(tmpV.clone(), tmpV2.clone(), 1.2 + Math.random() * 0.8, 1.0 + Math.random() * 0.6, 0xd8bf95);
    }
  }
  if (c.wheelspin) {
    for (const w of c.wheels) {
      if (w.front) continue;
      w.pivot.getWorldPosition(tmpV);
      if (Math.random() < 0.45) spawnPart(tmpV.clone(), new THREE.Vector3((Math.random() - 0.5), 1.2, (Math.random() - 0.5)), 1.6, 1.3, 0xd9d9d9);
    }
  }
}

function resetCar() {
  if (!car) return;
  const kx = Math.round(car.x / 140) * 140, kz = Math.round(car.z / 140) * 140;
  car.x = clamp(kx, -700, 700); car.z = clamp(kz, -700, 700);
  car.h = 0; car.vx = 0; car.vy = 0; car.r = 0;
}

function updateCamera(dt) {
  const c = car, mode = cam.modes[cam.mode];
  const fwdCam = (dist, height) => {
    const a = c.h + cam.orbit;
    return new THREE.Vector3(c.x + Math.sin(a) * dist, c.groundY + height, c.z + Math.cos(a) * dist);
  };
  let desired, look;
  if (mode === 'chase' || mode === 'far') {
    const d = mode === 'chase' ? cam.dist : cam.dist * 1.75;
    desired = fwdCam(d, mode === 'chase' ? 3.1 : 5.2);
    look = new THREE.Vector3(c.x, c.groundY + 1.25, c.z);
  } else if (mode === 'hood') {
    desired = c.group.localToWorld(c.hoodPos.clone());
    look = c.group.localToWorld(new THREE.Vector3(0, c.hoodPos.y, -30));
  } else {
    desired = c.group.localToWorld(c.eye.clone());
    look = c.group.localToWorld(new THREE.Vector3(c.eye.x, c.eye.y, c.eye.z - 30));
  }
  if (!cam.init) { cam.pos.copy(desired); cam.look.copy(look); cam.init = true; }
  const k = (mode === 'interior' || mode === 'hood') ? 1 : 1 - Math.exp(-dt * 9);
  cam.pos.lerp(desired, k); cam.look.lerp(look, k);
  cam.shake *= Math.exp(-dt * 6);
  const sh = cam.shake;
  camera.position.copy(cam.pos).add(new THREE.Vector3((Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh));
  camera.lookAt(cam.look);
  camera.fov = mode === 'interior' ? 72 : 60;
  camera.updateProjectionMatrix();
}

// ============ showroom ============
const show = new THREE.Scene();
show.background = new THREE.Color(0x0b0d12);
show.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const platform = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.6, 0.25, 96), new THREE.MeshStandardMaterial({ color: 0x151820, metalness: 0.65, roughness: 0.22 }));
platform.position.y = -0.125; platform.receiveShadow = true; show.add(platform);
const keyLight = new THREE.SpotLight(0xffffff, 110, 40, 0.55, 0.6, 1.2);
keyLight.position.set(-5, 8, 6); keyLight.castShadow = true; keyLight.target.position.set(0, 0.5, 0);
show.add(keyLight, keyLight.target);
const rimLight = new THREE.DirectionalLight(0x8cb4ff, 1.2);
rimLight.position.set(5, 4, -6); show.add(rimLight);
const showCam = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
let showCar = null, showAngle = 0.6, showDist = 8.4, showAuto = true;
function setShowCar(index) {
  if (showCar) show.remove(showCar.group);
  showCar = buildCar(CARS[index]);
  if (carColor) showCar.bodyMat.color.set(carColor);
  showCar.group.position.set(0, 0, 0);
  showCar.doorsTarget = 0;
  show.add(showCar.group);
}
setShowCar(0);

// ============ rendering ============
function applyQuality() {
  const q = QUALITY[settings.quality];
  renderer.setPixelRatio(Math.min(q.pr, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = q.shadows;
  sun.castShadow = q.shadows;
  sun.shadow.mapSize.set(q.shadow, q.shadow);
  if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
  sandTex.anisotropy = Math.min(q.aniso, maxAniso); sandTex.needsUpdate = true;
  keyLight.shadow.mapSize.set(q.shadow, q.shadow);
  if (keyLight.shadow.map) { keyLight.shadow.map.dispose(); keyLight.shadow.map = null; }
  keyLight.castShadow = q.shadows;
}
function resize() {
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  showCam.aspect = camera.aspect;
  showCam.updateProjectionMatrix();
}
window.addEventListener('resize', resize);

// ============ states & UI ============
let state = 'loading', prevState = 'menu';
function showScreen(id) {
  for (const el of document.querySelectorAll('.screen')) el.classList.remove('show');
  if (id === 'world') $('hud').classList.add('show'); else $('hud').classList.remove('show');
  $('touchControls').classList.toggle('active', id === 'world');
  if (id !== 'loading') { const el = $(id); if (el) el.classList.add('show'); }
}
function setState(s) {
  if (s === 'settings' && state !== 'settings') prevState = state;
  state = s;
  if (s === 'world' || s === 'pause') {
    for (const el of document.querySelectorAll('.screen')) el.classList.remove('show');
    $('hud').classList.add('show');
    $('touchControls').classList.toggle('active', s === 'world');
    if (s === 'pause') $('pause').classList.add('show');
  } else showScreen(s);
  if (s === 'showroom') { setShowCar(selectedCar); updateShowroomUI(); }
  if (s === 'menu') { $('hud').classList.remove('show'); $('touchControls').classList.remove('active'); }
}

function buildCarList() {
  const list = $('carList'); list.innerHTML = '';
  CARS.forEach((c, i) => {
    const b = document.createElement('button');
    b.className = 'carbtn' + (i === selectedCar ? ' on' : '');
    b.innerHTML = `${c.name}<small>${c.cls} · ${c.hp} حصان · ${c.awd ? 'دفع رباعي' : 'دفع خلفي'}</small>`;
    b.onclick = () => { selectedCar = i; setShowCar(i); buildCarList(); buildSpecs(); buildSwatches(); };
    list.appendChild(b);
  });
}
const SWATCH = ['#e9edf2', '#1d2b3a', '#8f1d21', '#cbb589', '#2d4a3a', '#b08d3c', '#111316'];
function buildSwatches() {
  const box = $('swatches'); box.innerHTML = '';
  for (const col of SWATCH) {
    const s = document.createElement('div');
    s.className = 'sw' + (carColor === col ? ' on' : '');
    s.style.background = col; s.title = col;
    s.onclick = () => { carColor = col; if (showCar) showCar.bodyMat.color.set(col); if (car) car.bodyMat.color.set(col); buildSwatches(); };
    box.appendChild(s);
  }
}
function buildSpecs() {
  const c = CARS[selectedCar];
  const bar = (v, max) => `<div class="bar"><i style="width:${Math.round(v / max * 100)}%"></i></div>`;
  $('specs').innerHTML = `
    <div class="spec">القوة: ${c.hp} حصان${bar(c.hp, 420)}</div>
    <div class="spec">عزم الدوران: ${c.torque} نيوتن·متر${bar(c.torque, 700)}</div>
    <div class="spec">أقصى سرعة: ${c.topKmh} كم/س${bar(c.topKmh, 230)}</div>
    <div class="spec">الوزن: ${c.mass} كجم${bar(c.mass, 2600)}</div>
    <div class="spec">الدفع: ${c.awd ? 'رباعي (F للتبديل)' : 'خلفي (F للتبديل)'}</div>`;
}
function updateShowroomUI() {
  $('shTitle').textContent = 'اختر سيارتك';
  $('btnDoors').textContent = (showCar && showCar.doorsTarget) ? 'إغلاق الأبواب' : 'فتح الأبواب';
  buildCarList(); buildSwatches(); buildSpecs();
}
$('btnDoors').onclick = () => {
  if (!showCar) return;
  showCar.doorsTarget = showCar.doorsTarget ? 0 : 1;
  $('btnDoors').textContent = showCar.doorsTarget ? 'إغلاق الأبواب' : 'فتح الأبواب';
};
$('btnDrive').onclick = () => startDriving();
function startDriving() {
  spawnCar(selectedCar);
  if (carColor) car.bodyMat.color.set(carColor);
  car.doorsTarget = 0; cam.init = false; cam.mode = 0; cam.orbit = 0;
  setState('world'); initAudio();
  if (actx && actx.state === 'suspended') actx.resume();
}

document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-act]'); if (!t) return;
  const a = t.dataset.act;
  if (a === 'select' || a === 'showroom' || a === 'changecar') setState('showroom');
  else if (a === 'settings') setState('settings');
  else if (a === 'back') setState(prevState === 'pause' ? 'pause' : 'menu');
  else if (a === 'resume') setState('world');
  else if (a === 'menu') setState('menu');
});
for (const tab of document.querySelectorAll('.tab')) {
  tab.onclick = () => {
    for (const t of document.querySelectorAll('.tab')) t.classList.remove('on');
    tab.classList.add('on');
    for (const p of document.querySelectorAll('[data-pane]')) p.hidden = p.dataset.pane !== tab.dataset.tab;
  };
}
$('qSel').value = settings.quality;
$('qSel').onchange = (e) => { settings.quality = e.target.value; applyQuality(); };
$('wSel').onchange = (e) => { weather = e.target.value; };
$('tSel').onchange = (e) => { settings.timeMode = e.target.value; };
$('hourR').oninput = (e) => { worldHour = parseFloat(e.target.value); settings.timeMode = 'manual'; $('tSel').value = 'manual'; updateHourTxt(); };
function updateHourTxt() {
  const h = Math.floor(worldHour), m = Math.round((worldHour - h) * 60);
  $('hourTxt').textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
$('visR').oninput = (e) => { settings.fog = parseFloat(e.target.value); $('visTxt').textContent = settings.fog.toFixed(2) + '×'; };
$('fpsC').onchange = (e) => { settings.fps = e.target.checked; $('fps').style.display = settings.fps ? 'block' : 'none'; };
$('touchC').checked = settings.touchUI;
$('touchC').onchange = (e) => { settings.touchUI = e.target.checked; document.body.classList.toggle('touch', settings.touchUI); };
$('masterR').oninput = (e) => { settings.master = parseFloat(e.target.value); };
$('engR').oninput = (e) => { settings.engine = parseFloat(e.target.value); };
$('fxR').oninput = (e) => { settings.fx = parseFloat(e.target.value); };
$('steerR').oninput = (e) => { settings.steerSens = parseFloat(e.target.value); $('steerTxt').textContent = settings.steerSens.toFixed(2); };
$('orbR').oninput = (e) => { settings.orbitSens = parseFloat(e.target.value); $('orbTxt').textContent = settings.orbitSens.toFixed(2); };

let dragging = false, lastX = 0;
canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; });
window.addEventListener('pointerup', () => { dragging = false; });
window.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const dx = e.clientX - lastX; lastX = e.clientX;
  if (state === 'world') cam.orbit += dx * 0.005 * settings.orbitSens;
  else if (state === 'showroom' || state === 'menu') { showAngle += dx * 0.008; showAuto = false; }
});
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  if (state === 'world') cam.dist = clamp(cam.dist + e.deltaY * 0.01, 4, 30);
  else if (state === 'showroom' || state === 'menu') showDist = clamp(showDist + e.deltaY * 0.005, 3, 12);
}, { passive: false });

// ============ HUD ============
function updateHUD() {
  if (state !== 'world' && state !== 'pause') return;
  const c = car;
  $('spd').textContent = Math.round(Math.abs(c.vx) * 3.6);
  $('gear').textContent = c.rev ? 'R' : (Math.abs(c.vx) < 0.3 && inp.thr < 0.05 ? 'N' : `D${c.gear + 1}`);
  $('rpmBar').style.width = `${clamp(c.rpm / 7000, 0, 1) * 100}%`;
  $('rpmTxt').textContent = `${Math.round(c.rpm)} RPM`;
  $('carName').textContent = CARS[selectedCar].name;
  $('modeTxt').textContent = `الدفع: ${c.awd ? 'رباعي' : 'خلفي'}${c.wheelspin ? ' · انزلاق' : ''}${c.onRoadNow ? '' : ' · رمال'}`;
  $('weatherTxt').textContent = `الطقس: ${WEATHER_AR[weather]}`;
  const hh = Math.floor(worldHour), mm = Math.round((worldHour - hh) * 60);
  $('timeTxt').textContent = `الوقت: ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  $('lightTxt').textContent = `الأنوار: ${['تلقائي', 'تشغيل', 'إطفاء'][c.lightMode]}`;
  $('camTxt').textContent = `الكاميرا: ${MODE_AR[cam.mode]}`;
  drawGauge(c);
}
function drawGauge(c) {
  const g = c.gaugeCanvas.getContext('2d');
  const W = 512, H = 256;
  g.fillStyle = '#05070a'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#ffffff'; g.font = 'bold 120px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(String(Math.round(Math.abs(c.vx) * 3.6)), W / 2, H / 2 - 10);
  g.fillStyle = '#d4af37'; g.font = '26px sans-serif'; g.fillText('km/h', W / 2, H / 2 + 75);
  const f = clamp(c.rpm / 7000, 0, 1);
  g.strokeStyle = '#2a2f38'; g.lineWidth = 12;
  g.beginPath(); g.arc(90, H / 2, 60, Math.PI * 0.75, Math.PI * 2.25); g.stroke();
  g.strokeStyle = f > 0.8 ? '#e74c3c' : '#2ecc71'; g.lineWidth = 12;
  g.beginPath(); g.arc(90, H / 2, 60, Math.PI * 0.75, Math.PI * 0.75 + f * Math.PI * 1.5); g.stroke();
  g.fillStyle = '#9aa4b2'; g.font = '18px sans-serif'; g.fillText('RPM', 90, H / 2 + 6);
  c.gaugeTex.needsUpdate = true;
}

// ============ main loop ============
let frames = 0, fpsT = 0, fpsVal = 0, last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  frames++; fpsT += dt;
  if (fpsT > 0.5) { fpsVal = Math.round(frames / fpsT); frames = 0; fpsT = 0; if (settings.fps) $('fps').textContent = `FPS ${fpsVal}`; }

  if (state === 'world') {
    if (settings.timeMode === 'auto') worldHour = (worldHour + dt * 0.04) % 24;
    updateHourTxt();
    readInput(dt);
    if (keys.KeyQ) cam.orbit -= dt * 1.6 * settings.orbitSens;
    if (keys.KeyE) cam.orbit += dt * 1.6 * settings.orbitSens;
    updateCar(dt); updateSunAndEnv(dt); updateWeather(dt); updateParts(dt); updateCamera(dt);
    sun.position.copy(car.group.position).addScaledVector(sunVec, 300);
    sunTarget.position.copy(car.group.position); sunTarget.updateMatrixWorld();
    moon.position.copy(car.group.position).addScaledVector(sunVec, -300); moon.target = sunTarget;
    stars.position.copy(camera.position);
    updateHUD(); renderer.render(world, camera);
  } else if (state === 'pause') {
    updateSunAndEnv(0); renderer.render(world, camera);
  } else if (state === 'menu' || state === 'showroom' || (state === 'settings' && prevState !== 'world' && prevState !== 'pause') || state === 'loading') {
    updateSunAndEnv(dt);
    if (showAuto) showAngle += dt * 0.22;
    showCam.position.set(Math.sin(showAngle) * showDist, 2.35, Math.cos(showAngle) * showDist);
    showCam.lookAt(0, 0.85, 0);
    if (showCar) {
      for (const dr of showCar.doors) {
        dr.open = approach(dr.open, showCar.doorsTarget ? 1.05 : 0, dt * 1.4);
        dr.pivot.rotation.y = dr.side * dr.open;
      }
    }
    showCam.aspect = camera.aspect; showCam.updateProjectionMatrix();
    renderer.render(show, showCam);
  } else {
    updateSunAndEnv(0); renderer.render(world, camera);
  }
  updateAudio();
  requestAnimationFrame(frame);
}

resize();
applyQuality();
updateHourTxt();
setTimeout(() => { $('loading').classList.remove('show'); setState('menu'); }, 350);
requestAnimationFrame(frame);
