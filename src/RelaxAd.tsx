import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {PaintSwirl, PendulumWave, TileDrop} from './Visuals';

export const RELAX_HOOK = 180; // 6 s
export const GAMEPLAY = 555;
const FONT = 'Inter, "Noto Color Emoji", sans-serif';

export type Visual = 'pendulum' | 'paint' | 'tiles';
export type Mode = 'before' | 'with';
export type Lang = 'tr' | 'en';
export type RelaxAdProps = {visual: Visual; mode: Mode; lang: Lang};

// Popular hooks from the Word Tiles scan, paired with a visual
const TEXT: Record<Visual, Record<Lang, {lines: {t: string; bg?: string; color?: string; size?: number}[]; during: string}>> = {
  pendulum: {
    tr: {lines: [{t: 'Uyumadan önce\n10 dakika bunu izliyorum…'}, {t: '…sonra kelime\nbulmacamı açıyorum 🐱', bg: '#FFD23F'}], during: 'Bu oyun 👇'},
    en: {lines: [{t: '10 minutes of this\nbefore bed…'}, {t: '…then my\nword puzzle 🐱', bg: '#FFD23F'}], during: 'This one 👇'},
  },
  paint: {
    tr: {lines: [{t: 'Süre yok.', size: 92}, {t: 'Acele yok.', size: 92}, {t: 'Sadece sen, bir kedi\nve kelimeler ☕', bg: '#FFD23F'}], during: 'Günün en huzurlu 5 dakikası 🌿'},
    en: {lines: [{t: 'No timer.', size: 92}, {t: 'No rush.', size: 92}, {t: 'Just you, a cat\nand some words ☕', bg: '#FFD23F'}], during: 'The calmest 5 minutes of your day 🌿'},
  },
  tiles: {
    tr: {lines: [{t: 'Sadece %3\'ü', bg: '#FFD23F'}, {t: 'bütün kelimeleri\nbulabiliyor', size: 84}, {t: 'Sen bulabilir misin?', bg: '#2EBD59', color: 'white'}], during: 'Kaç tane buldun? 👀'},
    en: {lines: [{t: 'Only 3% of people', bg: '#FFD23F'}, {t: 'can find\nevery word', size: 84}, {t: 'Can you?', bg: '#2EBD59', color: 'white'}], during: 'How many did you find? 👀'},
  },
};

const Box: React.FC<{children: React.ReactNode; size?: number; bg?: string; color?: string}> = ({children, size = 66, bg = 'white', color = '#111'}) => (
  <div style={{display: 'inline-block', background: bg, color, fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.15, padding: '16px 34px', borderRadius: 24, textAlign: 'center', whiteSpace: 'pre-line', boxShadow: '0 12px 40px rgba(0,0,0,.25)'}}>{children}</div>
);

const HookText: React.FC<{visual: Visual; lang: Lang; start: number}> = ({visual, lang, start}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lines = TEXT[visual][lang].lines;
  const step = visual === 'pendulum' ? 40 : 22;
  // pendulum & tiles: text at top so the visual stays visible; paint: centered
  const pos: React.CSSProperties = visual === 'paint' ? {justifyContent: 'center'} : {justifyContent: 'flex-start', paddingTop: visual === 'tiles' ? 150 : 1500};
  return (
    <AbsoluteFill style={{alignItems: 'center', flexDirection: 'column', gap: 24, ...pos}}>
      {lines.map((l, i) => {
        const d = start + i * step;
        if (f < d) return null;
        const s = spring({frame: f - d, fps, config: {damping: 12, mass: 0.6}});
        // pendulum captions replace each other like spoken subtitles
        if (visual === 'pendulum' && i < lines.length - 1 && f >= start + (i + 1) * step) return null;
        return <div key={i} style={{transform: `scale(${s})`}}><Box size={l.size} bg={l.bg} color={l.color}>{l.t}</Box></div>;
      })}
    </AbsoluteFill>
  );
};

const During: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const o = interpolate(f, [0, 6, 100, 112], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 70, opacity: o}}>
      <div style={{transform: `scale(${spring({frame: f, fps, config: {damping: 12}})})`}}><Box size={54}>{text}</Box></div>
    </AbsoluteFill>
  );
};

export const RelaxAd: React.FC<RelaxAdProps> = ({visual, mode, lang}) => {
  const V = visual === 'pendulum' ? <PendulumWave /> : visual === 'paint' ? <PaintSwirl /> : <TileDrop lang={lang} />;
  const textStart = mode === 'before' ? 75 : 5;
  return (
    <AbsoluteFill style={{background: 'black'}}>
      <Sequence durationInFrames={RELAX_HOOK}>
        {V}
        <HookText visual={visual} lang={lang} start={textStart} />
      </Sequence>
      <Sequence from={RELAX_HOOK} durationInFrames={GAMEPLAY}>
        <OffthreadVideo src={staticFile(`gameplay_${lang}.mp4`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        <Sequence durationInFrames={115}><During text={TEXT[visual][lang].during} /></Sequence>
      </Sequence>
    </AbsoluteFill>
  );
};
