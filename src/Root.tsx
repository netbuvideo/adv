import React from 'react';
import {Composition} from 'remotion';
import {HookAd, HOOK_FRAMES, GAMEPLAY_FRAMES} from './HookAd';

const hooks = ['challenge', 'chat', 'calm'] as const;
const langs = ['tr', 'en'] as const;

export const Root: React.FC = () => (
  <>
    {hooks.flatMap((hook) => langs.map((lang) => (
      <Composition key={`${hook}-${lang}`} id={`${hook}-${lang}`} component={HookAd} durationInFrames={HOOK_FRAMES + GAMEPLAY_FRAMES} fps={30} width={1080} height={1920} defaultProps={{lang, hook}} />
    )))}
  </>
);
