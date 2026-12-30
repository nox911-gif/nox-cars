<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>NOX · محافظة ثادق</title>
<script type="importmap">
{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}
</script>
<style>
  *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
  html,body{margin:0;height:100%;overflow:hidden;background:#05070a;font-family:"Segoe UI",Tahoma,"Noto Sans Arabic","Arial",sans-serif;color:#eef1f5;user-select:none;touch-action:none}
  #gl{position:fixed;inset:0;width:100vw;height:100vh;display:block;touch-action:none}
  .screen{position:fixed;inset:0;display:none;pointer-events:none;z-index:10}
  .screen.show{display:flex}
  .panel{pointer-events:auto;background:rgba(8,11,16,.86);border:1px solid rgba(212,175,55,.45);border-radius:18px;padding:20px;backdrop-filter:blur(14px);box-shadow:0 20px 56px rgba(0,0,0,.8)}

  #rotateLock{position:fixed;inset:0;z-index:999;background:#05070a;display:none;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;pointer-events:auto}
  #rotateLock.show{display:flex}
  .phone-icon{width:62px;height:106px;border:3px solid #d4af37;border-radius:12px;position:relative;margin-bottom:20px;animation:rotPhone 2s ease-in-out infinite;box-shadow:0 0 25px rgba(212,175,55,.25)}
  .phone-icon::after{content:"";position:absolute;bottom:8px;left:50%;transform:translateX(-50%);width:18px;height:3px;background:#d4af37;border-radius:2px}
  @keyframes rotPhone{0%,20%{transform:rotate(0deg)}50%,80%{transform:rotate(-90deg)}100%{transform:rotate(0deg)}}
  #rotateLock h2{margin:0 0 8px;color:#d4af37;font-size:24px}
  #rotateLock p{margin:0 0 18px;color:#9aa4b2;font-size:15px;max-width:300px;line-height:1.6}

  #menu{align-items:center;justify-content:flex-start;padding-inline-start:min(4vw,40px)}
  #menu .panel{width:min(420px,88vw);text-align:center}
  .brand-tag{display:inline-block;padding:3px 10px;border-radius:999px;background:rgba(212,175,55,.15);border:1px solid rgba(212,175,55,.45);color:#ffd866;font-size:11px;font-weight:700;margin-bottom:6px}
  h1{margin:0 0 4px;font-size:46px;letter-spacing:6px;color:#d4af37;text-shadow:0 0 28px rgba(212,175,55,.45)}
  .sub{color:#a8b2c0;font-size:13px;margin:0 0 14px}
  .mini-label{font-size:11px;color:#d4af37;text-align:start;margin:10px 0 4px;font-weight:700}
  .chip-row{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}
  .chip{flex:1;min-width:60px;padding:7px 6px;border-radius:9px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.06);color:#dfe5ec;font-size:12px;cursor:pointer;font-family:inherit;transition:.15s}
  .chip.on{background:rgba(212,175,55,.28);border-color:#d4af37;color:#ffd866;font-weight:700}

  .btn{display:block;width:100%;margin:8px 0;padding:11px 14px;border-radius:11px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.07);color:#eef1f5;font-size:15px;cursor:pointer;font-family:inherit;transition:.15s}
  .btn:hover{background:rgba(212,175,55,.18);border-color:#d4af37}
  .btn:active{transform:scale(.98)}
  .btn.primary{background:linear-gradient(135deg,#d4af37,#b99322);color:#111;border-color:#e8c755;font-weight:800}

  #showroom{pointer-events:none}
  #showroom .side{pointer-events:auto;position:absolute;top:0;bottom:0;inset-inline-start:0;width:min(315px,44vw);overflow:auto;background:rgba(8,11,16,.9);border-inline-end:1px solid rgba(212,175,55,.35);padding:14px;backdrop-filter:blur(12px)}
  #showroom h2{margin:0 0 10px;color:#d4af37;font-size:20px}
  .carbtn{display:block;width:100%;text-align:start;margin:5px 0;padding:8px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:#eef1f5;cursor:pointer;font-family:inherit;font-size:14px}
  .carbtn small{display:block;color:#8e98a7;font-size:11px;margin-top:2px}
  .carbtn.on{border-color:#d4af37;background:rgba(212,175,55,.18)}
  .swatches{display:flex;gap:7px;flex-wrap:wrap;margin:10px 0}
  .sw{width:26px;height:26px;border-radius:50%;border:2px solid rgba(255,255,255,.28);cursor:pointer}
  .sw.on{border-color:#d4af37;transform:scale(1.12);box-shadow:0 0 0 2px #000 inset}
  .spec{margin:6px 0;font-size:12px;color:#c8d0da}
  .bar{height:5px;background:rgba(255,255,255,.1);border-radius:4px;overflow:hidden;margin-top:2px}
  .bar i{display:block;height:100%;background:linear-gradient(90deg,#8a6d1c,#d4af37)}
  #showroom .hint{position:absolute;bottom:14px;inset-inline-end:18px;color:#c4ccd8;font-size:12px;background:rgba(0,0,0,.55);padding:5px 10px;border-radius:8px}

  #settings{align-items:center;justify-content:center}
  #settings .panel{width:min(620px,90vw);max-height:90vh;overflow:auto}
  .tabs{display:flex;gap:8px;margin-bottom:12px}
  .tab{flex:1;padding:8px;border-radius:8px;border:1px solid rgba(255,255,255,.14);background:transparent;color:#eef1f5;cursor:pointer;font-family:inherit}
  .tab.on{background:#d4af37;color:#111;border-color:#d4af37;font-weight:700}
  .row{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:10px 0;font-size:14px}
  .row input[type=range]{flex:1;max-width:230px}
  select{background:#11151c;color:#eef1f5;border:1px solid rgba(255,255,255,.22);border-radius:8px;padding:5px 8px;font-family:inherit;font-size:13px}
  table.keys{width:100%;border-collapse:collapse;font-size:12px;margin-top:6px}
  table.keys td{padding:5px 4px;border-bottom:1px solid rgba(255,255,255,.08)}
  table.keys td:first-child{color:#d4af37;width:40%;font-family:Consolas,monospace;direction:ltr;text-align:start}

  #pause{align-items:center;justify-content:center}
  #pause .panel{width:min(340px,84vw);text-align:center}

  #hud{position:fixed;inset:0;pointer-events:none;display:none;z-index:5}
  #hud.show{display:block}
  .hudbox{position:absolute;background:rgba(6,9,13,.7);border:1px solid rgba(212,175,55,.35);border-radius:12px;padding:8px 12px;backdrop-filter:blur(8px)}
  #speedBox{bottom:16px;inset-inline-start:16px;min-width:155px}
  #spd{font-size:42px;font-weight:800;line-height:1;color:#fff;font-variant-numeric:tabular-nums}
  #spdUnit{font-size:12px;color:#9aa4b2;margin-inline-start:5px}
  #gear{font-size:18px;color:#d4af37;margin-top:2px;font-weight:700}
  #rpmWrap{height:6px;background:rgba(255,255,255,.12);border-radius:4px;overflow:hidden;margin-top:5px}
  #rpmBar{height:100%;width:0;background:linear-gradient(90deg,#2ecc71,#f1c40f 70%,#e74c3c)}
  #rpmTxt{font-size:11px;color:#9aa4b2;margin-top:2px;font-variant-numeric:tabular-nums}
  #infoBox{top:12px;inset-inline-end:12px;font-size:12px;line-height:1.6;text-align:end}
  #areaBadge{top:12px;left:50%;transform:translateX(-50%);font-size:13px;font-weight:700;color:#d4af37;padding:6px 14px}
  #ctrlHint{bottom:16px;inset-inline-end:16px;font-size:12px;color:#b2bac7;background:rgba(6,9,13,.65);padding:7px 11px;border-radius:10px;direction:rtl}
  #fps{top:12px;inset-inline-start:12px;font-size:12px;font-weight:700;color:#7dffb3;font-variant-numeric:tabular-nums}

  #touchControls{position:fixed;inset:0;pointer-events:none;display:none;z-index:6}
  body.touch #touchControls.active{display:block}
  body.touch #ctrlHint{display:none}
  body.touch #speedBox{top:12px;bottom:auto;inset-inline-start:12px;min-width:118px;padding:6px 10px}
  body.touch #spd{font-size:28px}
  body.touch #gear{font-size:14px}
  body.touch #areaBadge{top:52px;font-size:11px;padding:4px 10px}
  body.touch #fps{top:52px;inset-inline-end:12px;inset-inline-start:auto;font-size:11px}
  .t-group{position:absolute;bottom:16px;display:flex;gap:12px;pointer-events:auto;align-items:flex-end}
  .t-left{inset-inline-end:16px}
  .t-right{inset-inline-start:16px}
  .t-top{position:absolute;top:12px;left:50%;transform:translateX(-50%);display:flex;gap:6px;pointer-events:auto;flex-wrap:wrap;justify-content:center;max-width:62vw}
  .tbtn{width:68px;height:68px;border-radius:16px;background:rgba(10,14,20,.68);border:1.5px solid rgba(212,175,55,.45);color:#fff;font-size:24px;font-weight:700;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(6px);touch-action:none;user-select:none;font-family:inherit}
  .tbtn.on{background:rgba(212,175,55,.5);border-color:#ffd866;transform:scale(.93)}
  .tbtn.pedal{width:70px;height:94px;font-size:14px;flex-direction:column;gap:3px}
  .tbtn.gas{border-color:rgba(46,204,113,.75);background:rgba(16,42,26,.72)}
  .tbtn.gas.on{background:rgba(46,204,113,.55)}
  .tbtn.brk{border-color:rgba(231,76,60,.75);background:rgba(48,18,18,.72)}
  .tbtn.brk.on{background:rgba(231,76,60,.55)}
  .tbtn.hb{width:54px;height:54px;font-size:12px;border-color:rgba(241,196,15,.65)}
  .tbtn.mini{width:auto;height:32px;padding:0 9px;font-size:11px;border-radius:9px}

  #loading{align-items:center;justify-content:center;flex-direction:column;background:#05070a;pointer-events:auto;z-index:20}
  #loading.show{display:flex}
  #loading .t{font-size:46px;color:#d4af37;letter-spacing:6px}
  #loading .s{color:#8e98a7;margin-top:8px}
  #err{position:fixed;inset:auto 0 8px 0;text-align:center;color:#ff7b7b;font-size:12px;pointer-events:none;z-index:30}
</style>
</head>
<body>
<canvas id="gl"></canvas>

<div id="rotateLock">
  <div class="phone-icon"></div>
  <h2>اقلب الشاشة بالعرض</h2>
  <p>لأفضل تجربة قيادة وتحكم، يرجى تدوير الجوال إلى الوضع الأفقي (Landscape).</p>
  <button class="btn primary" id="btnForceLandscape" style="width:auto;padding:10px 22px">تدوير تلقائي / ملء الشاشة</button>
</div>

<div id="loading" class="screen show">
  <div class="t">NOX</div>
  <div class="s">جاري تجهيز المواتر والعالم…</div>
</div>

<div id="menu" class="screen">
  <div class="panel">
    <span class="brand-tag">NOX EDITION</span>
    <h1>NOX</h1>
    <p class="sub">قيادة واقعية · شعارات ثلاثية الأبعاد · فلتر لمبة خارجي</p>

    <div class="mini-label">اختر الماب:</div>
    <div class="chip-row" id="menuMaps">
      <button class="chip on" data-map="thadiq">محافظة ثادق</button>
      <button class="chip" data-map="dunes">النفود الذهبي</button>
      <button class="chip" data-map="highway">الطريق السريع</button>
    </div>

    <div class="mini-label">الوقت (ليل / نهار):</div>
    <div class="chip-row" id="menuTimes">
      <button class="chip" data-hour="5.5">فجر</button>
      <button class="chip" data-hour="10">صباح</button>
      <button class="chip on" data-hour="16.5">عصر</button>
      <button class="chip" data-hour="18.2">مغرب</button>
      <button class="chip" data-hour="22.5">ليل</button>
    </div>

    <button class="btn" id="menuLampFilter">فلتر اللمبة الخارجي: مفعل</button>
    <button class="btn primary" data-act="select">دخول NOX</button>
    <button class="btn" data-act="showroom">معرض المواتر</button>
    <button class="btn" data-act="settings">الإعدادات</button>
  </div>
</div>

<div id="showroom" class="screen">
  <aside class="side">
    <h2>معرض NOX</h2>
    <div id="carList"></div>
    <div class="swatches" id="swatches"></div>
    <div id="specs"></div>
    <button class="btn" id="btnLampFilter">فلتر اللمبة الخارجي: تبديل</button>
    <button class="btn" id="btnDoors">فتح / إغلاق الأبواب</button>
    <button class="btn primary" id="btnDrive">قيادة هذا الموتر</button>
    <button class="btn" data-act="back">رجوع</button>
  </aside>
  <div class="hint">اسحب للدوران · عجلة الفأرة للتقريب</div>
</div>

<div id="settings" class="screen">
  <div class="panel">
    <div class="tabs">
      <button class="tab on" data-tab="gfx">العالم والجرافيكس</button>
      <button class="tab" data-tab="snd">الصوت</button>
      <button class="tab" data-tab="ctl">التحكم</button>
    </div>

    <div data-pane="gfx">
      <div class="row">الماب الحالي
        <select id="mapSel">
          <option value="thadiq" selected>محافظة ثادق</option>
          <option value="dunes">النفود الذهبي</option>
          <option value="highway">الطريق السريع</option>
        </select>
      </div>
      <div class="row">جودة الرسوميات
        <select id="qSel">
          <option value="low">منخفضة</option>
          <option value="medium">متوسطة</option>
          <option value="high">عالية</option>
          <option value="ultra" selected>فائقة (صافية)</option>
        </select>
      </div>
      <div class="row">الطقس
        <select id="wSel">
          <option value="clear">صافٍ</option>
          <option value="cloudy">غائم</option>
          <option value="rain">مطر</option>
          <option value="fog">ضباب</option>
        </select>
      </div>
      <div class="row">نظام الوقت
        <select id="tSel">
          <option value="auto">تلقائي</option>
          <option value="manual" selected>يدوي</option>
        </select>
      </div>
      <div class="row">الساعة <input type="range" id="hourR" min="0" max="24" step="0.25" value="16.5"><span id="hourTxt">16:30</span></div>
      <div class="row">فلتر اللمبة الخارجي <input type="checkbox" id="lampFilterC" checked></div>
      <div class="row">عرض عداد FPS <input type="checkbox" id="fpsC" checked></div>
    </div>

    <div data-pane="snd" hidden>
      <div class="row">مستوى الصوت العام <input type="range" id="masterR" min="0" max="1" step="0.01" value="0.85"></div>
      <div class="row">صوت المحرك والفلتر <input type="range" id="engR" min="0" max="1" step="0.01" value="0.9"></div>
      <div class="row">تأثيرات الكفرات <input type="range" id="fxR" min="0" max="1" step="0.01" value="0.7"></div>
    </div>

    <div data-pane="ctl" hidden>
      <div class="row">أزرار اللمس (الجوال) <input type="checkbox" id="touchC"></div>
      <div class="row">حساسية التوجيه <input type="range" id="steerR" min="0.4" max="2" step="0.05" value="1.05"><span id="steerTxt">1.05</span></div>
      <div class="row">سرعة تدوير الكاميرا <input type="range" id="orbR" min="0.3" max="2.5" step="0.05" value="1"><span id="orbTxt">1.00</span></div>
      <table class="keys">
        <tr><td>W / ↑</td><td>بنزين</td></tr>
        <tr><td>S / ↓</td><td>فرامل / رجوع</td></tr>
        <tr><td>A / ←  ·  D / →</td><td>توجيه يسار / يمين</td></tr>
        <tr><td>Space</td><td>جلنط</td></tr>
        <tr><td>I</td><td>تبديل فلتر اللمبة الخارجي</td></tr>
        <tr><td>C / N / O / L / F / R</td><td>كاميرا / ليل-نهار / أبواب / أنوار / دبل / إعادة</td></tr>
      </table>
    </div>

    <div style="margin-top:12px"><button class="btn" data-act="back">رجوع</button></div>
  </div>
</div>

<div id="pause" class="screen">
  <div class="panel">
    <h2 style="color:#d4af37;margin:0 0 12px">NOX · متوقف</h2>
    <button class="btn primary" data-act="resume">متابعة القيادة</button>
    <button class="btn" data-act="settings">الإعدادات والماب</button>
    <button class="btn" data-act="changecar">تغيير الموتر</button>
    <button class="btn" data-act="menu">واجهة NOX</button>
  </div>
</div>

<div id="hud">
  <div id="fps" class="hudbox" style="padding:4px 9px">FPS 60</div>
  <div id="areaBadge" class="hudbox">محافظة ثادق · نهار</div>
  <div id="infoBox" class="hudbox">
    <div id="carName"></div>
    <div id="filterTxt"></div>
    <div id="modeTxt"></div>
    <div id="weatherTxt"></div>
    <div id="timeTxt"></div>
    <div id="camTxt"></div>
  </div>
  <div id="speedBox" class="hudbox">
    <div><span id="spd">0</span><span id="spdUnit">كم/س</span></div>
    <div id="gear">N</div>
    <div id="rpmWrap"><div id="rpmBar"></div></div>
    <div id="rpmTxt">0 RPM</div>
  </div>
  <div id="ctrlHint" class="hudbox">W بنزين · S فرامل · A/D توجيه · Space جلنط · I فلتر لمبة · C كاميرا · N ليل/نهار · R إعادة</div>
</div>

<div id="touchControls">
  <div class="t-top">
    <button class="tbtn mini" id="tPause">☰</button>
    <button class="tbtn mini" id="tFilter">فلتر لمبة</button>
    <button class="tbtn mini" id="tCam">كاميرا</button>
    <button class="tbtn mini" id="tDayNight">ليل/نهار</button>
    <button class="tbtn mini" id="tLight">أنوار</button>
    <button class="tbtn mini" id="tDoor">أبواب</button>
    <button class="tbtn mini" id="tReset">إعادة</button>
  </div>
  <!-- معكوسة حسب طلبك للجوال -->
  <div class="t-group t-right">
    <button class="tbtn" data-tkey="right">◀</button>
    <button class="tbtn" data-tkey="left">▶</button>
  </div>
  <div class="t-group t-left">
    <button class="tbtn hb" data-tkey="hb">جلنط</button>
    <button class="tbtn pedal brk" data-tkey="down">فرامل<br>↓</button>
    <button class="tbtn pedal gas" data-tkey="up">بنزين<br>↑</button>
  </div>
</div>

<div id="err"></div>

<script type="module">
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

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

const isTouchDevice = ('ontouchstart' in window) || navigator.maxTouchPoints > 0 || Math.min(window.innerWidth, window.innerHeight) <= 760;
const settings = {
  quality: 'ultra',
  map: 'thadiq',
  timeMode: 'manual',
  lampFilter: true,
  fog: 1, steerSens: 1.05, orbitSens: 1,
  master: 0.85, engine: 0.9, fx: 0.7, fps: true,
  touchUI: isTouchDevice
};
if (isTouchDevice) document.body.classList.add('touch');

function updateOrientationLock() {
  const blocked = isTouchDevice && window.innerHeight > window.innerWidth;
  $('rotateLock').classList.toggle('show', blocked);
  return blocked;
}
$('btnForceLandscape').onclick = async () => {
  try {
    if (document.documentElement.requestFullscreen && !document.fullscreenElement) await document.documentElement.requestFullscreen();
    if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape');
  } catch (e) {}
  resize();
};

const QUALITY = {
  low:    { pr: 0.9,  shadow: 1024, aniso: 2,  shadows: false },
  medium: { pr: 1.25, shadow: 1024, aniso: 4,  shadows: true },
  high:   { pr: 1.6,  shadow: 2048, aniso: 8,  shadows: true },
  ultra:  { pr: 2.0,  shadow: 4096, aniso: 16, shadows: true }
};
const WEATHER = {
  clear:  { fog: 0.00016, cloud: 0.14, rain: 0, wet: 0,    sunK: 1.12, turb: 2.4, dark: 0 },
  cloudy: { fog: 0.0005,  cloud: 0.88, rain: 0, wet: 0,    sunK: 0.55, turb: 6.5, dark: 0.14 },
  rain:   { fog: 0.001,   cloud: 1,    rain: 1, wet: 1,    sunK: 0.3,  turb: 8.5, dark: 0.32 },
  fog:    { fog: 0.005,   cloud: 0.35, rain: 0, wet: 0.25, sunK: 0.38, turb: 11,  dark: 0.2 }
};
const WEATHER_AR = { clear: 'صافٍ', cloudy: 'غائم', rain: 'مطر', fog: 'ضباب' };
let weather = 'clear';
const wcur = { ...WEATHER.clear };
const GEARS = [3.6, 2.25, 1.55, 1.18, 0.94, 0.76];
const FD = 3.5, IDLE = 820;

const CARS = [
  { id: 'shas', brand: 'toyota', name: 'تويوتا شاص', cls: 'بيك أب صحراوي', color: '#cbb589', L: 5.05, W: 1.88, H: 1.96, cg: 0.33, bt: 1.04, cab: [0.04, 0.24], rake: [0.06, 0.10], trunk: -0.02, bed: true, R: 0.40, wb: 3.16, steerMax: 0.52, mass: 2180, torque: 450, hp: 228, topKmh: 185, Iz: 4600, brakeG: 0.92, awd: true, eng: 0.78, extras: ['snorkel', 'roundlights', 'bullbar', 'spare'] },
  { id: 'landcruiser', brand: 'toyota', name: 'تويوتا لاندكروزر', cls: 'دفع رباعي فاخر', color: '#f4f1ea', L: 4.98, W: 1.98, H: 1.95, cg: 0.28, bt: 1.06, cab: [-0.42, 0.26], rake: [0.14, 0.22], trunk: 0.02, R: 0.40, wb: 2.85, steerMax: 0.50, mass: 2560, torque: 650, hp: 409, topKmh: 215, Iz: 5300, brakeG: 0.96, awd: true, eng: 0.72, extras: ['chrome', 'spare', 'chrome_mirrors', 'led_bar'] },
  { id: 'hilux', brand: 'toyota', name: 'تويوتا هايلوكس', cls: 'بيك أب غمارتين', color: '#e8edf2', L: 5.32, W: 1.88, H: 1.82, cg: 0.27, bt: 0.98, cab: [-0.04, 0.20], rake: [0.20, 0.28], trunk: -0.02, bed: true, R: 0.38, wb: 3.08, steerMax: 0.52, mass: 2020, torque: 460, hp: 204, topKmh: 195, Iz: 4300, brakeG: 0.94, awd: true, eng: 0.65, extras: ['bullbar', 'chrome_mirrors', 'led_bar'] },
  { id: 'camry', brand: 'toyota', name: 'تويوتا كامري', cls: 'سيدان سبورت', color: '#f0f4f8', L: 4.88, W: 1.84, H: 1.44, cg: 0.16, bt: 0.80, cab: [-0.22, 0.18], rake: [0.64, 0.50], trunk: 0.08, R: 0.33, wb: 2.82, steerMax: 0.54, mass: 1480, torque: 270, hp: 203, topKmh: 230, Iz: 2700, brakeG: 1.06, awd: false, eng: 0.92, extras: ['spoiler', 'grille_wide', 'led_bar', 'dual_exhaust'] },
  { id: 'bahbahani', brand: 'classic', name: 'بهبهاني 454', cls: 'كلاسيك دفع رباعي', color: '#9c1f24', L: 5.12, W: 1.98, H: 1.94, cg: 0.26, bt: 1.04, cab: [-0.40, 0.24], rake: [0.10, 0.16], trunk: 0.02, R: 0.38, wb: 3.02, steerMax: 0.50, mass: 2350, torque: 520, hp: 310, topKmh: 190, Iz: 4900, brakeG: 0.92, awd: true, eng: 0.82, extras: ['chrome', 'chrome_mirrors', 'dual_exhaust'] }
];
let selectedCar = 0, carColor = null;

const canvas = $('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const pmrem = new THREE.PMREMGenerator(renderer);
const camera = new THREE.PerspectiveCamera(58, 1, 0.25, 6000);
const maxAniso = renderer.capabilities.getMaxAnisotropy();

const world = new THREE.Scene();
const sky = new Sky(); sky.scale.setScalar(4500); sky.renderOrder = -10; world.add(sky);
const envScene = new THREE.Scene();
const envSky = new Sky(); envSky.scale.setScalar(900); envScene.add(envSky);

function setSkyUniforms(s, sunVec, turb) {
  const u = s.material.uniforms;
  u.sunPosition.value.copy(sunVec);
  u.turbidity.value = turb;
  u.rayleigh.value = 1.4;
  u.mieCoefficient.value = 0.0045;
  u.mieDirectionalG.value = 0.82;
}

const sunTarget = new THREE.Object3D();
const sun = new THREE.DirectionalLight(0xffffff, 3.4);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -130, right: 130, top: 130, bottom: -130, near: 10, far: 850 });
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.bias = -0.00035; sun.shadow.normalBias = 0.025;
sun.target = sunTarget;
world.add(sun, sunTarget);
const moon = new THREE.DirectionalLight(0x9fb8ff, 0.35);
const moonTarget = new THREE.Object3D();
moon.target = moonTarget;
world.add(moon, moonTarget);
const hemi = new THREE.HemisphereLight(0xd2e8ff, 0x8e795c, 0.92);
world.add(hemi);

function sandTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#dec089'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(185,140,78,0.18)'; g.lineWidth = 2;
  for (let y = 0; y < 512; y += 14) { g.beginPath(); for (let x = 0; x <= 512; x += 16) g.lineTo(x, y + Math.sin(x * 0.05 + y) * 3); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(480, 480);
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
const sandTex = sandTexture(), mudTex = mudFacadeTexture(), modTex = modernFacadeTexture();

const roadMat = new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.72 });
const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.55 });
const mudMat = new THREE.MeshStandardMaterial({ color: 0xd3b98e, map: mudTex, roughness: 0.9 });
const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.85, roughness: 0.24 });
const chromeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x2a2e36, metalness: 0.95, roughness: 0.1 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x121519, roughness: 0.58, metalness: 0.28 });
const lampBulbMat = new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffd27d, emissiveIntensity: 0 });
const groundMat = new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.92 });

let mapGroup = new THREE.Group(); world.add(mapGroup);
let roads = [], obstacles = [];

function terrainH(x, z) {
  if (settings.map === 'highway') return 0;
  if (settings.map === 'dunes') {
    const flatStart = smooth(25, 90, Math.hypot(x, z));
    return flatStart * (Math.sin(x * 0.0085 + Math.sin(z * 0.006) * 2.1) * 14.5 + Math.sin(z * 0.012 + x * 0.004) * 8.0 + Math.abs(Math.sin((x - z) * 0.018)) * 4.5);
  }
  const box = Math.max(Math.abs(x), Math.abs(z)), r = Math.hypot(x, z);
  const dk = smooth(680, 880, box);
  let dunes = dk * (Math.sin(x * 0.010 + Math.sin(z * 0.0065) * 2.4) * 7.5 + Math.sin(z * 0.015 + x * 0.005) * 4.2 + Math.abs(Math.sin((x - z) * 0.024)) * 2.4);
  const mk = smooth(1550, 2200, r);
  const ridges = mk * (Math.abs(Math.sin(x * 0.0016 + 1.1) * Math.cos(z * 0.002 - 0.5)) * 170 + 22);
  let rf = 1;
  if (Math.abs(x) > 650) rf = Math.min(rf, smooth(14, 28, Math.abs(z)));
  if (Math.abs(z) > 650) rf = Math.min(rf, smooth(14, 28, Math.abs(x)));
  const cf = smooth(45, 95, r);
  const wadi = -2.4 * (1 - smooth(12, 42, Math.abs(z - (Math.sin(x * 0.0045) * 160 + 260)))) * smooth(120, 260, r);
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
  const t = (isMud ? mudTex : modTex).clone(); t.repeat.set(Math.max(1, w / 9), Math.max(1, h / 7)); t.needsUpdate = true;
  const m = new THREE.MeshStandardMaterial({ color, map: t, roughness: isMud ? 0.9 : 0.7 });
  const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, 0, z); mesh.castShadow = true; mesh.receiveShadow = true; mapGroup.add(mesh);
  obstacles.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
}

const trunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 1, 8); trunkGeo.translate(0, 0.5, 0);
const frondGeo = new THREE.ConeGeometry(0.55, 4.4, 4); frondGeo.scale(1, 1, 0.32);
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6e4f32, roughness: 0.92 });
const frondMat = new THREE.MeshStandardMaterial({ color: 0x356826, roughness: 0.72, side: THREE.DoubleSide });
function palm(x, z, h) {
  const y0 = Math.max(0, terrainH(x, z)), g = new THREE.Group();
  const t = new THREE.Mesh(trunkGeo, trunkMat); t.scale.y = h; t.castShadow = true; g.add(t);
  for (let i = 0; i < 8; i++) {
    const f = new THREE.Group(); f.position.y = h; f.rotation.y = (i / 8) * Math.PI * 2 + rand() * 0.25;
    const m = new THREE.Mesh(frondGeo, frondMat); m.position.set(2.0, -0.7, 0); m.rotation.z = -(Math.PI / 2 + 0.35); m.castShadow = true; f.add(m); g.add(f);
  }
  g.position.set(x, y0, z); mapGroup.add(g);
  obstacles.push({ x0: x - 0.38, x1: x + 0.38, z0: z - 0.38, z1: z + 0.38 });
}

function addLampPost(x, z) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 9, 8), darkMat); pole.position.set(x, 4.5, z); mapGroup.add(pole);
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.2, 0.4), lampBulbMat); bulb.position.set(x, 9, z); mapGroup.add(bulb);
}

function disposeGroup(group) {
  group.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((m) => m.dispose());
  });
}

function buildMap(type) {
  settings.map = type;
  if ($('mapSel')) $('mapSel').value = type;
  for (const ch of document.querySelectorAll('#menuMaps .chip')) ch.classList.toggle('on', ch.dataset.map === type);
  world.remove(mapGroup); disposeGroup(mapGroup); mapGroup = new THREE.Group(); world.add(mapGroup);
  roads = []; obstacles = []; rand = mulberry32(20261230);

  const groundGeo = new THREE.PlaneGeometry(4800, 4800, 220, 220); groundGeo.rotateX(-Math.PI / 2);
  const p = groundGeo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, terrainH(p.getX(i), p.getZ(i)));
  groundGeo.computeVertexNormals();
  const groundMesh = new THREE.Mesh(groundGeo, groundMat); groundMesh.receiveShadow = true; mapGroup.add(groundMesh);

  if (type === 'thadiq') {
    for (let k = -4; k <= 4; k++) { addRoad(k * 140, 0, 18, 1260); addRoad(0, k * 140, 1260, 18); }
    addRoad(1480, 0, 1700, 26); addRoad(-1480, 0, 1700, 26); addRoad(0, 1480, 26, 1700); addRoad(0, -1480, 26, 1700);
    const asp = new THREE.Mesh(new THREE.CylinderGeometry(36, 36, 0.08, 48), roadMat); asp.position.y = 0.04; asp.receiveShadow = true; mapGroup.add(asp);
    const curb = new THREE.Mesh(new THREE.CylinderGeometry(16.5, 17, 0.35, 48), whiteMat); curb.position.y = 0.18; mapGroup.add(curb);
    const grass = new THREE.Mesh(new THREE.CylinderGeometry(15.6, 15.6, 0.38, 48), new THREE.MeshStandardMaterial({ color: 0x4b7a34 })); grass.position.y = 0.2; mapGroup.add(grass);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.2, 5, 24), mudMat); base.position.y = 2.7; base.castShadow = true; mapGroup.add(base);
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.8, 12, 24), mudMat); tower.position.y = 10; tower.castShadow = true; mapGroup.add(tower);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.8, 1.4, 24), goldMat); crown.position.y = 16.5; mapGroup.add(crown);
    obstacles.push({ x0: -16.5, x1: 16.5, z0: -16.5, z1: 16.5 });
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) palm(Math.cos(a) * 12, Math.sin(a) * 12, 7.5);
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
    for (let k = 0; k < 40; k++) { const x = (rand() * 2 - 1) * 900, z = (rand() * 2 - 1) * 900; if (Math.hypot(x, z) > 40) palm(x, z, 6 + rand() * 4); }
    for (const [cx, cz] of [[60, -80], [-120, 90], [180, 140]]) {
      const y = terrainH(cx, cz), tent = new THREE.Mesh(new THREE.ConeGeometry(8, 5, 4), new THREE.MeshStandardMaterial({ color: 0x26211d, roughness: 0.95 }));
      tent.position.set(cx, y + 2.5, cz); tent.castShadow = true; mapGroup.add(tent);
    }
  } else if (type === 'highway') {
    addRoad(0, 0, 34, 4400);
    for (let z = -2000; z <= 2000; z += 45) {
      addLampPost(-18, z); addLampPost(18, z);
      if (z % 135 === 0) { addBox(-46, z, 28, 28, 25 + rand() * 45, '#e8edf2', false); addBox(46, z, 28, 28, 25 + rand() * 45, '#dce4ec', false); }
    }
  }
  resetCar();
}

