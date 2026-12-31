<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>NOX</title>
<style>
  *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
  html,body{margin:0;height:100%;overflow:hidden;background:#070a10;font-family:"Segoe UI",Tahoma,"Noto Sans Arabic",Arial,sans-serif;color:#eef1f5;user-select:none}
  #c{position:fixed;inset:0;width:100vw;height:100vh;display:block;touch-action:none}
  .screen{position:fixed;inset:0;display:none;align-items:center;justify-content:flex-start;padding-inline-start:min(4vw,36px);z-index:10;pointer-events:none}
  .screen.show{display:flex}
  .panel{pointer-events:auto;width:min(390px,90vw);background:rgba(9,13,20,.88);border:1px solid rgba(212,175,55,.45);border-radius:18px;padding:18px;backdrop-filter:blur(10px)}
  h1{margin:0;font-size:46px;letter-spacing:6px;color:#d4af37;text-align:center}
  .sub{color:#9aa4b2;font-size:12px;text-align:center;margin:2px 0 12px}
  .lbl{font-size:11px;color:#d4af37;font-weight:700;margin:8px 0 4px}
  .row{display:flex;gap:6px;flex-wrap:wrap}
  .chip{flex:1;min-width:56px;padding:7px 6px;border-radius:9px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.06);color:#e5ebf2;font-size:12px;cursor:pointer;font-family:inherit}
  .chip.on{background:rgba(212,175,55,.28);border-color:#d4af37;color:#ffd866;font-weight:700}
  .btn{display:block;width:100%;margin-top:8px;padding:10px 12px;border-radius:11px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.08);color:#fff;font-size:14px;cursor:pointer;font-family:inherit}
  .btn.p{background:linear-gradient(135deg,#d4af37,#b99322);color:#111;border-color:#e8c755;font-weight:800}
  #hud{position:fixed;inset:0;pointer-events:none;display:none;z-index:5}
  #hud.show{display:block}
  .box{position:absolute;background:rgba(6,9,13,.72);border:1px solid rgba(212,175,55,.35);border-radius:12px;padding:7px 11px;font-size:12px}
  #fps{top:12px;inset-inline-start:12px;color:#7dffb3;font-weight:700}
  #area{top:12px;left:50%;transform:translateX(-50%);color:#d4af37;font-weight:700}
  #info{top:12px;inset-inline-end:12px;line-height:1.55;text-align:end}
  #spdBox{bottom:16px;inset-inline-start:16px;min-width:130px}
  #spd{font-size:36px;font-weight:800;line-height:1}
  #gear{color:#d4af37;font-weight:700;margin-top:3px}
  #touch{position:fixed;inset:0;pointer-events:none;display:none;z-index:6}
  #touch.show{display:block}
  .tbar{position:absolute;top:52px;left:50%;transform:translateX(-50%);display:flex;gap:6px;pointer-events:auto;flex-wrap:wrap;justify-content:center}
  .tg{position:absolute;bottom:16px;display:flex;gap:10px;pointer-events:auto;align-items:flex-end}
  .tg.r{inset-inline-start:16px}.tg.l{inset-inline-end:16px}
  .tb{width:64px;height:64px;border-radius:14px;background:rgba(10,14,20,.72);border:1.5px solid rgba(212,175,55,.45);color:#fff;font-size:22px;font-family:inherit}
  .tb.on{background:rgba(212,175,55,.5)}
  .tb.p{width:68px;height:86px;font-size:13px}
  .tb.m{width:auto;height:30px;padding:0 9px;font-size:11px;border-radius:9px}
</style>
</head>
<body>
<canvas id="c"></canvas>

<div id="menu" class="screen show">
  <div class="panel">
    <h1>NOX</h1>
    <div class="sub">محاكي قيادة مستقل · شعار تويوتا · فلتر لمبة خارجي</div>
    <div class="lbl">الماب</div>
    <div class="row" id="mChips">
      <button class="chip on" data-m="thadiq">ثادق</button>
      <button class="chip" data-m="dunes">النفود</button>
      <button class="chip" data-m="highway">السريع</button>
    </div>
    <div class="lbl">الوقت</div>
    <div class="row" id="tChips">
      <button class="chip" data-t="day">نهار</button>
      <button class="chip on" data-t="sunset">عصر</button>
      <button class="chip" data-t="night">ليل</button>
    </div>
    <div class="lbl">الموتر</div>
    <div class="row" id="cChips">
      <button class="chip on" data-c="0">شاص</button>
      <button class="chip" data-c="1">لاند</button>
      <button class="chip" data-c="2">هايلوكس</button>
      <button class="chip" data-c="3">كامري</button>
      <button class="chip" data-c="4">بهبهاني</button>
    </div>
    <button class="btn" id="bFlt">فلتر اللمبة الخارجي: مفعل</button>
    <button class="btn p" id="bPlay">دخول NOX</button>
  </div>
</div>

<div id="hud">
  <div id="fps" class="box">FPS 0</div>
  <div id="area" class="box">NOX · ثادق</div>
  <div id="info" class="box"><div id="iCar"></div><div id="iFlt"></div><div id="iCam"></div></div>
  <div id="spdBox" class="box"><div id="spd">0 <small style="color:#9aa4b2">كم/س</small></div><div id="gear">N</div></div>
</div>

<div id="touch">
  <div class="tbar">
    <button class="tb m" id="tMenu">القائمة</button>
    <button class="tb m" id="tCam">كاميرا</button>
    <button class="tb m" id="tDN">ليل/نهار</button>
    <button class="tb m" id="tFlt">فلتر لمبة</button>
    <button class="tb m" id="tRst">إعادة</button>
  </div>
  <!-- معكوسة حسب طلبك -->
  <div class="tg r"><button class="tb" data-k="right">◀</button><button class="tb" data-k="left">▶</button></div>
  <div class="tg l"><button class="tb p" data-k="down">فرامل</button><button class="tb p" data-k="up">بنزين</button></div>
</div>

<script>
const $ = id => document.getElementById(id);
const canvas = $('c'), ctx = canvas.getContext('2d');
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));

const CARS = [
  { name:'تويوتا شاص', toyota:true,  color:'#cbb589', w:1.9, h:1.85, l:5.0, top:185, acc:26 },
  { name:'تويوتا لاندكروزر', toyota:true, color:'#f4f1ea', w:1.98, h:1.8, l:4.95, top:215, acc:32 },
  { name:'تويوتا هايلوكس', toyota:true, color:'#e8edf2', w:1.88, h:1.7, l:5.25, top:195, acc:28 },
  { name:'تويوتا كامري', toyota:true, color:'#f0f4f8', w:1.84, h:1.35, l:4.85, top:230, acc:34 },
  { name:'بهبهاني 454', toyota:false, color:'#9c1f24', w:1.98, h:1.8, l:5.1, top:190, acc:30 }
];

let mapType='thadiq', timeType='sunset', carIdx=0, lampFilter=true, camMode=0, playing=false;
let car = { x:0, z:-50, yaw:0, v:0, steer:0 };
const keys={}, tkeys={};

function resize(){ canvas.width = innerWidth; canvas.height = innerHeight; }
addEventListener('resize', resize); resize();

addEventListener('keydown', e => { keys[e.code]=true; if(e.code==='KeyC') camMode=(camMode+1)%3; if(e.code==='KeyR'){car.x=0;car.z=-50;car.v=0;} });
addEventListener('keyup', e => keys[e.code]=false);

if(('ontouchstart' in window) || navigator.maxTouchPoints>0){
  document.querySelectorAll('[data-k]').forEach(b=>{
    const k=b.dataset.k;
    b.addEventListener('pointerdown',e=>{e.preventDefault();tkeys[k]=true;b.classList.add('on');});
    const off=()=>{tkeys[k]=false;b.classList.remove('on');};
    b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off);
  });
}

const syncFlt = () => $('bFlt').textContent = `فلتر اللمبة الخارجي: ${lampFilter?'مفعل':'مغلق'}`;
$('bFlt').onclick = $('tFlt').onclick = () => { lampFilter=!lampFilter; syncFlt(); };
$('tDN').onclick = () => { timeType = timeType==='night'?'sunset':'night'; };
$('tCam').onclick = () => camMode=(camMode+1)%3;
$('tRst').onclick = () => { car.x=0; car.z=-50; car.v=0; };
$('bPlay').onclick = () => { playing=true; $('menu').classList.remove('show'); $('hud').classList.add('show'); $('touch').classList.add('show'); };
$('tMenu').onclick = () => { playing=false; $('hud').classList.remove('show'); $('touch').classList.remove('show'); $('menu').classList.add('show'); };

document.querySelectorAll('#mChips .chip').forEach(b=>b.onclick=()=>{document.querySelectorAll('#mChips .chip').forEach(x=>x.classList.remove('on'));b.classList.add('on');mapType=b.dataset.m;});
document.querySelectorAll('#tChips .chip').forEach(b=>b.onclick=()=>{document.querySelectorAll('#tChips .chip').forEach(x=>x.classList.remove('on'));b.classList.add('on');timeType=b.dataset.t;});
document.querySelectorAll('#cChips .chip').forEach(b=>b.onclick=()=>{document.querySelectorAll('#cChips .chip').forEach(x=>x.classList.remove('on'));b.classList.add('on');carIdx=+b.dataset.c;});

function terrainH(x,z){
  if(mapType==='highway') return 0;
  if(mapType==='dunes') return Math.sin(x*0.02)*6 + Math.cos(z*0.02)*5;
  return Math.hypot(x,z)>320 ? (Math.sin(x*0.015)*4+Math.cos(z*0.015)*3) : 0;
}

function project(wx,wy,wz, camPos, camYaw, fov){
  const dx=wx-camPos.x, dy=wy-camPos.y, dz=wz-camPos.z;
  const cy=Math.cos(camYaw), sy=Math.sin(camYaw);
  const rx = dx*cy - dz*sy;
  const rz = dx*sy + dz*cy;
  if(rz <= 0.4) return null;
  const s = fov / rz;
  return { x: canvas.width/2 + rx*s, y: canvas.height/2 - dy*s, z: rz };
}

function drawQuad(pts, fill, stroke){
  if(pts.some(p=>!p)) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x,pts[0].y);
  for(let i=1;i<pts.length;i++) ctx.lineTo(pts[i].x,pts[i].y);
  ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}
}

let last=performance.now(), frames=0, fpsT=0, menuAngle=0.6;
function loop(now){
  const dt=Math.min(0.05,(now-last)/1000); last=now;
  frames++; fpsT+=dt;
  if(fpsT>=0.5){ $('fps').textContent=`FPS ${Math.round(frames/fpsT)}`; frames=0; fpsT=0; }

  const spec=CARS[carIdx], boost=lampFilter?1.18:1;
  const up=keys.KeyW||keys.ArrowUp||tkeys.up, dn=keys.KeyS||keys.ArrowDown||tkeys.down;
  const lf=keys.KeyA||keys.ArrowLeft||tkeys.left, rt=keys.KeyD||keys.ArrowRight||tkeys.right;
  if(playing){
    if(up) car.v=clamp(car.v+spec.acc*boost*dt,-18,spec.top/3.6);
    else if(dn) car.v=clamp(car.v-spec.acc*1.4*dt,-18,spec.top/3.6);
    else car.v*=Math.pow(0.45,dt);
    const st=(lf?1:0)-(rt?1:0);
    car.steer+=(st-car.steer)*Math.min(1,dt*8);
    if(Math.abs(car.v)>0.2) car.yaw+=car.steer*1.9*Math.sign(car.v)*dt;
    car.x+=Math.sin(car.yaw)*car.v*dt;
    car.z+=Math.cos(car.yaw)*car.v*dt;
  } else menuAngle+=dt*0.45;

  const y = terrainH(car.x,car.z);
  const skyGrad = ctx.createLinearGradient(0,0,0,canvas.height);
  if(timeType==='night'){ skyGrad.addColorStop(0,'#050914'); skyGrad.addColorStop(1,'#142038'); }
  else if(timeType==='sunset'){ skyGrad.addColorStop(0,'#2c3e66'); skyGrad.addColorStop(0.55,'#d97b43'); skyGrad.addColorStop(1,'#f2c588'); }
  else { skyGrad.addColorStop(0,'#4b93e6'); skyGrad.addColorStop(1,'#cbe6ff'); }
  ctx.fillStyle=skyGrad; ctx.fillRect(0,0,canvas.width,canvas.height);

  // أرضية
  ctx.fillStyle = mapType==='dunes'?'#c89c56':(mapType==='highway'?'#2c3038':'#b79968');
  ctx.fillRect(0,canvas.height*0.52,canvas.width,canvas.height*0.48);

  const camYaw = playing ? (camMode===2 ? car.yaw : car.yaw+Math.PI) : menuAngle;
  const dist = camMode===1 ? 13 : 8.5;
  const camPos = camMode===2
    ? { x:car.x+Math.sin(car.yaw)*0.4, y:y+spec.h*0.72, z:car.z+Math.cos(car.yaw)*0.4 }
    : { x:car.x-Math.sin(camYaw)*dist, y:y+(camMode===1?5.2:3.1), z:car.z-Math.cos(camYaw)*dist };
  const fov = Math.min(canvas.width,canvas.height)*0.95;

  // طريق ثادق أو السريع
  if(mapType!=='dunes'){
    const rw = mapType==='highway'?15:9;
    const p1=project(car.x-rw,0.05,car.z-160,camPos,camYaw,fov), p2=project(car.x+rw,0.05,car.z-160,camPos,camYaw,fov);
    const p3=project(car.x+rw,0.05,car.z+160,camPos,camYaw,fov), p4=project(car.x-rw,0.05,car.z+160,camPos,camYaw,fov);
    drawQuad([p1,p2,p3,p4],'#24272d');
  }

  // رسم الموتر بـ 8 نقاط 3D + شعار تويوتا + فلتر لمبة خارجي
  const toW=(lx,ly,lz)=>{
    const c=Math.cos(car.yaw),s=Math.sin(car.yaw);
    return { x:car.x+lx*c+lz*s, y:y+ly, z:car.z-lx*s+lz*c };
  };
  const hw=spec.w/2, hl=spec.l/2, h=spec.h;
  const box=(x0,x1,y0,y1,z0,z1,col)=>{
    const pts=[toW(x0,y0,z0),toW(x1,y0,z0),toW(x1,y1,z0),toW(x0,y1,z0),toW(x0,y0,z1),toW(x1,y0,z1),toW(x1,y1,z1),toW(x0,y1,z1)].map(p=>project(p.x,p.y,p.z,camPos,camYaw,fov));
    drawQuad([pts[0],pts[1],pts[2],pts[3]],col,'rgba(0,0,0,.35)');
    drawQuad([pts[4],pts[5],pts[6],pts[7]],col,'rgba(0,0,0,.35)');
    drawQuad([pts[2],pts[3],pts[7],pts[6]],col,'rgba(0,0,0,.35)');
    drawQuad([pts[0],pts[4],pts[7],pts[3]],col,'rgba(0,0,0,.25)');
    drawQuad([pts[1],pts[5],pts[6],pts[2]],col,'rgba(0,0,0,.25)');
  };
  if(camMode!==2){
    box(-hw,hw,0.35,h*0.58,-hl,hl,spec.color);
    box(-hw*0.84,hw*0.84,h*0.56,h*0.95,-hl*0.25,hl*0.55,'rgba(25,45,70,.75)');
    for(const [wx,wz] of [[-hw-0.1,-hl*0.62],[hw+0.1,-hl*0.62],[-hw-0.1,hl*0.62],[hw+0.1,hl*0.62]])
      box(wx-0.15,wx+0.15,0.05,0.78,wz-0.42,wz+0.42,'#15171b');
    if(lampFilter) box(-hw*0.55,-hw*0.2,h*0.42,h*0.56,-hl-0.45,-hl,'#a61c24');
    const bPt=project(...Object.values(toW(0,h*0.48,hl+0.05)),camPos,camYaw,fov);
    if(bPt){
      ctx.save(); ctx.strokeStyle='#fff'; ctx.lineWidth=2.5;
      ctx.beginPath(); ctx.ellipse(bPt.x,bPt.y,14,9,0,0,Math.PI*2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(bPt.x,bPt.y-2,9,4,0,0,Math.PI*2); ctx.stroke();
      ctx.restore();
    }
  }

  $('spd').innerHTML=`${Math.round(Math.abs(car.v)*3.6)} <small style="color:#9aa4b2">كم/س</small>`;
  $('gear').textContent=Math.abs(car.v)<0.4?'N':(car.v<0?'R':'D');
  $('area').textContent=`NOX · ${mapType==='thadiq'?'ثادق':(mapType==='dunes'?'النفود':'السريع')}`;
  $('iCar').textContent=spec.name;
  $('iFlt').textContent=`فلتر اللمبة: ${lampFilter?'مفعل':'مغلق'}`;
  $('iCam').textContent=`الكاميرا: ${['خارجية','بعيدة','داخلية'][camMode]}`;
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
</script>
</body>
</html>
