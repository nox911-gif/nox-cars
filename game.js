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
let rand = mulberry32(20261230);
window.addEventListener('error', (e) => { $('err').textContent = 'خطأ: ' + (e.message || e); });

// ============ mobile orientation lock & settings ============
const isTouchDevice = ('ontouchstart' in window) || navigator.maxTouchPoints > 0 || window.innerWidth <= 900;
const settings = {
  quality: isTouchDevice ? 'medium' : 'high',
  map: 'thadiq',
  timeMode: 'manual',
  fog: 1, steerSens: 1.05, orbitSens: 1,
  master: 0.8, engine: 0.85, fx: 0.65, fps: false,
  touchUI: isTouchDevice
};
if (isTouchDevice) document.body.classList.add('touch');
function isPortraitBlocked() { return isTouchDevice && window.innerHeight > window.innerWidth; }

$('btnForceLandscape').onclick = async () => {
  try {
    if (document.documentElement.requestFullscreen && !document.fullscreenElement) await document.documentElement.requestFullscreen();
    if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape');
  } catch (e) {}
  resize();
};

const QUALITY = {
  low:    { pr: 0.8,  shadow: 1024, aniso: 1,  shadows: false },
  medium: { pr: 1.15, shadow: 1024, aniso: 4,  shadows: true },
  high:   { pr: 1.5,  shadow: 2048, aniso: 8,  shadows: true },
  ultra:  { pr: 2,    shadow: 4096, aniso: 16, shadows: true }
};
const WEATHER = {
  clear:  { fog: 0.00020, cloud: 0.18, rain: 0, wet: 0,    sunK: 1.08, turb: 2.8, dark: 0 },
  cloudy: { fog: 0.00055, cloud: 0.9,  rain: 0, wet: 0,    sunK: 0.5,  turb: 7,   dark: 0.15 },
  rain:   { fog: 0.0011,  cloud: 1,    rain: 1, wet: 1,    sunK: 0.28, turb: 9,   dark: 0.35 },
  fog:    { fog: 0.0062,  cloud: 0.35, rain: 0, wet: 0.25, sunK: 0.35, turb: 12,  dark: 0.2 }
};
const WEATHER_AR = { clear: 'صافٍ', cloudy: 'غائم', rain: 'مطر (وسم)', fog: 'ضباب' };
let weather = 'clear';
const wcur = { ...WEATHER.clear };
const GEARS = [3.6, 2.25, 1.55, 1.18, 0.94, 0.76];
const FD = 3.5;
const IDLE = 800;

// ============ cars (with Toyota badge flag) ============
const CARS = [
  { id: 'shas', brand: 'toyota', name: 'تويوتا شاص', cls: 'بيك أب صحراوي', color: '#cbb589', L: 5.05, W: 1.88, H: 1.96, cg: 0.33, bt: 1.04, cab: [0.04, 0.24], rake: [0.06, 0.10], trunk: -0.02, bed: true, R: 0.40, wb: 3.16, steerMax: 0.54, mass: 2180, torque: 450, hp: 228, topKmh: 180, Iz: 4400, brakeG: 0.88, awd: true, eng: 0.78, extras: ['snorkel', 'roundlights', 'bullbar', 'spare', 'winch'] },
  { id: 'landcruiser', brand: 'toyota', name: 'تويوتا لاندكروزر', cls: 'دفع رباعي فاخر', color: '#f3efe6', L: 4.98, W: 1.98, H: 1.95, cg: 0.28, bt: 1.06, cab: [-0.42, 0.26], rake: [0.14, 0.22], trunk: 0.02, R: 0.40, wb: 2.85, steerMax: 0.52, mass: 2560, torque: 650, hp: 409, topKmh: 210, Iz: 5100, brakeG: 0.92, awd: true, eng: 0.72, extras: ['chrome', 'rack', 'spare', 'chrome_mirrors', 'led_bar'] },
  { id: 'hilux', brand: 'toyota', name: 'تويوتا هايلوكس', cls: 'بيك أب غمارتين', color: '#e6eaef', L: 5.32, W: 1.88, H: 1.82, cg: 0.27, bt: 0.98, cab: [-0.04, 0.20], rake: [0.20, 0.28], trunk: -0.02, bed: true, R: 0.38, wb: 3.08, steerMax: 0.54, mass: 2020, torque: 460, hp: 204, topKmh: 190, Iz: 4100, brakeG: 0.90, awd: true, eng: 0.65, extras: ['rollbar', 'bullbar', 'chrome_mirrors', 'led_bar'] },
  { id: 'camry', brand: 'toyota', name: 'تويوتا كامري', cls: 'سيدان سبورت', color: '#eef2f6', L: 4.88, W: 1.84, H: 1.44, cg: 0.16, bt: 0.80, cab: [-0.22, 0.18], rake: [0.64, 0.50], trunk: 0.08, R: 0.33, wb: 2.82, steerMax: 0.56, mass: 1480, torque: 270, hp: 203, topKmh: 220, Iz: 2550, brakeG: 1.02, awd: false, eng: 0.92, extras: ['spoiler', 'grille_wide', 'led_bar', 'dual_exhaust'] },
  { id: 'bahbahani', brand: 'classic', name: 'بهبهاني 454', cls: 'كلاسيك دفع رباعي', color: '#8f1d21', L: 5.12, W: 1.98, H: 1.94, cg: 0.26, bt: 1.04, cab: [-0.40, 0.24], rake: [0.10, 0.16], trunk: 0.02, R: 0.38, wb: 3.02, steerMax: 0.52, mass: 2350, torque: 520, hp: 310, topKmh: 185, Iz: 4700, brakeG: 0.88, awd: true, eng: 0.82, extras: ['chrome', 'rack', 'chrome_mirrors', 'dual_exhaust'] }
];
let selectedCar = 0;
let carColor = null;

// ============ renderer / scenes ============
const canvas = $('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.16;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const pmrem = new THREE.PMREMGenerator(renderer);
const camera = new THREE.PerspectiveCamera(60, 1, 0.3, 6000);
const maxAniso = renderer.capabilities.getMaxAnisotropy();

const world = new THREE.Scene();
const sky = new Sky(); sky.scale.setScalar(4500); sky.renderOrder = -10; world.add(sky);
const envScene = new THREE.Scene();
const envSky = new Sky(); envSky.scale.setScalar(900); envScene.add(envSky);

function setSkyUniforms(s, sunVec, turb) {
  const u = s.material.uniforms;
  u.sunPosition.value.copy(sunVec);
  u.turbidity.value = turb;
  u.rayleigh.value = 1.45;
  u.mieCoefficient.value = 0.005;
  u.mieDirectionalG.value = 0.82;
}

const sunTarget = new THREE.Object3D();
const sun = new THREE.DirectionalLight(0xffffff, 3.3);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -130, right: 130, top: 130, bottom: -130, near: 10, far: 850 });
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
sun.target = sunTarget;
world.add(sun, sunTarget);
const moon = new THREE.DirectionalLight(0x9fb8ff, 0.3); world.add(moon);
const hemi = new THREE.HemisphereLight(0xc6e0ff, 0x8a7558, 0.85); world.add(hemi);

