import React from "react";
import {registerRoot, Composition, AbsoluteFill, Audio, useCurrentFrame, useVideoConfig, interpolate, spring, Easing, staticFile, continueRender, delayRender} from "remotion";
import {C, Art, GROUND, SPEED, SC} from "./art.jsx";

// ---- fuentes locales ----
const style = document.createElement("style");
style.textContent = `@font-face{font-family:Poppins;font-weight:700;src:url(${staticFile("Poppins-Bold.ttf")})}
@font-face{font-family:Poppins;font-weight:500;src:url(${staticFile("Poppins-Medium.ttf")})}`;
document.head.appendChild(style);
const fontHandle = delayRender("fonts");
Promise.all([document.fonts.load("700 40px Poppins"), document.fonts.load("500 40px Poppins")]).then(() => continueRender(fontHandle));

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const easeOut = Easing.out(Easing.cubic);

// ---- fondo vivo ----
const Background = ({t}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at ${50 + Math.sin(t * 0.5) * 8}% ${36 + Math.cos(t * 0.4) * 5}%, #17235a 0%, ${C.navy} 70%)`}}>
    <svg width={1080} height={1920} style={{position: "absolute"}}>
      {Array.from({length: 22}).map((_, i) => {
        const x = (i * 197) % 1080, spd = 18 + (i % 5) * 9, y = (((i * 263) % 1920) - t * spd + 4000) % 1920;
        return <circle key={i} cx={x + Math.sin(t + i) * 14} cy={y} r={3 + (i % 4) * 2} fill={C.amber} opacity={0.10 + (i % 3) * 0.06} />;
      })}
    </svg>
  </AbsoluteFill>
);

// ---- subtitulos por palabra ----
const makeChunks = (words) => {
  const chunks = []; let cur = [];
  words.forEach((w, i) => {
    cur.push(w);
    const end = /[.?!,;:]$/.test(w.w) || cur.length >= 3 || (cur.length === 2 && w.w.length > 8);
    if (end || i === words.length - 1) { chunks.push(cur); cur = []; }
  });
  return chunks;
};
const Captions = ({words, t, fps}) => {
  const chunks = React.useMemo(() => makeChunks(words), [words]);
  let idx = -1;
  chunks.forEach((c, i) => { if (t >= c[0].start - 0.03) idx = i; });
  if (idx < 0) return null;
  const c = chunks[idx], cs = c[0].start;
  const next = chunks[idx + 1], last = c[c.length - 1];
  if (!next && t > last.end + 0.6) return null;
  const pop = spring({frame: (t - cs) * fps, fps, config: {damping: 8, stiffness: 260}});
  const tilt = ((idx % 3) - 1) * 1.4;
  return (
    <div style={{position: "absolute", top: 1090, left: 70, right: 70, textAlign: "center", fontFamily: "Poppins", fontWeight: 700, fontSize: c.reduce((n, w) => n + w.w.length, 0) > 15 ? 92 : 104, lineHeight: 1.12, transform: `scale(${0.6 + 0.4 * pop}) rotate(${tilt * pop}deg)`, opacity: clamp01(pop * 2), textShadow: "0 6px 24px rgba(0,0,0,.55)"}}>
      {c.map((w, i) => {
        const spoken = t >= w.start, active = t >= w.start && t < w.end + 0.05;
        const color = w.emph ? C.amber : active ? C.amber : spoken ? C.cream : "rgba(246,240,226,.38)";
        return <span key={i} style={{color, display: "inline-block", margin: "0 24px", transform: `translateY(${active ? -8 : 0}px) scale(${w.emph && spoken ? 1.16 : active ? 1.09 : 1})`, textShadow: w.emph && spoken ? "0 0 36px rgba(255,176,32,.7)" : undefined}}>{w.w}</span>;
      })}
    </div>
  );
};

