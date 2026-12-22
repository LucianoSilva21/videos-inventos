import React from "react";

export const C = {navy: "#0b1226", amber: "#ffb020", cream: "#f6f0e2", muted: "#bec8e1", line: "#283660"};
export const CY = 885, SC = 1.15;          // centro y escala del dibujo en pantalla
export const GROUND = CY + 110 * SC;       // y del suelo en pantalla
export const SPEED = {draisine: 300, velocipede: 360, modern: 500}; // px locales/seg

const SKIN = "#f2d2b0", COAT = "#4b63c4", PANTS = "#26336b", SHOE = "#0f1530", DARK = "#0a0f20";
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------- piezas ----------
const Defs = () => (
  <defs>
    <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d99a52" /><stop offset="1" stopColor="#8a5527" /></linearGradient>
    <linearGradient id="iron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7c88a8" /><stop offset="1" stopColor="#2c3558" /></linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffd36b" /><stop offset="1" stopColor="#e28a00" /></linearGradient>
    <radialGradient id="shadow"><stop offset="0" stopColor="#000" stopOpacity=".55" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
  </defs>
);
const Tube = ({a, b, w, fill = "url(#iron)"}) => (
  <g strokeLinecap="round">
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={DARK} strokeWidth={w + 5} opacity={0.55} />
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={fill} strokeWidth={w} />
    <line x1={a[0] - w * 0.2} y1={a[1] - w * 0.22} x2={b[0] - w * 0.2} y2={b[1] - w * 0.22} stroke="#fff" strokeWidth={Math.max(1.5, w * 0.16)} opacity={0.3} />
  </g>
);
const Wheel = ({r, spokes, ang, wood = false, tire}) => {
  const tr = tire || Math.max(7, r * 0.075), rim = r - tr;
  const lines = (a0, op, w) => Array.from({length: spokes}).map((_, i) => {
    const a = a0 + (i * 2 * Math.PI) / spokes;
    return <line key={i} x1={0} y1={0} x2={Math.cos(a) * rim} y2={Math.sin(a) * rim} stroke={wood ? "#c98d4a" : "#e9dfc6"} strokeWidth={wood ? 7 : 2.4} opacity={op} strokeLinecap="round" />;
  });
  return (
    <g>
      <circle r={r} fill="none" stroke={DARK} strokeWidth={tr * 2 + 3} opacity={0.5} />
      <circle r={rim + tr / 2} fill="none" stroke="#161c36" strokeWidth={tr} />
      <circle r={rim - 1} fill="none" stroke={wood ? "url(#wood)" : "url(#gold)"} strokeWidth={Math.max(5, tr * 0.7)} />
      {lines(ang + Math.PI / spokes, 0.22, 0)}
      {lines(ang, 0.95, 0)}
      <path d={`M ${-rim * 0.8} ${-rim * 0.55} A ${rim} ${rim} 0 0 1 ${-rim * 0.2} ${-rim * 0.97}`} fill="none" stroke="#fff" strokeWidth={4} opacity={0.28} strokeLinecap="round" />
      <circle r={Math.max(9, r * 0.09)} fill="url(#gold)" /><circle r={Math.max(4, r * 0.035)} fill={DARK} />
    </g>
  );
};
// cinematica inversa de dos huesos
const ik = (H, P, l1, l2, bend) => {
  const dx = P[0] - H[0], dy = P[1] - H[1];
  let d = Math.hypot(dx, dy); d = clamp(d, Math.abs(l1 - l2) + 1, l1 + l2 - 0.5);
  const a = Math.atan2(dy, dx), A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  return [[H[0] + l1 * Math.cos(a + bend * A), H[1] + l1 * Math.sin(a + bend * A)], [H[0] + d * Math.cos(a), H[1] + d * Math.sin(a)]];
};
const Limb = ({pts, w, fill, foot}) => (
  <g strokeLinecap="round" strokeLinejoin="round" fill="none">
    <polyline points={pts.map((p) => p.join(",")).join(" ")} stroke={DARK} strokeWidth={w + 5} opacity={0.5} />
    <polyline points={pts.map((p) => p.join(",")).join(" ")} stroke={fill} strokeWidth={w} />
    {foot && <ellipse cx={pts[pts.length - 1][0] + 14} cy={pts[pts.length - 1][1] + 8} rx={30} ry={13} fill={SHOE} stroke="none" />}
  </g>
);
// jinete: devuelve capas (atras / adelante)
const rider = ({hip, shoulder, footA, footB, handA, hat, l1 = 150, l2 = 145}) => {
  const [kA, eA] = ik(hip, footA, l1, l2, -1), [kB, eB] = ik(hip, footB, l1, l2, -1);
  const sh = shoulder, [elb, hnd] = ik(sh, handA, 95, 100, 1);
  const hx = sh[0] + 8, hy = sh[1] - 52;
  const back = <Limb pts={[hip, kB, eB]} w={36} fill="#1c2756" foot />;
  const front = (
    <g>
      <Limb pts={[hip, kA, eA]} w={38} fill={PANTS} foot />
      <g strokeLinecap="round"><line x1={hip[0]} y1={hip[1]} x2={sh[0]} y2={sh[1]} stroke={DARK} strokeWidth={74} opacity={0.5} /><line x1={hip[0]} y1={hip[1]} x2={sh[0]} y2={sh[1]} stroke={COAT} strokeWidth={68} /></g>
      <Limb pts={[sh, elb, hnd]} w={26} fill="#5d78e0" />
      <circle cx={hnd[0]} cy={hnd[1]} r={13} fill={SKIN} />
      <circle cx={hx} cy={hy} r={33} fill={SKIN} stroke={DARK} strokeWidth={3} strokeOpacity={0.4} />
      <circle cx={hx + 14} cy={hy - 4} r={4.5} fill={DARK} />
      {hat === "top" && <g><ellipse cx={hx - 2} cy={hy - 26} rx={46} ry={9} fill="#141a38" /><rect x={hx - 26} y={hy - 82} width={50} height={58} rx={6} fill="#1b2347" /><rect x={hx - 26} y={hy - 40} width={50} height={9} fill={C.amber} /></g>}
      {hat === "helmet" && <path d={`M ${hx - 36} ${hy - 6} A 38 36 0 0 1 ${hx + 38} ${hy - 6} Z`} fill="url(#gold)" stroke={DARK} strokeWidth={3} strokeOpacity={0.4} />}
    </g>
  );
  return {back, front};
};
const Shadow = ({w = 560}) => <ellipse cx={0} cy={112} rx={w / 2} ry={16} fill="url(#shadow)" />;
const Dust = ({t, x, speed}) => (
  <g>{Array.from({length: 6}).map((_, i) => {
    const age = (t * 1.6 + i / 6) % 1;
    return <circle key={i} cx={x - 10 - age * 150} cy={104 - age * 46} r={5 + age * 20} fill="#9fb0d8" opacity={0.32 * (1 - age) * Math.min(1, speed / 300)} />;
  })}</g>
);