// ============ textures ============
function sandTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#dec089'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(185,140,78,0.18)'; g.lineWidth = 2;
  for (let y = 0; y < 512; y += 14) {
    g.beginPath(); for (let x = 0; x <= 512; x += 16) g.lineTo(x, y + Math.sin(x * 0.05 + y) * 3); g.stroke();
  }
  for (let i = 0; i < 12000; i++) {
    g.fillStyle = Math.random() < 0.5 ? 'rgba(255,246,215,0.12)' : 'rgba(120,82,36,0.12)';
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(480, 480);
  return t;
}
function mudFacadeTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#d6be96'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#8b6f47';
  for (let x = 16; x < 240; x += 32) { g.beginPath(); g.moveTo(x, 22); g.lineTo(x + 12, 8); g.lineTo(x + 24, 22); g.fill(); }
  g.fillStyle = '#3b2c1d';
  for (let y = 48; y < 220; y += 56) for (let x = 24; x < 230; x += 52) g.fillRect(x, y, 16, 26);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function modernFacadeTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#f2ede2'; g.fillRect(0, 0, 256, 256);
  for (let y = 26; y < 220; y += 50) for (let x = 18; x < 238; x += 44) { g.fillStyle = '#1e3148'; g.fillRect(x, y, 26, 30); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const sandTex = sandTexture();
const mudTex = mudFacadeTexture();
const modTex = modernFacadeTexture();

// ============ dynamic materials ============
const roadMat = new THREE.MeshStandardMaterial({ color: 0x282b30, roughness: 0.78 });
const lineMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 0.55 });
const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.6 });
const mudMat = new THREE.MeshStandardMaterial({ color: 0xd3b98e, map: mudTex, roughness: 0.9 });
const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.85, roughness: 0.25 });
const waterMat = new THREE.MeshPhysicalMaterial({ color: 0x1b6b78, roughness: 0.08, metalness: 0.1, clearcoat: 1 });
const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fc, metalness: 1.0, roughness: 0.07 });
const lampBulbMat = new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffd27d, emissiveIntensity: 0 });
const groundMat = new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.93 });

// ============ MULTI-MAP SYSTEM ============
let mapGroup = new THREE.Group(); world.add(mapGroup);
let groundMesh = null;
let roads = [];
let obstacles = [];

function terrainH(x, z) {
  if (settings.map === 'highway') return 0;
  if (settings.map === 'dunes') {
    const flatStart = smooth(25, 90, Math.hypot(x, z));
    return flatStart * (
      Math.sin(x * 0.0085 + Math.sin(z * 0.006) * 2.1) * 14.5 +
      Math.sin(z * 0.012 + x * 0.004) * 8.0 +
      Math.abs(Math.sin((x - z) * 0.018)) * 4.5
    );
  }
  // thadiq map
  const box = Math.max(Math.abs(x), Math.abs(z));
  const r = Math.hypot(x, z);
  const dk = smooth(680, 880, box);
  let dunes = dk * (
    Math.sin(x * 0.010 + Math.sin(z * 0.0065) * 2.4) * 7.5 +
    Math.sin(z * 0.015 + x * 0.005) * 4.2 +
    Math.abs(Math.sin((x - z) * 0.024)) * 2.4
  );
  const mk = smooth(1550, 2200, r);
  const ridges = mk * (Math.abs(Math.sin(x * 0.0016 + 1.1) * Math.cos(z * 0.002 - 0.5)) * 170 + 22);
  let rf = 1;
  if (Math.abs(x) > 650) rf = Math.min(rf, smooth(14, 28, Math.abs(z)));
  if (Math.abs(z) > 650) rf = Math.min(rf, smooth(14, 28, Math.abs(x)));
  const cf = smooth(45, 95, r);
  const wadiCurve = z - (Math.sin(x * 0.0045) * 160 + 260);
  const wadi = -2.4 * (1 - smooth(12, 42, Math.abs(wadiCurve))) * smooth(120, 260, r);
  return (dunes + ridges) * rf * cf + wadi * rf * cf;
}

function onRoad(x, z) {
  if (settings.map === 'dunes') return false;
  if (settings.map === 'thadiq' && Math.hypot(x, z) < 38) return true;
  for (const r of roads) if (x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) return true;
  return false;
}

function addRoad(cx, cz, sx, sz) {
  roads.push({ x0: cx - sx / 2, x1: cx + sx / 2, z0: cz - sz / 2, z1: cz + sz / 2 });
  const geo = new THREE.PlaneGeometry(sx, sz); geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, roadMat); m.position.set(cx, 0.05, cz); m.receiveShadow = true; mapGroup.add(m);
}

function addBox(x, z, w, d, h, color, isMud) {
  const geo = new THREE.BoxGeometry(w, h, d); geo.translate(0, h / 2, 0);
  const t = (isMud ? mudTex : modTex).clone();
  t.repeat.set(Math.max(1, w / 9), Math.max(1, h / 7)); t.needsUpdate = true;
  const m = new THREE.MeshStandardMaterial({ color, map: t, roughness: isMud ? 0.9 : 0.72 });
  const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, 0, z);
  mesh.castShadow = true; mesh.receiveShadow = true; mapGroup.add(mesh);
  obstacles.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
}

const trunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 1, 8); trunkGeo.translate(0, 0.5, 0);
const frondGeo = new THREE.ConeGeometry(0.55, 4.4, 4); frondGeo.scale(1, 1, 0.32);
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6e4f32, roughness: 0.92 });
const frondMat = new THREE.MeshStandardMaterial({ color: 0x356826, roughness: 0.72, side: THREE.DoubleSide });
function palm(x, z, h) {
  const y0 = Math.max(0, terrainH(x, z));
  const g = new THREE.Group();
  const t = new THREE.Mesh(trunkGeo, trunkMat); t.scale.y = h; t.castShadow = true; g.add(t);
  for (let i = 0; i < 8; i++) {
    const f = new THREE.Group(); f.position.y = h; f.rotation.y = (i / 8) * Math.PI * 2 + rand() * 0.25;
    const m = new THREE.Mesh(frondGeo, frondMat); m.position.set(2.0, -0.7, 0); m.rotation.z = -(Math.PI / 2 + 0.35);
    m.castShadow = true; f.add(m); g.add(f);
  }
  g.position.set(x, y0, z); mapGroup.add(g);
  obstacles.push({ x0: x - 0.38, x1: x + 0.38, z0: z - 0.38, z1: z + 0.38 });
}

function addLampPost(x, z) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 9, 8), darkMat);
  pole.position.set(x, 4.5, z); mapGroup.add(pole);
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.2, 0.4), lampBulbMat);
  bulb.position.set(x, 9, z); mapGroup.add(bulb);
}

