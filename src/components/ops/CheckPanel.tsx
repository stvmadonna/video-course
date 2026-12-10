// Ops track: the "what a tech checks" panel, laid out as in the pilot: first the items as large
// tiles in the middle of the frame (intro), then docked on the left as a checklist with a picture
// on the right. The picture goes in CHECK_RECT; a one-line note goes at NOTE_Y.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ramp} from '../../lib/ease';
import type {SceneClock} from '../../lib/timing';
import {theme, type} from '../../theme';
import type {Rect} from '../../three/shots';

export type CheckItem = {
  /** The segment in which this item is talked about. */
  seg: string;
  title: string;
  why: string;
};

export const PANEL_W = 600;
export const NOTE_Y = 806;
/** Where the picture goes beside the docked checklist: right of the panel, above the note line. */
export const CHECK_RECT: Rect = {x0: PANEL_W + 70, y0: 120, x1: 1850, y1: 770};

export const CheckList: React.FC<{title: string; items: CheckItem[]; current: number; t: number; intro: boolean}> = ({title, items, current, t, intro}) => (
  <div style={{position: 'absolute', left: intro ? 360 : 44, top: intro ? 150 : 124, width: intro ? 1200 : PANEL_W - 30}}>
    <div style={{font: `700 ${intro ? type.h2 : type.h3}px ${theme.fontHead}`, color: theme.ink}}>{title}</div>
    <div style={{marginTop: intro ? 26 : 18, display: 'flex', flexDirection: 'column', gap: intro ? 18 : 14}}>
      {items.map((c, i) => {
        const active = !intro && i === current;
        const done = !intro && i < current;
        const show = intro ? ramp(t, 1.0 + i * 0.55, 1.5 + i * 0.55) : 1;
        return (
          <div key={i} style={{opacity: show * (intro || active || done ? 1 : 0.5), display: 'flex', gap: 18, alignItems: 'flex-start', padding: intro ? '18px 24px 20px' : '14px 18px 16px', borderRadius: 12, background: active ? 'rgba(28, 39, 51, 0.97)' : 'rgba(17, 24, 32, 0.9)', border: `1.5px solid ${active ? theme.a : theme.rule}`}}>
            <div style={{flex: 'none', width: 46, height: 46, borderRadius: 99, background: done ? theme.ok : active ? theme.a : theme.dead, color: '#0b1016', font: `700 28px ${theme.fontHead}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
            <div>
              <div style={{font: `600 ${intro ? type.h3 - 6 : type.label + 2}px/1.15 ${theme.fontHead}`, color: theme.ink}}>{c.title}</div>
              {intro || active ? <div style={{marginTop: 5, font: `500 ${type.small}px/1.25 ${theme.fontBody}`, color: theme.mute}}>{c.why}</div> : null}
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

/** Where the scene is: in the intro, or on item `cur`, `local` seconds into it, with a fade for the picture. */
export function checkState(clock: SceneClock, items: CheckItem[]) {
  const t = clock.t;
  const starts = items.map((c) => clock.at(c.seg));
  const intro = t < starts[0] - 0.15;
  let cur = 0;
  for (let i = 0; i < starts.length; i++) if (t >= starts[i] - 0.15) cur = i;
  const local = t - starts[cur];
  const next = cur + 1 < starts.length ? starts[cur + 1] : clock.dur;
  const fade = intro ? 1 - ramp(t, starts[0] - 0.5, starts[0] - 0.15) : Math.min(ramp(local, -0.15, 0.2), 1 - ramp(t, next - 0.45, next - 0.15));
  return {starts, intro, cur, local, next, fade};
}

/**
 * The whole scene: intro tiles, then the docked list with `picture(cur, local)` beside it.
 * `picture` returns the 3D shot or 2D drawing for item `cur`; it is faded in and out here.
 */
export const CheckScene: React.FC<{clock: SceneClock; title: string; items: CheckItem[]; picture: (cur: number, local: number) => React.ReactNode}> = ({clock, title, items, picture}) => {
  const t = clock.t;
  const {starts, intro, cur, local, fade} = checkState(clock, items);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(120% 95% at 50% 18%, ${theme.st1}, ${theme.st2})`}} />
      {intro ? null : <AbsoluteFill style={{opacity: fade}}>{picture(cur, local)}</AbsoluteFill>}
      <AbsoluteFill style={{opacity: intro ? fade : ramp(t, starts[0] - 0.15, starts[0] + 0.25)}}>
        <CheckList title={title} items={items} current={cur} t={t} intro={intro} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
