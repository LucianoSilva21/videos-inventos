// control cuadro a cuadro: texto dentro del área segura, zona de subtítulos vacía, un cuadro por paso (24 fps). node control.mjs <LIB> <proyecto> <resto> <de>
import path from 'path'; import { pathToFileURL } from 'url';
const [LIB,P,k,n]=process.argv.slice(2); const { openDemo, closeServer } = await import(pathToFileURL(path.join(LIB,'core/render/page.mjs')));
const { browser, page } = await openDemo(P,{w:1080,h:1920}); const N=Math.round(await page.evaluate(()=>window.DUR)*24), BG=await page.evaluate(()=>getComputedStyle(document.body).backgroundColor.match(/\d+/g).slice(0,3).map(Number)); const bad=[]; let subs=0, cnt=0;
for (let f=+k; f<N; f+=+n) { const t=f/24; cnt++;
  const r=await page.evaluate(([t,BG])=>{ const T=window.TEXTS(t); window.render(t); const sb=T.filter(x=>x.id==='sub'||x.id.startsWith('cta')); let dirty=0;
    if (sb.length) { const c=document.querySelector('#stage canvas'), o=document.createElement('canvas'); const b=sb[0], s=c.width/1080; o.width=b.x1-b.x0+20; o.height=b.y1-b.y0+12; const g=o.getContext('2d'); g.drawImage(c,(b.x0-10)*s,(b.y0-6)*s,o.width*s,o.height*s,0,0,o.width,o.height); const d=g.getImageData(0,0,o.width,o.height).data; for (let i=0;i<d.length;i+=4) if (Math.abs(d[i]-BG[0])+Math.abs(d[i+1]-BG[1])+Math.abs(d[i+2]-BG[2])>14) dirty++; }
    return { T:T.map(({id,x0,y0,x1,y1})=>({id,x0:Math.round(x0),y0:Math.round(y0),x1:Math.round(x1),y1:Math.round(y1)})), sub:sb[0]?.id, dirty }; }, [t,BG]);
  for (const x of r.T) if (x.x0<100||x.x1>940||x.y0<225||x.y1>1485) bad.push(`${t.toFixed(2)} fuera ${x.id} ${x.x0},${x.y0}-${x.x1},${x.y1}`);
  if (r.sub) { subs++; if (r.dirty) bad.push(`${t.toFixed(2)} pisa ${r.sub} ${r.dirty}px`); } }
console.log(`${cnt} cuadros, ${subs} con subtítulo o llamado; fallas: ${bad.length}`); for (const b of bad) console.log(b); await browser.close(); closeServer(); process.exit(0);
