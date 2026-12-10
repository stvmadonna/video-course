// Episode 9, closing scenes: the one line to remember, the recap quiz and the end card.
import React from 'react';
import {Backdrop, QuoteCard} from '../../../src/components/Cards';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {endScene, recapScene} from '../../../src/components/ops/Closing';
import {UnitCounter} from '../../../src/components/ops/UnitCounter';
import {lerp, ramp} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';
import {QUIZ, SOUNDBITE} from '../content';

// ---------- s33 to s34: the interview line ----------
export const Soundbite: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t34 = clock.at('s34');
  const e34 = clock.end('s34');
  const tNow = lerp(t34, e34, 0.38);
  const tThen = lerp(t34, e34, 0.62);
  const Y = 128;
  const arrow = (x: number, show: number) => (
    <div style={{position: 'absolute', left: x, top: Y + 52, width: 90, textAlign: 'center', font: `700 ${type.h2}px/1 ${theme.fontHead}`, color: theme.mute, opacity: show}}>→</div>
  );
  const stage = (x: number, text: string, show: number, hi: number) => (
    <div style={{position: 'absolute', left: x, top: Y - 44, width: 470, font: `600 ${type.label}px ${theme.fontHead}`, color: hi > 0.5 ? theme.ink : theme.mute, opacity: show}}>{text}</div>
  );
  const s1 = ramp(t, 0.3, 0.8);
  const s2 = ramp(t, 0.9, 1.4);
  const s3 = ramp(t, 1.5, 2.0);
  return (
    <Backdrop>
      {stage(150, 'Now', s1, ramp(t, tNow, tNow + 0.3) * (1 - ramp(t, tThen, tThen + 0.3)))}
      {stage(725, 'While the unit is out', s2, ramp(t, tThen, tThen + 0.3))}
      {stage(1300, 'When it is back', s3, 0)}
      <UnitCounter x={150} y={Y} w={470} title="Chillers" units={['need', 'spare']} need={1} compact show={s1} />
      {arrow(627, s2)}
      <UnitCounter x={725} y={Y} w={470} title="Chillers" units={['need', 'out']} need={1} compact show={s2} />
      {arrow(1202, s3)}
      <UnitCounter x={1300} y={Y} w={470} title="Chillers" units={['need', 'spare']} need={1} compact show={s3} />
      <QuoteCard show={ramp(t, 0.2, 0.7)} textShow={ramp(t, t34 + 0.1, t34 + 0.7)} eyebrow="One line to keep for an interview" y={330}>
        Before you take a unit out, say what the site is at <span style={{color: theme.ok}}>now</span>, and what it will be at <span style={{color: theme.warn}}>when you are done</span>.
      </QuoteCard>
    </Backdrop>
  );
};

// ---------- s35 to s40: three questions ----------
export const Recap = recapScene(QUIZ, ['s35', 's37', 's39'], ['s36', 's38', 's40']);

// ---------- s41: what's next ----------
export const End = endScene(SOUNDBITE);
