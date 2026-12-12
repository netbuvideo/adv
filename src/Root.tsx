import React from 'react';
import {Composition} from 'remotion';
import {HookAd, HOOK_FRAMES, GAMEPLAY_FRAMES} from './HookAd';
import {RelaxAd, RELAX_HOOK, GAMEPLAY} from './RelaxAd';
import {ProAd, proDuration} from './ProAd';
import {ReEdit, reEditDuration} from './ReEdit';
import {REEDITS} from './reedit.config';
const kinds = ['brain', 'tiles', 'catcam'] as const;
const visuals = ['pendulum', 'paint', 'tiles'] as const;
const modes = ['before', 'with'] as const;

const hooks = ['challenge', 'chat', 'calm'] as const;
const langs = ['tr', 'en'] as const;

export const Root: React.FC = () => (
  <>
    {hooks.flatMap((hook) => langs.map((lang) => (
      <Composition key={`${hook}-${lang}`} id={`${hook}-${lang}`} component={HookAd} durationInFrames={HOOK_FRAMES + GAMEPLAY_FRAMES} fps={30} width={1080} height={1920} defaultProps={{lang, hook}} />
    )))}
    {visuals.flatMap((visual) => modes.flatMap((mode) => langs.map((lang) => (
      <Composition key={`${visual}-${mode}-${lang}`} id={`relax-${visual}-${mode}-${lang}`} component={RelaxAd} durationInFrames={RELAX_HOOK + GAMEPLAY} fps={30} width={1080} height={1920} defaultProps={{visual, mode, lang}} />
    ))))}
    {kinds.flatMap((kind) => langs.map((lang) => (
      <Composition key={`pro-${kind}-${lang}`} id={`pro-${kind}-${lang}`} component={ProAd} durationInFrames={proDuration(kind)} fps={30} width={1080} height={1920} defaultProps={{kind, lang}} />
    )))}
    {REEDITS.flatMap((cfg) => langs.map((lang) => (
      <Composition key={`re-${cfg.id}-${lang}`} id={`re-${cfg.id}-${lang}`} component={ReEdit} durationInFrames={reEditDuration(cfg)} fps={30} width={1080} height={1920} defaultProps={{cfg, lang}} />
    )))}
  </>
);
