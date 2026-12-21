'use strict';
/* ============ basics ============ */
const app=document.getElementById('app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10);
const clone=o=>JSON.parse(JSON.stringify(o));
const PREFIX='hidonit-v1-';
const LS='hidonit.quizzes.v1';
const TYPES={
  quiz:{name:'שאלה אמריקאית',icon:'🔘'},
  tf:{name:'נכון / לא נכון',icon:'✔️'},
  slider:{name:'הערכה מספרית',icon:'🎚️'},
  type:{name:'הקלדת תשובה',icon:'⌨️'},
  puzzle:{name:'סידור לפי הסדר',icon:'🧩'},
  poll:{name:'סקר',icon:'📊'},
  cloud:{name:'ענן מילים',icon:'☁️'},
  zoom:{name:'תקריב',icon:'🔍'},
  song:{name:'זיהוי שיר',icon:'🎵'},
  map:{name:'נעיצה במפה',icon:'📍'},
  title:{name:'שקופית כותרת',icon:'📌'},
  slide:{name:'שקופית מידע',icon:'🖼️'}
};
const SCORED=['quiz','tf','slider','type','puzzle','zoom','song','map'];
const isInfo=s=>s&&(s.type==='slide'||s.type==='title');
const safeAudio=s=>typeof s==='string'&&/^data:audio\/[\w.+-]+(;[^,;]*)*;base64,/.test(s)?s:'';
function ytId(u){const m=String(u||'').match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);return m?m[1]:''}
function httpsUrl(u){return /^https:\/\/[^\s"'<>]+$/.test(String(u||''))?String(u):''}
const AV_BG=['#ff5c7a','#00a896','#f0a500','#7b61ff','#2d9cdb','#ff7d36','#27ae60','#e84393','#34495e','#8d6e63','#c0ca33','#ffffff'];
const AV_FACE=['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🐔','🐧','🦉','🦄','🐺','🐗','🐴','🐲','🐻‍❄️'];
const AV_HAT=[''];
function avatarHtml(av,size){av=av||{};const bg=AV_BG[av.bg|0]||AV_BG[0],f=AV_FACE[av.f|0]||AV_FACE[0],h=AV_HAT[av.h|0]||'';
  return `<span class="av ${size||''}" style="background:${bg}"><span class="avf">${f}</span>${h?`<span class="avh">${h}</span>`:''}</span>`}
function toast(m,ms=2600){const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),ms)}
function safeImg(s){return typeof s==='string'&&/^data:image\/(png|jpe?g|gif|webp);base64,/.test(s)?s:''}
function norm(s){return String(s||'').toLowerCase().replace(/[\u0591-\u05C7]/g,'').replace(/["'׳״`]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()}
/* ============ maps ============ */
const MAPS={world:{name:'מפת העולם',b:[-180,-58,180,84],k:1,W:4096,full:200,zero:2500},israel:{name:'מפת ישראל',b:[33.85,29.25,36.35,33.55],k:Math.cos(31.4*Math.PI/180),W:1600,full:3,zero:40}};
const ISR={"nb":"1256 3838,79 -5,14 10,15 2,14 -3,7 0,36 10,11 0,25 -12,15 -22,11 -10,14 -2,54 12,47 17,32 3,4 15,21 27,8 17,3 26,4 49,7 22,11 13,3 15,8 9,14 1,4 -6,18 -24,14 -8,7 0,-3 18,7 9,14 1,18 4,18 13,40 34,29 5,14 3,14 5,11 7,18 15,18 34,18 15,22 12,25 12,18 10,32 22,15 30,-11 21,11 13,21 7,26 0,18 7,16 9,-654 0,0 -6,-10 -30,-29 -24,-51 -32,4 -13,-7 -12,-18 -24,-4 -13,0 -27,-3 -14,-18 -42,-15 -19,-21 -13,21 -26,-3 -30,-33 -54,-3 5,-11 -13,-4 -12,-7 -10,-25 -9,-18 -20,-7 -10,7 -7,0 -7;1907 3494,11 5,7 -2,15 -13,104 -21,11 -5,18 -15,18 0,4 -2,0 -13,-4 -5,14 -15,11 -4,15 2,21 -2,7 -10,-3 -17,0 -18,11 -17,43 -59,11 -17,25 0,36 5,18 -5,11 1,10 9,8 2,10 -5,33 -29,65 -37,63 -52,0 1145,-335 0,-16 -9,-18 -7,-26 0,-21 -7,-11 -13,11 -21,-15 -30,-32 -22,-18 -10,-25 -12,-22 -12,0 -6,-3 -5,-4 -17,-4 -5,0 -14,-18 -10,-7 -7,-21 -8,36 -22,-33 -41,7 -6,29 -17,4 -48,21 -11,4 -29,-11 -19,-11 -15,0 -15,36 -14,0 -13,11 -95,29 -45,-14 -22,-8 -2,-14 -25,-14 -31,3 -11,-7 -26,-50 -50,-26 -34;1907 3494,-18 -4,-54 -28,-32 -26,-18 -6,-22 1,-18 -10,-25 -23,-11 -7,0 -9,4 -6,11 -6,0 -5,-7 0,0 -8,3 -8,4 -26,7 -13,-4 -5,-7 1,-3 -10,-8 7,4 -20,4 -7,-15 0,0 -7,11 0,7 -8,0 -5,11 -9,0 -5,-11 -3,-11 -19,15 -7,0 -6,-15 -7,8 -7,-15 -7,7 -1,0 -5,-7 0,0 -7,7 -5,-3 -7,-11 -2,4 -10,7 -8,3 -7,8 -17,-8 0,0 9,-7 0,0 -9,4 -8,0 -31,11 -15,-4 -12,-4 -18,4 -19,11 -12,-11 -5,-4 -3,0 -7,15 0,-15 -47,-3 -15,3 -12,0 -9,-14 -6,0 -7,7 -5,-18 -25,0 -12,11 -12,-18 -12,-4 -17,0 -47,11 -22,4 -12,0 -13,7 -19,0 -8,-4 -5,-14 -4,-4 -8,26 -81,-11 -12,0 -7,21 -54,-32 -30,-47 -95,-14 -72,-7 -76,0 -70,-8 -22,-18 -40,-18 -29,8 -7,0 -22,-15 -22,-11 -23,4 -27,11 -27,25 -44,7 -27,-7 -29,-47 -79,-3 -31,0 -30,-11 -19,-29 -22,-11 -10,-14 -23,-4 -22,4 -24,-4 -22,-7 -8,-18 -14,-7 -8,-7 -12,-4 -10,-4 -26,-7 -25,-57 -101,-44 -123,-7 -24,-14 -41,0 -23,3 -10,15 -21,3 -15,-7 -23,-14 -24,-11 -52,-7 -17,0 -29,21 -61,0 -32,-18 -34,-39 -55,-15 -39,0 -12,-10 -25,-8 -34,-3 -61,-4 -20,-47 -110,-7 -25,-3 -56,-11 -25,-15 -19,-7 -22,-3 -27,7 0,0 -7,14 0,22 -18,0 -15,-22 -43,-7 -25,-7 -91,-11 -9,108 -16,119 -19,158 -24,137 -20,148 -22,518 0,40 29,104 76,67 47,0 3003,-63 52,-65 37,-33 29,-10 5,-8 -2,-10 -9,-11 -1,-18 5,-36 -5,-25 0,-11 17,-43 59,-11 17,0 18,3 17,-7 10,-21 2,-15 -2,-11 4,-14 15,4 5,0 13,-4 2,-18 0,-18 15,-11 5,-104 21,-15 13,-7 2,-11 -5;399 1962,-18 47,-7 17,-25 38,-152 -85,-194 -66,-3 0,0 -1913,878 0,14 27,4 14,-11 15,0 5,11 5,11 17,7 3,14 10,22 32,11 9,-4 5,0 5,11 3,-4 7,4 5,14 9,0 6,7 5,8 19,14 22,14 12,11 5,-7 15,-25 41,-7 23,3 69,-25 103,-40 95,-43 105,-7 54,0 18,-4 5,-39 97,-58 147,-36 82,-11 15,-54 41,-7 10,0 29,11 30,0 14,-11 12,-14 18,-7 17,-4 42,-22 80,-61 140,-50 115,-40 87,-29 85,-50 133","hl":"633 2334,-4 -5,-36 -44,-75 -66,-18 -31,-47 -30,-22 -32,-43 -34,-14 -15,-25 -13,25 -38,7 -17,18 -47,50 -133,29 -85,40 -87,50 -115,61 -140,22 -80,4 -42,7 -17,14 -18,11 -12,0 -14,-11 -30,0 -29,7 -10,54 -41,11 -15,36 -82,58 -147,39 -97,4 -5,0 -18,7 -54,43 -105,40 -95,25 -103,-3 -69,7 -23,25 -41,7 -15,25 0,4 3,0 7,4 7,10 12,22 27,4 13,3 27,7 22,15 19,11 25,3 56,7 25,47 110,4 20,3 61,8 34,10 25,0 12,15 39,39 55,18 34,0 32,-21 61,0 29,7 17,11 52,14 24,7 23,-3 15,-15 21,-3 10,0 23,14 41,7 24,44 123,57 101,7 25,4 26,4 10,7 12,7 8,18 14,7 8,4 22,-4 24,4 22,14 23,11 10,29 22,11 19,0 30,3 31,47 79,7 29,-7 27,-25 44,-11 27,-4 27,11 23,15 22,0 22,-8 7,18 29,18 40,8 22,0 70,7 76,14 72,47 95,32 30,-21 54,0 7,11 12,-26 81,4 8,14 4,4 5,0 8,-7 19,0 13,-4 12,-11 22,0 47,4 17,18 12,-11 12,0 12,18 25,-7 5,0 7,14 6,0 9,-3 12,3 15,15 47,-15 0,0 7,4 3,11 5,-11 12,-4 19,4 18,4 12,-11 15,0 31,-4 8,0 9,7 0,0 -9,8 0,-8 17,-3 7,-7 8,-4 10,11 2,3 7,-7 5,0 7,7 0,0 5,-7 1,15 7,-8 7,15 7,0 6,-15 7,11 19,11 3,0 5,-11 9,0 5,-7 8,-11 0,0 7,15 0,-4 7,-4 20,8 -7,3 10,7 -1,4 5,-7 13,-4 26,-3 8,0 8,7 0,0 5,-11 6,-4 6,0 9,11 7,25 23,18 10,22 -1,18 6,32 26,54 28,18 4,26 34,50 50,7 26,-3 11,14 31,14 25,8 2,14 22,-29 45,-11 95,0 13,-36 14,0 15,11 15,11 19,-4 29,-21 11,-4 48,-29 17,-7 6,33 41,-36 22,21 8,7 7,18 10,0 14,4 5,4 17,3 5,0 6,-18 -15,-18 -34,-18 -15,-11 -7,-14 -5,-14 -3,-29 -5,-40 -34,-18 -13,-18 -4,-14 -1,-7 -9,3 -18,-7 0,-14 8,-18 24,-4 6,-14 -1,-8 -9,-3 -15,-11 -13,-7 -22,-4 -49,-3 -26,-8 -17,-21 -27,-4 -15,-32 -3,-47 -17,-54 -12,-14 2,-11 10,-15 22,-25 12,-11 0,-36 -10,-7 0,-14 3,-15 -2,-14 -10,-79 5,0 -7,-15 -13,4 -17,-4 -20,-14 -32,-7 -61,-4 -15,11 -5,4 -12,-4 -14,-14 -33,-36 -33,-8 -1,-14 3,-22 10,-14 4,-14 -7,-8 -20,-3 -90,-25 -83,3 -13,-7 -14,-4 -45,-7 -9,-32 -131,-33 -149,-82 -214,-15 -7,0 -5,4 -10,-4 -5,-29 -88,-21 -26,-25 -52,-58 -108,-7 -8,-87 -130,-25 -27,-7 -17","pal":"633 2334,-4 -5,-36 -44,-75 -66,-18 -31,-47 -30,-22 -32,-43 -34,-14 -15,-25 -13,25 -38,7 -17,18 -47,14 12,54 32,33 34,3 17,-7 34,0 16,22 36,111 93,15 8,3 0,33 26,0 21,-18 21,-29 22;1709 3134,-79 19,-25 5,-22 0,-25 6,-7 26,0 30,-7 24,-33 17,-28 1,-62 -1,-18 5,-28 20,-15 5,-18 0,-14 -8,-25 -26,-62 -28,-28 -16,-18 -28,-15 -69,-7 -21,-4 -3,-14 -3,-4 -4,-3 -12,-4 -32,-3 -13,10 -4,8 -6,3 -11,-3 -13,-8 -12,-39 -30,-15 -15,0 -9,22 -49,11 -94,0 -56,-4 -31,18 -38,15 -34,-29 -14,-25 -8,-8 -14,-3 -3,11 -17,32 -5,18 0,7 2,7 5,18 15,8 5,14 -3,54 -21,68 -13,18 -10,8 -12,0 -39,-8 -7,-7 2,-3 5,-62 -12,-21 -6,-18 -14,-33 -30,-82 -51,-18 -19,0 -3,-18 -27,-4 -27,0 -29,-7 -32,-43 -64,-15 -34,11 -33,22 -14,25 -3,29 3,25 7,61 7,122 0,62 18,108 78,57 28,69 6,7 76,14 72,47 95,32 30,-21 54,0 7,11 12,-26 81,4 8,14 4,4 5,0 8,-7 19,0 13,-4 12,-11 22,0 47,4 17,18 12,-11 12,0 12,18 25,-7 5,0 7,14 6,0 9,-3 12,3 15,15 47,-15 0,0 7,4 3,11 5,-11 12,-4 19,4 18,4 12,-11 15,0 31,-4 8,0 9,7 0,0 -9,8 0,-8 17","lk":"1688 2516,-30 -13,-33 10,11 -54,-39 -18,2 -38,-45 -74,13 -19,-20 -38,0 -131,23 -21,-7 -54,29 -24,35 24,-40 38,27 0,0 20,44 0,0 -62,24 4,-5 38,43 75,-18 158,19 29,11 150,-44 0;1482 1953,66 0,-44 -37,44 -19,3 -19,-12 -19,10 -56,-37 -38,14 0,0 -18,-16 -19,16 -19,39 -7,-10 26,15 69,20 6,0 38,24 28,0 -54,44 42,5 21,-21 0,37 38,-11 37,-51 21,16 -21,-19 0,0 33,-66 -3,-66 -30;1724 3630,-53 -37,2 -37,43 -37,-4 -37,34 -27,32 27,23 111,-55 53,-22 -16"};
const mapAR=k=>{const m=MAPS[k]||MAPS.world;return (m.b[2]-m.b[0])*m.k/(m.b[3]-m.b[1])};
const toFrac=(k,ll)=>{const b=(MAPS[k]||MAPS.world).b;return [(ll[0]-b[0])/(b[2]-b[0]),(b[3]-ll[1])/(b[3]-b[1])]};
const fromFrac=(k,f)=>{const b=(MAPS[k]||MAPS.world).b;return [b[0]+f[0]*(b[2]-b[0]),b[3]-f[1]*(b[3]-b[1])]};
function km(a,b){if(!Array.isArray(a)||!Array.isArray(b))return NaN;const R=6371,r=Math.PI/180,dl=(b[1]-a[1])*r,dn=(b[0]-a[0])*r;const h=Math.sin(dl/2)**2+Math.cos(a[1]*r)*Math.cos(b[1]*r)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.min(1,Math.sqrt(h)))}
const fmtKm=d=>!isFinite(d)?'–':(d<10?Math.round(d*10)/10:Math.round(d)).toLocaleString('he-IL')+' ק״מ';
const MAPDATA={},MAPIMG={};
function loadScript(u){return new Promise((r,j)=>{const e=document.createElement('script');e.src=u;e.onload=r;e.onerror=j;document.head.appendChild(e)})}
function mapData(k){if(MAPDATA[k])return MAPDATA[k];return MAPDATA[k]=(async()=>{const b=(MAPS[k]||MAPS.world).b;
  if(k==='israel'){const dec=str=>str?str.split(';').map(r=>{let x=0,y=0;return r.split(',').map(t=>{const [dx,dy]=t.split(' ');x+=+dx;y+=+dy;return [b[0]+x/1000,b[1]+y/1000]})}):[];return {nb:dec(ISR.nb),hl:dec(ISR.hl),pal:dec(ISR.pal),lk:dec(ISR.lk)}}
  if(!window.topojson)await loadScript('https://cdn.jsdelivr.net/npm/topojson-client@3/dist/topojson-client.min.js');
  const w=await (await fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json')).json();const fc=topojson.feature(w,w.objects.countries);
  const rings=[];fc.features.forEach(f=>{const g=f.geometry;if(!g)return;(g.type==='Polygon'?[g.coordinates]:g.coordinates).forEach(P=>P.forEach(r=>{let off=0,pl=r[0][0],mn=1e9,mx=-1e9;const u=r.map(([x,y])=>{if(x-pl>180)off-=360;else if(pl-x>180)off+=360;pl=x;const X=x+off;mn=Math.min(mn,X);mx=Math.max(mx,X);return [X,y]});rings.push(u);if(mx>180)rings.push(u.map(([x,y])=>[x-360,y]));if(mn<-180)rings.push(u.map(([x,y])=>[x+360,y]))}))});
  return {land:rings}})().catch(e=>{delete MAPDATA[k];throw e})}
// reg=[x0,y0,rw,rh] in map fractions; W=output width px; q=line scale
function mapImg(k,reg,W){reg=reg||[0,0,1,1];const m=MAPS[k]||MAPS.world;W=W||m.W;const key=k+'|'+reg.join(',')+'|'+W;if(MAPIMG[key])return MAPIMG[key];
  return MAPIMG[key]=mapData(k).then(D=>{const b=m.b,Hh=Math.round(W*reg[3]/(reg[2]*mapAR(k)));const q=W/(reg[2]*m.W)>=1?1.4:Math.max(1.4,W/1400);
  const cv=document.createElement('canvas');cv.width=W;cv.height=Hh;const c=cv.getContext('2d');c.lineJoin='round';
  const X=x=>((x-b[0])/(b[2]-b[0])-reg[0])/reg[2]*W,Y=y=>((b[3]-y)/(b[3]-b[1])-reg[1])/reg[3]*Hh;
  const path=rings=>{c.beginPath();rings.forEach(r=>{r.forEach((p,i)=>i?c.lineTo(X(p[0]),Y(p[1])):c.moveTo(X(p[0]),Y(p[1])));c.closePath()})};
  c.fillStyle='#a9d6ee';c.fillRect(0,0,W,Hh);
  if(k==='israel'){path(D.nb);c.fillStyle='#e6e1d3';c.fill('evenodd');c.strokeStyle='#b5aa8f';c.lineWidth=1.1*q;c.stroke();
    path(D.hl);c.fillStyle='#f7e7ad';c.fill('evenodd');c.strokeStyle='#8a7841';c.lineWidth=1.7*q;c.stroke();
    path(D.pal);c.setLineDash([4*q,4*q]);c.strokeStyle='rgba(138,120,65,.45)';c.lineWidth=1*q;c.stroke();c.setLineDash([]);
    path(D.lk);c.fillStyle='#a9d6ee';c.fill('evenodd');c.strokeStyle='#6fa8c4';c.lineWidth=1*q;c.stroke()}
  else{path(D.land);c.fillStyle='#f4ecd0';c.fill('evenodd');c.strokeStyle='#bfae82';c.lineWidth=.8*q;c.stroke()}
  return cv.toDataURL('image/png')}).catch(e=>{delete MAPIMG[key];throw e})}
// zoomable map viewer: key keeps zoom state across re-renders; tap = A[tap](frac)
const MZ={};
function mapHtml(k,cls,inner,tap,zkey){const z=zkey?`data-mz="${esc(zkey)}" data-tap="${esc(tap||'')}"`:'';
  return `<div class="mapbox m-${esc(k)} ${cls||''} ${zkey?'mzv':''}" style="aspect-ratio:${mapAR(k).toFixed(4)}" ${z}><div class="mzi"><img class="mapimg" data-mapimg="${esc(k)}" alt="">${inner||''}</div>${zkey?'<button class="mzreset" data-act="mzReset" title="הקטנה חזרה">⤢</button>':''}</div>`}
function pinAt(k,ll,html,cls,reg){if(!Array.isArray(ll))return '';let f=toFrac(k,ll);if(reg)f=[(f[0]-reg[0])/reg[2],(f[1]-reg[1])/reg[3]];return `<span class="mpin ${cls||''}" style="left:${(f[0]*100).toFixed(3)}%;top:${(f[1]*100).toFixed(3)}%">${html}</span>`}
function fillMaps(){document.querySelectorAll('img[data-mapimg]:not([src])').forEach(im=>{if(im._l)return;im._l=1;const reg=im.dataset.reg?im.dataset.reg.split(',').map(Number):null;
  mapImg(im.dataset.mapimg,reg,reg?1800:undefined).then(u=>{im.src=u}).catch(()=>{im._l=0;const bx=im.closest('.mapbox')||im.parentNode;if(bx&&!bx.querySelector('.maperr'))bx.insertAdjacentHTML('beforeend','<div class="maperr">המפה לא נטענה – בדקו חיבור לאינטרנט</div>')})});
  document.querySelectorAll('.mzv:not([data-mzon])').forEach(initZoom)}
new MutationObserver(fillMaps).observe(document.getElementById('app'),{childList:true,subtree:true});
function mzApply(v){const st=MZ[v.dataset.mz]||(MZ[v.dataset.mz]={s:1,tx:0,ty:0});const w=v.clientWidth,h=v.clientHeight;
  st.s=Math.max(1,Math.min(st.max||10,st.s));st.tx=Math.min(0,Math.max(w-w*st.s,st.tx));st.ty=Math.min(0,Math.max(h-h*st.s,st.ty));
  const i=v.querySelector('.mzi');i.style.transform=`translate(${st.tx}px,${st.ty}px) scale(${st.s})`;i.style.setProperty('--is',1/st.s);v.classList.toggle('zoomed',st.s>1.01)}
function initZoom(v){v.setAttribute('data-mzon','1');const key=v.dataset.mz;const st=MZ[key]||(MZ[key]={s:1,tx:0,ty:0});mzApply(v);
  const pts=new Map();let moved=0,pinch=null,start=null,last=null;
  const zoomAt=(cx,cy,f)=>{const r=v.getBoundingClientRect(),x=cx-r.left,y=cy-r.top;const ns=Math.max(1,Math.min(st.max||10,st.s*f));const k=ns/st.s;st.tx=x-(x-st.tx)*k;st.ty=y-(y-st.ty)*k;st.s=ns;mzApply(v)};
  v.addEventListener('wheel',e=>{e.preventDefault();zoomAt(e.clientX,e.clientY,Math.exp(-e.deltaY*(e.deltaMode?0.05:0.0018)))},{passive:false});
  v.addEventListener('gesturestart',e=>e.preventDefault());
  v.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;v.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(pts.size===1){moved=0;start=last=[e.clientX,e.clientY]}else if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),m:[(a[0]+b[0])/2,(a[1]+b[1])/2]};moved=99}});
  v.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(pts.size>=2&&pinch){const [a,b]=[...pts.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];st.tx+=m[0]-pinch.m[0];st.ty+=m[1]-pinch.m[1];zoomAt(m[0],m[1],d/(pinch.d||d));pinch={d,m}}
    else if(pts.size===1&&last){const dx=e.clientX-last[0],dy=e.clientY-last[1];last=[e.clientX,e.clientY];if(Math.hypot(e.clientX-start[0],e.clientY-start[1])>7)moved=Math.max(moved,1);if(moved){st.tx+=dx;st.ty+=dy;mzApply(v)}}});
  const up=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);if(pts.size<2)pinch=null;
    if(pts.size===0){if(!moved&&e.type==='pointerup'&&v.dataset.tap&&A[v.dataset.tap]){const r=v.getBoundingClientRect();const fx=(e.clientX-r.left-st.tx)/(r.width*st.s),fy=(e.clientY-r.top-st.ty)/(r.height*st.s);
      A[v.dataset.tap]([Math.max(0,Math.min(1,fx)),Math.max(0,Math.min(1,fy))],v)}last=null}else if(pts.size===1){last=[...pts.values()][0];start=last;moved=Math.max(moved,1)}};
  v.addEventListener('pointerup',up);v.addEventListener('pointercancel',up)}
