// Episode 3, closing scenes: the one line to remember over the three-path one-line, the recap
// quiz and the end card.
import React from 'react';
import {Backdrop, QuoteCard} from '../../../src/components/Cards';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {makeEnd, makeRecap} from '../../../src/components/power/Closing';
import {within} from '../../../src/components/power/kit';
import {lerp, ramp} from '../../../src/lib/ease';
import {flow, theme} from '../../../src/theme';
import {QUIZ, SOUNDBITE} from '../content';
import {ThreePaths} from '../ThreePaths';

// ---------- s32 to s33: the interview line ----------
export const Soundbite: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t33 = clock.at('s33');
  const tByp = within(clock, 's33', 0.52);
  const onByp = t >= tByp;
  return (
    <Backdrop>
      <ThreePaths t={t} mode={onByp ? 'sbyp' : 'normal'} show={ramp(t, 0.2, 0.8)} battery={lerp(1, 0.4, ramp(t, tByp, tByp + 0.4))} hi={{inv: onByp ? 0 : ramp(t, t33, t33 + 0.4), sbyp: ramp(t, tByp, tByp + 0.4)}} mark={onByp ? {text: 'Nothing protecting it', colour: flow.p} : {text: 'Nothing to switch', colour: theme.a}} />
      <QuoteCard show={ramp(t, 0.2, 0.7)} textShow={ramp(t, t33 + 0.1, t33 + 0.7)} eyebrow="One line to keep for an interview" y={430}>
        On double conversion there is <span style={{color: theme.a}}>nothing to switch</span>. On bypass there is <span style={{color: flow.p}}>nothing protecting the load</span>.
      </QuoteCard>
    </Backdrop>
  );
};

// ---------- s34 to s39: three questions; s40: what's next ----------
export const Recap = makeRecap(QUIZ, ['s34', 's36', 's38'], ['s35', 's37', 's39']);
export const End = makeEnd(SOUNDBITE);