const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.3, depthWrite: false });
const cloudGeo = new THREE.SphereGeometry(1, 14, 10), clouds = [];
for (let i = 0; i < 28; i++) {
  const g = new THREE.Group();
  for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(cloudGeo, cloudMat); m.scale.set(65 + rand() * 50, 26 + rand() * 20, 50 + rand() * 40); m.position.set((rand() - 0.5) * 120, (rand() - 0.5) * 15, (rand() - 0.5) * 70); g.add(m); }
  g.position.set((rand() * 2 - 1) * 3000, 300 + rand() * 120, (rand() * 2 - 1) * 3000); world.add(g); clouds.push(g);
}
const starGeo = new THREE.BufferGeometry();
{ const sp = new Float32Array(1500 * 3); for (let i = 0; i < 1500; i++) { const u = rand(), th = rand() * Math.PI * 2, r = Math.sqrt(1 - u * u); sp.set([r * Math.cos(th) * 3800, u * 3800, r * Math.sin(th) * 3800], i * 3); } starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3)); }
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false }));
world.add(stars);

const RAIN_N = 1000, rainBase = new Float32Array(RAIN_N * 3);
for (let i = 0; i < RAIN_N; i++) { rainBase[i * 3] = (rand() * 2 - 1) * 60; rainBase[i * 3 + 1] = rand() * 60; rainBase[i * 3 + 2] = (rand() * 2 - 1) * 60; }
const rainGeo = new THREE.BufferGeometry(), rainPos = new Float32Array(RAIN_N * 6);
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0xcfe3ff, transparent: true, opacity: 0, depthWrite: false }));
rain.frustumCulled = false; world.add(rain);
let rainT = 0;

