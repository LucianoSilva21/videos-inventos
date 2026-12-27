// Así nació: el avión. render(t) determinista. Metros; x = envergadura, y = arriba, +z = adelante.
import * as THREE from 'three';
import { makeOutline } from './outline.js';
import { clamp, lerp, seg, ss, eo, eio, ei, monotone, spring } from '/core/lib.js';
THREE.ColorManagement.enabled = false;
const W = 1080, H = 1920, PR = +(new URLSearchParams(location.search).get('pr') || 2), DUR = 19; window.DUR = DUR;
const PAL = { paper:'#1B3F55', neutral:'#EDE6D8', dark:'#BFB5A3', ink:'#0E2330', energy:'#EDB83F', trans:'#6CC0A4', ctrl:'#8E9BEA', accent:'#F0512D', cloud:'#2F5C75', sand:'#D9C294', man:'#B9A78E', carton:'#D9A566' };
const renderer = new THREE.WebGLRenderer({ antialias:false, preserveDrawingBuffer:true });
renderer.setPixelRatio(PR); renderer.setSize(W, H); renderer.setClearColor(new THREE.Color(PAL.paper), 1);
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24, W/H, 1, 300), LIGHT = new THREE.Vector3(-.45,.85,.6), Ld = { value:new THREE.Vector3() };
// torsión: las puntas giran en sentido contrario. z0 = eje que queda quieto (0 en la caja, el larguero delantero en el ala)
const wp = { value:0 }, wz = { value:0 }, HS = 6.15;
const warpY = (x,z) => wp.value*Math.sign(x)*Math.pow(Math.min(1,Math.abs(x)/HS),1.35)*(wz.value-z);
const WG = `uniform float wp, wz, wk; vec3 warp(vec3 p){ if(wk>.5) p.y += wp*sign(p.x)*pow(min(1.,abs(p.x)/${HS}),1.35)*(wz-p.z); return p; }`;
const VS = `${WG} varying vec3 vN, vP; void main(){ vP=position; vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(warp(position),1.); }`;
const FS = `uniform vec3 colA, colB, Ld, O; uniform float R, wet; varying vec3 vN, vP; void main(){ float dd=distance(vP,O), k=1.-smoothstep(R-wet*.1,R+wet*.1,dd), rim=smoothstep(R-wet,R-wet*.08,dd)*k;
vec3 col = mix(mix(colA,colB,k), min(colB*1.1+.1,vec3(1.)), rim*.5); vec3 n = normalize(vN); if(!gl_FrontFacing) n=-n; float d=dot(n,Ld);
vec3 sh = col*vec3(.76,.78,.86)*mix(.88,1.,smoothstep(-.55,-.05,d)); gl_FragColor = vec4(mix(sh,col,smoothstep(.02,.30,d)),1.); }`;
const dye = {}, parts = [], dg = (g,a,b) => dye[g] ??= { colA:{value:new THREE.Color(a)}, colB:{value:new THREE.Color(b??a)}, O:{value:new THREE.Vector3()}, R:{value:-1}, wet:{value:.5} };
dg('n',PAL.neutral); dg('d',PAL.dark); dg('man',PAL.man); dg('cloud',PAL.cloud); dg('sand',PAL.sand); dg('wing',PAL.carton,PAL.neutral); dg('box',PAL.carton); dg('tip',PAL.neutral,PAL.ctrl); dg('eng',PAL.neutral,PAL.energy); dg('rope',PAL.neutral,PAL.trans); dg('crad',PAL.neutral,PAL.accent); dg('acc',PAL.accent);
const nm = [0,1].map(k => new THREE.ShaderMaterial({ uniforms:{wp,wz,wk:{value:k}}, side:2, vertexShader:VS, fragmentShader:`varying vec3 vN; void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; gl_FragColor=vec4(n*.5+.5,1.); }` }));
function add(parent, geo, g, p=[0,0,0], k=0, rot) { if (rot) geo.rotateX(rot[0]).rotateY(rot[1]).rotateZ(rot[2]); if (k) geo.translate(...p); const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms:{...dye[g],Ld,wp,wz,wk:{value:k}}, side:2, vertexShader:VS, fragmentShader:FS })); if (!k) m.position.set(...p); m.frustumCulled=false; m.userData.nm=nm[k]; parent.add(m); parts.push(m); return m; }
const box = (w,h,d,n=1) => new THREE.BoxGeometry(w,h,d,n,1,4), cyl = (r,h,r2=r,n=20) => new THREE.CylinderGeometry(r2,r,h,n), grp = p => { const g=new THREE.Group(); p.add(g); return g; };
const UP = new THREE.Vector3(0,1,0), rod = (m,a,b) => { const d=new THREE.Vector3().subVectors(b,a), l=d.length(); m.position.copy(a).addScaledVector(d,.5); m.scale.set(1,l,1); m.quaternion.setFromUnitVectors(UP,d.divideScalar(l||1)); };
const V = (x,y,z) => new THREE.Vector3(x,y,z);

