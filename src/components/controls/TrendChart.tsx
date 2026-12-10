// A trend chart whose lines are pure functions of the trend's own time axis, so any frame can
// be drawn on its own: no stored samples, no randomness. `now` is how far the pen has got; the
// part of each line after it is not drawn. Panes stack, so a temperature and a valve position
// can share one time axis without sharing a scale.
import React from 'react';
import {clamp, easeOut} from '../../lib/ease';
import {theme, type} from '../../theme';

export type TrendSeries = {
  label: string;
  colour: string;
  /** Value at trend time x, or null for a gap (a dropout, a point that is offline). */
  fn: (x: number) => number | null;
  /** Which pane it is drawn in. Default 0. */
  pane?: number;
  width?: number;
  /** SVG dash pattern, e.g. "10 8" for a setpoint. */
  dash?: string;
  /** Leave it out of the legend. */
  quiet?: boolean;
};
export type TrendPane = {min: number; max: number; unit?: string; ticks?: number[]; /** Relative height. */ weight?: number; label?: string};
export type TrendMark = {at: number; label?: string; colour?: string; /** Lift the label this many rows, so neighbours do not collide. */ row?: number};

/** Deterministic small wobble, so a healthy value never draws as a ruler-straight line. */
export const wobble = (x: number, amp = 1, seed = 0) => amp * (0.55 * Math.sin(x * 0.83 + seed * 1.7) + 0.3 * Math.sin(x * 2.1 + seed * 0.6) + 0.15 * Math.sin(x * 4.7 + seed * 2.9));
/** Smooth 0..1 step between a and b. */
export const sstep = (x: number, a: number, b: number) => {
  const u = clamp((x - a) / Math.max(1e-6, b - a));
  return u * u * (3 - 2 * u);
};