const tyreMat = new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.84, metalness: 0.08 });
const rimMat = new THREE.MeshStandardMaterial({ color: 0xe6ebf2, metalness: 0.92, roughness: 0.16 });
const discMat = new THREE.MeshStandardMaterial({ color: 0x4b5058, metalness: 0.8, roughness: 0.3 });
const caliperMat = new THREE.MeshStandardMaterial({ color: 0xb81d1d, roughness: 0.35, metalness: 0.3 });
const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0e1d2d, metalness: 0.15, roughness: 0.02, transparent: true, opacity: 0.32, clearcoat: 1.0, envMapIntensity: 2.1 });
const leatherMat = new THREE.MeshStandardMaterial({ color: 0x4a3222, roughness: 0.68 });
const filterMeshMat = new THREE.MeshStandardMaterial({ color: 0x9e1b24, roughness: 0.78, metalness: 0.15 });

// شعارات واضحة وثابتة على المواتر
function buildToyotaBadge(scale = 1) {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.14 * scale, 0.015, 28), darkMat);
  plate.rotation.x = Math.PI / 2; plate.position.z = -0.006; g.add(plate);
  const outer = new THREE.Mesh(new THREE.TorusGeometry(0.11 * scale, 0.016 * scale, 14, 36), chromeMat);
  outer.scale.set(1.45, 1.0, 1.0);
  const innerH = new THREE.Mesh(new THREE.TorusGeometry(0.072 * scale, 0.013 * scale, 12, 28), chromeMat);
  innerH.scale.set(1.45, 0.52, 1.0); innerH.position.y = 0.024 * scale;
  const innerV = new THREE.Mesh(new THREE.TorusGeometry(0.075 * scale, 0.013 * scale, 12, 28), chromeMat);
  innerV.scale.set(0.42, 1.25, 1.0);
  g.add(outer, innerH, innerV);
  return g;
}

