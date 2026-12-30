// Así cambió: la bicicleta. Metros. Una sola bici paramétrica que se transforma en marcha; avanza hacia +x, los pedales de cadena miran a +z.
import { engine, THREE, V } from './base.js';
import { lerp, seg, ss, eo, eio, ei, back, hash } from '/core/lib.js';
const PAL={ paper:'#173A40', neutral:'#EFE8DA', ink:'#08181B' };
const E=engine(PAL), { scene,dg,dye,add,box,cyl,sph,grp,rod,setCam,shake,run }=E, DUR=19.9, PI=Math.PI;
for (const [g,a] of [['man','#D8AC88'],['pan','#8093B8'],['pan2','#63759A'],['jac','#F3EAD8'],['jac2','#D3C7B0'],['frame','#B9814E'],['rim','#C98F5A'],['tyre','#7A5636'],['spk','#D9B27C'],['en','#F6C443'],['tr','#6FD3A8'],['trd','#3E9E7A'],['acc','#F2543A'],['black','#1D2A2E'],['sad','#5B3A2A'],['road','#8C7A60'],['roadj','#75654F'],['s1','#1F4B51'],['s2','#285B60'],['s3','#336B6C'],['s4','#3E7C76'],['lit','#E9C978'],['hay','#DDB95C'],['hay2','#C29A3F'],['rock','#A9B7B6'],['dust','#CDBB98'],['helm','#4FB6E8'],['white','#F4F1E6']]) dg(g,a);
const v2=(a,b,u)=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)];

// ── cinco diseños. Puntos [x,y]; todo lo que no existe todavía tiene grosor 0
const K={
 dra:{ y:1817, Rf:.35,Rb:.35,F:[.56,.35],B:[-.56,.35], head:[.50,.66],ctl:[0,.70],tail:[-.56,.60],bb:[.56,.35],C:[.56,.35],sad:[-.12,.82],hip:[-.12,.89],grip:[.33,1.06],post:[-.12,.66], beam:.045,fork:.028,stay:.028,tri:0,rim:.03,wood:1,wire:0,cr:0,ch:0,gear:1,lean:.24,pz:.13, frame:'#B9814E',rimc:'#C98F5A',tyre:'#8A623C' },
 vel:{ y:1863, Rf:.47,Rb:.40,F:[.50,.47],B:[-.52,.40], head:[.42,1.06],ctl:[-.1,.78],tail:[-.50,.72],bb:[.5,.47],C:[.50,.47],sad:[.05,1.05],hip:[.05,1.12],grip:[.32,1.27],post:[.05,.90], beam:.030,fork:.022,stay:.02,tri:0,rim:.028,wood:.9,wire:0,cr:.16,ch:0,gear:1,lean:.12,pz:.16, frame:'#8FA0A3',rimc:'#C98F5A',tyre:'#55636A' },
 gig:{ y:1871, Rf:.76,Rb:.22,F:[.28,.76],B:[-.68,.22], head:[.23,1.59],ctl:[-.50,1.52],tail:[-.62,.50],bb:[.28,.76],C:[.28,.76],sad:[-.03,1.53],hip:[-.03,1.60],grip:[.20,1.70],post:[-.03,1.46], beam:.026,fork:.019,stay:.016,tri:0,rim:.021,wood:0,wire:1,cr:.13,ch:0,gear:1,lean:.13,pz:.13, frame:'#CBD6D6',rimc:'#F2543A',tyre:'#F2543A' },
 seg:{ y:1885, Rf:.38,Rb:.38,F:[.56,.38],B:[-.52,.38], head:[.36,.90],ctl:[.10,.85],tail:[-.17,.80],bb:[-.05,.31],C:[-.05,.31],sad:[-.21,.98],hip:[-.21,1.05],grip:[.22,1.14],post:[-.17,.80], beam:.021,fork:.018,stay:.013,tri:1,rim:.021,wood:0,wire:1,cr:.16,ch:1,gear:2.2,lean:.22,pz:.14, frame:'#CBD6D6',rimc:'#EFE8DA',tyre:'#EFE8DA' },
 hoy:{ y:2026, Rf:.355,Rb:.355,F:[.60,.355],B:[-.48,.355], head:[.40,.86],ctl:[.10,.80],tail:[-.17,.72],bb:[-.05,.29],C:[-.05,.29],sad:[-.23,1.0],hip:[-.23,1.06],grip:[.47,1.03],post:[-.17,.72], beam:.029,fork:.022,stay:.015,tri:1.35,rim:.032,wood:0,wire:1,cr:.17,ch:1,gear:2.6,lean:.66,pz:.14, frame:'#F2543A',rimc:'#1D2A2E',tyre:'#1D2A2E' } };
