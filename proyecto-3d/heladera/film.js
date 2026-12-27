// Así nació: la heladera. Metros. Frente hacia -x, fondo hacia +x; se corta quitando el lateral (+z).
import { engine, THREE, V } from './base.js';
import { clamp, lerp, seg, ss, eo, eio, hash, spring } from '/core/lib.js';
const PAL={ paper:'#33264A', neutral:'#EFE8DA', dark:'#BFB5A8', ink:'#1A1029', energy:'#F0BC3E', trans:'#6CC7A6', accent:'#F2543A', cold:'#9BD4F5', gas:'#B7D843', man:'#C4A98C', wood:'#C98F5A', floor:'#4A3967' };
const E=engine(PAL), { scene,dye,dg,add,box,cyl,sph,grp,rod,pipe,man,setCam,front,shake,pr }=E, DUR=18.75, C=x=>new THREE.Color(x);
for (const [g,a,b] of [['n',PAL.neutral],['d',PAL.dark],['in','#DCEAF0'],['man',PAL.man],['wood',PAL.wood],['ice',PAL.cold],['floor',PAL.floor],['gas',PAL.gas],['acc',PAL.accent],['pipe',PAL.dark,PAL.trans],['comp',PAL.neutral,PAL.energy],['milk','#FFFDF6'],['green','#7DBB5C'],['oran','#EE9340'],['egg','#E9C9A4'],['cheese','#F4CF55'],['red','#D9453A']]) dg(g,a,b);