// ── Flyer de 1903: 12,3 m de envergadura, cuerda 1,98, separación 1,88 (medidas del NPS y Smithsonian; comba y herrajes simplificados)
const CH=1.98, GAP=1.88, plane=grp(scene), cell=grp(plane), extra=grp(plane), walls=grp(plane), TIP=3.9;
const wing = (x0,x1,y) => { const g=box(x1-x0,.075,CH,Math.max(2,Math.round((x1-x0)*4))), p=g.attributes.position; g.translate((x0+x1)/2,0,0); for (let i=0;i<p.count;i++) p.setY(i,p.getY(i)+.09*(1-(p.getZ(i)/(CH/2))**2)); return g; };
for (const y of [0,GAP]) { add(cell,wing(-TIP,TIP,y),'wing',[0,y,0],1); for (const s of [-1,1]) add(cell,wing(Math.min(s*TIP,s*HS),Math.max(s*TIP,s*HS),y),'tip',[0,y,0],1); }
const struts=[]; for (const x of [-5.9,-4.25,-2.55,-.95,.95,2.55,4.25,5.9]) for (const z of [-.86,.86]) struts.push(add(extra,cyl(.035,GAP),'d',[x,GAP/2,z],1));
for (const z of [-CH/2,CH/2]) add(walls,box(2*HS,GAP,.05,48),'box',[0,GAP/2,z],1);
const boxLid=[0,GAP].map(y=>add(walls,box(2*HS,.09,CH,48),'box',[0,y,0],1));
// timón de altura adelante, deriva doble atrás, soportes
for (const y of [.35,1.1]) add(extra,box(3.6,.05,.75),'n',[0,y,3.35]); for (const x of [-1.5,0,1.5]) add(extra,cyl(.03,.75),'d',[x,.72,3.35]);
for (const s of [-1,1]) { for (const [a,b] of [[V(s*.9,.0,.9),V(s*.9,.35,3.3)],[V(s*.9,GAP,.9),V(s*.9,1.1,3.3)],[V(s*.5,GAP,-.9),V(s*.35,1.75,-3.1)],[V(s*.5,0,-.9),V(s*.35,.15,-3.1)]]) rod(add(extra,cyl(.03,1),'d'),a,b); }
const rud=grp(extra); rud.position.set(0,.95,-3.2); for (const s of [-1,1]) add(rud,box(.05,1.85,.72),'n',[s*.28,0,-.1]);
const props=[-1,1].map(s=>{ const g=grp(extra); g.position.set(s*1.65,1.02,-1.45); for (const k of [1,-1]) add(g,box(.24,1.2,.05),'eng',[0,k*.65,0]); rod(add(extra,cyl(.04,1),'eng'),V(s*1.65,1.02,-1.45),V(s*1.65,1.02,.1)); return {g,s}; });
add(extra,box(.6,.55,.95),'eng',[.72,.42,.1]); add(extra,box(.5,.12,.7),'eng',[.72,.75,.1]);
for (const s of [-1,1]) add(extra,box(.09,.1,5.0),'n',[s*.65,-.38,.9]); for (const s of [-1,1]) for (const z of [-.8,.8]) add(extra,cyl(.03,.4),'d',[s*.65,-.18,z]);
// piloto boca abajo con la cadera en la cuna
const pil=grp(extra); pil.position.set(-.42,.33,-.05); const hip=grp(pil);
add(pil,cyl(.17,.62,.21),'man',[0,0,.32],0,[Math.PI/2,0,0]); add(pil,new THREE.SphereGeometry(.145,24,18),'man',[0,.1,.86]);
for (const s of [-1,1]) { rod(add(pil,cyl(.055,1),'man'),V(s*.22,.0,.55),V(s*.2,-.12,1.05)); }
add(hip,cyl(.19,.34,.17),'man',[0,0,-.1],0,[Math.PI/2,0,0]); const legs=[-1,1].map(s=>add(pil,cyl(.08,1,.06),'man'));
const cr=grp(hip); add(cr,box(.62,.07,.34),'crad',[0,-.21,-.12]); for (const s of [-1,1]) add(cr,box(.07,.36,.34),'crad',[s*.31,-.06,-.12]);
// cables: cuna → polea → punta trasera del ala de arriba
const ropes=[-1,1].map(s=>({ s, a:add(extra,cyl(.028,1),'rope'), b:add(extra,cyl(.028,1),'rope'), p:add(extra,cyl(.09,.07),'rope',[0,0,0],0,[Math.PI/2,0,0]) }));

