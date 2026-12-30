// Así nació: la cámara. Metros. Una calle vista como foto; una caja oscura cortada por el medio (+z); el reloj de la exposición.
import { engine, THREE, V } from './base.js';
import { clamp, lerp, seg, ss, eo, eio, ei, hash } from '/core/lib.js';
const PAL={ paper:'#43202E', neutral:'#EFE8DA', dark:'#BFB5A8', ink:'#210D15', energy:'#F0BC3E', trans:'#6CC7A6', ctrl:'#A996E6', accent:'#F2543A', man:'#D0A583', wood:'#C98F5A' };
const E=engine(PAL), { scene,dg,add,box,cyl,sph,grp,rod,man,setCam,shake,pr,lim }=E, DUR=19.1, PI=Math.PI;
for (const [g,a] of [['n',PAL.neutral],['d',PAL.dark],['man',PAL.man],['wood',PAL.wood],['woodd','#9C6A40'],['en',PAL.energy],['tr',PAL.trans],['ctrl',PAL.ctrl],['acc',PAL.accent],['in','#33202B'],['plate','#FFF8E6'],['road','#A08C82'],['walk','#C4B3A3'],['b0','#E9DCC4'],['b1','#D9C6AC'],['b2','#CDBBA9'],['roof','#6E7389'],['win','#5A4A55'],['leaf','#6FA878'],['black','#3B3140'],['horse','#8B5E45'],['floor','#5E3142'],['blue','#7FC4F0']]) dg(g,a);

// disolver en grano: cada malla del grupo deja de dibujarse de a puntitos (u: 0 entera, 1 borrada)
const nmFS=`uniform float lim, gone; varying vec3 vN, vP; float h3(vec3 p){ return fract(sin(dot(floor(p*38.),vec3(12.99,78.23,37.72)))*43758.55); } void main(){ if(gl_FragCoord.y<lim||h3(vP)<gone) discard; vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; gl_FragColor=vec4(n*.5+.5,1.); }`;
const grain=g=>{ const gone={value:0}; g.traverse(m=>{ if (!m.isMesh) return; const M=m.material; M.uniforms.gone=gone; M.fragmentShader='uniform float gone; float h3(vec3 p){ return fract(sin(dot(floor(p*38.),vec3(12.99,78.23,37.72)))*43758.55); }\n'+M.fragmentShader.replace('discard;','discard; if(h3(vP)<gone) discard;'); M.needsUpdate=true; m.userData.nm=new THREE.ShaderMaterial({ side:2, vertexShader:M.vertexShader, uniforms:{lim,gone}, fragmentShader:nmFS }); }); return v=>{ gone.value=v; g.visible=v<.985; }; };
const hat=(m,g='black')=>{ add(m.g,cyl(.115,.2,.125),g,[0,1.83,0]); add(m.g,cyl(.2,.025),g,[0,1.735,0]); };
const walk=(m,ph)=>{ m.pose(0,.5*Math.sin(ph)); m.arms[0].rotation.x=-.5*Math.sin(ph); m.arms[1].rotation.x=.5*Math.sin(ph); m.g.position.y=.03*Math.abs(Math.cos(ph)); };