// ── heladera: gabinete 0,95 de fondo, 1,05 de ancho; zócalo con compresor
const fr=grp(), Y0=.62, Y1=2.42, D=.48, Z=.52, T=.08;
add(fr,box(T,Y1-Y0,2*Z),'n',[D-T/2,(Y0+Y1)/2,0]); add(fr,box(2*D,T,2*Z),'n',[0,Y1-T/2,0]); add(fr,box(2*D,T,2*Z),'n',[0,Y0+T/2,0]); add(fr,box(2*D-T,Y1-Y0-2*T,T),'in',[-T/2,(Y0+Y1)/2,-Z+T/2]);
const side=grp(fr); add(side,box(2*D-T,Y1-Y0-2*T,T),'n',[-T/2,(Y0+Y1)/2,Z-T/2]); add(side,box(2*D,.44,.05),'n',[0,.38,Z-.03]);
for (const y of [1.02,1.42]) add(fr,box(2*D-T-.04,.025,2*Z-2*T),'d',[-T/2+.0,y,0]);
add(fr,box(2*D,.44,.05),'n',[0,.38,-Z+.03]); add(fr,box(2*D,.05,2*Z),'n',[0,.18,0]); for (const x of [-1,1]) for (const z of [-1,1]) add(fr,cyl(.035,.16,.05),'d',[x*(D-.06),.08,z*(Z-.06)]);
const door=grp(fr,-D,0,-Z); add(door,box(.09,Y1-Y0-.02,2*Z),'n',[-.045,(Y0+Y1)/2,Z]); add(door,box(.05,.3,.05),'d',[-.13,1.55,2*Z-.13]); add(door,box(.02,.12,.36),'d',[-.1,2.16,Z]);
const grille=grp(fr); for (let i=0;i<5;i++) add(grille,box(.03,.035,.8),'d',[-D-.01,.24+i*.07,0]);
// comida [grupo, posición ordenada, geometría]; en el caos salta y queda torcida
const foods=[]; const food=(geos,x,y,z,k)=>{ const g=grp(fr,x,y,z); for (const [geo,c,p,r] of geos) add(g,geo,c,p,r); foods.push({g,p:V(x,y,z),k}); return g; };
food([[cyl(.065,.26),'milk',[0,.13,0]],[cyl(.065,.09,.03),'milk',[0,.305,0]],[cyl(.035,.03),'red',[0,.365,0]]],-.24,1.44,.12,1); food([[cyl(.065,.26),'milk',[0,.13,0]],[cyl(.065,.09,.03),'milk',[0,.305,0]],[cyl(.035,.03),'red',[0,.365,0]]],-.24,1.44,-.12,2);
food([[box(.26,.12,.2),'cheese',[0,.06,0]]],.12,1.44,.1,3); food([[sph(.085),'red',[0,.085,0]],[cyl(.008,.05),'green',[0,.18,0]]],-.24,1.04,.26,4); food([[sph(.085),'red',[0,.085,0]],[cyl(.008,.05),'green',[0,.18,0]]],-.24,1.04,.05,5); food([[sph(.085),'oran',[0,.085,0]]],-.24,1.04,-.17,6);
food([[sph(.13),'green',[0,.12,0]]],.14,1.04,.08,7); food([[box(.44,.1,.3),'d',[0,.05,0]],...[-1,0,1].flatMap(i=>[-1,1].map(j=>[sph(.055).scale(1,1.25,1),'egg',[i*.13,.12,j*.07]]))],-.12,.71,.14,8); food([[cyl(.012,.3,.05),'oran',[0,.05,0],[0,0,Math.PI/2]],[cyl(.03,.1,.05),'green',[.19,.05,0],[0,0,-Math.PI/2]]],.12,.71,-.2,9);
// circuito cerrado: compresor → fondo (condensador) → válvula → adentro (evaporador) → compresor
const cz=.0, pts=[V(.02,.44,cz),V(.02,.53,cz),V(.62,.53,cz)]; for (let i=0;i<6;i++) { const y=.72+i*.27; pts.push(V(i%2?.62:.92,y,cz),V(i%2?.62:.92,y+.0,cz)); if (i<5) pts.push(V(i%2?.62:.92,y+.27-.0,cz)); }
const cond0=2; const P0=[V(.02,.42,cz),V(.02,.53,cz),V(.6,.53,cz)]; { let x=.6; for (let i=0;i<7;i++) { const y=.70+i*.235; P0.push(V(x,y,cz)); x=x===.6?.94:.6; P0.push(V(x,y,cz)); } } // zigzag de atrás
P0.push(V(.94,2.28,cz),V(.55,2.28,cz),V(.34,2.28,cz)); { let x=.34; for (let i=0;i<4;i++) { const y=2.2-i*.14; P0.push(V(x,y,cz)); x=x===.34?-.28:.34; P0.push(V(x,y,cz)); } } P0.push(V(.36,1.70,cz),V(.36,.47,cz),V(-.2,.47,cz),V(-.2,.42,cz));
const pc=[]; for (const p of P0) if (!pc.length||pc.at(-1).distanceTo(p)>.02) pc.push(p); const R=pipe(pc,.055), tubeM=add(fr,R.tube(0,1,.021,900),'pipe'); tubeM.position.z=0;
const uC0=R.frac(V(.6,.6,0)), uC1=R.frac(V(.94,2.26,0)), uV=R.frac(V(.5,2.28,0)), uE1=R.frac(V(.36,1.70,0)); add(fr,sph(.055),'comp',[.55,2.28,0]);
// calor de cada gota: frío después de la válvula, se calienta adentro, muy caliente tras el compresor, se enfría atrás
const heat=u=>u<uC0?1:u<uC1?1-.8*seg(u,uC0,uC1):u<uV?.2:u<uE1?.02+.6*seg(u,uV,uE1):.62+.1*seg(u,uE1,1), hot=C(PAL.accent), cold=C(PAL.cold), toxic=C(PAL.gas), beads=[], NB=64;
for (let i=0;i<NB;i++) { const c={ colA:{value:C(PAL.cold)}, colB:{value:C(PAL.cold)}, O:{value:V(0,0,0)}, R:{value:-1}, wet:{value:.1} }; beads.push({ m:add(fr,sph(.036,16),c), c, u:i/NB }); }
// compresor: cilindro abierto, pistón y volante
const cp=grp(fr,-.09,.32,0); add(cp,box(.34,.03,.24),'comp',[0,.115,0]); add(cp,box(.03,.2,.24),'comp',[-.17,.03,0]); add(cp,box(.03,.2,.24),'comp',[.17,.03,0]); add(cp,box(.34,.2,.03),'comp',[0,.03,-.12]); const pis=add(cp,box(.29,.05,.2),'d',[0,0,0]), crank=grp(cp,.33,-.02,.06); add(crank,cyl(.085,.04),'comp',[0,0,0],[Math.PI/2,0,0]); add(crank,cyl(.02,.06),'acc',[.055,0,.02],[Math.PI/2,0,0]);
// partículas de calor (rojas): de la comida al caño frío, y del caño de atrás al aire
const heats=[]; for (let i=0;i<34;i++) heats.push({ m:add(fr,new THREE.OctahedronGeometry(.03),'acc'), k:i });
// gas que se escapa
const puffs=[]; for (let i=0;i<30;i++) puffs.push({ m:add(scene,sph(.2,18),'gas'), k:i });
const floor=grp(); add(floor,cyl(2.1,.08,2.1,72),'floor',[.15,-.04,0]);
const who=man(scene);

