// Episode 13, closing scenes: the one line to remember, the recap quiz and the end card.
import React from 'react';
import {Backdrop, EndCard, QuoteCard, RecapQuiz} from '../../../src/components/Cards';
import {SERIES, type SceneProps} from '../../../src/components/EpisodeShell';
import {ramp} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';
import {FOOTER, PROTO, QUIZ, SOUNDBITE} from '../content';

// ---------- s30 to s31: the interview line ----------
const Tile: React.FC<{x: number; name: string; colour: string; big: string; rest: string; show: number}> = ({x, name, colour, big, rest, show}) => (
  <div style={{position: 'absolute', left: x, top: 130, width: 790, height: 210, boxSizing: 'border-box', padding: '16px 26px 0', borderRadius: 14, background: 'rgba(11, 16, 22, 0.93)', border: `2px solid ${colour}`, opacity: show}}>
    <div style={{font: `700 ${type.label + 2}px ${theme.fontHead}`, color: colour}}>{name}</div>
    <div style={{marginTop: 4, font: `700 78px/1.05 "IBM Plex Mono", ui-monospace, monospace`, color: theme.scrt}}>{big}</div>
    <div style={{marginTop: 6, font: `500 ${type.small}px/1.2 ${theme.fontBody}`, color: theme.mute}}>{rest}</div>
  </div>
);

export const Soundbite: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t31 = clock.at('s31');
  return (
    <Backdrop>
      <Tile x={150} name="Modbus" colour={PROTO.modbus} big="680" rest="a number, and a map to look it up in" show={ramp(t, 0.2, 0.7)} />
      <Tile x={980} name="BACnet" colour={PROTO.bacnet} big="68.0 °F" rest="Supply air temperature · no fault detected" show={ramp(t, 0.5, 1.0)} />
      <QuoteCard show={ramp(t, 0.2, 0.7)} textShow={ramp(t, t31 + 0.1, t31 + 0.7)} eyebrow="One line to keep for an interview" y={424}>
        <span style={{color: PROTO.modbus}}>Modbus</span> tells you a number. <span style={{color: PROTO.bacnet}}>BACnet</span> tells you what the number is. Check the map either way.
      </QuoteCard>
    </Backdrop>
  );
};

// ---------- s32 to s37: three questions ----------
const QUESTIONS = ['s32', 's34', 's36'];
const ANSWERS = ['s33', 's35', 's37'];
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

// ---------- s38: what's next ----------
export const End: React.FC<SceneProps> = ({clock, timings}) => <EndCard t={clock.t} series={SERIES.title} nextEpisode={timings.episodeNumber + 1} nextTitle={timings.next} takeaway={SOUNDBITE} footer={FOOTER} />;