// region that just contains all points (fractions), padded, aspect-clamped
function fitRegion(k,fr){const AR=mapAR(k);let x0=Math.min(...fr.map(f=>f[0])),x1=Math.max(...fr.map(f=>f[0])),y0=Math.min(...fr.map(f=>f[1])),y1=Math.max(...fr.map(f=>f[1]));
  const minW=k==='israel'?.3:.045;let w=Math.max(x1-x0,minW/1.6),h=Math.max(y1-y0,minW*AR/1.6/AR);
  w*=1.3;h*=1.3;w+=.02;h+=.02*AR/(AR||1);let cx=(x0+x1)/2,cy=(y0+y1)/2;
  let asp=w*AR/h;if(asp<.75)w=.75*h/AR;if(asp>2.1)h=w*AR/2.1;w=Math.min(1,w);h=Math.min(1,h);
  x0=Math.max(0,Math.min(1-w,cx-w/2));y0=Math.max(0,Math.min(1-h,cy-h/2));return [x0,y0,w,h].map(v=>+v.toFixed(5))}

/* ============ suspense music (generated) ============ */
const MUS={on:false,t:null,next:0,step:0,g:null,end:0,noise:null};
function musicStart(T){musicStop();if(!window.H||H.quiz.settings.music===false)return;
  try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){return}
  const g=AC.createGain();g.gain.setValueAtTime(.0001,AC.currentTime);g.gain.exponentialRampToValueAtTime(.55,AC.currentTime+.8);g.connect(AC.destination);
  if(!MUS.noise){const n=AC.createBuffer(1,AC.sampleRate*.2,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;MUS.noise=n}
  Object.assign(MUS,{g,on:true,step:0,next:AC.currentTime+.08,end:performance.now()+T*1000});MUS.t=setInterval(musTick,40)}
function musicStop(){clearInterval(MUS.t);MUS.on=false;const g=MUS.g;MUS.g=null;if(g&&AC){try{g.gain.cancelScheduledValues(AC.currentTime);g.gain.setValueAtTime(g.gain.value,AC.currentTime);g.gain.linearRampToValueAtTime(0,AC.currentTime+.4);setTimeout(()=>g.disconnect(),600)}catch(e){}}}
function musTick(){if(!MUS.on||!MUS.g)return;const rem=(MUS.end-performance.now())/1000;const bpm=rem<6?152:rem<12?134:118,st=60/bpm/4;
  while(MUS.next<AC.currentTime+.2){if(!(window.H&&H.mute))musStep(MUS.step,MUS.next,rem);MUS.next+=st;MUS.step++}}
function musNote(t,f,d,type,v,lp){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  if(lp){const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=lp;o.connect(fl).connect(g)}else o.connect(g);g.connect(MUS.g);o.start(t);o.stop(t+d+.02)}
function musStep(i,t,rem){const s=i%16,bar=Math.floor(i/16)%4;
  const root=[55,55,43.65,41.2][bar],arp=[[440,523.25,659.25,523.25],[440,523.25,659.25,783.99],[349.23,440,523.25,440],[329.63,415.3,493.88,415.3]][bar];
  if([0,3,6,8,11,14].includes(s))musNote(t,root,.22,'sawtooth',.32,320);
  if(s===0||s===8){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.16);g.gain.setValueAtTime(.7,t);g.gain.exponentialRampToValueAtTime(.0001,t+.2);o.connect(g).connect(MUS.g);o.start(t);o.stop(t+.22)}
  if(s%4===2){const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=MUS.noise;f.type='highpass';f.frequency.value=7000;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.0001,t+.05);n.connect(f).connect(g).connect(MUS.g);n.start(t);n.stop(t+.06)}
  musNote(t,arp[s%4]*(rem<6&&s%2?2:1),.09,'triangle',rem<6?.07:.05);
  if(rem<12&&s%8===4)musNote(t,arp[0]/2,.5,'square',.03,1200)}

function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let AC=null;
function beep(f=600,d=.12,type='sine',v=.15){if(window.H&&H.mute)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
const sfx={join:()=>beep(880,.09,'triangle'),tick:()=>beep(1100,.05,'square',.04),gong:()=>{beep(330,.5,'triangle',.25);beep(495,.5,'sine',.12)},fanfare:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.25,'triangle',.18),i*140))};

/* ============ storage ============ */
function loadQuizzes(){try{const v=JSON.parse(localStorage.getItem(LS));return Array.isArray(v)?v:null}catch(e){return null}}
function saveQuizzes(){try{localStorage.setItem(LS,JSON.stringify(quizzes));return true}catch(e){toast('השמירה נכשלה – כנראה שהתמונות גדולות מדי. נסו למחוק תמונה או לייצא לקובץ.',5000);return false}}
const IDB={db:null,open(){return this.db||(this.db=new Promise((r,j)=>{try{const q=indexedDB.open('hidonit',1);q.onupgradeneeded=()=>q.result.createObjectStore('songs');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)}catch(e){j(e)}}))},
  async put(k,v){const d=await this.open();return new Promise((r,j)=>{const t=d.transaction('songs','readwrite');t.objectStore('songs').put(v,k);t.oncomplete=()=>r();t.onerror=()=>j(t.error)})},
  async get(k){const d=await this.open();return new Promise((r,j)=>{const q=d.transaction('songs').objectStore('songs').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)})}};
function blobUrl(b){return new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(b)})}
let saveT=null;function persist(){clearTimeout(saveT);saveT=setTimeout(saveQuizzes,300)}

