// Ops track: a timeline of steps with one lane under it, drawn like the pilot's outage Timeline
// (components/Sequence.tsx) so the two read as one family. The differences: the lane can say
// anything ("Chiller redundancy", "What protects side A"), lane colours can be any CSS colour as
// well as a flow key, and the footnote is a prop, because these timelines carry example clock
// times and step names, not typical timer values.
import React from 'react';
import {clamp, easeOut} from '../../lib/ease';
import {flow, theme, type, type FlowKey} from '../../theme';

/** Height of the panel. Its top edge is 14 px above `y`. */
export const STEP_TIMELINE_H = 214;

export type StepEvent = {
  /** Small label above the axis: a clock time, "Step 2", "Hold". */
  when: string;
  /** What happens. Keep it short: it must fit one line in its column. */
  label: string;
  /** Draw the `when` label in amber (a hold point, or a typical value). */
  amber?: boolean;
  /** What the lane shows from this event on. `c` is a flow key or a CSS colour. */
  lane?: {c: FlowKey | string; text: string};
};

const col = (c: string) => (flow as Record<string, string>)[c] || c;

/**
 * `now` is the index of the current event; fractions move the marker between events, and a
 * value below 0 parks it in the lead-in before the first event.
 */
export const StepTimeline: React.FC<{
  events: StepEvent[];
  now: number;
  /** What the lane shows before the first event. */
  before: {c: FlowKey | string; text: string};
  x?: number;
  y: number;
  width?: number;
  show?: number;
  laneLabel: string;
  /** Amber footnote beside the lane label. */
  note?: string;
}> = ({events, now, before, x = 60, y, width = 1800, show = 1, laneLabel, note}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const n = events.length;
  const lead = 110;
  const step = (width - lead) / n;
  const ex = (i: number) => x + lead + step * (i + 0.5);
  const axisY = y + 54;
  const laneY = axisY + 62;
  const marker = now < 0 ? x + lead * 0.5 + (ex(0) - (x + lead * 0.5)) * clamp(now + 1) : ex(Math.min(n - 1, Math.floor(now))) + (now % 1) * step * (Math.floor(now) < n - 1 ? 1 : 0.45);
  const runs: Array<{a: number; b: number; c: string; text: string}> = [];
  let cur = {a: x, c: before.c as string, text: before.text};
  events.forEach((e, i) => {
    if (e.lane) {
      runs.push({a: cur.a, b: ex(i), c: cur.c, text: cur.text});
      cur = {a: ex(i), c: e.lane.c, text: e.lane.text};
    }
  });
  runs.push({a: cur.a, b: x + width, c: cur.c, text: cur.text});
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', opacity: s, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: x - 24, top: y - 14, width: width + 48, height: STEP_TIMELINE_H, borderRadius: 14, background: 'rgba(11, 16, 22, 0.92)', border: `1px solid ${theme.rule}`}} />
      <svg style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <line x1={x} y1={axisY} x2={x + width} y2={axisY} stroke={theme.dead} strokeWidth={4} strokeLinecap="round" />
        <line x1={x} y1={axisY} x2={Math.max(x, Math.min(x + width, marker))} y2={axisY} stroke={theme.ink} strokeWidth={4} strokeLinecap="round" />
        {events.map((e, i) => {
          const reached = now >= i;
          const active = Math.floor(now) === i;
          return <circle key={i} cx={ex(i)} cy={axisY} r={active ? 14 : 10} fill={reached ? (active ? theme.ink : theme.mute) : theme.bg} stroke={reached ? theme.ink : theme.dead} strokeWidth={3} />;
        })}
        <path d={`M${marker} ${axisY - 16} l-9 -12 h18 z`} fill={theme.warn} />
        {runs.map((r, i) => {
          const b = Math.min(r.b, marker);
          return (
            <g key={i}>
              <rect x={r.a} y={laneY} width={Math.max(0, r.b - r.a - 4)} height={38} rx={8} fill={col(r.c)} opacity={0.14} />
              {b > r.a ? <rect x={r.a} y={laneY} width={Math.max(0, b - r.a - (b < r.b ? 0 : 4))} height={38} rx={8} fill={col(r.c)} opacity={0.92} /> : null}
            </g>
          );
        })}
      </svg>
      {events.map((e, i) => {
        const reached = now >= i;
        const active = Math.floor(now) === i;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: ex(i), top: y - 8, transform: 'translateX(-50%)', width: step - 6, textAlign: 'center', font: `600 ${type.small}px/1.1 ${theme.fontHead}`, color: e.amber ? theme.warn : reached ? theme.ink : theme.mute, opacity: reached ? 1 : 0.7, whiteSpace: 'nowrap'}}>{e.when}</div>
            <div style={{position: 'absolute', left: ex(i), top: axisY + 17, transform: 'translateX(-50%)', width: step - 6, textAlign: 'center', font: `${active ? 700 : 500} ${type.small}px/1.12 ${theme.fontHead}`, color: active ? '#fff' : reached ? theme.ink : theme.mute, whiteSpace: 'nowrap'}}>{e.label}</div>
          </React.Fragment>
        );
      })}
      {runs.map((r, i) => {
        const started = marker > r.a + 30;
        const w = r.b - r.a;
        if (w < 150) return null;
        return (
          <div key={i} style={{position: 'absolute', left: r.a + 14, top: laneY, height: 38, width: w - 28, display: 'flex', alignItems: 'center', font: `700 ${type.small}px ${theme.fontHead}`, color: started ? '#0b1016' : theme.mute, whiteSpace: 'nowrap', overflow: 'hidden'}}>{r.text}</div>
        );
      })}
      <div style={{position: 'absolute', left: x, top: laneY + 44, font: `500 23px/1.2 ${theme.fontBody}`, color: theme.mute}}>
        {laneLabel}
        {note ? <span style={{marginLeft: 22, color: theme.warn}}>{note}</span> : null}
      </div>
    </div>
  );
};
