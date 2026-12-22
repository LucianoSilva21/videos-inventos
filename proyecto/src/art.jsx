import React from "react";

export const C = {navy: "#0b1226", amber: "#ffb020", cream: "#f6f0e2", muted: "#bec8e1", line: "#283660"};

export const Wheel = ({r, w, spokes = 8, spin = 0}) => (
  <g>
    <circle r={r} fill="none" stroke={C.amber} strokeWidth={w} />
    <circle r={r * 0.1} fill={C.amber} />
    <g transform={`rotate(${spin})`}>
      {Array.from({length: spokes}).map((_, i) => {
        const a = (i * 2 * Math.PI) / spokes;
        return <line key={i} x1={0} y1={0} x2={Math.cos(a) * (r - w / 2)} y2={Math.sin(a) * (r - w / 2)} stroke={C.amber} strokeWidth={Math.max(2, w / 3)} />;
      })}
    </g>
  </g>
);
export const L = (p) => <line strokeLinecap="round" stroke={C.cream} {...p} />;

export const Draisine = ({t}) => {
  const spin = t * 140, top = -150;
  return (
    <g>
      <g transform="translate(-165,0)"><Wheel r={110} w={14} spin={spin} /></g>
      <g transform="translate(165,0)"><Wheel r={110} w={14} spin={spin} /></g>
      <L x1={-165} y1={top} x2={165} y2={top} strokeWidth={16} />
      <L x1={165} y1={top} x2={155} y2={0} strokeWidth={14} />
      <L x1={155} y1={top} x2={115} y2={top - 90} strokeWidth={12} />
      <L x1={75} y1={top - 90} x2={155} y2={top - 90} strokeWidth={12} />
      <rect x={-125} y={top - 28} width={110} height={22} rx={10} fill={C.cream} />
    </g>
  );
};
export const Velocipede = ({t}) => {
  const spin = t * 90, fy = -60, crank = t * 120;
  return (
    <g>
      <g transform="translate(165,-60)"><Wheel r={150} w={14} spin={spin} spokes={12} />
        <g transform={`rotate(${crank})`}><line x1={0} y1={0} x2={60} y2={0} stroke={C.amber} strokeWidth={12} strokeLinecap="round" /><circle cx={60} cy={0} r={16} fill={C.amber} /></g></g>
      <g transform="translate(-165,0)"><Wheel r={90} w={12} spin={spin * 1.6} /></g>
      <L x1={-165} y1={-110} x2={165} y2={fy - 105} strokeWidth={16} />
      <L x1={165} y1={fy - 150} x2={165} y2={fy - 230} strokeWidth={12} />
      <L x1={95} y1={fy - 230} x2={195} y2={fy - 230} strokeWidth={12} />
    </g>
  );
};
export const Modern = ({t}) => {
  const spin = t * 160, bx = -170, fx = 170, mid = [-10, 0], seat = [-70, -150], head = [130, -160];
  const seg = (a, b) => <L x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} strokeWidth={11} />;
  return (
    <g>
      <g transform={`translate(${bx},0)`}><Wheel r={100} w={11} spokes={14} spin={spin} /></g>
      <g transform={`translate(${fx},0)`}><Wheel r={100} w={11} spokes={14} spin={spin} /></g>
      {seg([bx, 0], mid)}{seg([bx, 0], seat)}{seg(mid, seat)}{seg(mid, head)}{seg(seat, head)}{seg(head, [fx, 0])}
      <L x1={head[0] - 20} y1={head[1] - 30} x2={head[0] + 30} y2={head[1] - 30} strokeWidth={10} />
      <L x1={seat[0] - 30} y1={seat[1] - 12} x2={seat[0] + 30} y2={seat[1] - 12} strokeWidth={12} />
    </g>
  );
};
export const ART = {draisine: Draisine, velocipede: Velocipede, modern: Modern};

// 'both' = dos dibujos apilados. Devuelve SVG centrado en (540, 700).
export const Art = ({kind, t}) => {
  if (kind === "both") return (<><g transform="translate(540,500) scale(0.8)"><Draisine t={t} /></g><g transform="translate(540,830) scale(0.8)"><Modern t={t} /></g></>);
  const A = ART[kind] || Draisine; return <g transform="translate(540,700) scale(1.35)"><A t={t} /></g>;
};
