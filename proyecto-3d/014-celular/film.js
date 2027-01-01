// Así nació: el teléfono celular. Metros (el teléfono está agrandado a propósito). Cable corto, ladrillo abierto, el rival, las celdas y la torre de horas.
import { engine, THREE, V } from './base.js';
import { lerp, seg, ss, eo, eio, ei, spring } from '/core/lib.js';
const PAL={ paper:'#3A2B12', neutral:'#F2EBDC', dark:'#BBAF9C', ink:'#1B1206', energy:'#F5C02E', trans:'#62CFA4', ctrl:'#A996E6', accent:'#F2543A', man:'#D9AE8C' };
const E=engine(PAL), { scene,dg,add,box,cyl,sph,grp,rod,man,setCam,front,shake }=E, PI=Math.PI;
for (const [g,a,b] of [['n',PAL.neutral],['d',PAL.dark],['man',PAL.man],['en',PAL.energy],['tr',PAL.trans],['ctrl',PAL.ctrl],['acc',PAL.accent],['black','#3A3340'],['in','#4A4038'],['floor','#5C4622'],['wall','#6B532B'],['cell','#6B532B'],['ca','#6B532B','#2F8F70'],['cb','#6B532B','#2F8F70'],['riv','#8F8474',PAL.accent],['chip','#4B4460'],['off','#6E6558']]) dg(g,a,b);

// ── tiempos: inicio de cada frase (igual que VO en mix.py) y de cada plano
const L2=3.0, L3=7.35, L4=9.75, L5=13.65, L6=17.2;
const SHOTS=[['cable',0],['ladrillo',2.85],['rival',7.2],['celdas',9.6],['horas',13.5],['enchufe',17.1],['loop',19.3]], DUR=19.8;
const YANK=1.45, OPEN=5.0, WHO=8.37, CROSS=12.45, HALF=16.07;

// ── el ladrillo: 0,8 de alto, frente +z (teclado). near = media carcasa que se abre (+x)
const prof=()=>{ const s=new THREE.Shape(); [[-.12,-.40],[.17,-.40],[.18,-.30],[.07,-.19],[.05,.20],[.12,.27],[.12,.38],[.08,.41],[-.09,.41],[-.13,.33]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y)); s.closePath(); return s; };
const half=(w)=>{ const g=new THREE.ExtrudeGeometry(prof(),{depth:w,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2}); g.rotateY(-PI/2); return g; };   // ocupa x de -w a 0
function phone(parent) {
  const g=grp(parent), nr=grp(g); add(g,half(.09),'n',[-.012,0,0]); add(nr,half(.09),'n',[.102,0,0]);
  for (let r=0;r<4;r++) for (const x of [-.058,0,.058]) add(x>0?nr:g,box(.04,.055,.03),'black',[x,.13-r*.085,.058]);
  add(g,box(.12,.05,.02),'black',[0,.335,.13]); add(g,box(.12,.04,.02),'black',[0,-.35,.188]);
  add(g,cyl(.028,.07),'black',[-.03,.45,-.05]); add(g,cyl(.019,.27),'tr',[-.03,.60,-.05]);
  // adentro
  const ins=new THREE.ShapeGeometry(prof()); ins.rotateY(-PI/2); ins.scale(1,.9,.84); add(g,ins,'in',[.004,0,.002]);
  add(g,box(.05,.235,.19),'acc',[.03,-.235,-.005]); add(g,box(.02,.19,.145),'black',[.052,-.235,-.005]); const lv=grp(g,.058,-.325,-.005); add(lv,box(.022,.18,.13),'en',[0,.09,0]);
  add(g,box(.02,.36,.12),'ctrl',[.02,.09,-.035]); for (const [y,z,h,w] of [[.0,-.05,.07,.06],[.11,-.01,.05,.04],[.11,-.065,.05,.035],[.21,-.035,.06,.07]]) add(g,box(.03,h,w),'chip',[.03,y,z]);
  add(g,box(.04,.05,.06),'tr',[.03,.33,-.045]);
  // indicador en el costado de la tapa
  const bars=[]; add(nr,box(.012,.2,.15),'black',[.118,.10,-.04]); for (let i=0;i<4;i++) bars.push([add(nr,box(.014,.032,.11),'acc',[.122,.032+i*.045,-.04]),add(nr,box(.014,.032,.11),'en',[.122,.032+i*.045,-.04])]);
  return { g, nr, level:u=>{ lv.scale.y=Math.max(.001,u); lv.visible=u>.01; }, bars:(n,low)=>bars.forEach(([r,y],i)=>{ y.visible=i<n&&!low; r.visible=i<n&&!!low; }) };
}
const DN=V(0,-.41,-.03);
function cable(parent) { const s=[]; for (let i=0;i<14;i++) s.push([add(parent,cyl(.022,1),'en'),add(parent,sph(.022,10),'en')]); return (a,b,sag,wob=0)=>{ const P=u=>V(lerp(a.x,b.x,u),Math.max(.03,lerp(a.y,b.y,u)-sag*4*u*(1-u)+wob*Math.sin(PI*u)),lerp(a.z,b.z,u)); s.forEach(([m,j],i)=>{ const q=P((i+1)/14); rod(m,P(i/14),q); j.position.copy(q); }); }; }
const hold=(m,w=0)=>{ m.arms[0].rotation.set(-1.3+w,0,.28); m.arms[1].rotation.set(-1.3-w,0,-.28); };
const carry=(m,p,z=.47,y=1.50)=>{ m.g.add(p.g); p.g.position.set(0,y,z); p.g.rotation.set(.1,PI,0); };

