import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {GAME, END_CARD_AT} from './ProAd';

export type Lang = 'tr' | 'en';
export type Rect = {x: number; y: number; w: number; h: number}; // output px (1080x1920)
export type Cap = [number, string]; // [seconds, text]
export type ReEditCfg = {
  id: string;
  file: string;
  kind: 'hook' | 'facecam' | 'tiles';
  hookEnd: number;
  masks?: Partial<Record<Lang, Rect[]>>;          // burned-in areas to blur, per language
  text?: Partial<Record<Lang, string>>;           // big outlined hook text
  textY?: number;
  header?: Record<Lang, [string, string, string, string]>; // tiles header: pre, highlight, post, line2
  grid?: Rect;                                    // where to draw Word Cat 3x3 tiles
  caps?: Record<Lang, Cap[]>;
  capStyle?: 'box' | 'comic';
  capY?: number;
  camH?: number;
};

const FONT = 'Inter, "Noto Color Emoji", sans-serif';
const outline: React.CSSProperties = {color: 'white', fontFamily: FONT, fontWeight: 900, textAlign: 'center', whiteSpace: 'pre-line', WebkitTextStroke: '9px #1b1b1b', paintOrder: 'stroke fill', textShadow: '0 6px 20px rgba(0,0,0,.45)', lineHeight: 1.14};
const GRID = {tr: ['MUZ', 'ANA', 'SÜT'], en: ['CAT', 'OUR', 'YLA']};

const Blur: React.FC<{file: string; r: Rect}> = ({file, r}) => (
  <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, overflow: 'hidden', borderRadius: 30, WebkitMaskImage: 'radial-gradient(ellipse at center, black 70%, transparent 100%)'}}>
    <OffthreadVideo src={staticFile(`originals/${file}`)} muted style={{position: 'absolute', left: -r.x - 30, top: -r.y - 30, width: 1140, height: 1980, filter: 'blur(26px)'}} />
  </div>
);

