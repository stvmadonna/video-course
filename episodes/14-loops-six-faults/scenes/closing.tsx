// Episode 14, closing scenes: the one line to remember, the recap quiz, and the end of the
// series. There is no next episode, so the last card lists all fourteen instead of naming one.
import React from 'react';
import {Backdrop, QuoteCard, RecapQuiz} from '../../../src/components/Cards';
import {SERIES, type SceneProps} from '../../../src/components/EpisodeShell';
import {easeOut, lerp, ramp} from '../../../src/lib/ease';
import {flow, theme, type} from '../../../src/theme';
import {FOOTER, QUIZ, SOUNDBITE, TRACKS} from '../content';

// ---------- s32 to s33: the interview line ----------
const ORDER = [
  {name: 'Sensor', how: 'a calibrated reference beside it'},
  {name: 'Actuator', how: 'command against feedback'},
  {name: 'Logic', how: 'the priority array, and what changed'},
];

export const Soundbite: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t33 = clock.at('s33');
  const u = (f: number) => lerp(t33, clock.end('s33'), f);
  const lit = [u(0.08), u(0.32), u(0.52)];
  return (
    <Backdrop>
      {ORDER.map((o, i) => {
        const on = ramp(t, lit[i], lit[i] + 0.3);
        return (
          <div key={o.name} style={{position: 'absolute', left: 150 + i * 550, top: 150, width: 520, height: 176, boxSizing: 'border-box', padding: '18px 26px 0 118px', borderRadius: 14, background: 'rgba(11, 16, 22, 0.93)', border: `${on > 0.5 ? 3 : 1.5}px solid ${on > 0.5 ? theme.ok : theme.rule}`, opacity: ramp(t, 0.2 + i * 0.2, 0.7 + i * 0.2)}}>
            <div style={{position: 'absolute', left: 26, top: 26, width: 70, height: 70, borderRadius: 99, background: on > 0.5 ? theme.ok : theme.dead, color: '#0b1016', font: `700 44px ${theme.fontHead}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
            <div style={{font: `700 ${type.h3}px/1.1 ${theme.fontHead}`, color: theme.ink}}>{o.name}</div>
            <div style={{marginTop: 10, font: `500 ${type.small}px/1.25 ${theme.fontBody}`, color: theme.mute}}>{o.how}</div>
          </div>
        );
      })}
      <QuoteCard show={ramp(t, 0.2, 0.7)} textShow={ramp(t, t33 + 0.1, t33 + 0.7)} eyebrow="One line to keep for an interview" y={424}>
        {SOUNDBITE}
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

// ---------- s40 to s41: the end of the series ----------
const COL = {x: 100, w: 415, gap: 20, y: 262};

export const SeriesEnd: React.FC<SceneProps> = ({clock, timings}) => {
  const t = clock.t;
  const t41 = clock.at('s41');
  const a = (d: number) => easeOut(ramp(t, d, d + 0.5));
  const total = SERIES.episodes;
  // each title lights in turn while the fourteen are counted, each track as it is named
  const lightAt = (n: number) => lerp(0.9, clock.end('s40') - 0.2, (n - 1) / (total - 1));
  const trackAt = (i: number) => lerp(t41, clock.end('s41'), [0.0, 0.1, 0.2, 0.36][i]);
  const tLine = lerp(t41, clock.end('s41'), 0.48);
  const tPath = lerp(clock.at('s40'), clock.end('s40'), 0.62);
  return (
    <Backdrop>
      <div style={{position: 'absolute', left: COL.x, top: 104, font: `600 ${type.label}px ${theme.fontHead}`, letterSpacing: '0.12em', textTransform: 'uppercase', color: theme.mute, opacity: a(0)}}>{SERIES.title}</div>
      <div style={{position: 'absolute', left: COL.x, top: 144, font: `700 ${type.h2}px/1.1 ${theme.fontHead}`, color: theme.ink, opacity: a(0.2), transform: `translateY(${(1 - a(0.2)) * 14}px)`}}>End of the series</div>
      <div style={{position: 'absolute', right: COL.x, top: 176, font: `600 ${type.label}px ${theme.fontHead}`, color: theme.a, opacity: a(0.5)}}>
        {total} episodes · {TRACKS.length} tracks
      </div>
      {TRACKS.map((tr, ci) => {
        const x = COL.x + ci * (COL.w + COL.gap);
        const named = ramp(t, trackAt(ci), trackAt(ci) + 0.3);
        return (
          <div key={tr.name} style={{position: 'absolute', left: x, top: COL.y, width: COL.w, opacity: a(0.5 + ci * 0.1)}}>
            <div style={{paddingBottom: 6, borderBottom: `3px solid ${named > 0.5 ? theme.a : theme.rule}`, font: `700 ${type.label}px ${theme.fontHead}`, letterSpacing: '0.08em', textTransform: 'uppercase', color: named > 0.5 ? theme.a : theme.mute}}>{tr.name}</div>
            {tr.episodes.map(([n, title]) => {
              const on = ramp(t, lightAt(n), lightAt(n) + 0.3);
              const last = n === timings.episodeNumber;
              return (
                <div key={n} style={{marginTop: 8, display: 'flex', alignItems: 'center', gap: 12, minHeight: 54, boxSizing: 'border-box', padding: '6px 12px 8px 8px', borderRadius: 10, background: last && on > 0.5 ? 'rgba(28, 39, 51, 0.98)' : 'rgba(17, 24, 32, 0.9)', border: `${last && on > 0.5 ? 2.5 : 1}px solid ${last && on > 0.5 ? theme.ok : theme.rule}`, opacity: 0.35 + 0.65 * on}}>
                  <span style={{flex: 'none', width: 40, height: 40, borderRadius: 99, background: on > 0.5 ? (last ? theme.ok : theme.a) : theme.dead, color: '#0b1016', font: `700 24px ${theme.fontHead}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center'}}>{n}</span>
                  <span style={{font: `600 ${type.small}px/1.15 ${theme.fontHead}`, color: theme.ink}}>{title}</span>
                </div>
              );
            })}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: COL.x + COL.w + COL.gap, top: 540, width: 3 * COL.w + 2 * COL.gap, opacity: a(tPath), transform: `translateY(${(1 - a(tPath)) * 12}px)`}}>
        <div style={{font: `600 24px ${theme.fontHead}`, letterSpacing: '0.1em', textTransform: 'uppercase', color: theme.mute}}>The whole path</div>
        <div style={{marginTop: 4, font: `700 ${type.h3}px/1.15 ${theme.fontHead}`, color: theme.ink}}>From the utility line to the control loop.</div>
      </div>
      <div style={{position: 'absolute', left: COL.x, right: COL.x, top: 716, padding: '14px 26px 18px', borderLeft: `8px solid ${flow.g}`, background: 'rgba(11,16,22,.6)', borderRadius: 10, opacity: a(tLine), transform: `translateY(${(1 - a(tLine)) * 12}px)`}}>
        <div style={{display: 'flex', justifyContent: 'space-between', font: `600 24px ${theme.fontHead}`, letterSpacing: '0.1em', textTransform: 'uppercase', color: theme.mute}}>
          <span>From this episode</span>
          <span>Every episode's one line and recap: your revision set</span>
        </div>
        <div style={{marginTop: 6, font: `500 ${type.body + 2}px/1.25 ${theme.fontBody}`, color: theme.ink}}>{SOUNDBITE}</div>
      </div>
      <div style={{position: 'absolute', left: COL.x, top: 846, font: `500 ${type.small}px ${theme.fontBody}`, color: theme.mute, opacity: a(tLine + 0.4)}}>{FOOTER}</div>
    </Backdrop>
  );
};