// ── 1 y 6: pared con enchufe, reloj y el que no llega
const A=grp(); add(A,box(4.6,.08,2.6),'floor',[.15,-.04,0]); add(A,box(.1,2.45,2.2),'wall',[-1.32,1.22,-.1]); add(A,box(.05,.3,.24),'n',[-1.25,.62,.25]); for (const z of [-.045,.045]) add(A,box(.02,.06,.025),'black',[-1.222,.66,.25+z]);
const plug=add(A,box(.11,.13,.14),'en',[-1.17,.61,.25]); const PL=V(-1.12,.61,.25);
const mA=man(A), pA=phone(A), cA=cable(A); carry(mA,pA);
const ck=grp(A,-.62,1.90,-.55); add(ck,cyl(.43,.1,.43,48),'black',[0,0,-.02],[PI/2,0,0]); add(ck,cyl(.375,.12,.375,48),'n',[0,0,0],[PI/2,0,0]);
const pie=add(ck,new THREE.CircleGeometry(.35,120,PI/2,2*PI),'en',[0,0,.065]); pie.scale.x=-1; for (let i=0;i<12;i++) { const a=i*PI/6, m=add(ck,box(.025,i%3?.05:.09,.02),'black',[.31*Math.sin(a),.31*Math.cos(a),.07]); m.rotation.z=-a; }
const hh=grp(ck,0,0,.085), mh=grp(ck,0,0,.1); add(hh,box(.045,.2,.02),'acc',[0,.09,0]); add(mh,box(.026,.3,.02),'black',[0,.14,0]);
const clock=h=>{ hh.rotation.z=-h*PI/6; mh.rotation.z=-h*2*PI; pie.visible=h>.02; pie.geometry.setDrawRange(0,Math.round(120*Math.min(h,12)/12)*3); };

// ── 2: el ladrillo solo, sobre una base
const B=grp(); add(B,cyl(.5,.07,.5,64),'floor',[0,-.445,0]); const pB=phone(B); const rings=[0,1,2].map(()=>add(B,new THREE.TorusGeometry(1,.022,8,56),'tr'));

// ── 3: la llamada al rival
const C=grp(); add(C,box(4.4,.08,2),'floor',[0,-.04,0]); const mC=man(C), pC=phone(C), rv=man(C,'riv'); carry(mC,pC); mC.g.position.set(-.98,0,0); mC.g.rotation.y=PI/2; 
add(C,box(.5,.06,.6),'n',[.38,.78,0]); for (const x of [.18,.58]) for (const z of [-.24,.24]) add(C,box(.05,.76,.05),'d',[x,.38,z]);
const desk=grp(C,.38,.81,0); add(desk,box(.3,.1,.34),'ctrl',[0,.05,0]); add(desk,cyl(.1,.04,.12),'n',[0,.12,0]); const hs=grp(C); add(hs,box(.06,.3,.07),'ctrl'); for (const y of [-.14,.14]) add(hs,box(.11,.08,.09),'ctrl',[-.04,y,0]);
const pulses=[...Array(9)].map(()=>add(C,sph(.05,14),'tr'));
const arc=(u,o)=>o.set(lerp(-.55,.38,u),lerp(2.25,1.0,u)+.55*4*u*(1-u)*.9,0);

