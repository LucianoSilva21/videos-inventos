// Así nació: el motor a vapor. Metros. Máquina de Newcomen (1712) sobre una mina inundada, cortada por el frente (+z); después, la de Watt y una locomotora.
import { engine, THREE, V } from './base.js';
import { clamp, lerp, seg, ss, eo, eio, ei, hash, spring } from '/core/lib.js';
const PAL={ paper:'#14362F', neutral:'#EFE8DA', dark:'#BFB5A8', ink:'#0C1F1B', energy:'#F0BC3E', trans:'#6CC7A6', ctrl:'#A996E6', accent:'#F2543A', water:'#4FA9E8', cold:'#9BD4F5', man:'#D6B08C', wood:'#C98F5A', rock:'#8A7465', rockd:'#6B594D', soil:'#5E8A4E' };
const E=engine(PAL), { scene,dg,add,box,cyl,sph,grp,rod,man,setCam,shake,pr }=E, DUR=19.5, PI=Math.PI;
for (const [g,a] of [['n',PAL.neutral],['d',PAL.dark],['man',PAL.man],['wood',PAL.wood],['rock',PAL.rock],['rockd',PAL.rockd],['soil',PAL.soil],['water',PAL.water],['cold',PAL.cold],['acc',PAL.accent],['en',PAL.energy],['tr',PAL.trans],['ctrl',PAL.ctrl],['steam','#FFFDF6'],['fire','#FF8A2B'],['coal','#3A3533'],['brick','#C9755A'],['copper','#D79A62'],['black','#4B5160']]) dg(g,a);
const half=(r,h,o=0)=>new THREE.CylinderGeometry(r,r,h,40,1,true,PI/2+o,PI-2*o);           // media caña: abierta hacia +z
const M=scene;

// ── mina: galería cortada, agua, puntales
const mine=grp(M), FL=-3.2, RF=-.9, SX=1.7;                                                   // piso, techo, x del pozo
add(mine,box(6,.35,1.9),'rock',[0,FL-.175,0]); add(mine,box(6,2.3,.1),'rockd',[0,(FL+RF)/2,-.95]);
for (const x of [-3.05,3.05]) add(mine,box(.35,2.65,1.9),'rock',[x,FL+.97,0]);
const thin=grp(mine), top=grp(mine); for (const [a,b] of [[-3.2,SX-.35],[SX+.35,3.2]]) { add(thin,box(b-a,.3,1.9),'rock',[(a+b)/2,RF+.15,0]); add(top,box(b-a,-RF,1.9),'rock',[(a+b)/2,RF/2,0]); add(top,box(b-a,.09,1.94),'soil',[(a+b)/2,.0,0]); }
add(top,box(.75,.9,.1),'rockd',[SX,RF/2,-.9]);
for (const x of [-1.75,.75]) { for (const z of [-.7]) add(mine,box(.18,2.3,.18),'wood',[x,(FL+RF)/2,z]); add(mine,box(.18,.18,1.6),'wood',[x,RF-.1,-.05]); }
for (let i=0;i<9;i++) add(mine,new THREE.DodecahedronGeometry(.13+.1*hash(i)),'coal',[-2.7+i*.62,FL+.35+1.7*hash(i*3.3),-.88]);
const lamp=grp(mine,-1.2,RF-.02,.35); add(lamp,cyl(.012,.3),'d',[0,-.15,0]); add(lamp,cyl(.09,.2),'en',[0,-.4,0]); add(lamp,cyl(.11,.04),'d',[0,-.52,0]); add(lamp,cyl(.03,.08,.11),'d',[0,-.27,0]);
// agua: caja con la tapa ondulada
const WX=5.75, wg=new THREE.BoxGeometry(WX,1,1.8,60,1,8), wat=add(mine,wg,'water'), wp=wg.attributes.position, w0=wp.array.slice();
const wave=(x,z,t)=>.045*Math.sin(x*2.6+t*5)+.03*Math.sin(x*4.9-t*6.3+z*2);
function water(lv,t,amp=1) { for (let i=0;i<wp.count;i++) { const y=w0[i*3+1]; wp.array[i*3+1]=y>0?lv-FL+amp*wave(w0[i*3],w0[i*3+2],t):0; } wp.needsUpdate=true; wg.computeVertexNormals(); wat.position.set(0,FL,0); wat.visible=lv>FL+.03; }
const spray=[]; for (let i=0;i<70;i++) spray.push(add(M,sph(.05,10),'cold'));
const leak=[-2.35,.15].map(x=>{ const g=grp(mine,x,0,-.55); const m=add(g,cyl(.1,1,.07),'cold'); return {g,m,x}; });
const miner=man(M); add(miner.g,sph(.15).scale(1,.62,1),'en',[0,1.72,0]); add(miner.g,cyl(.2,.025),'en',[0,1.70,0]); add(miner.g,cyl(.04,.05),'steam',[0,1.75,.16],[PI/2,0,0]);
// parte sumergida del minero: se tiñe de azul por debajo del nivel del agua (frente plano: esfera enorme con centro muy abajo)
const sub=[1.13,.41].map((y,k)=>{ const d=dg('man'+k,PAL.man,'#6FA0C4'); d.O.value.set(0,-40,0); return {d,y}; }); { const L=[...miner.g.children].flatMap(c=>c.isMesh?[c]:[]); const paint=(m,k)=>{ Object.assign(m.material.uniforms,sub[k].d); }; paint(L[0],0); miner.legs.forEach(g=>paint(g.children[0],1)); }
const soak=lv=>sub.forEach(({d,y})=>d.R.value=lv===null?-1:40+lv-miner.g.position.y-y);
const buck=grp(M); add(buck,cyl(.17,.3,.21),'wood'); add(buck,cyl(.2,.04,.205),'d',[0,.08,0]); add(buck,cyl(.18,.04,.185),'d',[0,-.08,0]);

