// Episode 10, closing scenes: the one line to remember, the recap quiz and the end card.
import React from 'react';
import {Backdrop, QuoteCard} from '../../../src/components/Cards';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {endScene, recapScene} from '../../../src/components/ops/Closing';
import {StepDot} from '../../../src/components/ops/DocCard';
import {easeOut, ramp} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';
import {QUIZ, SOUNDBITE} from '../content';

// ---------- s33 to s34: the interview line ----------
export const Soundbite: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t34 = clock.at('s34');
  const ring = easeOut(ramp(t, 1.0, 1.6));
  const hope = ramp(t, t34 + 2.6, t34 + 3.1);
  return (
    <Backdrop>
      <div style={{position: 'absolute', left: 150, top: 128, width: 1100, height: 176, boxSizing: 'border-box', borderRadius: 14, background: 'rgba(13, 19, 26, 0.96)', border: `1.5px solid ${theme.rule}`, opacity: ramp(t, 0.2, 0.7)}}>
        <div style={{position: 'absolute', left: 24, top: 20, display: 'flex', alignItems: 'center', gap: 18}}>
          <StepDot n={1} done={0} size={56} />
          <span style={{font: `700 ${type.h3 - 8}px/1.1 ${theme.fontHead}`, color: theme.ink}}>Transfer the UPS to bypass.</span>
        </div>
        <div style={{position: 'absolute', left: 98, top: 100, display: 'flex', alignItems: 'center', gap: 14}}>
          <span style={{font: `700 ${type.small}px ${theme.fontHead}`, letterSpacing: '0.08em', textTransform: 'uppercase', color: theme.scrt}}>Expect</span>
          <span style={{position: 'relative', display: 'inline-block', width: 520, height: 46, boxSizing: 'border-box', borderRadius: 8, border: `2.5px dashed ${theme.dead}`}}>
            <span style={{position: 'absolute', inset: -12, borderRadius: 14, border: `5px solid ${theme.hot}`, opacity: ring, transform: `scale(${1.08 - 0.08 * ring})`}} />
          </span>
          <span style={{marginLeft: 18, font: `700 ${type.label}px ${theme.fontHead}`, color: hope > 0 ? theme.hot : theme.mute, opacity: ramp(t, 1.4, 1.9)}}>{hope > 0 ? 'a hope' : 'left blank'}</span>
        </div>
      </div>
      <QuoteCard show={ramp(t, 0.2, 0.7)} textShow={ramp(t, t34 + 0.1, t34 + 0.7)} eyebrow="One line to keep for an interview" y={360}>
        If a step has no <span style={{color: theme.scrt}}>expected result</span>, it is not a step. It is <span style={{color: theme.hot}}>a hope</span>.
      </QuoteCard>
    </Backdrop>
  );
};

// ---------- s35 to s40: three questions ----------
export const Recap = recapScene(QUIZ, ['s35', 's37', 's39'], ['s36', 's38', 's40']);

// ---------- s41: what's next ----------
export const End = endScene(SOUNDBITE);
