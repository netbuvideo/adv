import React, {useEffect, useRef} from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

export type Lang = 'tr' | 'en';
export const PRO_HOOK = 180;
export const GAME = 555;
export const END_CARD_AT = 435; // 14.5 s into the gameplay clip
const FONT = 'Inter, "Noto Color Emoji", sans-serif';

const outline: React.CSSProperties = {color: 'white', fontFamily: FONT, fontWeight: 900, textAlign: 'center', whiteSpace: 'pre-line', WebkitTextStroke: '10px #1b1b1b', paintOrder: 'stroke fill', textShadow: '0 8px 24px rgba(0,0,0,.45)', lineHeight: 1.12};

/* ---------- 1) Underwater caustics + brain challenge (like the crystal / fjord / ice ads) ---------- */
const CAUSTIC = `
precision highp float; uniform vec2 res; uniform float time;
void main(){
  vec2 uv=gl_FragCoord.xy/res.y;
  float t=time*.35+23.;
  vec2 p=mod(uv*6.2831*1.15,6.2831)-250.;
  vec2 i=p; float c=1.; float k=.005;
  for(int n=0;n<5;n++){
    float tt=t*(1.-(3.5/float(n+1)));
    i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));
    c+=1./length(vec2(p.x/(sin(i.x+tt)/k),p.y/(cos(i.y+tt)/k)));
  }
  c/=5.; c=1.17-pow(c,1.4);
  float l=pow(abs(c),8.);
  vec2 q=gl_FragCoord.xy/res;
  vec3 deep=mix(vec3(.01,.18,.30),vec3(.02,.45,.58),q.y);
  vec3 col=deep+vec3(.75,.95,1.)*l*(.55+.45*q.y);
  float ray=pow(max(0.,sin((q.x+q.y*.35)*18.+time*.6)),12.)*q.y*.18;
  col+=ray;
  col*=1.-.35*length(q-vec2(.5,.6));
  gl_FragColor=vec4(col,1.);
}`;
const Caustics: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef<any>(null);
  useEffect(() => {
    const h = delayRender();
    const c = ref.current!;
    if (!st.current) {
      const g = c.getContext('webgl', {preserveDrawingBuffer: true})!;
      const sh = (ty: number, s: string) => {const x = g.createShader(ty)!; g.shaderSource(x, s); g.compileShader(x); return x;};
      const p = g.createProgram()!;
      g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));
      g.attachShader(p, sh(g.FRAGMENT_SHADER, CAUSTIC)); g.linkProgram(p); g.useProgram(p);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
      const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
      st.current = {g, res: g.getUniformLocation(p, 'res'), time: g.getUniformLocation(p, 'time')};
    }
    const {g} = st.current;
    g.viewport(0, 0, c.width, c.height); g.uniform2f(st.current.res, c.width, c.height); g.uniform1f(st.current.time, f / fps);
    g.drawArrays(g.TRIANGLE_STRIP, 0, 4); continueRender(h);
  }, [f, fps]);
  return <canvas ref={ref} width={720} height={1280} style={{width: '100%', height: '100%'}} />;
};

