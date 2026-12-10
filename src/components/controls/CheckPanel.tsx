// "What a tech checks": the numbered checklist on the left of the frame, with the picture for
// the current item on the right. Same look and geometry as the pilot's checklist, as a shared
// component for the controls episodes.
import React from 'react';
import {ramp} from '../../lib/ease';
import {theme, type} from '../../theme';
import type {Rect} from '../../three/shots';

export type CheckItem = {seg: string; title: string; why: string};

export const CHECK_PANEL_W = 600;
/** Where a one-line note goes, under the picture. */
export const CHECK_NOTE_Y = 806;
export const CHECK_NOTE_X = CHECK_PANEL_W + 30;
/** Where the picture goes beside the checklist: right of the panel, above the note line. */
export const CHECK_RECT: Rect = {x0: CHECK_PANEL_W + 70, y0: 120, x1: 1850, y1: 770};

/**
 * `intro` shows the whole list, centred and large, before the first item; after that the list
 * sits on the left with the current item open.
 */
export const CheckPanel: React.FC<{
  items: CheckItem[];
  current: number;
  t: number;
  intro: boolean;
  title?: string;
  /** A dark side band behind the list, for a model that has a light wall behind it. */
  backing?: boolean;
}> = ({items, current, t, intro, title = 'What a tech checks', backing = false}) => (
  <>
    {backing && !intro ? <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: CHECK_PANEL_W + 70, background: `linear-gradient(90deg, ${theme.st2} 0, ${theme.st2} ${CHECK_PANEL_W + 24}px, rgba(11, 16, 22, 0) 100%)`}} /> : null}
    <div style={{position: 'absolute', left: intro ? 360 : 44, top: intro ? 150 : 124, width: intro ? 1200 : CHECK_PANEL_W - 30}}>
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
  </>
);

/**
 * The bookkeeping every checklist scene needs: which item is current, the time since it began,
 * and the fade for the picture on the right (in at each item, out just before the next).
 */
export function checkProgress(starts: number[], t: number, dur: number) {
  const intro = t < starts[0] - 0.15;
  let cur = 0;
  for (let i = 0; i < starts.length; i++) if (t >= starts[i] - 0.15) cur = i;
  const local = t - starts[cur];
  const next = cur + 1 < starts.length ? starts[cur + 1] : dur;
  const fade = intro ? 1 - ramp(t, starts[0] - 0.5, starts[0] - 0.15) : Math.min(ramp(local, -0.15, 0.2), 1 - ramp(t, next - 0.45, next - 0.15));
  return {intro, cur, local, next, fade};
}
