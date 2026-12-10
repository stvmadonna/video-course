// Full-frame cards: title, end, recap quiz and quote. Plain 2D, so they render fast.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, easeOut, ramp} from '../lib/ease';
import {flow, theme, type} from '../theme';

const Backdrop: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: `radial-gradient(120% 95% at 50% 18%, ${theme.st1}, ${theme.st2})`}}>{children}</AbsoluteFill>
);

/** A row of dots joined by a moving flow line: the series motif on the title and end cards. */
const FlowMotif: React.FC<{t: number; y: number; n?: number; reveal?: number}> = ({t, y, n = 10, reveal = 1}) => {
  const x0 = 180;
  const x1 = 1740;
  const end = x0 + (x1 - x0) * clamp(reveal);
  return (
    <svg style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={theme.dead} strokeWidth={4} strokeLinecap="round" />
      <line x1={x0} y1={y} x2={end} y2={y} stroke={flow.a} strokeWidth={9} strokeLinecap="round" strokeDasharray="20 36" strokeDashoffset={-((t * 130) % 56)} />
      {Array.from({length: n}, (_, i) => {
        const cx = x0 + ((x1 - x0) * i) / (n - 1);
        const on = cx <= end + 1;
        return <circle key={i} cx={cx} cy={y} r={on ? 13 : 9} fill={on ? flow.a : theme.bg} stroke={on ? '#cfe0ff' : theme.dead} strokeWidth={3} />;
      })}
    </svg>
  );
};

/** Opening card: series line, episode number, title, track and course day. */
export const TitleCard: React.FC<{t: number; dur: number; series: string; episode: number; of: number; title: string; track: string; courseDay?: number | string}> = ({t, dur, series, episode, of, title, track, courseDay}) => {
  const out = 1 - ramp(t, dur - 0.35, dur);
  const a = (d: number) => easeOut(ramp(t, d, d + 0.5));
  return (
    <Backdrop>
      <AbsoluteFill style={{opacity: out}}>
        <div style={{position: 'absolute', left: 180, top: 250, right: 180}}>
          <div style={{opacity: a(0.1), font: `600 ${type.body}px ${theme.fontHead}`, letterSpacing: '0.12em', textTransform: 'uppercase', color: theme.mute}}>{series}</div>
          <div style={{opacity: a(0.3), transform: `translateY(${(1 - a(0.3)) * 18}px)`, marginTop: 34, font: `700 ${type.h1}px/1.04 ${theme.fontHead}`, letterSpacing: '-0.01em', color: theme.ink, textWrap: 'balance'}}>{title}</div>
          <div style={{opacity: a(0.6), marginTop: 40, display: 'flex', gap: 18, alignItems: 'center', font: `600 ${type.body}px ${theme.fontHead}`, color: theme.ink}}>
            <span style={{background: theme.a, color: '#0b1016', borderRadius: 8, padding: '4px 18px 6px'}}>
              Episode {episode} of {of}
            </span>
            <span style={{border: `1.5px solid ${theme.rule}`, borderRadius: 8, padding: '3px 18px 5px', color: theme.ink}}>{track}</span>
            {courseDay != null ? <span style={{color: theme.mute, fontWeight: 500, fontFamily: theme.fontBody}}>Goes with course {typeof courseDay === 'string' && /\band\b|,|\bto\b/.test(courseDay) ? 'days' : 'day'} {courseDay}</span> : null}
          </div>
        </div>
        <FlowMotif t={t} y={800} reveal={ramp(t, 0.5, Math.min(dur - 0.4, 3.2))} />
      </AbsoluteFill>
    </Backdrop>
  );
};

/** Closing card: what comes next, and one line to take away. */
export const EndCard: React.FC<{t: number; series: string; nextEpisode: number; nextTitle: string; takeaway?: string; footer?: string}> = ({t, series, nextEpisode, nextTitle, takeaway, footer}) => {
  const a = (d: number) => easeOut(ramp(t, d, d + 0.5));
  return (
    <Backdrop>
      <div style={{position: 'absolute', left: 180, top: 150, right: 180}}>
        <div style={{opacity: a(0), font: `600 ${type.body}px ${theme.fontHead}`, letterSpacing: '0.12em', textTransform: 'uppercase', color: theme.mute}}>{series}</div>
        <div style={{opacity: a(0.2), marginTop: 46, font: `600 ${type.h3}px ${theme.fontHead}`, color: theme.a}}>Next · Episode {nextEpisode}</div>
        <div style={{opacity: a(0.35), transform: `translateY(${(1 - a(0.35)) * 18}px)`, marginTop: 8, font: `700 ${type.h1}px/1.04 ${theme.fontHead}`, color: theme.ink}}>{nextTitle}</div>
        {takeaway ? (
          <div style={{opacity: a(0.9), marginTop: 60, padding: '20px 28px 24px', borderLeft: `8px solid ${flow.g}`, background: 'rgba(11,16,22,.6)', borderRadius: 10, maxWidth: 1400}}>
            <div style={{font: `600 ${type.small}px ${theme.fontHead}`, letterSpacing: '0.1em', textTransform: 'uppercase', color: theme.mute}}>From this episode</div>
            <div style={{marginTop: 8, font: `500 ${type.body + 4}px/1.3 ${theme.fontBody}`, color: theme.ink}}>{takeaway}</div>
          </div>
        ) : null}
      </div>
      <FlowMotif t={t} y={812} />
      {footer ? <div style={{position: 'absolute', left: 180, top: 846, font: `500 ${type.small}px ${theme.fontBody}`, color: theme.mute, opacity: a(1.2)}}>{footer}</div> : null}
    </Backdrop>
  );
};