function newSlide(type){
  const s={id:uid(),type,q:'',img:'',time:20,points:1000};
  if(type==='quiz')s.answers=[{t:'',c:true},{t:'',c:false},{t:'',c:false},{t:'',c:false}];
  if(type==='tf'){s.correct=true;s.time=10}
  if(type==='slider')Object.assign(s,{min:0,max:100,step:1,correct:50,full:0,zero:25,unit:'',time:30});
  if(type==='type'){s.accepted=[''];s.time=30}
  if(type==='puzzle'){s.items=['','','',''];s.time=30}
  if(type==='poll'){s.answers=[{t:''},{t:''},{t:''}];s.points=0}
  if(type==='cloud'){s.points=0;s.time=30}
  if(type==='zoom'){s.accepted=[''];s.time=30;s.crop={x:.4,y:.4,w:.2,h:.2};s.iw=1;s.ih=1}
  if(type==='slide'){s.points=0;s.time=0;s.body=''}
  if(type==='title'){s.points=0;s.time=0;s.body=''}
  if(type==='map'){s.q='איפה זה?';s.map='world';s.pt=null;s.full=MAPS.world.full;s.zero=MAPS.world.zero;s.time=30}
  if(type==='song'){s.q='איזה שיר זה?';s.accepted=[''];s.time=30;s.src='file';s.clip='';s.url='';s.start=0;s.len=15}
  return s;
}
function convertSlide(s,type){const n=newSlide(type);n.id=s.id;n.q=s.q;n.img=s.img;
  if(s.answers&&n.answers)n.answers=s.answers.map((a,i)=>type==='quiz'?{t:a.t,c:a.c??i===0}:{t:a.t});
  return n}
function sampleQuiz(){
  const S=(t,o)=>Object.assign(newSlide(t),o);
  return {id:uid(),title:'חידון לדוגמה',desc:'הדגמה של כל סוגי השקופיות',settings:{randomize:false,showText:true,streak:false},slides:[
    S('slide',{q:'ברוכים הבאים לחידון! 🎉',body:'היכנסו מהטלפון עם הקוד שעל המסך, בחרו כינוי ודמות – ונתחיל.'}),
    S('quiz',{q:'מהי עיר הבירה של אוסטרליה?',answers:[{t:'סידני',c:false},{t:'קנברה',c:true},{t:'מלבורן',c:false},{t:'פרת׳',c:false}]}),
    S('tf',{q:'השמש היא כוכב',correct:true}),
    S('slider',{q:'מה גובהו של מגדל אייפל (במטרים, כולל האנטנות)?',min:100,max:500,step:1,correct:330,full:10,zero:120,unit:'מ׳'}),
    S('type',{q:'באיזו שנה לועזית קמה מדינת ישראל?',accepted:['1948']}),
    S('puzzle',{q:'סדרו מהקטן לגדול',items:['הירח','כדור הארץ','צדק','השמש']}),
    S('poll',{q:'איזה סוג שאלה הכי אהבתם?',answers:[{t:'אמריקאית'},{t:'הערכה מספרית'},{t:'סידור'},{t:'הקלדה'}]}),
    S('cloud',{q:'מילה אחת שמתארת את החידון'})
  ]};
}
let quizzes=loadQuizzes();if(!quizzes){quizzes=[sampleQuiz()];saveQuizzes()}

/* ============ routing / events ============ */
let view='home',curIdx=-1,sel=0,addOpen=false,settingsOpen=false;
window.H=null;let P=null;
const A={},I={},C={};
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el||el.disabled)return;const f=A[el.dataset.act];if(f){e.preventDefault();f(el.dataset.arg,el,e)}});
document.addEventListener('input',e=>{const el=e.target.closest('[data-in]');if(el&&I[el.dataset.in])I[el.dataset.in](el,e)});
document.addEventListener('change',e=>{const el=e.target.closest('[data-ch]');if(el&&C[el.dataset.ch])C[el.dataset.ch](el,e)});
document.addEventListener('keydown',e=>{
  if(view==='host'&&(e.key===' '||e.key==='Enter')&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();hostNext()}
  if(view==='player'&&e.key==='Enter'){const b=document.querySelector('[data-enter]');if(b){e.preventDefault();b.click()}}
});
function render(){({home:renderHome,edit:renderEditor,host:renderHost,player:renderPlayer})[view]()}

