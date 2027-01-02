// Así cambió: el teléfono. Metros (los teléfonos van agrandados ~1,4x). Un solo teléfono paramétrico que se transforma; el que habla mira a +x.
import { engine, THREE, V } from './base.js';
import { lerp, seg, ss, eo, back, hash } from '/core/lib.js';
const PAL={ paper:'#1E2547', neutral:'#EFE8DA', ink:'#0B0F22' };
const E=engine(PAL), { dg,dye,add,box,cyl,sph,grp,rod,setCam,shake,run }=E, DUR=19.5, PI=Math.PI, RAD=PI/180;
for (const [g,a] of [['man','#D8AC88'],['pan','#8D97C4'],['pan2','#6A74A4'],['jac','#F3EAD8'],['jac2','#D3C7B0'],['body','#B9814E'],['rec','#7E4E30'],['brass','#E3B75A'],['horn','#F4F1E6'],['en','#F6C443'],['tr','#6FD3A8'],['acc','#F2543A'],['black','#151A33'],['gray','#8E96B5'],['white','#F4F1E6'],['btn','#3A4272'],['scr','#8FE3F2'],['ic1','#F2543A'],['ic2','#F6C443'],['ic3','#6FD3A8'],['floor','#4A5284'],['wall','#5C66A0'],['wallb','#7A84BC'],['board','#9A6A42'],['shelf','#B9814E'],['jack','#F4F1E6'],['tab','#C79A63'],['s1','#29325C'],['s2','#333D6E'],['s3','#3E4A80'],['s4','#4B5893'],['lit','#E9C978'],['oskin','#D8AC88'],['odr','#F2A03A'],['odr2','#C77D25'],['ohair','#7A3B2A'],['oset','#EFE8DA'],['osh','#151A33']]) dg(g,a);
const SIL=new THREE.Color('#56619C'), OPC=['oskin','odr','odr2','ohair','oset','osh'].map(g=>[g,dye[g].colA.value.clone()]);
const L3=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u)), fr=x=>x-Math.floor(x), io=(t,a,b,c,d)=>ss(seg(t,a,b))*(1-ss(seg(t,c,d)));
// mezcla entre valores con hora: [inicio, duración, fn(t)]
const mixK=(t,keys)=>{ let c=keys[0][2](t); for (const [a,d,f] of keys.slice(1)) { if (t<a) break; c=L3(c,f(t),ss(seg(t,a,a+d))); } return c; };

// ── los cinco diseños: ancho, alto, fondo, punta (1 = recto), redondeo
const K={
 man:{ y:1892, s:[.34,.74,.20], tp:1, r:.02, col:'#B9814E', rec:'#8A5636', wood:1,dial:0,keys:0,ant:0,lid:0,scr:[0,0,0], full:0, ry:-90 },
 dis:{ y:1930, s:[.42,.22,.34], tp:.56, r:.045, col:'#F2543A', rec:'#F2543A', wood:0,dial:1,keys:0,ant:0,lid:0,scr:[0,0,0], full:0, ry:-26 },
 bri:{ y:1984, s:[.135,.36,.10], tp:1, r:.02, col:'#E4DCC8', rec:'#F2543A', wood:0,dial:0,keys:1,ant:1,lid:0,scr:[.085,.04,.085], full:0, ry:4 },
 tap:{ y:1996, s:[.15,.20,.035], tp:1, r:.014, col:'#A9B2D6', rec:'#F2543A', wood:0,dial:0,keys:.95,ant:.45,lid:1,scr:[0,0,0], full:0, ry:4 },
 hoy:{ y:2027, s:[.17,.35,.02], tp:1, r:.009, col:'#F4F1E6', rec:'#F2543A', wood:0,dial:0,keys:0,ant:0,lid:0,scr:[.152,.325,0], full:1, ry:4 } };
const KEYS=[[9.55,10.05,'dis'],[13.5,13.9,'bri'],[14.5,14.8,'tap'],[15.3,15.45,'hoy'],[16.8,17.1,'tap'],[17.6,17.95,'man']];
const mixD=(a,b,u,bu)=>{ const o={}; for (const k in a) { const p=a[k],q=b[k]; o[k]=typeof p==='string'?'#'+new THREE.Color(p).lerp(new THREE.Color(q),u).getHexString():Array.isArray(p)?p.map((v,i)=>Math.max(0,lerp(v,q[i],k==='s'?bu:u))):lerp(p,q,u); } return o; };
const design=t=>{ let c=K.man; for (const [a,b,k] of KEYS) { if (t<a) break; const u=seg(t,a,b); c=u>=1?K[k]:mixD(c,K[k],ss(u),back(u,1.5)); } return c; };

