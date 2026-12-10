// Episode 2, closing scenes: the one line to remember, the recap quiz and the end card.
import React from 'react';
import {Backdrop, QuoteCard} from '../../../src/components/Cards';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {makeEnd, makeRecap} from '../../../src/components/power/Closing';
import {within} from '../../../src/components/power/kit';
import {easeOut, ramp} from '../../../src/lib/ease';
import {flow, theme, type} from '../../../src/theme';
import {QUIZ, SOUNDBITE} from '../content';

/** One row of the "what the test proved" picture: a name, a load bar and a verdict. */
const ProofRow: React.FC<{y: number; name: string; load: number; fill: number; verdict: string; colour: string; show: number}> = ({y, name, load, fill, verdict, colour, show}) => (
  <div style={{position: 'absolute', left: 150, right: 150, top: y, height: 76, display: 'flex', alignItems: 'center', gap: 26, opacity: show, transform: `translateY(${(1 - show) * 12}px)`}}>
    <div style={{flex: 'none', width: 330, font: `600 ${type.body}px ${theme.fontHead}`, color: theme.ink}}>{name}</div>
    <div style={{flex: 1, height: 30, borderRadius: 8, background: theme.dead, overflow: 'hidden'}}>
      <div style={{width: `${load * fill * 100}%`, height: '100%', background: colour}} />
    </div>
    <div style={{flex: 'none', width: 440, font: `600 ${type.label}px ${theme.fontHead}`, color: colour}}>{verdict}</div>
  </div>
);

// ---------- s33 to s34: the interview line ----------
export const Soundbite: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t34 = clock.at('s34');
  const a = easeOut(ramp(t, within(clock, 's34', 0.08), within(clock, 's34', 0.08) + 0.6));
  const b = easeOut(ramp(t, within(clock, 's34', 0.55), within(clock, 's34', 0.55) + 0.8));
  return (
    <Backdrop>
      <div style={{position: 'absolute', left: 150, top: 128, font: `600 ${type.small}px ${theme.fontHead}`, letterSpacing: '0.1em', textTransform: 'uppercase', color: theme.mute, opacity: a}}>Load on the engine during the test</div>
      <ProofRow y={176} name="Starts, then idles" load={0.06} fill={a} verdict="It starts. Nothing more." colour={theme.mute} show={a} />
      <ProofRow y={266} name="Carries load" load={0.82} fill={b} verdict="Fuel, cooling, load sharing" colour={flow.g} show={b} />
      <QuoteCard show={ramp(t, 0.2, 0.7)} textShow={ramp(t, t34 + 0.1, t34 + 0.7)} eyebrow="One line to keep for an interview" y={430}>
        A generator that starts is <span style={{color: theme.mute}}>not proven</span>. A generator that <span style={{color: flow.g}}>carries load</span> is.
      </QuoteCard>
    </Backdrop>
  );
};

// ---------- s35 to s40: three questions; s41: what's next ----------
export const Recap = makeRecap(QUIZ, ['s35', 's37', 's39'], ['s36', 's38', 's40']);
export const End = makeEnd(SOUNDBITE);