/* ============ home ============ */
function renderHome(){
  app.innerHTML=`<div class="home">
  <header class="brand"><div class="logo">חידון-דון<span>✦</span></div><button class="btn ghost" data-act="goJoin">הצטרפות למשחק כשחקן</button></header>
  <div class="home-actions"><button class="btn warn big" data-act="newQuiz">+ חידון חדש</button>
  <label class="btn light">ייבוא מקובץ<input type="file" accept=".json,application/json" hidden data-ch="importQuiz"></label></div>
  <div class="qlist">${quizzes.length?quizzes.map((q,i)=>{const img=(q.slides.find(s=>safeImg(s.img))||{}).img;return `<div class="qcard">
    <div class="qcover">${img?`<img src="${esc(safeImg(img))}" alt="">`:'✦'}</div>
    <div class="qinfo"><h3>${esc(q.title||'ללא שם')}</h3><p>${q.slides.length} שקופיות${q.desc?' · '+esc(q.desc):''}</p></div>
    <div class="qbtns"><button class="btn primary" data-act="host" data-arg="${i}">▶ הפעלה</button><button class="btn light" data-act="edit" data-arg="${i}" style="background:#efeaff">✏️ עריכה</button>
    <button class="btn icon" data-act="dupQuiz" data-arg="${i}" title="שכפול">⧉</button><button class="btn icon" data-act="exportQuiz" data-arg="${i}" title="ייצוא לקובץ">⬇</button><button class="btn icon danger" data-act="delQuiz" data-arg="${i}" title="מחיקה">🗑</button></div></div>`}).join(''):'<p>אין עדיין חידונים. צרו אחד חדש!</p>'}</div>
  <p class="note">החידונים נשמרים בדפדפן הזה במחשב הזה. לגיבוי או להעברה למחשב אחר – ייצוא לקובץ (⬇) ואז ייבוא.</p></div>`;
}
A.newQuiz=()=>{quizzes.unshift({id:uid(),title:'',desc:'',settings:{randomize:false,showText:true,streak:false},slides:[newSlide('quiz')]});saveQuizzes();openEditor(0)};
A.edit=i=>openEditor(+i);
A.dupQuiz=i=>{const q=clone(quizzes[+i]);q.id=uid();q.title=(q.title||'ללא שם')+' (עותק)';quizzes.splice(+i+1,0,q);saveQuizzes();render()};
A.delQuiz=i=>{if(confirm('למחוק את החידון "'+(quizzes[+i].title||'ללא שם')+'"? אי אפשר לבטל.')){quizzes.splice(+i,1);saveQuizzes();render()}};
A.exportQuiz=async i=>{const q=clone(quizzes[+i]);for(const x of q.slides){if(x.type==='song'&&x.fullKey){try{const b=await IDB.get(x.fullKey);if(b)x.fullData=await blobUrl(b)}catch(e){}}}const b=new Blob([JSON.stringify(q,null,1)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=((q.title||'quiz').replace(/[^\p{L}\p{N} _-]+/gu,'').trim()||'quiz')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
C.importQuiz=el=>{const f=el.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const q=JSON.parse(r.result);if(!q||!Array.isArray(q.slides))throw 0;q.slides=q.slides.filter(s=>s&&TYPES[s.type]).map(s=>Object.assign(newSlide(s.type),s,{id:uid()}));q.slides.forEach(x=>{if(x.fullData){const d=x.fullData,k='f'+uid();delete x.fullData;if(/^data:audio\//.test(d)){x.fullKey=k;fetch(d).then(r=>r.blob()).then(b=>IDB.put(k,b)).catch(()=>{})}else delete x.fullKey}});q.id=uid();q.settings=Object.assign({randomize:false,showText:true,streak:false},q.settings||{});quizzes.unshift(q);saveQuizzes();render();toast('החידון יובא')}catch(e){toast('הקובץ אינו חידון תקין')}};r.readAsText(f)};
A.host=i=>startHost(+i);
A.goJoin=()=>{startPlayer('')};

/* ============ editor ============ */
function openEditor(i){curIdx=i;sel=0;addOpen=false;settingsOpen=false;view='edit';render();window.scrollTo(0,0)}
function cq(){return quizzes[curIdx]}
function cs(){return cq().slides[sel]}
function renderEditor(){
  const q=cq(),s=cs();
  app.innerHTML=`<div class="editor">
  <div class="ebar"><button class="btn ghost" data-act="backHome">→ חזרה</button>
   <input class="etitle" data-in="title" value="${esc(q.title)}" placeholder="שם החידון">
   <button class="btn ghost" data-act="openSettings">⚙ הגדרות</button>
   <button class="btn primary" data-act="hostCur">▶ הפעלה</button></div>
  <div class="ebody">
   <aside class="slist">${q.slides.map((x,i)=>`<div class="sthumb ${i===sel?'on':''}" data-act="sel" data-arg="${i}"><span class="snum">${i+1}</span><span class="sicon">${TYPES[x.type].icon}</span><span class="stxt">${esc(x.q||TYPES[x.type].name)}</span><button class="tdel" data-act="delThumb" data-arg="${i}" title="מחיקת השקופית">🗑</button></div>`).join('')}
    <div class="addwrap"><button class="btn warn w100" data-act="toggleAdd">+ הוספת שקופית</button>${addOpen?`<div class="addmenu">${Object.entries(TYPES).map(([k,t])=>`<button data-act="add" data-arg="${k}">${t.icon} ${t.name}</button>`).join('')}</div>`:''}</div>
   </aside>
   <main class="ecanvas">${s?slideEditor(s):'<p class="hint">אין שקופיות. הוסיפו אחת.</p>'}</main>
   <aside class="eprops">${s?propsEditor(s):''}</aside>
  </div>${settingsOpen?settingsModal(q):''}</div>`;
  bindZoom();
}
function tileEd(a,i,s){const canX=s.answers.length>2;return `<div class="atile c${i}"><input data-in="ans" data-i="${i}" value="${esc(a.t)}" placeholder="תשובה ${i+1}${i>=2&&s.type==='quiz'?' (רשות)':''}" maxlength="75">
 ${s.type==='quiz'?`<button class="chk ${a.c?'on':''}" data-act="toggleCorrect" data-arg="${i}" title="תשובה נכונה">✓</button>`:''}${canX?`<button class="xbtn" data-act="delAns" data-arg="${i}" title="הסרה">✕</button>`:''}</div>`}
function accList(s){return `<div class="listed">${s.accepted.map((a,i)=>`<div class="li"><span class="num">✓</span><input data-in="acc" data-i="${i}" value="${esc(a)}" placeholder="תשובה מתקבלת" maxlength="30">${s.accepted.length>1?`<button class="xbtn" style="color:#999" data-act="delAcc" data-arg="${i}">✕</button>`:''}</div>`).join('')}</div>
      ${s.accepted.length<6?`<p class="hint"><button class="btn light" data-act="addAcc">+ עוד נוסח מתקבל</button></p>`:''}<p class="hint">השחקנים יקלידו תשובה. ההשוואה מתעלמת מרווחים, ניקוד, גרשיים ואותיות גדולות/קטנות.</p>`}
function cropHtml(s,cls){const c=s.crop||{x:.4,y:.4,w:.2,h:.2};const img=safeImg(s.img);if(!img)return '';const ar=Math.max(.2,Math.min(5,(c.w*(s.iw||1))/(c.h*(s.ih||1))));
  const bx=c.w>=.999?0:c.x/(1-c.w)*100,by=c.h>=.999?0:c.y/(1-c.h)*100;
  return `<div class="crop ${cls}" style="aspect-ratio:${ar};background-image:url('${img}');background-size:${100/c.w}% ${100/c.h}%;background-position:${bx}% ${by}%"></div>`}
function zoomFull(s,cls){const c=s.crop||{x:0,y:0,w:1,h:1};const img=safeImg(s.img);return `<div class="zfull ${cls||''}"><img src="${esc(img)}" alt="" draggable="false"><div class="zrect" style="left:${c.x*100}%;top:${c.y*100}%;width:${c.w*100}%;height:${c.h*100}%"></div></div>`}
function zoomEd(s){
  const img=safeImg(s.img);
  if(!img)return `<label class="imgbox">🔍 העלו תמונה גדולה – ואז תגזרו ממנה חלק קטן<input type="file" accept="image/*" hidden data-ch="img"></label>`;
  return `<div class="zoomwrap"><div><div class="zsel" id="zoomsel">${zoomFull(s)}</div><p class="hint">גררו על התמונה כדי לסמן את החלק שיוצג למשתתפים</p></div>
  <div class="zprev"><b>כך יראו המשתתפים:</b>${cropHtml(s,'')}<label class="btn light">החלפת תמונה<input type="file" accept="image/*" hidden data-ch="img"></label></div></div>
  <p class="hint">התשובות הנכונות (השחקנים יקלידו מה רואים בתמונה):</p>`}
function bindZoom(){const el=document.getElementById('zoomsel');if(!el)return;const box=el.querySelector('.zfull');const r=el.querySelector('.zrect');let st=null,c=null;
  const pos=e=>{const b=box.getBoundingClientRect();return {x:Math.max(0,Math.min(1,(e.clientX-b.left)/b.width)),y:Math.max(0,Math.min(1,(e.clientY-b.top)/b.height))}};
  box.addEventListener('pointerdown',e=>{e.preventDefault();try{box.setPointerCapture(e.pointerId)}catch(x){}st=pos(e);c=null});
  box.addEventListener('pointermove',e=>{if(!st)return;const p=pos(e);c={x:Math.min(st.x,p.x),y:Math.min(st.y,p.y),w:Math.abs(p.x-st.x),h:Math.abs(p.y-st.y)};Object.assign(r.style,{left:c.x*100+'%',top:c.y*100+'%',width:c.w*100+'%',height:c.h*100+'%'})});
  const end=()=>{if(!st)return;st=null;if(c&&c.w>.01&&c.h>.01){cs().crop=c;persist()}renderEditor()};
  box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end)}
let songFile=null,songFileFor='',songObjUrl='';
function songEd(s){
  let h=`<div class="songbox"><div class="srcsw"><button class="btn ${s.src==='file'?'primary':'light'}" data-act="songSrc" data-arg="file">📁 קובץ שמע</button><button class="btn ${s.src==='link'?'primary':'light'}" data-act="songSrc" data-arg="link">🔗 קישור (יוטיוב / MP3)</button></div>`;
  if(s.src==='file'){
    const have=songFile&&songFileFor===s.id;
    h+=`<label class="btn light">${have?'החלפת קובץ':'בחירת קובץ שיר (MP3 וכו׳)'}<input type="file" accept="audio/*" hidden data-ch="songFile"></label>`;
    if(have)h+=`<div class="hint">${esc(songFile.name)}</div><audio id="songFull" controls src="${esc(songObjUrl)}"></audio>
      <div class="row3"><div><label>מתחילים בשנייה</label><input type="number" min="0" step="0.5" data-ch="songNum" data-k="start" value="${esc(s.start)}"></div><div><label>אורך הקטע (שניות)</label><input type="number" min="3" max="40" step="1" data-ch="songNum" data-k="len" value="${esc(s.len)}"></div>
      <div><label>&nbsp;</label><button class="btn light" data-act="songHere">⏱ מהמיקום בנגן</button></div></div>
      <button class="btn warn" data-act="songCut" id="cutBtn">✂️ חיתוך ושמירת הקטע</button><div class="hint" id="cutMsg">החיתוך לוקח בערך כאורך הקטע.</div>`;
    else if(!safeAudio(s.clip))h+=`<p class="hint">בחרו קובץ, קבעו מאיזו שנייה ולכמה זמן – ונשמור רק את הקטע הזה.</p>`;
    if(safeAudio(s.clip))h+=`<div class="clipok">✅ קטע שמור (${esc(s.len)} שניות מתוך השנייה ${esc(s.start)}):<audio controls src="${esc(s.clip)}"></audio></div>`+(s.fullKey?`<div class="hint">🎶 גם השיר המלא נשמר – בחשיפת התשובה הוא ימשיך להתנגן מהנקודה שבה נעצר.</div>`:`<div class="hint">כדי שבחשיפת התשובה השיר המלא ימשיך להתנגן – בחרו שוב את הקובץ ולחצו "חיתוך".</div>`);
  } else {
    const yt=ytId(s.url);
    h+=`<input class="urlin" data-in="songUrl" value="${esc(s.url)}" placeholder="הדביקו קישור ליוטיוב או לקובץ MP3" dir="ltr">
      <div class="row3"><div><label>מתחילים בשנייה</label><input type="number" min="0" step="1" data-ch="songNum" data-k="start" value="${esc(s.start)}"></div><div><label>אורך הקטע (שניות)</label><input type="number" min="3" max="60" step="1" data-ch="songNum" data-k="len" value="${esc(s.len)}"></div><div></div></div>`;
    if(yt)h+=`<iframe class="ytprev" src="https://www.youtube.com/embed/${yt}?start=${Math.floor(s.start)}&end=${Math.floor(s.start+s.len)}" allow="autoplay; encrypted-media" allowfullscreen></iframe><p class="hint">ביוטיוב השיר יתנגן במחשב של המנחה בלי להציג את הסרטון. הסרטון עצמו ייחשף רק עם התשובה.</p>`;
    else if(httpsUrl(s.url))h+=`<audio controls src="${esc(httpsUrl(s.url))}#t=${Number(s.start)||0}"></audio>`;
    else if(s.url)h+=`<p class="hint" style="color:#d63031">הקישור לא מזוהה. צריך קישור יוטיוב או קישור https לקובץ שמע.</p>`;
  }
  return h+`</div><p class="hint">התשובות הנכונות (שם השיר / הזמר – כל נוסח שתרצו לקבל):</p>`;
}
A.songSrc=v=>{cs().src=v;persist();renderEditor()};
C.songFile=el=>{const f=el.files[0];if(!f)return;if(songObjUrl)URL.revokeObjectURL(songObjUrl);songFile=f;songFileFor=cs().id;songObjUrl=URL.createObjectURL(f);renderEditor()};
C.songNum=el=>{const s=cs();let v=parseFloat(el.value);if(!isFinite(v)||v<0)v=0;if(el.dataset.k==='len')v=Math.max(3,Math.min(60,v));s[el.dataset.k]=v;persist();renderEditor()};
I.songUrl=el=>{cs().url=el.value.trim();persist();clearTimeout(I._su);I._su=setTimeout(renderEditor,700)};
A.songHere=()=>{const a=document.getElementById('songFull');if(!a)return;cs().start=Math.round(a.currentTime*2)/2;persist();renderEditor()};
A.songCut=async()=>{const s=cs();if(!songFile)return;const btn=document.getElementById('cutBtn'),msg=document.getElementById('cutMsg');btn.disabled=true;
  try{msg.textContent='מפענח את הקובץ…';const ac=new(window.AudioContext||window.webkitAudioContext)();const buf=await ac.decodeAudioData(await songFile.arrayBuffer());
    const start=Math.min(s.start,Math.max(0,buf.duration-1)),len=Math.min(s.len,buf.duration-start);
    let url='';
    const types=['audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/mp4','audio/webm'];const mt=window.MediaRecorder&&types.find(t=>MediaRecorder.isTypeSupported(t));
    if(mt){msg.textContent='מקליט את הקטע… ('+Math.round(len)+' שניות)';const dest=ac.createMediaStreamDestination();const src=ac.createBufferSource();src.buffer=buf;src.connect(dest);
      const rec=new MediaRecorder(dest.stream,{mimeType:mt,audioBitsPerSecond:64000});const chunks=[];rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
      const done=new Promise(r=>rec.onstop=r);rec.start();src.start(0,start,len);src.onended=()=>setTimeout(()=>rec.stop(),150);await done;
      const blob=new Blob(chunks,{type:mt.split(';')[0]});url=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(blob)});
      url=url.replace(/^data:audio\/[^;,]+/,'data:'+mt.split(';')[0]);}
    else{msg.textContent='מכין את הקטע…';const sr=16000,n=Math.floor(len*sr);const off=new OfflineAudioContext(1,n,sr);const src=off.createBufferSource();src.buffer=buf;src.connect(off.destination);src.start(0,start,len);const out=await off.startRendering();url=wavUrl(out.getChannelData(0),sr)}
    ac.close&&ac.close();s.clip=url;s.clipName=songFile.name;try{const k='f'+uid();await IDB.put(k,songFile);s.fullKey=k}catch(e){console.warn(e);delete s.fullKey}
    if(saveQuizzes()){toast('הקטע נשמר');renderEditor()}else{s.clip='';}
  }catch(e){console.error(e);msg.textContent='לא הצלחתי לקרוא את הקובץ. נסו קובץ MP3 אחר.';btn.disabled=false}};
function wavUrl(f,sr){const b=new ArrayBuffer(44+f.length*2),v=new DataView(b);const w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+f.length*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,f.length*2,true);
  for(let i=0;i<f.length;i++){const x=Math.max(-1,Math.min(1,f[i]));v.setInt16(44+i*2,x<0?x*0x8000:x*0x7fff,true)}
  let s='';const u=new Uint8Array(b);for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return 'data:audio/wav;base64,'+btoa(s)}
function slideEditor(s){
  let h=`<textarea class="qinput" rows="2" data-in="q" placeholder="${s.type==='title'?'הכותרת – למשל: סבב 2 – מוזיקה ישראלית':s.type==='slide'?'כותרת השקופית':s.type==='zoom'?'למשל: מה רואים בתמונה?':'כתבו כאן את השאלה'}" maxlength="160">${esc(s.q)}</textarea>`;
  const img=safeImg(s.img);
  if(s.type!=='zoom'&&s.type!=='song'&&s.type!=='map')h+=`<label class="imgbox">${img?`<img src="${esc(img)}" alt=""><button class="btn icon rm" data-act="rmImg">✕ הסרה</button>`:'🖼️ לחצו להוספת תמונה'}<input type="file" accept="image/*" hidden data-ch="img"></label>`;
  switch(s.type){
    case 'quiz':h+=`<div class="agrid">${s.answers.map((a,i)=>tileEd(a,i,s)).join('')}</div>${s.answers.length<6?`<p class="hint"><button class="btn light" data-act="addAns">+ עוד תשובה</button></p>`:''}<p class="hint">סמנו ✓ ליד התשובה הנכונה. אפשר לסמן כמה – ואז השחקנים יוכלו לבחור כמה תשובות.</p>`;break;
    case 'poll':h+=`<div class="agrid">${s.answers.map((a,i)=>tileEd(a,i,s)).join('')}</div>${s.answers.length<6?`<p class="hint"><button class="btn light" data-act="addAns">+ עוד אפשרות</button></p>`:''}<p class="hint">סקר – אין תשובה נכונה ואין נקודות. בסוף יוצגו התוצאות.</p>`;break;
    case 'tf':h+=`<div class="tfbox"><div class="atile c1 ${s.correct?'on':''}" data-act="setTF" data-arg="1">נכון</div><div class="atile c0 ${!s.correct?'on':''}" data-act="setTF" data-arg="0">לא נכון</div></div><p class="hint">לחצו על התשובה הנכונה.</p>`;break;
    case 'slider':{const R=(s.max-s.min)||1,pc=v=>Math.max(0,Math.min(100,(v-s.min)/R*100));
      h+=`<div class="sprev"><b>השחקנים יזיזו מחוון ויבחרו מספר</b><div class="sbar"><div class="zone" style="left:${pc(s.correct-s.zero)}%;width:${pc(s.correct+s.zero)-pc(s.correct-s.zero)}%"></div><div class="mark" style="left:${pc(s.correct)}%"></div></div><div class="ends"><span>${esc(s.min)}</span><span>התשובה: <b>${esc(s.correct)} ${esc(s.unit)}</b></span><span>${esc(s.max)}</span></div>
      <p class="hint">ניקוד מלא עד ±${esc(s.full)} מהתשובה; הניקוד יורד ככל שמתרחקים, ומעל ±${esc(s.zero)} – אפס. (הגדרות בצד)</p></div>`;break}
    case 'type':h+=accList(s);break;
    case 'zoom':h+=zoomEd(s)+accList(s);break;
    case 'puzzle':h+=`<div class="listed">${s.items.map((a,i)=>`<div class="li"><span class="num">${i+1}</span><input data-in="item" data-i="${i}" value="${esc(a)}" placeholder="פריט ${i+1}" maxlength="40">${s.items.length>2?`<button class="xbtn" style="color:#999" data-act="delItem" data-arg="${i}">✕</button>`:''}</div>`).join('')}</div>
      ${s.items.length<6?`<p class="hint"><button class="btn light" data-act="addItem">+ עוד פריט</button></p>`:''}<p class="hint">כתבו את הפריטים <b>בסדר הנכון</b>. השחקנים יקבלו אותם מעורבבים ויצטרכו לסדר.</p>`;break;
    case 'cloud':h+=`<p class="hint">השחקנים יקלידו מילה או ביטוי קצר, והתשובות יוצגו כענן מילים – מה שחוזר יותר מופיע גדול יותר. אין נקודות.</p>`;break;
    case 'title':h+=`<textarea class="bodyin" data-in="body" placeholder="כותרת משנה (רשות) – למשל: 5 שאלות על שירים מהאייטיז" style="min-height:70px">${esc(s.body)}</textarea><p class="hint">שקופית כותרת – מוצגת בגדול על המסך כדי לפתוח נושא או סבב חדש. בטלפונים תופיע הכותרת.</p>`;break;
    case 'song':h+=songEd(s)+accList(s);break;
    case 'map':h+=`<div class="srcsw">${Object.entries(MAPS).map(([k,m])=>`<button class="btn ${s.map===k?'primary':'light'}" data-act="mapSel" data-arg="${k}">${k==='world'?'🌍':'🇮🇱'} ${m.name}</button>`).join('')}</div>
      ${mapHtml(s.map,'emap',pinAt(s.map,s.pt,'📍','cor'),'mapSet','ed'+s.id+s.map)}<p class="hint">🔍 הגדלה: גלגלת העכבר מעל המפה (או שתי אצבעות). גרירה מזיזה את המפה.</p>
      <p class="hint">${s.pt?`הנקודה הנכונה נעוצה (${s.pt[1].toFixed(3)}, ${s.pt[0].toFixed(3)}). לחיצה במקום אחר מזיזה אותה.`:'<b>לחצו על המפה כדי לנעוץ את הנקודה הנכונה.</b>'} ניקוד מלא עד ${esc(s.full)} ק״מ, יורד בהדרגה, ואפס מעל ${esc(s.zero)} ק״מ (הגדרות בצד).</p>`;break;
    case 'slide':h+=`<textarea class="bodyin" data-in="body" placeholder="טקסט השקופית (רשות)">${esc(s.body)}</textarea><p class="hint">שקופית מידע – מוצגת על המסך, בלי תשובות.</p>`;break;
  }
  if(!isInfo(s)){const has=(s.expl||'').trim()||safeImg(s.explImg),open=explOpen===s.id;
    h+=`<div class="explbox ${open?'open':''}"><button class="btn ${has?'primary':'light'}" data-act="explToggle">✏️ ערוך תשובה${has&&!open?' ✓':''}</button>`;
    if(open){const ei=safeImg(s.explImg);h+=`<p class="hint">יוצג על המסך הראשי כשנחשפת התשובה.</p>
      <textarea class="bodyin" data-in="expl" placeholder="טקסט משנה לתשובה – הסבר, עובדה מעניינת…">${esc(s.expl||'')}</textarea>
      <label class="imgbox small">${ei?`<img src="${esc(ei)}" alt=""><button class="btn icon rm" data-act="rmExplImg">✕ הסרה</button>`:'🖼️ צירוף תמונה לתשובה'}<input type="file" accept="image/*" hidden data-ch="explImg"></label>`}
    h+='</div>'}
  return h;
}
function propsEditor(s){
  const times=[5,10,20,30,45,60,90,120,240];
  let h=`<label>סוג השקופית</label><select data-ch="type">${Object.entries(TYPES).map(([k,t])=>`<option value="${k}" ${k===s.type?'selected':''}>${t.icon} ${t.name}</option>`).join('')}</select>`;
  if(!isInfo(s))h+=`<label>זמן לתשובה</label><select data-ch="time">${times.map(t=>`<option value="${t}" ${t==s.time?'selected':''}>${t<60?t+' שניות':(t/60)+' דק׳'}</option>`).join('')}</select>`;
  if(SCORED.includes(s.type))h+=`<label>נקודות</label><select data-ch="points"><option value="1000" ${s.points==1000?'selected':''}>רגיל (עד 1000)</option><option value="2000" ${s.points==2000?'selected':''}>כפול (עד 2000)</option><option value="0" ${s.points==0?'selected':''}>ללא נקודות</option></select>`;
  if(s.type==='map')h+=`<div class="row2"><div><label>ניקוד מלא עד (ק״מ)</label><input type="number" data-ch="num" data-k="full" value="${esc(s.full)}" min="0" step="any"></div><div><label>אפס נקודות מעל (ק״מ)</label><input type="number" data-ch="num" data-k="zero" value="${esc(s.zero)}" min="0" step="any"></div></div>`;
  if(s.type==='slider')h+=`<div class="row2"><div><label>מינימום</label><input type="number" data-ch="num" data-k="min" value="${esc(s.min)}"></div><div><label>מקסימום</label><input type="number" data-ch="num" data-k="max" value="${esc(s.max)}"></div></div>
   <div class="row2"><div><label>התשובה הנכונה</label><input type="number" data-ch="num" data-k="correct" value="${esc(s.correct)}"></div><div><label>קפיצה</label><input type="number" data-ch="num" data-k="step" value="${esc(s.step)}" min="0"></div></div>
   <div class="row2"><div><label>ניקוד מלא עד ±</label><input type="number" data-ch="num" data-k="full" value="${esc(s.full)}" min="0"></div><div><label>אפס נקודות מעל ±</label><input type="number" data-ch="num" data-k="zero" value="${esc(s.zero)}" min="0"></div></div>
   <label>יחידה (רשות)</label><input data-ch="unit" value="${esc(s.unit)}" maxlength="10" placeholder="למשל: ק״מ, שנים">`;
  h+=`<div class="propbtns"><button class="btn" data-act="moveS" data-arg="-1">▲ למעלה</button><button class="btn" data-act="moveS" data-arg="1">▼ למטה</button><button class="btn" data-act="dupS">⧉ שכפול</button><button class="btn danger" data-act="delS">🗑 מחיקה</button></div>`;
  return h;
}
function settingsModal(q){const st=q.settings;return `<div class="modalbg" data-act="closeSettings"><div class="modal" onclick="event.stopPropagation()">
  <h2>הגדרות החידון</h2>
  <label>תיאור (רשות)</label><textarea rows="2" data-in="desc">${esc(q.desc)}</textarea>
  <label class="cb"><input type="checkbox" data-ch="set" data-k="randomize" ${st.randomize?'checked':''}> לערבב את סדר התשובות בכל שאלה</label>
  <label class="cb"><input type="checkbox" data-ch="set" data-k="music" ${st.music!==false?'checked':''}> מוזיקת מתח ברקע בזמן השאלות (חוץ מזיהוי שיר)</label>
  <label class="cb"><input type="checkbox" data-ch="set" data-k="streak" ${st.streak?'checked':''}> בונוס רצף: +100 על כל תשובה נכונה ברצף (מהשנייה ואילך)</label>
  <p class="hint" style="text-align:right">הניקוד: תשובה נכונה מקבלת בין 50% ל-100% מהנקודות – ככל שעונים מהר יותר, מקבלים יותר.</p>
  <button class="btn primary w100" data-act="closeSettings">סגירה</button></div></div>`}
A.mapSel=k=>{const s=cs();if(!MAPS[k]||s.map===k)return;s.map=k;s.pt=null;s.full=MAPS[k].full;s.zero=MAPS[k].zero;persist();renderEditor()};
A.mapSet=f=>{const s=cs();s.pt=fromFrac(s.map,f).map(v=>Math.round(v*10000)/10000);persist();renderEditor()};
A.backHome=()=>{saveQuizzes();view='home';render()};
A.hostCur=()=>{saveQuizzes();startHost(curIdx)};
A.sel=i=>{sel=+i;addOpen=false;renderEditor()};
A.toggleAdd=()=>{addOpen=!addOpen;renderEditor()};
A.add=t=>{cq().slides.splice(sel+1,0,newSlide(t));sel=cq().slides.length===1?0:sel+1;addOpen=false;persist();renderEditor()};
A.openSettings=()=>{settingsOpen=true;renderEditor()};
A.closeSettings=()=>{settingsOpen=false;persist();renderEditor()};
I.title=el=>{cq().title=el.value;persist()};
I.desc=el=>{cq().desc=el.value;persist()};
I.q=el=>{cs().q=el.value;const t=document.querySelector('.sthumb.on .stxt');if(t)t.textContent=el.value||TYPES[cs().type].name;persist()};
I.body=el=>{cs().body=el.value;persist()};
I.ans=el=>{cs().answers[+el.dataset.i].t=el.value;persist()};
I.acc=el=>{cs().accepted[+el.dataset.i]=el.value;persist()};
I.item=el=>{cs().items[+el.dataset.i]=el.value;persist()};
A.toggleCorrect=i=>{const a=cs().answers[+i];a.c=!a.c;persist();renderEditor()};
A.addAns=()=>{const s=cs();s.answers.push(s.type==='quiz'?{t:'',c:false}:{t:''});persist();renderEditor()};
A.delAns=i=>{cs().answers.splice(+i,1);persist();renderEditor()};
A.addAcc=()=>{cs().accepted.push('');persist();renderEditor()};
A.delAcc=i=>{cs().accepted.splice(+i,1);persist();renderEditor()};
A.addItem=()=>{cs().items.push('');persist();renderEditor()};
A.delItem=i=>{cs().items.splice(+i,1);persist();renderEditor()};
A.setTF=v=>{cs().correct=v==='1';persist();renderEditor()};
A.mzReset=(a,el)=>{const v=el.closest('.mzv');if(!v)return;MZ[v.dataset.mz]={s:1,tx:0,ty:0};mzApply(v)};
let explOpen=null;
A.explToggle=()=>{const s=cs();explOpen=explOpen===s.id?null:s.id;renderEditor()};
A.rmExplImg=(a,el,e)=>{e.stopPropagation();e.preventDefault();cs().explImg='';persist();renderEditor()};
I.expl=el=>{cs().expl=el.value;persist()};
C.explImg=el=>{const f=el.files[0];if(!f)return;const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1000/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);cs().explImg=c.toDataURL('image/jpeg',.82);if(saveQuizzes())renderEditor()};im.onerror=()=>toast('לא הצלחתי לקרוא את התמונה');im.src=fr.result};fr.readAsDataURL(f)};
A.rmImg=(a,el,e)=>{e.stopPropagation();cs().img='';persist();renderEditor()};
C.img=el=>{const f=el.files[0];if(!f)return;const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const zm=cs().type==='zoom';const m=zm?2000:900,k=Math.min(1,m/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);cs().img=c.toDataURL('image/jpeg',zm?.85:.82);if(zm){const s=cs();s.iw=c.width;s.ih=c.height;const w=.2,h=Math.min(.9,.2*c.width/c.height);s.crop={x:.4,y:Math.max(0,.5-h/2),w,h}}if(saveQuizzes())renderEditor()};im.onerror=()=>toast('לא הצלחתי לקרוא את התמונה');im.src=fr.result};fr.readAsDataURL(f)};
C.type=el=>{const q=cq();q.slides[sel]=convertSlide(cs(),el.value);persist();renderEditor()};
C.time=el=>{cs().time=+el.value;persist()};
C.points=el=>{cs().points=+el.value;persist()};
C.num=el=>{const s=cs(),k=el.dataset.k;let v=parseFloat(el.value);if(isNaN(v))v=0;if(['step','full','zero'].includes(k))v=Math.abs(v);if(k==='step'&&!v)v=1;s[k]=v;if(s.max<=s.min)s.max=s.min+1;persist();renderEditor()};
C.unit=el=>{cs().unit=el.value;persist();renderEditor()};
C.set=el=>{cq().settings[el.dataset.k]=el.checked;persist()};
A.moveS=d=>{const sl=cq().slides,j=sel+(+d);if(j<0||j>=sl.length)return;[sl[sel],sl[j]]=[sl[j],sl[sel]];sel=j;persist();renderEditor()};
A.dupS=()=>{const n=clone(cs());n.id=uid();cq().slides.splice(sel+1,0,n);sel++;persist();renderEditor()};
A.delThumb=(i,el,e)=>{e.stopPropagation();const sl=cq().slides;i=+i;if(!confirm('למחוק את שקופית '+(i+1)+'?'))return;sl.splice(i,1);if(sel>=i&&sel>0)sel--;sel=Math.max(0,Math.min(sel,sl.length-1));persist();renderEditor()};
A.delS=()=>{const sl=cq().slides;if(!confirm('למחוק את השקופית?'))return;sl.splice(sel,1);sel=Math.max(0,Math.min(sel,sl.length-1));persist();renderEditor()};