const near=new Set([...struts,pil,...ropes.flatMap(r=>[r.a,r.b,r.p])]); extra.children.forEach(c=>{ if (!near.has(c)) c.userData.far=true; });
// ── caja: manos y rueda de bicicleta
const shop=grp(scene), hands=[-1,1].map(s=>{ const g=grp(shop); add(g,new THREE.SphereGeometry(.95,28,20).scale(.9,1.25,1.25),'man',[s*.55,0,0]); for (let i=0;i<4;i++) rod(add(g,cyl(.2,1),'man'),V(s*.2,1.12-.0*i,-.75+i*.5),V(-s*.95,1.08,-.75+i*.5)); rod(add(g,cyl(.21,1),'man'),V(s*.2,-.9,.3),V(-s*.8,-1.08,.3)); rod(add(g,cyl(.75,1,.85),'n'),V(s*.9,-.3,0),V(s*5.5,-2.6,-.4)); return {g,s}; });
const wheel=grp(shop); wheel.position.set(0,2.2,-9); add(wheel,new THREE.TorusGeometry(4.6,.24,14,90),'cloud'); add(wheel,cyl(.4,.6),'cloud',[0,0,0],0,[Math.PI/2,0,0]); for (let i=0;i<20;i++) rod(add(wheel,cyl(.035,1),'cloud'),V(.35*Math.cos(i*.314),.35*Math.sin(i*.314),0),V(4.5*Math.cos(i*.314+.12),4.5*Math.sin(i*.314+.12),0));

// ── 14-bis de Santos Dumont, 1906 (12 m aprox., alas de cajón en V; simplificado)
const bis=grp(scene); for (const s of [-1,1]) { const g=grp(bis); g.rotation.z=s*.17; for (const y of [0,1.6]) add(g,box(5.6,.07,2.4),'n',[s*2.85,y,0]); for (const x of [.1,1.95,3.8,5.6]) add(g,box(.05,1.6,2.4),x>5?'tip':'n',[s*x,.8,0]); }
add(bis,box(.75,.75,6),'n',[0,.55,3]); for (const y of [-.65,.75]) add(bis,box(2.3,.06,1.6),'n',[0,y+.5,6.6]); for (const x of [-1.15,0,1.15]) add(bis,box(.05,1.4,1.6),'n',[x,.55,6.6]);
add(bis,box(.6,.5,.9),'eng',[0,1.0,-1.0]); const bp=grp(bis); bp.position.set(0,1.0,-1.6); for (const k of [1,-1]) add(bp,box(.24,1.1,.05),'eng',[0,k*.6,0]);
add(bis,cyl(.2,.9,.24),'man',[0,1.3,.35]); add(bis,new THREE.SphereGeometry(.17,20,16),'man',[0,1.95,.35]); for (const s of [-1,1]) { add(bis,cyl(.42,.08),'d',[s*.55,-1.1,-.2],0,[0,0,Math.PI/2]); rod(add(bis,cyl(.035,1),'d'),V(s*.5,-1.1,-.2),V(s*.3,.2,-.2)); }

