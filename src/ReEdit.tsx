import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {GAME} from './ProAd';

// Re-edit of an original (rights-cleared) ad: keep its hook, swap the game for Word Cat.
export type Rect = {x: number; y: number; w: number; h: number}; // in 1080x1920 output pixels
export type ReEditCfg = {
  id: string;
  file: string;                 // public/originals/<file>
  kind: 'hook' | 'facecam' | 'tiles';
  hookEnd: number;              // seconds of the original kept before Word Cat gameplay (hook/tiles)
  mask?: Rect;                  // burned-in text to hide (hook/tiles)
  text?: {tr: string; en: string};
  textY?: number;
  tilesRect?: Rect;             // where the original letter tiles sit (tiles)
  camH?: number;                // facecam: height of the person area kept at the top
  keepOrigAudio?: boolean;
};

const FONT = 'Inter, "Noto Color Emoji", sans-serif';
const outline: React.CSSProperties = {color: 'white', fontFamily: FONT, fontWeight: 900, textAlign: 'center', whiteSpace: 'pre-line', WebkitTextStroke: '10px #1b1b1b', paintOrder: 'stroke fill', textShadow: '0 8px 24px rgba(0,0,0,.45)', lineHeight: 1.12};
const GRID = {tr: ['MUZ', 'ANA', 'SÜT'], en: ['CAT', 'OUR', 'YLA']};

const Blurred: React.FC<{file: string; r: Rect}> = ({file, r}) => (
  <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, overflow: 'hidden', borderRadius: 24}}>
    <OffthreadVideo src={staticFile(`originals/${file}`)} muted style={{position: 'absolute', left: -r.x, top: -r.y, width: 1080, height: 1920, objectFit: 'cover', filter: 'blur(28px)', transform: 'scale(1.05)'}} />
  </div>
);

const Tiles: React.FC<{lang: 'tr' | 'en'; r: Rect}> = ({lang, r}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const gap = r.w * 0.04, size = (r.w - 2 * gap) / 3;
  return (
    <>
      {GRID[lang].flatMap((row, i) => [...row].map((ch, j) => (
        <div key={`${i}${j}`} style={{position: 'absolute', left: r.x + j * (size + gap), top: r.y + i * (size + gap), width: size, height: size, borderRadius: size * 0.16, background: '#FFF4DF', boxShadow: `0 ${size * 0.06}px 0 #D8B98C, 0 ${size * 0.1}px ${size * 0.15}px rgba(0,0,0,.35)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: size * 0.6, color: '#4A3426', transform: `scale(${spring({frame: f - (i * 3 + j) * 2, fps, config: {damping: 12}})})`}}>{ch}</div>
      )))}
    </>
  );
};

export const ReEdit: React.FC<{cfg: ReEditCfg; lang: 'tr' | 'en'}> = ({cfg, lang}) => {
  const {fps} = useVideoConfig();
  const src = staticFile(`originals/${cfg.file}`);
  const gp = staticFile(`gameplay_${lang}.mp4`);
  if (cfg.kind === 'facecam') {
    const camH = cfg.camH ?? 700;
    return (
      <AbsoluteFill style={{background: 'black'}}>
        <OffthreadVideo src={gp} muted style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(30px) brightness(.6)', transform: 'scale(1.15)'}} />
        <div style={{position: 'absolute', top: camH, left: (1080 - (1920 - camH) * 576 / 1024) / 2, width: (1920 - camH) * 576 / 1024, height: 1920 - camH}}>
          <OffthreadVideo src={gp} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </div>
        <div style={{position: 'absolute', top: 0, left: 0, width: 1080, height: camH, overflow: 'hidden'}}>
          <OffthreadVideo src={src} volume={cfg.keepOrigAudio ? 1 : 0} style={{width: 1080, height: 1920, objectFit: 'cover'}} />
        </div>
      </AbsoluteFill>
    );
  }
  const H = Math.round(cfg.hookEnd * fps);
  return (
    <AbsoluteFill style={{background: 'black'}}>
      <Sequence durationInFrames={H}>
        <OffthreadVideo src={src} volume={cfg.keepOrigAudio ? 1 : 0} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        {cfg.mask && <Blurred file={cfg.file} r={cfg.mask} />}
        {cfg.kind === 'tiles' && cfg.tilesRect && <><Blurred file={cfg.file} r={cfg.tilesRect} /><Tiles lang={lang} r={cfg.tilesRect} /></>}
        {cfg.text && (
          <AbsoluteFill style={{alignItems: 'center', paddingTop: cfg.textY ?? 520}}>
            <div style={{...outline, fontSize: 80}}>{cfg.text[lang]}</div>
          </AbsoluteFill>
        )}
        {!cfg.keepOrigAudio && <Audio src={staticFile('sfx/pad.wav')} volume={(fr) => interpolate(fr, [0, 6, H - 8, H], [0, 0.55, 0.55, 0], {extrapolateRight: 'clamp'})} />}
      </Sequence>
      <Sequence from={H - 6} durationInFrames={20}><Audio src={staticFile('sfx/whoosh.wav')} volume={0.5} /></Sequence>
      <Sequence from={H} durationInFrames={GAME}><OffthreadVideo src={gp} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></Sequence>
    </AbsoluteFill>
  );
};

export const reEditDuration = (cfg: ReEditCfg, fps = 30) => (cfg.kind === 'facecam' ? GAME : Math.round(cfg.hookEnd * fps) + GAME);