// ── la calle
const st=grp(); add(st,box(5.2,.1,44),'road',[0,-.05,-14]); for (const s of [-1,1]) add(st,box(1.5,.22,44),'walk',[s*3.2,.0,-14]);
const bl=(x,z,w,h,g,s)=>{ add(st,box(3,h,w),g,[s*5.4,h/2,z]); add(st,box(3.1,.7,w-.2),'roof',[s*5.45,h+.35,z]); add(st,box(.12,.14,w),'n',[s*3.86,h-.05,z]); for (let y=0;y<Math.floor(h/1.5);y++) for (let k=-1;k<=1;k++) add(st,box(.06,y?.85:1.1,.55),'win',[s*3.88,.85+y*1.5,z+k*w*.3]); };
[['b0',5.2],['b1',6.4],['b2',5.0],['b0',6.6],['b1',5.4],['b2',6.2]].forEach(([g,h],i)=>{ bl(0,3.5-i*5.2,5.1,h,g,-1); bl(0,2-i*5.2,5.1,h+.5*((i%2)*2-1),['b1','b2','b0'][i%3],1); });
add(st,box(12,6,2),'b1',[0,3,-29]); add(st,box(12.2,.8,2),'roof',[0,6.3,-29]); for (let i=0;i<9;i++) for (const y of [1.2,2.8,4.4]) add(st,box(.55,.9,.1),'win',[-4.4+i*1.1,y,-27.95]);
for (let i=0;i<5;i++) for (const s of [-1,1]) { const x=s*2.95, z=-2.6-i*4.4; add(st,cyl(.07,1.7,.1),'woodd',[x,.85,z]); for (const [a,b,c,r] of [[0,2.2,0,.62],[.3,2.0,.2,.42],[-.3,2.05,-.1,.45],[0,2.65,0,.42]]) add(st,sph(r,16),'leaf',[x+a,b,z+c]); }
const people=[]; const addP=(x,z,dir,sp,h)=>{ const m=man(st); if (h) hat(m); const g=grain(m.g); people.push({m,x,z,dir,sp,g}); };
[[1.3,3.0,-1,1.2,1],[-1.2,1.2,1,1.3,0],[2.5,.6,-1,1.1,0],[.3,-1.2,1,1.25,1],[-2.2,-2.2,1,1.0,0],[2.1,-3.2,-1,1.3,1],[.9,-5,1,1.1,0],[-1.2,-6.4,-1,1.2,1],[2.6,-7.5,-1,1.2,0],[-.2,-9.5,1,1.1,1],[-2.4,-11,1,1.2,0],[1.5,-12.5,-1,1.2,0],[-1.1,-15,1,1.1,1],[.6,-18,-1,1.2,0]].forEach(a=>addP(...a));
// coche con caballo
const co=grp(st); add(co,box(1.5,.8,.95),'ctrl',[0,1.05,0]); add(co,box(1.6,.08,1.05),'black',[0,1.48,0]); add(co,box(.5,.4,.03),'win',[0,1.15,.49]); const cw=[]; for (const x of [-.6,.6]) for (const z of [-.55,.55]) { const g=grp(co,x,.42,z); add(g,new THREE.TorusGeometry(.38,.045,8,32),'black'); for (let i=0;i<6;i++) rod(add(g,cyl(.02,1),'black'),V(0,0,0),V(.36*Math.cos(i*PI/3),.36*Math.sin(i*PI/3),0)); cw.push(g); }
const ho=grp(co,1.9,0,0), hl=[]; add(ho,cyl(.24,1.1,.27),'horse',[0,1.05,0],[0,0,PI/2]); add(ho,cyl(.17,.65,.11),'horse',[.68,1.4,0],[0,0,-.6]); add(ho,cyl(.12,.45,.08),'horse',[.98,1.6,0],[0,0,-2.0]); for (const x of [-.42,.42]) for (const z of [-.13,.13]) { const g=grp(ho,x,.9,z); add(g,cyl(.045,.9,.07),'horse',[0,-.45,0]); hl.push(g); } for (const z of [-.3,.3]) add(co,box(1.7,.05,.05),'woodd',[1.4,.9,z]); const coG=grain(co);
// los dos que quedan: cliente quieto y lustrabotas
const duo=grp(st,-1.45,0,2.2), cli=man(duo), lus=man(duo,'en'); hat(cli); cli.g.position.set(-.62,0,0); cli.g.rotation.y=PI/2; add(duo,box(.32,.22,.24),'wood',[0,.11,-.1]); add(duo,box(.36,.36,.36),'woodd',[1.0,.18,0]); lus.g.position.set(1.0,-.42,0); lus.g.rotation.y=-PI/2;
add(lus.g,cyl(.15,.07,.12),'black',[0,1.77,0]); add(lus.g,box(.2,.02,.12),'black',[0,1.735,.15]);
const brush=add(duo,box(.17,.07,.09),'acc');
const duoAt=t=>{ cli.pose(0); cli.legs[0].rotation.x=0; cli.legs[1].rotation.x=0; cli.legs[0].rotation.x=-.78; cli.arms[0].rotation.x=.25; cli.arms[1].rotation.x=.25; lus.pose(0); lus.legs[0].rotation.set(-1.32,0,-.42); lus.legs[1].rotation.set(-1.32,0,.42); const b=.16*Math.sin(t*17); lus.arms[0].rotation.set(-.95+b,0,.1); lus.arms[1].rotation.set(-.95-b,0,-.1); brush.position.set(.12+b*.5,.36,-.05); };
// el que camina y deja estela; y "vos"
const ghosts=[]; for (let i=0;i<7;i++) { const m=man(st); hat(m); ghosts.push({m,g:grain(m.g)}); }
const vos=man(st,'acc'), vosG=grain(vos.g);