function buildSculptedBody(stations, segsZ = 60, segsU = 44) {
  const positions = [], indices = [], nS = stations.length;
  const sampleStation = (t) => {
    const f = t * (nS - 1), i = Math.min(nS - 2, Math.floor(f)), u = f - i, s = u * u * (3 - 2 * u);
    const a = stations[i], b = stations[i + 1];
    return { z: lerp(a.z, b.z, u), yBot: lerp(a.yBot, b.yBot, s), yTop: lerp(a.yTop, b.yTop, s), wBot: lerp(a.wBot, b.wBot, s), wMid: lerp(a.wMid, b.wMid, s), wTop: lerp(a.wTop, b.wTop, s) };
  };
  for (let iz = 0; iz <= segsZ; iz++) {
    const st = sampleStation(iz / segsZ);
    for (let iu = 0; iu <= segsU; iu++) {
      const ang = (iu / segsU) * Math.PI * 2, sx = Math.sin(ang), cy = Math.cos(ang);
      let y, w;
      if (cy >= 0) { const k = Math.pow(cy, 0.72); y = lerp((st.yBot + st.yTop) * 0.5, st.yTop, k); w = lerp(st.wMid, st.wTop, k); }
      else { const k = Math.pow(-cy, 0.75); y = lerp((st.yBot + st.yTop) * 0.5, st.yBot, k); w = lerp(st.wMid, st.wBot, k); }
      positions.push(sx * w * Math.pow(Math.max(0, 1 - Math.pow(cy, 2.8)), 0.24), y, st.z);
    }
  }
  const ring = segsU + 1;
  for (let iz = 0; iz < segsZ; iz++) for (let iu = 0; iu < segsU; iu++) {
    const a = iz * ring + iu, b = a + 1, c = (iz + 1) * ring + iu, d = c + 1;
    indices.push(a, c, b, b, c, d);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); geo.setIndex(indices); geo.computeVertexNormals();
  return geo;
}

function tyreGeom(R, w) {
  const r0 = R * 0.64;
  const pts = [new THREE.Vector2(r0, -w), new THREE.Vector2(R - 0.055, -w), new THREE.Vector2(R - 0.015, -w + 0.025), new THREE.Vector2(R, -w + 0.06), new THREE.Vector2(R, w - 0.06), new THREE.Vector2(R - 0.015, w - 0.025), new THREE.Vector2(R - 0.055, w), new THREE.Vector2(r0, w)];
  const g = new THREE.LatheGeometry(pts, 40); g.rotateZ(Math.PI / 2); g.computeVertexNormals(); return g;
}

function buildWheel(R, offroad) {
  const pivot = new THREE.Group(), steer = new THREE.Group(), spin = new THREE.Group();
  pivot.add(steer); steer.add(spin);
  const w = offroad ? 0.14 : 0.115;
  const tyre = new THREE.Mesh(tyreGeom(R, w), tyreMat); tyre.castShadow = true; tyre.receiveShadow = true; spin.add(tyre);
  const rimCyl = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.64, R * 0.64, w * 1.68, 36), darkMat); rimCyl.rotation.z = Math.PI / 2; spin.add(rimCyl);
  const rimRing = new THREE.Mesh(new THREE.TorusGeometry(R * 0.61, 0.022, 14, 40), rimMat); rimRing.rotation.y = Math.PI / 2;
  const rL = rimRing.clone(); rL.position.x = -w * 0.85; const rR = rimRing.clone(); rR.position.x = w * 0.85; spin.add(rL, rR);
  const spokes = offroad ? 6 : 10;
  for (let k = 0; k < spokes; k++) { const a = (k / spokes) * Math.PI * 2; const sp = new THREE.Mesh(new THREE.BoxGeometry(w * 1.75, R * 0.56, offroad ? 0.055 : 0.03), rimMat); sp.position.set(0, Math.sin(a) * R * 0.28, Math.cos(a) * R * 0.28); sp.rotation.x = -a; spin.add(sp); }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.18, R * 0.2, w * 1.88, 20), chromeMat); hub.rotation.z = Math.PI / 2; spin.add(hub);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.45, R * 0.45, 0.035, 24), discMat); disc.rotation.z = Math.PI / 2; steer.add(disc);
  const cal = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.1), caliperMat); cal.position.set(0, R * 0.28, -R * 0.25); steer.add(cal);
  return { pivot, steer, spin };
}