// ── 4: celdas hexagonales, una antena en cada una
const D=grp(), R=1.28, SX=Math.sqrt(3)*R, tops=[]; const tower=(x,z,g='n')=>{ for (const a of [.5,2.6,4.7]) { rod(add(D,cyl(.035,1),g),V(x+.27*Math.cos(a),0,z+.27*Math.sin(a)),V(x+.05*Math.cos(a),2.2,z+.05*Math.sin(a))); } for (const [y,r] of [[.7,.19],[1.35,.13]]) add(D,new THREE.TorusGeometry(r,.022,6,3),g,[x,y,z],[PI/2,0,0]); for (let i=0;i<3;i++) { const a=i*2.094+.52; add(D,box(.1,.36,.1),g==='n'?'tr':'off',[x+.14*Math.cos(a),2.24,z+.14*Math.sin(a)]); } tops.push(V(x,2.45,z)); };
const hex=(x,z,g)=>{ add(D,new THREE.CylinderGeometry(R*.96,R*.96,.1,6),g,[x,-.05,z]); };
hex(-SX/2,0,'ca'); hex(SX/2,0,'cb'); for (const x of [-SX,0,SX]) hex(x,-1.5*R,'cell'); tower(-SX/2,-.45); tower(SX/2,-.45); for (const x of [0]) tower(x,-1.75*R,'off');
const mD=man(D), pD=phone(D); carry(mD,pD); const beam=add(D,cyl(.02,1),'tr'), dots=[...Array(5)].map(()=>add(D,sph(.07,14),'tr'));

// ── 5: diez horas contra media
const F=grp(); add(F,box(3.6,.08,2),'floor',[0,-.04,0]); const bl=[...Array(10)].map((_,i)=>add(F,box(.42,.185,.42),'en',[-.9,.1+i*.2,0])); const slab=add(F,box(.42,.095,.42),'tr',[-.2,.05,.1]);
const mF=man(F), pF=phone(F); carry(mF,pF); mF.g.position.set(.92,0,0);