// ── la caja oscura
const bx=grp(), HY=.98, BD=1.6, S=BD/2.9; const back=grp(bx), near=grp(bx);
add(bx,box(5.6,.08,3),'floor',[-.95,-.04,0]);
for (const x of [.12,BD-.12]) for (const z of [-.68,.62]) add(bx,box(.09,.26,.09),'woodd',[x,.09,z]);
add(back,box(BD,.07,1.5),'wood',[BD/2,.215,0]); add(back,box(BD,1.5,.07),'in',[BD/2,HY,-.72]); add(back,box(.07,1.5,.75),'wood',[.0,HY,-.375]); add(back,box(.012,1.42,.7),'in',[.042,HY,-.375]); add(back,box(.07,1.5,1.5),'wood',[BD,HY,0]); add(back,box(BD,.07,.75),'wood',[BD/2,1.745,-.375]);
add(back,box(.02,1.32,1.32),'plate',[BD-.05,HY,0]); add(back,box(.03,1.42,1.42),'in',[BD-.045,HY,0]).position.x=BD-.03;
add(near,box(BD+.07,1.57,.06),'wood',[BD/2,HY,.75]); add(near,box(.07,1.5,.75),'wood',[0,HY,.375]); add(near,box(BD+.07,.07,.75),'wood',[BD/2,1.745,.375]); for (const y of [.5,1.46]) add(near,box(BD,.07,.02),'woodd',[BD/2,y,.785]);
const hole=add(bx,cyl(.075,.02),'black',[-.045,HY,0],[0,0,PI/2]), ringH=add(bx,new THREE.TorusGeometry(.105,.028,10,30),'en',[-.05,HY,0],[0,PI/2,0]);
const subj=man(bx,'man'), OX=-2.9; hat(subj,'acc'); subj.g.position.set(OX,0,0); subj.g.rotation.y=PI/2;
const img=grp(bx,BD-.17,HY,0), im=man(img,'man'); hat(im,'acc'); im.g.rotation.y=PI/2; img.scale.set(.02,-S,-S); im.g.position.y=-HY; const imG=grain(img);
const pose1=m=>{ m.pose(0); m.arms[0].rotation.z=-2.5; };
const RA=[1.9,.03].map((y,k)=>{ const g=k?'blue':'en'; return { a:V(OX+.05,y,.04), h:V(0,HY,.01), b:V(BD-.18,HY-(y-HY)*S,.01), m1:add(bx,cyl(.02,1),g), m2:add(bx,cyl(.02,1),g), d:add(bx,sph(.05,14),g) }; });
const beam0=add(bx,cyl(.03,1),'en'), glow=add(bx,cyl(.2,.012),'en',[BD-.075,HY,0],[0,0,PI/2]);

