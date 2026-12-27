// Así nació: el ascensor. render(t) determinista. Mundo A = hueco y cabina (metros); mundo B = edificios (metros, escala real).
import * as THREE from 'three';
import { makeOutline } from './outline.js';
import { clamp, lerp, seg, ss, eo, eio, monotone } from '/core/lib.js';
THREE.ColorManagement.enabled = false;
const W = 1080, H = 1920, PR = 2, G = 9.81;
const PAL = { paper:'#F3F0EA', neutral:'#DDD8CF', dark:'#C6BFB3', ink:'#25282D', energy:'#E6B94F', trans:'#79B09F', ctrl:'#8A97D4', accent:'#E8472A' };
window.DUR = 20;
const DROP = .08, CUT1 = .25, LOCK = 5, CUT2 = LOCK - Math.sqrt(2*DROP/G), CUT3 = 9.5, SEAT = 11.2;   // SEAT-CUT3 = 1,7 s para 0,128 s reales: 1/13

const renderer = new THREE.WebGLRenderer({ antialias:false, preserveDrawingBuffer:true });
renderer.setPixelRatio(PR); renderer.setSize(W, H); renderer.setClearColor(new THREE.Color(PAL.paper), 1); renderer.localClippingEnabled = true;
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24, W/H, 1, 200);
const LIGHT = new THREE.Vector3(-.5, .8, .75).normalize(), Ld = { value:new THREE.Vector3() };

const VS = `#include <clipping_planes_pars_vertex>
varying vec3 vN, vW; void main(){ vN = normalize(normalMatrix*normal); vec4 wp = modelMatrix*vec4(position,1.); vW = wp.xyz;
vec4 mvPosition = viewMatrix*wp; gl_Position = projectionMatrix*mvPosition;
#include <clipping_planes_vertex>
}`;
const FS = `#include <clipping_planes_pars_fragment>
uniform vec3 colA, colB, Ld, O; uniform float R, wet, cut, hs, zc; varying vec3 vN, vW;
void main(){
#include <clipping_planes_fragment>
float dd = distance(vW,O), k = 1.-smoothstep(R-wet*.1,R+wet*.1,dd), rim = smoothstep(R-wet,R-wet*.08,dd)*k;
vec3 col = mix(mix(colA,colB,k), min(colB*1.1+.1,vec3(1.)), rim*.55); vec3 n = normalize(vN);
if(!gl_FrontFacing){ if(cut>.5){ vec3 rd = normalize(vW-cameraPosition); vec3 p = cameraPosition+rd*((zc-cameraPosition.z)/rd.z);
 float hu=(p.x+p.y)/hs, hw=max(fwidth(hu),.02); float f = abs(fract(hu)-.5); gl_FragColor = vec4(mix(mix(col,vec3(1.),.18), col*.55, (1.-smoothstep(.15-hw*.7,.15+hw*.7,f))*.8),1.); return; } n = -n; }
float d = dot(n,Ld); vec3 sh = col*vec3(.80,.80,.86)*mix(.9,1.,smoothstep(-.55,-.05,d));
gl_FragColor = vec4(mix(sh,col,smoothstep(.02,.30,d)),1.); }`;
const dye = {}, parts = [];
const dg = (g, a, b) => dye[g] ??= { colA:{value:new THREE.Color(a)}, colB:{value:new THREE.Color(b ?? a)}, O:{value:new THREE.Vector3()}, R:{value:-1}, wet:{value:.18} };
const cutP = new THREE.Plane(new THREE.Vector3(0,0,-1), 99), cutZ = { value:99 }, cityP = new THREE.Plane(new THREE.Vector3(0,0,-1), 0), cityZ = { value:0 }, cityH = { value:5 }, limP = new THREE.Plane(new THREE.Vector3(0,1,0), 1e5);   // limP: borde inferior del dibujo, deja limpia la zona de subtítulos
function mat(g, c) {   // c: '' | 'A' carcasa | 'B' edificios
  const pl = c === 'A' ? cutP : cityP;
  return new THREE.ShaderMaterial({ uniforms:{ ...dye[g], Ld, cut:{value:c?1:0}, hs:c==='B'?cityH:{value:.04}, zc:c==='B'?cityZ:cutZ }, vertexShader:VS, fragmentShader:FS, side:THREE.DoubleSide, clipping:true, clippingPlanes:c?[pl,limP]:[limP] });
}
const nMat = { '':new THREE.MeshNormalMaterial({side:2,clippingPlanes:[limP]}), A:new THREE.MeshNormalMaterial({side:2,clippingPlanes:[cutP,limP]}), B:new THREE.MeshNormalMaterial({side:2,clippingPlanes:[cityP,limP]}) };
dg('n',PAL.neutral); dg('man','#A89F93'); dg('rope',PAL.accent,PAL.trans); dg('lever',PAL.neutral,PAL.trans); dg('pawl',PAL.neutral,PAL.accent); dg('spring',PAL.neutral,PAL.energy); dg('rack',PAL.neutral,PAL.ctrl); dg('core',PAL.trans); dg('cab',PAL.accent);
function add(parent, geo, g, p=[0,0,0], c='') { const m = new THREE.Mesh(geo, mat(g,c)); m.position.set(...p); m.userData.nm = nMat[c]; parent.add(m); parts.push(m); return m; }
const box = (w,h,d) => new THREE.BoxGeometry(w,h,d), cyl = (r,h,r2=r,n=40) => new THREE.CylinderGeometry(r2,r,h,n);
const extr = (pts,d) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p=>new THREE.Vector2(...p))),{depth:d,bevelEnabled:false}); g.translate(0,0,-d/2); return g; };
const grp = p => { const g = new THREE.Group(); p.add(g); return g; };