// la rueda de los 1860 crece en tres tirones antes de llegar a la gigante
const KEYS=[[2.72,3.3,'dra'],[5.62,6.1,'vel'],[8.5,8.8,'gig',.34],[9.4,9.7,'gig',.66],[9.98,10.3,'gig',1],[12.2,12.2,'seg'],[15.8,16.25,'hoy'],[17.72,18.12,'dra'],[18.45,18.88,'gig']];
const mixD=(a,b,u,bu)=>{ const o={}; for (const k in a) { const p=a[k],q=b[k]; if (typeof p==='string') { const A=new THREE.Color(p),B=new THREE.Color(q); o[k]='#'+A.lerp(B,Math.min(1,Math.max(0,u))).getHexString(); } else if (Array.isArray(p)) o[k]=v2(p,q,k==='F'||k==='B'?u:u); else o[k]=lerp(p,q,/^R/.test(k)?bu:u); } if (a.wood||b.wood) o.wood=Math.max(0,o.wood); o.F[1]=o.Rf; o.B[1]=o.Rb; if (!o.tri) { o.C=[...o.F]; o.C[1]=o.Rf; } return o; };
function design(t) { let c=K.gig; for (const [a,b,k,part] of KEYS) { if (t<a) break; let to=K[k]; if (part&&part<1) to=mixD(K.vel,K.gig,part,part); const u=b>a?seg(t,a,b):1; c=u>=1?to:mixD(c,to,ss(u),back(u,1.5)); } return c; }

// ── velocidad, camino recorrido y ángulos (tabla fija: cada cuadro sale igual sin depender del anterior)
const IMP2=10.86, IMP3=DUR-.15, HZ=240;
const speed=t=>{ if (t<3.0) return 0; let v=1.9*ss(seg(t,3.0,3.4)); v=lerp(v,2.3,ss(seg(t,5.6,6.1))); v=lerp(v,4.6,ss(seg(t,8.4,10.2))); if (t>=IMP2) v=0; if (t>=12.2) v=2.9; v*=1-ss(seg(t,14.45,14.95)); if (t>=15.7) v=4.6*ss(seg(t,15.7,16.1)); if (t>=17.7) v=lerp(4.6,2.0,ss(seg(t,17.7,18.0))); if (t>=18.4) v=lerp(2.0,4.2,ss(seg(t,18.4,18.9))); return t>=IMP3?0:v; };
const PER=20, TB={d:[0],f:[0],b:[0],c:[0]};
for (let i=1;i<=DUR*HZ+2;i++) { const t=i/HZ, v=speed(t)/HZ, k=design(t); TB.d.push(TB.d.at(-1)+v); TB.f.push(TB.f.at(-1)+v/Math.max(.1,k.Rf)); TB.b.push(TB.b.at(-1)+v/Math.max(.1,k.Rb)); TB.c.push(TB.c.at(-1)+v/Math.max(.1,k.Rf)/k.gear); }
const COR={d:PER,f:2*PI,b:2*PI,c:2*PI}; const get=(k,t)=>{ const T=TB[k], x=Math.min(t,DUR)*HZ, i=Math.floor(x), a=lerp(T[i],T[Math.min(i+1,T.length-1)],x-i), P=COR[k], tot=T.at(-1), c=Math.ceil(tot/P)*P-tot; return a+c*ss(seg(t,2.75,3.25)); };
const D1=0, D2=get('d',IMP2), D3=get('d',IMP3);

