// Sequence diagrams: a row of stops along a path (PathStrip) and a timeline of events with a
// lane showing what is carrying the load (Timeline). Both are driven by plain numbers, so the
// same components serve any episode: the power path, a start sequence, a MOP's steps.
import React from 'react';
import {clamp, easeOut} from '../lib/ease';
import {flow, theme, type, type FlowKey} from '../theme';

export type Stop = {label: string; short?: string};

/**
 * Stops along a path, left to right. `active` is the stop being talked about (fractions are
 * allowed while moving between stops); `lit` is how many stops have been drawn so far.
 * `mode="full"` names every stop; `mode="compact"` names only the active one.
 */
export const PathStrip: React.FC<{
  stops: Stop[];
  active: number;
  lit?: number;
  t: number;
  x?: number;
  y: number;
  width?: number;
  mode?: 'full' | 'compact';
  c?: FlowKey;
  opacity?: number;
  /** Index of a stop to ring (for "the transfer point"). */
  ring?: number;
  /** Draw a dark band behind the strip, for use over a 3D picture. */
  backing?: boolean;
}> = ({stops, active, lit = stops.length, t, x = 60, y, width = 1800, mode = 'compact', c = 'a', opacity = 1, ring, backing = false}) => {
  if (opacity <= 0) return null;
  const n = stops.length;
  const step = width / n;
  const cx = (i: number) => x + step * (i + 0.5);
  const lineY = y + 22;
  const colour = flow[c];
  const upTo = clamp(lit / n) * width;
  const dash = 16;
  const gap = 30;
  return (
    <div style={{position: 'absolute', inset: 0, opacity, pointerEvents: 'none'}}>
      {backing ? <div style={{position: 'absolute', left: 0, right: 0, top: 76, height: mode === 'full' ? y + 136 - 76 : y + 104 - 76, background: 'linear-gradient(rgba(9,13,18,.86), rgba(9,13,18,.72))', borderBottom: `1px solid ${theme.rule}`}} /> : null}
      <svg style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <line x1={x + step * 0.5} y1={lineY} x2={x + width - step * 0.5} y2={lineY} stroke={theme.dead} strokeWidth={4} strokeLinecap="round" />
        <line x1={x + step * 0.5} y1={lineY} x2={Math.min(x + width - step * 0.5, x + upTo)} y2={lineY} stroke={colour} strokeOpacity={0.9} strokeWidth={7} strokeLinecap="round" strokeDasharray={`${dash} ${gap}`} strokeDashoffset={-((t * 90) % (dash + gap))} />
        {stops.map((s, i) => {
          const on = i < lit;
          const isActive = Math.round(active) === i;
          const near = clamp(1 - Math.abs(active - i));
          const r = 15 + 7 * near;
          return (
            <g key={i}>
              {ring === i ? <circle cx={cx(i)} cy={lineY} r={r + 9} fill="none" stroke={theme.warn} strokeWidth={3} strokeDasharray="7 6" /> : null}
              <circle cx={cx(i)} cy={lineY} r={r} fill={isActive ? colour : on ? theme.panelHi : theme.bg} stroke={on ? colour : theme.dead} strokeWidth={3} />
              <text x={cx(i)} y={lineY + 8} textAnchor="middle" style={{font: `700 ${isActive ? 24 : 21}px ${theme.fontHead}`}} fill={isActive ? '#fff' : on ? theme.ink : theme.mute}>
                {i + 1}
              </text>
            </g>
          );
        })}
      </svg>
      {stops.map((s, i) => {
        const isActive = Math.round(active) === i;
        const on = i < lit;
        if (mode === 'compact' && !isActive) return null;
        // compact labels can be wider than their stop: keep them on screen at the ends of the strip
        const estW = mode === 'full' ? step - 8 : s.label.length * 15.4 + 34;
        const centre = mode === 'full' ? cx(i) : clamp(cx(i), 24 + estW / 2, 1896 - estW / 2);
        return (
          <div key={i} style={{position: 'absolute', left: centre, top: lineY + 34, transform: 'translateX(-50%)', width: mode === 'full' ? step - 8 : 620, textAlign: 'center'}}>
            <span
              style={{
                display: 'inline-block',
                font: `600 ${mode === 'full' ? type.small : type.label}px/1.12 ${theme.fontHead}`,
                color: isActive ? '#fff' : on ? theme.ink : theme.mute,
                background: isActive && mode === 'compact' ? 'rgba(11,16,22,.93)' : 'transparent',
                border: isActive && mode === 'compact' ? `1.5px solid ${colour}` : 'none',
                borderRadius: 8,
                padding: isActive && mode === 'compact' ? '5px 14px 7px' : 0,
                opacity: on ? 1 : 0.55,
                textWrap: 'balance',
              }}
            >
              {mode === 'full' ? s.short || s.label : s.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/** Height of the timeline's panel. Its top edge is 14 px above `y`. */
export const TIMELINE_H = 214;

export type TimelineEvent = {
  /** Clock label, e.g. "0 s" or "about 10 s". */
  when: string;
  /** What happens. */
  label: string;
  /** The clock label is a typical value, not a site's setting: drawn in amber. */
  typical?: boolean;
  /** What carries the load from this event on (colours the lane). */
  carry?: {c: FlowKey; text: string};
};

/**
 * Event timeline. Events are evenly spaced (the real gaps run from seconds to an hour, so a true
 * scale would squash the interesting part). `now` is the index of the current event; fractions
 * move the marker between events. Under the axis, a lane shows what is carrying the load.
 */
export const Timeline: React.FC<{
  events: TimelineEvent[];
  now: number;
  /** What carries the load before the first event. */
  before: {c: FlowKey; text: string};
  x?: number;
  y: number;
  width?: number;
  show?: number;
  laneLabel?: string;
  /** The amber footnote. The default suits timer values; pass '' for none. */
  note?: string;
}> = ({events, now, before, x = 60, y, width = 1800, show = 1, laneLabel = 'Carrying the servers', note = 'Amber times are typical. The real ones are site settings.'}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const n = events.length;
  const lead = 110; // room before the first event for the "before" state
  const step = (width - lead) / n;
  const ex = (i: number) => x + lead + step * (i + 0.5);
  const axisY = y + 54;
  const laneY = axisY + 62;
  const marker = now < 0 ? x + lead * 0.5 + (ex(0) - (x + lead * 0.5)) * clamp(now + 1) : ex(Math.min(n - 1, Math.floor(now))) + (now % 1) * step * (Math.floor(now) < n - 1 ? 1 : 0.45);
  // lane runs: [startX, endX, carry]
  const runs: Array<{a: number; b: number; c: FlowKey; text: string}> = [];
  let cur = {a: x, c: before.c, text: before.text};
  events.forEach((e, i) => {
    if (e.carry) {
      runs.push({a: cur.a, b: ex(i), c: cur.c, text: cur.text});
      cur = {a: ex(i), c: e.carry.c, text: e.carry.text};
    }
  });
  runs.push({a: cur.a, b: x + width, c: cur.c, text: cur.text});
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', opacity: s, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: x - 24, top: y - 14, width: width + 48, height: TIMELINE_H, borderRadius: 14, background: 'rgba(11, 16, 22, 0.92)', border: `1px solid ${theme.rule}`}} />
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
              <rect x={r.a} y={laneY} width={Math.max(0, r.b - r.a - 4)} height={38} rx={8} fill={flow[r.c]} opacity={0.14} />
              {b > r.a ? <rect x={r.a} y={laneY} width={Math.max(0, b - r.a - (b < r.b ? 0 : 4))} height={38} rx={8} fill={flow[r.c]} opacity={0.92} /> : null}
            </g>
          );
        })}
      </svg>
      {events.map((e, i) => {
        const reached = now >= i;
        const active = Math.floor(now) === i;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: ex(i), top: y - 8, transform: 'translateX(-50%)', width: step - 6, textAlign: 'center', font: `600 ${type.small}px/1.1 ${theme.fontHead}`, color: e.typical ? theme.warn : reached ? theme.ink : theme.mute, opacity: reached ? 1 : 0.7, whiteSpace: 'nowrap'}}>{e.when}</div>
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