function buildMap(type) {
  settings.map = type;
  if ($('mapSel')) $('mapSel').value = type;
  for (const ch of document.querySelectorAll('#menuMaps .chip')) ch.classList.toggle('on', ch.dataset.map === type);

  world.remove(mapGroup);
  mapGroup = new THREE.Group(); world.add(mapGroup);
  roads = []; obstacles = [];
  rand = mulberry32(20261230);

  const SIZE = 4800, SEG = 260;
  const groundGeo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
  groundGeo.rotateX(-Math.PI / 2);
  const p = groundGeo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, terrainH(p.getX(i), p.getZ(i)));
  groundGeo.computeVertexNormals();
  groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.receiveShadow = true;
  mapGroup.add(groundMesh);

  if (type === 'thadiq') {
    for (let k = -4; k <= 4; k++) { addRoad(k * 140, 0, 18, 1260); addRoad(0, k * 140, 1260, 18); }
    addRoad(1480, 0, 1700, 26); addRoad(-1480, 0, 1700, 26); addRoad(0, 1480, 26, 1700); addRoad(0, -1480, 26, 1700);
    // دوار ثادق الرئيسي
    const asp = new THREE.Mesh(new THREE.CylinderGeometry(36, 36, 0.08, 48), roadMat); asp.position.y = 0.04; asp.receiveShadow = true; mapGroup.add(asp);
    const curb = new THREE.Mesh(new THREE.CylinderGeometry(16.5, 17, 0.35, 48), whiteMat); curb.position.y = 0.18; mapGroup.add(curb);
    const grass = new THREE.Mesh(new THREE.CylinderGeometry(15.6, 15.6, 0.38, 48), new THREE.MeshStandardMaterial({ color: 0x4b7a34 })); grass.position.y = 0.2; mapGroup.add(grass);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.2, 5, 24), mudMat); base.position.y = 2.7; base.castShadow = true; mapGroup.add(base);
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.8, 12, 24), mudMat); tower.position.y = 10; tower.castShadow = true; mapGroup.add(tower);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.8, 1.4, 24), goldMat); crown.position.y = 16.5; mapGroup.add(crown);
    obstacles.push({ x0: -16.5, x1: 16.5, z0: -16.5, z1: 16.5 });
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) palm(Math.cos(a) * 12, Math.sin(a) * 12, 7.5);
    // أحياء ومزارع ثادق
    const PALETTE = ['#eadec7', '#dcc69e', '#f2eee5', '#cfb88e', '#e4d5b7'];
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
      const cx = i * 140 + 70, cz = j * 140 + 70;
      if (Math.hypot(cx, cz) < 85) continue;
      if ((i <= -1 || j <= -1) && rand() < 0.6) {
        const soil = new THREE.Mesh(new THREE.PlaneGeometry(92, 92), new THREE.MeshStandardMaterial({ color: 0x557536 }));
        soil.rotation.x = -Math.PI / 2; soil.position.set(cx, 0.04, cz); soil.receiveShadow = true; mapGroup.add(soil);
        for (let px = -30; px <= 30; px += 20) for (let pz = -30; pz <= 30; pz += 20) palm(cx + px, cz + pz, 7 + rand() * 3);
      } else {
        addBox(cx, cz, 18 + rand() * 14, 18 + rand() * 14, 7 + rand() * 12, PALETTE[Math.floor(rand() * PALETTE.length)], rand() < 0.55);
      }
    }
    for (let k = -4; k <= 4; k++) { addLampPost(11, k * 60); addLampPost(-11, k * 60); }
  } else if (type === 'dunes') {
    // مخيمات صحراوية + نخيل متفرق في النفود الذهبي
    for (let k = 0; k < 40; k++) {
      const x = (rand() * 2 - 1) * 900, z = (rand() * 2 - 1) * 900;
      if (Math.hypot(x, z) < 40) continue;
      palm(x, z, 6 + rand() * 4);
    }
    for (const [cx, cz] of [[60, -80], [-120, 90], [180, 140]]) {
      const y = terrainH(cx, cz);
      const tent = new THREE.Mesh(new THREE.ConeGeometry(8, 5, 4), new THREE.MeshStandardMaterial({ color: 0x26211d, roughness: 0.95 }));
      tent.position.set(cx, y + 2.5, cz); tent.castShadow = true; mapGroup.add(tent);
    }
  } else if (type === 'highway') {
    addRoad(0, 0, 34, 4400);
    for (let z = -2000; z <= 2000; z += 45) {
      addLampPost(-18, z); addLampPost(18, z);
      if (z % 135 === 0) {
        addBox(-46, z, 28, 28, 25 + rand() * 45, '#e8edf2', false);
        addBox(46, z, 28, 28, 25 + rand() * 45, '#dce4ec', false);
      }
    }
  }
  resetCar();
}

// ============ clouds, stars, rain, particles ============
const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.3, depthWrite: false });
const cloudGeo = new THREE.SphereGeometry(1, 14, 10);
const clouds = [];
for (let i = 0; i < 28; i++) {
  const g = new THREE.Group();
  for (let k = 0; k < 4; k++) {
    const m = new THREE.Mesh(cloudGeo, cloudMat);
    m.scale.set(65 + rand() * 50, 26 + rand() * 20, 50 + rand() * 40);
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

const RAIN_N = 1000;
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
const PARTS = 140; const parts = [];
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

// ============ ULTRA-SMOOTH SCULPTED CARS + 3D TOYOTA EMBLEM ============
const tyreMat = new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.86, metalness: 0.06 });
const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e7ef, metalness: 0.96, roughness: 0.14 });
const discMat = new THREE.MeshStandardMaterial({ color: 0x4b5058, metalness: 0.8, roughness: 0.3 });
const caliperMat = new THREE.MeshStandardMaterial({ color: 0xb81d1d, roughness: 0.35, metalness: 0.3 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.62, metalness: 0.25 });
const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x09131e, metalness: 0.2, roughness: 0.015, transparent: true, opacity: 0.44, clearcoat: 1.0, envMapIntensity: 2.0 });
const leatherMat = new THREE.MeshStandardMaterial({ color: 0x4a3222, roughness: 0.68 });

// شعار تويوتا ثلاثي الأبعاد (كروم)
function buildToyotaBadge(scale = 1) {
  const g = new THREE.Group();
  const outer = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 14, 36), chromeMat);
  outer.scale.set(1.45, 1.0, 1.0);
  const innerH = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.011, 12, 28), chromeMat);
  innerH.scale.set(1.45, 0.52, 1.0);
  innerH.position.y = 0.024;
  const innerV = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.011, 12, 28), chromeMat);
  innerV.scale.set(0.42, 1.25, 1.0);
  g.add(outer, innerH, innerV);
  g.scale.setScalar(scale);
  return g;
}

function buildSculptedBody(stations, segsZ = 56, segsU = 40) {
  const positions = [], indices = [], nS = stations.length;
  const sampleStation = (t) => {
    const f = t * (nS - 1), i = Math.min(nS - 2, Math.floor(f)), u = f - i;
    const s = u * u * (3 - 2 * u);
    const a = stations[i], b = stations[i + 1];
    return {
      z: lerp(a.z, b.z, u), yBot: lerp(a.yBot, b.yBot, s), yTop: lerp(a.yTop, b.yTop, s),
      wBot: lerp(a.wBot, b.wBot, s), wMid: lerp(a.wMid, b.wMid, s), wTop: lerp(a.wTop, b.wTop, s),
    };
  };
  for (let iz = 0; iz <= segsZ; iz++) {
    const st = sampleStation(iz / segsZ);
    for (let iu = 0; iu <= segsU; iu++) {
      const ang = (iu / segsU) * Math.PI * 2;
      const sx = Math.sin(ang), cy = Math.cos(ang);
      let y, w;
      if (cy >= 0) {
        const k = Math.pow(cy, 0.72);
        y = lerp((st.yBot + st.yTop) * 0.5, st.yTop, k);
        w = lerp(st.wMid, st.wTop, k);
      } else {
        const k = Math.pow(-cy, 0.75);
        y = lerp((st.yBot + st.yTop) * 0.5, st.yBot, k);
        w = lerp(st.wMid, st.wBot, k);
      }
      const x = sx * w * Math.pow(Math.max(0, 1 - Math.pow(cy, 2.8)), 0.24);
      positions.push(x, y, st.z);
    }
  }
  const ring = segsU + 1;
  for (let iz = 0; iz < segsZ; iz++) {
    for (let iu = 0; iu < segsU; iu++) {
      const a = iz * ring + iu, b = a + 1, c = (iz + 1) * ring + iu, d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function tyreGeom(R, w) {
  const r0 = R * 0.64;
  const pts = [
    new THREE.Vector2(r0, -w), new THREE.Vector2(R - 0.055, -w),
    new THREE.Vector2(R - 0.015, -w + 0.025), new THREE.Vector2(R, -w + 0.06),
    new THREE.Vector2(R, w - 0.06), new THREE.Vector2(R - 0.015, w - 0.025),
    new THREE.Vector2(R - 0.055, w), new THREE.Vector2(r0, w)
  ];
  const g = new THREE.LatheGeometry(pts, 40);
  g.rotateZ(Math.PI / 2); g.computeVertexNormals();
  return g;
}

function buildWheel(R, offroad) {
  const pivot = new THREE.Group(), steer = new THREE.Group(), spin = new THREE.Group();
  pivot.add(steer); steer.add(spin);
  const w = offroad ? 0.14 : 0.115;
  const tyre = new THREE.Mesh(tyreGeom(R, w), tyreMat);
  tyre.castShadow = true; tyre.receiveShadow = true; spin.add(tyre);
  const rimCyl = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.64, R * 0.64, w * 1.68, 36), darkMat);
  rimCyl.rotation.z = Math.PI / 2; spin.add(rimCyl);
  const rimRing = new THREE.Mesh(new THREE.TorusGeometry(R * 0.61, 0.022, 14, 40), rimMat);
  rimRing.rotation.y = Math.PI / 2;
  const rL = rimRing.clone(); rL.position.x = -w * 0.85;
  const rR = rimRing.clone(); rR.position.x = w * 0.85;
  spin.add(rL, rR);
  const spokes = offroad ? 6 : 10;
  for (let k = 0; k < spokes; k++) {
    const a = (k / spokes) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.BoxGeometry(w * 1.75, R * 0.56, offroad ? 0.055 : 0.03), rimMat);
    sp.position.set(0, Math.sin(a) * R * 0.28, Math.cos(a) * R * 0.28);
    sp.rotation.x = -a; spin.add(sp);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.18, R * 0.2, w * 1.88, 20), chromeMat);
  hub.rotation.z = Math.PI / 2; spin.add(hub);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.45, R * 0.45, 0.035, 24), discMat);
  disc.rotation.z = Math.PI / 2; steer.add(disc);
  const cal = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.1), caliperMat);
  cal.position.set(0, R * 0.28, -R * 0.25); steer.add(cal);
  return { pivot, steer, spin };
}