// ── máquina de Newcomen
const eng=grp(M), CX=-1.7, R=.42, C0=1.5, C1=2.95, P0=1.66, P1=2.62, BY=3.95, BL=1.7;
add(eng,box(1.9,.42,1.5),'brick',[CX,.21,0]); add(eng,box(.95,.32,.06),'coal',[CX,.2,.76]);
const flames=[]; for (let i=0;i<7;i++) flames.push(add(eng,new THREE.ConeGeometry(.09,.34,9),i%2?'en':'fire',[CX-.36+i*.12,.2,.8]));
add(eng,half(.78,.5),'copper',[CX,.67,0]); add(eng,new THREE.SphereGeometry(.78,40,16,PI,PI,0,PI/2).scale(1,.55,1),'copper',[CX,.92,0]); // caldera, mitad de atrás (theta de la esfera: PI..2PI mira a -z)
add(eng,cyl(.77,.03,.77,40),'copper',[CX,.43,0]); add(eng,new THREE.CylinderGeometry(.75,.75,.4,40,1,false,PI/2,PI),'water',[CX,.64,0]);
const boil=[]; for (let i=0;i<14;i++) boil.push(add(eng,sph(.05,12),'steam'));
add(eng,half(.09,.34),'copper',[CX,1.42,0]); const valve=grp(eng,CX,1.4,.02); add(valve,box(.26,.045,.2),'ctrl');
add(eng,half(R,C1-C0),'n',[CX,(C0+C1)/2,0]); for (const s of [-1,1]) { add(eng,box(.06,C1-C0,.05),'d',[CX+s*(R+.01),(C0+C1)/2,0]); add(eng,box(R-.1,.05,.42),'d',[CX+s*(R/2+.06),C0,-.2]); }
const pis=grp(eng); add(pis,cyl(R-.03,.15,R-.03,40),'acc'); add(pis,cyl(.035,.55),'acc',[0,.33,0]);
for (const x of [CX-.62,CX+.62]) add(eng,box(.12,1.1,.12),'wood',[x,1.0,-.55]); add(eng,box(1.5,.12,.12),'wood',[CX,1.5,-.55]);
add(eng,box(.42,BY,.75),'brick',[0,BY/2,-.25]); add(eng,box(.62,.12,.9),'d',[0,BY-.2,-.2]);
const beam=grp(eng,0,BY,0); add(beam,box(3.05,.26,.24),'tr'); add(beam,cyl(.13,.6),'ctrl',[0,0,0],[PI/2,0,0]); const A=.62; for (const s of [0,1]) { const T=new THREE.TorusGeometry(BL-.06,.075,8,24,A); T.rotateZ(s*PI-A/2); add(beam,T,'tr'); add(beam,box(.1,.55,.12),'tr',[(s?-1:1)*(BL-.35),0,0]); }
const chL=add(eng,cyl(.028,1),'d'), chR=add(eng,cyl(.028,1),'d'), prod=add(eng,cyl(.045,1),'tr'), bucketP=add(eng,cyl(.13,.12),'tr');
// tanque y chorro frío
add(eng,box(.62,.34,.5),'cold',[-.78,3.12,-.1]); add(eng,box(.68,.05,.56),'d',[-.78,2.94,-.1]); const cp1=add(eng,cyl(.045,1),'cold'), cp2=add(eng,cyl(.045,1),'cold'); rod(cp1,V(-.78,2.94,.0),V(-.78,1.62,.0)); rod(cp2,V(-.76,1.62,0),V(CX+R-.05,1.62,0)); const tap=grp(eng,-.78,2.1,0); add(tap,box(.2,.05,.14),'ctrl');
// bomba: caño abierto por delante y pico de salida
const PT=.62; add(eng,half(.17,PT-FL-.15),'n',[SX,(PT+FL+.15)/2,0]); for (const s of [-1,1]) add(eng,box(.035,PT-FL-.15,.035),'d',[SX+s*.17,(PT+FL+.15)/2,0]); const col=add(eng,cyl(.145,1),'water'); add(eng,cyl(.09,.42),'n',[SX+.34,.42,0],[0,0,PI/2]); add(eng,box(.95,.3,.7),'wood',[SX+.95,.15,0]); add(eng,box(.85,.04,.6),'water',[SX+.95,.31,0]);
// vapor y gotas dentro del cilindro; flechas de aire
const st=[]; for (let i=0;i<64;i++) st.push(add(eng,sph(.085,12),'steam')); const jet=[]; for (let i=0;i<34;i++) jet.push(add(eng,sph(.034,10),'water'));
const arrows=[]; for (let i=0;i<3;i++) { const g=grp(eng); add(g,cyl(.055,.42),'ctrl',[0,.4,0]); add(g,new THREE.ConeGeometry(.13,.24,22),'ctrl',[0,.1,0],[PI,0,0]); arrows.push(g); }
// k: altura del pistón 0-1; fill: vapor; cold: chorro; inunda: nivel del agua para la columna
function machine(t,k,fill,kill=0,jetT=-1,air=-1) {
  const py=lerp(P0,P1,k), b=Math.asin((py-(P0+P1)/2)/BL); pis.position.set(CX,py,0); beam.rotation.z=-b; rod(chL,V(CX,py+.55,0),V(-BL,BY+.02,0)); const ry=.95-(py-(P0+P1)/2); rod(chR,V(SX,ry,0),V(BL,BY+.02,0)); rod(prod,V(SX,FL+.6-(py-P0)*1.0+.5,.05),V(SX,ry,.0)); bucketP.position.set(SX,FL+1.1-(py-P0),.02); rod(col,V(SX,FL+.2,-.01),V(SX,.5,-.01));
  valve.rotation.z=fill>0&&jetT<0?1.35:0; tap.rotation.z=jetT>=0?1.35:0;
  flames.forEach((f,i)=>{ f.scale.set(1,.75+.45*Math.sin(t*17+i*2.1),1); });
  boil.forEach((m,i)=>{ const v=(t*.9+hash(i*2.7))%1; m.position.set(CX+(hash(i)-.5)*1.1*(1-.55*v),.55+.72*v,-.05+.12*hash(i*5)); m.scale.setScalar(.6+.9*v); });
  st.forEach((m,i)=>{ const h=(i+.5)/64, H=py-.12-C0; const rr=(R-.11)*Math.sqrt(hash(i*3.7)), an=PI+PI*hash(i*1.9); m.position.set(CX+rr*Math.cos(an)+.02*Math.sin(t*7+i),C0+.08+H*((h*7.3+t*.35*(kill>0?0:1))%1)*.95,.06+rr*Math.sin(an)*.6+.02*Math.cos(t*6+i)); const s=clamp(fill*1.6-h*.6)*(1-ss(clamp(kill*1.7-hash(i*9.1)*.7)))*(.75+.5*hash(i*4.3)); m.scale.setScalar(s); m.visible=s>.02; });
  jet.forEach((m,i)=>{ if (jetT<0) { m.visible=false; return; } const v=((jetT*2.2+i/34)%1), H=py-.2-C0; m.visible=jetT*2.2>i/34*.6; const an=(hash(i*3.1)-.5)*1.5; m.position.set(CX+R-.12-(.42+.15*Math.sin(an*3))*v,C0+.14+H*.95*4*v*(1-v)*(.55+.45*hash(i*7)),.12+.1*an*v); });
  arrows.forEach((g,i)=>{ g.visible=air>=0; if (air>=0) { g.position.set(CX+(i-1)*.27,py+.1+1.25*(1-eo(seg(air,i*.05,.32+i*.05)))+.05*Math.sin(t*14+i),.12); } });
}
// chorro de agua que cae del pico
const pour=(t,on)=>spray.slice(0,30).forEach((m,i)=>{ if (!on) return; const v=(t*2.1+i/30)%1; m.visible=true; m.position.set(SX+.55+.32*v,.42-.12*v*v*1.0-.0,(hash(i)-.5)*.1); m.scale.setScalar(1.25); });

