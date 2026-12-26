import React from "react";

export const C = {navy: "#0b1226", amber: "#ffb020", cream: "#f6f0e2", muted: "#bec8e1", line: "#283660"};
export const CY = 1055, SC = 1.15;          // centro y escala del dibujo en pantalla
export const GROUND = CY + 110 * SC;       // y del suelo en pantalla
export const SPEED = {draisine: 300, velocipede: 360, modern: 500, cart: 340, toy: 200}; // px locales/seg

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

// ---------- la rueda ----------
const ClayDefs = () => (
  <defs>
    <linearGradient id="clay" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8f3f1f" /><stop offset=".45" stopColor="#d4723c" /><stop offset="1" stopColor="#7a3418" /></linearGradient>
  </defs>
);
// torno de alfarero: plato de madera que gira y una vasija que se moldea
export const Potter = ({t}) => {
  const spin = t * 3, amp = 40 + 26 * Math.sin(t * 1.4), H = 250, base = 16;
  const w = (s) => 66 + amp * Math.sin(Math.PI * Math.min(1, s * 1.05)) - (s > 0.6 ? 56 * Math.pow((s - 0.6) / 0.4, 1.5) : 0) + (s > 0.92 ? 22 * ((s - 0.92) / 0.08) : 0);
  const pt = (s, sgn) => [sgn * w(s), base - s * H];
  const N = 24, L = [], R = [];
  for (let i = 0; i <= N; i++) { L.push(pt(i / N, -1)); R.push(pt(i / N, 1)); }
  const d = "M " + L.map((p) => p.join(" ")).join(" L ") + " L " + R.reverse().map((p) => p.join(" ")).join(" L ") + " Z";
  const hs = 0.5 + 0.16 * Math.sin(t * 1.4 + 1), hy = base - hs * H, hw = w(hs);
  const Hand = ({sg}) => (
    <g>
      <circle cx={sg * (hw + 30)} cy={hy + 6} r={36} fill={SKIN} stroke={DARK} strokeWidth={3} strokeOpacity={0.4} />
      {[-28, 0, 28].map((o, i) => <circle key={i} cx={sg * (hw + 2)} cy={hy + o} r={15} fill={SKIN} stroke={DARK} strokeWidth={2} strokeOpacity={0.35} />)}
      <rect x={sg > 0 ? hw + 50 : -hw - 330} y={hy - 4} width={280} height={44} rx={22} fill={COAT} opacity={0.0} />
    </g>
  );
  return (
    <g>
      <Defs /><ClayDefs /><Shadow w={520} />
      <path d="M -95 110 L 95 110 L 62 40 L -62 40 Z" fill="url(#wood)" stroke={DARK} strokeOpacity={0.5} strokeWidth={4} />
      <ellipse cx={0} cy={40} rx={190} ry={30} fill="#6b4018" />
      <rect x={-190} y={22} width={380} height={18} fill="#8a5527" />
      <ellipse cx={0} cy={22} rx={190} ry={30} fill="url(#wood)" stroke={DARK} strokeOpacity={0.5} strokeWidth={4} />
      {[0, 1, 2, 3, 4, 5].map((k) => { const a = spin + (k * Math.PI) / 3; return <line key={k} x1={Math.cos(a) * 60} y1={22 + Math.sin(a) * 9} x2={Math.cos(a) * 170} y2={22 + Math.sin(a) * 26} stroke="#5b3a1a" strokeWidth={5} strokeLinecap="round" opacity={0.55} />; })}
      <path d={d} fill="url(#clay)" stroke={DARK} strokeWidth={4} strokeOpacity={0.5} strokeLinejoin="round" />
      <ellipse cx={0} cy={base - H} rx={w(1)} ry={10} fill="#4a1d0c" stroke={DARK} strokeOpacity={0.4} strokeWidth={3} />
      {[0, 1, 2].map((k) => {
        const phi = spin * 0.9 + (k * 2 * Math.PI) / 3, c = Math.cos(phi);
        if (c <= 0.05) return null;
        const pts = Array.from({length: 13}).map((_, i) => { const s = 0.04 + (i / 12) * 0.9; return [Math.sin(phi) * w(s), base - s * H].join(","); }).join(" ");
        return <polyline key={k} points={pts} fill="none" stroke="#ffd7a8" strokeWidth={5} strokeLinecap="round" opacity={0.35 * c} />;
      })}
      <path d={`M ${-w(0.5) + 12} ${base - 0.5 * H} Q ${-w(0.5) + 6} ${base - 0.75 * H} ${-w(0.8) + 8} ${base - 0.9 * H}`} fill="none" stroke="#fff" strokeWidth={5} opacity={0.18} strokeLinecap="round" />
      <Hand sg={-1} /><Hand sg={1} />
    </g>
  );
};
// rueda maciza de tablones (como la de Liubliana)
const SolidWheel = ({r, ang}) => (
  <g>
    <circle r={r + 4} fill={DARK} opacity={0.5} />
    <circle r={r} fill="url(#wood)" stroke="#5b3a1a" strokeWidth={6} />
    <g transform={`rotate(${(ang * 180) / Math.PI})`}>
      {[-0.36, 0, 0.36].map((o, i) => <line key={i} x1={-r * 0.97} y1={o * r} x2={r * 0.97} y2={o * r} stroke="#5b3a1a" strokeWidth={4} opacity={0.6} strokeLinecap="round" clipPath="none" />)}
      <rect x={-r * 0.34} y={-r * 0.12} width={r * 0.68} height={r * 0.24} rx={10} fill={DARK} opacity={0.75} />
    </g>
    <circle r={r * 0.2} fill="#8a5527" stroke="#4a2c10" strokeWidth={5} /><circle r={r * 0.07} fill="#4a2c10" />
    <path d={`M ${-r * 0.8} ${-r * 0.5} A ${r} ${r} 0 0 1 ${-r * 0.2} ${-r * 0.95}`} fill="none" stroke="#fff" strokeWidth={4} opacity={0.25} strokeLinecap="round" />
  </g>
);
// carreta prehistorica empujada a mano
export const Cart = ({t}) => {
  const v = SPEED.cart, ang = (v * t) / 110, phase = t % 1, hip = [-330, -172];
  const foot = (u) => u < 0.5 ? [hip[0] + 85 - 170 * (u / 0.5) + 10, 106] : [hip[0] - 85 + 170 * ((u - 0.5) / 0.5), 106 - 62 * Math.sin(Math.PI * ((u - 0.5) / 0.5))];
  const R = rider({hip, shoulder: [-296, -338], footA: foot(phase), footB: foot((phase + 0.5) % 1), handA: [-222, -226], hat: null, l1: 160, l2: 150});
  const bob = Math.sin(t * 13) * 2;
  return (
    <g>
      <Defs /><ClayDefs /><Shadow w={700} /><Dust t={t} x={-120} speed={v} />
      {R.back}
      <Tube a={[-150, -118]} b={[-222, -226]} w={14} fill="url(#wood)" />
      <g transform={`translate(0,${bob})`}>
        <g transform="translate(70,0)"><SolidWheel r={110} ang={ang} /></g>
        <rect x={-160} y={-146} width={420} height={34} rx={8} fill="url(#wood)" stroke="#4a2c10" strokeWidth={4} />
        <rect x={-50} y={-6} width={240} height={14} rx={7} fill="#6b4018" stroke={DARK} strokeOpacity={0.4} />
        {[[-10, 1], [100, 1.12], [200, 0.9]].map(([x, sc], i) => (
          <g key={i} transform={`translate(${x},-146) scale(${sc})`}><path d="M -30 0 Q -52 -50 -22 -86 L 22 -86 Q 52 -50 30 0 Z" fill="url(#clay)" stroke={DARK} strokeOpacity={0.5} strokeWidth={3} /><ellipse cx={0} cy={-86} rx={22} ry={6} fill="#4a1d0c" /></g>
        ))}
      </g>
      {R.front}
    </g>
  );
};
// juguete con ruedas, tirado de un hilo
export const Toy = ({t}) => {
  const v = SPEED.toy, ang = (v * t) / 44, bob = Math.sin(t * 9) * 3;
  return (
    <g>
      <Defs /><ClayDefs /><Shadow w={560} /><Dust t={t} x={-190} speed={v} />
      <g transform={`translate(0,${bob})`}>
        <line x1={-150} y1={72} x2={150} y2={72} stroke="#4a2c10" strokeWidth={9} strokeLinecap="round" />
        <rect x={-190} y={8} width={380} height={30} rx={10} fill="url(#wood)" stroke={DARK} strokeOpacity={0.5} strokeWidth={4} />
        {[-110, 110].map((x, i) => <g key={i}><rect x={x - 14} y={-20} width={28} height={36} rx={8} fill="url(#clay)" stroke={DARK} strokeOpacity={0.45} strokeWidth={3} /></g>)}
        <path d="M -190 -60 Q -235 -110 -205 -150" fill="none" stroke="#b9561f" strokeWidth={20} strokeLinecap="round" />
        <ellipse cx={0} cy={-62} rx={170} ry={74} fill="url(#clay)" stroke={DARK} strokeOpacity={0.5} strokeWidth={4} />
        <path d="M -90 -120 Q -80 -70 -90 -14 M 0 -134 Q 12 -70 0 -6 M 90 -120 Q 100 -70 90 -14" fill="none" stroke={C.amber} strokeWidth={9} strokeLinecap="round" opacity={0.85} />
        <circle cx={168} cy={-118} r={58} fill="url(#clay)" stroke={DARK} strokeOpacity={0.5} strokeWidth={4} />
        <ellipse cx={218} cy={-104} rx={30} ry={22} fill="#e0894f" stroke={DARK} strokeOpacity={0.4} strokeWidth={3} />
        <circle cx={226} cy={-110} r={7} fill={DARK} />
        <path d="M 140 -168 L 128 -226 L 176 -176 Z" fill="#b9561f" stroke={DARK} strokeOpacity={0.5} strokeWidth={3} strokeLinejoin="round" />
        <circle cx={186} cy={-132} r={8} fill={DARK} /><circle cx={189} cy={-135} r={2.5} fill="#fff" />
        {[-120, 120].map((x, i) => <g key={i} transform={`translate(${x},68)`}><Wheel r={44} spokes={6} ang={ang} wood /></g>)}
        <path d="M 250 -70 Q 330 -40 400 -60" fill="none" stroke={C.cream} strokeWidth={4} opacity={0.8} />
      </g>
    </g>
  );
};