function buildCar(s) {
  const g = new THREE.Group();
  const L = s.L, W = s.W, hl = L / 2, cg = s.cg, bt = s.bt, H = s.H;
  const cx0 = -s.cab[1] * L, cx1 = -s.cab[0] * L;
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: s.color, metalness: 0.5, roughness: 0.16,
    clearcoat: 1.0, clearcoatRoughness: 0.028, envMapIntensity: 1.65
  });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4d6, emissiveIntensity: 0.5 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0x990000, emissive: 0xff1e1e, emissiveIntensity: 0.5 });
  const drlMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  // هيكل رئيسي عالي النعومة
  const bodyStations = [
    { z: hl,        yBot: cg + 0.08, yTop: bt + s.trunk - 0.06, wBot: W * 0.44, wMid: W * 0.48, wTop: W * 0.44 },
    { z: hl - 0.25, yBot: cg,        yTop: bt + s.trunk,        wBot: W * 0.48, wMid: W * 0.51, wTop: W * 0.47 },
    { z: cx1,       yBot: cg,        yTop: bt + 0.02,           wBot: W * 0.49, wMid: W * 0.52, wTop: W * 0.48 },
    { z: cx0,       yBot: cg,        yTop: bt + 0.03,           wBot: W * 0.49, wMid: W * 0.52, wTop: W * 0.48 },
    { z: -hl + 0.35,yBot: cg,        yTop: bt - 0.04,           wBot: W * 0.48, wMid: W * 0.51, wTop: W * 0.46 },
    { z: -hl,       yBot: cg + 0.06, yTop: bt - 0.14,           wBot: W * 0.43, wMid: W * 0.47, wTop: W * 0.42 },
  ];
  const mainBody = new THREE.Mesh(buildSculptedBody(bodyStations, 56, 40), bodyMat);
  mainBody.castShadow = true; mainBody.receiveShadow = true; g.add(mainBody);

  // كابينة زجاجية ناعمة
  const cabStations = [
    { z: cx1,            yBot: bt - 0.02, yTop: bt + 0.02, wBot: W * 0.47, wMid: W * 0.47, wTop: W * 0.45 },
    { z: cx1 - s.rake[0],yBot: bt - 0.02, yTop: H - 0.04,  wBot: W * 0.46, wMid: W * 0.44, wTop: W * 0.39 },
    { z: cx0 + s.rake[1],yBot: bt - 0.02, yTop: H - 0.03,  wBot: W * 0.46, wMid: W * 0.44, wTop: W * 0.39 },
    { z: cx0,            yBot: bt - 0.02, yTop: bt + 0.02, wBot: W * 0.47, wMid: W * 0.47, wTop: W * 0.45 },
  ];
  g.add(new THREE.Mesh(buildSculptedBody(cabStations, 36, 32), glassMat));

  // سقف معدني انسيابي
  const roofStations = [
    { z: cx1 - s.rake[0] + 0.02, yBot: H - 0.07, yTop: H - 0.04, wBot: W * 0.41, wMid: W * 0.41, wTop: W * 0.38 },
    { z: (cx0 + cx1) * 0.5,      yBot: H - 0.05, yTop: H + 0.01, wBot: W * 0.41, wMid: W * 0.41, wTop: W * 0.38 },
    { z: cx0 + s.rake[1] - 0.02, yBot: H - 0.07, yTop: H - 0.04, wBot: W * 0.41, wMid: W * 0.41, wTop: W * 0.38 },
  ];
  const roofMesh = new THREE.Mesh(buildSculptedBody(roofStations, 22, 26), bodyMat);
  roofMesh.castShadow = true; g.add(roofMesh);

  // الشبك الأمامي + شعار تويوتا ثلاثي الأبعاد (الأمام والخلف)
  const grilleH = s.id === 'camry' ? 0.24 : (bt - cg) * 0.48;
  const grilleW = s.extras.includes('grille_wide') ? W * 0.76 : W * 0.58;
  const grilleY = cg + (bt - cg) * 0.54;
  const grille = new THREE.Mesh(new THREE.BoxGeometry(grilleW, grilleH, 0.07), darkMat);
  grille.position.set(0, grilleY, -hl + 0.01); g.add(grille);
  for (let gy = -grilleH * 0.35; gy <= grilleH * 0.35; gy += grilleH * 0.23) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(grilleW * 0.94, 0.018, 0.08), s.extras.includes('chrome') ? chromeMat : rimMat);
    slat.position.set(0, grilleY + gy, -hl + 0.015); g.add(slat);
  }
  if (s.brand === 'toyota') {
    const fBadge = buildToyotaBadge(s.id === 'camry' ? 0.65 : 0.85);
    fBadge.position.set(0, grilleY, -hl - 0.032);
    g.add(fBadge);
    const rBadge = buildToyotaBadge(0.58);
    rBadge.position.set(0, cg + (bt - cg) * 0.64, hl + 0.025);
    g.add(rBadge);
  }

  // صدامات ومرايا وأقواس رفارف
  const bmpMat = s.extras.includes('chrome') ? chromeMat : darkMat;
  const fBump = new THREE.Mesh(new THREE.BoxGeometry(W * 0.96, 0.22, 0.2), bmpMat);
  fBump.position.set(0, cg + 0.14, -hl - 0.01); g.add(fBump);
  const rBump = new THREE.Mesh(new THREE.BoxGeometry(W * 0.96, 0.22, 0.2), bmpMat);
  rBump.position.set(0, cg + 0.15, hl + 0.01); g.add(rBump);

  const mirZ = cx0 + 0.25, mMat = s.extras.includes('chrome_mirrors') ? chromeMat : bodyMat;
  for (const sx of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.12, 0.13), mMat);
    m.position.set(sx * (W / 2 + 0.07), bt + 0.16, mirZ); m.castShadow = true; g.add(m);
  }

  const tw = W / 2 - 0.08, hz = s.wb / 2;
  const archGeo = new THREE.TorusGeometry(s.R + 0.07, 0.055, 14, 32, Math.PI);
  for (const [lx, lz] of [[-tw, -hz], [tw, -hz], [-tw, hz], [tw, hz]]) {
    const arch = new THREE.Mesh(archGeo, s.id === 'camry' ? bodyMat : darkMat);
    arch.rotation.y = Math.PI / 2; arch.position.set(lx + (lx < 0 ? -0.02 : 0.02), s.R + 0.02, lz); g.add(arch);
  }
  if (s.id !== 'camry') {
    for (const sx of [-1, 1]) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, s.wb * 0.62), chromeMat);
      step.position.set(sx * (W / 2 + 0.02), cg + 0.04, 0); g.add(step);
    }
  }

  // حوض البيك أب والإضافات
  if (s.bed) {
    const bedZ0 = cx1, bedZ1 = hl - 0.05, bedLen = bedZ1 - bedZ0;
    for (const sx of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.44, bedLen), bodyMat);
      rail.position.set(sx * (W / 2 - 0.05), bt + 0.04, (bedZ0 + bedZ1) / 2); g.add(rail);
    }
    const tail = new THREE.Mesh(new THREE.BoxGeometry(W * 0.92, 0.44, 0.08), bodyMat);
    tail.position.set(0, bt + 0.04, hl - 0.06); g.add(tail);
    const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(W * 0.88, 0.05, bedLen), darkMat);
    bedFloor.position.set(0, bt - 0.16, (bedZ0 + bedZ1) / 2); g.add(bedFloor);
  }
  if (s.extras.includes('spoiler')) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(W * 0.8, 0.045, 0.15), bodyMat);
    sp.position.set(0, bt + s.trunk + 0.04, hl - 0.16); g.add(sp);
  }
  if (s.extras.includes('dual_exhaust')) {
    for (const sx of [-0.55, 0.55]) {
      const ex = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.18, 16), chromeMat);
      ex.rotation.x = Math.PI / 2; ex.position.set(sx, cg + 0.08, hl + 0.08); g.add(ex);
    }
  }
  if (s.extras.includes('bullbar')) {
    const bb = new THREE.Mesh(new THREE.BoxGeometry(W * 0.62, 0.34, 0.09), darkMat);
    bb.position.set(0, cg + 0.42, -hl - 0.09); g.add(bb);
  }
  if (s.extras.includes('snorkel')) {
    const sn = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.05, 14), darkMat);
    sn.position.set(W / 2 - 0.02, bt + 0.46, cx0 + 0.2); sn.rotation.x = 0.16; g.add(sn);
  }

  // الداخلية والعدادات والدركسون
  const dashZ = cx0 + 0.32, seatZ = dashZ + 0.85, wheelZ = dashZ + 0.35;
  const dash = new THREE.Mesh(new THREE.BoxGeometry(W * 0.82, 0.3, 0.48), darkMat);
  dash.position.set(0, bt + 0.2, dashZ - 0.08); g.add(dash);
  for (const sx of [-0.36, 0.36]) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.48), leatherMat);
    base.position.set(sx, bt - 0.02, seatZ);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.65, 0.1), leatherMat);
    back.position.set(sx, bt + 0.3, seatZ + 0.22); g.add(base, back);
  }
  const gaugeCanvas = document.createElement('canvas'); gaugeCanvas.width = 512; gaugeCanvas.height = 256;
  const gaugeTex = new THREE.CanvasTexture(gaugeCanvas); gaugeTex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.19), new THREE.MeshBasicMaterial({ map: gaugeTex }));
  screen.position.set(-0.36, bt + 0.4, dashZ - 0.32); screen.rotation.x = -0.35; g.add(screen);
  const wrap = new THREE.Group(); wrap.position.set(-0.36, bt + 0.46, wheelZ); wrap.rotation.x = -0.45;
  const steerWheelSpin = new THREE.Group(); wrap.add(steerWheelSpin);
  steerWheelSpin.add(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 12, 28), leatherMat));
  g.add(wrap);

  // الأبواب والكفرات
  const doors = [];
  const doorH = bt - cg + 0.12, doorLen = 0.86;
  for (const side of [-1, 1]) for (const pz of [seatZ - 0.48, ...(s.bed ? [] : [seatZ + 0.46])]) {
    const pivot = new THREE.Group(); pivot.position.set(side * (W / 2 - 0.01), cg + 0.14, pz);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.05, doorH, doorLen), bodyMat);
    panel.position.set(0, doorH / 2, doorLen / 2); panel.castShadow = true; pivot.add(panel);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, 0.18), chromeMat);
    handle.position.set(side * 0.035, doorH * 0.68, doorLen * 0.72); pivot.add(handle);
    g.add(pivot); doors.push({ pivot, side, open: 0 });
  }
  const wheels = [];
  for (const [lx, lz] of [[-tw, -hz], [tw, -hz], [-tw, hz], [tw, hz]]) {
    const w = buildWheel(s.R, s.id !== 'camry');
    w.pivot.position.set(lx, s.R, lz); g.add(w.pivot);
    wheels.push({ ...w, lx, lz, front: lz < 0 });
  }
  if (s.extras.includes('spare')) {
    const sp = new THREE.Mesh(tyreGeom(s.R * 0.9, 0.12), tyreMat);
    sp.position.set(0, bt + 0.06, hl + 0.14); sp.rotation.y = Math.PI / 2; g.add(sp);
  }

  // المصابيح
  const lampY = cg + (bt - cg) * 0.60;
  for (const sx of [-1, 1]) {
    const hd = s.extras.includes('roundlights')
      ? new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 24), headMat)
      : new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.06), headMat);
    if (s.extras.includes('roundlights')) hd.rotation.x = Math.PI / 2;
    hd.position.set(sx * (W / 2 - 0.30), lampY, -hl + 0.01); g.add(hd);
    if (s.extras.includes('led_bar')) {
      const drl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.025, 0.065), drlMat);
      drl.position.set(sx * (W / 2 - 0.30), lampY - 0.065, -hl + 0.01); g.add(drl);
    }
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.11, 0.06), tailMat);
    tl.position.set(sx * (W / 2 - 0.30), cg + (bt - cg) * 0.66, hl - 0.01); g.add(tl);
  }
  const spots = [];
  for (const sx of [-1, 1]) {
    const sp = new THREE.SpotLight(0xfff1d6, 0, 125, 0.56, 0.42, 1.4);
    sp.position.set(sx * (W / 2 - 0.35), lampY, -hl);
    sp.target.position.set(sx * (W / 2 - 0.35), 0.25, -hl - 36);
    g.add(sp, sp.target); spots.push(sp);
  }

  return {
    group: g, wheels, doors, spots, bodyMat, headMat, tailMat, steerWheelSpin, gaugeCanvas, gaugeTex,
    eye: new THREE.Vector3(-0.36, bt + 0.44, seatZ + 0.05),
    hoodPos: new THREE.Vector3(0, bt + 0.16, -hl + 0.32)
  };
}