const Tiles: React.FC<{lang: Lang; r: Rect}> = ({lang, r}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const gap = r.w * 0.05, size = (r.w - 2 * gap) / 3;
  return <>{GRID[lang].flatMap((row, i) => [...row].map((ch, j) => (
    <div key={`${i}${j}`} style={{position: 'absolute', left: r.x + j * (size + gap), top: r.y + i * (size + gap), width: size, height: size, borderRadius: size * 0.16, background: '#FFF4DF',
      boxShadow: `0 ${size * 0.06}px 0 #D8B98C, 0 ${size * 0.1}px ${size * 0.16}px rgba(0,0,0,.35)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: size * 0.62, color: '#3A2A1E',
      transform: `scale(${spring({frame: f - (i * 3 + j) * 2, fps, config: {damping: 12}})}) rotate(${Math.sin((f + (i * 3 + j) * 9) / 10) * 1.5}deg)`}}>{ch}</div>
  )))}</>;
};

const Captions: React.FC<{caps: Cap[]; style: 'box' | 'comic'; y: number; until?: number}> = ({caps, style, y, until}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  if (until !== undefined && t >= until) return null;
  const cur = [...caps].reverse().find(([s]) => t >= s);
  if (!cur || !cur[1]) return null;
  const s = spring({frame: f - Math.round(cur[0] * fps), fps, config: {damping: 13, mass: 0.5}});
  const st: React.CSSProperties = style === 'comic'
    ? {fontFamily: FONT, fontWeight: 900, fontStyle: 'italic', fontSize: 66, color: '#FFD52E', WebkitTextStroke: '10px #111', paintOrder: 'stroke fill', textAlign: 'center', textTransform: 'uppercase', lineHeight: 1.05, whiteSpace: 'pre-line', transform: `rotate(-3deg) scale(${s})`, textShadow: '4px 6px 0 #111'}
    : {fontFamily: FONT, fontWeight: 800, fontSize: 50, color: '#111', background: 'white', padding: '8px 22px', borderRadius: 8, transform: `scale(${s})`};
  return <AbsoluteFill style={{alignItems: 'center', paddingTop: y}}><div style={st}>{cur[1]}</div></AbsoluteFill>;
};

const Header: React.FC<{h: [string, string, string, string]}> = ({h}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f, fps, config: {damping: 14}});
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 175, transform: `scale(${s})`}}>
      <div style={{...outline, WebkitTextStroke: '7px #1b1b1b', fontSize: 58, color: '#FFF3C4'}}>{h[0]}<span style={{color: '#FF9F1C'}}>{h[1]}</span>{h[2]}</div>
      <div style={{width: 780, height: 4, background: 'rgba(255,215,120,.8)', margin: '14px 0'}} />
      <div style={{...outline, WebkitTextStroke: '7px #1b1b1b', fontSize: 56, color: '#FFC83D'}}>{h[3]}</div>
    </AbsoluteFill>
  );
};

const GameSplit: React.FC<{lang: Lang; camH: number; file: string}> = ({lang, camH, file}) => {
  const f = useCurrentFrame();
  const gp = staticFile(`gameplay_${lang}.mp4`);
  const split = f < END_CARD_AT;
  const h = 1920 - camH, w = h * 576 / 1024;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <OffthreadVideo src={gp} muted style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(30px) brightness(.6)', transform: 'scale(1.15)'}} />
      <div style={{position: 'absolute', top: split ? camH : 0, left: split ? (1080 - w) / 2 : 0, width: split ? w : 1080, height: split ? h : 1920, overflow: 'hidden'}}>
        <OffthreadVideo src={gp} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
      {split && <div style={{position: 'absolute', top: 0, left: 0, width: 1080, height: camH, overflow: 'hidden', boxShadow: '0 8px 30px rgba(0,0,0,.5)'}}>
        <OffthreadVideo src={staticFile(`originals/${file}`)} muted style={{width: 1080, height: 1920, objectFit: 'cover'}} />
      </div>}
    </AbsoluteFill>
  );
};

export const ReEdit: React.FC<{cfg: ReEditCfg; lang: Lang}> = ({cfg, lang}) => {
  const {fps} = useVideoConfig();
  if (cfg.kind === 'facecam') {
    const camH = cfg.camH ?? 420;
    return (
      <AbsoluteFill>
        <GameSplit lang={lang} camH={camH} file={cfg.file} />
        {cfg.caps && <Captions caps={cfg.caps[lang]} style="box" y={camH - 40} until={END_CARD_AT / fps} />}
        {cfg.caps && cfg.caps[lang].map(([s]) => <Sequence key={s} from={Math.round(s * fps)} durationInFrames={8}><Audio src={staticFile('sfx/pop.wav')} volume={0.2} /></Sequence>)}
      </AbsoluteFill>
    );
  }
  const H = Math.round(cfg.hookEnd * fps);
  return (
    <AbsoluteFill style={{background: 'black'}}>
      <Sequence durationInFrames={H}>
        <OffthreadVideo src={staticFile(`originals/${cfg.file}`)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        {(cfg.masks?.[lang] ?? []).map((r, i) => <Blur key={i} file={cfg.file} r={r} />)}
        {cfg.grid && <Tiles lang={lang} r={cfg.grid} />}
        {cfg.header && <Header h={cfg.header[lang]} />}
        {cfg.text?.[lang] && (
          <AbsoluteFill style={{alignItems: 'center', paddingTop: cfg.textY ?? 520}}>
            <div style={{...outline, fontSize: 76}}>{cfg.text[lang]}</div>
          </AbsoluteFill>
        )}
        {cfg.caps && <Captions caps={cfg.caps[lang]} style={cfg.capStyle ?? 'box'} y={cfg.capY ?? 1380} />}
        <Audio src={staticFile('sfx/pad.wav')} volume={(fr) => interpolate(fr, [0, 6, H - 8, H], [0, 0.55, 0.55, 0], {extrapolateRight: 'clamp'})} />
        {cfg.caps && cfg.caps[lang].map(([s]) => <Sequence key={s} from={Math.round(s * fps)} durationInFrames={8}><Audio src={staticFile('sfx/pop.wav')} volume={0.3} /></Sequence>)}
      </Sequence>
      <Sequence from={H - 6} durationInFrames={20}><Audio src={staticFile('sfx/whoosh.wav')} volume={0.5} /></Sequence>
      <Sequence from={H} durationInFrames={GAME}><OffthreadVideo src={staticFile(`gameplay_${lang}.mp4`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></Sequence>
    </AbsoluteFill>
  );
};

export const reEditDuration = (cfg: ReEditCfg, fps = 30) => (cfg.kind === 'facecam' ? GAME : Math.round(cfg.hookEnd * fps) + GAME);