// ── el hielo: carro, barras, balanza
const ice=grp(), cart=grp(ice); add(cart,box(2.5,.1,1.2),'wood',[0,.75,0]); for (const z of [-.6,.6]) for (const y of [.95,1.2]) add(cart,box(2.5,.12,.05),'wood',[0,y,z]); for (const x of [-1.22]) add(cart,box(.05,.4,1.2),'wood',[x,1.0,0]);
for (const z of [-.35,.35]) add(cart,box(1.7,.06,.06),'wood',[2.0,.7,z]); const whe=[]; for (const x of [-.75,.75]) for (const z of [-.72,.72]) { const g=grp(cart,x,.5,z); add(g,new THREE.TorusGeometry(.45,.045,10,44),'red'); add(g,cyl(.08,.12),'red',[0,0,0],[Math.PI/2,0,0]); for (let i=0;i<8;i++) rod(add(g,cyl(.02,1),'red'),V(0,0,0),V(.44*Math.cos(i*.785),.44*Math.sin(i*.785),0)); whe.push(g); }
const blocks=[]; for (const [x,y,z] of [[-.75,1.0,-.28],[-.05,1.0,-.28],[.65,1.0,-.28],[-.75,1.0,.28],[-.05,1.0,.28],[-.4,1.42,-.1],[.3,1.42,-.1]]) { const m=add(cart,box(.6,.4,.48),'ice',[x,y,z]); blocks.push(m); }
const bar=grp(ice); add(bar,box(.6,.4,.48),'ice'); const sc=grp(ice,1.05,0,1.75); add(sc,box(.75,.12,.6),'d',[0,.06,0]); add(sc,box(.12,.62,.12),'d',[0,.4,-.12]); add(sc,cyl(.31,.1,.31,48),'n',[0,.86,-.1],[Math.PI/2,0,0]); const needle=grp(sc,0,.86,-.03); add(needle,box(.03,.24,.02),'acc',[0,.11,0]); 
const plate=grp(sc,0,1.28,0); add(plate,box(.8,.05,.6),'d'); add(sc,cyl(.03,.2),'d',[0,1.17,0]);
const groundI=add(ice,box(8,.1,5.2),'floor',[0,-.05,.4]);

