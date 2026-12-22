import React from "react";
import {registerRoot, Composition, AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing, staticFile, continueRender, delayRender} from "remotion";

const C = {navy: "#0b1226", amber: "#ffb020", cream: "#f6f0e2", muted: "#bec8e1", line: "#283660"};

// --- fonts (local files, no network) ---
const style = document.createElement("style");
style.textContent = `@font-face{font-family:Poppins;font-weight:700;src:url(${staticFile("Poppins-Bold.ttf")})}
@font-face{font-family:Poppins;font-weight:500;src:url(${staticFile("Poppins-Medium.ttf")})}`;
document.head.appendChild(style);
const fontHandle = delayRender("fonts");
Promise.all([document.fonts.load("700 40px Poppins"), document.fonts.load("500 40px Poppins")]).then(() => continueRender(fontHandle));

// --- art library: each returns SVG shapes centred on (0,0) ---
const Wheel = ({r, w, spokes = 8, spin = 0}) => (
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
const L = (p) => <line strokeLinecap="round" stroke={C.cream} {...p} />;

const Draisine = ({t}) => {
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
const Velocipede = ({t}) => {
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
const Modern = ({t}) => {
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
const ART = {draisine: Draisine, velocipede: Velocipede, modern: Modern};

const Art = ({kind, t}) => {
  if (kind === "both") return (<><g transform="translate(540,470) scale(0.8)"><Draisine t={t} /></g><g transform="translate(540,800) scale(0.8)"><Modern t={t} /></g></>);
  const A = ART[kind]; return <g transform="translate(540,700) scale(1.35)"><A t={t} /></g>;
};

const Lines = ({text, size, weight, color, gap = 1.25}) => (
  <>{text.split("\n").map((l, i) => <div key={i} style={{fontSize: size, fontWeight: weight, color, lineHeight: gap}}>{l}</div>)}</>
);

const Stage = ({s, start, end, total}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps;
  const ease = Easing.out(Easing.cubic);
  const inn = interpolate(t, [start, start + 0.45], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease});
  const out = end >= total ? 1 : interpolate(t, [end - 0.3, end], [1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const op = Math.min(inn, out), dy = (1 - inn) * 40, both = s.art === "both";
  return (
    <AbsoluteFill style={{opacity: op, transform: `translateY(${dy}px)`}}>
      <svg width={1080} height={1920} style={{position: "absolute"}}><Art kind={s.art} t={t} /></svg>
      <div style={{position: "absolute", top: both ? 1130 : 1010, width: "100%", textAlign: "center", fontFamily: "Poppins", padding: "0 60px", boxSizing: "border-box"}}>
        {s.year ? <div style={{fontSize: 54, fontWeight: 700, color: C.amber, marginBottom: 12}}>{s.year}</div> : null}
        <Lines text={s.title} size={s.title.includes("\n") ? 82 : 88} weight={700} color={C.cream} gap={1.2} />
        {s.caption ? <div style={{marginTop: 30}}><Lines text={s.caption} size={44} weight={500} color={C.muted} gap={1.4} /></div> : null}
      </div>
    </AbsoluteFill>
  );
};

const Invento = ({stages}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig();
  const total = stages[stages.length - 1].end, t = f / fps, prog = t / total;
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 36%, #152046 0%, ${C.navy} 70%)`}}>
      {stages.map((s, i) => <Stage key={i} s={s} start={s.start} end={s.end} total={total} />)}
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <line x1={140} y1={1560} x2={940} y2={1560} stroke={C.line} strokeWidth={6} />
        <line x1={140} y1={1560} x2={140 + 800 * prog} y2={1560} stroke={C.amber} strokeWidth={6} />
        {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={140 + 200 * k} cy={1560} r={12} fill={prog >= k / 4 ? C.amber : C.line} />)}
      </svg>
    </AbsoluteFill>
  );
};

const DEFAULT = {stages: [{start: 0, end: 3, art: "draisine", year: "", title: "Demo", caption: ""}]};
registerRoot(() => (
  <Composition id="Invento" component={Invento} width={1080} height={1920} fps={30} durationInFrames={90} defaultProps={DEFAULT}
    calculateMetadata={({props}) => ({durationInFrames: Math.round(props.stages[props.stages.length - 1].end * 30)})} />
));