// ── hueco: rieles, cremalleras, pisos
const A = grp(scene), shaft = grp(A), racks = grp(A), floors = grp(A), PITCH = .12, Y0 = -18, Y1 = 16;
for (const s of [-1,1]) {
  add(shaft, box(.15,Y1-Y0,.16), 'n', [s*1.085,(Y0+Y1)/2,0]);
  const a = [], root = 1.012, tip = .925;            // diente de gancho: cara superior casi plana, punta hacia arriba
  a.push([root,Y0]); for (let y=Y0; y<Y1-.01; y+=PITCH) a.push([root,y+.012],[tip,y+PITCH-.012],[tip,y+PITCH+.006],[root,y+PITCH-.012]); a.push([root+.02,Y1],[root+.02,Y0]);
  add(racks, extr(a.map(([x,y])=>[s*x,y]), .1), 'rack');
}
for (let y=-18.8; y<16; y+=3.4) add(floors, box(2.9,.22,.5),'n',[0,y,-1.15]);
// ── cabina: raíz común; cabO = cabina abierta sin freno (inicio y final), cabB = plataforma de 1854 con freno
const car = grp(A), cabO = grp(car), cabB = grp(car);
add(cabO, box(1.8,.12,1.2),'n',[0,.06,0]); add(cabO, box(1.8,.07,1.2),'n',[0,2.42,0]); add(cabO, box(1.8,.16,.2),'n',[0,2.54,0]); add(cabO, cyl(.06,.12),'n',[0,2.68,0]);
for (const s of [-1,1]) { for (const z of [-.55,.55]) add(cabO, box(.07,2.27,.07),'n',[s*.86,1.25,z]); add(cabO, box(.045,.05,1.04),'n',[s*.86,1.0,0]); }
add(cabO, box(1.65,.05,.045),'n',[0,1.0,-.55]); add(cabO, box(1.65,.05,.045),'n',[0,.56,-.55]);
add(cabB, box(1.74,.12,1.2), 'n', [0,.06,0]);
for (const s of [-1,1]) for (const z of [-.17,.17]) add(cabB, box(.08,2.56,.07), 'n', [s*.6,1.4,z]);
{ const y0=2.62,y1=3.5,w=.88,d=.17,th=.045;
  add(cabB, box(2*w,th,2*d),'n',[0,y1-th/2,0],'A'); for (const s of [-1,1]) add(cabB, box(th,y1-y0-th,2*d),'n',[s*(w-th/2),(y0+y1-th)/2,0],'A');
  add(cabB, box(2*w,y1-y0,th),'n',[0,(y0+y1)/2,-d-th/2],'A'); add(cabB, box(2*w,y1-y0,th),'n',[0,(y0+y1)/2,d+th/2],'A'); }