// ── cámara de cajón sobre trípode, reloj y el que espera
const wa=grp(); add(wa,cyl(2.6,.08,2.6,72),'floor',[0,-.04,0]); const kc=grp(wa,-1.05,0,.2); for (const a of [.5,2.6,4.7]) rod(add(kc,cyl(.035,1),'woodd'),V(.5*Math.cos(a),0,.5*Math.sin(a)),V(.06*Math.cos(a),1.05,.06*Math.sin(a))); add(kc,box(.5,.06,.5),'woodd',[0,1.08,0]); add(kc,box(.62,.55,.55),'wood',[0,1.39,0]); add(kc,box(.36,.46,.46),'woodd',[.42,1.39,0]); add(kc,cyl(.13,.22),'en',[-.41,1.39,0],[0,0,PI/2]); add(kc,cyl(.09,.02),'black',[-.525,1.39,0],[0,0,PI/2]); kc.rotation.y=PI*.72;
const ck=grp(wa,.95,1.75,-.5); add(ck,cyl(.95,.16,.95,64),'wood',[0,0,-.02],[PI/2,0,0]); add(ck,cyl(.85,.18,.85,64),'plate',[0,0,0],[PI/2,0,0]); add(ck,box(.14,.9,.14),'wood',[0,-1.3,-.03]); add(ck,box(.8,.1,.5),'wood',[0,-1.72,0]);
for (let i=0;i<12;i++) { const a=i*PI/6, m=add(ck,box(.045,i%3?.09:.17,.02),'black',[.74*Math.sin(a),.74*Math.cos(a),.1]); m.rotation.z=-a; }
const pie=add(ck,new THREE.CircleGeometry(.62,120,PI/2,2*PI),'en',[0,0,.105]); pie.scale.x=-1; const hand=grp(ck,0,0,.13); add(hand,box(.055,.72,.02),'acc',[0,.32,0]); add(ck,cyl(.07,.05),'black',[0,0,.14],[PI/2,0,0]);
const wtm=man(wa); wtm.g.position.set(-.18,0,1.0); add(wa,box(.38,.42,.38),'ctrl',[-.18,.21,.98]);