// ── escenario
const world=grp(); const road=add(world,box(40,.1,2.5),'road',[0,-.05,0]); add(world,box(40,.04,.18),'roadj',[0,.012,-1.2]);
const slabs=[]; for (let i=0;i<80;i++) { const m=add(world,sph(.13,10),'roadj',[0,0,0]); m.scale.set(1,.22,.8); slabs.push([m,(i%40)*.5+(i>39?.25:0),i>39?-.75:-.42]); }
const pebs=[]; for (let i=0;i<44;i++) { const m=add(world,sph(.035+.03*hash(i),8),'roadj'); m.scale.y=.5; pebs.push([m,i*PER/44+hash(i*3)*.3,-1.05+1.5*hash(i*7+1)]); }
const dash=[]; for (let i=0;i<10;i++) dash.push([add(world,box(1.1,.015,.09),'white'),i*2,-.8]);
const eras={}; const item=(era,x,z,f)=>{ const g=grp(world,0,0,z); f(g); (eras[era]??=[]).push([g,x,z]); };
const tree=(g,s=1,a='s3',b='s4')=>{ add(g,cyl(.07*s,1.1*s,.1*s),'s2',[0,.55*s,0]); for (const [x,y,z,r] of [[0,1.55,0,.55],[.36,1.3,.1,.38],[-.36,1.32,-.1,.4],[0,1.95,0,.36]]) add(g,sph(r*s,16),(x||y>1.9)?a:b,[x*s,y*s,z*s]); };
const pine=(g,s=1)=>{ add(g,cyl(.07*s,.5*s),'s2',[0,.25*s,0]); for (const [y,r] of [[.75,.6],[1.25,.48],[1.7,.34]]) add(g,cyl(r*s,.7*s,.02),'s3',[0,y*s,0]); };
const house=(g,w,h,a,roof,lit=1)=>{ add(g,box(w,h,1.4),a,[0,h/2,0]); if (roof==='g') { const m=add(g,cyl(w*.74,.7,.02,4),'s1',[0,h+.35,0],[0,PI/4,0]); m.scale.z=.75; } else add(g,box(w+.16,.14,1.55),'s1',[0,h+.05,0]); const n=Math.max(2,Math.round(w/.62)); for (let y=.62;y<h-.3;y+=.78) for (let i=0;i<n;i++) add(g,box(.26,.42,.05),lit&&hash(i*3+y*7+w)>.78?'lit':'s1',[(i-(n-1)/2)*w/n*.9,y,.71]); };
const lamp=g=>{ add(g,cyl(.035,2.1,.05),'s4',[0,1.05,0]); add(g,cyl(.13,.28,.08),'lit',[0,2.22,0]); add(g,cyl(.02,.14,.16),'s4',[0,2.43,0]); };
for (let i=0;i<9;i++) item('dra',i*2.2+.4*hash(i),-4.2-2.2*hash(i+9),g=>i%3===1?pine(g,1.15):tree(g,.85+.3*hash(i*5)));
for (let i=0;i<20;i++) item('dra',i,-1.9,g=>{ add(g,box(.09,.62,.09),'s4',[0,.31,0]); add(g,box(1.0,.07,.04),'s3',[.5,.45,0]); add(g,box(1.0,.07,.04),'s3',[.5,.23,0]); });
for (let i=0;i<8;i++) item('vel',i*2.5,-4.6,g=>house(g,2.2,2.2+.7*hash(i*3+1),i%2?'s3':'s2','g')); for (let i=0;i<5;i++) item('vel',i*4+1,-2.0,lamp);
for (let i=0;i<7;i++) item('gig',i*2.857+.6*hash(i+3),-4.5-1.8*hash(i+4),g=>tree(g,1.0+.35*hash(i*9)));
for (let i=0;i<10;i++) item('gig',i*2+.5,-2.0,g=>{ for (const [x,r] of [[0,.34],[.45,.28],[-.4,.26],[.85,.3]]) add(g,sph(r,14),x?'s3':'s4',[x,r*.55,0]); });
for (let i=0;i<8;i++) item('seg',i*2.5,-4.6,g=>house(g,2.42,2.5+.35*(i%2),i%2?'s2':'s3','p')); for (let i=0;i<5;i++) item('seg',i*4+1.8,-2.0,lamp);
for (let i=0;i<9;i++) item('hoy',i*2.22,-5.2-(i%2)*1.2,g=>house(g,1.75,2.5+1.2*hash(i*13+2),i%2?'s2':'s3','p')); for (let i=0;i<5;i++) item('hoy',i*4+.7,-2.1,g=>tree(g,.72));
const hills=[]; for (let i=0;i<8;i++) { const m=add(world,sph(3.2+hash(i)*1.2,40),'s1',[0,-1.9,-14]); m.scale.set(1.5,.95+.2*hash(i+5),.4); hills.push([m,i*5]); }
// parva y piedra del porrazo
const hayG=grp(world,0,0,0); { const p=[[.0,.02],[.74,.02],[.80,.22],[.72,.55],[.52,.84],[.26,1.02],[0,1.08]].map(a=>new THREE.Vector2(...a)); add(hayG,new THREE.LatheGeometry(p,30),'hay'); for (let i=0;i<46;i++) { const a=hash(i)*2*PI, y=.08+.9*hash(i+50), r=y<.25?.8:lerp(.8,.2,Math.pow((y-.22)/.86,1.5)); const s=rod(add(hayG,cyl(.012,1),'hay2'),V(r*Math.cos(a),y,r*Math.sin(a)),V((r+.07)*Math.cos(a+.25),y+.1-.25*hash(i+9),(r+.07)*Math.sin(a+.25))); s.userData.k=i; } }
const rockG=grp(world); { const m=add(rockG,new THREE.DodecahedronGeometry(.13,0),'rock',[0,.07,0]); m.scale.set(1.15,.95,1.3); }
const straw=[]; for (let i=0;i<34;i++) straw.push(add(world,cyl(.013,.2),i%2?'hay':'hay2')); const puff=[]; for (let i=0;i<9;i++) puff.push(add(world,sph(.1,12),'dust'));