// ── escenario
const world=grp(); add(world,box(14,.06,2.6),'floor',[0,-.03,-.3]);
const wallG=grp(world); add(wallG,box(.1,2.15,1.5),'wall',[0,1.075,-.61]); add(wallG,box(.13,.12,1.52),'wallb',[0,.06,-.61]); add(wallG,box(.13,.07,1.52),'wallb',[0,2.12,-.61]);
const brd=grp(world); add(brd,box(.16,1.02,1.0),'board',[.13,1.30,-.36]); add(brd,box(.36,.05,1.0),'shelf',[.23,.76,-.36]); add(brd,box(.05,.74,.9),'board',[.35,.37,-.36]);
const jacks=[]; for (let i=0;i<5;i++) for (let j=0;j<6;j++) { add(brd,cyl(.03,.03),'jack',[.22,1.02+i*.12,.06-j*.155],[0,0,PI/2]); add(brd,cyl(.014,.034),'black',[.222,1.02+i*.12,.06-j*.155],[0,0,PI/2]); } for (let j=0;j<6;j++) { const m=add(brd,sph(.032,12),j===1?'en':'gray',[.215,1.70,.06-j*.155]); jacks.push(m); }
const JK=[.24,1.26,-.095];
const tab=grp(world); add(tab,box(.95,.05,.75),'tab',[.28,.86,0]); for (const [x,z] of [[-.12,.3],[.68,.3],[-.12,-.3],[.68,-.3]]) add(tab,cyl(.028,.85),'shelf',[x,.42,z]);
const stool=grp(world); add(stool,cyl(.19,.05),'shelf',[0,.49,0]); for (const [x,z] of [[-.11,.1],[.11,.1],[-.11,-.1],[.11,-.1]]) add(stool,cyl(.02,.47),'tab',[x,.235,z]);
const eras={}; const item=(era,x,z,f)=>{ const g=grp(world,x,0,z); f(g); (eras[era]??=[]).push([g,x]); };
item('a',-1.25,-1.5,g=>{ add(g,box(.62,.8,.05),'s4',[0,1.45,0]); add(g,box(.5,.68,.06),'s1',[0,1.45,.01]); add(g,sph(.13,16),'s3',[0,1.55,.02]); add(g,box(.34,.22,.05),'s3',[0,1.28,.03]); });
item('a',1.35,-1.5,g=>{ add(g,box(.7,1.0,.05),'s4',[0,1.4,0]); for (const [x,y] of [[-.16,1.63],[.16,1.63],[-.16,1.17],[.16,1.17]]) add(g,box(.28,.42,.06),'s2',[x,y,.01]); });
item('b',-1.15,-1.3,g=>{ add(g,cyl(.02,1.6),'s4',[0,.8,0]); add(g,cyl(.22,.3,.13),'lit',[0,1.7,0]); add(g,cyl(.16,.03),'s4',[0,.03,0]); });
item('b',.95,-1.5,g=>{ add(g,box(.85,1.05,.05),'s4',[0,1.45,0]); for (const x of [-.2,.2]) add(g,box(.36,.92,.06),'s2',[x,1.45,.01]); });
const PER=14, house=(g,w,h,a)=>{ add(g,box(w,h,1.2),a,[0,h/2,0]); add(g,box(w+.14,.12,1.35),'s1',[0,h+.05,0]); const n=Math.max(2,Math.round(w/.6)); for (let y=.62;y<h-.3;y+=.72) for (let i=0;i<n;i++) add(g,box(.25,.38,.05),hash(i*3+y*7+w*9)>.72?'lit':'s1',[(i-(n-1)/2)*w/n*.9,y,.61]); };
const tree=g=>{ add(g,cyl(.05,1,.07),'s2',[0,.5,0]); for (const [x,y,r] of [[0,1.4,.42],[.26,1.2,.3],[-.27,1.22,.3]]) add(g,sph(r,16),'s4',[x,y,0]); };
for (let i=0;i<7;i++) item('c',i*2,-3.6,g=>house(g,1.5,2+1.1*hash(i*13+2),i%2?'s2':'s3')); for (let i=0;i<4;i++) item('c',i*3.5+.8,-1.6,tree);