// ============ car state & physics ============
let car = null;
function spawnCar(index) {
  if (car) world.remove(car.group);
  const spec = CARS[index], built = buildCar(spec);
  if (carColor) built.bodyMat.color.set(carColor);
  world.add(built.group);
  car = {
    spec, ...built,
    x: 0, z: settings.map === 'thadiq' ? -55 : 0, h: 0, vx: 0, vy: 0, r: 0,
    steer: 0, thr: 0, brk: 0, gear: 0, rpm: IDLE, rev: false,
    awd: spec.awd, wheelspin: false, slip: 0, axLong: 0, ayLat: 0, mu: 1, onRoadNow: true,
    groundY: 0, pO: 0, pV: 0, rO: 0, rV: 0, lightMode: 0, doorsTarget: 0
  };
}
function resetCar() {
  if (!car) return;
  car.x = 0; car.z = settings.map === 'thadiq' ? -55 : 0; car.h = 0;
  car.vx = 0; car.vy = 0; car.r = 0;
}
spawnCar(0);
buildMap('thadiq');

function toWorld(c, lx, lz) {
  const ch = Math.cos(c.h), sh = Math.sin(c.h);
  return [c.x + lx * ch + lz * sh, c.z - lx * sh + lz * ch];
}
function tyre(a) { return Math.sin(1.4 * Math.atan(6 * a)); }