const mech = grp(cabB), rod = grp(mech), YT=2.47, PIV=[.72,2.8], ARM=.72, TRAVEL=.18;
add(rod, cyl(.03,1.22),'lever',[0,3.2,0]); add(rod, cyl(.16,.035),'lever',[0,2.95,0]); add(rod, cyl(.05,.18),'lever',[0,2.8,0]).rotation.x = Math.PI/2; add(rod, cyl(.06,.1),'lever',[0,3.8,0]);
const levers = [-1,1].map(s => { const g = grp(mech); g.position.set(s*PIV[0],PIV[1],0);
  add(g, extr([[.0,.06],[-s*ARM,.04],[-s*ARM,-.04],[-s*.06,-.06],[-s*.045,-.3],[s*.045,-.3],[s*.06,.02]],.05),'lever',[0,0,s*.03]);
  add(g, cyl(.055,.16),'lever').rotation.x = Math.PI/2;
  // la traba se dibuja ya trabada (coordenadas de cabina) y se gira hacia atrás hasta la posición abierta
  const TH = Math.asin(TRAVEL/ARM), pts = [[.985,YT-.0125],[.985,YT+.018],[.925,YT+.062],[.83,YT+.1],[.74,YT+.1],[.735,YT-.045],[.90,YT-.045],[.917,YT+.0015]].map(([x,y]) => { const a=x-PIV[0], b=y-PIV[1], c=Math.cos(-TH), d=Math.sin(-TH); return [s*(a*c-b*d), a*d+b*c]; });
  add(g, extr(pts,.12),'pawl'); return { g, s }; });
const spring = add(mech, box(.1,.1,.1),'spring');
function springGeo(y0,y1) { const N=6.5, c = new (class extends THREE.Curve { getPoint(u,o=new THREE.Vector3()){ const a=u*N*2*Math.PI; return o.set(.125*Math.cos(a),lerp(y0+.022,y1-.022,u),.125*Math.sin(a)); } })(); return new THREE.TubeGeometry(c,260,.021,12,false); }
// cable en dos tramos con puntas deshilachadas
const ropeLo = add(car, cyl(.022,1),'rope'), ropeUp = add(A, cyl(.022,1),'rope');
const fray = (p,dir) => { const g=grp(p); for (let i=0;i<5;i++) { const h=grp(g), a=i*1.257; h.rotation.set(.38*Math.cos(a),0,.38*Math.sin(a)+.05*dir); add(h,cyl(.009,.13,.003,10),'rope',[0,.065,0]); } g.rotation.z = dir>0?0:Math.PI; return g; };
const frLo = fray(car,1), frUp = fray(A,-1);
// ── maniquí neutro con galera
const man = grp(car), arms = [], hat = grp(man); { const y=.12;
  for (const s of [-1,1]) { add(man,cyl(.065,.82,.085),'man',[s*.1,y+.41,0]); const g=grp(man); g.position.set(s*.235,y+1.42,0); add(g,cyl(.045,.62,.055),'man',[0,-.3,0]); arms.push({g,s}); }
  add(man,cyl(.17,.66,.23),'man',[0,y+1.13,0]); add(man,new THREE.SphereGeometry(.125,32,24),'man',[0,y+1.62,0]); add(hat,cyl(.19,.02),'man',[0,y+1.7,0]); add(hat,cyl(.12,.2,.125),'man',[0,y+1.8,0]); }

// ── edificios en corte, alturas reales (metros)
const B = grp(scene), TOW = [ {h:24,w:23,x:-276,l:['24 m','1857'],n:5,tiers:[[1,1]]}, {h:42,w:42,x:-124,l:['42 m','1885'],n:10,tiers:[[1,1]]}, {h:381,w:92,x:48,l:['381 m','Empire State','1931'],n:34,tiers:[[.24,1],[.8,.68],[1,.4]]}, {h:828,w:112,x:252,l:['828 m','Burj Khalifa','2010'],n:60,tiers:[[.3,1],[.52,.78],[.72,.56],[.88,.36],[1,.14]]}, {h:200,w:62,x:4000,n:40,tiers:[[1,1]]} ];
for (const T of TOW) { const g = T.g = grp(B); g.position.x = T.x; const th = T.w*.05; let y0 = 0;
  for (const [f,k] of T.tiers) { const y1=T.h*f, w=T.w*k, h=y1-y0;
    for (const s of [-1,1]) add(g, box(th,h,w),'n',[s*(w-th)/2,y0+h/2,0],'B'); add(g, box(w,h,th),'n',[0,y0+h/2,-w/2+th/2],'B'); add(g, box(w,th*.8,w),'n',[0,y1-th*.4,0],'B');
    const fh=T.h/T.n; for (let y=Math.ceil(y0/fh+.01)*fh; y<y1-fh*.5; y+=fh) if (k>.2) add(g, box(w-2*th,Math.min(fh*.16,th*.6),w*.9),'n',[0,y,0],'B');
    y0=y1; }
  const cw = T.w*.085; add(g, box(cw,T.h*.965,cw),'core',[0,T.h*.4825,cw*.3]); T.cab = add(g, box(cw*2.1,cw*3,cw*2),'cab',[0,cw*2,cw*1.1]); }
