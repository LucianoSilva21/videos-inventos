import React from "react";
import {registerRoot, Composition, AbsoluteFill, Audio, useCurrentFrame, useVideoConfig, interpolate, spring, Easing, staticFile, continueRender, delayRender} from "remotion";
import {C, Art} from "./art.jsx";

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
  const pop = spring({frame: (t - cs) * fps, fps, config: {damping: 11, stiffness: 180}});
  return (
    <div style={{position: "absolute", top: 1090, left: 70, right: 70, textAlign: "center", fontFamily: "Poppins", fontWeight: 700, fontSize: 104, lineHeight: 1.12, transform: `scale(${0.8 + 0.2 * pop})`, opacity: clamp01(pop * 1.5), textShadow: "0 6px 24px rgba(0,0,0,.55)"}}>
      {c.map((w, i) => {
        const spoken = t >= w.start, active = t >= w.start && t < w.end + 0.05;
        const color = w.emph ? C.amber : active ? C.amber : spoken ? C.cream : "rgba(246,240,226,.38)";
        return <span key={i} style={{color, display: "inline-block", margin: "0 14px", transform: active ? "scale(1.07)" : "scale(1)"}}>{w.w}</span>;
      })}
    </div>
  );
};

// ---- escena (dibujo + camara) ----
const SceneArt = ({sc, t}) => {
  const a0 = sc.start - 0.15, a1 = sc.last ? 1e9 : sc.end + 0.25;
  if (t < a0 || t > a1) return null;
  const enter = easeOut(clamp01((t - a0) / 0.45)), exit = easeOut(clamp01((t - (sc.end - 0.05)) / 0.3));
  const ex = sc.last ? 0 : exit, x = (1 - enter) * 700 - ex * 700, op = Math.min(enter, 1 - ex);
  const p = clamp01((t - sc.start) / Math.max(0.5, (sc.last ? sc.end + 1.5 : sc.end) - sc.start));
  const s = 1 + 0.12 * p, dx = (p - 0.5) * 36 * (sc.dir || 1), bump = 1 + 0.03 * Math.exp(-((t - sc.start) * 6));
  return (
    <svg width={1080} height={1920} style={{position: "absolute", opacity: op, transform: `translateX(${x}px)`}}>
      <g transform={`translate(540 700) scale(${s * bump}) translate(${-540 + dx} -700)`}><Art kind={sc.art} t={t} /></g>
    </svg>
  );
};
const Tag = ({sc, t, fps}) => {
  if (!sc.tag || t < sc.start || t > sc.end + 0.1) return null;
  const pop = spring({frame: (t - sc.start) * fps, fps, config: {damping: 9, stiffness: 160}});
  return <div style={{position: "absolute", top: 210, width: "100%", textAlign: "center", fontFamily: "Poppins", fontWeight: 700, fontSize: 118, color: C.amber, transform: `scale(${0.5 + 0.5 * pop})`, opacity: clamp01(pop * 2)}}>{sc.tag}</div>;
};

const Invento2 = ({scenes, words, audio, total}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps, prog = clamp01(t / total);
  const cta = clamp01((t - (total - 1.5)) / 0.4);
  return (
    <AbsoluteFill>
      <Background t={t} />
      {scenes.map((sc, i) => <SceneArt key={i} sc={{...sc, dir: i % 2 ? -1 : 1, last: i === scenes.length - 1}} t={t} />)}
      {scenes.map((sc, i) => <Tag key={i} sc={sc} t={t} fps={fps} />)}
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