function buildCar(s) {
  const g = new THREE.Group();
  const L = s.L, W = s.W, hl = L / 2, cg = s.cg, bt = s.bt, H = s.H, cx0 = -s.cab[1] * L, cx1 = -s.cab[0] * L;
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: s.color, metalness: 0.45, roughness: 0.14, clearcoat: 1.0, clearcoatRoughness: 0.02, envMapIntensity: 1.75 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4d6, emissiveIntensity: 0.55 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0x990000, emissive: 0xff1e1e, emissiveIntensity: 0.55 });
  const drlMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const bodyStations = [
    { z: hl, yBot: cg + 0.08, yTop: bt + s.trunk - 0.06, wBot: W * 0.44, wMid: W * 0.48, wTop: W * 0.44 },
    { z: hl - 0.25, yBot: cg, yTop: bt + s.trunk, wBot: W * 0.48, wMid: W * 0.51, wTop: W * 0.47 },
    { z: cx1, yBot: cg, yTop: bt + 0.02, wBot: W * 0.49, wMid: W * 0.52, wTop: W * 0.48 },
    { z: cx0, yBot: cg, yTop: bt + 0.03, wBot: W * 0.49, wMid: W * 0.52, wTop: W * 0.48 },
    { z: -hl + 0.35, yBot: cg, yTop: bt - 0.04, wBot: W * 0.48, wMid: W * 0.51, wTop: W * 0.46 },
    { z: -hl, yBot: cg + 0.06, yTop: bt - 0.14, wBot: W * 0.43, wMid: W * 0.47, wTop: W * 0.42 }
  ];
  const mainBody = new THREE.Mesh(buildSculptedBody(bodyStations, 60, 44), bodyMat); mainBody.castShadow = true; mainBody.receiveShadow = true; g.add(mainBody);

  const cabStations = [
    { z: cx1, yBot: bt - 0.02, yTop: bt + 0.02, wBot: W * 0.47, wMid: W * 0.47, wTop: W * 0.45 },
    { z: cx1 - s.rake[0], yBot: bt - 0.02, yTop: H - 0.04, wBot: W * 0.46, wMid: W * 0.44, wTop: W * 0.39 },
    { z: cx0 + s.rake[1], yBot: bt - 0.02, yTop: H - 0.03, wBot: W * 0.46, wMid: W * 0.44, wTop: W * 0.39 },
    { z: cx0, yBot: bt - 0.02, yTop: bt + 0.02, wBot: W * 0.47, wMid: W * 0.47, wTop: W * 0.45 }
  ];
  g.add(new THREE.Mesh(buildSculptedBody(cabStations, 36, 32), glassMat));

  const roofStations = [
    { z: cx1 - s.rake[0] + 0.02, yBot: H - 0.07, yTop: H - 0.04, wBot: W * 0.41, wMid: W * 0.41, wTop: W * 0.38 },
    { z: (cx0 + cx1) * 0.5, yBot: H - 0.05, yTop: H + 0.01, wBot: W * 0.41, wMid: W * 0.41, wTop: W * 0.38 },
    { z: cx0 + s.rake[1] - 0.02, yBot: H - 0.07, yTop: H - 0.04, wBot: W * 0.41, wMid: W * 0.41, wTop: W * 0.38 }
  ];
  const roofMesh = new THREE.Mesh(buildSculptedBody(roofStations, 22, 26), bodyMat); roofMesh.castShadow = true; g.add(roofMesh);

  const grilleH = s.id === 'camry' ? 0.24 : (bt - cg) * 0.48, grilleW = s.extras.includes('grille_wide') ? W * 0.76 : W * 0.58, grilleY = cg + (bt - cg) * 0.54;
  const grille = new THREE.Mesh(new THREE.BoxGeometry(grilleW, grilleH, 0.07), darkMat); grille.position.set(0, grilleY, -hl + 0.01); g.add(grille);
  for (let gy = -grilleH * 0.35; gy <= grilleH * 0.35; gy += grilleH * 0.23) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(grilleW * 0.94, 0.018, 0.08), s.extras.includes('chrome') ? chromeMat : rimMat);
    slat.position.set(0, grilleY + gy, -hl + 0.015); g.add(slat);
  }
  if (s.brand === 'toyota') {
    const fBadge = buildToyotaBadge(s.id === 'camry' ? 0.72 : 0.92); fBadge.position.set(0, grilleY, -hl - 0.04); g.add(fBadge);
    const rBadge = buildToyotaBadge(0.65); rBadge.position.set(0, cg + (bt - cg) * 0.64, hl + 0.032); g.add(rBadge);
  } else {
    const cBadge = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.03), goldMat);
    cBadge.position.set(0, grilleY, -hl - 0.04); g.add(cBadge);
  }

  // فلتر خارجي طالع من اللمبة (Lamp Intake Filter)
  const lampY = cg + (bt - cg) * 0.60;
  const lampFilter = new THREE.Group();
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.26, 20), chromeMat);
  pipe.rotation.x = Math.PI / 2; pipe.position.set(0, 0, -0.1);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.085, 0.24, 24), filterMeshMat);
  cone.rotation.x = Math.PI / 2; cone.position.set(0, 0, -0.26);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.03, 24), chromeMat);
  cap.rotation.x = Math.PI / 2; cap.position.set(0, 0, -0.385);
  lampFilter.add(pipe, cone, cap);
  lampFilter.position.set(-(W / 2 - 0.30), lampY, -hl + 0.01);
  lampFilter.visible = settings.lampFilter;
  g.add(lampFilter);

  const bmpMat = s.extras.includes('chrome') ? chromeMat : darkMat;
  const fBump = new THREE.Mesh(new THREE.BoxGeometry(W * 0.96, 0.22, 0.2), bmpMat); fBump.position.set(0, cg + 0.14, -hl - 0.01); g.add(fBump);
  const rBump = new THREE.Mesh(new THREE.BoxGeometry(W * 0.96, 0.22, 0.2), bmpMat); rBump.position.set(0, cg + 0.15, hl + 0.01); g.add(rBump);

  const mirZ = cx0 + 0.25, mMat = s.extras.includes('chrome_mirrors') ? chromeMat : bodyMat;
  for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.12, 0.13), mMat); m.position.set(sx * (W / 2 + 0.07), bt + 0.16, mirZ); m.castShadow = true; g.add(m); }

  const tw = W / 2 - 0.08, hz = s.wb / 2, archGeo = new THREE.TorusGeometry(s.R + 0.07, 0.055, 14, 32, Math.PI);
  for (const [lx, lz] of [[-tw, -hz], [tw, -hz], [-tw, hz], [tw, hz]]) { const arch = new THREE.Mesh(archGeo, s.id === 'camry' ? bodyMat : darkMat); arch.rotation.y = Math.PI / 2; arch.position.set(lx + (lx < 0 ? -0.02 : 0.02), s.R + 0.02, lz); g.add(arch); }
  if (s.id !== 'camry') for (const sx of [-1, 1]) { const step = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, s.wb * 0.62), chromeMat); step.position.set(sx * (W / 2 + 0.02), cg + 0.04, 0); g.add(step); }

  if (s.bed) {
    const bedZ0 = cx1, bedZ1 = hl - 0.05, bedLen = bedZ1 - bedZ0;
    for (const sx of [-1, 1]) { const rail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.44, bedLen), bodyMat); rail.position.set(sx * (W / 2 - 0.05), bt + 0.04, (bedZ0 + bedZ1) / 2); g.add(rail); }
    const tail = new THREE.Mesh(new THREE.BoxGeometry(W * 0.92, 0.44, 0.08), bodyMat); tail.position.set(0, bt + 0.04, hl - 0.06); g.add(tail);
    const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(W * 0.88, 0.05, bedLen), darkMat); bedFloor.position.set(0, bt - 0.16, (bedZ0 + bedZ1) / 2); g.add(bedFloor);
  }
  if (s.extras.includes('spoiler')) { const sp = new THREE.Mesh(new THREE.BoxGeometry(W * 0.8, 0.045, 0.15), bodyMat); sp.position.set(0, bt + s.trunk + 0.04, hl - 0.16); g.add(sp); }
  if (s.extras.includes('dual_exhaust')) for (const sx of [-0.55, 0.55]) { const ex = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.18, 16), chromeMat); ex.rotation.x = Math.PI / 2; ex.position.set(sx, cg + 0.08, hl + 0.08); g.add(ex); }
  if (s.extras.includes('bullbar')) { const bb = new THREE.Mesh(new THREE.BoxGeometry(W * 0.62, 0.34, 0.09), darkMat); bb.position.set(0, cg + 0.42, -hl - 0.09); g.add(bb); }
  if (s.extras.includes('snorkel')) { const sn = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.05, 14), darkMat); sn.position.set(W / 2 - 0.02, bt + 0.46, cx0 + 0.2); sn.rotation.x = 0.16; g.add(sn); }

  const dashZ = cx0 + 0.32, seatZ = dashZ + 0.85, wheelZ = dashZ + 0.35;
  const dash = new THREE.Mesh(new THREE.BoxGeometry(W * 0.82, 0.3, 0.48), darkMat); dash.position.set(0, bt + 0.2, dashZ - 0.08); g.add(dash);
  for (const sx of [-0.36, 0.36]) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.48), leatherMat); base.position.set(sx, bt - 0.02, seatZ);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.65, 0.1), leatherMat); back.position.set(sx, bt + 0.3, seatZ + 0.22); g.add(base, back);
  }
  const gaugeCanvas = document.createElement('canvas'); gaugeCanvas.width = 512; gaugeCanvas.height = 256;
  const gaugeTex = new THREE.CanvasTexture(gaugeCanvas); gaugeTex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.19), new THREE.MeshBasicMaterial({ map: gaugeTex }));
  screen.position.set(-0.36, bt + 0.4, dashZ - 0.32); screen.rotation.x = -0.35; g.add(screen);
  const wrap = new THREE.Group(); wrap.position.set(-0.36, bt + 0.46, wheelZ); wrap.rotation.x = -0.45;
  const steerWheelSpin = new THREE.Group(); wrap.add(steerWheelSpin);
  steerWheelSpin.add(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 12, 28), leatherMat)); g.add(wrap);

  const doors = [], doorH = bt - cg + 0.12, doorLen = 0.86;
  for (const side of [-1, 1]) for (const pz of [seatZ - 0.48, ...(s.bed ? [] : [seatZ + 0.46])]) {
    const pivot = new THREE.Group(); pivot.position.set(side * (W / 2 - 0.01), cg + 0.14, pz);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.05, doorH, doorLen), bodyMat); panel.position.set(0, doorH / 2, doorLen / 2); panel.castShadow = true; pivot.add(panel);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, 0.18), chromeMat); handle.position.set(side * 0.035, doorH * 0.68, doorLen * 0.72); pivot.add(handle);
    g.add(pivot); doors.push({ pivot, side, open: 0 });
  }
  const wheels = [];
  for (const [lx, lz] of [[-tw, -hz], [tw, -hz], [-tw, hz], [tw, hz]]) { const w = buildWheel(s.R, s.id !== 'camry'); w.pivot.position.set(lx, s.R, lz); g.add(w.pivot); wheels.push({ ...w, lx, lz, front: lz < 0 }); }
  if (s.extras.includes('spare')) { const sp = new THREE.Mesh(tyreGeom(s.R * 0.9, 0.12), tyreMat); sp.position.set(0, bt + 0.06, hl + 0.14); sp.rotation.y = Math.PI / 2; g.add(sp); }

  const headMeshes = [];
  for (const sx of [-1, 1]) {
    const hd = s.extras.includes('roundlights') ? new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 24), headMat) : new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.06), headMat);
    if (s.extras.includes('roundlights')) hd.rotation.x = Math.PI / 2;
    hd.position.set(sx * (W / 2 - 0.30), lampY, -hl + 0.01); g.add(hd); headMeshes.push(hd);
    if (s.extras.includes('led_bar')) { const drl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.025, 0.065), drlMat); drl.position.set(sx * (W / 2 - 0.30), lampY - 0.065, -hl + 0.01); g.add(drl); }
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.11, 0.06), tailMat); tl.position.set(sx * (W / 2 - 0.30), cg + (bt - cg) * 0.66, hl - 0.01); g.add(tl);
  }
  const spots = [];
  for (const sx of [-1, 1]) {
    const sp = new THREE.SpotLight(0xfff1d6, 0, 130, 0.56, 0.42, 1.4);
    sp.position.set(sx * (W / 2 - 0.35), lampY, -hl); sp.target.position.set(sx * (W / 2 - 0.35), 0.25, -hl - 36);
    g.add(sp, sp.target); spots.push(sp);
  }

  return { group: g, wheels, doors, spots, headMeshes, lampFilter, bodyMat, headMat, tailMat, steerWheelSpin, gaugeCanvas, gaugeTex, eye: new THREE.Vector3(-0.36, bt + 0.44, seatZ + 0.05), hoodPos: new THREE.Vector3(0, bt + 0.16, -hl + 0.32) };
}