// ── la bici
const bk=grp(), bike=grp(bk); const unit=(g,n=14)=>add(bike,cyl(1,1,1,n),g); const tube=(m,a,b,r,z0=0,z1=z0)=>{ m.visible=r>.002; if (!m.visible) return; rod(m,V(a[0],a[1],z0),V(b[0],b[1],z1)); m.scale.x=m.scale.z=r; };
const NB=14, beam=Array.from({length:NB},()=>unit('frame')), knot=Array.from({length:NB+1},()=>add(bike,sph(1,12),'frame'));
const fork=[unit('frame'),unit('frame')], stay=[unit('frame'),unit('frame')], tri=[0,1,2,3].map(()=>unit('frame')), crownB=unit('frame'), stem=unit('frame'), bars=[unit('frame'),unit('frame')], post=unit('frame');
const saddle=grp(bike); { const a=add(saddle,sph(1,18),'sad'); a.scale.set(.15,.04,.10); const b=add(saddle,sph(1,14),'sad',[.12,0,0]); b.scale.set(.1,.03,.04); }
const wheel=()=>{ const g=grp(bike), tor=add(g,new THREE.TorusGeometry(.3,.03,8,20),'tyre'), hub=add(g,cyl(1,1),'frame',[0,0,0],[PI/2,0,0]), wood=Array.from({length:10},()=>add(g,cyl(1,1,1,8),'spk')), wire=Array.from({length:26},()=>add(g,cyl(1,1,1,6),'jac')); let key='';
  return (p,R,rim,w,s,a)=>{ g.position.set(p[0],p[1],0); g.rotation.z=-a; const k=R.toFixed(4)+rim.toFixed(4); if (k!==key) { key=k; tor.geometry.dispose(); tor.geometry=new THREE.TorusGeometry(Math.max(.05,R-rim),rim,12,72); } hub.scale.set(.045+.02*w,.045+.02*w,.12);
    const sp=(arr,r)=>arr.forEach((m,i)=>{ m.visible=r>.0012; if (!m.visible) return; const q=i/arr.length*2*PI, side=(i%2?1:-1)*.035*(1-w); rod(m,V(0,0,side),V((R-rim)*Math.cos(q),(R-rim)*Math.sin(q),0)); m.scale.x=m.scale.z=r; }); sp(wood,.02*w); sp(wire,.0062*s); }; };
const wF=wheel(), wB=wheel();
const crank=[-1,1].map(()=>({ arm:unit('en'), ped:add(bike,box(.13,.03,.11),'en') })), axle=unit('en');
const spr=grp(bike), cog=grp(bike); add(spr,new THREE.TorusGeometry(.095,.012,8,40),'en'); for (let i=0;i<5;i++) rod(add(spr,cyl(.010,1),'en'),V(0,0,0),V(.095*Math.cos(i*2*PI/5),.095*Math.sin(i*2*PI/5),0)); for (let i=0;i<22;i++) { const a=i*2*PI/22; const m=add(spr,box(.013,.016,.014),'en',[.108*Math.cos(a),.108*Math.sin(a),0]); m.rotation.z=a; } add(cog,cyl(.042,.02),'en',[0,0,0],[PI/2,0,0]); for (let i=0;i<10;i++) { const a=i*PI/5; const m=add(cog,box(.013,.013,.014),'en',[.047*Math.cos(a),.047*Math.sin(a),0]); m.rotation.z=a; }
const NL=64, links=Array.from({length:NL},(_,i)=>add(bike,box(1,.022,i%2?.026:.016),i%2?'tr':'trd'));
// cadena: tangentes externas entre plato (c0,r0) y piñón (c1,r1)
function chain(c0,r0,c1,r1,adv,z,on) { const dx=c0[0]-c1[0], dy=c0[1]-c1[1], L=Math.hypot(dx,dy), th=Math.atan2(dy,dx), b=Math.acos((r0-r1)/L), pt=(c,r,a)=>[c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)]; const S=Math.sqrt(L*L-(r0-r1)**2), a0=2*(PI-b)+0, l0=r0*a0, l1=r1*(2*b); const T=l0+l1+2*S;
  // recorrido horario visto desde +z: rama de arriba hacia el plato (+x), arco del plato, rama de abajo, arco del piñón
  const up=th+PI-b, dn=th-PI+b; const at=s=>{ s=((s%T)+T)%T; if (s<S) return v2(pt(c1,r1,th+PI-b),pt(c0,r0,th+PI-b),s/S); s-=S; if (s<l0) return pt(c0,r0,up-s/r0); s-=l0; if (s<S) return v2(pt(c0,r0,dn),pt(c1,r1,dn),s/S); s-=S; return pt(c1,r1,dn-s/r1); };
  links.forEach((m,i)=>{ m.visible=on>.5; if (!m.visible) return; const s=i*T/NL+adv, p=at(s), q=at(s+T/NL*.9); m.position.set((p[0]+q[0])/2,(p[1]+q[1])/2,z); m.rotation.z=Math.atan2(q[1]-p[1],q[0]-p[0]); m.scale.x=Math.hypot(q[0]-p[0],q[1]-p[1]); }); }