// ---------- bombilla ----------
const GlowDefs = () => (
  <defs>
    <radialGradient id="halo"><stop offset="0" stopColor="#ffd36b" stopOpacity=".9" /><stop offset=".5" stopColor="#ffb020" stopOpacity=".25" /><stop offset="1" stopColor="#ffb020" stopOpacity="0" /></radialGradient>
    <radialGradient id="inner"><stop offset="0" stopColor="#fff4c8" stopOpacity="1" /><stop offset="1" stopColor="#ffb020" stopOpacity=".35" /></radialGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#cfe0ff" stopOpacity=".30" /><stop offset="1" stopColor="#7d93d6" stopOpacity=".10" /></linearGradient>
    <linearGradient id="brass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8a6a2a" /><stop offset=".4" stopColor="#e8c068" /><stop offset="1" stopColor="#6e5120" /></linearGradient>
  </defs>
);
const intensity = (mode, t) => {
  if (mode === "flicker") { const f = Math.sin(t * 23) * Math.sin(t * 7.7); return f > 0.55 ? 1 : f > 0 ? 0.4 : 0.08; }
  if (mode === "dim") return 0.4 + 0.12 * Math.sin(t * 13) * Math.sin(t * 4);
  if (mode === "burn") { const ph = t % 3.2; return ph < 2.4 ? 0.88 + 0.08 * Math.sin(t * 9) : ph < 2.9 ? Math.max(0.05, 0.88 * (1 - (ph - 2.4) / 0.5) * (0.6 + 0.4 * Math.sin(t * 40))) : 0.05 + 0.8 * ((ph - 2.9) / 0.3); }
  return 0.96 + 0.04 * Math.sin(t * 4);
};
const Bulb = ({t, mode, fil}) => {
  const I = clamp(intensity(mode, t), 0, 1), cy = -110;
  const glassPath = "M -60 20 L -60 -8 C -122 -38 -140 -78 -140 -110 A 140 140 0 1 1 140 -110 C 140 -78 122 -38 60 -8 L 60 20 Z";
  const fpath = fil === "bamboo" ? "M -22 -56 C -30 -150 30 -150 22 -56" : "M -22 -56 C -34 -118 34 -118 22 -56";
  const hot = `rgb(${Math.round(90 + 165 * I)},${Math.round(58 + 180 * I)},${Math.round(30 + 150 * I)})`;
  return (
    <g transform="translate(0 110) scale(1.55) translate(0 -110)">
      <GlowDefs /><Defs /><Shadow w={420} />
      <circle cx={0} cy={cy} r={480} fill="url(#halo)" opacity={0.55 * I} />
      {Array.from({length: 14}).map((_, i) => { const a = (i * 2 * Math.PI) / 14 + t * 0.25, r1 = 175, r2 = 175 + 70 * I * (i % 2 ? 0.7 : 1); return <line key={i} x1={Math.cos(a) * r1} y1={cy + Math.sin(a) * r1} x2={Math.cos(a) * r2} y2={cy + Math.sin(a) * r2} stroke={C.amber} strokeWidth={7} strokeLinecap="round" opacity={0.55 * I} />; })}
      <path d={glassPath} fill="url(#inner)" opacity={0.12 + 0.55 * I} />
      <path d={glassPath} fill="url(#glass)" stroke="#dfe8ff" strokeWidth={5} strokeOpacity={0.55} strokeLinejoin="round" />
      <line x1={-14} y1={20} x2={-22} y2={-56} stroke="#8a93b0" strokeWidth={5} strokeLinecap="round" /><line x1={14} y1={20} x2={22} y2={-56} stroke="#8a93b0" strokeWidth={5} strokeLinecap="round" />
      <path d={fpath} fill="none" stroke={C.amber} strokeWidth={(fil === "bamboo" ? 26 : 18) + 22 * I} strokeLinecap="round" opacity={0.35 * I} />
      <path d={fpath} fill="none" stroke={hot} strokeWidth={fil === "bamboo" ? 14 : 8} strokeLinecap="round" />
      {fil === "bamboo" && [0.3, 0.6].map((k, i) => <circle key={i} cx={(i ? 24 : -26) * 0.9} cy={-56 - 78 * k} r={4} fill="#fff" opacity={0.25 + 0.4 * I} />)}
      <path d="M -108 -150 A 110 110 0 0 1 -50 -224" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.3} />
      <ellipse cx={-84} cy={-96} rx={9} ry={26} fill="#fff" opacity={0.16} transform="rotate(25 -84 -96)" />
      <rect x={-62} y={18} width={124} height={92} rx={14} fill="url(#brass)" stroke={DARK} strokeOpacity={0.55} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => <line key={i} x1={-62} y1={36 + i * 20} x2={62} y2={30 + i * 20} stroke={DARK} strokeOpacity={0.35} strokeWidth={5} />)}
    </g>
  );
};
export const BulbFlicker = ({t}) => <Bulb t={t} mode="flicker" fil="paper" />;
export const BulbDim = ({t}) => <Bulb t={t} mode="dim" fil="paper" />;
export const BulbBurn = ({t}) => <Bulb t={t} mode="burn" fil="paper" />;
export const BulbBamboo = ({t}) => <Bulb t={t} mode="bright" fil="bamboo" />;

