// Episode 14, "what a tech checks": the order to work in. Four questions, asked one at a time,
// and beside each the faults it catches, drawn as the same small trends the episode has shown.
import React from 'react';
import {Note} from '../../../src/components/Callout';
import {Backdrop} from '../../../src/components/Cards';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {PathStrip} from '../../../src/components/Sequence';
import {lerp, ramp} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';
import {STEP_STOPS, STEPS} from '../content';
import {MiniTrend} from './parts';

const LEFT = {x: 60, w: 1130, y: 244, h: 132, gap: 8};
const RIGHT = {x: 1230, w: 630, y: 288};

export const Order: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const starts = STEPS.map((s) => clock.at(s.seg));
  let cur = 0;
  starts.forEach((s, i) => {
    if (t >= s - 0.15) cur = i;
  });
  const local = t - starts[cur];
  const next = cur + 1 < starts.length ? starts[cur + 1] : clock.dur + 1;
  const fade = Math.min(ramp(local, 0.1, 0.5), 1 - ramp(t, next - 0.45, next - 0.15));
  const step = STEPS[cur];
  const tiles = step.catches;
  const th = tiles.length > 1 ? 236 : 300;
  const tNote = lerp(starts[3], clock.end('s31'), 0.55);
  return (
    <Backdrop>
      <PathStrip stops={STEP_STOPS} active={cur} lit={cur + 1} t={t} y={92} mode="full" c="a" />
      {STEPS.map((s, i) => {
        const active = i === cur;
        const done = i < cur;
        return (
          <div key={s.seg} style={{position: 'absolute', left: LEFT.x, top: LEFT.y + i * (LEFT.h + LEFT.gap), width: LEFT.w, height: LEFT.h, boxSizing: 'border-box', padding: '12px 24px 0 92px', borderRadius: 14, background: active ? 'rgba(28, 39, 51, 0.98)' : 'rgba(17, 24, 32, 0.92)', border: `${active ? 2.5 : 1.5}px solid ${active ? theme.a : theme.rule}`, opacity: ramp(t, 0.2 + i * 0.15, 0.6 + i * 0.15) * (active || done ? 1 : 0.4)}}>
            <div style={{position: 'absolute', left: 22, top: 20, width: 50, height: 50, borderRadius: 99, background: done ? theme.ok : active ? theme.a : theme.dead, color: '#0b1016', font: `700 30px ${theme.fontHead}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{done ? '✓' : i + 1}</div>
            <div style={{font: `700 ${type.label + 4}px/1.1 ${theme.fontHead}`, color: theme.ink}}>{s.q}</div>
            <div style={{marginTop: 6, font: `500 ${type.small}px/1.25 ${theme.fontBody}`, color: active || done ? theme.ink : theme.mute, opacity: active || done ? 1 : 0}}>{s.do}</div>
          </div>
        );
      })}
      <div style={{opacity: fade}}>
        <div style={{position: 'absolute', left: RIGHT.x, top: RIGHT.y - 44, font: `600 24px ${theme.fontHead}`, letterSpacing: '0.1em', textTransform: 'uppercase', color: theme.mute}}>This question catches</div>
        {tiles.map((fi, k) => (
          <MiniTrend key={`${cur}-${fi}`} i={fi} x={RIGHT.x} y={RIGHT.y + k * (th + 18)} w={RIGHT.w} h={th} pen={ramp(local, 0.5 + k * 0.5, 2.8 + k * 0.5)} accent={theme.a} />
        ))}
      </div>
      <Note x={LEFT.x} y={806} maxWidth={1130} tone="hot" text="Any test on live equipment: by the site's procedure, by qualified people." show={ramp(t, tNote, tNote + 0.6)} />
    </Backdrop>
  );
};
