// A small trend panel: one or two readings drawn against time, up to "now". The lines come from
// lists of points, so a frame depends only on its props. Used for a loop temperature rising and
// recovering, a tower's approach creeping up, a rack inlet holding or not.
import React from 'react';
import {clamp, easeInOut, easeOut} from '../../lib/ease';
import {theme, type} from '../../theme';

/** A reading over the scene: [progress 0..1, value] pairs, in order. */
export type TrendSeries = {label: string; colour: string; pts: Array<[number, number]>; dashed?: boolean};

/** Value of a series at progress u: eased between its points, so the line bends, not kinks. */
export function trendAt(pts: Array<[number, number]>, u: number): number {
  if (u <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (u <= pts[i][0]) {
      const f = (u - pts[i - 1][0]) / Math.max(1e-6, pts[i][0] - pts[i - 1][0]);
      return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * easeInOut(f);
    }
  }
  return pts[pts.length - 1][1];
}

export const Trend: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  /** Second line of the heading, in amber: say here that the values are typical or one example. */
  sub?: string;
  series: TrendSeries[];
  /** 0..1: how far along the trend has been drawn. */
  now: number;
  min: number;
  max: number;
  /** Format a value for the "now" label. */
  fmt?: (v: number) => string;
  /** A horizontal limit line. */
  limit?: {v: number; label: string};
  /** Names along the time axis: [progress, text]. */
  ticks?: Array<[number, string]>;
  /** Put the "now" value under its dot instead of above it, for a line that runs close under a limit. */
  labelBelow?: boolean;
  show?: number;
}> = ({x, y, w, h, title, sub, series, now, min, max, fmt = (v) => `${Math.round(v)}°F`, limit, ticks = [], labelBelow = false, show = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const head = sub ? 78 : 50;
  const px0 = x + 22;
  const px1 = x + w - 104;
  const py0 = y + head + 8;
  const py1 = y + h - (ticks.length ? 44 : 18);
  const X = (u: number) => px0 + (px1 - px0) * clamp(u);
  const Y = (v: number) => py1 - (py1 - py0) * clamp((v - min) / (max - min));
  const u1 = clamp(now);
  const N = 72;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: s, transform: `translateY(${(1 - s) * 10}px)`, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 14, background: 'rgba(11, 16, 22, 0.94)', border: `1.5px solid ${theme.rule}`, boxShadow: '0 6px 24px rgba(0,0,0,.35)'}} />
      <div style={{position: 'absolute', left: x + 22, top: y + 12, width: w - 44, font: `600 ${type.small}px/1.15 ${theme.fontHead}`, color: theme.ink, whiteSpace: 'nowrap'}}>{title}</div>
      {sub ? <div style={{position: 'absolute', left: x + 22, top: y + 44, width: w - 44, font: `500 22px/1.15 ${theme.fontBody}`, color: theme.warn, whiteSpace: 'nowrap'}}>{sub}</div> : null}
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <line x1={px0} y1={py1} x2={px1} y2={py1} stroke={theme.dead} strokeWidth={2.5} />
        <line x1={px0} y1={py0} x2={px0} y2={py1} stroke={theme.dead} strokeWidth={2.5} />
        {limit ? (
          <>
            <line x1={px0} y1={Y(limit.v)} x2={px1} y2={Y(limit.v)} stroke={theme.hot} strokeWidth={2.5} strokeDasharray="9 7" />
            <text x={px0 + 10} y={Y(limit.v) - 9} fill={theme.hot} style={{font: `600 22px ${theme.fontHead}`}}>
              {limit.label}
            </text>
          </>
        ) : null}
        {ticks.map(([u, text], i) => (
          <g key={i}>
            <line x1={X(u)} y1={py1} x2={X(u)} y2={py1 + 8} stroke={theme.dead} strokeWidth={2.5} />
            <text x={X(u)} y={py1 + 33} textAnchor={i === 0 ? 'start' : i === ticks.length - 1 ? 'end' : 'middle'} fill={u <= u1 + 0.02 ? theme.ink : theme.mute} style={{font: `500 22px ${theme.fontHead}`}}>
              {text}
            </text>
          </g>
        ))}
        {series.map((se, k) => {
          const last = se.pts[se.pts.length - 1][0];
          const end = Math.min(u1, last);
          if (end <= se.pts[0][0]) return null;
          const d: string[] = [];
          for (let i = 0; i <= N; i++) {
            const u = se.pts[0][0] + ((end - se.pts[0][0]) * i) / N;
            d.push(`${i ? 'L' : 'M'}${X(u).toFixed(1)} ${Y(trendAt(se.pts, u)).toFixed(1)}`);
          }
          const v = trendAt(se.pts, end);
          return (
            <g key={k}>
              <path d={d.join(' ')} fill="none" stroke={se.colour} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={se.dashed ? '4 11' : undefined} />
              <circle cx={X(end)} cy={Y(v)} r={8} fill={se.colour} stroke="#0b1016" strokeWidth={3} />
              <text x={X(end) + 14} y={Y(v) + (labelBelow || k % 2 ? (labelBelow ? 32 : 26) : -8)} fill={se.colour} style={{font: `700 ${type.small}px ${theme.fontHead}`}}>
                {fmt(v)}
              </text>
            </g>
          );
        })}
      </svg>
      {series.length > 1 || series[0].label ? (
        <div style={{position: 'absolute', left: x + 22, top: y + h + 8, display: 'flex', gap: 22, font: `600 22px/1.2 ${theme.fontHead}`, whiteSpace: 'nowrap'}}>
          {series.map((se, k) => (
            <span key={k} style={{color: se.colour, background: 'rgba(11,16,22,.9)', padding: '2px 10px 4px', borderRadius: 6}}>
              {se.label}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
};
