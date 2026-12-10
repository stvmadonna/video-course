// Episode 12, closing scenes: the one line to remember, the recap quiz and the end card.
import React from 'react';
import {Backdrop, EndCard, QuoteCard, RecapQuiz} from '../../../src/components/Cards';
import {SERIES, type SceneProps} from '../../../src/components/EpisodeShell';
import {PathStrip} from '../../../src/components/Sequence';
import {lerp, ramp} from '../../../src/lib/ease';
import {flow, theme, type} from '../../../src/theme';
import {FOOTER, HOPS, QUIZ, SOUNDBITE} from '../content';

// ---------- s32 to s33: the interview line ----------
export const Soundbite: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t33 = clock.at('s33');
  const e33 = clock.end('s33');
  const Y = 196;
  // the walk starts at the screen end and goes back towards the sensor, one hop at a time
  const walk = ramp(t, lerp(t33, e33, 0.45), e33 + 0.4);
  const active = t < t33 ? 3 : 3 - Math.min(3, Math.floor(walk * 3.999));
  return (
    <Backdrop>
      <div style={{position: 'absolute', left: 60, top: 118, font: `600 ${type.body}px ${theme.fontHead}`, color: theme.ink, opacity: ramp(t, 0.2, 0.7)}}>
        A reading's four hops <span style={{color: theme.mute, fontWeight: 500}}>· start where the two numbers disagree, and work back</span>
      </div>
      <PathStrip stops={HOPS} active={active} lit={HOPS.length} t={t} y={Y} mode="full" c="sig" />
      <QuoteCard show={ramp(t, 0.2, 0.7)} textShow={ramp(t, t33 + 0.1, t33 + 0.7)} eyebrow="One line to keep for an interview" y={452}>
        When a screen and a meter disagree, <span style={{color: flow.sig}}>walk the signal one hop at a time</span>.
      </QuoteCard>
    </Backdrop>
  );
};

// ---------- s34 to s39: three questions ----------
const QUESTIONS = ['s34', 's36', 's38'];
const ANSWERS = ['s35', 's37', 's39'];
export const Recap: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const asked = QUESTIONS.reduce((n, id) => n + ramp(t, clock.at(id) - 0.1, clock.at(id) + 0.4), 0);
  const answered = ANSWERS.reduce((n, id) => n + ramp(t, clock.at(id), clock.at(id) + 0.45), 0);
  let countdown: number | undefined;
  QUESTIONS.forEach((q, i) => {
    const a = clock.end(q);
    const b = clock.at(ANSWERS[i]);
    if (t >= a && t < b) countdown = 1 - ramp(t, a, b);
  });
  return <RecapQuiz items={QUIZ} asked={asked} answered={answered} countdown={countdown} />;
};

// ---------- s40: what's next ----------
export const End: React.FC<SceneProps> = ({clock, timings}) => <EndCard t={clock.t} series={SERIES.title} nextEpisode={timings.episodeNumber + 1} nextTitle={timings.next} takeaway={SOUNDBITE} footer={FOOTER} />;