// ── locomotora (genérica, de la época) y vía
const loco=grp(M), LX=0; add(loco,cyl(.44,2.0,.44,36),'n',[-.1,1.32,0],[0,0,PI/2]); add(loco,cyl(.47,.12,.47,36),'d',[.9,1.32,0],[0,0,PI/2]); add(loco,cyl(.46,.06,.46,36),'d',[.2,1.32,0],[0,0,PI/2]); add(loco,cyl(.46,.06,.46,36),'d',[-.5,1.32,0],[0,0,PI/2]); add(loco,cyl(.13,1.25),'n',[.72,2.3,0]); add(loco,cyl(.13,.16,.22),'d',[.72,2.98,0]); add(loco,box(.62,.95,.9),'copper',[-1.35,1.25,0]); add(loco,box(3.0,.14,.9),'d',[-.25,.78,0]); add(loco,cyl(.12,.3),'en',[-.2,1.86,0]); add(loco,box(.75,.09,1.0),'wood',[-1.95,.78,0]);
const lw=[]; for (const x of [.62,-.95]) for (const z of [-.58,.58]) { const g=grp(loco,x,.55,z); add(g,new THREE.TorusGeometry(.5,.05,10,44),'tr'); add(g,cyl(.09,.12),'tr',[0,0,0],[PI/2,0,0]); for (let i=0;i<10;i++) rod(add(g,cyl(.022,1),'tr'),V(0,0,0),V(.48*Math.cos(i*PI/5),.48*Math.sin(i*PI/5),0)); lw.push(g); }
const lc=grp(loco,-.95,1.42,.6); lc.rotation.z=-.42; add(lc,cyl(.13,.55),'en',[0,0,0],[0,0,PI/2]); const lrod=add(loco,cyl(.032,1),'acc'), lcr=add(loco,cyl(.032,1),'acc'); const driver=man(loco); driver.g.position.set(-1.95,.82,.1); driver.g.scale.setScalar(.92);
const rail=grp(M); for (const z of [-.58,.58]) add(rail,box(16,.07,.08),'d',[0,.0,z]); const slp=[]; for (let i=0;i<20;i++) slp.push(add(rail,box(.22,.08,1.6),'wood',[0,-.07,0])); add(rail,box(16,.1,3),'soil',[0,-.16,0]);
const smoke=[]; for (let i=0;i<22;i++) smoke.push(add(M,sph(.17,16),'steam'));
const cross=grp(M); for (const s of [-1,1]) add(cross,box(3.5,.34,.2),'acc',[0,0,s*.03],[0,0,s*.72]);
function locoAt(x,roll,t,puff) { loco.position.set(x,0,0); lw.forEach(g=>g.rotation.z=-roll); const a=-roll, px=.62+.26*Math.cos(a), py=.55+.26*Math.sin(a); const c=V(-.95,1.42,.7), dir=V(Math.cos(-.42),Math.sin(-.42),0), s=.62+.24*Math.cos(a+.42); const e=c.clone().addScaledVector(dir,s); rod(lcr,c.clone().addScaledVector(dir,.2),e); rod(lrod,e,V(px,py,.7)); loco.position.y=.012*Math.sin(roll*2);
  smoke.forEach((m,i)=>{ const v=(t*1.1+i/22)%1; m.visible=puff>0; m.position.set(x+.72-2.8*v*puff-.1*hash(i),3.08+.3*v+.15*Math.sin(i*2),(hash(i*3)-.5)*.4*v); m.scale.setScalar((.5+1.5*v)*Math.min(1,(1-v)*4)); }); }

