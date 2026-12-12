import React from 'react';
import {AbsoluteFill, Freeze, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {COPY, HookType, Lang} from './copy';

export const HOOK_FRAMES = 150; // 5 s
export const GAMEPLAY_FRAMES = 555; // 18.5 s
const FONT = 'Inter, "Noto Color Emoji", sans-serif';

export type HookAdProps = {lang: Lang; hook: HookType};

const GameBg: React.FC<{lang: Lang; blur?: number; dim?: number; tint?: string}> = ({lang, blur = 0, dim = 0, tint}) => (
  <AbsoluteFill>
    <Freeze frame={24}>
      <OffthreadVideo src={staticFile(`gameplay_${lang}.mp4`)} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: `blur(${blur}px)`, transform: blur ? 'scale(1.08)' : undefined}} />
    </Freeze>
    <AbsoluteFill style={{background: tint ?? `rgba(0,0,0,${dim})`}} />
  </AbsoluteFill>
);

const pop = (frame: number, fps: number, delay: number) => spring({frame: frame - delay, fps, config: {damping: 12, mass: 0.6}});

const Box: React.FC<{children: React.ReactNode; size?: number; bg?: string; color?: string; style?: React.CSSProperties}> = ({children, size = 64, bg = 'white', color = '#111', style}) => (
  <div style={{display: 'inline-block', background: bg, color, fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.15, padding: '14px 30px', borderRadius: 22, textAlign: 'center', whiteSpace: 'pre-line', boxShadow: '0 10px 40px rgba(0,0,0,.25)', ...style}}>{children}</div>
);

const ChallengeHook: React.FC<{lang: Lang}> = ({lang}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = COPY.challenge[lang];
  const secs = Math.max(0, 10 - Math.floor(f / fps) * 2);
  return (
    <AbsoluteFill>
      <GameBg lang={lang} dim={0.45} />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 200, gap: 22, flexDirection: 'column'}}>
        <div style={{transform: `scale(${pop(f, fps, 0)})`}}><Box size={70} bg="#FFD23F">{c.title}</Box></div>
        <div style={{transform: `scale(${pop(f, fps, 8)})`}}><Box size={84}>{c.big}</Box></div>
        <div style={{transform: `scale(${pop(f, fps, 40)})`, marginTop: 30}}><Box size={60} bg="#2EBD59" color="white">{c.sub}</Box></div>
      </AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'flex-end', padding: '60px 50px'}}>
        <div style={{width: 150, height: 150, borderRadius: 75, background: '#E8453C', color: 'white', fontFamily: FONT, fontWeight: 900, fontSize: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '10px solid white', transform: `scale(${1 + 0.08 * Math.sin(f / 3)})`, opacity: interpolate(f, [50, 60], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>{secs}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const ChatHook: React.FC<{lang: Lang}> = ({lang}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const c = COPY.chat[lang];
  const step = 30;
  return (
    <AbsoluteFill>
      <GameBg lang={lang} blur={18} dim={0.35} />
      <AbsoluteFill style={{padding: '0 70px', justifyContent: 'center'}}>
        <div style={{background: 'rgba(255,255,255,.96)', borderRadius: 48, padding: '36px 36px 50px', boxShadow: '0 30px 80px rgba(0,0,0,.35)'}}>
          <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 44, textAlign: 'center', color: '#111', paddingBottom: 24, borderBottom: '2px solid #eee', marginBottom: 30}}>{c.name}</div>
          {c.msgs.map((m, i) => {
            const s = pop(f, fps, 10 + i * step);
            if (f < 10 + i * step) return null;
            return (
              <div key={i} style={{display: 'flex', justifyContent: m.me ? 'flex-end' : 'flex-start', margin: '18px 0', transform: `scale(${s})`, transformOrigin: m.me ? 'right' : 'left'}}>
                <div style={{maxWidth: '78%', background: m.me ? '#0A84FF' : '#E9E9EB', color: m.me ? 'white' : '#111', fontFamily: FONT, fontSize: 52, fontWeight: 500, padding: '20px 32px', borderRadius: 40}}>{m.t}</div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const CalmHook: React.FC<{lang: Lang}> = ({lang}) => {
  const f = useCurrentFrame();
  const c = COPY.calm[lang];
  return (
    <AbsoluteFill>
      <GameBg lang={lang} blur={14} tint="linear-gradient(180deg, rgba(150,80,30,.55), rgba(70,30,10,.75))" />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', flexDirection: 'column', gap: 18}}>
        {c.lines.map((l, i) => {
          const o = interpolate(f, [8 + i * 30, 26 + i * 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return <div key={i} style={{opacity: o, transform: `translateY(${(1 - o) * 30}px)`, fontFamily: FONT, fontWeight: 800, fontSize: i < 2 ? 120 : 88, color: 'white', textShadow: '0 6px 30px rgba(0,0,0,.45)', textAlign: 'center', padding: '0 60px', whiteSpace: 'pre-line', lineHeight: 1.1}}>{l}</div>;
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const DuringCaption: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const o = interpolate(f, [0, 6, 100, 112], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: 70, opacity: o}}>
      <div style={{transform: `scale(${pop(f, fps, 0)})`}}><Box size={54}>{text}</Box></div>
    </AbsoluteFill>
  );
};

export const HookAd: React.FC<HookAdProps> = ({lang, hook}) => {
  const Hook = hook === 'challenge' ? ChallengeHook : hook === 'chat' ? ChatHook : CalmHook;
  return (
    <AbsoluteFill style={{background: 'black'}}>
      <Sequence durationInFrames={HOOK_FRAMES}><Hook lang={lang} /></Sequence>
      <Sequence from={HOOK_FRAMES} durationInFrames={GAMEPLAY_FRAMES}>
        <OffthreadVideo src={staticFile(`gameplay_${lang}.mp4`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        <Sequence durationInFrames={115}><DuringCaption text={COPY[hook][lang].during} /></Sequence>
      </Sequence>
    </AbsoluteFill>
  );
};