// ── el ciclista
const rd=grp(), lim=(g,r)=>add(rd,cyl(r,1,r*.86,16),g), ball=(g,r)=>add(rd,sph(r,16),g);
const LEG=.48, ARM=.31; const legs=[-1,1].map(s=>({ s, a:lim(s>0?'pan':'pan2',.075), b:lim(s>0?'pan':'pan2',.058), k:ball(s>0?'pan':'pan2',.066), h:ball(s>0?'pan':'pan2',.082), f:add(rd,box(.21,.07,.09),'black') })), arms=[-1,1].map(s=>({ s, a:lim(s>0?'jac':'jac2',.052), b:lim(s>0?'jac':'jac2',.043), k:ball(s>0?'jac':'jac2',.047), h:ball('man',.052), o:ball(s>0?'jac':'jac2',.062) }));
const torso=add(rd,cyl(.145,1,.185,24),'jac'), chest=ball('jac',.18), pelv=ball('pan',.15), neck=lim('man',.055), head=grp(rd); add(head,sph(.135),'man'); add(head,sph(.03,10),'man',[.135,-.01,0]);
const hats={}; const H=(k,f)=>{ hats[k]=grp(head,0,.0,0); f(hats[k]); };
H('dra',g=>{ add(g,cyl(.115,.24,.13),'black',[0,.21,0]); add(g,cyl(.2,.02),'black',[0,.09,0]); add(g,cyl(.119,.04),'acc',[0,.125,0]); });
H('vel',g=>{ const m=add(g,sph(.135,20),'sad',[0,.09,0]); m.scale.y=.85; add(g,cyl(.195,.02),'sad',[0,.07,0]); });
H('gig',g=>{ const m=add(g,sph(.145,20),'acc',[0,.055,0]); m.scale.y=.75; add(g,box(.14,.018,.17),'acc',[.15,.06,0]); });
H('seg',g=>{ add(g,cyl(.13,.09),'lit',[0,.13,0]); add(g,cyl(.21,.018),'lit',[0,.085,0]); add(g,cyl(.133,.035),'black',[0,.11,0]); });
H('hoy',g=>{ const m=add(g,sph(.165,20),'helm',[-.012,.05,0]); m.scale.set(1.12,.82,.95); for (const z of [-.06,0,.06]) add(g,box(.24,.02,.022),'black',[0,.178-Math.abs(z)*.3,z]); });
const ik=(A,B,l,dir)=>{ const dx=B.x-A.x, dy=B.y-A.y, dz=B.z-A.z; let L=Math.hypot(dx,dy,dz); const m=l*2*.999; if (L>m) { const k=m/L; B=V(A.x+dx*k,A.y+dy*k,A.z+dz*k); L=m; } const h=Math.sqrt(Math.max(0,l*l-L*L/4)), n=Math.hypot(dx,dy)||1; return [V((A.x+B.x)/2-dir*dy/n*h,(A.y+B.y)/2+dir*dx/n*h,(A.z+B.z)/2),B]; };
// pose: cadera, inclinación del tronco (0 erguido, π cabeza abajo), manos y tobillos en el plano
function rider(P) { const d=[Math.sin(P.a),Math.cos(P.a)], hip=V(P.hip[0],P.hip[1],0), sh=V(hip.x+.5*d[0],hip.y+.5*d[1],0); rod(torso,hip,sh); chest.position.copy(sh).addScaledVector(V(d[0],d[1],0),-.03); chest.scale.set(1,.8,1); pelv.position.copy(hip); const ha=P.a*.72+(P.nod||0), n=V(sh.x+.22*Math.sin(P.a*.85),sh.y+.22*Math.cos(P.a*.85),0); rod(neck,sh,n); neck.scale.x=neck.scale.z=1; head.position.set(n.x+.02,n.y+.03*Math.cos(P.a),0); head.rotation.z=-(P.a>1?P.a:ha*.55);
  legs.forEach((l,i)=>{ const A=V(hip.x,hip.y,l.s*.085), [k,b]=ik(A,V(P.feet[i][0],P.feet[i][1],l.s*(P.fz?.[i]??.13)),LEG,1); rod(l.a,A,k); rod(l.b,k,b); l.k.position.copy(k); l.h.position.copy(A); const fa=P.fa?.[i]??0; l.f.position.set(b.x+.05*Math.cos(fa),b.y-.035+.05*Math.sin(fa),b.z); l.f.rotation.z=fa; });
  arms.forEach((l,i)=>{ const A=V(sh.x-.02*d[0],sh.y-.03*d[1],l.s*.19), [k,b]=ik(A,V(P.hands[i][0],P.hands[i][1],l.s*.23),ARM,-1); rod(l.a,A,k); rod(l.b,k,b); l.k.position.copy(k); l.o.position.copy(A); l.h.position.copy(b); }); }

// ── el porrazo: q = segundos desde que la rueda pega en la piedra
const rot=(p,c,a)=>{ const x=p[0]-c[0], y=p[1]-c[1], C=Math.cos(a), S=Math.sin(a); return [c[0]+x*C+y*S,c[1]-x*S+y*C]; };
const HX=2.02, QD=.26, QL=1.06; const tilt=q=>q<=0?0:1.32*(1-Math.exp(-q*2.3));
const hookQ=t=>t<.4?.15+t:t<2.72?.55+.20*Math.pow((t-.4)/2.32,.8):lerp(.75,-.02,ss(seg(t,2.72,3.05)));
const fallQ=t=>t<3.05?hookQ(t):t>=IMP2&&t<12.2?t-IMP2:t>=IMP3?t-IMP3:-1;