function applyLampFilterUI() {
  const on = settings.lampFilter;
  if ($('lampFilterC')) $('lampFilterC').checked = on;
  if ($('menuLampFilter')) $('menuLampFilter').textContent = `فلتر اللمبة الخارجي: ${on ? 'مفعل' : 'مغلق'}`;
  if ($('btnLampFilter')) $('btnLampFilter').textContent = `فلتر اللمبة الخارجي: ${on ? 'مفعل' : 'مغلق'}`;
  if (car && car.lampFilter) { car.lampFilter.visible = on; if (car.headMeshes[0]) car.headMeshes[0].visible = !on; }
  if (showCar && showCar.lampFilter) { showCar.lampFilter.visible = on; if (showCar.headMeshes[0]) showCar.headMeshes[0].visible = !on; }
}

let car = null;
function spawnCar(index) {
  if (car) { world.remove(car.group); disposeGroup(car.group); }
  const spec = CARS[index], built = buildCar(spec);
  if (carColor) built.bodyMat.color.set(carColor);
  world.add(built.group);
  car = { spec, ...built, x: 0, z: settings.map === 'thadiq' ? -55 : 0, h: 0, vx: 0, vy: 0, r: 0, steer: 0, thr: 0, brk: 0, gear: 0, rpm: IDLE, rev: false, awd: spec.awd, wheelspin: false, slip: 0, axLong: 0, ayLat: 0, mu: 1, onRoadNow: true, groundY: 0, pO: 0, pV: 0, rO: 0, rV: 0, lightMode: 0, doorsTarget: 0 };
  applyLampFilterUI();
}
function resetCar() { if (!car) return; car.x = 0; car.z = settings.map === 'thadiq' ? -55 : 0; car.h = 0; car.vx = 0; car.vy = 0; car.r = 0; }
spawnCar(0);
buildMap('thadiq');

function toWorld(c, lx, lz) { const ch = Math.cos(c.h), sh = Math.sin(c.h); return [c.x + lx * ch + lz * sh, c.z - lx * sh + lz * ch]; }
function tyre(a) { return Math.sin(1.4 * Math.atan(6 * a)); }

function physics(c, dt, inp) {
  const s = c.spec, m = s.mass, G = 9.81, R = s.R, lf = s.wb / 2, lr = s.wb / 2, mu = c.mu;
  const fBoost = settings.lampFilter ? 1.18 : 1.0;
  const rev = inp.rev;
  if (!rev) {
    if (c.gear < 0) c.gear = 0;
    const rpmNow = Math.abs(c.vx) / (2 * Math.PI * R) * 60 * GEARS[c.gear] * FD;
    if (rpmNow > 6300 && c.gear < GEARS.length - 1) c.gear++;
    else if (rpmNow < 1650 && c.gear > 0) c.gear--;
  }
  const ratio = rev ? 3.2 : GEARS[c.gear] * FD;
  const rpm = clamp(Math.max(Math.abs(c.vx) / (2 * Math.PI * R) * 60 * ratio, IDLE + inp.thr * (settings.lampFilter ? 2150 : 1800)), IDLE, 7200);
  c.rpm = rpm;
  const x = (rpm - 3900) / 3600, curve = clamp(1 - 0.48 * x * x, 0.48, 1);
  let Fdrive = inp.thr * s.torque * fBoost * curve * ratio * 0.94 / R;
  if (rev) Fdrive = -Fdrive;
  if (!rev && c.vx > (s.topKmh * (settings.lampFilter ? 1.06 : 1)) / 3.6) Fdrive = 0;
  if (rev && c.vx < -9.5) Fdrive = 0;
  const cap = (c.awd ? 1.12 : 0.68) * mu * m * G * 1.12;
  c.wheelspin = Math.abs(Fdrive) > cap;
  Fdrive = clamp(Fdrive, -cap, cap);
  c.brk = inp.brk;
  const Fb = inp.brk * s.brakeG * m * G;
  const delta = c.steer * s.steerMax / (1 + Math.abs(c.vx) * 0.022);
  const Dr0 = 0.62 * m * G * mu;
  const N = 4, h = dt / N;
  for (let i = 0; i < N; i++) {
    const sgn0 = Math.sign(c.vx), vxa = Math.max(Math.abs(c.vx), 1.2);
    const af = Math.atan2(c.vy + lf * c.r, vxa) - delta, ar = Math.atan2(c.vy - lr * c.r, vxa);
    const rearMu = (inp.hb ? 0.36 : 1.04) * (c.wheelspin ? 0.88 : 1);
    const Fyf = -Dr0 * tyre(af), Fyr = -Dr0 * rearMu * tyre(ar);
    const drag = 0.4 * c.vx * Math.abs(c.vx), roll = Math.abs(c.vx) > 0.2 ? 0.011 * m * G * Math.sign(c.vx) : 0;
    let Fx = Fdrive - drag - roll;
    if (Math.abs(c.vx) > 0.05) Fx -= Math.sign(c.vx) * Fb;
    const ax = (Fx - Fyf * Math.sin(delta)) / m + c.vy * c.r;
    const ay = (Fyf * Math.cos(delta) + Fyr) / m - c.vx * c.r;
    const yawAcc = (lf * Fyf * Math.cos(delta) - lr * Fyr) / s.Iz * smooth(0, 2.5, Math.abs(c.vx));
    c.vx += ax * h; c.vy += ay * h; c.r += yawAcc * h;
    if (inp.brk > 0 && Math.sign(c.vx) !== sgn0 && sgn0 !== 0) c.vx = 0;
    c.axLong = ax; c.ayLat = ay; c.slip = Math.max(Math.abs(af), Math.abs(ar));
  }
  c.r = clamp(c.r, -2.6, 2.6);
}

function collide(c) {
  const R = 1.35, fx = -Math.sin(c.h), fz = -Math.cos(c.h), lx = -Math.cos(c.h), lz = Math.sin(c.h);
  for (const o of obstacles) {
    const qx = clamp(c.x, o.x0, o.x1), qz = clamp(c.z, o.z0, o.z1), dx = c.x - qx, dz = c.z - qz, d2 = dx * dx + dz * dz;
    if (d2 >= R * R) continue;
    const d = Math.sqrt(d2), nx = d > 1e-4 ? dx / d : 1, nz = d > 1e-4 ? dz / d : 0, pen = R - d;
    c.x += nx * pen; c.z += nz * pen;
    const wx = fx * c.vx + lx * c.vy, wz = fz * c.vx + lz * c.vy, vn = wx * nx + wz * nz;
    if (vn < 0) { const nwx = wx - 1.2 * vn * nx, nwz = wz - 1.2 * vn * nz; c.vx = fx * nwx + fz * nwz; c.vy = lx * nwx + lz * nwz; c.r *= 0.45; }
  }
}

let actx = null, master, engOsc, engFilter, engGain;
function initAudio() {
  if (actx) return;
  try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  master = actx.createGain(); master.gain.value = settings.master; master.connect(actx.destination);
  engOsc = actx.createOscillator(); engOsc.type = 'sawtooth';
  engFilter = actx.createBiquadFilter(); engFilter.type = 'lowpass'; engFilter.frequency.value = 600;
  engGain = actx.createGain(); engGain.gain.value = 0;
  engOsc.connect(engFilter).connect(engGain).connect(master); engOsc.start();
}
function updateAudio() {
  if (!actx) return;
  master.gain.setTargetAtTime(settings.master, actx.currentTime, 0.05);
  const active = state === 'world' && !updateOrientationLock();
  engOsc.frequency.setTargetAtTime((car.rpm / 60) * 2 * car.spec.eng, actx.currentTime, 0.03);
  engFilter.frequency.setTargetAtTime((settings.lampFilter ? 700 : 400) + inp.thr * (settings.lampFilter ? 2100 : 1400), actx.currentTime, 0.05);
  engGain.gain.setTargetAtTime(active ? settings.engine * (0.08 + 0.34 * inp.thr) * 0.5 : 0, actx.currentTime, 0.05);
}

const keys = {}, tkeys = { left: false, right: false, up: false, down: false, hb: false };
const inp = { thr: 0, brk: 0, steer: 0, hb: false, rev: false };
const cam = { mode: 0, modes: ['chase', 'far', 'hood', 'interior'], dist: 8.4, orbit: 0, pos: new THREE.Vector3(), look: new THREE.Vector3(), init: false };
const MODE_AR = ['خارجية', 'بعيدة', 'من الغطاء', 'داخلية'];