// ---------- vehiculos ----------
export const Draisine = ({t, rd = true}) => {
  const v = SPEED.draisine, ang = (v * t) / 110;
  const hip = [-48, -182], phase = (t / 1.0) % 1;
  const foot = (u) => u < 0.5 ? [hip[0] + 85 - 170 * (u / 0.5) + 10, 106] : [hip[0] - 85 + 170 * ((u - 0.5) / 0.5), 106 - 62 * Math.sin(Math.PI * ((u - 0.5) / 0.5))];
  const R = rd && rider({hip, shoulder: [-10, -352], footA: foot(phase), footB: foot((phase + 0.5) % 1), handA: [122, -250], hat: "top", l1: 160, l2: 150});
  return (
    <g>
      <Defs /><Shadow /><Dust t={t} x={-165} speed={v} />
      {R && R.back}
      <g transform="translate(-165,0)"><Wheel r={110} spokes={10} ang={ang} wood /></g>
      <g transform="translate(165,0)"><Wheel r={110} spokes={10} ang={ang} wood /></g>
      <Tube a={[-165, 0]} b={[-165, -150]} w={20} fill="url(#wood)" />
      <Tube a={[-170, -150]} b={[150, -150]} w={30} fill="url(#wood)" />
      {[-110, -40, 40, 100].map((x, i) => <line key={i} x1={x} y1={-158} x2={x + 34} y2={-158} stroke="#6b4018" strokeWidth={2.5} opacity={0.6} />)}
      <Tube a={[150, -150]} b={[165, 0]} w={15} />
      <Tube a={[150, -150]} b={[122, -250]} w={14} />
      <Tube a={[100, -254]} b={[150, -254]} w={13} />
      <rect x={-125} y={-186} width={112} height={26} rx={12} fill="#5b3a1a" stroke={DARK} strokeOpacity={0.4} />
      {R && R.front}
    </g>
  );
};
export const Velocipede = ({t, rd = true}) => {
  const v = SPEED.velocipede, af = (v * t) / 150, ar = (v * t) / 90;
  const fc = [150, -40], crank = af, hip = [-50, -168];
  const pa = [fc[0] + 56 * Math.cos(crank), fc[1] + 56 * Math.sin(crank)], pb = [fc[0] - 56 * Math.cos(crank), fc[1] - 56 * Math.sin(crank)];
  const R = rd && rider({hip, shoulder: [-2, -332], footA: [pa[0], pa[1] + 6], footB: [pb[0], pb[1] + 6], handA: [150, -226], hat: "top", l1: 150, l2: 140});
  return (
    <g>
      <Defs /><Shadow w={620} /><Dust t={t} x={-190} speed={v} />
      {R && R.back}
      <g transform="translate(-190,20)"><Wheel r={90} spokes={12} ang={ar} /></g>
      <g transform={`translate(${fc[0]},${fc[1]})`}><Wheel r={150} spokes={18} ang={af} /></g>
      <Tube a={[-190, 20]} b={[-175, -88]} w={14} />
      <Tube a={[-175, -88]} b={[135, -190]} w={18} />
      <Tube a={[135, -190]} b={[150, -40]} w={15} />
      <Tube a={[150, -190]} b={[150, -228]} w={13} />
      <Tube a={[112, -232]} b={[188, -232]} w={12} />
      <path d={`M -90 -120 Q -52 -150 -12 -122 L -20 -108 Q -52 -126 -82 -104 Z`} fill="#5b3a1a" stroke={DARK} strokeOpacity={0.4} strokeWidth={3} />
      <line x1={fc[0]} y1={fc[1]} x2={pb[0]} y2={pb[1]} stroke={DARK} strokeWidth={13} strokeLinecap="round" /><line x1={fc[0]} y1={fc[1]} x2={pa[0]} y2={pa[1]} stroke="#b9c3de" strokeWidth={11} strokeLinecap="round" />
      <rect x={pb[0] - 20} y={pb[1] - 6} width={40} height={12} rx={5} fill="#2c3558" /><rect x={pa[0] - 20} y={pa[1] - 6} width={40} height={12} rx={5} fill="#b9c3de" />
      {R && R.front}
    </g>
  );
};
export const Modern = ({t, rd = true}) => {
  const v = SPEED.modern, aw = (v * t) / 100, th = aw / 2.1;
  const bx = -170, fx = 170, wy = 10, BB = [-5, 30], seat = [-66, -150], head = [122, -128];
  const pa = [BB[0] + 52 * Math.cos(th), BB[1] + 52 * Math.sin(th)], pb = [BB[0] - 52 * Math.cos(th), BB[1] - 52 * Math.sin(th)];
  const hip = [-72, -172];
  const R = rd && rider({hip, shoulder: [44, -304], footA: [pa[0] + 4, pa[1] + 4], footB: [pb[0] + 4, pb[1] + 4], handA: [160, -172], hat: "helmet", l1: 138, l2: 136});
  const ring = (ang) => [BB[0] + 24 * Math.cos(ang), BB[1] + 24 * Math.sin(ang)];
  return (
    <g>
      <Defs /><Shadow w={600} /><Dust t={t} x={bx} speed={v} />
      {R && R.back}
      <g transform={`translate(${bx},${wy})`}><Wheel r={100} spokes={16} ang={aw} /></g>
      <g transform={`translate(${fx},${wy})`}><Wheel r={100} spokes={16} ang={aw} /></g>
      <Tube a={BB} b={[bx, wy]} w={10} /><Tube a={seat} b={[bx, wy]} w={10} />
      <Tube a={BB} b={seat} w={13} /><Tube a={BB} b={head} w={15} /><Tube a={seat} b={head} w={13} />
      <Tube a={head} b={[fx, wy]} w={11} />
      <Tube a={[head[0] - 4, head[1] - 14]} b={[head[0] + 8, head[1] - 52]} w={11} />
      <path d={`M ${head[0] + 8} ${head[1] - 52} Q ${head[0] + 60} ${head[1] - 52} ${head[0] + 50} ${head[1] - 14}`} fill="none" stroke="url(#iron)" strokeWidth={10} strokeLinecap="round" />
      <rect x={seat[0] - 34} y={seat[1] - 24} width={64} height={14} rx={7} fill="#2b3a7a" stroke={DARK} strokeOpacity={0.4} />
      <circle cx={BB[0]} cy={BB[1]} r={26} fill="none" stroke="#b9c3de" strokeWidth={4} />
      <line x1={BB[0]} y1={BB[1]} x2={pb[0]} y2={pb[1]} stroke={DARK} strokeWidth={9} strokeLinecap="round" /><line x1={BB[0]} y1={BB[1]} x2={pa[0]} y2={pa[1]} stroke="#b9c3de" strokeWidth={9} strokeLinecap="round" />
      <rect x={pb[0] - 16} y={pb[1] - 5} width={34} height={10} rx={4} fill="#2c3558" /><rect x={pa[0] - 16} y={pa[1] - 5} width={34} height={10} rx={4} fill="#b9c3de" />
      {R && R.front}
    </g>
  );
};
export const ART = {draisine: Draisine, velocipede: Velocipede, modern: Modern};

// 'both' = dos dibujos apilados (sin jinete). Devuelve SVG centrado en (540, CY).
export const Art = ({kind, t}) => {
  if (kind === "both") return (<><g transform="translate(540,520) scale(0.85)"><Draisine t={t} rd={false} /></g><g transform="translate(540,930) scale(0.85)"><Modern t={t} rd={false} /></g></>);
  const A = ART[kind] || Draisine; return <g transform={`translate(540,${CY}) scale(${SC})`}><A t={t} /></g>;
};