// ── arena de Kitty Hawk, riel y nubes
const land=grp(scene); add(land,box(14.6,.7,60),'sand',[0,-.35,0]); add(land,box(.16,.2,18),'d',[0,.1,-14]); for (let i=0;i<9;i++) add(land,box(.9,.08,.16),'d',[0,.04,-22+i*2]);
const wil=grp(land); add(wil,cyl(.2,.75,.26),'man',[0,1.15,0]); add(wil,new THREE.SphereGeometry(.16,20,16),'man',[0,1.72,0]); const wl=[-1,1].map(s=>add(wil,cyl(.09,1),'man'));
const clouds=[]; for (const [x,y,z,s] of [[-7,5,-14,1.5],[8,-1,-20,1.9],[-9,-7,-16,1.3],[6,9,-24,1.7],[1,-12,-22,1.6]]) { const g=grp(scene); for (const [a,b,r] of [[-1.6,0,1],[0,.45,1.45],[1.7,.05,1.1]]) add(g,new THREE.SphereGeometry(r,28,18).scale(1.25,.72,.6),'cloud',[a,b,0]); g.scale.setScalar(s); clouds.push({g,x,y,z}); }

const outline = makeOutline(renderer, scene, camera, W*PR, H*PR, PAL, parts);
// ── planos y tiempos (voz: l1 .15, l2 2.75, l3 6.4, l4 9.6, l5 13.2, l6 16.0)
const TIP0=.28, SHOTS=[['roll',0],['box',2.62],['morph',6.35],['cradle',9.5],['tip',11.55],['fly',13.1],['vote',15.95],['loop',18.5]];
const shotAt = t => { let i=0; while (i<SHOTS.length-1&&t>=SHOTS[i+1][1]-1e-6) i++; return i; };
function setCam(az,el,d,x,y,z,sx=0,sy=0,roll=0){ az*=Math.PI/180; el*=Math.PI/180; camera.near=Math.max(.5,d*.2); camera.far=d+75; camera.up.set(Math.sin(roll),Math.cos(roll),0); camera.position.set(x+d*Math.cos(el)*Math.sin(az),y+d*Math.sin(el),z+d*Math.cos(el)*Math.cos(az)); camera.lookAt(x,y,z); camera.setViewOffset(W,H,sx,sy,W,H); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
  const l=LIGHT.clone(); if (Math.cos(az)<0) { l.z*=-1; l.x*=-1; } Ld.value.copy(l.normalize()).transformDirection(camera.matrixWorldInverse); }