export const TrendChart: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  /** Time axis. */
  from: number;
  to: number;
  /** The pen: lines are drawn from `from` up to here. Default: all of it. */
  now?: number;
  panes: TrendPane[];
  series: TrendSeries[];
  title?: string;
  marks?: TrendMark[];
  show?: number;
  legend?: boolean;
  /** Small tile: no tick text, thinner frame. */
  compact?: boolean;
  /** Text under the time axis, e.g. "time". */
  timeLabel?: string;
  /** Highlight colour for the frame. */
  accent?: string;
}> = ({x, y, w, h, from, to, now = to, panes, series, title, marks = [], show = 1, legend = true, compact = false, timeLabel, accent}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const padL = compact ? 14 : 86;
  const padR = compact ? 14 : 24;
  const legendItems = legend ? series.filter((q) => !q.quiet) : [];
  const headH = (title ? (compact ? 36 : 46) : 10) + (legendItems.length ? (compact ? 34 : 52) : compact ? 0 : 8);
  const footH = timeLabel ? 34 : 12;
  const plotX = x + padL;
  const plotW = w - padL - padR;
  const plotY = y + headH;
  const plotH = h - headH - footH;
  const gapP = compact ? 8 : 14;
  const totalW = panes.reduce((a, p) => a + (p.weight ?? 1), 0);
  let acc = plotY;
  const paneBox = panes.map((p) => {
    const ph = ((plotH - gapP * (panes.length - 1)) * (p.weight ?? 1)) / totalW;
    const b = {y0: acc, y1: acc + ph};
    acc += ph + gapP;
    return b;
  });
  const X = (tt: number) => plotX + ((tt - from) / (to - from)) * plotW;
  const Y = (v: number, pi: number) => {
    const p = panes[pi];
    const b = paneBox[pi];
    return b.y1 - clamp((v - p.min) / (p.max - p.min), -0.05, 1.05) * (b.y1 - b.y0);
  };
  const end = clamp(now, from, to);
  const stepPx = 3;
  const paths = series.map((q) => {
    const pi = q.pane ?? 0;
    let d = '';
    let pen = false;
    let last: {x: number; y: number} | null = null;
    const n = Math.max(1, Math.ceil(((end - from) / (to - from)) * plotW / stepPx));
    for (let i = 0; i <= n; i++) {
      const tt = from + ((end - from) * i) / n;
      const v = q.fn(tt);
      if (v == null || Number.isNaN(v)) {
        pen = false;
        continue;
      }
      const px = X(tt);
      const py = Y(v, pi);
      d += `${pen ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)} `;
      pen = true;
      last = i === n ? {x: px, y: py} : null;
    }
    return {d, last};
  });
  const tickFont = `500 22px ${theme.fontBody}`;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', opacity: s, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: compact ? 12 : 14, background: 'rgba(11, 16, 22, 0.93)', border: `${accent ? 2.5 : 1.5}px solid ${accent || theme.rule}`}} />
      {title ? <div style={{position: 'absolute', left: x + (compact ? 14 : 22), top: y + (compact ? 6 : 9), width: w - 30, font: `600 ${compact ? type.small : type.label}px/1.15 ${theme.fontHead}`, color: theme.ink, whiteSpace: 'nowrap', overflow: 'hidden'}}>{title}</div> : null}
      {legendItems.length ? (
        <div style={{position: 'absolute', left: x + (compact ? 14 : 22), top: y + (title ? (compact ? 38 : 50) : 8), width: w - 30, display: 'flex', gap: compact ? 14 : 22, font: `500 ${compact ? 22 : 24}px/1.2 ${theme.fontBody}`, color: theme.ink, whiteSpace: 'nowrap'}}>
          {legendItems.map((q, i) => (
            <span key={i} style={{display: 'inline-flex', alignItems: 'center', gap: 8}}>
              <svg width={34} height={12}>
                <line x1={2} y1={6} x2={32} y2={6} stroke={q.colour} strokeWidth={q.width ?? 4} strokeDasharray={q.dash ? '8 6' : undefined} strokeLinecap="round" />
              </svg>
              {q.label}
            </span>
          ))}
        </div>
      ) : null}
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        {panes.map((p, pi) => {
          const b = paneBox[pi];
          return (
            <g key={pi}>
              <rect x={plotX} y={b.y0} width={plotW} height={b.y1 - b.y0} fill="rgba(255,255,255,0.025)" stroke={theme.rule} strokeWidth={1.5} />
              {(p.ticks || []).map((v, k) => (
                <g key={k}>
                  <line x1={plotX} y1={Y(v, pi)} x2={plotX + plotW} y2={Y(v, pi)} stroke={theme.rule} strokeWidth={1} strokeDasharray="4 7" />
                  {compact ? null : (
                    <text x={plotX - 10} y={Y(v, pi) + 8} textAnchor="end" fill={theme.mute} style={{font: tickFont}}>
                      {v}
                      {p.unit || ''}
                    </text>
                  )}
                </g>
              ))}
              {p.label && !compact ? (
                <text x={plotX + 10} y={b.y0 + 26} fill={theme.mute} style={{font: tickFont}}>
                  {p.label}
                </text>
              ) : null}
            </g>
          );
        })}
        {marks.map((m, i) =>
          m.at <= end ? (
            <g key={i}>
              <line x1={X(m.at)} y1={plotY} x2={X(m.at)} y2={plotY + plotH} stroke={m.colour || theme.warn} strokeWidth={2.5} strokeDasharray="7 6" />
              {m.label ? (
                <text x={X(m.at) + (X(m.at) > plotX + plotW * 0.7 ? -8 : 8)} y={plotY + plotH - 10 - (m.row || 0) * 30} textAnchor={X(m.at) > plotX + plotW * 0.7 ? 'end' : 'start'} fill={m.colour || theme.warn} style={{font: `600 22px ${theme.fontHead}`}}>
                  {m.label}
                </text>
              ) : null}
            </g>
          ) : null,
        )}
        {series.map((q, i) => (
          <g key={i}>
            <path d={paths[i].d} fill="none" stroke="#0b1016" strokeOpacity={0.6} strokeWidth={(q.width ?? 4) + 3} strokeLinejoin="round" strokeLinecap="round" />
            <path d={paths[i].d} fill="none" stroke={q.colour} strokeWidth={q.width ?? 4} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={q.dash} />
            {paths[i].last && end < to - 1e-6 ? <circle cx={paths[i].last!.x} cy={paths[i].last!.y} r={compact ? 5 : 7} fill={q.colour} stroke="#0b1016" strokeWidth={2} /> : null}
          </g>
        ))}
        {end < to - 1e-6 && end > from ? <line x1={X(end)} y1={plotY} x2={X(end)} y2={plotY + plotH} stroke={theme.ink} strokeOpacity={0.35} strokeWidth={1.5} /> : null}
      </svg>
      {timeLabel ? <div style={{position: 'absolute', left: plotX, top: y + h - 34, width: plotW, textAlign: 'right', font: tickFont, color: theme.mute}}>{timeLabel}</div> : null}
    </div>
  );
};