// ---- escena (dibujo + camara) ----
const Motion = ({t, kind}) => {
  if (kind === "both") return null;
  if (kind === "potter") return (
    <g>
      <rect x={0} y={GROUND} width={1080} height={1920 - GROUND} fill="#0d1636" opacity={0.7} />
      <line x1={0} y1={GROUND} x2={1080} y2={GROUND} stroke={C.line} strokeWidth={6} />
    </g>
  );
  const sp = (SPEED[kind] || 300) * SC;
  return (
    <g>
      <rect x={0} y={GROUND} width={1080} height={1920 - GROUND} fill="#0d1636" opacity={0.7} />
      <line x1={0} y1={GROUND} x2={1080} y2={GROUND} stroke={C.line} strokeWidth={6} />
      <line x1={0} y1={GROUND + 24} x2={1080} y2={GROUND + 24} stroke={C.line} strokeWidth={8} strokeDasharray="70 55" strokeDashoffset={-t * sp} opacity={0.8} />
      {Array.from({length: 7}).map((_, i) => {
        const y = GROUND - 430 + i * 55 + (i % 2) * 20, v = sp * (1.6 + i * 0.25), len = 90 + (i % 3) * 60;
        const x = 1250 - ((t * v + i * 311) % 1500);
        return <line key={i} x1={x} y1={y} x2={x + len} y2={y} stroke={C.cream} strokeWidth={5} strokeLinecap="round" opacity={0.13} />;
      })}
    </g>
  );
};
const SceneArt = ({sc, t}) => {
  const first = sc.first, a0 = first ? 0 : sc.start - 0.05, a1 = sc.last ? 1e9 : sc.end + 0.2;
  if (t < a0 || t > a1) return null;
  const dt = Math.max(0, t - (first ? 0 : sc.start));
  const punch = spring({frame: dt * 30, fps: 30, config: {damping: 9, stiffness: 190}});
  const enter = first ? 1 : clamp01(dt / 0.12);
  const ex = sc.last ? 0 : easeOut(clamp01((t - (sc.end - 0.02)) / 0.2));
  const op = Math.min(first ? 1 : enter, 1 - ex);
  const sIn = 1.7 - 0.7 * punch, rot = (1 - punch) * 7 * (sc.dir || 1);
  const p = clamp01((t - sc.start) / Math.max(0.5, (sc.last ? sc.end + 1.5 : sc.end) - sc.start));
  const s = 1 + 0.12 * p, dx = (p - 0.5) * 36 * (sc.dir || 1), bob = Math.sin(t * 13) * 4;
  return (
    <svg width={1080} height={1920} style={{position: "absolute", opacity: op}}>
      <g transform={`translate(540 885) rotate(${rot}) scale(${sIn * s}) translate(${-540 + dx} ${-885 + bob})`}>
        <Motion t={t} kind={sc.art} /><Art kind={sc.art} t={t} />
      </g>
    </svg>
  );
};
// texto que golpea la pantalla al empezar una escena
const Slam = ({sc, t, fps}) => {
  if (!sc.slam || t < sc.start || t > sc.end + 0.05) return null;
  const dt = t - sc.start;
  const pop = spring({frame: dt * fps, fps, config: {damping: 7, stiffness: 240}});
  const shakeX = Math.sin(dt * 90) * 10 * Math.exp(-dt * 12);
  return (
    <div style={{position: "absolute", top: 40, width: "100%", textAlign: "center", whiteSpace: "pre-line", fontFamily: "Poppins", fontWeight: 700, fontSize: 124, lineHeight: 1.0, color: C.amber, letterSpacing: -2,
      transform: `translateX(${shakeX}px) scale(${1.7 - 0.7 * pop}) rotate(${(1 - pop) * -5}deg)`, opacity: 1,
      textShadow: `0 0 50px rgba(255,176,32,.55), 0 10px 0 rgba(0,0,0,.35)`}}>{sc.slam}</div>
  );
};
// destello + onda al inicio de cada escena
const Burst = ({starts, t}) => {
  let dt = 99, first = false;
  starts.forEach((s, i) => { const d = t - s; if (d >= 0 && d < dt) { dt = d; first = i === 0; } });
  if (dt > 0.6) return null;
  return (
    <>
      <AbsoluteFill style={{background: "#fff", opacity: (first ? 0.3 : 0.25) * Math.exp(-dt * 20), pointerEvents: "none"}} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <circle cx={540} cy={885} r={90 + dt * 2200} fill="none" stroke={C.amber} strokeWidth={18 * Math.exp(-dt * 5)} opacity={0.85 * Math.exp(-dt * 6)} />
        <circle cx={540} cy={885} r={40 + dt * 1500} fill="none" stroke={C.cream} strokeWidth={8 * Math.exp(-dt * 6)} opacity={0.6 * Math.exp(-dt * 7)} />
      </svg>
    </>
  );
};
const Tag = ({sc, t, fps}) => {
  if (!sc.tag || t < sc.start || t > sc.end + 0.1) return null;
  const pop = spring({frame: (t - sc.start) * fps, fps, config: {damping: 9, stiffness: 160}});
  return <div style={{position: "absolute", top: 120, width: "100%", textAlign: "center", fontFamily: "Poppins", fontWeight: 700, fontSize: 118, color: C.amber, transform: `scale(${0.5 + 0.5 * pop})`, opacity: clamp01(pop * 2)}}>{sc.tag}</div>;
};