// ---------- telefono ----------
const Person = ({x, flip = 1, talk = 0, t = 0, hair = "#3a2a1c"}) => (
  <g transform={`translate(${x},0) scale(${flip},1)`}>
    <path d="M -62 118 Q -66 40 -34 22 L 34 22 Q 66 40 62 118 Z" fill={COAT} stroke={DARK} strokeOpacity={0.5} strokeWidth={4} />
    <path d="M -14 22 L 0 70 L 14 22 Z" fill="#f6f0e2" /><path d="M -5 34 L 0 62 L 5 34 Z" fill="#8a3b3b" />
    <rect x={-13} y={4} width={26} height={22} rx={8} fill={SKIN} />
    <circle cx={0} cy={-26} r={36} fill={SKIN} stroke={DARK} strokeOpacity={0.45} strokeWidth={4} />
    <path d="M -37 -30 Q -34 -72 4 -68 Q 40 -66 37 -28 Q 26 -52 -2 -50 Q -26 -50 -37 -30 Z" fill={hair} />
    <circle cx={14} cy={-28} r={4.5} fill={DARK} />
    <path d={`M 8 -8 Q 18 ${-4 + talk * Math.abs(Math.sin(t * 11)) * 8} 28 -10`} fill="none" stroke="#7a3b2e" strokeWidth={4} strokeLinecap="round" />
  </g>
);
const Horn = ({t, active}) => (
  <g>
    <rect x={-70} y={-40} width={140} height={110} rx={12} fill="url(#wood)" stroke="#4a2c10" strokeWidth={4} />
    <rect x={-48} y={-22} width={96} height={20} rx={5} fill="#5a3515" opacity={0.7} />
    <path d="M -70 -16 L -150 -62 L -150 42 L -70 28 Z" fill="url(#brass)" stroke={DARK} strokeOpacity={0.55} strokeWidth={4} strokeLinejoin="round" />
    <ellipse cx={-150} cy={-10} rx={14} ry={52} fill="#3a2a0e" stroke={DARK} strokeOpacity={0.5} strokeWidth={3} />
    <ellipse cx={-153} cy={-12} rx={5} ry={36} fill="#000" opacity={0.35} />
    <circle cx={30} cy={34} r={11} fill="url(#gold)" stroke={DARK} strokeOpacity={0.5} strokeWidth={3} /><circle cx={-8} cy={34} r={11} fill="url(#gold)" stroke={DARK} strokeOpacity={0.5} strokeWidth={3} />
    {active && [0, 1, 2].map((i) => { const k = ((t * 1.4 + i / 3) % 1); return <path key={i} d={`M ${-170 - k * 110} ${-10 - 20 - k * 70} Q ${-170 - k * 110 - 26} -10 ${-170 - k * 110} ${-10 + 20 + k * 70}`} fill="none" stroke={C.amber} strokeWidth={8} strokeLinecap="round" opacity={1 - k} />; })}
  </g>
);
export const Phone = ({t}) => (
  <g>
    <Defs /><GlowDefs /><Shadow w={560} />
    <g transform="translate(110,-40) scale(1.5)">
      <rect x={-34} y={70} width={68} height={50} rx={6} fill="#4a2c10" /><rect x={-80} y={112} width={160} height={14} rx={7} fill="#3a2008" />
      <Horn t={t} active />
    </g>
    <Person x={-230} t={t} talk={1} />
    <path d="M 110 150 Q 190 230 330 215" fill="none" stroke="#161c36" strokeWidth={7} strokeLinecap="round" />
  </g>
);
const PhoneWire = ({t, mode}) => {
  const bob = Math.sin(t * 6) * 2;
  const pts = (u) => { const x = -300 + 600 * u, y = -130 + 120 * Math.sin(Math.PI * u) * -1 + 8 * Math.sin(u * 20 - t * 8); return [x, y]; };
  const path = Array.from({length: 41}).map((_, i) => pts(i / 40)).map((p, i) => `${i ? "L" : "M"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  const small = (x, flip) => (
    <g transform={`translate(${x},20) scale(${flip * 0.9},0.9)`}>
      <rect x={-52} y={0} width={104} height={74} rx={10} fill="url(#wood)" stroke="#4a2c10" strokeWidth={4} />
      <circle cx={-18} cy={54} r={8} fill="url(#gold)" /><circle cx={18} cy={54} r={8} fill="url(#gold)" />
      <path d="M -52 14 L -112 -14 L -112 52 L -52 40 Z" fill="url(#brass)" stroke={DARK} strokeOpacity={0.5} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
  return (
    <g>
      <Defs /><GlowDefs /><Shadow w={760} />
      <rect x={-30} y={-250} width={60} height={380} fill="#6b3a30" stroke={DARK} strokeOpacity={0.5} strokeWidth={4} />
      {[-220, -150, -80, -10, 60, 120].map((y, i) => <g key={i}><line x1={-30} y1={y} x2={30} y2={y} stroke="#3a1c18" strokeWidth={4} />{[0, 1].map((j) => <line key={j} x1={-30 + (i % 2 ? 15 : 30) + j * 30} y1={y} x2={-30 + (i % 2 ? 15 : 30) + j * 30} y2={y + 70} stroke="#3a1c18" strokeWidth={3} opacity={0.7} />)}</g>)}
      <g transform={`translate(0,${bob})`}>
        <Person x={-300} t={t} talk={mode === "call" ? 1 : 0.3} />
        <Person x={300} flip={-1} hair="#5a4a3a" t={t} />
      </g>
      {small(-170, 1)}{small(170, -1)}
      <path d={path} fill="none" stroke={DARK} strokeWidth={13} opacity={0.5} strokeLinecap="round" transform="translate(0,90)" />
      <path d={path} fill="none" stroke="#c9a15a" strokeWidth={7} strokeLinecap="round" transform="translate(0,90)" />
      {[0, 1, 2, 3].map((i) => { const u = ((t * 0.55 + i / 4) % 1), p = pts(u); return <g key={i} transform={`translate(${p[0]},${p[1] + 90})`}><circle r={30} fill="url(#halo)" /><circle r={9} fill={C.amber} /></g>; })}
    </g>
  );
};
export const PhoneWireA = ({t}) => <PhoneWire t={t} mode="wait" />;
export const PhoneWireB = ({t}) => <PhoneWire t={t} mode="call" />;

// ---------- imprenta ----------
const FONT = "Poppins, sans-serif";
const PaperDefs = () => (
  <defs>
    <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fbf4e0" /><stop offset="1" stopColor="#dccfa8" /></linearGradient>
    <linearGradient id="lead" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c3cbe0" /><stop offset="1" stopColor="#5b6788" /></linearGradient>
    <radialGradient id="flame"><stop offset="0" stopColor="#fff4c8" /><stop offset=".5" stopColor="#ffb020" /><stop offset="1" stopColor="#ff6a00" stopOpacity="0" /></radialGradient>
  </defs>
);
const Lines = ({x, y, w, n, k = 1, gap = 18}) => (
  <g>{Array.from({length: n}).map((_, i) => <rect key={i} x={x} y={y + i * gap} width={w * (i % 3 === 2 ? 0.7 : 1) * clamp(k * n - i, 0, 1)} height={6} rx={3} fill="#3a2a1c" opacity={0.85} />)}</g>
);
export const Scribe = ({t}) => {
  const k = clamp((t % 6) / 5, 0, 1), wob = Math.sin(t * 9) * 5;
  const fl = 1 + 0.15 * Math.sin(t * 17) * Math.sin(t * 5);
  return (
    <g>
      <Defs /><GlowDefs /><PaperDefs /><Shadow w={700} />
      <Person x={-190} t={t} talk={0} hair="#5a3a22" />
      <path d={`M -170 70 L -20 ${52 + wob * 0.4}`} stroke={COAT} strokeWidth={26} strokeLinecap="round" />
      <circle cx={-18} cy={52 + wob * 0.4} r={13} fill={SKIN} />
      <path d={`M -18 ${52 + wob * 0.4} L 30 ${-8 + wob}`} stroke="#f6f0e2" strokeWidth={6} strokeLinecap="round" />
      <path d={`M 30 ${-8 + wob} L 52 ${-52 + wob}`} stroke="#f6f0e2" strokeWidth={8} strokeLinecap="round" />
      <path d="M 52 -52 Q 78 -96 98 -88 Q 82 -66 56 -50 Z" fill="#fbf4e0" transform={`translate(0,${wob})`} />
      <rect x={-40} y={60} width={380} height={30} rx={8} fill="url(#wood)" stroke="#4a2c10" strokeWidth={4} />
      <rect x={-10} y={90} width={26} height={30} fill="#6b4220" /><rect x={290} y={90} width={26} height={30} fill="#6b4220" />
      <g transform="translate(20,0) skewX(-18)">
        <rect x={20} y={-96} width={240} height={160} rx={6} fill="url(#paper)" stroke="#8a7a4a" strokeWidth={3} />
        <Lines x={46} y={-70} w={190} n={7} k={k} />
      </g>
      <g transform="translate(330,0)">
        <rect x={-24} y={-20} width={48} height={80} rx={6} fill="#e8d9b0" stroke={DARK} strokeOpacity={0.5} strokeWidth={3} />
        <rect x={-3} y={-34} width={6} height={16} fill="#3a2a1c" />
        <g transform={`translate(0,-48) scale(${fl},${fl})`}><ellipse cx={0} cy={0} rx={30} ry={46} fill="url(#halo)" /><path d="M 0 -26 Q 12 -4 0 12 Q -12 -4 0 -26 Z" fill="url(#flame)" /></g>
      </g>
      <g transform="translate(-230,60)"><rect x={-4} y={-4} width={4} height={4} fill="none" /></g>
    </g>
  );
};
const PressBase = ({t, stack}) => {
  const P = 1.7, ph = (t % P) / P;
  const down = ph < 0.35 ? ph / 0.35 : ph < 0.5 ? 1 : ph < 0.8 ? 1 - (ph - 0.5) / 0.3 : 0;
  const e = down * down * (3 - 2 * down);
  const py = -70 + e * 52, lever = Math.cos(e * Math.PI) ;
  const sheets = Math.floor(t / P) % 7;
  return (
    <g>
      <Defs /><GlowDefs /><PaperDefs /><Shadow w={620} />
      <rect x={-170} y={-190} width={36} height={300} rx={6} fill="url(#wood)" stroke="#4a2c10" strokeWidth={4} />
      <rect x={134} y={-190} width={36} height={300} rx={6} fill="url(#wood)" stroke="#4a2c10" strokeWidth={4} />
      <rect x={-190} y={-210} width={380} height={46} rx={10} fill="url(#wood)" stroke="#4a2c10" strokeWidth={4} />
      <rect x={-18} y={-166} width={36} height={py + 166 - 12} fill="url(#iron)" stroke={DARK} strokeOpacity={0.5} strokeWidth={3} />
      {Array.from({length: 5}).map((_, i) => <line key={i} x1={-18} x2={18} y1={-150 + ((i * 22 + e * 60) % 110)} y2={-140 + ((i * 22 + e * 60) % 110)} stroke={DARK} strokeOpacity={0.45} strokeWidth={3} />)}
      <g transform="translate(0,-232)"><rect x={-130 * lever - 4} y={-8} width={Math.abs(260 * lever) + 8} height={16} rx={8} fill="url(#gold)" stroke={DARK} strokeOpacity={0.5} strokeWidth={3} /><circle cx={-130 * lever} cy={0} r={16} fill="url(#iron)" /><circle cx={130 * lever} cy={0} r={16} fill="url(#iron)" /></g>
      <rect x={-96} y={py - 12} width={192} height={26} rx={6} fill="url(#iron)" stroke={DARK} strokeOpacity={0.55} strokeWidth={4} />
      <rect x={-120} y={50} width={240} height={26} rx={6} fill="url(#wood)" stroke="#4a2c10" strokeWidth={4} />
      <rect x={-96} y={36} width={192} height={16} rx={3} fill="url(#lead)" />
      <rect x={-96} y={22 + (1 - e) * -2} width={192} height={14} rx={3} fill="url(#paper)" stroke="#8a7a4a" strokeWidth={2} opacity={e > 0.2 ? 1 : 0.95} />
      {e > 0.9 && <ellipse cx={0} cy={26} rx={150} ry={20} fill="url(#halo)" opacity={0.5} />}
      <g transform="translate(250,0)">
        {Array.from({length: stack ? sheets + 1 : 0}).map((_, i) => <rect key={i} x={-70} y={96 - (i + 1) * 12} width={140} height={10} rx={3} fill="url(#paper)" stroke="#8a7a4a" strokeWidth={2} />)}
        {stack && <rect x={-70} y={96} width={140} height={14} rx={4} fill="url(#wood)" stroke="#4a2c10" strokeWidth={3} />}
      </g>
    </g>
  );
};
export const Press = ({t}) => <PressBase t={t} stack={false} />;
export const PressStack = ({t}) => <PressBase t={t} stack />;
export const TypeSet = ({t}) => {
  const word = "LIBROS", n = word.length, W = 84, x0 = -(n * W) / 2 + W / 2, cyc = 5, tt = t % cyc;
  const reveal = clamp((tt - 3.0) / 0.4, 0, 1);
  return (
    <g>
      <Defs /><GlowDefs /><PaperDefs /><g transform="translate(0,-70)"><Shadow w={620} />
      <rect x={-290} y={-44} width={580} height={22} rx={6} fill="url(#wood)" stroke="#4a2c10" strokeWidth={4} />
      {word.split("").map((ch, i) => {
        const st = 0.2 + i * 0.35, u = clamp((tt - st) / 0.3, 0, 1), y = -70 - 220 * (1 - u) * (1 - u);
        return (
          <g key={i} transform={`translate(${x0 + i * W},${y})`} opacity={u > 0 ? 1 : 0}>
            <rect x={-36} y={-62} width={72} height={86} rx={8} fill="url(#lead)" stroke={DARK} strokeOpacity={0.55} strokeWidth={4} />
            <text x={0} y={2} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={56} fill="#161c36" transform="scale(-1,1)">{ch}</text>
          </g>
        );
      })}
      <g transform="translate(0,90)">
        <rect x={-270} y={-10} width={540} height={110} rx={8} fill="url(#paper)" stroke="#8a7a4a" strokeWidth={3} />
        <text x={0} y={70} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={76} fill="#2a1d10" letterSpacing={10} opacity={reveal}>{word}</text>
        {reveal > 0 && reveal < 1 && <ellipse cx={0} cy={50} rx={240} ry={36} fill="url(#halo)" opacity={0.5 * (1 - reveal)} />}
      </g>
    </g></g>
  );
};

// ---------- reloj ----------
const gearPath = (r, teeth, depth) => {
  const pts = [];
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i / (teeth * 4)) * Math.PI * 2, rr = (i % 4 === 1 || i % 4 === 2) ? r + depth : r;
    pts.push(`${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`);
  }
  return "M " + pts.join(" L ") + " Z";
};
const Gear = ({x, y, r, teeth, ang}) => (
  <g transform={`translate(${x},${y}) rotate(${(ang * 180) / Math.PI})`}>
    <path d={gearPath(r, teeth, 12)} fill="url(#gold)" stroke={DARK} strokeOpacity={0.6} strokeWidth={4} />
    <circle r={r * 0.62} fill="#1a2145" stroke={DARK} strokeOpacity={0.5} strokeWidth={3} />
    {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={0} y1={0} x2={Math.cos((i * 2 * Math.PI) / 5) * r * 0.6} y2={Math.sin((i * 2 * Math.PI) / 5) * r * 0.6} stroke="url(#gold)" strokeWidth={7} strokeLinecap="round" />)}
    <circle r={9} fill={DARK} />
  </g>
);
export const BellClock = ({t}) => {
  const ga = t * 1.2, swing = Math.sin(t * 5) * 0.42, fol = Math.sin(t * 6) * 0.3;
  const ringP = (t * 2.5) % 1;
  return (
    <g>
      <Defs /><GlowDefs /><Shadow w={640} />
      <rect x={-250} y={-250} width={500} height={360} rx={14} fill="#2a3566" stroke={DARK} strokeOpacity={0.6} strokeWidth={5} />
      <rect x={-232} y={-232} width={464} height={324} rx={8} fill="#161d3f" />
      <rect x={-250} y={-290} width={500} height={44} rx={10} fill="url(#wood)" stroke="#4a2c10" strokeWidth={4} />
      {/* campana */}
      <g transform="translate(120,-232)">
        <rect x={-70} y={-8} width={140} height={14} rx={5} fill="url(#wood)" stroke="#4a2c10" strokeWidth={3} />
        <g transform={`rotate(${(swing * 180) / Math.PI})`}>
          <path d="M -10 6 L 10 6 L 12 22 Q 56 40 62 110 L 70 124 L -70 124 L -62 110 Q -56 40 -12 22 Z" fill="url(#gold)" stroke={DARK} strokeOpacity={0.55} strokeWidth={4} />
          <path d="M -34 56 Q -40 86 -44 108" fill="none" stroke="#fff" strokeWidth={5} opacity={0.35} strokeLinecap="round" />
          <circle cx={0} cy={130} r={11} fill="url(#iron)" />
        </g>
      </g>
      {[0, 1, 2].map((i) => { const u = (ringP + i / 3) % 1; return <path key={i} d={`M ${196 + u * 38} ${-70 - u * 40} Q ${214 + u * 44} ${-50} ${196 + u * 38} ${-30 + u * 40}`} fill="none" stroke={C.amber} strokeWidth={6} strokeLinecap="round" opacity={0.7 * (1 - u)} />; })}
      {/* engranajes */}
      <Gear x={-130} y={-60} r={72} teeth={14} ang={ga} />
      <Gear x={4} y={-6} r={46} teeth={9} ang={-ga * (14 / 9)} />
      <Gear x={-100} y={64} r={30} teeth={6} ang={ga * 2} />
      {/* foliot */}
      <g transform="translate(-130,-190)">
        <line x1={0} y1={0} x2={0} y2={40} stroke="url(#iron)" strokeWidth={8} />
        <g transform={`rotate(${(fol * 180) / Math.PI})`}>
          <rect x={-90} y={-6} width={180} height={12} rx={6} fill="url(#iron)" stroke={DARK} strokeOpacity={0.5} strokeWidth={3} />
          <circle cx={-90} cy={0} r={13} fill="url(#gold)" /><circle cx={90} cy={0} r={13} fill="url(#gold)" />
        </g>
      </g>
      {/* peso */}
      <g transform="translate(-205,-120)"><line x1={0} y1={0} x2={0} y2={140 + ((t * 8) % 60)} stroke="#e9dfc6" strokeWidth={4} /><rect x={-20} y={140 + ((t * 8) % 60)} width={40} height={52} rx={6} fill="url(#iron)" stroke={DARK} strokeOpacity={0.6} strokeWidth={4} /></g>
      {/* pared lisa: sin agujas */}
      <circle cx={150} cy={50} r={34} fill="none" stroke={C.line} strokeWidth={4} strokeDasharray="6 10" opacity={0.7} />
    </g>
  );
};
export const Sundial = ({t}) => {
  const u = (t % 8) / 8, sunA = Math.PI * (0.12 + 0.76 * u), sx = -Math.cos(sunA) * 250, sy = -230 - Math.sin(sunA) * 120;
  const shAng = Math.PI * (0.12 + 0.76 * u), shx = Math.cos(sunA) * 210, shy = 52 + Math.sin(sunA) * 8;
  const ticks = Array.from({length: 9}).map((_, i) => { const a = Math.PI * (0.1 + 0.8 * i / 8); return [Math.cos(a), Math.sin(a), i]; });
  return (
    <g>
      <Defs /><GlowDefs /><Shadow w={640} />
      <ellipse cx={sx} cy={sy} rx={150} ry={150} fill="url(#halo)" />
      <circle cx={sx} cy={sy} r={46} fill="url(#gold)" />
      {Array.from({length: 12}).map((_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={sx + Math.cos(a) * 62} y1={sy + Math.sin(a) * 62} x2={sx + Math.cos(a) * 86} y2={sy + Math.sin(a) * 86} stroke={C.amber} strokeWidth={6} strokeLinecap="round" opacity={0.8} />; })}
      <ellipse cx={0} cy={70} rx={300} ry={64} fill="#6a7390" stroke={DARK} strokeOpacity={0.6} strokeWidth={5} />
      <ellipse cx={0} cy={52} rx={300} ry={64} fill="#aab3cc" stroke={DARK} strokeOpacity={0.4} strokeWidth={4} />
      <ellipse cx={0} cy={52} rx={262} ry={52} fill="none" stroke="#5a6488" strokeWidth={3} />
      {ticks.map(([c, s, i]) => <line key={i} x1={c * 210} y1={52 - s * 40} x2={c * 262} y2={52 - s * 50} stroke="#39436a" strokeWidth={6} strokeLinecap="round" />)}
      <polygon points={`0,52 ${shx * 0.5 - 10},${shy + 6} ${shx},${shy} ${shx * 0.5 + 10},${shy - 2}`} fill="#1a2145" opacity={0.55} />
      <polygon points="-22,52 22,52 0,-120" fill="url(#iron)" stroke={DARK} strokeOpacity={0.6} strokeWidth={4} />
      <polygon points="0,52 22,52 0,-120" fill="#000" opacity={0.2} />
    </g>
  );
};
export const Clepsydra = ({t}) => {
  const u = (t % 6) / 6, up = 1 - u, lo = u;
  const jar = (y, h, lvl, label) => (
    <g transform={`translate(0,${y})`}>
      <path d={`M -110 0 L 110 0 L 90 ${h} Q 0 ${h + 22} -90 ${h} Z`} fill="#1e2a55" opacity={0.55} stroke="#c9d3ee" strokeOpacity={0.7} strokeWidth={5} />
      <clipPath id={`cj${label}`}><path d={`M -110 0 L 110 0 L 90 ${h} Q 0 ${h + 22} -90 ${h} Z`} /></clipPath>
      <g clipPath={`url(#cj${label})`}><rect x={-120} y={h - h * lvl} width={240} height={h * lvl + 30} fill="#4aa3ff" opacity={0.85} /><rect x={-120} y={h - h * lvl} width={240} height={6} fill="#bfe0ff" opacity={0.8} /></g>
      <path d={`M -86 10 L -78 ${h - 8}`} stroke="#fff" strokeWidth={5} opacity={0.3} strokeLinecap="round" />
    </g>
  );
  return (
    <g>
      <Defs /><GlowDefs /><Shadow w={560} />
      <rect x={-150} y={-250} width={300} height={22} rx={8} fill="url(#wood)" stroke="#4a2c10" strokeWidth={4} />
      <rect x={-130} y={-230} width={20} height={338} rx={5} fill="url(#wood)" stroke="#4a2c10" strokeWidth={3} />
      <rect x={110} y={-230} width={20} height={338} rx={5} fill="url(#wood)" stroke="#4a2c10" strokeWidth={3} />
      {jar(-222, 120, up, "a")}
      <rect x={-6} y={-100} width={12} height={34} fill="#c9d3ee" opacity={0.5} />
      <rect x={-3} y={-100} width={6} height={150} fill="#4aa3ff" opacity={0.85} />
      {Array.from({length: 4}).map((_, i) => { const a = (t * 1.8 + i / 4) % 1; return <ellipse key={i} cx={0} cy={-90 + a * 150} rx={5} ry={8} fill="#bfe0ff" opacity={0.9} />; })}
      {jar(-30, 128, lo, "b")}
      {Array.from({length: 5}).map((_, i) => <g key={i}><line x1={92} y1={-30 + 128 - 22 * (i + 1) - 4} x2={116} y2={-30 + 128 - 22 * (i + 1) - 4} stroke={C.amber} strokeWidth={5} strokeLinecap="round" /></g>)}
    </g>
  );
};

// ---------- brujula ----------
const swing = (t, period = 6) => { const u = t % period; return Math.exp(-u * 0.9) * Math.cos(u * 7.5) * 1.2; };
export const Sinan = ({t}) => {
  const a = swing(t, 5) * 1.4 + 0.12;
  return (
    <g>
      <Defs /><GlowDefs /><Shadow w={640} />
      <g transform="translate(-190,-10)">
        <rect x={-70} y={-40} width={140} height={130} fill="#c9a06a" stroke={DARK} strokeOpacity={0.5} strokeWidth={4} />
        <polygon points="-96,-38 0,-120 96,-38" fill="#a8452f" stroke={DARK} strokeOpacity={0.5} strokeWidth={4} />
        <rect x={-18} y={20} width={36} height={70} rx={4} fill="#5a3a1c" />
        <rect x={34} y={-14} width={24} height={24} fill="#ffd36b" opacity={0.85} />
      </g>
      <ellipse cx={90} cy={78} rx={230} ry={50} fill="#6b4a1f" stroke={DARK} strokeOpacity={0.6} strokeWidth={5} />
      <ellipse cx={90} cy={62} rx={230} ry={50} fill="url(#brass)" stroke={DARK} strokeOpacity={0.5} strokeWidth={4} />
      <ellipse cx={90} cy={62} rx={170} ry={34} fill="none" stroke="#6e5120" strokeWidth={3} />
      {Array.from({length: 12}).map((_, i) => { const q = (i / 12) * Math.PI * 2; return <line key={i} x1={90 + Math.cos(q) * 170} y1={62 + Math.sin(q) * 34} x2={90 + Math.cos(q) * 210} y2={62 + Math.sin(q) * 44} stroke="#6e5120" strokeWidth={4} strokeLinecap="round" />; })}
      <g transform={`translate(90,50) scale(1,0.55) rotate(${a * 57.3})`}>
        <ellipse cx={0} cy={0} rx={52} ry={52} fill="url(#wood)" stroke="#4a2c10" strokeWidth={4} />
        <rect x={-14} y={-8} width={28} height={190} rx={10} fill="url(#wood)" stroke="#4a2c10" strokeWidth={4} transform="translate(0,40) rotate(180)" />
        <ellipse cx={-14} cy={-18} rx={14} ry={10} fill="#fff" opacity={0.25} />
      </g>
      {[0, 1, 2].map((i) => { const k = (t * 0.8 + i / 3) % 1; return <text key={i} x={-20 + i * 70} y={-150 - k * 70} fontSize={54} fontFamily="Poppins" fontWeight="700" textAnchor="middle" fill={C.amber} opacity={Math.sin(k * Math.PI)}>?</text>; })}
    </g>
  );
};
const CompassFace = ({t, r = 190, period = 6}) => {
  const a = swing(t, period) * 57.3;
  return (
    <g>
      <circle r={r + 24} fill="none" stroke={DARK} strokeWidth={8} opacity={0.5} />
      <circle r={r + 14} fill="url(#gold)" stroke={DARK} strokeOpacity={0.5} strokeWidth={4} />
      <circle r={r} fill="#f6f0e2" stroke="#8a6a2a" strokeWidth={5} />
      {Array.from({length: 24}).map((_, i) => { const q = (i / 24) * Math.PI * 2, big = i % 6 === 0; return <line key={i} x1={Math.sin(q) * (r - (big ? 40 : 22))} y1={-Math.cos(q) * (r - (big ? 40 : 22))} x2={Math.sin(q) * (r - 8)} y2={-Math.cos(q) * (r - 8)} stroke="#39436a" strokeWidth={big ? 7 : 3} strokeLinecap="round" />; })}
      <text x={0} y={-r + 82} fontSize={50} fontFamily="Poppins" fontWeight="700" textAnchor="middle" fill="#a8261c">N</text>
      <g transform={`rotate(${a})`}>
        <polygon points={`-18,0 18,0 0,${-r + 50}`} fill="#d8382b" stroke={DARK} strokeOpacity={0.5} strokeWidth={3} />
        <polygon points={`-18,0 18,0 0,${r - 50}`} fill="#e9eaf2" stroke={DARK} strokeOpacity={0.5} strokeWidth={3} />
      </g>
      <circle r={13} fill="url(#gold)" stroke={DARK} strokeOpacity={0.6} strokeWidth={3} />
      <path d={`M ${-r * 0.7} ${-r * 0.45} A ${r * 0.85} ${r * 0.85} 0 0 1 ${-r * 0.2} ${-r * 0.82}`} fill="none" stroke="#fff" strokeWidth={8} opacity={0.5} strokeLinecap="round" />
    </g>
  );
};
export const Compass = ({t}) => (<g><Defs /><GlowDefs /><Shadow w={560} /><g transform="translate(0,-45) scale(0.8)"><CompassFace t={t} /></g></g>);
export const Ship = ({t}) => {
  const bob = Math.sin(t * 2.2) * 8, tilt = Math.sin(t * 2.2 + 1) * 2.5;
  const wave = (y, amp, sp, col, op) => { let d = `M -640 ${y}`; for (let x = -640; x <= 640; x += 40) d += ` L ${x} ${y + Math.sin((x + t * sp) / 38) * amp}`; d += " L 640 135 L -640 135 Z"; return <path d={d} fill={col} opacity={op} />; };
  return (
    <g>
      <Defs /><GlowDefs />
      {[[-250, -190, 110], [-60, -230, 140], [190, -180, 120]].map(([x, y, w], i) => <ellipse key={i} cx={x + Math.sin(t * 0.5 + i) * 14} cy={y} rx={w} ry={42} fill="#3b4670" opacity={0.85} />)}
      <g transform={`translate(0,${bob}) rotate(${tilt})`}>
        <rect x={-6} y={-220} width={12} height={250} fill="url(#wood)" stroke="#4a2c10" strokeWidth={3} />
        <path d="M 6 -210 Q 150 -130 6 -30 Z" fill="#f6f0e2" stroke={DARK} strokeOpacity={0.5} strokeWidth={4} />
        <path d="M -6 -190 Q -110 -130 -6 -50 Z" fill="#e3d7ba" stroke={DARK} strokeOpacity={0.5} strokeWidth={4} />
        <path d="M -190 30 L 190 30 L 140 100 L -140 100 Z" fill="url(#wood)" stroke="#4a2c10" strokeWidth={5} />
        <rect x={-170} y={44} width={340} height={8} fill="#4a2c10" opacity={0.5} />
      </g>
      {wave(84, 10, 90, "#2a4f9c", 0.95)}
      {wave(110, 8, -70, "#1d3b7a", 1)}
      <g transform="translate(250,-20) scale(0.5)"><CompassFace t={t} r={190} period={6} /></g>
    </g>
  );
};

export const ART = {sinan: Sinan, compass: Compass, ship: Ship, bellclock: BellClock, sundial: Sundial, clepsydra: Clepsydra, scribe: Scribe, press: Press, pressstack: PressStack, typeset: TypeSet, phone: Phone, phonewire: PhoneWireA, phonecall: PhoneWireB, draisine: Draisine, velocipede: Velocipede, modern: Modern, potter: Potter, cart: Cart, toy: Toy, bulbflicker: BulbFlicker, bulbdim: BulbDim, bulbburn: BulbBurn, bulbbamboo: BulbBamboo};

// 'both' = dos dibujos apilados (sin jinete). Devuelve SVG centrado en (540, CY).
export const Art = ({kind, t}) => {
  if (kind === "both") return (<><g transform="translate(540,690) scale(0.85)"><Draisine t={t} rd={false} /></g><g transform="translate(540,1100) scale(0.85)"><Modern t={t} rd={false} /></g></>);
  const A = ART[kind] || Draisine; return <g transform={`translate(540,${CY}) scale(${SC})`}><A t={t} /></g>;
};