// ── máquina de Watt: cilindro cerrado, balancín, "sol y planeta" y volante
const wt=grp(M), WB=3.15, WL=1.45, GR=.3, WY=1.27; add(wt,box(4.2,.16,1.5),'d',[0,.08,0]); add(wt,box(.3,WB,.5),'brick',[0,WB/2,-.35]); const wb=grp(wt,0,WB,0); add(wb,box(2*WL+.2,.24,.22),'tr'); add(wb,cyl(.12,.6),'ctrl',[0,0,0],[PI/2,0,0]);
add(wt,half(.4,1.3),'n',[-WL,1.0,0]); for (const s of [-1,1]) add(wt,box(.06,1.3,.05),'d',[-WL+s*.41,1.0,0]); add(wt,cyl(.44,.07,.44,36),'d',[-WL,1.68,0]); add(wt,cyl(.44,.07,.44,36),'d',[-WL,.33,0]); const wp1=add(wt,cyl(.37,.14,.37,36),'acc'), wpr=add(wt,cyl(.035,1),'acc');
const wst=[]; for (let i=0;i<44;i++) wst.push(add(wt,sph(.075,12),'steam'));
const gear=(p,n=16,g='en')=>{ const o=grp(p); add(o,cyl(GR-.03,.14,GR-.03,40),g,[0,0,0],[PI/2,0,0]); for (let i=0;i<n;i++) { const a=i/n*2*PI, m=add(o,box(.085,.058,.14),g,[GR*Math.cos(a),GR*Math.sin(a),0]); m.rotation.z=a; } add(o,cyl(.06,.2),'d',[0,0,.01],[PI/2,0,0]); return o; };
const sun=gear(wt), planet=gear(wt,16,'acc'), fly=grp(wt,WL,WY,-.42); add(fly,new THREE.TorusGeometry(.98,.075,12,72),'en'); for (let i=0;i<6;i++) rod(add(fly,cyl(.035,1),'en'),V(0,0,0),V(.96*Math.cos(i*PI/3),.96*Math.sin(i*PI/3),0)); add(fly,sph(.12),'acc',[.98,0,0]); add(wt,cyl(.055,.6),'d',[WL,WY,-.25],[PI/2,0,0]); sun.position.set(WL,WY,.12); const wrod=add(wt,cyl(.05,1),'tr');
function wattAt(th,t) { const L=2*GR, px=WL+L*Math.cos(th), py=WY+L*Math.sin(th); planet.position.set(px,py,.12); planet.rotation.z=PI/16; sun.rotation.z=2*th; fly.rotation.z=2*th; let b=Math.asin(clamp((py-WY)/WL,-1,1)); for (let k=0;k<6;k++) { const ex=WL*Math.cos(b), ey=WB+WL*Math.sin(b), want=Math.sqrt(Math.max(.01,(WB-WY)**2-(ex-px)**2)); b+=((py+want)-ey)/WL; } wb.rotation.z=b; rod(wrod,V(px,py,.22),V(WL*Math.cos(b),WB+WL*Math.sin(b),.18)); const yy=1.0-WL*Math.sin(b)*.62; wp1.position.set(-WL,yy,0); rod(wpr,V(-WL,yy,0),V(-WL*Math.cos(b),WB-WL*Math.sin(b),0)); const down=Math.cos(th)>0;
  wst.forEach((m,i)=>{ const lo=down?yy+.12:.42, hi=down?1.6:yy-.12, an=PI+PI*hash(i*1.9), rr=.28*Math.sqrt(hash(i*3.7)); m.position.set(-WL+rr*Math.cos(an),lerp(lo,hi,(i+.5)/44),.05+.12*Math.sin(an)+.02*Math.sin(t*9+i)); m.scale.setScalar(clamp((hi-lo)*2.2)*(.7+.5*hash(i))); }); }