function physics(c, dt, inp) {
  const s = c.spec, m = s.mass, G = 9.81, R = s.R, lf = s.wb / 2, lr = s.wb / 2, mu = c.mu;
  const rev = inp.rev;
  if (!rev) {
    if (c.gear < 0) c.gear = 0;
    const rpmNow = Math.abs(c.vx) / (2 * Math.PI * R) * 60 * GEARS[c.gear] * FD;
    if (rpmNow > 6300 && c.gear < GEARS.length - 1) c.gear++;
    else if (rpmNow < 1650 && c.gear > 0) c.gear--;
  }
  const ratio = rev ? 3.2 : GEARS[c.gear] * FD;
  let rpm = clamp(Math.max(Math.abs(c.vx) / (2 * Math.PI * R) * 60 * ratio, IDLE + inp.thr * 1800), IDLE, 7000);
  c.rpm = rpm;
  const x = (rpm - 3800) / 3600, curve = clamp(1 - 0.52 * x * x, 0.4, 1);
  let Fdrive = inp.thr * s.torque * curve * ratio * 0.92 / R;
  if (rev) Fdrive = -Fdrive;
  if (!rev && c.vx > s.topKmh / 3.6) Fdrive = 0;
  if (rev && c.vx < -9.5) Fdrive = 0;
  const cap = (c.awd ? 1.08 : 0.62) * mu * m * G * 1.1;
  c.wheelspin = Math.abs(Fdrive) > cap;
  Fdrive = clamp(Fdrive, -cap, cap);
  c.brk = inp.brk;
  const Fb = inp.brk * s.brakeG * m * G;
  const delta = c.steer * s.steerMax / (1 + Math.abs(c.vx) * 0.026);
  const Dr0 = 0.56 * m * G * mu;
  const N = 4, h = dt / N;
  for (let i = 0; i < N; i++) {
    const sgn0 = Math.sign(c.vx), vxa = Math.max(Math.abs(c.vx), 1.0);
    const af = Math.atan2(c.vy + lf * c.r, vxa) - delta;
    const ar = Math.atan2(c.vy - lr * c.r, vxa);
    const rearMu = (inp.hb ? 0.34 : 1) * (c.wheelspin ? 0.86 : 1);
    const Fyf = -Dr0 * tyre(af), Fyr = -Dr0 * rearMu * tyre(ar);
    const drag = 0.42 * c.vx * Math.abs(c.vx), roll = Math.abs(c.vx) > 0.2 ? 0.012 * m * G * Math.sign(c.vx) : 0;
    let Fx = Fdrive - drag - roll;
    if (Math.abs(c.vx) > 0.05) Fx -= Math.sign(c.vx) * Fb;
    const ax = (Fx - Fyf * Math.sin(delta)) / m + c.vy * c.r;
    const ay = (Fyf * Math.cos(delta) + Fyr) / m - c.vx * c.r;
    const yawAcc = (lf * Fyf * Math.cos(delta) - lr * Fyr) / s.Iz * smooth(0, 2.2, Math.abs(c.vx));
    c.vx += ax * h; c.vy += ay * h; c.r += yawAcc * h;
    if (inp.brk > 0 && Math.sign(c.vx) !== sgn0 && sgn0 !== 0) c.vx = 0;
    c.axLong = ax; c.ayLat = ay; c.slip = Math.max(Math.abs(af), Math.abs(ar));
  }
  c.r = clamp(c.r, -3.2, 3.2);
}

function collide(c) {
  const R = 1.35, fx = -Math.sin(c.h), fz = -Math.cos(c.h), lx = -Math.cos(c.h), lz = Math.sin(c.h);
  for (const o of obstacles) {
    const qx = clamp(c.x, o.x0, o.x1), qz = clamp(c.z, o.z0, o.z1);
    const dx = c.x - qx, dz = c.z - qz, d2 = dx * dx + dz * dz;
    if (d2 >= R * R) continue;
    const d = Math.sqrt(d2);
    const nx = d > 1e-4 ? dx / d : 1, nz = d > 1e-4 ? dz / d : 0, pen = R - d;
    c.x += nx * pen; c.z += nz * pen;
    const wx = fx * c.vx + lx * c.vy, wz = fz * c.vx + lz * c.vy;
    const vn = wx * nx + wz * nz;
    if (vn < 0) {
      const nwx = wx - 1.25 * vn * nx, nwz = wz - 1.25 * vn * nz;
      c.vx = fx * nwx + fz * nwz; c.vy = lx * nwx + lz * nwz; c.r *= 0.5;
    }
  }
}

// ============ input & audio ============
const keys = {}, tkeys = { left: false, right: false, up: false, down: false, hb: false };
const inp = { thr: 0, brk: 0, steer: 0, hb: false, rev: false };
const cam = { mode: 0, modes: ['chase', 'far', 'hood', 'interior'], dist: 8.2, orbit: 0, shake: 0, pos: new THREE.Vector3(), look: new THREE.Vector3(), init: false };
const MODE_AR = ['خارجية', 'بعيدة', 'من الغطاء', 'داخلية'];

let worldHour = 16.5;
function setWorldHour(h) {
  worldHour = ((h % 24) + 24) % 24;
  $('hourR').value = worldHour;
  updateHourTxt();
  for (const ch of document.querySelectorAll('#menuTimes .chip')) {
    ch.classList.toggle('on', Math.abs(parseFloat(ch.dataset.hour) - worldHour) < 0.8);
  }
}
function toggleDayNight() {
  setWorldHour(worldHour > 6 && worldHour < 18 ? 22.5 : 16.5);
  settings.timeMode = 'manual'; $('tSel').value = 'manual';
}

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (e.code === 'Escape') setState(state === 'world' ? 'pause' : (state === 'pause' ? 'world' : state));
  if (state !== 'world') return;
  if (e.code === 'KeyC') cam.mode = (cam.mode + 1) % 4;
  if (e.code === 'KeyN') toggleDayNight();
  if (e.code === 'KeyO') car.doorsTarget = car.doorsTarget ? 0 : 1;
  if (e.code === 'KeyL') car.lightMode = (car.lightMode + 1) % 3;
  if (e.code === 'KeyF') car.awd = !car.awd;
  if (e.code === 'KeyR') resetCar();
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

for (const btn of document.querySelectorAll('[data-tkey]')) {
  const k = btn.dataset.tkey;
  btn.addEventListener('pointerdown', (e) => { e.preventDefault(); tkeys[k] = true; btn.classList.add('on'); });
  const off = (e) => { e.preventDefault(); tkeys[k] = false; btn.classList.remove('on'); };
  btn.addEventListener('pointerup', off); btn.addEventListener('pointercancel', off); btn.addEventListener('pointerleave', off);
}
$('tPause').onclick = () => setState(state === 'world' ? 'pause' : 'world');
$('tCam').onclick = () => { cam.mode = (cam.mode + 1) % 4; };
$('tDayNight').onclick = () => toggleDayNight();
$('tLight').onclick = () => { car.lightMode = (car.lightMode + 1) % 3; };
$('tDoor').onclick = () => { car.doorsTarget = car.doorsTarget ? 0 : 1; };
$('tAwd').onclick = () => { car.awd = !car.awd; };
$('tReset').onclick = () => resetCar();

function readInput(dt) {
  const up = keys.KeyW || keys.ArrowUp || tkeys.up;
  const dn = keys.KeyS || keys.ArrowDown || tkeys.down;
  const lf = keys.KeyA || keys.ArrowLeft || tkeys.left;
  const rt = keys.KeyD || keys.ArrowRight || tkeys.right;
  const steerT = (lf ? 1 : 0) - (rt ? 1 : 0);
  car.steer = approach(car.steer, steerT, dt * (steerT ? 4.2 : 6.5) * settings.steerSens);
  const rev = dn && Math.abs(car.vx) < 1.5 && !up;
  inp.thr = approach(inp.thr, rev ? 0.92 : (up ? 1 : 0), dt * 2.8);
  inp.brk = (!rev && dn) ? 1 : 0;
  inp.hb = !!(keys.Space || tkeys.hb);
  inp.rev = rev; car.rev = rev;
}

// ============ sun & environment ============
let envTimer = 1, elev = 0;
const sunVec = new THREE.Vector3(1, 0.5, 0.3).normalize();
const SUNSET = { dayCol: new THREE.Color(0xc5def4), nightCol: new THREE.Color(0x0b1019) };
const warm = new THREE.Color(0xff9b54), white = new THREE.Color(0xfff3e0);
const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3();