const Invento2 = ({scenes, words, audio, total}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps, prog = clamp01(t / total);
  const cta = clamp01((t - (total - 1.5)) / 0.4);
  const starts = scenes.map((sc) => sc.start);
  let sdt = 99; starts.forEach((st) => { const d = t - st; if (d >= 0 && d < sdt) sdt = d; });
  const amp = 16 * Math.exp(-sdt * 9), shx = Math.sin(sdt * 75) * amp, shy = Math.cos(sdt * 91) * amp * 0.7;
  const zoom = 1 + 0.05 * clamp01(t / total);
  return (
    <AbsoluteFill>
      <Background t={t} />
      <AbsoluteFill style={{transform: `translate(${shx}px, ${shy}px) scale(${zoom})`}}>
        {scenes.map((sc, i) => <SceneArt key={i} sc={{...sc, dir: i % 2 ? -1 : 1, last: i === scenes.length - 1, first: i === 0}} t={t} />)}
        {scenes.map((sc, i) => <Tag key={i} sc={sc} t={t} fps={fps} />)}
        {scenes.map((sc, i) => <Slam key={i} sc={sc} t={t} fps={fps} />)}
      </AbsoluteFill>
      <Burst starts={starts} t={t} />
      <Captions words={words} t={t} fps={fps} />
      <div style={{position: "absolute", top: 1390, width: "100%", textAlign: "center", fontFamily: "Poppins", fontWeight: 700, fontSize: 52, color: C.amber, letterSpacing: 4, opacity: cta, transform: `translateY(${(1 - cta) * 20}px)`}}>SEGUINOS · ASÍ NACIÓ</div>
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <line x1={140} y1={1560} x2={940} y2={1560} stroke={C.line} strokeWidth={6} />
        <line x1={140} y1={1560} x2={140 + 800 * prog} y2={1560} stroke={C.amber} strokeWidth={6} />
      </svg>
      <Audio src={staticFile(audio)} />
    </AbsoluteFill>
  );
};

// ---- version 1 (sin voz), se mantiene por compatibilidad ----
const Invento = ({stages}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps, total = stages[stages.length - 1].end;
  return (
    <AbsoluteFill><Background t={t} />
      {stages.map((s, i) => <SceneArt key={i} sc={{...s, dir: 1}} t={t} />)}
    </AbsoluteFill>
  );
};

registerRoot(() => (
  <>
    <Composition id="Invento2" component={Invento2} width={1080} height={1920} fps={30} durationInFrames={90}
      defaultProps={{scenes: [{start: 0, end: 2, art: "draisine"}], words: [], audio: "audio/demo.mp3", total: 2}}
      calculateMetadata={({props}) => ({durationInFrames: Math.ceil(props.total * 30)})} />
    <Composition id="Invento" component={Invento} width={1080} height={1920} fps={30} durationInFrames={90}
      defaultProps={{stages: [{start: 0, end: 3, art: "draisine"}]}}
      calculateMetadata={({props}) => ({durationInFrames: Math.round(props.stages[props.stages.length - 1].end * 30)})} />
  </>
));