const shotAt=t=>{ let i=0; while (i<SHOTS.length-1&&t>=SHOTS[i+1][1]-1e-6) i++; return i; };
const o=V(0,0,0), wp=(p)=>{ p.g.updateWorldMatrix(true,false); return p.g.localToWorld(DN.clone()); };
function state(t) {
  const i=shotAt(t), id=SHOTS[i][0], t0=SHOTS[i][1], t1=SHOTS[i+1]?.[1]??DUR, u=seg(t,t0,t1), us=ss(u), is=(...a)=>a.includes(id);
  A.visible=is('cable','loop','enchufe'); B.visible=is('ladrillo'); C.visible=is('rival'); D.visible=is('celdas'); F.visible=is('horas');
  if (is('cable','loop')) { const q=id==='loop'?t-DUR:t, f=seg(q,YANK,YANK+.42), fall=ei(f), run=1-seg(q,YANK,YANK+.08), ph=q*17+1.1, tug=.05*Math.sin(q*8.5);
    clock(q<0?0:10*ss(seg(q,.1,2.6)));
    mA.g.position.set(lerp(-.12+tug+.05*q,-.55,eo(f)),lerp(0,-.46,fall)+.28*Math.sin(PI*f),.1); mA.g.rotation.set(0,PI/2,0,'YXZ'); mA.g.rotation.x=lerp(.42+tug*.9,-.22,eo(f)); hold(mA,.05*Math.sin(q*12));
    mA.legs[0].rotation.set(lerp(.62*Math.sin(ph)*run-.35*run,-1.38,ss(f)),0,-.08); mA.legs[1].rotation.set(lerp(-.62*Math.sin(ph)*run-.35*run,-1.38,ss(f)),0,.08); if (q>2) mA.legs[0].rotation.x+=.1*Math.sin((q-2)*14)*Math.exp(-(q-2)*3);
    pA.nr.visible=true; pA.bars(1+(q>.9)+(q>1.9),q<1.9); pA.g.rotation.x=.1+.06*Math.sin(q*12); cA(PL,wp(pA),lerp(0,.3,f),.03*Math.sin(q*40)*run); const s=q>0?shake(q,YANK+.42,12,8):[0,0];
    setCam(lerp(8,15,ss(seg(q,0,2.9))),7,lerp(14.2,13.3,ss(seg(q,0,2.9))),-.12,1.13,0,s[0],70+s[1]); }
  if (is('enchufe')) { clock(10*ss(seg(t,t0,t1))); mA.g.position.set(-.3,-.44,.1); mA.g.rotation.set(0,PI/2-.35,0,'YXZ'); mA.g.rotation.x=-.08; hold(mA,.03*Math.sin(t*5)); mA.legs[0].rotation.set(-1.38+.07*Math.max(0,Math.sin(t*9)),0,-.1); mA.legs[1].rotation.set(-1.38,0,.1); pA.nr.visible=true; pA.bars(1,1); if (Math.sin(t*13)<-.2) pA.bars(0); pA.g.rotation.x=.1; cA(PL,wp(pA),.3); setCam(lerp(24,14,us),8,lerp(12.6,13.3,us),-.12,1.13,0,0,70); }
  if (is('ladrillo')) { const dr=seg(t,t0,t0+.26), z=t0+.26, op=eio(seg(t,OPEN,OPEN+.55)); pB.g.position.set(0,.42*(1-ei(dr)),0); pB.g.rotation.set(0,0,.10*Math.sin((t-z)*22)*Math.exp(-Math.max(0,t-z)*7)*seg(t,z,z+.01)); pB.nr.visible=op<.98; pB.nr.position.set(.75*op,.1*op,0); pB.nr.rotation.y=.9*op; pB.nr.scale.setScalar(Math.max(.01,1-.9*ss(seg(op,.5,1)))); pB.bars(4); pB.level(1);
    rings.forEach((m,k)=>{ const c=((t-OPEN-.6)*.9+k/3), w=c%1; m.visible=t>OPEN+.6+k*.28; m.position.set(-.03,.72,-.05); m.scale.setScalar(.05+.24*w); m.quaternion.copy(E.camera.quaternion); });
    const s=shake(t,z,16,8); setCam(lerp(28,62,eio(seg(t,t0+.9,OPEN+.5)))+6*us,lerp(12,8,us),lerp(8.0,7.0,us),0,.19,0,s[0],60+s[1]); }
  if (is('rival')) { const a=ss(seg(t,WHO,WHO+.14)), j=seg(t,WHO+.02,WHO+.5); hold(mC,.04*Math.sin(t*9)); mC.g.rotation.x=.06*Math.sin(t*4); mC.legs[0].rotation.x=.08; mC.legs[1].rotation.x=-.08; pC.nr.visible=true; pC.bars(3);
    front('riv',t,WHO,.35,2.4,[0,1.5,0]); rv.g.position.set(.98,.26*Math.sin(PI*j),0); rv.g.rotation.set(0,-PI/2+lerp(.25,.85,a),0); rv.pose(0); const ring=t<WHO-.55;
    rv.arms[0].rotation.set(lerp(-.3,-2.9,a),0,-.1-.35*a); rv.arms[1].rotation.set(lerp(-.9*(ring?0:1),-2.9,a)-.25*Math.sin(t*22)*a,0,.1+.35*a); rv.arms[0].rotation.x-=.25*Math.cos(t*22)*a; 
    if (ring) { hs.position.set(.38,1.0+.02*Math.abs(Math.sin(t*40)),0); hs.rotation.set(PI/2,0,PI/2*0); desk.rotation.z=.05*Math.sin(t*42); } else { const h=ss(seg(t,WHO-.55,WHO-.25)); hs.rotation.set(PI/2*(1-h),0,.15*h); hs.position.set(lerp(.38,.80,h),lerp(1.0,1.60,h),lerp(0,.1,h)); desk.rotation.z=0; if (a>0) hs.position.y+=.26*Math.sin(PI*j); }
    pulses.forEach((m,k)=>{ const w=(t*.9+k/9)%1; arc(w,m.position); m.scale.setScalar((.5+.7*Math.sin(PI*w))*seg(t,t0+.05+w*.5,t0+.2+w*.5)+.001); });
    setCam(lerp(-16,10,us),lerp(9,6,us),lerp(16.6,15.4,us),0,1.2,0,0,50); }
  if (is('celdas')) { const v0=t0, x=t<CROSS-1.5?lerp(-1.75,-.95,seg(t,v0,CROSS-1.5)):lerp(-.95,.1,seg(t,CROSS-1.5,CROSS))+(t>CROSS?.62*(t-CROSS):0), moving=1, ph=t*8; mD.g.position.set(x,.03*Math.abs(Math.cos(ph)),.55); mD.g.rotation.set(0,PI/2,0); hold(mD); mD.legs[0].rotation.x=.45*Math.sin(ph)*moving; mD.legs[1].rotation.x=-.45*Math.sin(ph)*moving; pD.nr.visible=true; pD.bars(3);
    front('ca',t,t0+.35,.5,3,[0,0,.5]); if (t>=CROSS) { const k=seg(t,CROSS,CROSS+.5); E.dye.ca.R.value=3*(1-eo(k)); if (k>=1) E.dye.ca.R.value=-1; } front('cb',t,CROSS,.45,3,[-1.1,0,.5]);
    const from=mD.g.position.clone().add(V(.44,2.17,0)), on=t>t0+.45, to=tops[t<CROSS?0:1], g=t<CROSS?seg(t,t0+.45,t0+.85):seg(t,CROSS,CROSS+.22); beam.visible=on; rod(beam,from,from.clone().lerp(to,Math.max(.02,g))); dots.forEach((m,k)=>{ const w=(t*1.3+k/5)%1; m.visible=on&&g>=1; m.position.copy(from).lerp(to,w); });
    setCam(lerp(-10,10,us),lerp(27,23,us),lerp(28.5,26.5,us),0,.95,-.3,0,60); }
  if (is('horas')) { const n=10*seg(t,t0+.1,L5+1.3); bl.forEach((m,k)=>{ const w=seg(n,k,k+1); m.visible=w>0; m.position.y=.1+k*.2+.5*(1-eo(w)); }); const d=seg(t,HALF-.16,HALF); slab.visible=d>0; slab.position.y=.05+1.5*(1-ei(d)); slab.scale.setScalar(1+.25*Math.exp(-Math.max(0,t-HALF)*6)*Math.sin(Math.max(0,t-HALF)*24));
    const dead=eio(seg(t,HALF,HALF+.45)); mF.g.rotation.set(0,-PI/2+.25,0,'YXZ'); mF.g.rotation.x=.0+.42*dead; hold(mF,.04*Math.sin(t*9)*(1-dead)); mF.arms.forEach(a=>a.rotation.x+=.55*dead); mF.legs.forEach(l=>l.rotation.x=-.42*dead); pF.g.position.y=1.5-.30*dead; pF.g.rotation.x=.1+.5*dead; pF.nr.visible=true; pF.bars(t<HALF?4:t<HALF+.12?2:1,t>=HALF+.12); if (t>HALF+.3&&Math.sin(t*16)<0) pF.bars(0); const s=shake(t,HALF,12,8);
    setCam(lerp(-14,6,us),lerp(11,8,us),lerp(14.3,13.4,us),-.05,1.08,0,s[0],65+s[1]); }
  return { id,t };
}
const SUBS=[[L2,L2+1.9,'En 1973,<br>este ladrillo'],[L2+1.9,7.15,'hizo la primera<br>llamada celular.'],[L3,WHO-.05,'¿Y a quién llamaron?'],[WHO-.05,9.55,'¡A la competencia!'],[L4,L4+1.9,'Tu voz viaja por radio<br>a una antena.'],[L4+1.9,CROSS-.05,'Caminás...'],[CROSS-.05,13.45,'y la agarra otra.'],[L5,L5+1.45,'¿Y esas diez horas<br>de carga?'],[L5+1.45,HALF,'Alcanzaban...'],[HALF,17.05,'¡para media hora!']];
E.run({ DUR,state,SUBS, EV:[[.02,'hit'],[YANK,'yank'],[YANK+.42,'fall'],[SHOTS[1][1]+.26,'drop'],[OPEN,'open'],[OPEN+.6,'wave'],[7.2,'whoosh'],[WHO-.55,'pick'],[WHO,'who'],[9.6,'whoosh'],[10.05,'link'],[CROSS,'cross'],[13.5,'whoosh'],[13.6,'build'],[HALF,'half'],[17.1,'whoosh'],[19.3,'whoosh']],
  text(t,S,{div}) { const is=(...a)=>a.includes(S.id);
    if (is('cable','loop')) { div('hook','big',250,'10 horas'); div('hook0','mid',368,is('cable')&&t>=1.34?'¿para hablar cuánto?':'de carga'); }
    if (is('ladrillo')) { div('b1','big',250,t<OPEN?'1973':'Por dentro'); div('b2','mid',368,t<OPEN?'pesaba 1,1 kg':'antena, radio y batería'); }
    if (is('rival')) { div('r1','big',250,t<WHO?'¿A quién?':'¡Al rival!'); div('r2','mid',368,t<WHO?'suena un teléfono':'y atendió'); }
    if (is('celdas')) { div('c1','big',250,t<CROSS?'Tu antena':'¡La siguiente!'); div('c2','mid',368,t<CROSS?'cubre una zona':'sin cortar la llamada'); }
    if (is('horas')) { div('h1','big',250,t<HALF?'10 horas':'Media hora'); div('h2','mid',368,t<HALF?'de carga':'de charla'); }
    if (is('enchufe')) { div('e1','big',250,'Sin batería'); div('e2','mid',368,'¿quién vive así?'); div('cta','cta',1345,'Mandáselo a alguien<br>que vive sin batería'); }
  } });
