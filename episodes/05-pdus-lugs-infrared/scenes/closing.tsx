// Episode 5, closing scenes: the one line to remember over three twins in thermal colours, the
// recap quiz and the end card.
import React from 'react';
import {Backdrop, QuoteCard} from '../../../src/components/Cards';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {makeEnd, makeRecap} from '../../../src/components/power/Closing';
import {ThermalTwins} from '../../../src/components/power/Infrared';
import {within} from '../../../src/components/power/kit';
import {ramp} from '../../../src/lib/ease';
import {theme} from '../../../src/theme';
import {QUIZ, SOUNDBITE, TWINS} from '../content';

// ---------- s28 to s29: the interview line ----------
export const Soundbite: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t29 = clock.at('s29');
  return (
    <Backdrop>
      <ThermalTwins x={150} y={124} w={1100} h={340} names={TWINS.names} levels={TWINS.level} reveal={ramp(t, within(clock, 's29', 0.1), within(clock, 's29', 0.1) + 1.2)} show={ramp(t, 0.3, 0.9)} />
      <QuoteCard show={ramp(t, 0.2, 0.7)} textShow={ramp(t, t29 + 0.1, t29 + 0.7)} eyebrow="One line to keep for an interview" y={506}>
        Compare a connection with <span style={{color: theme.a}}>its twins</span> on the other phases. <span style={{color: theme.warn}}>The odd one out</span> is the finding.
      </QuoteCard>
    </Backdrop>
  );
};

// ---------- s30 to s35: three questions; s36: what's next ----------
export const Recap = makeRecap(QUIZ, ['s30', 's32', 's34'], ['s31', 's33', 's35']);
export const End = makeEnd(SOUNDBITE);