let worldHour = 16.5;
function setWorldHour(h) { worldHour = ((h % 24) + 24) % 24; $('hourR').value = worldHour; updateHourTxt(); for (const ch of document.querySelectorAll('#menuTimes .chip')) ch.classList.toggle('on', Math.abs(parseFloat(ch.dataset.hour) - worldHour) < 0.8); }
function toggleDayNight() { setWorldHour(worldHour > 6 && worldHour < 18 ? 22.5 : 16.5); settings.timeMode = 'manual'; $('tSel').value = 'manual'; }
function toggleLampFilter() { settings.lampFilter = !settings.lampFilter; applyLampFilterUI(); }

window.addEventListener('pointerdown', () => { initAudio(); if (actx && actx.state === 'suspended') actx.resume(); }, { once: true });
window.addEventListener('keydown', (e) => {
  initAudio(); keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (e.code === 'Escape') setState(state === 'world' ? 'pause' : (state === 'pause' ? 'world' : state));
  if (state !== 'world') return;
  if (e.code === 'KeyI') toggleLampFilter();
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
  btn.addEventListener('pointerdown', (e) => { e.preventDefault(); initAudio(); tkeys[k] = true; btn.classList.add('on'); });
  const off = (e) => { e.preventDefault(); tkeys[k] = false; btn.classList.remove('on'); };
  btn.addEventListener('pointerup', off); btn.addEventListener('pointercancel', off); btn.addEventListener('pointerleave', off);
}
$('tPause').onclick = () => setState(state === 'world' ? 'pause' : 'world');
$('tFilter').onclick = toggleLampFilter;
$('tCam').onclick = () => { cam.mode = (cam.mode + 1) % 4; };
$('tDayNight').onclick = toggleDayNight;
$('tLight').onclick = () => { car.lightMode = (car.lightMode + 1) % 3; };
$('tDoor').onclick = () => { car.doorsTarget = car.doorsTarget ? 0 : 1; };
$('tReset').onclick = resetCar;

function readInput(dt) {
  const up = keys.KeyW || keys.ArrowUp || tkeys.up, dn = keys.KeyS || keys.ArrowDown || tkeys.down;
  const lf = keys.KeyA || keys.ArrowLeft || tkeys.left, rt = keys.KeyD || keys.ArrowRight || tkeys.right;
  const steerT = (lf ? 1 : 0) - (rt ? 1 : 0);
  car.steer = approach(car.steer, steerT, dt * (steerT ? 4.4 : 6.8) * settings.steerSens);
  const rev = dn && Math.abs(car.vx) < 1.5 && !up;
  inp.thr = approach(inp.thr, rev ? 0.92 : (up ? 1 : 0), dt * 3.0);
  inp.brk = (!rev && dn) ? 1 : 0; inp.hb = !!(keys.Space || tkeys.hb); inp.rev = rev; car.rev = rev;
}

let envTimer = 1, elev = 0;
const sunVec = new THREE.Vector3(1, 0.5, 0.3).normalize();
const SUNSET = { dayCol: new THREE.Color(0xc5def4), nightCol: new THREE.Color(0x0b1019) }, warm = new THREE.Color(0xff9b54), white = new THREE.Color(0xfff3e0);

function updateSunAndEnv(dt) {
  const th = ((worldHour - 6) / 24) * Math.PI * 2; elev = Math.sin(th); sunVec.set(Math.cos(th), elev, 0.3).normalize();
  const day = smooth(-0.05, 0.25, elev), dark = wcur.dark;
  sun.color.copy(warm).lerp(white, smooth(0, 0.4, elev));
  sun.intensity = Math.max(0, smooth(-0.05, 0.12, elev)) * 3.5 * wcur.sunK * (1 - 0.3 * dark);
  moon.intensity = (1 - day) * 0.38; hemi.intensity = lerp(0.22, 0.98, day) * (1 - 0.3 * dark);
  lampBulbMat.emissiveIntensity = (1 - day) * 3.2;
  const fogCol = SUNSET.nightCol.clone().lerp(SUNSET.dayCol, day).lerp(new THREE.Color(0x6e7a88), wcur.dark);
  if (!world.fog) world.fog = new THREE.FogExp2(fogCol, wcur.fog);
  world.fog.color.copy(fogCol); world.fog.density = wcur.fog / settings.fog;
  stars.material.opacity = (1 - smooth(-0.05, 0.15, elev)) * 0.95 * (1 - wcur.cloud * 0.6);
  cloudMat.opacity = clamp(0.06 + wcur.cloud * 0.8, 0, 1);
  setSkyUniforms(sky, sunVec, wcur.turb);
  envTimer += dt;
  if (envTimer > 0.9) { envTimer = 0; setSkyUniforms(envSky, sunVec, wcur.turb); const rt = pmrem.fromScene(envScene, 0, 0.1, 1000); if (world.userData.env) world.userData.env.dispose(); world.userData.env = rt; world.environment = rt.texture; }
  roadMat.roughness = lerp(0.72, 0.26, wcur.wet);
}

function updateWeather(dt) {
  const T = WEATHER[weather], k = Math.min(1, dt * 0.8);
  for (const key of Object.keys(T)) wcur[key] += (T[key] - wcur[key]) * k;
  rain.position.copy(camera.position); rain.position.y -= 30; rainT += dt;
  const pos = rainGeo.attributes.position.array;
  for (let i = 0; i < RAIN_N; i++) { const bx = rainBase[i * 3], bz = rainBase[i * 3 + 2], y = ((rainBase[i * 3 + 1] - rainT * 40) % 60 + 60) % 60 - 30; pos[i * 6] = bx; pos[i * 6 + 1] = y; pos[i * 6 + 2] = bz; pos[i * 6 + 3] = bx - 0.1; pos[i * 6 + 4] = y + 1.2; pos[i * 6 + 5] = bz; }
  rainGeo.attributes.position.needsUpdate = true; rainMat.opacity = 0.4 * wcur.rain; rain.visible = wcur.rain > 0.02;
  for (const cl of clouds) { cl.position.x += dt * 6; if (cl.position.x > 3000) cl.position.x = -3000; }
}

function updateCar(dt) {
  const c = car, s = c.spec;
  c.onRoadNow = onRoad(c.x, c.z); c.mu = (c.onRoadNow ? 1.04 : 0.72) * (1 - 0.18 * wcur.wet);
  physics(c, dt, inp);
  const fx = -Math.sin(c.h), fz = -Math.cos(c.h), lx = -Math.cos(c.h), lz = Math.sin(c.h);
  c.x += (fx * c.vx + lx * c.vy) * dt; c.z += (fz * c.vx + lz * c.vy) * dt; c.h += c.r * dt;
  collide(c); c.x = clamp(c.x, -2300, 2300); c.z = clamp(c.z, -2300, 2300);

  const tw = s.W / 2 - 0.08, hz = s.wb / 2, gh = [];
  for (const [lx2, lz2] of [[-tw, -hz], [tw, -hz], [-tw, hz], [tw, hz]]) { const [wx, wz] = toWorld(c, lx2, lz2); gh.push(terrainH(wx, wz)); }
  c.groundY = lerp(c.groundY, (gh[0] + gh[1] + gh[2] + gh[3]) / 4, 1 - Math.exp(-dt * 24));
  const pitchGeo = Math.atan2((gh[0] + gh[1]) / 2 - (gh[2] + gh[3]) / 2, s.wb), rollGeo = Math.atan2((gh[1] + gh[3]) / 2 - (gh[0] + gh[2]) / 2, tw * 2);
  c.pV += ((clamp(c.axLong * 0.008, -0.045, 0.045) - c.pO) * 95 - c.pV * 16) * dt; c.pO += c.pV * dt;
  c.rV += ((clamp(-c.ayLat * 0.007, -0.055, 0.055) - c.rO) * 95 - c.rV * 16) * dt; c.rO += c.rV * dt;
  c.group.position.set(c.x, c.groundY, c.z); c.group.rotation.order = 'YXZ'; c.group.rotation.set(pitchGeo + c.pO, c.h, rollGeo + c.rO);
  for (const w of c.wheels) { w.steer.rotation.y = w.front ? c.steer * s.steerMax : 0; w.spin.rotation.x -= (c.vx / s.R) * dt; }
  if (c.steerWheelSpin) c.steerWheelSpin.rotation.z = c.steer * 1.4;
  c.group.updateMatrixWorld(true);
  for (const d of c.doors) { d.open = approach(d.open, c.doorsTarget ? 1.05 : 0, dt * 1.5); d.pivot.rotation.y = d.side * d.open; }
  const lightsOn = c.lightMode === 1 || (c.lightMode === 0 && (wcur.dark > 0.1 || elev < 0.08));
  for (const sp of c.spots) sp.intensity = approach(sp.intensity, lightsOn ? 95 : 0, dt * 220);
  c.headMat.emissiveIntensity = lightsOn ? 2.5 : 0.55; c.tailMat.emissiveIntensity = c.brk > 0.05 ? 2.8 : 0.55;
}

function updateCamera(dt) {
  const c = car, mode = cam.modes[cam.mode];
  let desired, look;
  if (mode === 'chase' || mode === 'far') {
    const d = mode === 'chase' ? cam.dist : cam.dist * 1.7, a = c.h + cam.orbit;
    desired = new THREE.Vector3(c.x + Math.sin(a) * d, c.groundY + (mode === 'chase' ? 2.95 : 5.1), c.z + Math.cos(a) * d);
    look = new THREE.Vector3(c.x - Math.sin(c.h) * 2.2, c.groundY + 1.25, c.z - Math.cos(c.h) * 2.2);
  } else if (mode === 'hood') { desired = c.group.localToWorld(c.hoodPos.clone()); look = c.group.localToWorld(new THREE.Vector3(0, c.hoodPos.y, -30)); }
  else { desired = c.group.localToWorld(c.eye.clone()); look = c.group.localToWorld(new THREE.Vector3(c.eye.x, c.eye.y, c.eye.z - 30)); }
  if (!cam.init) { cam.pos.copy(desired); cam.look.copy(look); cam.init = true; }
  const k = (mode === 'interior' || mode === 'hood') ? 1 : 1 - Math.exp(-dt * 12);
  cam.pos.lerp(desired, k); cam.look.lerp(look, k);
  camera.position.copy(cam.pos); camera.lookAt(cam.look); camera.fov = mode === 'interior' ? 72 : 58; camera.updateProjectionMatrix();
}

const show = new THREE.Scene(); show.background = new THREE.Color(0x0b0d12); show.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const platform = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.6, 0.25, 96), new THREE.MeshStandardMaterial({ color: 0x151820, metalness: 0.65, roughness: 0.22 }));
platform.position.y = -0.125; platform.receiveShadow = true; show.add(platform);
const keyLight = new THREE.SpotLight(0xffffff, 130, 40, 0.55, 0.6, 1.2); keyLight.position.set(-5, 8, 6); keyLight.castShadow = true; show.add(keyLight, keyLight.target);
show.add(new THREE.DirectionalLight(0x8cb4ff, 1.4));
const showCam = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
let showCar = null, showAngle = 0.6, showDist = 8.2, showAuto = true;
function setShowCar(index) { if (showCar) { show.remove(showCar.group); disposeGroup(showCar.group); } showCar = buildCar(CARS[index]); if (carColor) showCar.bodyMat.color.set(carColor); show.add(showCar.group); applyLampFilterUI(); }
setShowCar(0);