const front = (g,t,t0,d,Rm,o) => { dye[g].R.value = t<t0?-1:t>t0+d?1e5:Rm*eo(seg(t,t0,t0+d)); if (o) dye[g].O.value.set(...o); };
const shake = (t,t0,a,k=8,f=62) => t<t0?[0,0]:[a*.6*Math.exp(-(t-t0)*k)*Math.sin((t-t0)*f*1.27+.6)*seg(t,t0,t0+.02),a*Math.exp(-(t-t0)*k)*Math.cos((t-t0)*f)];
const TW = monotone([[2.62,0],[3.1,.12],[3.6,-.16],[4.15,.1],[4.7,.50],[5.3,-.50],[5.85,.50],[6.35,.42],[6.9,.22],[7.5,0]]);
function state(t) {
  const i=shotAt(t), id=SHOTS[i][0], t0=SHOTS[i][1], t1=SHOTS[i+1]?.[1]??DUR, u=seg(t,t0,t1), us=ss(u), is=(...a)=>a.includes(id);
  plane.visible=true; plane.position.set(0,0,0); plane.rotation.set(0,0,0); plane.scale.setScalar(1); bis.visible=is('vote'); land.visible=is('fly'); shop.visible=is('box')||(id==='morph'&&t<7.0); extra.visible=!is('box'); cell.visible=!is('box'); walls.visible=is('box','morph'); wp.value=0; wz.value=CH/2; let sway=0;
  for (const c of clouds) { c.g.visible=is('roll','loop','morph'); }
  for (const g of ['eng','rope','crad','tip']) dye[g].R.value=-1; dye.wing.R.value=1e5;
  if (is('roll','loop')) { const q=id==='loop'?t-DUR:t, k=Math.max(0,q-TIP0), r=.98*ss(k/1.25)+.10*ss((k-1.2)/1.1); dye.eng.R.value=1e5;
    plane.rotation.z=-r+.03*Math.sin(q*3); plane.rotation.x=.16*ss(k/1.4); plane.position.set(.4*ss(k/1.5),.35*q-1.75*ss(k/1.2)-.5-4.2*Math.max(0,k-.9)**2,0);
    const s=shake(q,TIP0,30,7); setCam(207-4*q,13,60-3*ss(clamp((q+1)/3)),.0,.9-1.0*ss(k/1.6),0,s[0],85+s[1]);
    for (const c of clouds) { c.g.position.set(-c.x,c.y+2.2*Math.max(0,k)**1.5,-c.z*1-0+2*q); c.g.rotation.y=Math.PI; } }
  if (is('box')) { wz.value=0; wp.value=TW(t); const d=wp.value; { const v=ss(seg(t,4.35,6.35)); if (t<4.35) setCam(lerp(-36,-30,seg(t,2.62,4.35)),26,lerp(78,73,seg(t,2.62,4.35)),0,GAP/2,0,0,75); else setCam(lerp(31,24,v),lerp(24,18,v),lerp(71,67,v),0,GAP/2,0,0,75); } wheel.rotation.z=-t*.7; }
  if (is('morph')) { const m=eio(seg(t,6.45,7.35)); wz.value=lerp(0,CH/2,m); const kk=clamp(1-m*1.02,.0001,1); walls.children.forEach(w=>{ w.scale.y=1; }); walls.visible=m<.98; walls.scale.y=1; walls.children[0].scale.y=walls.children[1].scale.y=kk; walls.children[0].position.y=walls.children[1].position.y=GAP*(1-kk); boxLid.forEach(l=>l.visible=m<.05);
    const ap=eo(seg(t,6.75,7.4)); extra.visible=t>6.6; extra.scale.set(1,1,1); struts.forEach(s=>{ s.scale.y=clamp(m*1.1,.001,1); }); [...extra.children].forEach(c=>{ if (!struts.includes(c)) c.visible=t>7.0; });
    front('wing',t,6.5,.8,8,[0,GAP/2,0]); front('tip',t,7.55,.45,4,[HS,GAP/2,0]); if (t>8) dye.tip.R.value=1e5; if (t<6.5) dye.tip.colA.value.set(PAL.carton); else dye.tip.colA.value.lerpColors(new THREE.Color(PAL.carton),new THREE.Color(PAL.neutral),seg(t,6.5,7.2)); dye.eng.R.value=t>7.3?1e5:-1;
    // se inclina, tuerce las alas y se endereza (la voz: "si torcés las alas, el avión se endereza")
    const bank=.62*ss(seg(t,7.0,7.65))*(1-ss(seg(t,8.15,9.05))); plane.rotation.z=-bank; const w=.26*ss(seg(t,7.75,8.1))*(1-ss(seg(t,8.75,9.15))); wp.value=t<7.5?TW(t):-w; sway=-w/.26;
    const c=eio(seg(t,6.4,7.6)); setCam(lerp(24,-157+0,c*1)+3*us,lerp(18,14,c),lerp(67,56,Math.sin(Math.PI*c)*-.12+c),0,GAP/2,0,0,75);
    for (const c2 of clouds) { c2.g.visible=t>7.3; c2.g.position.set(-c2.x,c2.y,-c2.z+1.5*(t-7)); c2.g.rotation.y=Math.PI; } }
  else { struts.forEach(s=>s.scale.y=1); [...extra.children].forEach(c=>c.visible=!(c.userData.far&&is('cradle','tip'))); dye.tip.colA.value.set(PAL.neutral); }
  if (is('cradle','tip')) { dye.eng.R.value=-1; front('crad',t,9.62,.35,1.2,[0,0,0]); front('rope',t,9.95,.5,1.2,[0,0,0]); if (id==='tip') dye.rope.R.value=1e5; dye.tip.R.value=t>10.6?1e5:-1;
    const f=x=>Math.sin(x), c=monotone([[9.5,0],[9.95,0],[10.45,1],[10.95,-1],[11.5,.4],[11.85,1],[12.35,-1],[12.95,1]])(t); sway=c; wp.value=c*.26;
    if (id==='cradle') setCam(lerp(196,186,us),lerp(47,41,us),lerp(23,20.5,us),lerp(-.15,-.1,us),.5,-.35,0,95); else setCam(lerp(214,206,us),lerp(13,10,us),lerp(17.5,16,us),-4.75,GAP/2,-.2,0,150); }
  if (is('fly')) { const v=t-13.1, z=-17+3.1*v+1.15*v*v, h=.45+2.35*ss(seg(t,14.0,15.9)); plane.position.set(0,h+.02*Math.sin(t*9),z); plane.rotation.x=-.10*Math.sin(Math.PI*seg(t,13.8,15.7)); plane.rotation.z=.05*Math.sin(t*2.6); wp.value=-.05*Math.sin(t*2.6+.8)/.05*.10; for (const g of ['eng','tip']) dye[g].R.value=1e5;
    const wzp=-13.5+2.7*v; wil.position.set(-6.75,0,wzp); wl.forEach((m,k)=>{ const s=k?1:-1, a=.55*Math.sin(t*11)*s; rod(m,V(s*.1,.8,0),V(s*.1,.02+.12*Math.max(0,Math.cos(t*11)*s),.72*Math.sin(a))); });
    setCam(lerp(50,60,us),lerp(9,7,us),lerp(61,57,us),0,2.3,lerp(z,z*.9,us)+.4,0,85); }
  if (is('vote')) { const a=eo(seg(t,15.95,16.35)), b=eo(seg(t,16.2,16.6)); for (const g of ['eng','tip']) dye[g].R.value=1e5; plane.scale.setScalar(.92); bis.scale.setScalar(.92); plane.position.set(lerp(-14,0,a),5.7+.12*Math.sin(t*2.2),0); plane.rotation.set(0,0,.05*Math.sin(t*1.9)); bis.position.set(lerp(16,0,b),-1.3+.12*Math.sin(t*2.2+2),0); bis.rotation.z=.05*Math.sin(t*1.9+1.5); setCam(lerp(30,25,us),14,66,0,1.0,0,0,25); }
  // mecanismo
  hip.position.x=.26*sway; cr.position.x=0; legs.forEach((l,k)=>{ const s=k?1:-1; rod(l,V(s*.1+.24*sway,0,-.2),V(s*.12+.05*sway,-.12,-1.1)); }); rud.rotation.y=-.35*sway;
  for (const p of props) p.g.rotation.z=p.s*t*8.3+.4; bp.rotation.z=t*8.3;
  for (const r of ropes) { const c=V(pil.position.x+hip.position.x+r.s*.33,.2,-.2), q=V(r.s*4.25,.12+warpY(r.s*4.25,-.9),-.93), e=V(r.s*5.9,GAP+warpY(r.s*5.9,-.95),-.95); r.p.position.copy(q); rod(r.a,c,q); rod(r.b,q,e); }
  hands.forEach(h=>{ const x=h.s*6.0; h.g.position.set(x,GAP/2,0); h.g.rotation.x=Math.atan(wp.value)*h.s; });
  return { id,t };
}
// ── textos
const ov=document.getElementById('ov'), svg=document.getElementById('lines'), INK='#FBF6EA';
const pr = v => { v=v.clone().project(camera); return [(v.x+1)/2*W,(1-v.y)/2*H]; }, prp = (x,y,z) => pr(plane.localToWorld(V(x,y+warpY(x,z),z)));
export const SUBS=[[2.75,4.35,'En su bicicletería,<br>Wilbur Wright'],[4.35,6.35,'torció una caja<br>de cartón.'],[6.4,7.6,'Y lo vio: si torcés<br>las alas,'],[7.6,9.45,'el avión<br>se endereza.'],[9.6,11.2,'El piloto movía<br>la cadera,'],[11.2,13.05,'y los cables torcían<br>las puntas.'],[13.2,15.85,'En 1903,<br>voló doce segundos.']]; window.SUBS=SUBS;
function overlay(t,S) {
  const o=[], L=[], is=(...a)=>a.includes(S.id), div=(id,c,y,h,st='')=>o.push(`<div id="${id}" class="${c}" style="top:${y}px;${st}">${h}</div>`);
  const line=(p,q)=>L.push(`<path d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}" stroke="${PAL.paper}" stroke-width="11"/><path d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}" stroke="${INK}" stroke-width="3.6"/><circle cx="${p[0]}" cy="${p[1]}" r="10" fill="${INK}"/>`);
  const lab=(id,t0,h,st,y,p,q)=>{ if (t<t0) return; const u=eo(seg(t,t0,t0+.22)); line(p,[lerp(p[0],q[0],u),lerp(p[1],q[1],u)]); if (u>.35) div(id,'lab',y,h,st); };
  if (t<1.42||S.id==='loop') div('hook','big',250,'Lo difícil<br>no era subir'); else if (t<2.62) div('hook2','big',250,'Era<br>no volcar');
  if (is('box')) { div('yr','big',250,'1899'); if (t>4.35) div('bx','mid',368,'Una caja de cartón'); }
  if (is('morph')&&t>7.45) div('tw','big',250,'Torcer<br>las alas');
  if (is('cradle')) { lab('l1',9.75,'Cadera','left:640px;',330,prp(pil.position.x+hip.position.x+.1,.42,-.25),[700,395]); lab('l2',10.2,'Cable','left:190px;',330,pr(ropes[1].a.localToWorld(V(0,0,0))),[270,395]); }
  if (is('tip')) lab('l3',11.6,'La punta gira','left:150px;width:780px;text-align:center;',330,prp(-6.0,GAP+.05,-.9),[540,398]);
  if (is('fly')) { const s=12*clamp((t-13.95)/1.3), m=36*clamp((t-13.95)/1.3); div('sec','big',250,t<13.95?'1903':`${Math.round(s)} segundos`); if (t>13.95) div('met','mid',368,`${Math.round(m)} metros`); }
  if (is('vote')) { div('w1','lab cen',255,'Los Wright<small>1903</small>','left:150px;width:780px;'); if (t>16.3) div('w2','lab cen',745,'Santos Dumont<small>1906</small>','left:150px;width:780px;'); if (t>16.95) div('cta','cta',1345,'Votá en<br>los comentarios'); else if (t>16.0) div('cta0','cta',1345,'¿Los Wright<br>o Santos Dumont?'); }
  if (t>=.15&&t<2.55) {} for (const [a,b,x] of SUBS) if (t>=a&&t<b) div('sub','sub',1345,x);
  ov.innerHTML=o.join(''); svg.innerHTML=L.join('');
}
window.render=t=>{ const S=state(t); scene.updateMatrixWorld(true); outline.render(); overlay(t,S); };
window.TEXTS=t=>{ const S=state(t); scene.updateMatrixWorld(true); overlay(t,S); return [...ov.children].map(e=>{ const w=document.createTreeWalker(e,4), q=[]; while (w.nextNode()) { const g=document.createRange(); g.selectNodeContents(w.currentNode); q.push(...g.getClientRects()); } return {id:e.id,text:e.innerText.replace(/\s+/g,' '),x0:Math.min(...q.map(r=>r.left)),y0:Math.min(...q.map(r=>r.top)),x1:Math.max(...q.map(r=>r.right)),y1:Math.max(...q.map(r=>r.bottom)),pass:e.id==='sub'}; }); };
window.EV=[[0,'air'],[TIP0,'gust'],[1.42,'word'],[2.62,'whoosh'],[4.5,'twist'],[5.05,'twist'],[5.65,'twist'],[6.45,'morph'],[7.6,'dye'],[7.8,'twist'],[8.95,'level'],[9.5,'whoosh'],[10.0,'dye'],[10.45,'pull'],[10.95,'pull'],[11.55,'whoosh'],[11.85,'pull'],[12.35,'pull'],[12.95,'pull'],[13.1,'engine'],[13.95,'liftoff'],[15.95,'whoosh'],[16.2,'whoosh'],[18.5,'whoosh']].map(([t,type])=>({t,type}));
await Promise.all(['680 106px Inter','500 26px Plex'].map(f=>document.fonts.load(f))); window.READY=true;
