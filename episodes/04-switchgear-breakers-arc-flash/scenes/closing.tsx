// Episode 4, closing scenes: the one line to remember, the recap quiz and the end card.
import React from 'react';
import {Backdrop, QuoteCard} from '../../../src/components/Cards';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {makeEnd, makeRecap} from '../../../src/components/power/Closing';
import {within} from '../../../src/components/power/kit';
import {easeOut, ramp} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';
import {QUIZ, SOUNDBITE} from '../content';

/** One of the two things you can look at: what it shows, and what that is worth. */
const Evidence: React.FC<{x: number; head: string; reading: string; verdict: string; colour: string; show: number}> = ({x, head, reading, verdict, colour, show}) => (
  <div style={{position: 'absolute', left: x, top: 124, width: 780, height: 250, boxSizing: 'border-box', padding: '20px 28px', borderRadius: 14, background: 'rgba(11, 16, 22, 0.94)', border: `2px solid ${colour}`, opacity: show, transform: `translateY(${(1 - show) * 12}px)`}}>
    <div style={{font: `600 ${type.label}px/1.1 ${theme.fontHead}`, color: theme.mute}}>{head}</div>
    <div style={{marginTop: 14, height: 84, borderRadius: 8, background: theme.scr, border: `1px solid ${theme.rule}`, display: 'flex', alignItems: 'center', justifyContent: 'center', font: `700 ${type.h2 - 8}px/1 ${theme.fontHead}`, color: theme.scrt}}>{reading}</div>
    <div style={{marginTop: 16, font: `700 ${type.body}px/1.1 ${theme.fontHead}`, color: colour}}>{verdict}</div>
  </div>
);

// ---------- s30 to s31: the interview line ----------
export const Soundbite: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t31 = clock.at('s31');
  const a = easeOut(ramp(t, within(clock, 's31', 0.3), within(clock, 's31', 0.3) + 0.6));
  const b = easeOut(ramp(t, within(clock, 's31', 0.02), within(clock, 's31', 0.02) + 0.6));
  return (
    <Backdrop>
      <Evidence x={150} head="The flag on the breaker" reading="OPEN" verdict="A claim" colour={theme.mute} show={a} />
      <Evidence x={990} head="A meter, proven before and after" reading="0 V" verdict="The proof" colour={theme.ok} show={b} />
      <QuoteCard show={ramp(t, 0.2, 0.7)} textShow={ramp(t, t31 + 0.1, t31 + 0.7)} eyebrow="One line to keep for an interview" y={450}>
        <span style={{color: theme.ok}}>Test before touch.</span> A breaker that says open has <span style={{color: theme.hot}}>not proved</span> the bus is dead.
      </QuoteCard>
    </Backdrop>
  );
};

// ---------- s32 to s37: three questions; s38: what's next ----------
export const Recap = makeRecap(QUIZ, ['s32', 's34', 's36'], ['s33', 's35', 's37']);
export const End = makeEnd(SOUNDBITE);