/* ============ HOST ============ */
function prepQuiz(q){
  const out=clone(q);const problems=[];
  out.slides=out.slides.filter(s=>{
    if(s.type==='quiz'||s.type==='poll'){s.answers=s.answers.filter(a=>String(a.t).trim());if(s.answers.length<2){problems.push(s);return false}}
    if(s.type==='quiz'&&!s.answers.some(a=>a.c)){problems.push(s);return false}
    if(s.type==='song'){s.accepted=s.accepted.filter(a=>norm(a));if(!s.accepted.length||!(s.src==='file'?safeAudio(s.clip):(ytId(s.url)||httpsUrl(s.url)))){problems.push(s);return false}}
    if(s.type==='type'||s.type==='zoom'){s.accepted=s.accepted.filter(a=>norm(a));if(!s.accepted.length||(s.type==='zoom'&&!safeImg(s.img))){problems.push(s);return false}}
    if(s.type==='map'&&(!Array.isArray(s.pt)||!MAPS[s.map])){problems.push(s);return false}
    if(s.type==='puzzle'){s.items=s.items.filter(a=>String(a).trim());if(s.items.length<2){problems.push(s);return false}}
    return true});
  return {quiz:out,problems};
}
function startHost(i){
  const {quiz,problems}=prepQuiz(quizzes[i]);
  if(!quiz.slides.length){toast('אין בחידון שקופיות תקינות להפעלה');return}
  if(problems.length&&!confirm(problems.length+' שקופיות לא מלאות (חסרות תשובות או תשובה נכונה) ידולגו. להמשיך?'))return;
  window.H={quiz,code:'',mq:null,status:'connecting',players:{},kicked:new Set(),seen:new Set(),idx:-1,phase:'lobby',answers:{},timers:[],mute:false,qStart:0,disp:[],items:[],dist:null,returnIdx:i,full:{},songPos:0,pickW:null};
  quiz.slides.forEach(x=>{if(x.type==='song'&&x.src==='file'&&x.fullKey)IDB.get(x.fullKey).then(b=>{if(b&&window.H)H.full[x.id]=URL.createObjectURL(b)}).catch(()=>{})});
  H.qTotal=quiz.slides.filter(s=>!isInfo(s)).length;
  view='host';hostPeer();render();
}
const BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const TOPIC='hidonit1/';
function mqttTry(onReady,onFail){let i=0;const next=()=>{if(i>=BROKERS.length){onFail();return}const idx=i++;let ok=false;let c;try{c=mqtt.connect(BROKERS[idx],{clientId:'hh_'+uid(),clean:true,connectTimeout:6000,reconnectPeriod:2000,keepalive:30})}catch(e){next();return}
  const t=setTimeout(()=>{if(!ok){try{c.end(true)}catch(e){}next()}},7000);
  c.on('connect',()=>{if(ok)return;ok=true;clearTimeout(t);onReady(c,idx)});c.on('error',()=>{})};next()}