export type QuizItem = {q: string; a: string};

/**
 * Recap quiz. `asked` is how many questions are on screen; `answered` is how many answers have
 * been revealed (fractions animate the newest one in). Earlier questions stay visible, so the
 * finished card doubles as the summary.
 */
export const RecapQuiz: React.FC<{items: QuizItem[]; asked: number; answered: number; title?: string; countdown?: number}> = ({items, asked, answered, title = 'Recap', countdown}) => {
  const current = Math.min(items.length - 1, Math.max(0, Math.ceil(asked) - 1));
  return (
    <Backdrop>
      <div style={{position: 'absolute', left: 170, right: 170, top: 118}}>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 24}}>
          <div style={{font: `700 ${type.h2}px ${theme.fontHead}`, color: theme.ink}}>{title}</div>
          <div style={{font: `600 ${type.body}px ${theme.fontHead}`, color: theme.mute}}>
            Question {current + 1} of {items.length}
          </div>
        </div>
        <div style={{marginTop: 26, display: 'flex', flexDirection: 'column', gap: 20}}>
          {items.map((it, i) => {
            const qShow = easeOut(clamp(asked - i));
            const aShow = easeOut(clamp(answered - i));
            const active = i === current;
            const thinking = active && aShow <= 0 && qShow >= 1;
            return (
              <div key={i} style={{opacity: qShow * (active || aShow > 0 ? 1 : 0.6), transform: `translateY(${(1 - qShow) * 16}px)`, display: 'flex', gap: 26, padding: '22px 30px 24px', borderRadius: 14, background: active ? 'rgba(21, 30, 39, 0.96)' : 'rgba(21, 30, 39, 0.7)', border: `1.5px solid ${active ? theme.a : theme.rule}`}}>
                <div style={{flex: 'none', width: 64, height: 64, borderRadius: 99, background: aShow >= 1 ? theme.ok : active ? theme.a : theme.dead, color: '#0b1016', font: `700 ${type.body + 2}px ${theme.fontHead}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
                <div style={{flex: 1}}>
                  <div style={{font: `600 ${type.h3 - 4}px/1.18 ${theme.fontHead}`, color: theme.ink}}>{it.q}</div>
                  <div style={{marginTop: 10, minHeight: 50, font: `500 ${type.body + 2}px/1.25 ${theme.fontBody}`, color: theme.ok, opacity: aShow, transform: `translateX(${(1 - aShow) * -14}px)`}}>{it.a}</div>
                  {thinking ? (
                    <div style={{position: 'relative', marginTop: -50, height: 50, display: 'flex', alignItems: 'center', gap: 14, font: `500 ${type.small}px ${theme.fontBody}`, color: theme.mute}}>
                      <span>Say it out loud first</span>
                      {countdown != null ? (
                        <span style={{display: 'inline-block', width: 220, height: 8, borderRadius: 4, background: theme.dead, overflow: 'hidden'}}>
                          <span style={{display: 'block', width: `${clamp(countdown) * 100}%`, height: '100%', background: theme.a}} />
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Backdrop>
  );
};

/**
 * One sentence worth memorising, set large. `show` brings in the card and its eyebrow line;
 * `textShow` (default: the same) brings in the sentence, so the eyebrow can lead.
 */
export const QuoteCard: React.FC<{show: number; textShow?: number; eyebrow: string; children: React.ReactNode; y?: number}> = ({show, textShow, eyebrow, children, y = 300}) => {
  const s = easeOut(clamp(show));
  const ts = easeOut(clamp(textShow ?? show));
  return (
    <div style={{position: 'absolute', left: 150, right: 150, top: y, opacity: s}}>
      <div style={{font: `600 ${type.body}px ${theme.fontHead}`, letterSpacing: '0.12em', textTransform: 'uppercase', color: theme.mute}}>{eyebrow}</div>
      <div style={{marginTop: 22, paddingLeft: 34, borderLeft: `10px solid ${flow.g}`, font: `600 ${type.h2 + 4}px/1.16 ${theme.fontHead}`, color: theme.ink, textWrap: 'balance', opacity: ts, transform: `translateY(${(1 - ts) * 18}px)`}}>{children}</div>
    </div>
  );
};

export {Backdrop};