// ── cámara: [t, azimut, elevación, distancia, x, y|null]. y null = el piso queda siempre a la misma altura
const CAM=[[0,-16,4,17.4,.52,null],[2.72,-7,5,16.4,.62,null],[3.35,-24,6,13.6,.0,null],[5.55,-6,5,12.8,0,null],[6.15,6,5,14,0,null],[6.45,10,5,13.6,0,null],[6.95,17,4,7.6,.38,.62],[7.9,24,4,7.2,.38,.62],[8.45,8,4,13.2,0,null],[9.4,4,4,14.6,-.05,null],[10.3,-4,4,16.4,-.1,null],[10.8,-9,4,16.8,.2,null],[11.35,-13,4,18.6,.72,null],[12.19,-17,4,18.0,.80,null],[12.2,30,7,4.9,-.27,.37],[13.42,18,5,4.6,-.27,.36],[13.9,2,5,13.6,0,null],[14.5,-6,5,13.4,0,null],[15.7,-16,5,13.2,0,null],[16.3,-22,5,13,.05,null],[17.6,2,5,12.8,.05,null],[18.1,10,5,13.3,0,null],[18.45,8,5,13.3,0,null],[18.95,-10,4,16.6,.1,null],[DUR,-16,4,17.4,.52,null]];
const cam=t=>{ let i=0; while (i<CAM.length-2&&t>=CAM[i+1][0]) i++; const a=CAM[i], b=CAM[i+1], u=ss(seg(t,a[0],b[0])), g=r=>r[5]??.0786*r[3]; return [1,2,3,4].map(k=>lerp(a[k],b[k],u)).concat(lerp(g(a),g(b),u)); };
const eraAt=t=>{ const w={dra:0,vel:0,gig:0,seg:0,hoy:0}; let cur='gig'; w.gig=1; for (const [a,b,k,p] of KEYS) { if (k===cur&&t>=a) continue; if (t<a) break; const u=b>a?seg(t,a,b):1; for (const j in w) if (j!==k) w[j]*=1-ss(u*1.6); w[k]=Math.max(w[k],u>=1?1:back(Math.max(0,(u-.3)/.7),1.6)); cur=k; } return w; };
const wrap=x=>((x+PER/2)%PER+PER)%PER-PER/2;
function state(t) {
  const k=design(t), q=fallQ(t), D=get('d',t), er=eraAt(t), th=tilt(q);
  for (const [g,c] of [['frame',k.frame],['rim',k.rimc],['tyre',k.tyre]]) dye[g].colA.value.set(c);
  // piso y escenario
  dye.road.colA.value.set('#8C7A60').lerp(new THREE.Color('#6E7F82'),Math.min(1,Math.max(0,er.vel*.8+er.seg*.8+er.hoy*1))).lerp(new THREE.Color('#44565B'),Math.min(1,Math.max(0,er.hoy)));
  dye.roadj.colA.value.copy(dye.road.colA.value).multiplyScalar(.84);
  for (const [m,x,z] of slabs) { const s=Math.max(0,er.vel); m.visible=s>.02; m.position.set(wrap(x-D),0,z); m.scale.y=.24*s; } for (const [m,x,z] of pebs) { const s=Math.max(0,er.dra,er.gig); m.visible=s>.02; m.position.set(wrap(x-D),0,z); m.scale.setScalar(s); } for (const [m,x,z] of dash) { m.visible=er.hoy>.5; m.position.set(wrap(x-D),.008,z); }
  for (const e in eras) for (const [g,x] of eras[e]) { const s=er[e]; g.visible=s>.02; g.position.x=wrap(x-D); g.scale.y=Math.max(.01,s); }
  for (const [m,x] of hills) { m.position.x=((x-D*.25+20)%40+40)%40-20; }
  const Di=t<3.4?D1:t<13?D2:D3, near=Math.abs(t-0)<3.4||(t>9&&t<12.2)||t>18.2, ox=Di-D, rs=t<3.4?1-seg(t,2.9,3.15):1; hayG.visible=rockG.visible=near&&rs>0; hayG.position.set(HX+ox,0,0); rockG.position.set(.28+.60+ox,0,0); hayG.scale.setScalar(Math.max(.01,rs)); rockG.scale.setScalar(Math.max(.01,rs));
  const land=q-QL; if (land>0) { const s=Math.exp(-land*6)*Math.sin(land*26); hayG.scale.set(1+.10*s,1-.16*s,1+.10*s); }
  // bici
  const jolt=t>=6.05&&t<8.6?.016*Math.abs(Math.sin(D/.25*PI))*Math.max(0,er.vel):0; bk.position.set(0,jolt,0); bk.rotation.x=0; bike.position.set(0,0,0); bike.rotation.z=0; if (th) { bike.rotation.z=-th; const c=rot([0,0],k.F,th); bike.position.set(c[0],c[1],0); }
  let pv=null; for (let i=0;i<=NB;i++) { const u=i/NB, a=v2(k.head,k.ctl,u), b=v2(k.ctl,k.tail,u), p=v2(a,b,u), r=k.beam; knot[i].position.set(p[0],p[1],0); knot[i].scale.setScalar(r); if (pv) tube(beam[i-1],pv,p,r); pv=p; }
  const cz=.055+.02*k.wood; fork.forEach((m,i)=>tube(m,k.head,k.F,k.fork,(i?1:-1)*cz)); tube(crownB,[k.head[0],k.head[1]],[k.head[0],k.head[1]+.001],0); stay.forEach((m,i)=>tube(m,k.tail,k.B,k.stay,(i?1:-1)*.05));
  const tr=Math.min(1,k.tri), rt=k.beam*tr; tube(tri[0],k.tail,k.bb,rt); tube(tri[1],k.head,k.bb,rt); tube(tri[2],k.bb,k.B,k.stay*tr,-.05); tube(tri[3],k.bb,k.B,k.stay*tr,.05);
  tube(stem,k.head,k.grip,.018); bars.forEach((m,i)=>tube(m,k.grip,k.grip,0)); bars[0].visible=true; rod(bars[0],V(k.grip[0],k.grip[1],-.27),V(k.grip[0],k.grip[1],.27)); bars[0].scale.x=bars[0].scale.z=.016; tube(post,k.post,k.sad,.02); saddle.position.set(k.sad[0],k.sad[1],0);
  wF(k.F,k.Rf,k.rim,k.wood,k.wire,get('f',t)); wB(k.B,k.Rb,k.rim*(k.Rb<.3?.85:1),k.wood,k.wire,get('b',t));
  // pedales; en la primera década la fuerza se ve en amarillo sobre el eje de la rueda
  const ca=get('c',t)+.9, ped=[0,1].map(i=>{ const a=-ca+(i?PI:0); return [k.C[0]+k.cr*Math.cos(a),k.C[1]+k.cr*Math.sin(a)]; }); const on=Math.min(1,k.cr/.13); crank.forEach((c,i)=>{ const s=i?1:-1; tube(c.arm,k.C,ped[i],.018*on,s*(k.pz-.055)); c.ped.visible=on>.05; c.ped.scale.setScalar(Math.max(.01,on)); c.ped.position.set(ped[i][0],ped[i][1],s*k.pz); }); axle.visible=on>.05; rod(axle,V(k.C[0],k.C[1],-(k.pz-.05)),V(k.C[0],k.C[1],k.pz-.05)); axle.scale.x=axle.scale.z=.022*on+1e-4;
  const cs=k.ch, zc=.075; spr.visible=cog.visible=cs>.05; spr.scale.setScalar(Math.max(.01,cs)); cog.scale.setScalar(Math.max(.01,cs)); spr.position.set(k.bb[0],k.bb[1],zc); cog.position.set(k.B[0],k.B[1],zc); spr.rotation.z=-ca; cog.rotation.z=-get('b',t); chain(k.bb,.103,k.B,.046,ca*.103,zc,cs>.9?1:0);
  // ciclista: patea el piso, pedalea, vuela
  const gait=D*2*PI/1.5, kick=1-Math.min(1,k.cr/.1), fA=[],fz=[],feet=[0,1].map(i=>{ const p=gait+(i?PI:0), s=((p/(2*PI))%1+1)%1, st=s<.5, x=k.hip[0]+.06+(st?lerp(.36,-.38,s/.5):lerp(-.38,.36,ss((s-.5)/.5))), y=st?.075+.06*Math.pow(s/.5,6):.075+.2*Math.sin((s-.5)*2*PI)*1; const g=[x,y], a=st?-.9*Math.pow(s/.5,5):lerp(-.9,.2,(s-.5)*2); let P=v2([ped[i][0]-.02,ped[i][1]+.085],g,ss(kick)), fa=lerp(-.12+.2*Math.sin(ca+(i?PI:0)),a,ss(kick)), z=lerp(k.pz,.17,ss(kick));
    if (i===1&&t>14.6&&t<16) { const u=ss(seg(t,14.72,15.05))*(1-ss(seg(t,15.72,15.95))); P=v2(P,[-.02,.075],u); P[1]+=.10*Math.sin(u*PI); z=lerp(z,.30,u); fa*=1-u; } fA.push(fa); fz.push(z); return P; });
  const bob=k.cr<.05?.018*Math.sin(gait*2):.006*Math.sin(ca*2); let P={ hip:[k.hip[0],k.hip[1]+bob+jolt*1.6], a:k.lean+.03*Math.sin(ca), feet, fa:fA, fz, hands:[k.grip,k.grip] };
  if (q>0) { const R=p=>rot(p,k.F,th), hq=Math.min(q,QD), h0=rot(k.hip,k.F,tilt(QD)), a0=k.lean+tilt(QD); const s=Math.max(0,Math.min(q,QL)-QD), VX=(HX-h0[0])/(QL-QD), G=5.2, VY=(1.13-h0[1]+.5*G*(QL-QD)**2)/(QL-QD), fl=ss(s/.16);
    const hip=s>0?[h0[0]+VX*s,h0[1]+VY*s-.5*G*s*s]:R(k.hip), a=s>0?lerp(a0,3.08,Math.pow(s/(QL-QD),1.05)):k.lean+th; const w=(q>QL?t*15:t<3.1?t*7:q*13), dir=o=>[Math.sin(a+o),Math.cos(a+o)];
    const sh=[hip[0]+.5*Math.sin(a),hip[1]+.5*Math.cos(a)], reach=[-1,1].map(i=>{ const o=dir(-.35*i*.9+.25*Math.sin(w+i)); return [sh[0]+.56*o[0],sh[1]+.56*o[1]]; }), kickL=[-1,1].map(i=>{ const o=dir(PI+.42*i+.33*Math.sin(w+(i>0?PI:0))); return [hip[0]+.86*o[0],hip[1]+.86*o[1]]; });
    P={ hip,a,feet:feet.map((f,i)=>v2(R(f),kickL[i],fl)),fa:fA.map(f=>lerp(f-th,-a-.6,fl)),fz:fz.map(z=>lerp(z,.16,fl)),hands:[0,1].map(i=>v2(R(k.grip),reach[i],fl)) }; }
  rider(P);
  const lean=t>14.6&&t<16?ss(seg(t,14.72,15.05))*(1-ss(seg(t,15.72,15.95))):0; rd.rotation.x=bk.rotation.x=.07*lean; rd.position.y=0;
  for (const h in hats) { const s=er[h]; hats[h].visible=s>.3; hats[h].scale.setScalar(Math.max(.01,s)); hats[h].position.set(0,0,0); hats[h].rotation.z=0; } if (q>QD) { const s=q-QD; hats.gig.position.set(-.35*s,.62*s,0); hats.gig.rotation.z=1.6*s; if (q>QL) hats.gig.visible=false; }
  // paja y polvo
  straw.forEach((m,i)=>{ const u=land-.02*hash(i); m.visible=near&&u>0&&u<1.1&&t>9; if (!m.visible) return; const a=hash(i*3)*2*PI, v=.6+1.3*hash(i*5+1); const y=.75+(1.6+1.6*hash(i+8))*u-3.1*u*u; if (y<.02) { m.visible=false; return; } m.position.set(HX+Math.cos(a)*(.25+v*u),y,Math.sin(a)*(.25+v*u)*.8); m.rotation.set(u*9*hash(i),0,i+u*8); });
  puff.forEach((m,i)=>{ const u=q>0?q*(t<3.1?1:1):-1; m.visible=u>0&&u<.7; if (!m.visible) return; const a=(i/8)*PI; m.position.set(.82+Math.cos(a)*(.15+.75*u),.05+Math.sin(a)*(.1+.45*u),.15*((i%3)-1)); m.scale.setScalar((.5+1.1*hash(i))*Math.sin(Math.min(1,u/.7)*PI)+.01); });
  const c=cam(t), s1=t>=12.2?[0,0]:shake(t,IMP2,16,7), s2=shake(t,IMP2+QL,13,6), s0=t<1?shake(t+.15,0,12,6):[0,0]; setCam(c[0],c[1],c[2],c[3],c[4],0,s0[0]+s1[0]+(t<12.2?s2[0]:0),80+s0[1]+s1[1]+(t<12.2?s2[1]:0));
  return { k,q,t };
}
const SUBS=[[2.85,3.72,'Y la primera...'],[3.78,5.45,'¡ni siquiera<br>tenía pedales!'],[5.75,6.75,'Después los pusieron'],[6.75,7.95,'en la rueda<br>de adelante.'],[8.15,9.3,'¿Querías ir<br>más rápido?'],[9.37,10.72,'Había que agrandar<br>la rueda...'],[10.86,12.1,'¡y la caída!'],[12.35,13.5,'Hasta que llegó<br>la cadena:'],[13.6,14.6,'ruedas chicas,'],[14.6,15.85,'y los pies<br>cerca del piso.']];
const year=t=>{ if (t>=8.5&&t<12.2) return Math.round(lerp(1863,1871,ss(seg(t,8.5,10.1)))); let c=1871; for (const [a,b,k,p] of KEYS) { if (t<a) break; const to=p&&p<1?Math.round(lerp(1863,1871,p)):K[k].y; c=Math.round(lerp(c,to,b>a?ss(seg(t,a,b)):1)); } return c; };
window.__q=fallQ;
run({ DUR,state,SUBS, EV:[[2.72,'rewind'],[5.62,'m1'],[8.5,'g1'],[9.4,'g2'],[9.98,'g3'],[IMP2,'hit'],[IMP2+QL,'land'],[12.2,'whoosh'],[13.42,'whoosh'],[14.95,'foot'],[15.8,'m3'],[17.72,'m4'],[18.45,'m5'],[IMP3,'hit2']],
  text(t,S,{div}) {
    if (t<2.72||t>=18.95) { div('h1','big',250,t<2.72?'¡De cabeza!':'¿Gigante?'); if (t<2.72&&t>=1.55) div('h2','mid',368,'¿Por qué tan alta?'); }
    else if (t>=IMP2&&t<12.2) { div('f1','big',250,'¡De cabeza!'); div('f2','mid',368,'1871'); }
    else if (t<17.72) { const y=year(t); div('y1','big',250,y>=2026?'Hoy':y); const m=t>=3.78&&t<5.62?'Sin pedales':t>=6.2&&t<8.4?'1 pedaleada = 1 vuelta':t>=9.4&&t<IMP2?'Más grande, más rápida':t>=12.4&&t<14.6?'Con cadena':t>=14.6&&t<15.8?'Pies al piso':''; if (m) div('y2','mid',368,m); }
    else div('v1','big',250,t<18.5?'¿Madera?':'¿Gigante?');
    if (t>=16.35) div('cta','cta',1345,t<17.7?'¿Y vos cuál probarías?':'Votá con una palabra:<br>madera o gigante'); } });