function hostPeer(){
  if(typeof mqtt==='undefined'){H.status='error';render();return}
  H.status='connecting';
  mqttTry((c,idx)=>{
    if(!window.H){try{c.end(true)}catch(e){}return}
    H.mq=c;H.code=String(idx+1+2*Math.floor(Math.random()*4))+String(Math.floor(Math.random()*100000)).padStart(5,'0');H.base=TOPIC+H.code;
    c.subscribe(H.base+'/up',{qos:1});
    c.on('message',(topic,buf)=>{if(!window.H||topic!==H.base+'/up')return;let d;try{d=JSON.parse(buf.toString())}catch(e){return}try{hostOnMsg(d)}catch(e){console.error(e)}});
    H.status='ready';if(H.phase==='lobby')render();
    H.hbI=setInterval(()=>{if(!window.H)return;try{c.publish(H.base+'/all',JSON.stringify({t:'hb'}))}catch(e){}const now=Date.now();let ch=false;players().forEach(p=>{if(p.online&&now-p.seen>17000){p.online=false;ch=true}});if(ch){if(H.phase==='lobby')render();else updateCounts()}},5000);
  },()=>{if(window.H){H.status='error';render()}});
}
function connFor(pid){return {open:true,send:m=>{try{H.mq.publish(H.base+'/dn/'+pid,JSON.stringify(m),{qos:1})}catch(e){}}}}
function players(){return Object.values(H.players)}
function online(){return players().filter(p=>p.online)}
function send(pl,m){try{if(pl.conn&&pl.conn.open)pl.conn.send(m)}catch(e){}}
function broadcast(f){online().forEach(p=>send(p,typeof f==='function'?f(p):f))}
function hostOnMsg(d){
  if(!d||typeof d!=='object')return;
  const pid=String(d.pid||'').slice(0,40);if(!pid)return;
  const conn=connFor(pid);
  if(d.t==='join'){
    const name=String(d.name||'').trim().slice(0,16);
    if(!name){conn.send({t:'err',m:'צריך לבחור כינוי',retry:1});return}
    if(H.kicked.has(pid)){conn.send({t:'err',m:'המנחה הוציא אותך מהמשחק'});return}
    if(players().some(x=>x.name===name&&x.pid!==pid)){conn.send({t:'err',m:'הכינוי הזה כבר תפוס – בחרו אחר',retry:1});return}
    const av={bg:(d.av&&d.av.bg)|0,f:(d.av&&d.av.f)|0,h:(d.av&&d.av.h)|0};
    let pl=H.players[pid];
    if(!pl)pl=H.players[pid]={pid,name,av,score:0,streak:0,correct:0,last:null};
    else{pl.name=name;pl.av=av}
    pl.conn=conn;pl.online=true;pl.seen=Date.now();
    conn.send({t:'welcome',name,av,score:pl.score});
    sendState(pl);
    if(H.phase==='lobby'){sfx.join();render()}else updateCounts();
    return;
  }
  const pl=H.players[pid];
  if(!pl){if(d.t==='hb'&&!H.kicked.has(pid))conn.send({t:'rejoin'});return}
  pl.seen=Date.now();
  if(!pl.online){pl.online=true;sendState(pl);if(H.phase==='lobby')render();else updateCounts()}
  if(d.t==='ans'){
    if(H.phase!=='question'||d.idx!==H.idx||H.answers[pl.pid])return;
    H.answers[pl.pid]={v:d.v,t:Math.max(0,(performance.now()-H.qStart)/1000)};
    send(pl,{t:'got'});updateCounts();
    if(online().every(p=>H.answers[p.pid]))closeQuestion();
  }
}
function curS(){return H.quiz.slides[H.idx]}
function qNum(){return H.quiz.slides.slice(0,H.idx+1).filter(s=>!isInfo(s)).length}
function sendState(pl){
  switch(H.phase){
    case 'lobby':send(pl,{t:'lobby'});break;
    case 'intro':send(pl,{t:'ready',num:qNum(),n:H.qTotal,type:curS().type,q:curS().q});break;
    case 'question':send(pl,H.answers[pl.pid]?{t:'got'}:qMsg());break;
    case 'reveal':case 'board':send(pl,pl.last&&pl.last.idx===H.idx?pl.last:{t:'wait'});break;
    case 'slide':send(pl,{t:'slide',title:curS().q,big:curS().type==='title'});break;
    case 'end':send(pl,endMsg(pl));break;
  }
}
function qMsg(){
  const s=curS(),st=H.quiz.settings;
  const m={t:'q',idx:H.idx,num:qNum(),n:H.qTotal,type:s.type,q:s.q,time:s.time,remain:Math.max(0,s.time-(performance.now()-H.qStart)/1000)};
  if(s.type==='quiz'||s.type==='poll'){m.choices=H.disp.map(k=>s.answers[k].t);m.multi=s.type==='quiz'&&s.answers.filter(a=>a.c).length>1}
  if(s.type==='tf')m.choices=['נכון','לא נכון'];
  if(s.type==='slider')Object.assign(m,{min:s.min,max:s.max,step:s.step||1,unit:s.unit});
  if(s.type==='puzzle')m.items=H.items.map(i=>({i,t:s.items[i]}));
  if(s.type==='zoom')m.img=H.cropImg||'';
  if(s.type==='map')m.map=s.map;
  return m;
}
function clearTimers(){H.timers.forEach(t=>{clearTimeout(t);clearInterval(t)});H.timers=[]}
function goSlide(i){
  clearTimers();H.idx=i;H.answers={};H.dist=null;
  if(i>=H.quiz.slides.length){hostEnd();return}
  const s=curS();
  stopSong();musicStop();
  if(isInfo(s)){H.phase='slide';broadcast({t:'slide',title:s.q,big:s.type==='title'});render();return}
  if(s.type==='quiz'||s.type==='poll'){const idx=s.answers.map((_,k)=>k);H.disp=H.quiz.settings.randomize?shuffle(idx):idx}
  if(s.type==='tf')H.disp=[0,1];
  if(s.type==='puzzle'){const idx=s.items.map((_,k)=>k);let sh=shuffle(idx);for(let n=0;n<10&&sh.every((x,k)=>x===k);n++)sh=shuffle(idx);H.items=sh}
  H.cropImg='';H.cropDone=false;if(s.type==='zoom'){H.cropP=makeCrop(s).then(d=>{if(curS()===s){H.cropImg=d;H.cropDone=true}})}
  H.phase='intro';broadcast({t:'ready',num:qNum(),n:H.qTotal,type:s.type,q:s.q});render();
  H.timers.push(setTimeout(openQuestion,4000));
}
function openQuestion(){
  if(curS().type==='zoom'&&!H.cropDone&&H.cropP){const idx=H.idx;H.cropP.then(()=>{if(H&&H.idx===idx&&H.phase==='intro')openQuestion()});return}
  clearTimers();H.phase='question';H.qStart=performance.now();broadcast(qMsg());render();
  if(curS().type==='song')playSong(curS());else musicStart(Math.max(0,curS().time-(performance.now()-H.qStart)/1000));
  let lastSec=-1;
  H.timers.push(setInterval(()=>{const s=curS();const rem=Math.ceil(s.time-(performance.now()-H.qStart)/1000);
    const el=document.getElementById('timer');if(el){el.textContent=Math.max(0,rem);el.classList.toggle('low',rem<=5)}
    if(rem!==lastSec&&rem<=5&&rem>0)sfx.tick();lastSec=rem;
    if(rem<=0)closeQuestion()},200));
}
function updateCounts(){const el=document.getElementById('acount');if(el)el.textContent=Object.keys(H.answers).length;const c=document.getElementById('pcount');if(c)c.textContent=online().length}
function grade(s,a){
  if(!a)return {ok:false,pts:0,none:true};
  const T=s.time||1,sp=Math.max(.5,1-(Math.min(a.t,T)/T)/2),P=s.points;
  switch(s.type){
    case 'quiz':{const picks=[...new Set((Array.isArray(a.v)?a.v:[a.v]).map(k=>H.disp[k|0]).filter(k=>k!==undefined))];
      const nc=s.answers.filter(x=>x.c).length;
      if(!picks.length)return {ok:false,pts:0};
      if(picks.some(k=>!s.answers[k].c))return {ok:false,pts:0};
      const frac=nc>1?picks.length/nc:1;return {ok:true,pts:Math.round(P*sp*frac)}}
    case 'tf':{const ok=((a.v|0)===0)===!!s.correct;return {ok,pts:ok?Math.round(P*sp):0}}
    case 'slider':{const v=+a.v;if(!isFinite(v))return {ok:false,pts:0};const d=Math.abs(v-s.correct);const full=+s.full||0,zero=Math.max(full,+s.zero||0);
      let acc=d<=full?1:(zero>full&&d<zero?1-(d-full)/(zero-full):0);
      return {ok:acc>0,pts:Math.round(P*acc*(.75+.25*((sp-.5)*2))),acc}}
    case 'type':case 'zoom':case 'song':{const ok=s.accepted.some(x=>norm(x)===norm(a.v));return {ok,pts:ok?Math.round(P*sp):0}}
    case 'map':{const d=km(s.pt,a.v);if(!isFinite(d))return {ok:false,pts:0};const full=+s.full||0,zero=Math.max(full,+s.zero||0);
      const acc=d<=full?1:(zero>full&&d<zero?1-(d-full)/(zero-full):0);return {ok:acc>0,pts:Math.round(P*acc*(.75+.25*((sp-.5)*2))),acc,km:d}}
    case 'puzzle':{const v=Array.isArray(a.v)?a.v:[];const ok=v.length===s.items.length&&v.every((x,k)=>x===k);return {ok,pts:ok?Math.round(P*sp):0}}
  }
  return {ok:null,pts:0};
}
function ranked(){return players().slice().sort((a,b)=>b.score-a.score)}
function closeQuestion(){
  if(H.phase!=='question')return;
  clearTimers();musicStop();const s=curS();
  const dist={answers:H.answers};
  if(['quiz','poll','tf'].includes(s.type)){const n=s.type==='tf'?2:s.answers.length;dist.counts=new Array(n).fill(0);
    Object.values(H.answers).forEach(a=>{(Array.isArray(a.v)?a.v:[a.v]).forEach(k=>{k=k|0;if(k>=0&&k<n)dist.counts[k]++})})}
  if(s.type==='type'||s.type==='cloud'||s.type==='zoom'||s.type==='song'){const m=new Map();Object.values(H.answers).forEach(a=>{const k=norm(a.v);if(!k)return;const e=m.get(k)||{t:String(a.v).trim().slice(0,30),c:0};e.c++;m.set(k,e)});dist.words=[...m.entries()].map(([k,e])=>({...e,k,ok:(s.type==='type'||s.type==='zoom'||s.type==='song')&&s.accepted.some(x=>norm(x)===k)})).sort((a,b)=>b.c-a.c)}
  if(s.type==='slider')dist.vals=Object.values(H.answers).map(a=>+a.v).filter(isFinite);
  if(s.type==='puzzle')dist.okCount=Object.values(H.answers).filter(a=>grade(s,a).ok).length;
  H.dist=dist;
  const scored=SCORED.includes(s.type);
  players().forEach(p=>{
    if(!scored){p.last={t:'res',idx:H.idx,poll:true,answered:!!H.answers[p.pid],score:p.score};return}
    p.prevStreak=p.streak;const g=grade(s,H.answers[p.pid]);let bonus=0;
    if(g.ok){p.streak++;p.correct++;if(H.quiz.settings.streak&&p.streak>=2&&s.points>0)bonus=100}else p.streak=0;
    p.score+=g.pts+bonus;p.lastPts=g.pts+bonus;
    p.last={t:'res',idx:H.idx,ok:g.ok,none:!!g.none,pts:g.pts+bonus,bonus,score:p.score,streak:p.streak};if(g.km!==undefined)p.last.km=g.km;
  });
  if(scored){const r=ranked();r.forEach((p,k)=>{p.last.rank=k+1;p.last.total=r.length;const above=r[k-1];if(above)p.last.behind={name:above.name,by:above.score-p.score}})}
  players().forEach(p=>send(p,p.last));
  stopSong();H.phase='reveal';H.pickW=null;sfx.gong();render();
  if(s.type==='song')setTimeout(()=>revealSong(s),300);
}
function revealSong(s){const pos=Math.max(0,H.songPos||0);
  if(s.src==='link'&&ytId(s.url)){const f=document.getElementById('ytReveal');if(f)f.src=`https://www.youtube.com/embed/${ytId(s.url)}?start=${Math.floor(pos)}&autoplay=1`;return}
  const src=s.src==='file'?H.full[s.id]:httpsUrl(s.url);if(!src)return;
  const a=document.createElement('audio');a.controls=true;a.className='revaudio';a.src=src;document.body.appendChild(a);songEl=a;
  a.addEventListener('loadedmetadata',()=>{try{a.currentTime=Math.min(pos,Math.max(0,a.duration-1))}catch(e){}a.play().catch(()=>toast('לחצו ▶ בנגן כדי להשמיע את השיר המלא'))},{once:true})}
let songEl=null,songStopT=null;
let songQ=null;function stopSong(){clearTimeout(songStopT);if(songQ&&window.H){const s=songQ.s;let pos;if(songQ.yt||!songEl||!songEl.tagName||songEl.tagName!=='AUDIO')pos=(+s.start||0)+Math.min(+s.len||15,(Date.now()-songQ.t0)/1000);else pos=(s.src==='file'?(+s.start||0):0)+(songEl.currentTime||0);H.songPos=pos}songQ=null;if(songEl){try{songEl.pause&&songEl.pause()}catch(e){}if(songEl.remove)songEl.remove();songEl=null}const y=document.getElementById('ytHidden');if(y)y.remove()}
function playSong(s){stopSong();const yt=s.src==='link'&&ytId(s.url);songQ={s,yt:!!yt,t0:Date.now()};if(window.H)H.songPos=+s.start||0;
  if(yt){const f=document.createElement('iframe');f.id='ytHidden';f.allow='autoplay; encrypted-media';f.style.cssText='position:fixed;left:-3000px;top:0;width:320px;height:180px;border:0';
    f.src=`https://www.youtube.com/embed/${yt}?start=${Math.floor(s.start)}&end=${Math.floor(s.start+s.len)}&autoplay=1&controls=0`;document.body.appendChild(f);songEl=f;return}
  const a=new Audio();a.src=s.src==='file'?safeAudio(s.clip):httpsUrl(s.url);songEl=a;
  const st=s.src==='file'?0:(+s.start||0);
  const go=()=>{try{a.currentTime=st}catch(e){}a.play().catch(()=>toast('הדפדפן חסם השמעה – לחצו "השמעה שוב"'))};
  if(st)a.addEventListener('loadedmetadata',go,{once:true});else go();
  if(s.src!=='file')songStopT=setTimeout(()=>{try{a.pause()}catch(e){}},(+s.len||15)*1000+800)}