function updateSunAndEnv(dt) {
  const th = ((worldHour - 6) / 24) * Math.PI * 2;
  elev = Math.sin(th);
  sunVec.set(Math.cos(th), elev, 0.3).normalize();
  const day = smooth(-0.05, 0.25, elev), dark = wcur.dark;
  sun.color.copy(warm).lerp(white, smooth(0, 0.4, elev));
  sun.intensity = Math.max(0, smooth(-0.05, 0.12, elev)) * 3.4 * wcur.sunK * (1 - 0.3 * dark);
  moon.intensity = (1 - day) * 0.35;
  hemi.intensity = lerp(0.18, 0.95, day) * (1 - 0.35 * dark);
  lampBulbMat.emissiveIntensity = (1 - day) * 3.2;
  const fogCol = SUNSET.nightCol.clone().lerp(SUNSET.dayCol, day).lerp(new THREE.Color(0x6e7a88), wcur.dark);
  if (!world.fog) world.fog = new THREE.FogExp2(fogCol, wcur.fog);
  world.fog.color.copy(fogCol); world.fog.density = wcur.fog / settings.fog;
  hemi.color.copy(fogCol).lerp(new THREE.Color(0xffffff), 0.3);
  stars.material.opacity = (1 - smooth(-0.05, 0.15, elev)) * 0.95 * (1 - wcur.cloud * 0.6);
  cloudMat.opacity = clamp(0.06 + wcur.cloud * 0.8, 0, 1);
  setSkyUniforms(sky, sunVec, wcur.turb);
  envTimer += dt;
  if (envTimer > 0.7) {
    envTimer = 0; setSkyUniforms(envSky, sunVec, wcur.turb);
    const rt = pmrem.fromScene(envScene, 0, 0.1, 1000);
    if (world.userData.env) world.userData.env.dispose();
    world.userData.env = rt; world.environment = rt.texture;
  }
  roadMat.roughness = lerp(0.78, 0.28, wcur.wet);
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
  c.mu = (c.onRoadNow ? 1 : 0.68) * (1 - 0.2 * wcur.wet);
  physics(c, dt, inp);
  const fx = -Math.sin(c.h), fz = -Math.cos(c.h), lx = -Math.cos(c.h), lz = Math.sin(c.h);
  c.x += (fx * c.vx + lx * c.vy) * dt;
  c.z += (fz * c.vx + lz * c.vy) * dt;
  c.h += c.r * dt;
  collide(c);
  c.x = clamp(c.x, -2300, 2300); c.z = clamp(c.z, -2300, 2300);

  const tw = s.W / 2 - 0.08, hz = s.wb / 2, gh = [];
  for (const [lx2, lz2] of [[-tw, -hz], [tw, -hz], [-tw, hz], [tw, hz]]) {
    const [wx, wz] = toWorld(c, lx2, lz2); gh.push(terrainH(wx, wz));
  }
  c.groundY = lerp(c.groundY, (gh[0] + gh[1] + gh[2] + gh[3]) / 4, 1 - Math.exp(-dt * 20));
  const pitchGeo = Math.atan2((gh[0] + gh[1]) / 2 - (gh[2] + gh[3]) / 2, s.wb);
  const rollGeo = Math.atan2((gh[1] + gh[3]) / 2 - (gh[0] + gh[2]) / 2, tw * 2);
  c.pV += ((clamp(c.axLong * 0.011, -0.06, 0.06) - c.pO) * 90 - c.pV * 14) * dt; c.pO += c.pV * dt;
  c.rV += ((clamp(-c.ayLat * 0.009, -0.07, 0.07) - c.rO) * 90 - c.rV * 14) * dt; c.rO += c.rV * dt;
  c.group.position.set(c.x, c.groundY, c.z);
  c.group.rotation.order = 'YXZ';
  c.group.rotation.set(pitchGeo + c.pO, c.h, rollGeo + c.rO);

  for (const w of c.wheels) { w.steer.rotation.y = w.front ? c.steer * s.steerMax : 0; w.spin.rotation.x -= (c.vx / s.R) * dt; }
  if (c.steerWheelSpin) c.steerWheelSpin.rotation.z = c.steer * 1.4;
  c.group.updateMatrixWorld(true);
  for (const d of c.doors) { d.open = approach(d.open, c.doorsTarget ? 1.05 : 0, dt * 1.4); d.pivot.rotation.y = d.side * d.open; }
  const lightsOn = c.lightMode === 1 || (c.lightMode === 0 && (wcur.dark > 0.1 || elev < 0.08));
  for (const sp of c.spots) sp.intensity = approach(sp.intensity, lightsOn ? 90 : 0, dt * 200);
  c.headMat.emissiveIntensity = lightsOn ? 2.5 : 0.5;
  c.tailMat.emissiveIntensity = c.brk > 0.05 ? 2.8 : 0.5;

  if (!c.onRoadNow && Math.abs(c.vx) > 5 && Math.random() < 0.55) {
    c.wheels[2].pivot.getWorldPosition(tmpV);
    spawnPart(tmpV.clone(), new THREE.Vector3((Math.random() - 0.5) * 2, 1.2, (Math.random() - 0.5) * 2), 1.4, 1.1, 0xd8bf95);
  }
}

function updateCamera(dt) {
  const c = car, mode = cam.modes[cam.mode];
  let desired, look;
  if (mode === 'chase' || mode === 'far') {
    const d = mode === 'chase' ? cam.dist : cam.dist * 1.75;
    const a = c.h + cam.orbit;
    desired = new THREE.Vector3(c.x + Math.sin(a) * d, c.groundY + (mode === 'chase' ? 3.1 : 5.2), c.z + Math.cos(a) * d);
    look = new THREE.Vector3(c.x, c.groundY + 1.25, c.z);
  } else if (mode === 'hood') {
    desired = c.group.localToWorld(c.hoodPos.clone());
    look = c.group.localToWorld(new THREE.Vector3(0, c.hoodPos.y, -30));
  } else {
    desired = c.group.localToWorld(c.eye.clone());
    look = c.group.localToWorld(new THREE.Vector3(c.eye.x, c.eye.y, c.eye.z - 30));
  }
  if (!cam.init) { cam.pos.copy(desired); cam.look.copy(look); cam.init = true; }
  cam.pos.lerp(desired, (mode === 'interior' || mode === 'hood') ? 1 : 1 - Math.exp(-dt * 9));
  cam.look.lerp(look, (mode === 'interior' || mode === 'hood') ? 1 : 1 - Math.exp(-dt * 9));
  camera.position.copy(cam.pos); camera.lookAt(cam.look);
  camera.fov = mode === 'interior' ? 72 : 60; camera.updateProjectionMatrix();
}

// ============ showroom ============
const show = new THREE.Scene();
show.background = new THREE.Color(0x0b0d12);
show.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const platform = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.6, 0.25, 96), new THREE.MeshStandardMaterial({ color: 0x151820, metalness: 0.65, roughness: 0.22 }));
platform.position.y = -0.125; platform.receiveShadow = true; show.add(platform);
const keyLight = new THREE.SpotLight(0xffffff, 120, 40, 0.55, 0.6, 1.2);
keyLight.position.set(-5, 8, 6); keyLight.castShadow = true; show.add(keyLight, keyLight.target);
const rimLight = new THREE.DirectionalLight(0x8cb4ff, 1.3); rimLight.position.set(5, 4, -6); show.add(rimLight);
const showCam = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
let showCar = null, showAngle = 0.6, showDist = 8.2, showAuto = true;
function setShowCar(index) {
  if (showCar) show.remove(showCar.group);
  showCar = buildCar(CARS[index]);
  if (carColor) showCar.bodyMat.color.set(carColor);
  show.add(showCar.group);
}
setShowCar(0);

// ============ UI & events ============
let state = 'loading', prevState = 'menu';
function setState(s) {
  if (s === 'settings' && state !== 'settings') prevState = state;
  state = s;
  for (const el of document.querySelectorAll('.screen')) el.classList.remove('show');
  const inWorld = s === 'world' || s === 'pause';
  $('hud').classList.toggle('show', inWorld);
  $('touchControls').classList.toggle('active', s === 'world');
  if (s !== 'world' && s !== 'loading') { const el = $(s); if (el) el.classList.add('show'); }
  if (s === 'showroom') { setShowCar(selectedCar); buildCarList(); buildSwatches(); buildSpecs(); }
}