const BRAIN = {
  tr: 'Beynin şimşek gibi\nçalışıyorsa bu\nkelimelerin hepsini\n30 saniyede bulursun!',
  en: 'Your brain works\nlightning fast if you\ncan find all these words\nin 30 seconds!',
};
const BrainHook: React.FC<{lang: Lang}> = ({lang}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - 4, fps, config: {damping: 14}});
  const zoom = interpolate(f, [0, PRO_HOOK], [1.0, 1.12]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${zoom})`}}><Caustics /></AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 520}}>
        <div style={{...outline, fontSize: 82, opacity: s, transform: `translateY(${(1 - s) * 40}px)`}}>{BRAIN[lang]}</div>
      </AbsoluteFill>
      <Audio src={staticFile('sfx/pop.wav')} volume={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- 2) Letter-tile challenge (like "Can you find 20+ words? Harder than you think!") ---------- */
const GRID = {tr: ['MUZ', 'ANA', 'SÜT'], en: ['CAT', 'OUR', 'YLA']};
const PATH = {tr: {word: 'SANAT', cells: [[2, 0], [1, 0], [1, 1], [1, 2], [2, 2]]}, en: {word: 'COURT', cells: [[0, 0], [1, 0], [1, 1], [1, 2], [0, 2]]}};
const HEAD = {tr: ['Kaç ', 'kelime', ' bulabilirsin?', 'Düşündüğünden zor!'], en: ['How many ', 'words', ' can you find?', 'Harder than you think!']};
const TilesHook: React.FC<{lang: Lang}> = ({lang}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const size = 250, gap = 26, x0 = (1080 - (3 * size + 2 * gap)) / 2, y0 = 760;
  const path = PATH[lang];
  const drawStart = 80, perCell = 9;
  const lit = Math.max(0, Math.min(path.cells.length, Math.floor((f - drawStart) / perCell) + 1));
  const done = f >= drawStart + perCell * path.cells.length;
  const center = (r: number, c: number) => [x0 + c * (size + gap) + size / 2, y0 + r * (size + gap) + size / 2];
  const pts = path.cells.slice(0, lit).map(([r, c]) => center(r, c));
  const h = HEAD[lang];
  return (
    <AbsoluteFill>
      <Img src={staticFile('bg_frame.png')} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(22px) brightness(.55) saturate(1.2)', transform: 'scale(1.1)'}} />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 200}}>
        <div style={{...outline, fontSize: 80, transform: `scale(${spring({frame: f, fps, config: {damping: 12}})})`}}>{h[0]}<span style={{color: '#FFB627'}}>{h[1]}</span>{h[2]}</div>
        <div style={{...outline, fontSize: 64, color: '#FFE45C', marginTop: 18, transform: `scale(${spring({frame: f - 10, fps, config: {damping: 12}})})`}}>{h[3]}</div>
      </AbsoluteFill>
      <svg width="1080" height="1920" style={{position: 'absolute'}}>
        {pts.length > 1 && <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={done ? 'rgba(62,156,76,.75)' : 'rgba(255,140,30,.7)'} strokeWidth={46} strokeLinecap="round" strokeLinejoin="round" />}
      </svg>
      {GRID[lang].flatMap((row, r) => [...row].map((ch, c) => {
        const i = r * 3 + c;
        const s = spring({frame: f - 14 - i * 4, fps, config: {damping: 10, stiffness: 150}});
        const idx = path.cells.slice(0, lit).findIndex(([rr, cc]) => rr === r && cc === c);
        const on = idx >= 0;
        const wob = done ? 0 : Math.sin((f + i * 7) / 9) * 2;
        return (
          <div key={i} style={{position: 'absolute', left: x0 + c * (size + gap), top: y0 + r * (size + gap) + (1 - s) * -300, width: size, height: size, borderRadius: 40,
            background: on ? (done ? '#5CC96B' : '#FFC94A') : '#FFF4DF', boxShadow: `0 14px 0 ${on ? (done ? '#3E9C4C' : '#D99A1E') : '#D8B98C'}, 0 26px 36px rgba(0,0,0,.35)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 150, color: on && done ? 'white' : '#4A3426', opacity: s, transform: `rotate(${wob}deg) scale(${on ? 1.06 : 1})`}}>{ch}</div>
        );
      }))}
      {done && (
        <AbsoluteFill style={{alignItems: 'center', paddingTop: 590}}>
          <div style={{transform: `scale(${spring({frame: f - drawStart - perCell * path.cells.length, fps, config: {damping: 9}})})`, background: '#5CC96B', color: 'white', fontFamily: FONT, fontWeight: 900, fontSize: 84, padding: '10px 50px', borderRadius: 60, boxShadow: '0 10px 0 #3E9C4C'}}>{path.word}</div>
        </AbsoluteFill>
      )}
      {path.cells.map((_, k) => <Sequence key={k} from={drawStart + k * perCell} durationInFrames={10}><Audio src={staticFile('sfx/pop.wav')} volume={0.35} /></Sequence>)}
      <Sequence from={drawStart + perCell * path.cells.length}><Audio src={staticFile('sfx/ding.wav')} volume={0.6} /></Sequence>
      <Sequence from={14} durationInFrames={20}><Audio src={staticFile('sfx/whoosh.wav')} volume={0.4} /></Sequence>
    </AbsoluteFill>
  );
};