const ground = add(B, box(3400,8,260),'n',[0,-4,0],'B');

// ── planos
const outline = makeOutline(renderer, scene, camera, W*PR, H*PR, PAL, parts);
export const SHOTS = [['fall',0],['y1854',2.35],['lock',4.3],['lock2',5.7],['sect',6.95],['slow',8.8],['seat',10.55],['b1857',12.1],['city',13.4],['tower',16.45],['loop',18.2]];
const shotAt = t => { let i=0; while (i<SHOTS.length-1 && t>=SHOTS[i+1][1]-1e-6) i++; return i; };
const FOC = H/(2*Math.tan(12*Math.PI/180)), BASE = 1285;   // px por metro = FOC/dist; BASE = borde inferior del dibujo
function setCam(az,el,d,x,y,z,near,far,sx=0,sy=0){ az*=Math.PI/180; el*=Math.PI/180; camera.near=near; camera.far=far; camera.position.set(x+d*Math.cos(el)*Math.sin(az),y+d*Math.sin(el),z+d*Math.cos(el)*Math.cos(az)); camera.lookAt(x,y,z); camera.setViewOffset(W,H,sx,sy,W,H); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert(); Ld.value.copy(LIGHT).transformDirection(camera.matrixWorldInverse); }
const yAt = px => { const a=new THREE.Vector3(0,1-2*px/H,.5).unproject(camera).sub(camera.position); return camera.position.y - a.y*camera.position.z/a.z; };
const front = (g,t,t0,dur,Rm,o) => { dye[g].R.value = t<t0 ? -1 : t>t0+dur ? 1e5 : Rm*eo(seg(t,t0,t0+dur)); if (o) dye[g].O.value.set(...o); };
const shake = (t,t0,a,k=8,f=62) => t<t0 ? [0,0] : [a*.55*Math.exp(-(t-t0)*k)*Math.sin((t-t0)*f*1.27+.6)*seg(t,t0,t0+.02), a*Math.exp(-(t-t0)*k)*Math.cos((t-t0)*f)];
// inicio: u = tiempo de la caída; frena, se detiene y rebobina
const uk = monotone([[1.4,1.4],[1.55,1.55],[1.8,1.68],[1.86,1.68],[2.33,.1]]), uAt = t => t<1.4 ? t : t<1.55 ? t : uk(t);
const yFall = u => u<CUT1 ? .25*u : .25*CUT1+.25*(u-CUT1)-.5*G*(u-CUT1)**2;
function camLoop(t,u) {      // t<0 = final del video: misma cámara, misma velocidad; el último cuadro continúa en el primero
  const hit = t>CUT1 ? 1-Math.exp(-(t-CUT1)*16) : 0, w = t>1.8 ? 1-ss(seg(t,1.86,2.3)) : 1, [sx,sy] = shake(t,CUT1,46), [qx,qy] = t>.4&&t<1.7 ? [5*Math.sin(t*71),7*Math.sin(t*57+1)] : [0,0];
  setCam(-16+1.5*t, 2, 21-.5*t-2.3*hit*w, 0, 1.55+yFall(u-.075*seg(u,CUT1,CUT1+.3)), 0, 5, 70, sx+qx, sy+qy);
}
function state(t) {
  const id = SHOTS[shotAt(t)][0], is = (...a) => a.includes(id), t0 = SHOTS[shotAt(t)][1], t1 = SHOTS[shotAt(t)+1]?.[1] ?? 20, u = seg(t,t0,t1), us = ss(u);
  const city = is('b1857','city','tower'), O = is('fall','loop'); A.visible=!city; B.visible=city; cabO.visible=O; cabB.visible=!O; racks.visible=!O; floors.visible=O;
  let y=0, k=0, gap=0, sep=0, uf=0, lift=0;
  if (O) { uf = id==='loop' ? t-20 : uAt(t); y=yFall(uf); gap=uf>CUT1?1:0; sep=(uf-CUT1)*3.2+.05; lift=ss(seg(uf,CUT1+.05,CUT1+.75)); }
  if (is('y1854')) y=.05*(t-4.3);
  if (is('lock','lock2')) { y=-Math.min(DROP,.5*G*Math.max(0,t-CUT2)**2); gap=t>CUT2?1:0; sep=1.1*eo(seg(t,CUT2,CUT2+.4)); k=ss(seg(t,CUT2,CUT2+.05)); }
  if (is('slow','seat')) { y=-DROP*seg(t,CUT3,SEAT)**2; gap=t>CUT3?1:0; sep=.45*eo(seg(t,CUT3,SEAT)); k=ss(seg(t,CUT3,CUT3+.6)); }
  if (gap&&!O) k=Math.min(k,clamp((.095-.906*(DROP+y))/.079));   // la traba resbala por el flanco del diente de arriba
  racks.position.y=((YT-DROP-.006-Y0)%PITCH+PITCH)%PITCH;         // al caer DROP, el diente queda justo bajo la traba
  car.position.y=y; car.rotation.z = O&&gap ? -.05*Math.sin(Math.min(1.6,(uf-CUT1)*1.5)) : 0;
  const hop = t>LOCK&&is('lock') ? .05*Math.sin(Math.PI*seg(t,LOCK,LOCK+.28)) : 0;
  man.visible = is('fall','loop','y1854','lock'); man.position.y = .1*lift+hop*.4; hat.position.y=.26*lift+hop; hat.rotation.z=.25*lift; for (const a of arms) a.g.rotation.z = a.s*(.12+1.75*lift+hop*6);
  const th=Math.asin(TRAVEL/ARM)*k; rod.position.y=-TRAVEL*k; for (const L of levers) L.g.rotation.z=L.s*th;
  spring.geometry.dispose(); spring.geometry=springGeo(2.968-TRAVEL*k,3.455);
  const ty = O ? 2.7 : 3.82-TRAVEL*k, cy = O ? 3.27 : is('sect','slow','seat') ? 4.4 : 4.06, low = y+cy, up = gap ? low-y+(O?yFall(CUT1):0)+sep : low;
  ropeLo.scale.y=cy-ty; ropeLo.position.set(0,(cy+ty)/2,0); ropeUp.scale.y=34-up; ropeUp.position.set(0,(34+up)/2,0); frLo.visible=frUp.visible=!!gap; frLo.position.set(0,cy-.01,0); frUp.position.set(0,up+.01,0);
  // color por sistema
  dye.rope.R.value = O ? -1 : 1e5;
  if (is('y1854','lock','lock2')) { dye.lever.R.value=dye.spring.R.value=-1; front('rack',t,2.8,1.2,16,[0,2.4,0]); front('pawl',t,LOCK-.1,.1,2,[0,2.5,0]); }
  else { dye.rack.R.value=1e5; front('lever',t,7.15,.8,2,[0,3.8,0]); front('spring',t,7.4,.6,.7,[0,3.45,0]); front('pawl',t,7.85,.4,1.2,[0,2.6,0]); }
  const open = is('sect','slow','seat') ? (id==='sect'?ss(seg(t,6.95,7.4)):1) : 0; cutZ.value=lerp(.165,0,open); cutP.constant=open>0?cutZ.value:99;
  // cámara
  let lim = BASE;
  if (O) { camLoop(id==='loop'?t-20:t, uf); lim=0; }
  else if (id==='y1854') setCam(lerp(-24,-13,us),4,lerp(24.5,23.2,us),0,1.62,0,6,60);
  else if (id==='lock') { const s=shake(t,LOCK,40,9,64); setCam(lerp(13,10,us),4,20.6-.9*(t>LOCK?1-Math.exp(-(t-LOCK)*14):0),0,1.4,0,5,60,...s); }
  else if (id==='lock2') { const s=shake(t,5.7,14,9); setCam(lerp(-20,-12,us),5,lerp(6.4,5.7,us),.86,2.42,0,1.5,30,...s); }
  else if (id==='sect') setCam(0,lerp(3,1,us),lerp(10.6,9.9,us),0,2.42,0,2.5,40);
  else if (id==='slow') setCam(lerp(-7,-3,us),2.5,lerp(7.2,6.5,us),.43,2.62,0,1.8,30);
  else if (id==='seat') setCam(lerp(8,3,us),3,lerp(2.32,2.05,us),.885,2.335,0,.6,12);
  else if (id==='b1857') setCam(lerp(-15,-9,us),4,lerp(168,158,us),-276,302/FOC*lerp(168,158,us),0,40,1200);
  else if (id==='city') { const w=eio(seg(t,13.4,14.65)), d=158*Math.pow(4500/158,w), X=-276+276*ss(clamp((w-.35)/.65))*d/4500; setCam(lerp(-9,-3,w),lerp(4,1.2,w),d,X,302/FOC*d,0,d*.3,d*3+900); }
  else if (id==='tower') setCam(lerp(-13,-7,us),2,lerp(590,560,us),4000,147,0,150,2500);
  limP.constant = lim ? -yAt(lim) : 1e5; if (id==='tower') limP.constant=-(147-(BASE-960)*575/FOC);
  // ciudad
  if (city) { const d=camera.position.z; cityH.value=clamp(d/110,1.4,26); const h=clamp(d*.006,.9,24); ground.scale.y=h/8; ground.position.y=-h/2; ground.position.x = id==='tower'?4000:0;
    TOW.forEach((T,i)=>{ const g0=[0,13.65,13.85,14.15,0][i], g=i&&i<4?eo(seg(t,g0,g0+[0,.3,.45,.65][i])):1; T.g.visible=(id==='tower')===(i===4)&&g>0&&!(id==='b1857'&&i>0); T.g.scale.y=Math.max(.001,g); T.u=g; T.cab.position.y=T.h*(i===4?lerp(.66,.88,us):id==='b1857'?lerp(.12,.55,u):.55+.33*ss(seg(t,15.2,16.35))); if (i===0&&id==='city') T.cab.position.y=T.h*.55; }); }
  return { id,y,k,t };
}
// ── textos
const ov=document.getElementById('ov'), svg=document.getElementById('lines');
const pr = (x,y,z=0) => { const v=new THREE.Vector3(x,y,z).project(camera); return [(v.x+1)/2*W,(1-v.y)/2*H]; };
export const SUBS = [[2.45,4.9,'Elisha Otis se subió<br>y mandó cortarlo:'],[4.9,6.95,'cayó apenas<br>unos centímetros.'],[7.0,9.12,'El cable tenso<br>separa dos trabas.'],[9.12,12.05,'Si se corta, un resorte<br>las clava en los rieles.'],[12.15,13.35,'Subir dejó de dar miedo.'],[13.35,16.45,'Y con el acero,<br>llegaron los rascacielos.']];
window.SUBS=SUBS;
function overlay(t,S) {
  const o=[], L=[], is=(...a)=>a.includes(S.id);
  const div=(id,c,y,h,st='')=>o.push(`<div id="${id}" class="${c}" style="top:${y}px;${st}">${h}</div>`);
  const line=(p,q)=>L.push(`<path d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}" stroke="#F3F0EA" stroke-width="10"/><path d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}" stroke="#25282D" stroke-width="3.2"/><circle cx="${p[0]}" cy="${p[1]}" r="9" fill="#25282D"/>`);
  const lab=(id,t0,h,st,y,ends)=>{ if (t<t0) return; const u=eo(seg(t,t0,t0+.22)); for (const [p,q] of ends) line(p,[lerp(p[0],q[0],u),lerp(p[1],q[1],u)]); if (u>.35) div(id,'lab',y,h,st); };
  // chispazo gráfico en el punto de corte
  for (const [c,x,y,R] of [[CUT1,0,3.29+yFall(CUT1),1],[CUT2,0,4.07,.8]]) if (t>=c&&t<c+.17&&is('fall','lock')) { const p=pr(x,y), k=eo(seg(t,c-.03,c+.17)); for (let i=0;i<10;i++) { const a=i*.628+.31, r0=(26+62*k)*R, r1=r0+(52*(1-k)+8)*R; L.push(`<path d="M${p[0]+r0*Math.cos(a)} ${p[1]+r0*Math.sin(a)}L${p[0]+r1*Math.cos(a)} ${p[1]+r1*Math.sin(a)}" stroke="#25282D" stroke-width="6"/>`); } }
  if (t<2.8||t>=19.85) div('hook','big',250,'¿Y si se corta<br>el cable?');
  if (t>=2.8&&t<4.85) { div('yr','big',250,'1854'); div('pl','mid',368,'Nueva York'); }
  if (t>=LOCK&&t<6.95) div('ce','big',250,'Se traba');
  if (is('sect')) { lab('l_c',6.95,'Cable tenso','left:620px;',330,[[pr(.03,3.98),[606,362]]]); lab('l_r',7.05,'Resorte','right:640px;',400,[[pr(-.12,3.2,.08),[400,462]]]); lab('l_t',7.2,'Trabas','left:390px;width:300px;text-align:center;',1165,[[pr(-.83,2.44,.06),[430,1168]],[pr(.83,2.44,.06),[650,1168]]]); }
  if (is('slow','seat')&&t>CUT3) div('sm','tag',262,'cámara lenta · 1/13');
  if (is('slow')) lab('l_e',8.8,'Resorte','left:440px;',530,[[pr(.12,3.15+S.y,.08),[430,560]]]);
  if (is('seat')) { lab('l_t',10.5,'Traba','left:160px;',1010,[[pr(.80,2.45+S.y,.06),[250,1006]]]); lab('l_d',10.55,'Riel dentado','left:160px;',1160,[[pr(.985,2.215,.05),[505,1192]]]); }
  if (is('b1857')) { div('yr2','big',250,'1857'); div('pl2','mid',368,'5 pisos'); }
  if (is('city')) TOW.forEach((T,i)=>{ if (i>3||t<[13.4,13.8,14.0,14.3][i]) return; const p=pr(T.x,T.h*T.u,0), n=T.l.length; if (p[0]<200||p[0]>815||p[1]-(n>2?176:116)<248) return; div('t'+i,'lab cen',p[1]-(n>2?176:116),`${T.l[0]}${n>2?`<b>${T.l[1]}</b>`:''}<small>${T.l[n-1]}</small>`,`left:${p[0]-160}px;width:320px;`); });
  if (t>=16.45&&t<19.85) div('q1','big',250,'¿Qué invento<br>sigue?');
  if (t>=16.8&&t<19.85) div('q2','cta',1345,'Decime en<br>los comentarios');
  for (const [a,b,x] of SUBS) if (t>=a&&t<b) div('sub','sub',1345,x);
  ov.innerHTML=o.join(''); svg.innerHTML=L.join('');
}
window.render=t=>{ const S=state(t); outline.render(); overlay(t,S); };
window.TEXTS=t=>{ const S=state(t); overlay(t,S); return [...ov.children].map(e=>{ const w=document.createTreeWalker(e,4), q=[]; while (w.nextNode()) { const g=document.createRange(); g.selectNodeContents(w.currentNode); q.push(...g.getClientRects()); } return {id:e.id,text:e.innerText.replace(/\s+/g,' '),x0:Math.min(...q.map(r=>r.left)),y0:Math.min(...q.map(r=>r.top)),x1:Math.max(...q.map(r=>r.right)),y1:Math.max(...q.map(r=>r.bottom)),pass:e.id==='sub'||t>=19.85}; }); };
window.EV=[[0,'air'],[CUT1,'snap'],[1.5,'stop'],[1.86,'rewind'],[2.8,'label'],[CUT2,'snap2'],[LOCK,'lock'],[5.7,'punch'],[6.95,'section'],[7.45,'dye'],[7.95,'dye'],[CUT3,'snap3'],[9.6,'spring'],[SEAT,'seat'],[12.1,'whoosh'],[13.4,'crane'],[13.65,'grow'],[13.9,'grow'],[14.25,'grow'],[15.2,'motor'],[16.45,'whoosh'],[18.2,'whoosh']].map(([t,type])=>({t:+t.toFixed(3),type}));
await Promise.all(['680 106px Inter','500 26px Plex'].map(f=>document.fonts.load(f))); window.READY=true;