const SHOTS=[['calle',0],['caja',2.95],['rayos',5.9],['espera',9.35],['borra',12.35],['dos',14.05],['vos',16.3],['loop',18.6]];
const shotAt=t=>{ let i=0; while (i<SHOTS.length-1&&t>=SHOTS[i+1][1]-1e-6) i++; return i; };
const van=k=>.42+1.05*hash(k*3.7+.3);
function state(t) {
  const i=shotAt(t), id=SHOTS[i][0], t0=SHOTS[i][1], t1=SHOTS[i+1]?.[1]??DUR, u=seg(t,t0,t1), us=ss(u), is=(...a)=>a.includes(id), q=id==='loop'?t-DUR:t;
  st.visible=is('calle','loop','borra','dos','vos'); bx.visible=is('caja','rayos'); wa.visible=is('espera'); duo.visible=is('calle','loop','dos'); ghosts.forEach(({g})=>g(1)); vosG(1);
  const crowd=is('calle','loop'); people.forEach(({m,x,z,dir,sp,g},k)=>{ g(crowd?(q>0?ss(seg(q,van(k),van(k)+.42)):0):1); m.g.position.set(x*.78+dir*sp*q*.8,0,z); m.g.rotation.y=dir*PI/2; walk(m,q*7.5*dir*1+k*1.7); m.g.position.z=z; });
  coG(crowd?(q>0?ss(seg(q,.9,1.45)):0):1); co.position.set(-1.55+1.1*q,0,-3.9); cw.forEach(g=>g.rotation.z=-1.1*q/.42); hl.forEach((g,k)=>g.rotation.z=.45*Math.sin(q*9+(k%2?PI:0)+(k>1?1.2:0)));
  if (duo.visible) duoAt(t);
  if (crowd) { const z=eio(seg(q,1.55,2.25)), s=q>0?shake(t,.42,7,7):[0,0]; setCam(lerp(1.5+1.2*q,14,z),lerp(9.5,7,z),lerp(35,12.2,z),lerp(0,-1.2,z),lerp(2.35,1.06,z),lerp(1.2,2.2,z),s[0],-75+155*1+s[1]); }
  if (is('dos')) setCam(lerp(-16,8,us),lerp(7,5,us),lerp(12.8,12,us),-1.28,1.05,2.2,0,80);
  if (is('borra')) { const T=t-12.35, X=tt=>-2.3+2.7*tt, off=ss(seg(T,.95,1.6)); ghosts.forEach(({m,g},k)=>{ const tt=T-k*.13; m.g.position.set(X(tt),0,2.6); m.g.rotation.y=PI/2; walk(m,tt*8.5); m.g.position.z=2.6; const fade=k?.42+.085*k:.0; g(Math.max(k&&T<.35?1:fade,off*(1.1-.05*k)+.0)); }); setCam(lerp(-10,-4,us),9,lerp(14.8,14,us),lerp(-.6,.4,us),1.06,2.4,0,80); }
  if (is('vos')) { const w=t-17.55, go=w>0; vos.g.position.set(go?.0+1.5*w:0,0,2.4); vos.g.rotation.y=go?lerp(0,PI/2,ss(w/.18)):0; vos.pose(0); vos.arms[0].rotation.z=-.12; if (go) { walk(vos,w*8.5); vos.g.position.z=2.4; } else { vos.arms[1].rotation.z=.12+2.4*ss(seg(t,16.35,16.6))*(1-ss(seg(t,17.0,17.25))); vos.arms[1].rotation.z+=.25*Math.sin(t*16)*seg(t,16.5,16.6)*(1-seg(t,17,17.1)); } vosG(go?ss(seg(w,.12,.85)):0); setCam(lerp(-7,3,us),8,lerp(14.4,12.8,us),.35,1.02,2.3,0,80); }
  const showImg=v=>imG(1-v); beam0.visible=glow.visible=false; near.visible=true; near.position.set(0,0,0); subj.g.visible=false; RA.forEach(r=>{r.m1.visible=r.m2.visible=r.d.visible=false;}); showImg(0);
  if (is('caja')) { const o=eio(seg(t,3.75,4.45)); near.position.z=2.6*o; near.position.y=.25*o; near.scale.setScalar(Math.max(.001,1-o)); near.position.x=.8*o; near.visible=o<.97; const b=seg(t,5.0,5.45); if (b>0) { beam0.visible=true; const A=V(-2.3,HY,.01); rod(beam0,A,A.clone().lerp(V(BD-.07,HY,.01),Math.max(.01,b))); glow.visible=b>=1; glow.scale.setScalar(1+.1*Math.sin(t*20)); } setCam(lerp(-62,-40,eio(seg(t,3.0,4.6))),lerp(14,10,us),lerp(12.6,11.6,us),.55,1.0,0,0,80); }
  if (is('rayos')) { near.visible=false; subj.g.visible=true; pose1(subj); pose1(im); subj.arms[0].rotation.z+=.14*Math.sin(t*9); im.arms[0].rotation.z=subj.arms[0].rotation.z; const a=seg(t,6.05,6.8), b=seg(t,7.1,7.5); RA.forEach(r=>{ if (a>0) { r.m1.visible=true; rod(r.m1,r.a,r.a.clone().lerp(r.h,Math.max(.01,a))); r.d.visible=true; r.d.position.copy(r.a).lerp(r.h,a); } if (b>0) { r.m2.visible=true; rod(r.m2,r.h,r.h.clone().lerp(r.b,Math.max(.01,b))); const w=1-.5*seg(t,7.85,8.5); for (const m of [r.m1,r.m2]) { m.scale.x=m.scale.z=w; } r.d.scale.setScalar(w); r.d.position.copy(r.h).lerp(r.b,b); } }); showImg(ss(seg(t,7.4,8.0))); const z=eio(seg(t,7.85,8.5)); setCam(lerp(-24,-34,us)-6*z,lerp(8,7,us),lerp(21,10.6,z),lerp(-.86,.75,z),lerp(1.08,.98,z),0,0,80); }
  if (is('espera')) { const k=ss(seg(t,9.6,12.1)), a=2*PI*k*5/12; hand.rotation.z=-a; pie.geometry.setDrawRange(0,Math.round(120*k*5/12)*3); const tap=t*9; wtm.g.position.set(-.18,-.40,1.0); wtm.g.rotation.set(0,.35,0); wtm.pose(0); wtm.legs[0].rotation.set(-1.4,0,-.1); wtm.legs[1].rotation.set(-1.4+.1*Math.max(0,Math.sin(tap)),0,.1); const y=ss(seg(t,10.6,11.0))*(1-ss(seg(t,11.7,12.0))); wtm.arms[0].rotation.set(-.6,0,-.1); wtm.arms[1].rotation.set(-.6-.2*y,0,.12+2.1*y); wtm.arms[0].rotation.z=-.1-2.1*y; setCam(lerp(-12,8,us),lerp(9,6,us),lerp(18.4,17,us),.1,1.28,0,0,80); }
  return { id,t };
}
const SUBS=[[3.0,4.25,'Una cámara es'],[4.25,5.85,'una caja oscura<br>con un agujero.'],[6.0,7.2,'La luz entra derecho,'],[7.2,9.3,'se cruza y dibuja<br>todo al revés.'],[9.45,10.6,'Pero antes, cada foto'],[10.6,12.3,'tardaba<br>varios minutos.'],[12.45,14.0,'El que caminaba,<br>se borraba.'],[14.1,16.2,'Quedaron un cliente<br>y su lustrabotas.']];
E.run({ DUR,state,SUBS, EV:[[.42,'poof'],[1.55,'zoom'],[2.0,'two'],[2.95,'whoosh'],[3.75,'open'],[5.0,'light'],[5.9,'whoosh'],[6.05,'ray'],[7.1,'crossr'],[7.4,'image'],[9.35,'whoosh'],[9.6,'clock'],[12.35,'whoosh'],[13.3,'erase'],[14.05,'whoosh'],[16.3,'whoosh'],[17.55,'you'],[18.6,'whoosh']],
  text(t,S,{div,lab}) { const is=(...a)=>a.includes(S.id); document.getElementById('marco').style.display=is('calle','loop','borra','dos','vos')?'block':'none';
    if (is('calle')&&t>=1.9) { div('hook1','big',250,'Menos dos'); div('hook2','mid',368,'¿Por qué?'); } else if (is('calle','loop')) { div('hook','big',250,'Desaparecieron'); div('hook0','mid',368,'todos en esta foto'); }
    if (is('caja')) { if (t<5.0) div('c1','big',250,'Caja oscura'); else lab('l1',5.0,'Un agujero','left:150px;width:780px;text-align:center;',330,pr(V(-.06,HY+.1,0)),[540,398]); }
    if (is('rayos')) { div('r1','big',250,t<7.1?'Entra derecho':t<7.7?'Se cruza':'¡Al revés!'); }
    if (is('espera')) div('m1','big',250,t<10.6?'¿Un clic?':'Minutos');
    if (is('borra')) div('b1','big',250,t<13.25?'¿Caminabas?':'Borrado');
    if (is('dos')) { div('d1','big',250,'Quietos'); div('d2','mid',368,'París, hacia 1838'); }
    if (is('vos')) { div('v1','big',250,t<17.55?'¿Quieto?':'¿O borrado?'); div('cta','cta',1345,t<17.2?'¿Y vos?':'Votá con una palabra:<br>quieto o borrado'); }
  } });
