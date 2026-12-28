// Motor común de los videos 3D: color por función, contorno, cámara y rótulos. film.js pone el modelo, los planos y los textos.
import * as THREE from 'three';
import { makeOutline } from './outline.js';
import { lerp, seg, eo } from '/core/lib.js';
THREE.ColorManagement.enabled = false;
export { THREE };
export const W = 1080, H = 1920, PR = +(new URLSearchParams(location.search).get('pr') || 2), INK = '#FBF6EA', V = (x,y,z) => new THREE.Vector3(x,y,z);
export function engine(PAL) {
  const renderer = new THREE.WebGLRenderer({ antialias:false, preserveDrawingBuffer:true }); renderer.setPixelRatio(PR); renderer.setSize(W,H); renderer.setClearColor(new THREE.Color(PAL.paper),1); document.getElementById('stage').appendChild(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24,W/H,1,300), LIGHT = V(-.45,.85,.6), Ld = { value:V(0,0,1) }, dye = {}, parts = [];
  const lim={ value:(H-1292)*PR };   // borde inferior del dibujo: debajo solo van subtítulos
  const VS = `varying vec3 vN, vP; void main(){ vP=position; vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
  const FS = `uniform vec3 colA, colB, Ld, O; uniform float R, wet, lim; varying vec3 vN, vP; void main(){ if(gl_FragCoord.y<lim) discard; float dd=distance(vP,O), k=1.-smoothstep(R-wet*.1,R+wet*.1,dd), rim=smoothstep(R-wet,R-wet*.08,dd)*k;
vec3 col=mix(mix(colA,colB,k),min(colB*1.1+.1,vec3(1.)),rim*.5); vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; float d=dot(n,Ld);
vec3 sh=col*vec3(.76,.78,.86)*mix(.88,1.,smoothstep(-.55,-.05,d)); gl_FragColor=vec4(mix(sh,col,smoothstep(.02,.30,d)),1.); }`;
  const nm = new THREE.ShaderMaterial({ side:2, vertexShader:VS, uniforms:{lim}, fragmentShader:`uniform float lim; varying vec3 vN; void main(){ if(gl_FragCoord.y<lim) discard; vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; gl_FragColor=vec4(n*.5+.5,1.); }` });
  // dg('grupo', colorGris, colorTeñido): un color por función. front() lo tiñe desde un punto
  const dg = (g,a,b) => dye[g] ??= { colA:{value:new THREE.Color(a)}, colB:{value:new THREE.Color(b??a)}, O:{value:V(0,0,0)}, R:{value:-1}, wet:{value:.12} };
  const add = (parent,geo,g,p=[0,0,0],rot) => { if (rot) geo.rotateX(rot[0]).rotateY(rot[1]).rotateZ(rot[2]); const d=typeof g==='string'?dye[g]:g, m=new THREE.Mesh(geo,new THREE.ShaderMaterial({ uniforms:{...d,Ld,lim}, side:2, vertexShader:VS, fragmentShader:FS })); m.position.set(...p); m.frustumCulled=false; m.userData.nm=nm; parent.add(m); parts.push(m); return m; };
  const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d), cyl=(r,h,r2=r,n=28)=>new THREE.CylinderGeometry(r2,r,h,n), sph=(r,n=24)=>new THREE.SphereGeometry(r,n,Math.round(n*.7)), grp=(p=scene,x=0,y=0,z=0)=>{ const g=new THREE.Group(); g.position.set(x,y,z); p.add(g); return g; };
  const UP=V(0,1,0), rod=(m,a,b)=>{ const d=V(0,0,0).subVectors(b,a), l=d.length(); m.position.copy(a).addScaledVector(d,.5); m.scale.set(1,l,1); m.quaternion.setFromUnitVectors(UP,d.divideScalar(l||1)); return m; };
  // caño que pasa por una lista de puntos, con codos redondeados; at(u) devuelve el punto a la fracción u del recorrido
  function pipe(pts,r=.05) { const P=[pts[0].clone()]; for (let i=1;i<pts.length-1;i++) { const a=pts[i-1],b=pts[i],c=pts[i+1], ra=Math.min(r,a.distanceTo(b)/2), rc=Math.min(r,c.distanceTo(b)/2), p=b.clone().lerp(a,ra/a.distanceTo(b)), q=b.clone().lerp(c,rc/c.distanceTo(b)); for (let k=0;k<=6;k++) { const u=k/6; P.push(p.clone().multiplyScalar((1-u)**2).addScaledVector(b,2*u*(1-u)).addScaledVector(q,u*u)); } } P.push(pts.at(-1).clone());
    const L=[0]; for (let i=1;i<P.length;i++) L.push(L[i-1]+P[i].distanceTo(P[i-1])); const T=L.at(-1), at=(u,o=V(0,0,0))=>{ const s=u*T; let i=1; while (i<L.length-1&&L[i]<s) i++; return o.copy(P[i-1]).lerp(P[i],Math.min(1,Math.max(0,(s-L[i-1])/(L[i]-L[i-1]||1)))); };
    return { at, len:T, frac:p=>{ let best=0,bd=1e9; for (let i=0;i<=2000;i++) { const d=at(i/2000).distanceTo(p); if (d<bd) { bd=d; best=i/2000; } } return best; }, tube:(a,b,rad,n=160)=>new THREE.TubeGeometry(new (class extends THREE.Curve { getPoint(u,o=V(0,0,0)) { return at(lerp(a,b,u),o); } })(),n,rad,10,false) }; }
  // maniquí neutro; pose(brazos 0-1, paso)
  function man(parent,g='man') { const m=grp(parent), arms=[], legs=[]; for (const s of [-1,1]) { const l=grp(m,s*.1,.82,0); add(l,cyl(.065,.82,.085),g,[0,-.41,0]); legs.push(l); const a=grp(m,s*.24,1.42,0); add(a,cyl(.045,.62,.055),g,[0,-.3,0]); arms.push(a); } add(m,cyl(.17,.66,.23),g,[0,1.13,0]); add(m,sph(.135),g,[0,1.63,0]); return { g:m, arms, legs, pose(up,walk=0){ arms[0].rotation.z=-.12-2.3*up; arms[1].rotation.z=.12+2.3*up; legs[0].rotation.x=walk; legs[1].rotation.x=-walk; } }; }
  function setCam(az,el,d,x,y,z,sx=0,sy=0) { az*=Math.PI/180; el*=Math.PI/180; camera.near=Math.max(.2,d*.2); camera.far=d+40; camera.position.set(x+d*Math.cos(el)*Math.sin(az),y+d*Math.sin(el),z+d*Math.cos(el)*Math.cos(az)); camera.lookAt(x,y,z); camera.setViewOffset(W,H,sx,sy,W,H); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert(); const l=LIGHT.clone().applyAxisAngle(UP,az*.6); Ld.value.copy(l.normalize()).transformDirection(camera.matrixWorldInverse); }
  const front=(g,t,t0,d,Rm,o)=>{ dye[g].R.value=t<t0?-1:t>t0+d?1e5:Rm*eo(seg(t,t0,t0+d)); if (o) dye[g].O.value.set(...o); };
  const shake=(t,t0,a,k=8,f=62)=>t<t0?[0,0]:[a*.6*Math.exp(-(t-t0)*k)*Math.sin((t-t0)*f*1.27+.6)*seg(t,t0,t0+.02),a*Math.exp(-(t-t0)*k)*Math.cos((t-t0)*f)];
  const outline=makeOutline(renderer,scene,camera,W*PR,H*PR,PAL,parts), ov=document.getElementById('ov'), svg=document.getElementById('lines');
  const pr=v=>{ v=v.clone().project(camera); return [(v.x+1)/2*W,(1-v.y)/2*H]; };
  // run({DUR,state,text,SUBS,EV}): text(t,S,{div,lab}) pone los rótulos
  async function run({ DUR,state,text,SUBS,EV }) {
    const overlay=(t,S)=>{ const o=[],L=[]; const div=(id,c,y,h,st='')=>o.push(`<div id="${id}" class="${c}" style="top:${y}px;${st}">${h}</div>`), line=(p,q)=>L.push(`<path d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}" stroke="${PAL.paper}" stroke-width="11"/><path d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}" stroke="${INK}" stroke-width="3.6"/><circle cx="${p[0]}" cy="${p[1]}" r="10" fill="${INK}"/>`);
      const lab=(id,t0,h,st,y,p,q)=>{ if (t<t0) return; const u=eo(seg(t,t0,t0+.22)); line(p,[lerp(p[0],q[0],u),lerp(p[1],q[1],u)]); if (u>.35) div(id,'lab',y,h,st); };
      text(t,S,{div,lab}); for (const [a,b,x] of SUBS) if (t>=a&&t<b) div('sub','sub',1345,x); ov.innerHTML=o.join(''); svg.innerHTML=L.join(''); };
    window.DUR=DUR; window.SUBS=SUBS; window.EV=EV.map(([t,type])=>({t:+t.toFixed(3),type}));
    window.render=t=>{ const S=state(t); scene.updateMatrixWorld(true); outline.render(); overlay(t,S); };
    window.TEXTS=t=>{ const S=state(t); scene.updateMatrixWorld(true); overlay(t,S); return [...ov.children].map(e=>{ const w=document.createTreeWalker(e,4),q=[]; while (w.nextNode()) { const g=document.createRange(); g.selectNodeContents(w.currentNode); q.push(...g.getClientRects()); } return { id:e.id,text:e.innerText.replace(/\s+/g,' '),x0:Math.min(...q.map(r=>r.left)),y0:Math.min(...q.map(r=>r.top)),x1:Math.max(...q.map(r=>r.right)),y1:Math.max(...q.map(r=>r.bottom)),pass:e.id==='sub' }; }); };
    await Promise.all(['680 106px Inter','500 26px Plex'].map(f=>document.fonts.load(f))); window.READY=true;
  }
  return { lim,scene,camera,dye,dg,add,box,cyl,sph,grp,rod,pipe,man,setCam,front,shake,pr,run };
}
