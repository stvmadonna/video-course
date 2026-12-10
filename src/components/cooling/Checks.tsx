// "What a tech checks": the checklist panel on the left and one picture per check on the right,
// laid out the way episode 1 does it. An episode supplies its checks; each check names the
// narration segment it belongs to and draws its own picture from a local clock.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {SceneClock} from '../../lib/timing';
import {ramp} from '../../lib/ease';
import {theme, type} from '../../theme';
import type {Rect} from '../../three/shots';

export const PANEL_W = 600;
/** Where a check's one-line note goes: right of the panel, under the picture, above the captions. */
export const NOTE_X = PANEL_W + 30;
export const NOTE_Y = 806;
/** Where the 3D picture goes beside the checklist: right of the panel, above the note line. */
export const CHECK_RECT: Rect = {x0: PANEL_W + 70, y0: 120, x1: 1850, y1: 770};

export type CheckItem = {
  /** The segment in which this check is spoken. */
  seg: string;
  title: string;
  why: string;
  /** The picture for this check. `local` is seconds since its segment began; `dur` is how long it is on. */
  picture: (local: number, dur: number) => React.ReactNode;
};

const CheckList: React.FC<{items: CheckItem[]; heading: string; current: number; t: number; intro: boolean}> = ({items, heading, current, t, intro}) => {
  const many = items.length > 4;
  return (
    <div style={{position: 'absolute', left: intro ? 360 : 44, top: intro ? (many ? 112 : 150) : 124, width: intro ? 1200 : PANEL_W - 30}}>
      <div style={{font: `700 ${intro ? type.h2 : type.h3}px ${theme.fontHead}`, color: theme.ink}}>{heading}</div>
      <div style={{marginTop: intro ? (many ? 16 : 26) : 18, display: 'flex', flexDirection: 'column', gap: intro ? (many ? 12 : 18) : many ? 10 : 14}}>
        {items.map((c, i) => {
          const active = !intro && i === current;
          const done = !intro && i < current;
          const show = intro ? ramp(t, 0.8 + i * 0.45, 1.3 + i * 0.45) : 1;
          return (
            <div key={i} style={{opacity: show * (intro || active || done ? 1 : 0.5), display: 'flex', gap: 18, alignItems: 'flex-start', padding: intro ? (many ? '12px 24px 14px' : '18px 24px 20px') : many ? '11px 18px 13px' : '14px 18px 16px', borderRadius: 12, background: active ? 'rgba(28, 39, 51, 0.97)' : 'rgba(17, 24, 32, 0.9)', border: `1.5px solid ${active ? theme.a : theme.rule}`}}>
              <div style={{flex: 'none', width: 46, height: 46, borderRadius: 99, background: done ? theme.ok : active ? theme.a : theme.dead, color: '#0b1016', font: `700 28px ${theme.fontHead}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
              <div>
                <div style={{font: `600 ${intro ? type.h3 - (many ? 10 : 6) : type.label + (many ? 0 : 2)}px/1.15 ${theme.fontHead}`, color: theme.ink}}>{c.title}</div>
                {intro || active ? <div style={{marginTop: 5, font: `500 ${type.small}px/1.25 ${theme.fontBody}`, color: theme.mute}}>{c.why}</div> : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * The whole scene. It starts on the segment before the first check (the "so what does a
 * technician check" line), with the list full width; then each check gets its picture.
 */
export const ChecksScene: React.FC<{clock: SceneClock; items: CheckItem[]; heading?: string}> = ({clock, items, heading = 'What a tech checks'}) => {
  const t = clock.t;
  const starts = items.map((c) => clock.at(c.seg));
  const intro = t < starts[0] - 0.15;
  let cur = 0;
  for (let i = 0; i < starts.length; i++) if (t >= starts[i] - 0.15) cur = i;
  const local = t - starts[cur];
  const next = cur + 1 < starts.length ? starts[cur + 1] : clock.dur;
  const fade = intro ? 1 - ramp(t, starts[0] - 0.5, starts[0] - 0.15) : Math.min(ramp(local, -0.15, 0.2), 1 - ramp(t, next - 0.45, next - 0.15));
  return (
    <AbsoluteFill>
      {intro ? null : <AbsoluteFill style={{opacity: fade}}>{items[cur].picture(local, next - starts[cur])}</AbsoluteFill>}
      {intro ? <AbsoluteFill style={{background: `radial-gradient(120% 95% at 50% 18%, ${theme.st1}, ${theme.st2})`, opacity: fade}} /> : null}
      <AbsoluteFill style={{opacity: intro ? fade : ramp(t, starts[0] - 0.15, starts[0] + 0.25)}}>
        {/* a close-up can fill the frame: this keeps the picture from showing through the list */}
        {intro ? null : <div style={{position: 'absolute', left: 0, top: 76, bottom: 0, width: NOTE_X - 4, background: 'linear-gradient(90deg, rgba(13, 19, 26, 0.97) 0%, rgba(13, 19, 26, 0.97) 95%, rgba(13, 19, 26, 0) 100%)'}} />}
        <CheckList items={items} heading={heading} current={cur} t={t} intro={intro} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