// ── el teléfono
const ph=grp(); ph.rotation.order='YXZ'; const NS=12, bodyG=new THREE.BoxGeometry(1,1,1,NS,NS,NS), U=Float32Array.from(bodyG.attributes.position.array), body=add(ph,bodyG,'body');
const axm=(u,h,r)=>{ const i=Math.round((u+.5)*NS), m=Math.min(i,NS-i), c=h-r; const a=m<=3?r*(1-m/3):0; return (i<NS/2?-1:1)*(m<=3?c+a:c*(Math.abs(i-NS/2)/(NS/2-3))); };
function shape(k) { const P=bodyG.attributes.position, N=bodyG.attributes.normal, h=k.s.map(v=>Math.max(.006,v/2)), r=Math.min(k.r,...h.map(v=>v*.98)); for (let i=0;i<P.count;i++) { const p=[0,1,2].map(j=>axm(U[i*3+j],h[j],r)), q=p.map((v,j)=>Math.max(-h[j]+r,Math.min(h[j]-r,v))), d=p.map((v,j)=>v-q[j]), l=Math.hypot(...d)||1, tp=lerp(1,k.tp,(p[1]/h[1]+1)/2); P.setXYZ(i,(q[0]+d[0]/l*r)*tp,q[1]+d[1]/l*r,(q[2]+d[2]/l*r)*tp); N.setXYZ(i,d[0]/l,d[1]/l,d[2]/l); } P.needsUpdate=N.needsUpdate=true; }
const wd=grp(ph), horn=grp(wd,0,.10,.10); add(horn,cyl(.055,.05),'brass',[0,0,.02],[PI/2,0,0]); add(horn,cyl(.03,.12),'brass',[0,0,.08],[PI/2,0,0]); add(horn,cyl(.035,.11,.088),'horn',[0,0,.17],[PI/2,0,0]); add(horn,cyl(.07,.006),'black',[0,0,.224],[PI/2,0,0]);
const bells=[-1,1].map(s=>{ const g=grp(wd,s*.085,.29,.10); const m=add(g,sph(.072,22),'brass',[0,0,.02]); m.scale.z=.55; add(g,sph(.013,10),'brass',[0,0,.06]); return g; }); const clap=add(wd,sph(.022,12),'black',[0,.29,.13]);
add(wd,box(.40,.045,.27),'rec',[0,-.17,.02]); add(wd,box(.38,.035,.24),'rec',[0,.385,.005]); add(wd,box(.38,.035,.24),'rec',[0,-.375,.005]); add(wd,box(.06,.02,.02),'brass',[-.20,.15,.03]);
const crk=grp(wd,.17,-.02,.0); add(crk,cyl(.03,.09),'en',[.045,0,0],[0,0,PI/2]); rod(add(crk,cyl(.018,1),'en'),V(.08,0,0),V(.08,.15,0)); add(crk,cyl(.03,.11),'en',[.135,.15,0],[0,0,PI/2]);
// disco
const dl=grp(ph), DR=.135, HR=.098; add(dl,cyl(DR+.016,.03),'body',[0,0,-.012],[PI/2,0,0]); add(dl,cyl(DR,.012),'white',[0,0,.008],[PI/2,0,0]);
const SEGS={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg'}, SG={a:[0,1,1],b:[.5,.5,0],c:[.5,-.5,0],d:[0,-1,1],e:[-.5,-.5,0],f:[-.5,.5,0],g:[0,0,1]};
const HA=d=>((d||10)*30+30)*RAD; for (let d=0;d<10;d++) { const g=grp(dl,HR*Math.cos(HA(d)),HR*Math.sin(HA(d)),.016); for (const c of SEGS[d]) { const [x,y,h]=SG[c]; add(g,h?box(.0135,.0045,.003):box(.0045,.0135,.003),'black',[x*.0125,y*.0115,0]); } }
const whl=grp(dl,0,0,.022); { const s=new THREE.Shape(); s.absarc(0,0,DR-.004,0,2*PI); for (let d=0;d<10;d++) { const p=new THREE.Path(); p.absarc(HR*Math.cos(HA(d)),HR*Math.sin(HA(d)),.0215,0,2*PI,true); s.holes.push(p); } add(whl,new THREE.ExtrudeGeometry(s,{depth:.010,bevelEnabled:false,curveSegments:40}),'en'); add(whl,cyl(.045,.016),'white',[0,0,.008],[PI/2,0,0]); add(whl,box(.035,.007,.004),'black',[.0,.012,.018]); }
const stopM=add(dl,box(.045,.011,.012),'black',[DR-.012,.0,.044]); const crad=grp(ph); for (const s of [-1,1]) { add(crad,box(.03,.07,.13),'body',[s*.085,.02,0]); add(crad,box(.03,.03,.05),'body',[s*.085,.06,.05]); }
// teclas, antena, pantalla, tapa
const keyG=grp(ph); for (let i=0;i<3;i++) for (let j=0;j<4;j++) add(keyG,box(.028,.022,.012),j===3&&i!==1?(i?'acc':'tr'):'btn',[(i-1)*.038,-j*.032,0]); const ant=add(ph,cyl(.011,1,.009),'black'), antT=add(ph,sph(.016,12),'black');
const scr=add(ph,box(1,1,.006),'scr'), apps=[]; for (let i=0;i<12;i++) apps.push(add(ph,box(.028,.028,.006),['ic1','ic2','ic3','white'][(i*7)%4]));
const lidG=grp(ph), lidB=grp(lidG,0,.10,0); add(lidB,box(.146,.20,.022),'body'); add(lidB,box(.112,.12,.006),'scr',[0,.005,.013]); add(lidB,box(.045,.009,.006),'black',[0,.083,.013]); add(lidB,box(.06,.03,.006),'scr',[0,.02,-.013]); add(lidG,cyl(.016,.15),'gray',[0,0,0],[0,0,PI/2]);
// tubo: de receptor de 1892 a tubo curvo
const hs=grp(); const hb=add(hs,cyl(1,1,1,18),'rec'), hsc=[1,-1].map(s=>{ const g=grp(hs); add(g,cyl(.052,.05,.04),'rec',[0,0,.025],[PI/2,0,0]); add(g,cyl(.052,.014),'rec',[0,0,.055],[PI/2,0,0]); add(g,cyl(.036,.004),'black',[0,0,.064],[PI/2,0,0]); return g; }), rcap=add(hs,cyl(.062,.05,.05),'rec'), rrim=add(hs,cyl(.066,.022),'black'), rend=add(hs,sph(.036,14),'black');
const Cable=(n,g,r)=>{ const m=Array.from({length:n},()=>add(world,cyl(r,1,r,8),g)), b=Array.from({length:n+1},()=>add(world,sph(r,8),g)); return (on,f,tint)=>{ let p=null; for (let i=0;i<=n;i++) { b[i].visible=on; if (i<n) m[i].visible=on; if (!on) continue; const q=f(i/n); b[i].position.copy(q); if (p) rod(m[i-1],p,q); p=q; } }; };
const cHand=Cable(64,'tr',.0085), cWire=Cable(30,'tr',.016), cPlug=Cable(16,'tr',.012), cHead=Cable(16,'tr',.010);
const plug=add(world,cyl(.017,.11),'brass',[0,0,0],[0,0,PI/2]), pul=Array.from({length:9},()=>add(world,sph(.045,14),'en')), dpl=Array.from({length:5},()=>add(world,sph(.02,12),'en')), sig=[0,1,2].map(i=>add(world,new THREE.TorusGeometry(.09+.07*i,.010,8,30,PI*.62),'en'));

// ── personas: articuladas, miran a +x de su propio grupo
const ik=(A,B,l,dir)=>{ const d=V(0,0,0).subVectors(B,A); let L=d.length(); const m=l*1.998; if (L>m) { B=A.clone().addScaledVector(d,m/L); L=m; } const h=Math.sqrt(Math.max(0,l*l-L*L/4)), n=Math.hypot(d.x,d.y)||1; return [V((A.x+B.x)/2-dir*d.y/n*h,(A.y+B.y)/2+dir*d.x/n*h,(A.z+B.z)/2),B]; };
function person(C,ARM=.33) { const rd=grp(), LEG=.47, lim=(g,r)=>add(rd,cyl(r,1,r*.86,16),g), ball=(g,r)=>add(rd,sph(r,16),g);
  const legs=[-1,1].map((s,i)=>({ s,a:lim(C.p[i],.078),b:lim(C.p[i],.06),k:ball(C.p[i],.068),h:ball(C.p[i],.085),f:add(rd,box(.22,.07,.095),C.sh) })), arms=[-1,1].map((s,i)=>({ s,a:lim(C.j[i],.054),b:lim(C.j[i],.045),k:ball(C.j[i],.049),h:ball(C.sk,.055),o:ball(C.j[i],.064) }));
  const torso=add(rd,cyl(.15,1,.19,24),C.j[1]), chest=ball(C.j[1],.185), pelv=ball(C.p[1],.155), neck=lim(C.sk,.055), head=grp(rd); add(head,sph(.14),C.sk); add(head,sph(.032,10),C.sk,[.14,-.01,0]);
  return { rd,head,pose(P) { const d=[Math.sin(P.a),Math.cos(P.a)], hip=V(P.hip[0],P.hip[1],0), sh=V(hip.x+.5*d[0],hip.y+.5*d[1],0); rod(torso,hip,sh); chest.position.copy(sh).addScaledVector(V(d[0],d[1],0),-.03); chest.scale.set(1,.8,1); pelv.position.copy(hip); const n=V(sh.x+.22*Math.sin(P.a*.85+(P.nx||0)),sh.y+.22*Math.cos(P.a*.85),0); rod(neck,sh,n); neck.scale.x=neck.scale.z=1; head.position.set(n.x+.02,n.y+.03,0); head.rotation.set(P.tilt||0,P.turn||0,P.nod||0);
    legs.forEach((l,i)=>{ const A=V(hip.x,hip.y,l.s*.085), [k,b]=ik(A,V(P.feet[i][0],P.feet[i][1],l.s*.12),LEG,1); rod(l.a,A,k); rod(l.b,k,b); l.k.position.copy(k); l.h.position.copy(A); const fa=P.feet[i][2]||0; l.f.position.set(b.x+.055*Math.cos(fa),b.y-.035+.055*Math.sin(fa),b.z); l.f.rotation.z=fa; });
    arms.forEach((l,i)=>{ const A=V(sh.x-.02*d[0],sh.y-.03*d[1],l.s*.195), [k,b]=ik(A,V(...P.hands[i]),ARM,-1); rod(l.a,A,k); rod(l.b,k,b); l.k.position.copy(k); l.o.position.copy(A); l.h.position.copy(b); }); } }; }
const M=person({ sk:'man',p:['pan2','pan'],j:['jac2','jac'],sh:'black' }), O=person({ sk:'oskin',p:['odr2','odr2'],j:['odr','odr'],sh:'osh' }); O.rd.rotation.y=PI;
const finger=add(grp(),cyl(.016,1,.02,12),'man'), pock=add(M.rd,box(.19,.19,.02),'pan'), pockL=add(M.rd,box(.19,.016,.026),'pan2');
{ const h=O.head; const a=add(h,sph(.152,20),'ohair',[-.03,.035,0]); a.scale.set(1,1,1.02); add(h,sph(.085,16),'ohair',[-.12,.14,0]); add(h,new THREE.TorusGeometry(.158,.014,8,30,PI),'oset',[0,.01,0],[0,PI/2,0]); for (const s of [-1,1]) add(h,cyl(.058,.045),'oset',[.01,0,s*.155],[PI/2,0,0]); add(h,cyl(.012,.17),'oset',[.09,-.06,-.16],[0,0,1.0]); add(h,cyl(.02,.05,.034),'oset',[.18,-.09,-.13],[0,0,-1.3]); }
const hats={}; const H=(k,f)=>{ hats[k]=grp(M.head); f(hats[k]); };
H('a',g=>{ const m=add(g,sph(.142,20),'rec',[0,.085,0]); m.scale.y=.85; add(g,cyl(.20,.02),'rec',[0,.07,0]); add(g,cyl(.145,.035),'black',[0,.095,0]); });
H('b',g=>{ add(g,cyl(.14,.11,.115),'gray',[0,.15,0]); add(g,cyl(.215,.018),'gray',[0,.095,0]); add(g,cyl(.143,.035),'black',[0,.12,0]); });
H('c',g=>{ const m=add(g,sph(.152,20),'acc',[-.005,.05,0]); m.scale.y=.78; add(g,box(.14,.018,.18),'acc',[.16,.065,0]); });

// ── tiempos
const TALK=t=>t<2.7?1:io(t,7.95,8.2,9.3,9.5)+ss(seg(t,18.0,18.2)), rv=t=>ss(seg(t,6.62,6.78))*(1-ss(seg(t,17.4,17.5)));
const wallU=t=>t<9.5?1:t<17?1-ss(seg(t,9.5,9.8)):back(seg(t,17.6,17.95),1.3), tabU=t=>t<9?0:back(seg(t,9.6,9.95),1.4)*(1-ss(seg(t,13.45,13.7)));
const eraU=t=>({ a:t<9.5?1:t<17?1-ss(seg(t,9.5,9.8)):back(seg(t,17.65,18),1.3), b:t<9?0:back(seg(t,9.75,10.1),1.4)*(1-ss(seg(t,13.45,13.7))), c:t<13?0:back(seg(t,13.6,13.95),1.4)*(1-ss(seg(t,17.5,17.7))) });
const crankA=t=>-( 15*(Math.max(0,Math.min(t,5.35)-3.15)) ), SPIN=t=>t>3.15&&t<5.35;
// disco: marca 5 y después 3. va hasta el tope y los pulsos salen a la vuelta, uno por número
const DIAL=[[10.62,11.0,5],[11.55,11.84,3]], RET=.085; const dialA=t=>{ let a=0; for (const [a0,b0,d] of DIAL) { const A=HA(d), e=b0+.06+RET*(d+2); if (t>=a0&&t<e) a=t<b0?A*ss(seg(t,a0,b0)):t<b0+.06?A:A*(1-seg(t,b0+.06,e)); } return -a; };
const fing=t=>t<11.03?[5,t<11.02?dialA(t):-HA(5)]:t<11.5?null:t<11.88?[3,dialA(t)]:null;
const manX=t=>mixK(t,[[0,0,()=>[-.80]],[2.75,.4,()=>[-.76]],[9.55,.5,()=>[-.50]],[13.5,.5,()=>[-.16]],[17.6,.4,()=>[-.80]]])[0];
const walkV=t=>t<13.7||t>17.6?0:1.25*ss(seg(t,13.7,14.0))*(1-ss(seg(t,17.25,17.6)))*(1-io(t,14.75,14.98,15.7,16.0)); const WT=[0]; for (let i=1;i<=DUR*120+2;i++) WT.push(WT[i-1]+walkV(i/120)/120); const walkD=t=>WT[Math.round(t*120)]??WT.at(-1);
const pk=t=>ss(seg(t,15.02,15.25))*(1-back(seg(t,15.45,15.75),1.2)), fold=t=>t<15.9?ss(seg(t,14.82,15.0)):t<17.1?1-back(seg(t,16.92,17.18),1.6):0;

const CAM=[[0,9,4,12.3,.06,null],[2.72,2,4,11.3,.04,null],[3.12,-36,5,6.5,-.28,1.40],[4.4,-40,5,5.9,-.24,1.42],[5.5,-36,5,6.3,-.24,1.40],[6.1,12,5,10.6,.28,null],[6.6,28,6,9.8,.46,null],[7.35,38,7,6.7,.50,1.22],[8.0,40,7,6.3,.48,1.22],[8.4,10,4,11.6,.06,null],[9.5,4,4,11.2,.06,null],[10.0,-6,6,11.6,-.02,null],[10.45,-21,26,4.3,.10,1.06],[11.95,-16,25,4.1,.11,1.06],[12.35,10,5,12.0,.02,null],[13.45,6,5,11.6,.02,null],[14.0,12,4,8.8,.05,1.12],[14.45,14,4,6.4,.14,1.40],[14.98,14,4,6.0,.14,1.38],[15.25,13,4,6.2,.0,1.0],[15.48,13,4,6.2,.0,1.0],[15.85,12,4,6.3,.1,1.34],[16.8,15,4,6.1,.14,1.40],[17.55,12,4,6.0,.14,1.40],[18.05,8,4,12.0,.06,null],[DUR,9,4,12.3,.06,null]];
const cam=t=>{ let i=0; while (i<CAM.length-2&&t>=CAM[i+1][0]) i++; const a=CAM[i], b=CAM[i+1], u=ss(seg(t,a[0],b[0])), g=r=>r[5]??.0825*r[3]; return [1,2,3,4].map(k=>lerp(a[k],b[k],u)).concat(lerp(g(a),g(b),u)); };
const PT=(a,u)=>{ const n=a.length-1, i=Math.min(n-1,Math.floor(u*n)), f=u*n-i; const q=j=>a[Math.max(0,Math.min(n,j))]; return V(...[0,1,2].map(c=>{ const p0=q(i-1)[c],p1=q(i)[c],p2=q(i+1)[c],p3=q(i+2)[c]; return .5*(2*p1+(p2-p0)*f+(2*p0-5*p1+4*p2-p3)*f*f+(3*p1-p0-3*p2+p3)*f*f*f); })); };
const basis=(m,y,c)=>{ const Y=V(...y).normalize(), Z=V(...c).addScaledVector(Y,-V(...c).dot(Y)).normalize(), X=V(0,0,0).crossVectors(Y,Z); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z)); };