const SHOTS=[['toxic',0],['ice',2.5],['saw',6.0],['in',8.75],['back',10.42],['leak',11.95],['end',15.42],['loop',18.3]];
const shotAt=t=>{ let i=0; while (i<SHOTS.length-1&&t>=SHOTS[i+1][1]-1e-6) i++; return i; };
const LEAK=V(.9,.75,.05);
function state(t) {
  const i=shotAt(t), id=SHOTS[i][0], t0=SHOTS[i][1], t1=SHOTS[i+1]?.[1]??DUR, u=seg(t,t0,t1), us=ss(u), is=(...a)=>a.includes(id), q=id==='loop'?t-DUR:t;
  ice.visible=is('ice'); fr.visible=floor.visible=!is('ice'); who.g.visible=is('toxic','loop','leak'); fr.rotation.set(0,0,0); fr.position.set(0,0,0); door.rotation.y=0; side.position.set(0,0,0); side.scale.x=1; side.visible=true;
  const open=is('saw','in','back','leak'), flow=open; tubeM.visible=true; beads.forEach(b=>b.m.visible=flow); grille.visible=!open; heats.forEach(h=>h.m.visible=false); puffs.forEach(p=>p.m.visible=false);
  dye.pipe.R.value=open?1e5:-1; dye.comp.R.value=open?1e5:-1; for (const f of foods) { f.g.visible=true; f.g.position.copy(f.p); f.g.rotation.set(0,0,0); }
  const sp=.13*t; for (const b of beads) { const v=(b.u+sp)%1; R.at(v,b.m.position); b.m.position.z+=.004; b.c.colA.value.copy(cold).lerp(hot,heat(v)); if (id==='leak') { const k=ss(seg(t,12.45+.75*v,12.65+.75*v)); b.c.colA.value.lerp(toxic,k); b.m.scale.setScalar(1+.55*k); } else b.m.scale.setScalar(1); }
  const w=t*15; pis.position.y=.045*Math.sin(w)-.0; crank.rotation.z=-w;
  // gas: sale del rincón de atrás abajo y crece hacia adelante
  const gas=(tt,o,dir,n,sz,spd)=>puffs.slice(0,n).forEach(({m,k})=>{ const b=hash(k*3.1)*.75, a=tt-b*.9; if (a<=0) return; m.visible=true; const e=1-Math.exp(-a*spd), an=(hash(k*7.7)-.5)*2.1; m.position.set(o.x+dir*e*(1.1+1.0*hash(k+.5))*Math.cos(an),Math.max(.14,o.y+e*(.15+1.0*hash(k*1.9))+.12*a),o.z+e*1.3*Math.sin(an)); m.scale.setScalar(sz*(.25+.95*e)*(.7+.6*hash(k*5.3))); });
  if (is('toxic','loop')) { const k=Math.max(0,q-.1); fr.rotation.z=.022*Math.sin(q*58)*(q>0?Math.exp(-k*.5):0); fr.position.y=q>0?.012*Math.abs(Math.sin(q*41)):0; gas(q-.05,V(-.35,.3,.35),-1,30,.78,1.6);
    const j=ss(seg(q,.2,.6)); who.g.position.set(-1.15-.5*j,.22*Math.sin(Math.PI*seg(q,.18,.55)),.12-.3*j); who.g.rotation.y=Math.PI*.62; who.g.rotation.z=0; who.pose(j*(1-.0*q),.45*Math.sin(q*13)*seg(q,.6,.8)); const s=shake(q,.1,20,6); setCam(-52+3*q,9,14.6-1.0*ss(clamp((q+.5)/2.5)),-.55,1.21,.05,s[0],80+s[1]); }
  if (is('ice')) { const a=eo(seg(t,2.35,3.5)), x=lerp(-5.5,-.35,a); cart.position.set(x,.0,-.35); cart.position.y=.02*Math.abs(Math.sin(x*6)); whe.forEach(g=>g.rotation.z=-x/.45); const TB=3.75, TL=4.35, f=seg(t,TB,TL); bar.visible=t>TB-.45; blocks[4].visible=t<=TB-.45; const lift=ss(seg(t,TB-.45,TB));
    const A=V(x-.05,1.0,-.07), B=V(1.05,1.505,1.75); bar.position.lerpVectors(A,B,f); bar.position.y=lerp(1.0+.5*lift,1.505,f)+1.5*f*(1-f)+(t>TL?-.05*Math.exp(-(t-TL)*7)*Math.cos((t-TL)*30):0); bar.rotation.y=f*Math.PI; bar.rotation.x=0; const nd=t>TL?spring(t-TL,11,.42):0; needle.rotation.z=-2.0*nd; plate.position.y=1.28-.04*nd; if (t>TL) bar.position.y-=.04*nd;
    const s=shake(t,TL,16,9), z=eio(seg(t,4.0,4.75)); setCam(lerp(24,14,z)+2*u,lerp(12,7,z),lerp(17,10.6,z),lerp(.1,1.0,z),lerp(.95,.93,z),lerp(.2,1.5,z),s[0],70+s[1]); }
  const heatIn=(n,o)=>heats.slice(0,n).forEach(({m,k})=>{ const v=(t*.85+hash(k*2.3))%1, f=foods[k%7].p, x0=f.x+(hash(k)-.5)*.2, y0=f.y+.2; m.visible=true; m.position.set(lerp(x0,.05+(hash(k*4)-.5)*.5,ss(v)),lerp(y0,1.80,v*v*.4+v*.6),.3-.18*v+.05*Math.sin(k)); m.scale.setScalar(o*Math.sin(Math.PI*Math.min(1,v*1.05))+.001); m.rotation.set(t*2+k,t*3,0); });
  const heatOut=(n,o)=>heats.slice(-n).forEach(({m,k})=>{ const v=(t*.7+hash(k*2.9))%1; m.visible=true; m.position.set(.98+.75*v,.7+1.35*hash(k*1.7)+.25*v,.05+(hash(k*3.3)-.5)*.5*v+.05); m.scale.setScalar(o*(1-v)*Math.min(1,v*8)*2.0+.001); m.rotation.set(t*2+k,t*3,0); });
  if (is('saw')) { const a=eio(seg(t,6.15,6.75)); side.scale.x=Math.max(.001,1-a); side.position.x=-.48*a; side.visible=a<.985; tubeM.visible=true; const c=eio(seg(t,6.0,6.9)); beads.forEach(b=>b.m.visible=t>6.45); dye.comp.R.value=1e5; if (t>7.2) heatIn(20,1.15); if (t>7.35) heatOut(14,1.15); setCam(lerp(-40,8,c)+4*u,lerp(9,5,c),lerp(15,13.6,c),lerp(0,.24,c),1.2,0,0,75); }
  if (is('in','back','leak')) side.visible=false;
  if (is('in')) { heatIn(24,1); setCam(lerp(-14,-6,us),6,lerp(8.0,7.4,us),.03,1.80,0,0,75); }
  if (is('back')) { heatOut(22,1.0); setCam(lerp(20,12,us),5,lerp(10.4,9.7,us),.72,1.5,0,0,75); }
  if (is('leak')) { const z=ss(seg(t,13.55,14.2)); const g=t-13.75; if (t<13.6) { heatOut(8,.8); } gas(g,LEAK,1,30,.62,1.9); if (g>0) fr.rotation.z=.008*Math.sin(t*60)*Math.exp(-g*2); const j=ss(seg(t,14.0,14.4)); who.g.position.set(1.95+.4*j,.18*Math.sin(Math.PI*seg(t,13.95,14.35)),.35); who.g.rotation.y=-Math.PI*.35; who.pose(j,.4*Math.sin(t*13)*j); who.g.visible=t>13.0; who.g.position.x+=1.6*(1-eo(seg(t,13.0,13.7))); const s=shake(t,13.75,18,8); setCam(lerp(26,16,us),lerp(7,8,z),lerp(12.2,14.6,z),lerp(.85,1.0,z),lerp(1.28,1.24,z),0,s[0],75+s[1]); }
  if (is('end')) { const o=eo(seg(t,15.5,15.95)); door.rotation.y=-1.95*o; side.visible=true; const ch=seg(t,16.62,17.2); foods.forEach((f,k)=>{ if (ch<=0) return; const a=clamp(ch*1.5-k*.05), h=x=>hash(k*x)-.5; f.g.position.set(f.p.x+h(3.1)*.2*a,f.p.y+.22*Math.sin(Math.PI*a)*(1+hash(k)*.4)+(a>=1?0:0)+.05*a*hash(k*9),f.p.z+h(5.7)*.2*a); f.g.rotation.set(h(2.2)*2.6*a,h(4.4)*2*a,h(8.8)*2.8*a); }); if (ch>0&&ch<1) fr.rotation.z=.015*Math.sin(t*60); setCam(lerp(-66,-60,us),lerp(9,7,us),lerp(14.6,13.4,us),-.25,1.2,0,0,75); }
  return { id,t };
}
const SUBS=[[2.65,4.4,'Antes, el frío<br>venía en carro:'],[4.4,5.95,'barras de hielo,<br>por kilo.'],[6.1,7.4,'La eléctrica<br>no fabrica frío:'],[7.4,8.72,'saca calor.'],[8.85,10.42,'Un gas se lleva<br>el calor de adentro,'],[10.42,11.93,'y lo suelta atrás.'],[12.0,13.75,'El problema:<br>ese gas era tóxico,'],[13.75,15.4,'y a veces<br>se escapaba.']];
E.run({ DUR,state,SUBS, EV:[[.1,'leak'],[.2,'jump'],[2.5,'whoosh'],[2.6,'cart'],[3.75,'lift'],[4.35,'weigh'],[6.0,'whoosh'],[6.3,'section'],[7.35,'dye'],[8.75,'whoosh'],[10.42,'whoosh'],[11.95,'whoosh'],[12.5,'toxic'],[13.75,'leak2'],[14.0,'jump2'],[15.42,'whoosh'],[15.5,'door'],[16.65,'chaos'],[18.3,'whoosh']],
  text(t,S,{div,lab}) { const is=(...a)=>a.includes(S.id);
    if (is('toxic','loop')) { div('hook0','mid',255,'Las primeras heladeras'); div('hook','big',338,'podían matarte'); }
    if (is('ice')) { div('i1','big',250,t<4.4?'Sin enchufe':'Por kilo'); div('i2','mid',368,t<4.4?'El frío se repartía':'y se derretía'); }
    if (is('saw')) div('s1','big',250,t<7.4?'No fabrica frío':'Saca calor');
    if (is('in')) lab('l1',8.8,'Caño frío','left:150px;width:780px;text-align:center;',330,pr(V(-.05,2.2,.03)),[540,398]);
    if (is('back')) lab('l2',10.5,'Calor afuera','left:150px;width:780px;text-align:center;',330,pr(V(.78,2.11,.03)),[540,398]);
    if (is('leak')) { div('g1','big',250,'Gas tóxico'); div('g2','mid',368,'Años 20'); }
    if (is('end')) { div('e1','big',250,t<16.62?'¿Ordenada?':'¿O un caos?'); if (t<16.62) {} if (t>17.35) div('cta','cta',1345,'Contá la verdad<br>en los comentarios'); else div('cta0','cta',1345,'¿Tu heladera?'); }
  } });
