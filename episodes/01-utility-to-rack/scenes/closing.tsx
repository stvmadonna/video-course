// Episode 1, closing scenes: the one line to remember, the recap quiz and the end card.
import React from 'react';
import {Backdrop, EndCard, QuoteCard, RecapQuiz} from '../../../src/components/Cards';
import {SERIES, type SceneProps} from '../../../src/components/EpisodeShell';
import {PathStrip} from '../../../src/components/Sequence';
import {easeOut, lerp, ramp} from '../../../src/lib/ease';
import {flow, theme, type} from '../../../src/theme';
import {QUIZ, SOUNDBITE, STOPS, TRANSFER_STOP} from '../content';

// ---------- s35 to s36: the interview line ----------
export const Soundbite: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t36 = clock.at('s36');
  const e36 = clock.end('s36');
  const Y = 196;
  // the strip's geometry (PathStrip defaults: x 60, width 1800)
  const step = 1800 / STOPS.length;
  const cx = (i: number) => 60 + step * (i + 0.5);
  const shade = easeOut(ramp(t, lerp(t36, e36, 0.22), lerp(t36, e36, 0.22) + 0.7));
  const gap = easeOut(ramp(t, lerp(t36, e36, 0.68), lerp(t36, e36, 0.68) + 0.6));
  const UPS = 5;
  const bandX = cx(TRANSFER_STOP) - 82;
  return (
    <Backdrop>
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <rect x={bandX} y={Y - 22} width={(1852 - bandX) * shade} height={152} rx={14} fill={flow.g} fillOpacity={0.13} stroke={flow.g} strokeWidth={2.5} opacity={shade} />
        <rect x={cx(UPS) - 84} y={Y - 12} width={168} height={132} rx={12} fill={flow.s} fillOpacity={0.2} stroke={flow.s} strokeWidth={3} opacity={gap} />
        <path d={`M${cx(UPS)} ${Y + 120} V${Y + 150}`} stroke={flow.s} strokeWidth={3} opacity={gap} />
      </svg>
      <div style={{position: 'absolute', left: bandX + 4, top: Y - 66, font: `600 ${type.label}px ${theme.fontHead}`, color: flow.g, opacity: shade}}>Generator backup: everything from the transfer point on</div>
      <div style={{position: 'absolute', left: cx(UPS), top: Y + 152, transform: 'translateX(-50%)', font: `600 ${type.label}px ${theme.fontHead}`, color: '#c4b1ff', opacity: gap, whiteSpace: 'nowrap'}}>The UPS covers the gap</div>
      <PathStrip stops={STOPS} active={TRANSFER_STOP} lit={STOPS.length} t={t} y={Y} mode="full" ring={TRANSFER_STOP} />
      <QuoteCard show={ramp(t, 0.2, 0.7)} textShow={ramp(t, t36 + 0.1, t36 + 0.7)} eyebrow="One line to keep for an interview" y={452}>
        Everything downstream of the transfer point gets <span style={{color: flow.g}}>generator backup</span>, and the <span style={{color: '#c4b1ff'}}>UPS covers the gap</span>.
      </QuoteCard>
    </Backdrop>
  );
};

// ---------- s37 to s42: three questions ----------
const QUESTIONS = ['s37', 's39', 's41'];
const ANSWERS = ['s38', 's40', 's42'];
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

// ---------- s43: what's next ----------
export const End: React.FC<SceneProps> = ({clock, timings}) => (
  <EndCard t={clock.t} series={SERIES.title} nextEpisode={timings.episodeNumber + 1} nextTitle={timings.next} takeaway={SOUNDBITE} footer={`Episode ${timings.episodeNumber} of ${SERIES.episodes} · goes with course day ${timings.courseDay}`} />
);