let state = 'loading', prevState = 'menu';
function setState(s) {
  if (s === 'settings' && state !== 'settings') prevState = state;
  state = s;
  for (const el of document.querySelectorAll('.screen')) el.classList.remove('show');
  const inWorld = s === 'world' || s === 'pause';
  $('hud').classList.toggle('show', inWorld); $('touchControls').classList.toggle('active', s === 'world');
  if (s !== 'world' && s !== 'loading') { const el = $(s); if (el) el.classList.add('show'); }
  if (s === 'showroom') { setShowCar(selectedCar); buildCarList(); buildSwatches(); buildSpecs(); }
}

function buildCarList() { const list = $('carList'); list.innerHTML = ''; CARS.forEach((c, i) => { const b = document.createElement('button'); b.className = 'carbtn' + (i === selectedCar ? ' on' : ''); b.innerHTML = `${c.name}<small>${c.cls} · ${c.hp} حصان</small>`; b.onclick = () => { selectedCar = i; setShowCar(i); buildCarList(); buildSpecs(); buildSwatches(); }; list.appendChild(b); }); }
const SWATCH = ['#cbb589', '#f4f1ea', '#e8edf2', '#9c1f24', '#1d2b3a', '#2d4a3a', '#111316'];
function buildSwatches() { const box = $('swatches'); box.innerHTML = ''; for (const col of SWATCH) { const s = document.createElement('div'); s.className = 'sw' + (carColor === col ? ' on' : ''); s.style.background = col; s.onclick = () => { carColor = col; if (showCar) showCar.bodyMat.color.set(col); if (car) car.bodyMat.color.set(col); buildSwatches(); }; box.appendChild(s); } }
function buildSpecs() { const c = CARS[selectedCar], bar = (v, m) => `<div class="bar"><i style="width:${Math.round(v / m * 100)}%"></i></div>`; $('specs').innerHTML = `<div class="spec">القوة: ${c.hp} حصان${bar(c.hp, 420)}</div><div class="spec">العزم: ${c.torque} نيوتن·متر${bar(c.torque, 700)}</div>`; }
$('btnDoors').onclick = () => { if (showCar) showCar.doorsTarget = showCar.doorsTarget ? 0 : 1; };
$('btnDrive').onclick = () => { spawnCar(selectedCar); cam.init = false; cam.mode = 0; setState('world'); };
$('menuLampFilter').onclick = toggleLampFilter;
$('btnLampFilter').onclick = toggleLampFilter;
$('lampFilterC').onchange = (e) => { settings.lampFilter = e.target.checked; applyLampFilterUI(); };

for (const ch of document.querySelectorAll('#menuMaps .chip')) ch.onclick = () => buildMap(ch.dataset.map);
for (const ch of document.querySelectorAll('#menuTimes .chip')) ch.onclick = () => { settings.timeMode = 'manual'; $('tSel').value = 'manual'; setWorldHour(parseFloat(ch.dataset.hour)); };
document.addEventListener('click', (e) => { const t = e.target.closest('[data-act]'); if (!t) return; const a = t.dataset.act; if (a === 'select' || a === 'showroom' || a === 'changecar') setState('showroom'); else if (a === 'settings') setState('settings'); else if (a === 'back') setState(prevState === 'pause' ? 'pause' : 'menu'); else if (a === 'resume') setState('world'); else if (a === 'menu') setState('menu'); });
for (const tab of document.querySelectorAll('.tab')) tab.onclick = () => { for (const t of document.querySelectorAll('.tab')) t.classList.remove('on'); tab.classList.add('on'); for (const p of document.querySelectorAll('[data-pane]')) p.hidden = p.dataset.pane !== tab.dataset.tab; };
$('mapSel').onchange = (e) => buildMap(e.target.value);
$('qSel').onchange = (e) => { settings.quality = e.target.value; applyQuality(); };
$('wSel').onchange = (e) => { weather = e.target.value; };
$('tSel').onchange = (e) => { settings.timeMode = e.target.value; };
$('hourR').oninput = (e) => { settings.timeMode = 'manual'; $('tSel').value = 'manual'; setWorldHour(parseFloat(e.target.value)); };
function updateHourTxt() { const h = Math.floor(worldHour), m = Math.round((worldHour - h) * 60); $('hourTxt').textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; }
$('fpsC').checked = settings.fps; $('fps').style.display = settings.fps ? 'block' : 'none';
$('fpsC').onchange = (e) => { settings.fps = e.target.checked; $('fps').style.display = settings.fps ? 'block' : 'none'; };
$('touchC').checked = settings.touchUI; $('touchC').onchange = (e) => { settings.touchUI = e.target.checked; document.body.classList.toggle('touch', settings.touchUI); };
$('masterR').oninput = (e) => { settings.master = parseFloat(e.target.value); }; $('engR').oninput = (e) => { settings.engine = parseFloat(e.target.value); }; $('fxR').oninput = (e) => { settings.fx = parseFloat(e.target.value); };
$('steerR').oninput = (e) => { settings.steerSens = parseFloat(e.target.value); $('steerTxt').textContent = settings.steerSens.toFixed(2); };
$('orbR').oninput = (e) => { settings.orbitSens = parseFloat(e.target.value); $('orbTxt').textContent = settings.orbitSens.toFixed(2); };

let dragging = false, lastX = 0;
canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; });
window.addEventListener('pointerup', () => { dragging = false; });
window.addEventListener('pointermove', (e) => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; if (state === 'world') cam.orbit += dx * 0.005 * settings.orbitSens; else { showAngle += dx * 0.008; showAuto = false; } });
canvas.addEventListener('wheel', (e) => { e.preventDefault(); if (state === 'world') cam.dist = clamp(cam.dist + e.deltaY * 0.01, 4, 30); else showDist = clamp(showDist + e.deltaY * 0.005, 3, 12); }, { passive: false });

function applyQuality() { const q = QUALITY[settings.quality]; renderer.setPixelRatio(Math.min(q.pr, window.devicePixelRatio || 1)); renderer.shadowMap.enabled = q.shadows; sun.castShadow = q.shadows; sun.shadow.mapSize.set(q.shadow, q.shadow); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } sandTex.anisotropy = Math.min(q.aniso, maxAniso); }
function resize() { updateOrientationLock(); renderer.setSize(window.innerWidth, window.innerHeight, false); camera.aspect = showCam.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); showCam.updateProjectionMatrix(); }
window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 150));

function updateHUD() {
  const c = car;
  $('spd').textContent = Math.round(Math.abs(c.vx) * 3.6);
  $('gear').textContent = c.rev ? 'R' : (Math.abs(c.vx) < 0.3 && inp.thr < 0.05 ? 'N' : `D${c.gear + 1}`);
  $('rpmBar').style.width = `${clamp(c.rpm / 7200, 0, 1) * 100}%`;
  $('rpmTxt').textContent = `${Math.round(c.rpm)} RPM`;
  const mapAr = { thadiq: 'محافظة ثادق', dunes: 'النفود الذهبي', highway: 'الطريق السريع' };
  $('areaBadge').textContent = `NOX · ${mapAr[settings.map]} · ${elev < 0 ? 'ليل' : 'نهار'}`;
  $('carName').textContent = CARS[selectedCar].name;
  $('filterTxt').textContent = `فلتر اللمبة: ${settings.lampFilter ? 'مفعل' : 'مغلق'}`;
  $('modeTxt').textContent = `الدفع: ${c.awd ? 'دبل' : 'خلفي'}`;
  $('weatherTxt').textContent = `الطقس: ${WEATHER_AR[weather]}`;
  const hh = Math.floor(worldHour), mm = Math.round((worldHour - hh) * 60);
  $('timeTxt').textContent = `الوقت: ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  $('camTxt').textContent = `الكاميرا: ${MODE_AR[cam.mode]}`;
  const g = c.gaugeCanvas.getContext('2d'); g.fillStyle = '#05070a'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#fff'; g.font = 'bold 120px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(Math.round(Math.abs(c.vx) * 3.6)), 256, 118); c.gaugeTex.needsUpdate = true;
}

let frames = 0, fpsT = 0, last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  frames++; fpsT += dt;
  if (fpsT > 0.5) { if (settings.fps) $('fps').textContent = `FPS ${Math.round(frames / fpsT)}`; frames = 0; fpsT = 0; }
  if (updateOrientationLock()) { updateAudio(); requestAnimationFrame(frame); return; }

  if (state === 'world') {
    if (settings.timeMode === 'auto') setWorldHour(worldHour + dt * 0.06);
    readInput(dt); updateCar(dt); updateSunAndEnv(dt); updateWeather(dt); updateCamera(dt);
    sun.position.copy(car.group.position).addScaledVector(sunVec, 300); sunTarget.position.copy(car.group.position); sunTarget.updateMatrixWorld();
    moon.position.copy(car.group.position).addScaledVector(sunVec, -300); moonTarget.position.copy(car.group.position); moonTarget.updateMatrixWorld();
    stars.position.copy(camera.position); updateHUD(); renderer.render(world, camera);
  } else if (state === 'pause') { updateSunAndEnv(0); renderer.render(world, camera); }
  else {
    updateSunAndEnv(dt); if (showAuto) showAngle += dt * 0.25;
    showCam.position.set(Math.sin(showAngle) * showDist, 2.2, Math.cos(showAngle) * showDist); showCam.lookAt(0, 0.85, 0);
    if (showCar) for (const dr of showCar.doors) { dr.open = approach(dr.open, showCar.doorsTarget ? 1.05 : 0, dt * 1.5); dr.pivot.rotation.y = dr.side * dr.open; }
    renderer.render(show, showCam);
  }
  updateAudio(); requestAnimationFrame(frame);
}

resize(); applyQuality(); updateHourTxt(); applyLampFilterUI();
setTimeout(() => { $('loading').classList.remove('show'); setState('menu'); }, 250);
requestAnimationFrame(frame);
</script>
</body>
</html>
