<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>NOX</title>
<script src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js"></script>
<style>
  *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
  html,body{margin:0;height:100%;overflow:hidden;background:#070a10;font-family:"Segoe UI",Tahoma,"Noto Sans Arabic",Arial,sans-serif;color:#eef1f5;user-select:none}
  #gl{position:fixed;inset:0;width:100vw;height:100vh;display:block;touch-action:none}
  .screen{position:fixed;inset:0;display:none;pointer-events:none;z-index:10}
  .screen.show{display:flex}
  .panel{pointer-events:auto;background:rgba(9,13,20,.88);border:1px solid rgba(212,175,55,.45);border-radius:18px;padding:20px;backdrop-filter:blur(12px);box-shadow:0 20px 50px rgba(0,0,0,.75)}
  #menu{align-items:center;justify-content:flex-start;padding-inline-start:min(4vw,40px)}
  #menu .panel{width:min(410px,90vw);text-align:center}
  h1{margin:4px 0;font-size:48px;letter-spacing:6px;color:#d4af37}
  .sub{color:#9aa4b2;font-size:13px;margin:0 0 14px}
  .mini{font-size:11px;color:#d4af37;text-align:start;margin:10px 0 4px;font-weight:700}
  .chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}
  .chip{flex:1;min-width:58px;padding:7px 6px;border-radius:9px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.06);color:#dfe5ec;font-size:12px;cursor:pointer;font-family:inherit}
  .chip.on{background:rgba(212,175,55,.28);border-color:#d4af37;color:#ffd866;font-weight:700}
  .btn{display:block;width:100%;margin:7px 0;padding:11px 14px;border-radius:11px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.07);color:#eef1f5;font-size:15px;cursor:pointer;font-family:inherit}
  .btn.primary{background:linear-gradient(135deg,#d4af37,#b99322);color:#111;border-color:#e8c755;font-weight:800}
  #hud{position:fixed;inset:0;pointer-events:none;display:none;z-index:5}
  #hud.show{display:block}
  .box{position:absolute;background:rgba(6,9,13,.72);border:1px solid rgba(212,175,55,.35);border-radius:12px;padding:8px 12px}
  #fps{top:12px;inset-inline-start:12px;color:#7dffb3;font-weight:700;font-size:12px}
  #area{top:12px;left:50%;transform:translateX(-50%);color:#d4af37;font-weight:700;font-size:13px}
  #info{top:12px;inset-inline-end:12px;font-size:12px;line-height:1.6;text-align:end}
  #spdBox{bottom:16px;inset-inline-start:16px;min-width:140px}
  #spd{font-size:38px;font-weight:800;line-height:1}
  #gear{color:#d4af37;font-weight:700;margin-top:4px}
  #touch{position:fixed;inset:0;pointer-events:none;display:none;z-index:6}
  body.touch #touch.show{display:block}
  .tg{position:absolute;bottom:16px;display:flex;gap:10px;pointer-events:auto;align-items:flex-end}
  .tg.r{inset-inline-start:16px}.tg.l{inset-inline-end:16px}
  .tbar{position:absolute;top:52px;left:50%;transform:translateX(-50%);display:flex;gap:6px;pointer-events:auto;flex-wrap:wrap;justify-content:center}
  .tb{width:64px;height:64px;border-radius:14px;background:rgba(10,14,20,.72);border:1.5px solid rgba(212,175,55,.45);color:#fff;font-size:22px;font-family:inherit}
  .tb.on{background:rgba(212,175,55,.5)}
  .tb.p{width:68px;height:88px;font-size:13px}
  .tb.m{width:auto;height:32px;padding:0 9px;font-size:11px;border-radius:9px}
  #err{position:fixed;inset:auto 8px 8px 8px;background:rgba(80,0,0,.85);color:#ffd2d2;font-size:12px;padding:6px 10px;border-radius:8px;display:none;z-index:50;direction:ltr;text-align:left}
</style>
</head>
<body>
<canvas id="gl"></canvas>

<div id="menu" class="screen show">
  <div class="panel">
    <h1>NOX</h1>
    <p class="sub">محاكي قيادة · شعارات 3D · فلتر لمبة خارجي</p>
    <div class="mini">الماب:</div>
    <div class="chips" id="mapChips">
      <button class="chip on" data-map="thadiq">ثادق</button>
      <button class="chip" data-map="dunes">النفود</button>
      <button class="chip" data-map="highway">السريع</button>
    </div>
    <div class="mini">الوقت:</div>
    <div class="chips" id="timeChips">
      <button class="chip" data-h="10">صباح</button>
      <button class="chip on" data-h="16.5">عصر</button>
      <button class="chip" data-h="22.5">ليل</button>
    </div>
    <div class="mini">الموتر:</div>
    <div class="chips" id="carChips">
      <button class="chip on" data-c="0">شاص</button>
      <button class="chip" data-c="1">لاند</button>
      <button class="chip" data-c="2">هايلوكس</button>
      <button class="chip" data-c="3">كامري</button>
      <button class="chip" data-c="4">بهبهاني</button>
    </div>
    <button class="btn" id="btnFilter">فلتر اللمبة الخارجي: مفعل</button>
    <button class="btn primary" id="btnPlay">دخول NOX</button>
    <button class="btn" id="btnDayNight">تبديل ليل / نهار</button>
  </div>
</div>

<div id="hud">
  <div id="fps" class="box">FPS 0</div>
  <div id="area" class="box">NOX · ثادق</div>
  <div id="info" class="box">
    <div id="hCar"></div>
    <div id="hFilter"></div>
    <div id="hCam"></div>
  </div>
  <div id="spdBox" class="box">
    <div><span id="spd">0</span> <small style="color:#9aa4b2">كم/س</small></div>
    <div id="gear">N</div>
  </div>
</div>

<div id="touch">
  <div class="tbar">
    <button class="tb m" id="tMenu">القائمة</button>
    <button class="tb m" id="tCam">كاميرا</button>
    <button class="tb m" id="tDN">ليل/نهار</button>
    <button class="tb m" id="tFlt">فلتر لمبة</button>
    <button class="tb m" id="tReset">إعادة</button>
  </div>
  <div class="tg r">
    <button class="tb" data-k="right">◀</button>
    <button class="tb" data-k="left">▶</button>
  </div>
  <div class="tg l">
    <button class="tb p" data-k="down">فرامل</button>
    <button class="tb p" data-k="up">بنزين</button>
  </div>
</div>

<div id="err"></div>

<script>
const $ = (id) => document.getElementById(id);
const showErr = (msg) => { const e = $('err'); e.style.display = 'block'; e.textContent = String(msg); };
window.addEventListener('error', (e) => showErr(e.message || e.error));
window.addEventListener('unhandledrejection', (e) => showErr(e.reason || e));

if (!window.THREE) {
  showErr('تعذر تحميل مكتبة Three.js من الشبكة. تأكد من الاتصال بالإنترنت أو عدم حجب jsdelivr.');
} else {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
  if (isTouch) document.body.classList.add('touch');

  const CARS = [
    { name: 'تويوتا شاص', brand: 'toyota', color: 0xcbb589, L: 5.0, W: 1.9, H: 1.95, top: 185, acc: 26 },
    { name: 'تويوتا لاندكروزر', brand: 'toyota', color: 0xf4f1ea, L: 4.95, W: 1.98, H: 1.92, top: 215, acc: 32 },
    { name: 'تويوتا هايلوكس', brand: 'toyota', color: 0xe8edf2, L: 5.25, W: 1.88, H: 1.82, top: 195, acc: 28 },
    { name: 'تويوتا كامري', brand: 'toyota', color: 0xf0f4f8, L: 4.85, W: 1.84, H: 1.45, top: 230, acc: 34 },
    { name: 'بهبهاني 454', brand: 'classic', color: 0x9c1f24, L: 5.1, W: 1.98, H: 1.92, top: 190, acc: 30 }
  ];

  let mapType = 'thadiq', hour = 16.5, carIdx = 0, lampFilter = true, camMode = 0, playing = false;

  const renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8ec5fc);
  scene.fog = new THREE.FogExp2(0x8ec5fc, 0.0018);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.2, 2500);

  const hemi = new THREE.HemisphereLight(0xdceeff, 0x8b7355, 1.0);
  const sun = new THREE.DirectionalLight(0xfff3dc, 2.8);
  sun.position.set(80, 140, 60);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  scene.add(hemi, sun, sun.target);

  const mapGroup = new THREE.Group();
  scene.add(mapGroup);

  function terrainH(x, z) {
    if (mapType === 'highway') return 0;
    if (mapType === 'dunes') return Math.sin(x * 0.015) * 9 + Math.cos(z * 0.015) * 7;
    const r = Math.hypot(x, z);
    return r > 450 ? (Math.sin(x * 0.012) * 5 + Math.cos(z * 0.012) * 4) : 0;
  }

  function buildMap() {
    while (mapGroup.children.length) mapGroup.remove(mapGroup.children[0]);
    const gGeo = new THREE.PlaneGeometry(2400, 2400, 90, 90);
    gGeo.rotateX(-Math.PI / 2);
    const pos = gGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, terrainH(pos.getX(i), pos.getZ(i)));
    gGeo.computeVertexNormals();
    const gColor = mapType === 'dunes' ? 0xd9b372 : (mapType === 'highway' ? 0x3b3f46 : 0xcab082);
    const ground = new THREE.Mesh(gGeo, new THREE.MeshStandardMaterial({ color: gColor, roughness: 0.9 }));
    ground.receiveShadow = true;
    mapGroup.add(ground);

    const roadMat = new THREE.MeshStandardMaterial({ color: 0x25282e, roughness: 0.75 });
    if (mapType === 'thadiq') {
      const r1 = new THREE.Mesh(new THREE.PlaneGeometry(18, 1200), roadMat); r1.rotation.x = -Math.PI / 2; r1.position.y = 0.05;
      const r2 = new THREE.Mesh(new THREE.PlaneGeometry(1200, 18), roadMat); r2.rotation.x = -Math.PI / 2; r2.position.y = 0.05;
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 4.5, 16, 16), new THREE.MeshStandardMaterial({ color: 0xc8a978 }));
      tower.position.set(0, 8, 0); tower.castShadow = true;
      mapGroup.add(r1, r2, tower);
    } else if (mapType === 'highway') {
      const r = new THREE.Mesh(new THREE.PlaneGeometry(32, 2200), roadMat); r.rotation.x = -Math.PI / 2; r.position.y = 0.05;
      mapGroup.add(r);
    }
  }

  function makeToyotaEmblem(scale = 1) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.9, roughness: 0.15 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14 * scale, 0.02 * scale, 10, 24), mat);
    ring.scale.set(1.4, 1, 1);
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.36 * scale, 0.04 * scale, 0.04 * scale), mat);
    h.position.y = 0.03 * scale;
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.05 * scale, 0.26 * scale, 0.04 * scale), mat);
    g.add(ring, h, v);
    return g;
  }

  let carGroup, lampFilterMesh, carState = { x: 0, z: -45, h: 0, v: 0, steer: 0 };
  const wheels = [];

  function buildCar() {
    if (carGroup) scene.remove(carGroup);
    wheels.length = 0;
    const s = CARS[carIdx];
    carGroup = new THREE.Group();
    const bodyMat = new THREE.MeshPhysicalMaterial({ color: s.color, metalness: 0.45, roughness: 0.18, clearcoat: 1.0 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x102030, metalness: 0.6, roughness: 0.1, transparent: true, opacity: 0.55 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.6 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(s.W, s.H * 0.48, s.L), bodyMat);
    body.position.y = s.H * 0.42; body.castShadow = true;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(s.W * 0.84, s.H * 0.36, s.L * 0.46), glassMat);
    cab.position.set(0, s.H * 0.78, 0.15); cab.castShadow = true;
    carGroup.add(body, cab);

    const badge = s.brand === 'toyota'
      ? makeToyotaEmblem(0.9)
      : new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.1, 0.05), new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.2 }));
    badge.position.set(0, s.H * 0.46, -s.L / 2 - 0.03);
    carGroup.add(badge);

    // فلتر خارجي طالع من اللمبة
    lampFilterMesh = new THREE.Group();
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.3, 14), new THREE.MeshStandardMaterial({ color: 0xe6ebf2, metalness: 0.9, roughness: 0.15 }));
    pipe.rotation.x = Math.PI / 2; pipe.position.z = -0.12;
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.1, 0.26, 16), new THREE.MeshStandardMaterial({ color: 0xa61c24, roughness: 0.75 }));
    cone.rotation.x = Math.PI / 2; cone.position.z = -0.3;
    lampFilterMesh.add(pipe, cone);
    lampFilterMesh.position.set(-s.W * 0.34, s.H * 0.46, -s.L / 2 - 0.02);
    lampFilterMesh.visible = lampFilter;
    carGroup.add(lampFilterMesh);

    const wGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.28, 16);
    wGeo.rotateZ(Math.PI / 2);
    const wMat = new THREE.MeshStandardMaterial({ color: 0x181818, roughness: 0.85 });
    for (const [wx, wz] of [[-s.W * 0.48, -s.L * 0.32], [s.W * 0.48, -s.L * 0.32], [-s.W * 0.48, s.L * 0.32], [s.W * 0.48, s.L * 0.32]]) {
      const w = new THREE.Mesh(wGeo, wMat);
      w.position.set(wx, 0.42, wz); w.castShadow = true;
      carGroup.add(w); wheels.push(w);
    }
    carState = { x: 0, z: -45, h: 0, v: 0, steer: 0 };
    scene.add(carGroup);
  }

  function applyTime() {
    const isNight = hour >= 19 || hour < 6;
    const sky = isNight ? new THREE.Color(0x09101f) : (hour > 17 ? new THREE.Color(0xd98a5c) : new THREE.Color(0x8ec5fc));
    scene.background = sky;
    scene.fog.color.copy(sky);
    sun.intensity = isNight ? 0.25 : 2.8;
    hemi.intensity = isNight ? 0.25 : 1.0;
  }

  buildMap();
  buildCar();
  applyTime();

  const keys = {}, tkeys = {};
  window.addEventListener('keydown', (e) => { keys[e.code] = true; if (e.code === 'KeyC') camMode = (camMode + 1) % 3; if (e.code === 'KeyR') { carState.x = 0; carState.z = -45; carState.v = 0; } });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  for (const b of document.querySelectorAll('[data-k]')) {
    const k = b.dataset.k;
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); tkeys[k] = true; b.classList.add('on'); });
    const off = () => { tkeys[k] = false; b.classList.remove('on'); };
    b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
  }

  const syncFilter = () => {
    $('btnFilter').textContent = `فلتر اللمبة الخارجي: ${lampFilter ? 'مفعل' : 'مغلق'}`;
    if (lampFilterMesh) lampFilterMesh.visible = lampFilter;
  };
  $('btnFilter').onclick = () => { lampFilter = !lampFilter; syncFilter(); };
  $('tFlt').onclick = () => { lampFilter = !lampFilter; syncFilter(); };
  $('btnDayNight').onclick = () => { hour = (hour >= 19 || hour < 6) ? 16.5 : 22.5; applyTime(); };
  $('tDN').onclick = $('btnDayNight').onclick;
  $('tCam').onclick = () => { camMode = (camMode + 1) % 3; };
  $('tReset').onclick = () => { carState.x = 0; carState.z = -45; carState.v = 0; };
  $('btnPlay').onclick = () => { playing = true; $('menu').classList.remove('show'); $('hud').classList.add('show'); $('touch').classList.add('show'); };
  $('tMenu').onclick = () => { playing = false; $('hud').classList.remove('show'); $('touch').classList.remove('show'); $('menu').classList.add('show'); };

  for (const b of document.querySelectorAll('#mapChips .chip')) b.onclick = () => {
    document.querySelectorAll('#mapChips .chip').forEach(x => x.classList.remove('on'));
    b.classList.add('on'); mapType = b.dataset.map; buildMap();
  };
  for (const b of document.querySelectorAll('#timeChips .chip')) b.onclick = () => {
    document.querySelectorAll('#timeChips .chip').forEach(x => x.classList.remove('on'));
    b.classList.add('on'); hour = parseFloat(b.dataset.h); applyTime();
  };
  for (const b of document.querySelectorAll('#carChips .chip')) b.onclick = () => {
    document.querySelectorAll('#carChips .chip').forEach(x => x.classList.remove('on'));
    b.classList.add('on'); carIdx = parseInt(b.dataset.c, 10); buildCar();
  };

  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  });

  let last = performance.now(), frames = 0, fpsT = 0;
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    frames++; fpsT += dt;
    if (fpsT >= 0.5) { $('fps').textContent = `FPS ${Math.round(frames / fpsT)}`; frames = 0; fpsT = 0; }

    const s = CARS[carIdx];
    const boost = lampFilter ? 1.18 : 1.0;
    const up = keys.KeyW || keys.ArrowUp || tkeys.up;
    const dn = keys.KeyS || keys.ArrowDown || tkeys.down;
    const lf = keys.KeyA || keys.ArrowLeft || tkeys.left;
    const rt = keys.KeyD || keys.ArrowRight || tkeys.right;

    if (playing) {
      if (up) carState.v = clamp(carState.v + s.acc * boost * dt, -18, s.top / 3.6);
      else if (dn) carState.v = clamp(carState.v - s.acc * 1.4 * dt, -18, s.top / 3.6);
      else carState.v *= Math.pow(0.45, dt);

      const st = (lf ? 1 : 0) - (rt ? 1 : 0);
      carState.steer += (st - carState.steer) * Math.min(1, dt * 8);
      if (Math.abs(carState.v) > 0.2) carState.h += carState.steer * 1.9 * Math.sign(carState.v) * dt;

      carState.x += -Math.sin(carState.h) * carState.v * dt;
      carState.z += -Math.cos(carState.h) * carState.v * dt;
    }

    const y = terrainH(carState.x, carState.z);
    carGroup.position.set(carState.x, y, carState.z);
    carGroup.rotation.y = carState.h;
    for (let i = 0; i < wheels.length; i++) {
      wheels[i].rotation.x -= (carState.v / 0.42) * dt;
      if (i < 2) wheels[i].rotation.y = carState.steer * 0.45;
    }

    if (!playing) {
      const a = now * 0.0005;
      camera.position.set(carState.x + Math.sin(a) * 8.5, y + 3.2, carState.z + Math.cos(a) * 8.5);
      camera.lookAt(carState.x, y + 1.0, carState.z);
    } else if (camMode === 0) {
      camera.position.lerp(new THREE.Vector3(carState.x + Math.sin(carState.h) * 8.5, y + 3.2, carState.z + Math.cos(carState.h) * 8.5), Math.min(1, dt * 9));
      camera.lookAt(carState.x, y + 1.1, carState.z);
    } else if (camMode === 1) {
      camera.position.lerp(new THREE.Vector3(carState.x + Math.sin(carState.h) * 14, y + 6.0, carState.z + Math.cos(carState.h) * 14), Math.min(1, dt * 8));
      camera.lookAt(carState.x, y + 1.2, carState.z);
    } else {
      camera.position.set(carState.x - Math.sin(carState.h) * 1.4, y + s.H * 0.72, carState.z - Math.cos(carState.h) * 1.4);
      camera.lookAt(carState.x - Math.sin(carState.h) * 25, y + s.H * 0.65, carState.z - Math.cos(carState.h) * 25);
    }

    $('spd').textContent = Math.round(Math.abs(carState.v) * 3.6);
    $('gear').textContent = Math.abs(carState.v) < 0.4 ? 'N' : (carState.v < 0 ? 'R' : 'D');
    $('area').textContent = `NOX · ${mapType === 'thadiq' ? 'ثادق' : (mapType === 'dunes' ? 'النفود' : 'السريع')}`;
    $('hCar').textContent = s.name;
    $('hFilter').textContent = `فلتر اللمبة: ${lampFilter ? 'مفعل' : 'مغلق'}`;
    $('hCam').textContent = `الكاميرا: ${['خارجية', 'بعيدة', 'داخلية'][camMode]}`;

    sun.position.set(carState.x + 80, y + 140, carState.z + 60);
    sun.target.position.set(carState.x, y, carState.z);
    sun.target.updateMatrixWorld();

    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
</script>
</body>
</html>
