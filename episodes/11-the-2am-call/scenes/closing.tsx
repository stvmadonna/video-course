// Episode 11, closing scenes: the one line to remember, the recap quiz and the end card.
import React from 'react';
import {Backdrop, QuoteCard} from '../../../src/components/Cards';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {endScene, recapScene} from '../../../src/components/ops/Closing';
import {ramp} from '../../../src/lib/ease';
import {theme} from '../../../src/theme';
import {QUIZ, SOUNDBITE} from '../content';
import {Stages} from './parts';

// ---------- s24 to s25: the interview line ----------
export const Soundbite: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t25 = clock.at('s25');
  const e25 = clock.end('s25');
  const a = [0.5, 1.2, 1.9];
  const lit = t < a[1] ? 0 : t < a[2] ? 1 : 2;
  const stamps = ['02:06', '02:12', '02:55'].map((text, i) => ({text, show: ramp(t, a[i] + 0.3, a[i] + 0.7)}));
  return (
    <Backdrop>
      <Stages x={150} y={124} lit={t > t25 + (e25 - t25) * 0.5 ? 3 : lit} size={52} stamps={stamps} show={ramp(t, 0.2, 0.7)} />
      <QuoteCard show={ramp(t, 0.2, 0.7)} textShow={ramp(t, t25 + 0.1, t25 + 0.7)} eyebrow="One line to keep for an interview" y={370}>
        <span style={{color: theme.ok}}>Stabilise</span>, then diagnose, then fix. And <span style={{color: theme.scrt}}>write down the time</span> at each step.
      </QuoteCard>
    </Backdrop>
  );
};

// ---------- s26 to s31: three questions ----------
export const Recap = recapScene(QUIZ, ['s26', 's28', 's30'], ['s27', 's29', 's31']);

// ---------- s32: what's next ----------
export const End = endScene(SOUNDBITE);