function state(t) {
  const k=design(t), er=eraU(t), mx=manX(t), D=walkD(t), wu=wallU(t), tu=tabU(t), tk=TALK(t), r=rv(t), loop=t>17?t-DUR:t, hk=t<2.75||t>17.6, T2=2*PI/DUR;
  dye.body.colA.value.set(k.col); dye.rec.colA.value.set(k.rec); for (const [g,c] of OPC) dye[g].colA.value.copy(SIL).multiplyScalar(g==='ohair'||g==='osh'?.72:g==='odr2'?.86:g==='oset'?1.25:1).lerp(c,r);
  for (const e in eras) for (const [g,x] of eras[e]) { g.visible=er[e]>.02; g.scale.y=Math.max(.01,er[e]); if (e==='c') g.position.x=((x-D*1.5+PER/2)%PER+PER)%PER-PER/2; }
  wallG.visible=brd.visible=wu>.02; wallG.scale.y=brd.scale.y=Math.max(.01,wu); tab.visible=tu>.02; tab.scale.y=Math.max(.01,tu); jacks[1].scale.setScalar(SPIN(t)||t>5.3&&t<7.8?1.2+.35*Math.sin(t*26):1);
  // teléfono: pared, mesa, mano, bolsillo
  const gait=D*2*PI/1.35, held=()=>{ const u=pk(t), b=.012*Math.sin(gait*2); return L3([mx+.37,1.43+b,.30],[mx+.01,.84,.185],u); };
  const pos=mixK(t,[[0,0,()=>[-.15,1.44,-.02]],[9.55,.5,()=>[.12,.995,.06]],[13.5,.4,held],[17.6,.35,()=>[-.15,1.44,-.02]]]); if (t>9.55&&t<10.05) pos[1]+=.18*Math.sin(PI*seg(t,9.55,10.05));
  ph.position.set(...pos); ph.rotation.y=k.ry*RAD+(t>17.6&&t<18?-2*PI*(1-ss(seg(t,17.6,17.95))):0); ph.rotation.x=0; ph.rotation.z=t>13.9&&t<17.6?(1-pk(t))*(-.06+.05*Math.sin(gait)):0; shape(k); const [w,h,z]=k.s, f=z/2;
  ph.scale.setScalar(1-.12*Math.max(0,pk(t))+.16*io(t,15.72,15.85,16.0,16.3)+.14*io(t,17.12,17.2,17.3,17.5));
  wd.visible=k.wood>.02; wd.scale.setScalar(Math.max(.01,k.wood)); const ring=SPIN(t); bells.forEach((b,i)=>b.rotation.z=ring?.09*Math.sin(t*70+i):0); clap.position.x=ring?.03*Math.sin(t*60):0; crk.rotation.x=crankA(t); crk.scale.setScalar(1+.28*io(t,4.42,4.6,4.9,5.2));
  dl.visible=crad.visible=k.dial>.03; dl.scale.setScalar(Math.max(.01,k.dial)); dl.position.set(0,.02,f*.80); dl.rotation.x=-.50; whl.rotation.z=dialA(t); crad.scale.setScalar(Math.max(.01,k.dial)); crad.position.set(0,h/2,-.03);
  keyG.visible=k.keys>.05; keyG.scale.setScalar(Math.max(.01,k.keys)); keyG.position.set(0,lerp(.02,.055,k.lid),f+.004); ant.visible=antT.visible=k.ant>.05; const al=.20*k.ant; ant.scale.set(1,al,1); const ax=lerp(w*.34,w/2+.004,k.lid); ant.position.set(ax,h/2+al/2,-f*.6); antT.position.set(ax,h/2+al,-f*.6);
  scr.visible=k.scr[0]>.01; scr.scale.set(Math.max(.01,k.scr[0]),Math.max(.01,k.scr[1]),1); scr.position.set(0,k.scr[2],f+.001); apps.forEach((m,i)=>{ const s=back(seg(k.full,.6+.02*i,.75+.02*i)); m.visible=s>.02; m.scale.setScalar(Math.max(.01,s)); m.position.set((i%3-1)*.044,.105-Math.floor(i/3)*.05,f+.006); });
  lidG.visible=k.lid>.05; lidG.scale.setScalar(Math.max(.01,k.lid)); lidG.position.set(0,h/2-.004,f*.8); lidG.rotation.x=lerp(-.22,PI-.02,fold(t)); ph.updateMatrixWorld(true);
  const W=(g,x,y,z)=>{ const v=g.localToWorld(V(x,y,z)); return [v.x,v.y,v.z]; };
  // el que habla
  const lean=mixK(t,[[0,0,()=>[.17+.05*Math.sin(loop*T2*14)]],[2.75,.4,()=>[.05]],[5.6,.4,()=>[.15]],[9.6,.4,()=>[.16]],[12.2,.3,()=>[.02]],[13.6,.3,()=>[.07]],[17.6,.4,()=>[.17+.05*Math.sin(loop*T2*14)]]])[0], hy=.935+(t>13.7&&t<17.6?.014*Math.sin(gait*2):0);
  const sx=mx+.5*Math.sin(lean), hx=sx+.22*Math.sin(lean*.85)+.02, hyy=hy+.5*Math.cos(lean)+.25;
  const ear=()=>[hx-.07,hyy-.11,.235], HS=mixK(t,[[0,0,()=>[...ear(),.52,.72,-.45,-1,.2,0]],[2.75,.4,()=>[...W(ph,-.235,.02,.03),0,1,0,-1,0,0]],[5.55,.45,()=>[...ear(),.52,.72,-.45,-1,.2,0]],[9.55,.5,()=>[mx+.27,1.27,.02,-.55,.83,.1,.5,.4,.75]],[12.15,.35,()=>[hx+.055,hyy-.06,.225,-.42,.9,.0,0,0,-1]],[13.45,.25,()=>[...pos,0,1,0,0,0,-1]],[17.55,.4,()=>[...ear(),.52,.72,-.45,-1,.2,0]]]);
  const hv=t<13.45?1:t<17?1-ss(seg(t,13.5,13.68)):ss(seg(t,17.6,17.9)); hs.visible=hv>.03; hs.scale.setScalar(Math.max(.01,hv)); hs.position.set(HS[0],HS[1],HS[2]); basis(hs,HS.slice(3,6),HS.slice(6,9));
  const md=1-k.wood, hl=lerp(.17,.25,md), rb=lerp(.036,.030,md); hb.scale.set(rb,hl,rb); hb.position.set(0,0,0); hsc.forEach((g,i)=>{ g.visible=md>.05; g.scale.setScalar(Math.max(.01,md)); g.position.set(0,(i?-1:1)*hl/2,-.012); }); for (const m of [rcap,rrim,rend]) { m.visible=md<.95; m.scale.setScalar(Math.max(.01,1-md)); } rcap.position.y=hl/2; rrim.position.y=hl/2+.032; rend.position.y=-hl/2;
  const handle=()=>W(crk,.15,.15,0), rest=i=>[mx+.10+(i?-1:1)*.2*Math.sin(gait)*(walkV(t)>0?1:0),.90,i?.27:-.27], cup=()=>[hx+.17,hyy-.07,-.14+.0*t], F=fing(t);
  const hole=d=>W(dl,HR*Math.cos(HA(d)+dialA(t)),HR*Math.sin(HA(d)+dialA(t)),.03), off=p=>[p[0]-.07,p[1]+.045,p[2]+.085], nxt=t<10.6?5:3; const tipAt=()=>F?hole(F[0]):W(dl,HR*Math.cos(HA(nxt))-.01,HR*Math.sin(HA(nxt))+.02,.10);
  const tip=mixK(t,[[0,0,()=>W(dl,0,0,.1)],[9.9,.4,()=>W(dl,HR*Math.cos(HA(5)),HR*Math.sin(HA(5)),.10)],[10.45,.12,()=>t<11.03?hole(5):W(dl,HR*Math.cos(HA(5)+dialA(11.02)),HR*Math.sin(HA(5)+dialA(11.02)),.03)],[11.03,.3,()=>W(dl,HR*Math.cos(HA(3)),HR*Math.sin(HA(3)),.09)],[11.42,.1,()=>t<11.88?hole(3):W(dl,HR,0,.03)],[11.88,.2,()=>W(dl,HR-.06,.05,.14)]]);
  const near=mixK(t,[[0,0,()=>[HS[0]-.02,HS[1]-.02,HS[2]+.02]],[2.75,.4,handle],[5.5,.4,()=>[HS[0]-.02,HS[1]-.02,HS[2]+.02]],[9.6,.4,()=>off(tip)],[12.1,.35,()=>[HS[0]-.01,HS[1]-.02,HS[2]+.045]],[13.45,.3,()=>[pos[0]-.02,pos[1]-.10*(1-pk(t)),pos[2]-.045+.09*pk(t)]],[17.55,.4,()=>[HS[0]-.02,HS[1]-.02,HS[2]+.02]]]);
  const far=mixK(t,[[0,0,cup],[2.75,.35,()=>rest(0)],[5.9,.4,cup],[9.55,.4,()=>[HS[0],HS[1],HS[2]-.02]],[12.3,.35,()=>rest(0)],[17.6,.4,cup]]);
  const stand=[[mx-.10,.075],[mx+.14,.075]], feet=[0,1].map(i=>{ const s=fr(gait/(2*PI)+(i?.5:0)), st=s<.5, g=[mx+.02+(st?lerp(.27,-.27,s/.5):lerp(-.27,.27,ss((s-.5)/.5))),st?.075:.075+.13*Math.sin((s-.5)*2*PI),st?-.5*Math.pow(s/.5,5):lerp(-.5,.1,(s-.5)*2)], u=Math.min(1,walkV(t)/.9); return L3([...stand[i],0],g,u); });
  M.pose({ hip:[mx,hy],a:lean,feet,hands:[far,near],turn:hk&&loop>0?-1.15*io(loop,1.5,1.65,2.35,2.6):0,nod:hk?-.08:t>10&&t<12.2?-.35:0 }); for (const h in hats) { hats[h].visible=er[h]>.3; hats[h].scale.setScalar(Math.max(.01,er[h])); }
  pock.visible=pockL.visible=t>13.7&&t<17.6; pock.position.set(mx+.01,.805,.215); pockL.position.set(mx+.01,.90,.217);
  finger.visible=t>9.95&&t<12.15; rod(finger,V(...near),V(...tip));
  // la operadora
  const away=t>9&&t<17?2.6*ss(seg(t,9.5,10.0)):t>=17?1.8*(1-eo(seg(t,17.6,18.0))):0, ov=!(t>10&&t<17.6), li=t<2.75?lerp(.36,.58,ss(seg(t,0,2.4)))+.02*Math.sin(t*7):t>17?.36:0, ol=mixK(t,[[0,0,()=>[li]],[2.75,.5,()=>[.12]],[8.1,.4,()=>[.50+.03*Math.sin(t*9)]],[9.45,.2,()=>[-.25]],[17.5,.1,()=>[.36]]])[0], ox=.92+away;
  O.rd.visible=stool.visible=ov; stool.position.x=ox; const OW=(x,y,z)=>[-x,y,-z], ohx=ox-.5*Math.sin(ol)-.22*Math.sin(ol*.85)-.02, ohy=.60+.5*Math.cos(ol)+.25, scare=io(t,9.45,9.6,10.2,10.4); const oEar=()=>[ohx-.05,ohy+.0,.235], pg=ss(seg(t,7.35,7.82)), plg=L3([.50,.86,.05],[JK[0]+.05,JK[1],JK[2]],pg);
  let on=mixK(t,[[0,0,oEar],[2.75,.4,()=>[.46,.84,.10]],[6.8,.3,()=>[plg[0]+.06,plg[1],plg[2]+.01]],[8.05,.35,oEar],[17.5,.1,oEar]]), of=[.44,.84,-.25]; on=L3(on,[ox-.15,1.72,.3],scare); of=L3(of,[ox+.1,1.74,-.3],scare);
  O.pose({ hip:[-ox,.60],a:ol,feet:[[-ox+.40,.075],[-ox+.34,.075]],hands:[OW(...on),OW(...of)],tilt:0,nod:0 }); O.rd.updateMatrixWorld(true);
  // cables y voz
  const wy=y=>y*wu, WP=[[-.15,1.06,.10],[-.16,.86,.16],[-.04,.74,.19],[.14,.72,.20],[.34,.70,.19],[.50,.64,.20],[.60,.80,.22],[ohx+.03,ohy-.19,.20],[ohx-.0,ohy-.03,.19]].map(p=>[p[0],wy(p[1]),p[2]]); cWire(wu>.5&&away<.02,u=>PT(WP,u)); cHead(false);
  const plugOn=t>6.6&&t<9.5; cPlug(plugOn,u=>{ const a=[.36,.79,-.095], b=[plg[0]+.05,plg[1],plg[2]]; return V(lerp(a[0],b[0],u)+.16*Math.sin(PI*u),lerp(a[1],b[1],u)-.06*Math.sin(PI*u),lerp(a[2],b[2],u)); }); plug.visible=plugOn; plug.position.set(...plg);
  const PP=[[hx+.17,hyy-.03,.0],[-.36,1.54,.02],[-.17,1.38,.19],...WP.slice(0)]; pul.forEach((m,i)=>{ const u=fr(t*13/DUR+i/9); m.visible=tk>.05&&away<.02; if (!m.visible) return; const c=PT(PP,u); m.position.copy(c); m.scale.setScalar(tk*(.75+.45*Math.abs(Math.sin(i*2.1+1)))*Math.min(1,u*9,(1-u)*9+.15)); });
  if (SPIN(t)) pul.forEach((m,i)=>{ if (i>4) return; const u=fr(t*2+i/5); m.visible=true; m.position.copy(PT(WP.slice(0,5),u)); m.scale.setScalar(.8); });
  sig.forEach((m,i)=>{ const u=fr(t*26/DUR+i/3); m.visible=tk>.3&&away<.02; m.position.set(ohx-.02,ohy,.25); m.rotation.z=PI*.19+PI*.0; m.scale.setScalar(.8+.5*u); m.visible&&=u<.8; });
  const cutT=13.5, sn=t-cutT, cOn=(k.wood>.5&&hv>.5)||(t>9.7&&sn<.35), A=W(ph,k.wood>.5?-.15:-.16,k.wood>.5?-.30:-.06,k.wood>.5?.06:.05), B=hs.localToWorld(V(0,-hl/2-.02,0)); const curl=md*.026;
  cHand(cOn,u=>{ const sag=lerp(.22,.16,md), a=V(...A), b=B, p=a.lerp(b,sn>0?(u<.5?u*(1-seg(sn,0,.3)*.9):1-(1-u)*(1-seg(sn,0,.3)*.9)):u); p.y-=sag*Math.sin(PI*u)*(sn>0?.3:1); p.z+=.10*Math.sin(PI*u)*md; const q=u*2*PI*10; p.x+=curl*Math.cos(q)*Math.min(1,u*12,(1-u)*12); p.y+=curl*Math.sin(q)*Math.min(1,u*12,(1-u)*12); return p; });
  let dn=0; dpl.forEach(m=>m.visible=false); for (const [,b0,d] of DIAL) for (let i=0;i<d;i++) { const u=(t-(b0+.06+RET*(i+1)))/.38; if (u>0&&u<1&&dn<5) { const m=dpl[dn++]; m.visible=true; m.position.copy(PT([W(dl,DR,-.02,.02),W(ph,.25,-.06,.05),[.42,.90,.22],[.62,.90,.26]],u)); m.scale.setScalar(1.1); } }
  const c=cam(t), s0=t<1?shake(t+.15,0,10,6):[0,0], s1=shake(t,13.5,10,9), s2=shake(t,9.5,12,8), s3=shake(t,17.62,9,8); setCam(c[0],c[1],c[2],c[3],c[4],0,s0[0]+s1[0]+s2[0]+s3[0],80+s0[1]+s1[1]+s2[1]+s3[1]); return { k,t };
}
const SUBS=[[.1,1.35,'¡Alguien podía escuchar'],[1.35,2.3,'todas tus llamadas!'],[2.85,4.4,'Este teléfono<br>no tenía números...'],[4.4,5.4,'solo una manija.'],[5.6,6.6,'¿Y quién te atendía?'],[6.62,7.45,'¡La operadora!'],[7.47,8.15,'Ella te conectaba...'],[8.15,9.5,'y podía oír todo.'],[9.6,10.85,'Hasta que llegó<br>el disco:'],[10.85,11.7,'marcabas vos,'],[11.7,13.05,'sin pedirle<br>nada a nadie.'],[13.15,14.4,'Después perdió<br>el cable...'],[14.4,15.55,'¡y entró<br>en tu bolsillo!']];
const year=t=>{ let c=1892; for (const [a,b,k] of KEYS) { if (t<a) break; c=Math.round(lerp(c,K[k].y,ss(seg(t,a,b)))); } return c; };
run({ DUR,state,SUBS, EV:[[2.72,'whoosh'],[3.15,'crank'],[6.0,'whoosh'],[6.64,'light'],[7.82,'plug'],[9.5,'bye'],[9.6,'m1'],[10.62,'d1'],[11.06,'r1'],[11.55,'d2'],[11.90,'r2'],[13.5,'snap'],[14.5,'m2'],[14.97,'clap'],[15.2,'pocket'],[15.45,'m3'],[16.8,'m2'],[17.12,'flip'],[17.6,'m4'],[DUR-.15,'loop']],
  text(t,S,{div}) {
    if (t<2.72||t>=18.85) { div('h1','big',250,'¡Te escuchan!'); if (t<2.72&&t>=1.35) div('h2','mid',368,'¿Pero quién?'); }
    else if (t<15.62) { const y=year(t), done=t>=10.05&&t<13.5; div('y1','big',250,done?'Años 30':y>=2027?'Hoy':y); const m=t>=3.1&&t<5.5?'Sin números':t>=6.64&&t<8.1?'La operadora':t>=8.15&&t<9.5?'¡Podía oírte!':t>=10.5&&t<13.3?'Marcás vos':t>=13.7&&t<14.5?'Sin cable':''; if (m) div('y2','mid',368,m); }
    else div('v1','big',250,t<16.8?'Hoy':t<17.6?'¿Tapita?':'¿Manija?');
    if (t>=15.7) div('cta','cta',1345,t<16.8?'¿Y vos cuál querés?':'Votá con una palabra:<br>tapita o manija'); } });