/* ---------- 3) "Streamer" facecam with the game's own cat (like the creator-reaction ads) ---------- */
const CAPS: Record<Lang, [number, string][]> = {
  tr: [[0, 'POV: kedin senden iyi oynuyor 😹'], [66, 'Benim küçük taktiğim…'], [126, 'önce kısa kelimeleri bul 😼'], [200, 'Oh, bu kolaydı!'], [290, 'Hmm… ters oldu 🙀'], [360, 'Hadi, beraber bitirelim!']],
  en: [[0, 'POV: your cat plays better than you 😹'], [66, 'Here\'s my little trick…'], [126, 'find the short words first 😼'], [200, 'Oh, that one was easy!'], [290, 'Hmm… wrong way 🙀'], [360, 'Let\'s finish this together!']],
};
const CatCam: React.FC<{lang: Lang}> = ({lang}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const caps = CAPS[lang];
  const cur = [...caps].reverse().find(([t]) => f >= t)!;
  const talk = f - cur[0] < 45 ? Math.abs(Math.sin(f / 2.2)) : 0;
  const camH = 700;
  const split = f < END_CARD_AT;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <OffthreadVideo src={staticFile(`gameplay_${lang}.mp4`)} muted style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(30px) brightness(.6)', transform: 'scale(1.15)', opacity: split ? 1 : 0}} />
      <div style={{position: 'absolute', left: split ? (1080 - 1220 * 576 / 1024) / 2 : 0, top: split ? camH : 0, width: split ? 1220 * 576 / 1024 : 1080, height: split ? 1220 : 1920, overflow: 'hidden', borderRadius: split ? 28 : 0}}>
        <OffthreadVideo src={staticFile(`gameplay_${lang}.mp4`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
      {split && (
        <>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: camH, background: 'linear-gradient(135deg,#3B2A5C 0%,#6B3F7A 55%,#C45C7A 100%)', overflow: 'hidden'}}>
            <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 80% 20%, rgba(255,120,200,.45), transparent 45%), radial-gradient(circle at 15% 80%, rgba(90,200,255,.35), transparent 40%)'}} />
            <Img src={staticFile('cat_face.png')} style={{position: 'absolute', left: 540 - 300, top: 60 + talk * -10, width: 600, height: 653, objectFit: 'cover', borderRadius: '50% 50% 18px 18px', transform: `rotate(${Math.sin(f / 14) * 2.5}deg) scaleY(${1 + talk * 0.025})`, transformOrigin: 'bottom center', boxShadow: '0 20px 60px rgba(0,0,0,.4)'}} />
            <div style={{position: 'absolute', left: 36, top: 36, background: '#E8453C', color: 'white', fontFamily: FONT, fontWeight: 800, fontSize: 34, padding: '6px 18px', borderRadius: 10}}>● LIVE</div>
            <div style={{position: 'absolute', right: 36, top: 36, background: 'rgba(0,0,0,.45)', color: 'white', fontFamily: FONT, fontWeight: 700, fontSize: 34, padding: '6px 18px', borderRadius: 10}}>Tabby 🐾</div>
          </div>
          <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: camH - 70}}>
            <div key={cur[0]} style={{background: 'white', color: '#111', fontFamily: FONT, fontWeight: 800, fontSize: cur[0] === 0 ? 50 : 54, padding: '14px 30px', borderRadius: 20, boxShadow: '0 10px 30px rgba(0,0,0,.35)', transform: `scale(${spring({frame: f - cur[0], fps, config: {damping: 12}})})`}}>{cur[1]}</div>
          </AbsoluteFill>
        </>
      )}
      {caps.map(([t]) => <Sequence key={t} from={t} durationInFrames={8}><Audio src={staticFile('sfx/pop.wav')} volume={0.3} /></Sequence>)}
    </AbsoluteFill>
  );
};

/* ---------- assembly ---------- */
export type ProKind = 'brain' | 'tiles' | 'catcam';
export const proDuration = (k: ProKind) => (k === 'catcam' ? GAME : PRO_HOOK + GAME);

const Gameplay: React.FC<{lang: Lang}> = ({lang}) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 8], [1.08, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return <OffthreadVideo src={staticFile(`gameplay_${lang}.mp4`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s})`}} />;
};

export const ProAd: React.FC<{kind: ProKind; lang: Lang}> = ({kind, lang}) => {
  if (kind === 'catcam') return <CatCam lang={lang} />;
  return (
    <AbsoluteFill style={{background: 'black'}}>
      <Sequence durationInFrames={PRO_HOOK}>{kind === 'brain' ? <BrainHook lang={lang} /> : <TilesHook lang={lang} />}</Sequence>
      <Sequence durationInFrames={PRO_HOOK + 15}><Audio src={staticFile('sfx/pad.wav')} volume={(fr) => interpolate(fr, [0, 6, PRO_HOOK - 10, PRO_HOOK + 15], [0, 0.55, 0.55, 0], {extrapolateRight: 'clamp'})} /></Sequence>
      <Sequence from={PRO_HOOK - 6} durationInFrames={20}><Audio src={staticFile('sfx/whoosh.wav')} volume={0.5} /></Sequence>
      <Sequence from={PRO_HOOK} durationInFrames={GAME}><Gameplay lang={lang} /></Sequence>
    </AbsoluteFill>
  );
};