const SHOTS=[['mine',0],['train',2.4],['pump',3.65],['steam',5.35],['air',8.9],['watt',11.8],['loco',14.35],['end',15.75],['loop',19.0]];
const shotAt=t=>{ let i=0; while (i<SHOTS.length-1&&t>=SHOTS[i+1][1]-1e-6) i++; return i; };
const T_JET=7.1, T_PUSH=10.88, NECK=FL+1.45;
function state(t) {
  const i=shotAt(t), id=SHOTS[i][0], t0=SHOTS[i][1], t1=SHOTS[i+1]?.[1]??DUR, u=seg(t,t0,t1), us=ss(u), is=(...a)=>a.includes(id), q=id==='loop'?t-DUR:t;
  const wet=is('mine','loop','end'); mine.visible=wet||is('pump','air'); top.visible=is('pump','air'); thin.visible=!top.visible; eng.visible=is('pump','steam','air'); wt.visible=is('watt'); loco.visible=rail.visible=is('train','loco'); cross.visible=false; miner.g.visible=buck.visible=wet||is('pump','air'); smoke.forEach(m=>m.visible=false); spray.forEach(m=>{m.visible=false;m.scale.setScalar(1);}); leak.forEach(l=>l.g.visible=wet);
  if (wet) { const r=id==='end'?lerp(FL+.55,NECK-.01,eio(seg(t,15.9,18.7))):lerp(NECK-.01,NECK+.09,ss(clamp((q+.5)/2.6))); const lv=r+(id==='end'?0:0); water(lv,q);
    leak.forEach(({g,m},k)=>{ const x=g.position.x, y0=RF, y1=lv; m.position.y=(y0+y1)/2; m.scale.set(1+.12*Math.sin(q*31+k),y0-y1,1+.1*Math.cos(q*27)); });
    spray.forEach((m,k)=>{ const s=leak[k%2], v=(q*1.9+hash(k*3.3)+9)%1, an=PI*2*hash(k*1.7), rr=(.12+.5*hash(k*5.1))*v; m.visible=true; m.position.set(s.g.position.x+rr*Math.cos(an),lv+.03+.62*4*v*(1-v)*(.35+.65*hash(k*7)),-.3+rr*Math.sin(an)*.7); m.scale.setScalar(.6+.8*hash(k*2)); });
    const bob=.035*Math.sin(q*5); miner.g.position.set(-.42,FL+bob*.5,1.12); soak(lv); miner.g.rotation.set(0,.12*Math.sin(q*3),.06*Math.sin(q*7)); const pan=id==='end'?ss(seg(t,16.6,17.5)):1; miner.pose(.45+.42*pan+.12*Math.sin(q*15)*pan); miner.arms[0].rotation.x=miner.arms[1].rotation.x=0;
    buck.position.set(1.0+.15*Math.sin(q*1.3),lv+.03+wave(1,.3,q),.4); buck.rotation.set(.3*Math.sin(q*4),q*.4,.35*Math.sin(q*5+1)); lamp.rotation.z=.35*Math.sin(q*4.2);
    const s=id==='mine'?shake(t,.04,16,6):[0,0]; if (id==='end') setCam(lerp(13,5,us),lerp(9,7,us),lerp(18,16,us),lerp(-.05,-.25,us),lerp(-1.75,-1.83,us),0,0,78); else setCam(5-1.8*q,7,16-1.2*ss(clamp((q+.5)/2.9)),-.25,-1.83,0,s[0],78+s[1]); }
  if (is('train')) { const a=eo(seg(t,2.3,3.2)), x=lerp(-6.5,.35,a); slp.forEach((m,k)=>m.position.x=-7.6+k*.8); locoAt(x,x/.5,t,1-.6*a); driver.pose(.75*seg(t,2.9,3.1)); const h=t-3.12; cross.visible=h>0; if (h>0) { cross.position.set(0,1.55,1.5); cross.scale.setScalar(1+1.6*Math.exp(-h*16)); } const s=shake(t,3.12,18,9); setCam(lerp(24,18,us),8,20.6,-.35,1.66,0,s[0],78+s[1]); }
  if (is('pump')) { const TT=t-3.65, cy=(TT/.85)%1, k=cy<.55?ss(cy/.55):1-ei((cy-.55)/.45)*1; const n=seg(t,3.65,5.35); machine(t,k,cy<.55?1:.0,0,cy>=.55?(cy-.55)*.85:-1); pour(t,cy>=.5||cy<.1); water(lerp(NECK,FL+.35,ss(n)),t); miner.g.position.set(-.8,FL,.25); soak(null); miner.g.rotation.set(0,.25,0); miner.pose(lerp(.6,.95,n)+.05*Math.sin(t*12)); buck.position.set(.5,lerp(NECK,FL+.38,ss(n))+.02,.45); buck.rotation.set(.1,.3,.2*Math.sin(t*4)); lamp.rotation.z=.1*Math.sin(t*3); setCam(lerp(17,11,us),lerp(9,6,us),lerp(47,45,us),.25,.5,0,0,75); }
  beam.visible=!is('steam')&&!(is('air')&&t<T_PUSH);
  if (is('steam')) { const k=ss(seg(t,5.5,6.95)), jt=t-T_JET; machine(t,k,seg(t,5.35,6.5),seg(t,T_JET+.15,8.5),jt>=0?jt:-1); const z=eio(seg(t,6.75,7.35)); setCam(lerp(22,10,us),lerp(7,5,us),lerp(17.6,12.6,z),lerp(-1.55,-1.52,z),lerp(1.72,2.12,z),0,0,75); }
  if (is('air')) { const k=1-ei(seg(t,T_PUSH,T_PUSH+.2)), h=t-T_PUSH; machine(t,k+(h>.2?.05*Math.exp(-(h-.2)*9)*Math.sin((h-.2)*40):0),0,1,-1,t-10.0); const z=eio(seg(t,10.72,11.3)); pour(t,h>.1); water(lerp(NECK,NECK-.7,seg(t,T_PUSH,11.8)),t); miner.g.position.set(-.8,FL,.25); soak(null); miner.g.rotation.set(0,.25,0); miner.pose(.65+.1*Math.sin(t*12)); buck.position.set(.5,lerp(NECK,NECK-.7,seg(t,T_PUSH,11.8)),.45); buck.rotation.set(.1,.3,.2); const s=shake(t,T_PUSH+.18,20,9); setCam(lerp(-8,8,us),lerp(9,6,us),lerp(13.6,45,z),lerp(-1.6,.25,z),lerp(2.42,.5,z),0,s[0],75+s[1]); }
  if (is('watt')) { const s=t-11.8, th=PI*.5-(1.2*s+2.6*s*s*.55); wattAt(th,t); setCam(lerp(24,-8,us),lerp(9,6,us),lerp(23.5,21.5,us),.05,1.92,0,0,75); }
  if (is('loco')) { const v=5.2*(t-14.35); slp.forEach((m,k)=>m.position.x=-7.6+(((k*.8-v)%16)+16)%16); locoAt(.15,v/.5,t,1.15); driver.pose(.7+.25*Math.sin(t*11)); setCam(lerp(-24,-14,us),lerp(9,7,us),lerp(19.4,18.2,us),-.1,1.62,0,0,78); }
  return { id,t };
}
const SUBS=[[2.55,3.62,'No era<br>para trenes:'],[3.68,5.3,'vaciaba<br>minas inundadas.'],[5.45,7.05,'El vapor llena<br>el cilindro.'],[7.1,8.85,'Un chorro frío<br>lo vuelve agua.'],[9.0,9.66,'Y lo raro:'],[9.66,10.86,'no empuja el vapor,'],[10.86,11.75,'empuja el aire.'],[11.9,12.84,'Setenta años después,'],[12.84,14.3,'Watt lo hizo girar.'],[14.38,15.7,'Y llegaron<br>los trenes.']];
E.run({ DUR,state,SUBS, EV:[[.04,'flood'],[2.4,'whoosh'],[2.45,'train'],[3.12,'stamp'],[3.65,'whoosh'],[4.12,'stroke'],[4.97,'stroke'],[5.35,'whoosh'],[5.5,'steam'],[T_JET,'jet'],[8.9,'whoosh'],[10.0,'arrows'],[T_PUSH+.18,'slam'],[11.8,'whoosh'],[14.35,'whoosh'],[14.45,'loco'],[15.75,'whoosh'],[15.9,'rise'],[19.0,'whoosh']],
  text(t,S,{div,lab}) { const is=(...a)=>a.includes(S.id); document.getElementById('mask').style.display=is('steam')||is('air')&&t<11.2?'block':'none';
    if (is('mine','loop')) { div('hook','big',250,'Agua al cuello'); div('hook0','mid',368,'Así nació este motor'); }
    if (is('train')) { div('t1','big',250,t<3.12?'¿Trenes?':'Todavía no'); }
    if (is('pump')) { div('p1','big',250,'1712'); div('p2','mid',368,'Sacaba agua'); }
    if (is('steam')) { if (t<T_JET) div('s1','big',250,'Entra vapor'); else { div('s2','big',250,'Agua fría'); if (t>7.9) div('s3','mid',368,'Queda un vacío'); } }
    if (is('air')) { if (t<T_PUSH) div('a1','big',250,'¿El vapor?'); else { div('a2','big',250,'¡El aire!'); div('a3','mid',368,'Empuja hacia abajo'); } }
    if (is('watt')) { div('w1','big',250,'Ahora gira'); div('w2','mid',368,'Máquina de Watt'); }
    if (is('loco')) div('l1','big',250,'Y ahí sí');
    if (is('end')) { div('e1','big',250,'Mandáselo'); div('cta','cta',1345,t<17.5?'a alguien que vive…':'a alguien que vive<br>con el agua al cuello'); }
  } });