A.replaySong=()=>{if(H&&H.phase==='question')playSong(curS())};
function makeCrop(s){return new Promise(res=>{const src=safeImg(s.img);if(!src){res('');return}const im=new Image();im.onload=()=>{try{const c=s.crop||{x:0,y:0,w:1,h:1};const sx=c.x*im.width,sy=c.y*im.height,sw=Math.max(1,c.w*im.width),sh=Math.max(1,c.h*im.height);const k=Math.min(1,600/Math.max(sw,sh));const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(sw*k));cv.height=Math.max(1,Math.round(sh*k));cv.getContext('2d').drawImage(im,sx,sy,sw,sh,0,0,cv.width,cv.height);res(cv.toDataURL('image/jpeg',.75))}catch(e){res('')}};im.onerror=()=>res('');im.src=src})}
function hostEnd(){clearTimers();H.phase='end';H.idx=H.quiz.slides.length;broadcast(p=>endMsg(p));sfx.fanfare();render()}
function endMsg(p){const r=ranked();return {t:'end',rank:r.indexOf(p)+1,total:r.length,score:p.score,correct:p.correct,qn:H.qTotal}}
function hostNext(){
  if(!H)return;
  switch(H.phase){
    case 'lobby':if(H.status!=='ready')return;if(!online().length&&!confirm('עדיין אין שחקנים. להתחיל בכל זאת?'))return;goSlide(0);break;
    case 'intro':openQuestion();break;
    case 'question':closeQuestion();break;
    case 'reveal':if(SCORED.includes(curS().type)&&curS().points>0){H.phase='board';render()}else goSlide(H.idx+1);break;
    case 'board':case 'slide':goSlide(H.idx+1);break;
  }
}
A.hostNext=hostNext;
A.kick=pid=>{const p=H.players[pid];if(!p)return;if(!confirm('להוציא את '+p.name+' מהמשחק?'))return;send(p,{t:'err',m:'המנחה הוציא אותך מהמשחק'});H.kicked.add(pid);delete H.players[pid];render()};
A.mute=()=>{H.mute=!H.mute;if(songEl&&songEl.tagName==='AUDIO')songEl.muted=H.mute;render()};
A.fs=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen()};
A.exitHost=()=>{if(H.phase!=='end'&&!confirm('לצאת מהמשחק? השחקנים ינותקו.'))return;stopHost();view='home';render()};
A.retryPeer=()=>{try{H.mq&&H.mq.end(true)}catch(e){}clearInterval(H.hbI);hostPeer();render()};
A.copyLink=()=>{const u=joinUrl();(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast('הקישור הועתק')).catch(()=>prompt('העתיקו את הקישור:',u))};
A.again=()=>{const i=H.returnIdx;stopHost();startHost(i)};
A.csv=()=>{const r=ranked();const rows=[['מקום','כינוי','ניקוד','תשובות נכונות']].concat(r.map((p,k)=>[k+1,p.name,p.score,p.correct+'/'+H.qTotal]));
  const csv='\ufeff'+rows.map(x=>x.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='תוצאות.csv';a.click()};
A.toHome=()=>{stopHost();view='home';render()};
function stopHost(){if(!H)return;clearTimers();stopSong();musicStop();clearInterval(H.hbI);broadcast({t:'err',m:'המשחק הסתיים. תודה ששיחקתם!',over:1});const h=H;window.H=null;setTimeout(()=>{try{h.mq&&h.mq.end()}catch(e){}},500)}
const PUBLIC_URL='https://hoshaya64-ops.github.io/hidonit/';
function baseUrl(){return location.protocol==='https:'&&/github\.io$/.test(location.host)?location.origin+location.pathname:PUBLIC_URL}
function joinUrl(){return baseUrl()+'?code='+H.code}
function qrSvg(u){try{const q=qrcode(0,'M');q.addData(u);q.make();return q.createSvgTag({cellSize:5,margin:1})}catch(e){return ''}}
function renderHost(){
  const s=curS();let body='',next='';
  switch(H.phase){
    case 'lobby':body=hostLobby();break;
    case 'intro':body=`<div class="intro"><span class="ttype">${TYPES[s.type].icon} ${TYPES[s.type].name}</span><div class="qtext">${esc(s.q)}</div><div class="introbar"><div></div></div></div>`;next='דילוג ←';break;
    case 'question':body=hostQ(s,false);next='סיום השאלה';break;
    case 'reveal':body=hostQ(s,true);next=SCORED.includes(s.type)&&s.points>0?'טבלת הניקוד ←':(H.idx>=H.quiz.slides.length-1?'לתוצאות הסופיות ←':'הבא ←');break;
    case 'board':body=hostBoard();next=H.idx>=H.quiz.slides.length-1?'לתוצאות הסופיות ←':'הבא ←';break;
    case 'slide':{const img=safeImg(s.img);body=s.type==='title'?`<div class="titleview"><div class="tbadge">📌</div><h1>${esc(s.q)}</h1>${s.body?`<p>${esc(s.body)}</p>`:''}${img?`<img src="${esc(img)}" alt="">`:''}</div>`:`<div class="slideview"><h1>${esc(s.q)}</h1>${img?`<img src="${esc(img)}" alt="">`:''}${s.body?`<p>${esc(s.body)}</p>`:''}</div>`;next=H.idx>=H.quiz.slides.length-1?'לתוצאות ←':'הבא ←';break}
    case 'end':body=hostPodium();break;
  }
  const prog=H.phase==='lobby'||H.phase==='end'?esc(H.quiz.title):(s&&!isInfo(s)?`שאלה ${qNum()} מתוך ${H.qTotal}`:'');
  app.innerHTML=`<div class="host"><div class="htop"><div class="hcode">${H.phase!=='lobby'&&H.phase!=='end'?`קוד: <b>${H.code}</b> · 👥 <span id="pcount">${online().length}</span>`:''}</div><div class="hprog">${prog}</div>
  <div class="hctl"><button class="btn icon ghost" data-act="mute" title="צליל">${H.mute?'🔇':'🔊'}</button><button class="btn icon ghost" data-act="fs" title="מסך מלא">⛶</button><button class="btn icon ghost" data-act="exitHost" title="יציאה">✕</button></div></div>
  <div class="hbody">${body}</div>${next?`<button class="btn warn big nextbtn" data-act="hostNext">${next}</button>`:''}</div>`;
}
function hostLobby(){
  if(H.status==='error')return `<div class="err"><h2>אין חיבור לשירות המשחק</h2><p>${typeof mqtt==='undefined'?'רכיב החיבור לא נטען. בדקו את האינטרנט ורעננו את הדף.':'לא הצלחתי להתחבר. בדקו את החיבור לאינטרנט (ייתכן שהרשת חוסמת) ונסו שוב.'}</p><button class="btn primary" data-act="retryPeer">ניסיון חוזר</button></div>`;
  if(H.status!=='ready')return `<div class="center" style="padding-top:80px"><div class="spin"></div><h2>פותח חדר משחק…</h2></div>`;
  const u=joinUrl(),ps=players();setTimeout(()=>ps.forEach(p=>H.seen.add(p.pid)),400);
  return `<div class="lobby"><div class="joinbox"><div><div class="jl">נכנסים מהטלפון לכתובת:</div><div class="jurl">${esc(baseUrl().replace(/^https:\/\//,''))}</div><div class="jl">ומקלידים את קוד המשחק:</div><div class="jcode">${H.code}</div>
   <button class="btn ghost" style="background:#efeaff;color:#2a1a5e;margin-top:12px" data-act="copyLink">🔗 העתקת קישור ישיר</button></div><div class="qr" title="סריקה מצטרפת ישירות">${qrSvg(u)}</div></div>
   <div class="lobbybar"><span class="cnt">👥 <span id="pcount">${online().length}</span> שחקנים</span><b style="font-size:1.6rem">${esc(H.quiz.title)}</b><button class="btn warn big" data-act="hostNext">התחלה ▶</button></div>
   <div class="players">${ps.length?ps.map(p=>`<div class="pchip ${p.online?'':'off'} ${H.seen.has(p.pid)?'':'new'}" data-act="kick" data-arg="${esc(p.pid)}" title="לחיצה להוצאה">${avatarHtml(p.av,'sm')}<span class="nm">${esc(p.name)}</span></div>`).join(''):'<div class="waiting">מחכים לשחקנים…</div>'}</div></div>`;
}
function hostQ(s,rev){
  const img=safeImg(s.img),n=Object.keys(H.answers).length,D=H.dist;
  let mid='',bottom='';
  if(!rev){
    const rem=Math.max(0,Math.ceil(s.time-(performance.now()-H.qStart)/1000));
    mid=`<div class="hmid"><div class="timer ${rem<=5?'low':''}" id="timer">${rem}</div><div class="qimg">${s.type==='song'?`<div class="songplay"><div class="eq"><i></i><i></i><i></i><i></i><i></i></div><button class="btn light" data-act="replaySong">🔁 השמעה שוב</button></div>`:s.type==='zoom'?cropHtml(s,'hcrop'):s.type==='map'?mapHtml(s.map,'hmap'):img?`<img src="${esc(img)}" alt="">`:''}</div><div class="acount"><b id="acount">${n}</b>תשובות</div></div>`;
  } else{const ei=safeImg(s.explImg),et=(s.expl||'').trim();mid=(ei||et)?`<div class="expl">${ei?`<img src="${esc(ei)}" alt="">`:''}${et?`<div class="expltxt">💡 ${esc(et)}</div>`:''}</div>`:`<div style="height:18px"></div>`}
  const texts=s.type==='tf'?['נכון','לא נכון']:(s.answers||[]).length?H.disp.map(k=>s.answers[k].t):[];
  const correctDisp=k=>s.type==='tf'?((k===0)===!!s.correct):(s.type==='quiz'&&s.answers[H.disp[k]].c);
  const colorOf=k=>s.type==='tf'?(k===0?1:0):k;
    if(['quiz','poll','tf'].includes(s.type)){
    if(rev){const max=Math.max(1,...D.counts);
      bottom=`<div class="bars">${texts.map((t,k)=>`<div class="bar ${s.type!=='poll'&&!correctDisp(k)?'dim':''}"><div class="lab">${s.type!=='poll'&&correctDisp(k)?'✓ ':''}${D.counts[k]}</div><div class="fill c${colorOf(k)}" style="height:${D.counts[k]/max*100}%"></div></div>`).join('')}</div>`;
    }
    bottom+=`<div class="htiles">${texts.map((t,k)=>`<div class="htile c${colorOf(k)} ${rev&&s.type!=='poll'&&!correctDisp(k)?'dim':''}"><span>${esc(t)}</span>${rev&&s.type!=='poll'&&correctDisp(k)?'<span class="ok">✓</span>':''}</div>`).join('')}</div>`;
  }
  if(s.type==='slider'){
    if(!rev)bottom=`<div class="bigmsg">🎚️ בחרו מספר בין <b>${esc(s.min)}</b> ל-<b>${esc(s.max)}</b> ${esc(s.unit)}</div>`;
    else{const R=(s.max-s.min)||1,pc=v=>Math.max(0,Math.min(100,(v-s.min)/R*100));const avg=D.vals.length?D.vals.reduce((a,b)=>a+b,0)/D.vals.length:null;
      bottom=`<div class="revnum"><div>התשובה הנכונה</div><div class="val">${esc(s.correct)} ${esc(s.unit)}</div>${avg!==null?`<div>ממוצע הניחושים: <b>${Math.round(avg*10)/10}</b></div>`:''}</div>
      <div class="sline"><div class="zone" style="left:${pc(s.correct-s.zero)}%;width:${pc(s.correct+s.zero)-pc(s.correct-s.zero)}%"></div><div class="cor" style="left:${pc(s.correct)}%"></div>
      ${players().filter(p=>H.answers[p.pid]).map(p=>`<span class="dot" title="${esc(p.name)}" style="left:${pc(+H.answers[p.pid].v)}%;background:${AV_BG[p.av.bg|0]||'#999'}">${AV_FACE[p.av.f|0]||''}</span>`).join('')}</div><div class="sends"><span>${esc(s.min)}</span><span>${esc(s.max)}</span></div>`}
  }
  if(s.type==='type'){
    if(!rev)bottom=`<div class="bigmsg">⌨️ הקלידו את התשובה בטלפון</div>`;
    else bottom=`<div class="revnum"><div>התשובה</div><div class="val">${esc(s.accepted[0])}</div></div>${wordsHtml(s,D)}`;
  }
  if(s.type==='song'){
    if(!rev)bottom=`<div class="bigmsg">🎵 איזה שיר זה? הקלידו בטלפון</div>`;
    else bottom=`<div class="zrev">${ytId(s.url)&&s.src==='link'?`<iframe id="ytReveal" class="ytrev" allow="autoplay; encrypted-media"></iframe>`:''}<div><div class="revnum"><div>התשובה</div><div class="val">${esc(s.accepted[0])}</div></div>${wordsHtml(s,D)}</div></div>`;
  }
  if(s.type==='zoom'){
    if(!rev)bottom=`<div class="bigmsg">🔍 מה רואים כאן? הקלידו בטלפון</div>`;
    else bottom=`<div class="zrev">${zoomFull(s,'big')}<div><div class="revnum"><div>התשובה</div><div class="val">${esc(s.accepted[0])}</div></div>${wordsHtml(s,D)}</div></div>`;
  }
  if(s.type==='map'){
    if(!rev)bottom=`<div class="bigmsg">📍 נעצו את המקום במפה בטלפון</div>`;
    else{const rows=players().filter(p=>H.answers[p.pid]).map(p=>({p,d:km(s.pt,H.answers[p.pid].v)})).filter(x=>isFinite(x.d)).sort((a,b)=>a.d-b.d);
      const reg=fitRegion(s.map,[s.pt,...rows.map(x=>H.answers[x.p.pid].v)].map(ll=>toFrac(s.map,ll)));
      const pins=rows.slice().reverse().map(x=>pinAt(s.map,H.answers[x.p.pid].v,avatarHtml(x.p.av,'xs'),'pl',reg)).join('')+pinAt(s.map,s.pt,'📍','cor',reg);
      const asp=reg[2]*mapAR(s.map)/reg[3];
      bottom=`<div class="zrev"><div class="mapbox rview" style="aspect-ratio:${asp.toFixed(4)};width:min(60vw,calc(${(s.expl||'').trim()||safeImg(s.explImg)?38:56}vh * ${asp.toFixed(4)}))"><div class="mzi"><img class="mapimg" data-mapimg="${esc(s.map)}" data-reg="${reg.join(',')}" alt="">${pins}</div></div><div><div class="revnum"><div>${rows.length?'הכי קרובים':'אין תשובות'}</div></div><div class="mrank">${rows.slice(0,6).map((x,k)=>`<div>${k+1}. ${avatarHtml(x.p.av,'xs')} <b>${esc(x.p.name)}</b> <span>${fmtKm(x.d)}</span></div>`).join('')}</div></div></div>`}
  }
  if(s.type==='cloud'){
    if(!rev)bottom=`<div class="bigmsg">☁️ כתבו את התשובה בטלפון</div>`;
    else{const mx=Math.max(1,...D.words.map(w=>w.c));bottom=`<div class="cloud">${D.words.length?shuffle(D.words.slice(0,60)).map((w,k)=>`<span style="font-size:${1+w.c/mx*3.2}rem;color:${['#ffb400','#fff','#00e0c4','#ff8fa3','#b9a8ff','#7fd3ff'][k%6]}">${esc(w.t)}</span>`).join(''):'<span>אין תשובות</span>'}</div>`}
  }
  if(s.type==='puzzle'){
    const order=rev?s.items.map((_,k)=>k):H.items;
    bottom=`${rev?`<div class="bigmsg">✓ ${D.okCount} סידרו נכון</div>`:''}<div class="pzl">${order.map((k,j)=>`<div class="c${k%6}">${rev?`<span class="shape">${j+1}</span>`:''}${esc(s.items[k])}</div>`).join('')}</div>`;
  }
  return `<div class="qtext">${esc(s.q)}</div>${mid}${bottom}`;
}
function wordsHtml(s,D){const can=H.phase==='reveal'&&['type','zoom','song'].includes(s.type);
  return `<div class="alist" id="alist">${D.words.slice(0,60).map((w,i)=>w.ok||!can?`<span class="${w.ok?'ok':''}">${esc(w.t)} ×${w.c}</span>`:`<button class="wbtn ${H.pickW===i?'sel':''}" data-act="pickW" data-arg="${i}" title="לחיצה לבחירה">${esc(w.t)} ×${w.c}</button>${H.pickW===i?`<button class="btn ok wacc" data-act="acceptW">✓ אשר את התשובה</button>`:''}`).join('')}${can&&D.words.some(w=>!w.ok)?'<div class="whint">לחיצה על תשובה שלא התקבלה ← "אשר את התשובה" כדי לקבל אותה</div>':''}</div>`}
function refreshWords(){const el=document.getElementById('alist');if(el&&H&&H.dist)el.outerHTML=wordsHtml(curS(),H.dist)}
A.pickW=i=>{if(!H||H.phase!=='reveal')return;i=+i;H.pickW=H.pickW===i?null:i;refreshWords()};
A.acceptW=()=>{if(!H||H.phase!=='reveal')return;const s=curS(),D=H.dist,w=D&&D.words[H.pickW];if(!w||w.ok)return;
  s.accepted.push(w.t);w.ok=true;H.pickW=null;
  const oq=quizzes[H.returnIdx],os=oq&&oq.slides.find(x=>x.id===s.id);if(os&&Array.isArray(os.accepted)&&!os.accepted.some(x=>norm(x)===w.k)){os.accepted.push(w.t);persist()}
  let n=0;players().forEach(p=>{const a=H.answers[p.pid];if(!a||norm(a.v)!==w.k||(p.last&&p.last.ok))return;const g=grade(s,a);if(!g.ok)return;n++;
    p.streak=(p.prevStreak||0)+1;p.correct++;const bonus=(H.quiz.settings.streak&&p.streak>=2&&s.points>0)?100:0;
    p.score+=g.pts+bonus;p.lastPts=g.pts+bonus;p.last=Object.assign({},p.last,{t:'res',idx:H.idx,ok:true,none:false,pts:g.pts+bonus,bonus,score:p.score,streak:p.streak})});
  const r=ranked();r.forEach((p,k)=>{if(!p.last)return;p.last.rank=k+1;p.last.total=r.length;const above=r[k-1];p.last.behind=above?{name:above.name,by:above.score-p.score}:undefined});
  players().forEach(p=>p.last&&send(p,p.last));
  refreshWords();toast(`"${w.t}" אושרה${n?' – '+n+(n>1?' שחקנים קיבלו':' שחקן קיבל')+' ניקוד':''}`)};
function hostBoard(){const r=ranked().slice(0,5);
  return `<div class="board"><h1>🏆 טבלת הניקוד</h1>${r.map((p,k)=>`<div class="brow" style="animation-delay:${k*.08}s"><span class="rk">${k+1}</span>${avatarHtml(p.av,'xs')}<span class="nm">${esc(p.name)}</span>${p.streak>=2?`<span class="st">🔥${p.streak}</span>`:''}<span>${p.score}</span></div>`).join('')||'<p class="bigmsg">אין שחקנים</p>'}</div>`}
function hostPodium(){const r=ranked();const pod=(p,c)=>p?`<div class="pod ${c}">${avatarHtml(p.av,'xl')}<div class="nm">${esc(p.name)}</div><div class="sc">${p.score} נק׳</div><div class="blk">${c[1]}</div></div>`:`<div class="pod ${c}"></div>`;
  return `<div class="podium">${pod(r[1],'p2')}${pod(r[0],'p1')}${pod(r[2],'p3')}</div>
  ${r.length>3?`<div class="alist">${r.slice(3,30).map((p,k)=>`<span>${k+4}. ${esc(p.name)} – ${p.score}</span>`).join('')}</div>`:''}
  <div class="endbtns"><button class="btn light" data-act="csv">⬇ הורדת תוצאות</button><button class="btn primary" data-act="again">▶ משחק חוזר</button><button class="btn ghost" data-act="toHome">לרשימת החידונים</button></div>`}

/* ============ PLAYER ============ */
function startPlayer(code){
  let saved={};try{saved=JSON.parse(localStorage.getItem('hidonit.me')||'{}')}catch(e){}
  let pid=sessionStorage.getItem('hidonit.pid');if(!pid){pid=uid()+uid();sessionStorage.setItem('hidonit.pid',pid)}
  P={phase:code?'profile':'code',code:code||'',pid,mq:null,name:saved.name||'',av:Object.assign({bg:Math.floor(Math.random()*AV_BG.length),f:Math.floor(Math.random()*AV_FACE.length)},saved.av||{},{h:0}),score:0,q:null,res:null,lost:false,peer:null,conn:null,picks:[],order:[],sval:0,err:''};
  view='player';render();
}
function renderPlayer(){
  let b='';const q=P.q;
  switch(P.phase){
    case 'code':b=`<div class="center"><div class="logo">חידון-דון<span>✦</span></div><div class="card"><input class="big-in" id="codeIn" inputmode="numeric" maxlength="6" placeholder="קוד משחק" value="${esc(P.code)}" autofocus><button class="btn primary big w100" data-act="pCode" data-enter>המשך</button>${P.err?`<p style="color:#d63031;font-weight:700">${esc(P.err)}</p>`:''}</div><button class="btn ghost" data-act="pHome">→ ליצירת חידון</button></div>`;break;
    case 'profile':b=`<div class="center"><div style="margin-top:24px">${avatarHtml(P.av,'xl')}</div><div class="card">
      <input class="big-in" id="nameIn" maxlength="16" placeholder="השם שלך" value="${esc(P.name)}">
      <div class="optlabel">צבע רקע</div><div class="opts">${AV_BG.map((c,i)=>`<button class="opt ${P.av.bg===i?'on':''}" style="background:${c}" data-act="pAv" data-arg="bg:${i}"></button>`).join('')}</div>
      <div class="optlabel">חיה</div><div class="opts">${AV_FACE.map((f,i)=>`<button class="opt ${P.av.f===i?'on':''}" data-act="pAv" data-arg="f:${i}">${f}</button>`).join('')}</div>
      <button class="btn warn big w100" data-act="pJoin" data-enter>כניסה למשחק!</button>${P.err?`<p style="color:#d63031;font-weight:700">${esc(P.err)}</p>`:''}</div></div>`;break;
    case 'connecting':b=`<div class="center"><div class="spin"></div><h2>מתחבר למשחק ${esc(P.code)}…</h2></div>`;break;
    case 'lobby':b=`<div class="center">${avatarHtml(P.av,'xl')}<h1>${esc(P.name)}</h1><h2>אתם בפנים! 🎉</h2><p>רואים את השם שלכם על המסך?<br>מחכים שהמנחה יתחיל…</p></div>`;break;
    case 'ready':b=`<div class="center"><h2>שאלה ${P.ready.num} מתוך ${P.ready.n}</h2><div class="pqbig">${esc(P.ready.q||'')}</div><div style="font-size:2.4rem">${TYPES[P.ready.type]?TYPES[P.ready.type].icon:'❓'}</div><h2>התכוננו…</h2><div class="spin"></div></div>`;break;
    case 'q':b=playerQ(q);break;
    case 'got':b=`<div class="center"><div class="spin"></div><h1>התשובה נקלטה!</h1><p>מחכים לשאר השחקנים…</p></div>`;break;
    case 'res':{const r=P.res;
      if(r.poll)b=`<div class="center"><div class="resbig">${r.answered?'🗳️':'⏰'}</div><h1>${r.answered?'תודה!':'לא נשלחה תשובה'}</h1><p>הסתכלו על התוצאות במסך</p></div>`;
      else b=`<div class="center"><div class="resbig">${r.ok?'✅':r.none?'⏰':'❌'}</div><h1>${r.ok?'נכון!':r.none?'נגמר הזמן':'לא נכון'}</h1>
        ${r.streak>=2?`<div>🔥 רצף של ${r.streak}${r.bonus?` (+${r.bonus} בונוס)`:''}</div>`:''}<div class="respill">+${r.pts}</div>${r.km!=null?`<div>📍 המרחק שלכם: <b>${fmtKm(r.km)}</b></div>`:''}
        <p>אתם במקום <b>${r.rank}</b> מתוך ${r.total}${r.behind?`<br>${r.behind.by} נקודות אחרי ${esc(r.behind.name)}`:r.rank===1?'<br>👑 בראש הטבלה!':''}</p></div>`;
      break}
    case 'slide':b=P.slide&&P.slide.title?`<div class="center">${P.slide.big?'<div class="optlabel" style="color:#fff">הנושא הבא</div>':''}<div class="pqbig">${esc(P.slide.title)}</div><div>👀 הסתכלו על המסך</div></div>`:`<div class="center"><div class="resbig">👀</div><h1>הסתכלו על המסך</h1></div>`;break;
    case 'wait':b=`<div class="center"><div class="spin"></div><h2>מחכים לשאלה הבאה…</h2></div>`;break;
    case 'end':{const e=P.end;b=`<div class="center"><div class="resbig">${e.rank===1?'🏆':e.rank===2?'🥈':e.rank===3?'🥉':'🎉'}</div><h1>מקום ${e.rank} מתוך ${e.total}</h1><div class="respill">${e.score} נק׳</div><p>${e.correct} תשובות נכונות מתוך ${e.qn}</p></div>`;break}
    case 'err':b=`<div class="center"><div class="resbig">😕</div><h2>${esc(P.err)}</h2><button class="btn light" data-act="pRestart">${P.over?'משחק אחר':'ניסיון חוזר'}</button></div>`;break;
  }
  const bg=P.phase==='res'&&P.res&&!P.res.poll?(P.res.ok?'res-ok':P.res.none?'res-n':'res-no'):'';
  const showTop=!['code','profile','connecting','err'].includes(P.phase);
  app.innerHTML=`<div class="player ${bg}">${showTop?`<div class="ptop">${avatarHtml(P.av,'xs')}<span>${esc(P.name)}</span><span class="pscore">${P.score}</span></div>`:''}<div class="pbody">${b}</div>${P.lost&&showTop?'<div class="lost">החיבור נותק – מתחבר מחדש…</div>':''}</div>`;
  if(P.phase==='q')startPTimer();
}
function playerQ(q){
  let h=`<div class="ptime"><div id="ptb" style="width:100%"></div></div><div class="pq">${esc(q.q)}</div>`;
  if(['quiz','poll','tf'].includes(q.type)){const n=q.choices.length;
    h+=`<div class="ptiles ${n===2?'n2':''}">${q.choices.map((t,k)=>{const c=q.type==='tf'?(k===0?1:0):k;return `<button class="ptile c${c} ${P.picks.includes(k)?'sel':''}" data-act="pPick" data-arg="${k}"><span>${esc(t)}</span></button>`}).join('')}</div>`;
    if(q.multi)h+=`<p style="text-align:center;margin:8px 0 4px">אפשר לבחור כמה תשובות</p><button class="btn warn big w100" data-act="pMulti" ${P.picks.length?'':'disabled'}>שליחה</button>`;
  }
  if(q.type==='slider')h+=`<div class="center" style="justify-content:flex-start;gap:8px"><div class="sval"><span id="sval">${P.sval}</span> <small>${esc(q.unit||'')}</small></div>
    <input type="range" class="prange" min="${q.min}" max="${q.max}" step="${q.step}" value="${P.sval}" data-in="pSlide">
    <div class="sends" style="width:100%;margin:0"><span>${q.min}</span><span>${q.max}</span></div>
    <div class="pm"><button class="btn light" data-act="pStep" data-arg="-1">−</button><button class="btn light" data-act="pStep" data-arg="1">+</button></div>
    <button class="btn warn big w100" data-act="pSlider" data-enter>שליחה</button></div>`;
  if(q.type==='zoom'&&safeImg(q.img))h+=`<img class="pcrop" src="${esc(q.img)}" alt="">`;
  if(q.type==='map')h+=`<div class="pmapwrap">${mapHtml(q.map,'pmap',P.mpt?`<span class="mpin cor" id="ppin" style="left:${P.mpt[0]*100}%;top:${P.mpt[1]*100}%">📍</span>`:'','pMapTap','pl'+P.q.idx)}</div>
    <p class="phint">🔍 הגדלה בשתי אצבעות (או בגלגלת) · גרירה להזזה · הקשה לנעיצה</p>
    <button class="btn warn big w100" id="pmapSend" data-act="pMapSend" ${P.mpt?'':'disabled'}>${P.mpt?'שליחה':'הקישו על המפה כדי לנעוץ'}</button>`;
  if(q.type==='song')h+=`<div class="psong">🎵 הקשיבו לשיר במסך הראשי…</div>`;
  if(q.type==='type'||q.type==='cloud'||q.type==='zoom'||q.type==='song')h+=`<div class="center" style="justify-content:flex-start"><input class="pinput" id="txtIn" maxlength="30" placeholder="${q.type==='cloud'?'מילה או ביטוי קצר':'הקלידו כאן את התשובה'}" autocomplete="off"><button class="btn warn big w100" data-act="pText" data-enter>שליחה</button></div>`;
  if(q.type==='puzzle')h+=`<div class="porder">${P.order.map((it,j)=>`<div class="c${it.i%6}"><span>${esc(it.t)}</span><button data-act="pMove" data-arg="${j}:-1" ${j===0?'disabled style="opacity:.3"':''}>▲</button><button data-act="pMove" data-arg="${j}:1" ${j===P.order.length-1?'disabled style="opacity:.3"':''}>▼</button></div>`).join('')}</div><button class="btn warn big w100" data-act="pPuzzle">שליחה</button>`;
  return h;
}
let pTimer=null;
function startPTimer(){clearInterval(pTimer);const q=P.q;if(!q)return;const end=P.qAt+q.remain*1000;pTimer=setInterval(()=>{const el=document.getElementById('ptb');if(!el||P.phase!=='q'){clearInterval(pTimer);return}el.style.width=Math.max(0,(end-Date.now())/(q.time*1000)*100)+'%'},250)}
function pSend(v){if(!P.mq||!P.mq.connected){toast('אין חיבור כרגע – מנסה שוב…');return}pRaw({t:'ans',idx:P.q.idx,v});if(navigator.vibrate)navigator.vibrate(30);P.phase='got';render()}
function pRaw(m){m.pid=P.pid;try{P.mq.publish(P.base+'/up',JSON.stringify(m),{qos:1})}catch(e){}}
function pStop(){clearInterval(P.hbI);clearTimeout(P.joinT);try{P.mq&&P.mq.end(true)}catch(e){}P.mq=null}
A.pHome=()=>{history.replaceState(null,'',location.pathname);view='home';render()};
A.pCode=()=>{const v=(document.getElementById('codeIn').value||'').replace(/\D/g,'');if(v.length!==6){P.err='הקוד צריך להיות 6 ספרות';render();return}P.code=v;P.err='';P.phase='profile';render()};
A.pAv=a=>{const nameEl=document.getElementById('nameIn');if(nameEl)P.name=nameEl.value;const [k,v]=a.split(':');P.av[k]=+v;render()};
A.pJoin=()=>{const n=(document.getElementById('nameIn').value||'').trim();if(!n){P.err='בחרו כינוי';render();return}P.name=n.slice(0,16);P.err='';try{localStorage.setItem('hidonit.me',JSON.stringify({name:P.name,av:P.av}))}catch(e){}P.phase='connecting';render();pConnect()};
A.pRestart=()=>{pStop();if(P.over)startPlayer('');else{P.phase=P.retryName?'profile':'code';P.err=P.retryName?P.err:'';if(!P.retryName)P.err='';render()}};
A.pPick=k=>{k=+k;if(P.q.multi){P.picks=P.picks.includes(k)?P.picks.filter(x=>x!==k):[...P.picks,k];render()}else pSend(k)};
A.pMulti=()=>{if(P.picks.length)pSend(P.picks.slice())};
I.pSlide=el=>{P.sval=+el.value;document.getElementById('sval').textContent=P.sval};
A.pStep=d=>{const q=P.q;P.sval=Math.max(q.min,Math.min(q.max,Math.round((P.sval+(+d)*q.step)*1e6)/1e6));render()};
A.pSlider=()=>pSend(P.sval);
A.pMapTap=(f,v)=>{P.mpt=f;const box=v.querySelector('.mzi');let pin=document.getElementById('ppin');if(!pin){box.insertAdjacentHTML('beforeend','<span class="mpin cor" id="ppin">📍</span>');pin=document.getElementById('ppin')}pin.style.left=f[0]*100+'%';pin.style.top=f[1]*100+'%';const b=document.getElementById('pmapSend');if(b){b.disabled=false;b.textContent='שליחה'}};
A.pMapSend=()=>{if(!P.mpt||!P.q)return;pSend(fromFrac(P.q.map,P.mpt).map(v=>Math.round(v*10000)/10000))};
A.pText=()=>{const v=(document.getElementById('txtIn').value||'').trim();if(!v){toast('כתבו תשובה');return}pSend(v.slice(0,30))};
A.pMove=a=>{const [j,d]=a.split(':').map(Number);const k=j+d;if(k<0||k>=P.order.length)return;[P.order[j],P.order[k]]=[P.order[k],P.order[j]];render()};
A.pPuzzle=()=>pSend(P.order.map(x=>x.i));
function pConnect(){
  if(typeof mqtt==='undefined'){P.phase='err';P.err='רכיב החיבור לא נטען. בדקו את האינטרנט ורעננו.';render();return}
  pStop();
  const idx=(+P.code[0]-1)%2;P.base=TOPIC+P.code;P.joined=false;P.over=false;
  let c;try{c=mqtt.connect(BROKERS[idx<0?0:idx],{clientId:'hp_'+uid(),clean:true,connectTimeout:8000,reconnectPeriod:2000,keepalive:30})}catch(e){P.phase='err';P.err='בעיית חיבור. נסו שוב.';render();return}
  P.mq=c;
  P.joinT=setTimeout(()=>{if(!P.joined&&P.phase==='connecting'){pStop();P.phase='err';P.err=c.connected?'לא נמצא משחק פעיל עם הקוד '+P.code:'אין חיבור לשרת המשחק. בדקו את האינטרנט ונסו שוב.';P.retryName=0;render()}},12000);
  c.on('connect',()=>{c.subscribe([P.base+'/dn/'+P.pid,P.base+'/all'],{qos:1},()=>pRaw({t:'join',name:P.name,av:P.av}));if(P.lost){P.lost=false;render()}});
  c.on('offline',()=>{if(P.joined&&!P.over){P.lost=true;render()}});
  c.on('error',()=>{});
  c.on('message',(t,b)=>{let d;try{d=JSON.parse(b.toString())}catch(e){return}
    if(d.t==='hb'){P.lastHb=Date.now();return}
    if(d.t==='rejoin'){pRaw({t:'join',name:P.name,av:P.av});return}
    try{pOnMsg(d)}catch(e){console.error(e)}});
  P.hbI=setInterval(()=>{if(c.connected&&P.joined)pRaw({t:'hb'});const lost=P.joined&&!P.over&&(!c.connected||(P.lastHb&&Date.now()-P.lastHb>20000));if(lost!==!!P.lost){P.lost=lost;render()}},5000);
}
function pOnMsg(d){
  if(!d||typeof d!=='object')return;
  switch(d.t){
    case 'welcome':P.joined=true;P.lost=false;P.lastHb=Date.now();clearTimeout(P.joinT);P.score=d.score|0;if(P.phase==='connecting')P.phase='lobby';break;
    case 'err':P.phase='err';P.err=String(d.m||'שגיאה');P.over=!!d.over||/הוציא/.test(P.err);P.retryName=!!d.retry;P.joined=d.retry?false:P.joined;if(P.over||d.retry)pStop();if(d.over)P.joined=false;break;
    case 'lobby':P.phase='lobby';break;
    case 'ready':P.phase='ready';P.ready=d;break;
    case 'q':P.q=d;P.qAt=Date.now();P.picks=[];
      if(d.type==='slider'){const st=d.step||1;P.sval=Math.round(((d.min+d.max)/2-d.min)/st)*st+d.min;P.sval=Math.round(P.sval*1e6)/1e6}
      if(d.type==='puzzle')P.order=(d.items||[]).slice();
      if(d.type==='map'){P.mpt=null}
      P.phase='q';if(navigator.vibrate)navigator.vibrate(20);break;
    case 'got':P.phase='got';break;
    case 'res':P.res=d;P.score=d.score|0;P.phase='res';if(navigator.vibrate)navigator.vibrate(d.ok?[40,40,40]:120);break;
    case 'slide':P.phase='slide';P.slide=d;break;
    case 'wait':P.phase='wait';break;
    case 'end':P.end=d;P.score=d.score|0;P.phase='end';break;
  }
  render();
}

/* ============ start ============ */
const urlCode=(new URLSearchParams(location.search).get('code')||'').replace(/\D/g,'');
if(urlCode.length===6)startPlayer(urlCode);else render();
window.addEventListener('beforeunload',e=>{if(view==='host'&&H&&H.phase!=='lobby'&&H.phase!=='end'){e.preventDefault();e.returnValue=''}});