function buildCarList() {
  const list = $('carList'); list.innerHTML = '';
  CARS.forEach((c, i) => {
    const b = document.createElement('button');
    b.className = 'carbtn' + (i === selectedCar ? ' on' : '');
    b.innerHTML = `${c.name}<small>${c.cls} · ${c.hp} حصان</small>`;
    b.onclick = () => { selectedCar = i; setShowCar(i); buildCarList(); buildSpecs(); buildSwatches(); };
    list.appendChild(b);
  });
}
const SWATCH = ['#cbb589', '#f3efe6', '#e6eaef', '#8f1d21', '#1d2b3a', '#2d4a3a', '#111316'];
function buildSwatches() {
  const box = $('swatches'); box.innerHTML = '';
  for (const col of SWATCH) {
    const s = document.createElement('div');
    s.className = 'sw' + (carColor === col ? ' on' : ''); s.style.background = col;
    s.onclick = () => { carColor = col; if (showCar) showCar.bodyMat.color.set(col); if (car) car.bodyMat.color.set(col); buildSwatches(); };
    box.appendChild(s);
  }
}
function buildSpecs() {
  const c = CARS[selectedCar], bar = (v, m) => `<div class="bar"><i style="width:${Math.round(v / m * 100)}%"></i></div>`;
  $('specs').innerHTML = `<div class="spec">القوة: ${c.hp} حصان${bar(c.hp, 420)}</div><div class="spec">العزم: ${c.torque} نيوتن·متر${bar(c.torque, 700)}</div>`;
}
$('btnDoors').onclick = () => { if (showCar) showCar.doorsTarget = showCar.doorsTarget ? 0 : 1; };
$('btnDrive').onclick = () => { spawnCar(selectedCar); cam.init = false; cam.mode = 0; setState('world'); };

for (const ch of document.querySelectorAll('#menuMaps .chip')) ch.onclick = () => buildMap(ch.dataset.map);
for (const ch of document.querySelectorAll('#menuTimes .chip')) ch.onclick = () => { settings.timeMode = 'manual'; $('tSel').value = 'manual'; setWorldHour(parseFloat(ch.dataset.hour)); };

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
$('mapSel').onchange = (e) => buildMap(e.target.value);
$('qSel').onchange = (e) => { settings.quality = e.target.value; applyQuality(); };
$('wSel').onchange = (e) => { weather = e.target.value; };
$('tSel').onchange = (e) => { settings.timeMode = e.target.value; };
$('hourR').oninput = (e) => { settings.timeMode = 'manual'; $('tSel').value = 'manual'; setWorldHour(parseFloat(e.target.value)); };
function updateHourTxt() {
  const h = Math.floor(worldHour), m = Math.round((worldHour - h) * 60);
  $('hourTxt').textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
$('visR').oninput = (e) => { settings.fog = parseFloat(e.target.value); $('visTxt').textContent = settings.fog.toFixed(2) + '×'; };
$('fpsC').onchange = (e) => { settings.fps = e.target.checked; $('fps').style.display = settings.fps ? 'block' : 'none'; };
$('touchC').checked = settings.touchUI;
$('touchC').onchange = (e) => { settings.touchUI = e.target.checked; document.body.classList.toggle('touch', settings.touchUI); };
$('steerR').oninput = (e) => { settings.steerSens = parseFloat(e.target.value); $('steerTxt').textContent = settings.steerSens.toFixed(2); };
$('orbR').oninput = (e) => { settings.orbitSens = parseFloat(e.target.value); $('orbTxt').textContent = settings.orbitSens.toFixed(2); };

let dragging = false, lastX = 0;
canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; });
window.addEventListener('pointerup', () => { dragging = false; });
window.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const dx = e.clientX - lastX; lastX = e.clientX;
  if (state === 'world') cam.orbit += dx * 0.005 * settings.orbitSens;
  else { showAngle += dx * 0.008; showAuto = false; }
});
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  if (state === 'world') cam.dist = clamp(cam.dist + e.deltaY * 0.01, 4, 30);
  else showDist = clamp(showDist + e.deltaY * 0.005, 3, 12);
}, { passive: false });

function applyQuality() {
  const q = QUALITY[settings.quality];
  renderer.setPixelRatio(Math.min(q.pr, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = q.shadows; sun.castShadow = q.shadows;
  sun.shadow.mapSize.set(q.shadow, q.shadow);
  sandTex.anisotropy = Math.min(q.aniso, maxAniso);
}
function resize() {
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  camera.aspect = showCam.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix(); showCam.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 150));

function updateHUD() {
  const c = car;
  $('spd').textContent = Math.round(Math.abs(c.vx) * 3.6);
  $('gear').textContent = c.rev ? 'R' : (Math.abs(c.vx) < 0.3 && inp.thr < 0.05 ? 'N' : `D${c.gear + 1}`);
  $('rpmBar').style.width = `${clamp(c.rpm / 7000, 0, 1) * 100}%`;
  $('rpmTxt').textContent = `${Math.round(c.rpm)} RPM`;
  const mapAr = { thadiq: 'محافظة ثادق', dunes: 'النفود الذهبي', highway: 'الطريق السريع' };
  $('areaBadge').textContent = `${mapAr[settings.map]} · ${elev < 0 ? 'ليل' : 'نهار'}`;
  $('carName').textContent = CARS[selectedCar].name;
  $('modeTxt').textContent = `الدفع: ${c.awd ? 'دبل' : 'خلفي'}`;
  $('weatherTxt').textContent = `الطقس: ${WEATHER_AR[weather]}`;
  const hh = Math.floor(worldHour), mm = Math.round((worldHour - hh) * 60);
  $('timeTxt').textContent = `الوقت: ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  $('lightTxt').textContent = `الأنوار: ${['تلقائي', 'تشغيل', 'إطفاء'][c.lightMode]}`;
  $('camTxt').textContent = `الكاميرا: ${MODE_AR[cam.mode]}`;
  const g = c.gaugeCanvas.getContext('2d');
  g.fillStyle = '#05070a'; g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#fff'; g.font = 'bold 120px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(String(Math.round(Math.abs(c.vx) * 3.6)), 256, 118);
  c.gaugeTex.needsUpdate = true;
}

// ============ main loop ============
let frames = 0, fpsT = 0, last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  frames++; fpsT += dt;
  if (fpsT > 0.5) { if (settings.fps) $('fps').textContent = `FPS ${Math.round(frames / fpsT)}`; frames = 0; fpsT = 0; }
  if (isPortraitBlocked()) { requestAnimationFrame(frame); return; }

  if (state === 'world') {
    if (settings.timeMode === 'auto') setWorldHour(worldHour + dt * 0.06);
    readInput(dt); updateCar(dt); updateSunAndEnv(dt); updateWeather(dt); updateParts(dt); updateCamera(dt);
    sun.position.copy(car.group.position).addScaledVector(sunVec, 300);
    sunTarget.position.copy(car.group.position); sunTarget.updateMatrixWorld();
    stars.position.copy(camera.position);
    updateHUD(); renderer.render(world, camera);
  } else if (state === 'pause') {
    updateSunAndEnv(0); renderer.render(world, camera);
  } else {
    updateSunAndEnv(dt);
    if (showAuto) showAngle += dt * 0.25;
    showCam.position.set(Math.sin(showAngle) * showDist, 2.2, Math.cos(showAngle) * showDist);
    showCam.lookAt(0, 0.85, 0);
    if (showCar) for (const dr of showCar.doors) { dr.open = approach(dr.open, showCar.doorsTarget ? 1.05 : 0, dt * 1.4); dr.pivot.rotation.y = dr.side * dr.open; }
    renderer.render(show, showCam);
  }
  requestAnimationFrame(frame);
}

resize(); applyQuality(); updateHourTxt();
setTimeout(() => { $('loading').classList.remove('show'); setState('menu'); }, 300);
requestAnimationFrame(frame);
