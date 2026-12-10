// Ops track: the "unit counter". One panel that counts a system the way a technician does:
// how many units the load needs (N), how many are installed, how many are available right now,
// and what that makes the system (N+1, N, below N). One square per installed unit.
import React from 'react';
import {clamp, easeOut} from '../../lib/ease';
import {flow, theme, type} from '../../theme';

/**
 * What one installed unit is doing:
 * need  carrying load the site needs          spare  ready, not needed
 * a, b  a complete side of a 2N system         out    taken out for planned work
 * fail  failed or tripped
 */
export type UnitMark = 'need' | 'spare' | 'a' | 'b' | 'out' | 'fail';
export type CounterStatus = {text: string; tone: 'ok' | 'warn' | 'hot' | 'plain'};

export const MARK_COLOUR: Record<UnitMark, string> = {need: flow.a, spare: theme.ok, a: flow.a, b: flow.b, out: theme.warn, fail: '#ef4444'};
const TONE = {ok: theme.ok, warn: theme.warn, hot: theme.hot, plain: theme.ink};
const available = (u: UnitMark) => u !== 'out' && u !== 'fail';

/** N+1, N or below N, from the count. */
export function statusOf(units: UnitMark[], need: number): CounterStatus {
  const spare = units.filter(available).length - need;
  if (spare > 0) return {text: `N+${spare}`, tone: 'ok'};
  if (spare === 0) return {text: 'N', tone: 'warn'};
  return {text: 'Below N', tone: 'hot'};
}

/** One unit, as a square. Exported so diagrams can draw the same marks. Sits inside an <svg>. */
export const UnitPip: React.FC<{x: number; y: number; size?: number; mark: UnitMark; label?: string}> = ({x, y, size = 46, mark, label}) => {
  const c = MARK_COLOUR[mark];
  const solid = mark === 'need' || mark === 'a' || mark === 'b';
  const r = size * 0.2;
  return (
    <g>
      <rect x={x} y={y} width={size} height={size} rx={r} fill={solid ? c : mark === 'fail' ? 'rgba(239,68,68,.22)' : mark === 'out' ? 'rgba(245,176,65,.12)' : 'rgba(74,222,128,.14)'} stroke={c} strokeWidth={3} strokeDasharray={mark === 'out' ? '7 5' : undefined} />
      {mark === 'fail' ? <path d={`M${x + size * 0.28} ${y + size * 0.28} L${x + size * 0.72} ${y + size * 0.72} M${x + size * 0.72} ${y + size * 0.28} L${x + size * 0.28} ${y + size * 0.72}`} stroke={c} strokeWidth={4.5} strokeLinecap="round" /> : null}
      {mark === 'out' ? <path d={`M${x + size * 0.26} ${y + size * 0.5} H${x + size * 0.74}`} stroke={c} strokeWidth={4.5} strokeLinecap="round" /> : null}
      {label && mark !== 'fail' && mark !== 'out' ? (
        <text x={x + size / 2} y={y + size * 0.5 + 8} textAnchor="middle" fill={solid ? '#0b1016' : c} style={{font: `700 ${Math.round(size * 0.48)}px ${theme.fontHead}`}}>
          {label}
        </text>
      ) : null}
    </g>
  );
};

/**
 * The counter panel. (x, y) is its top-left corner. `units` has one entry per installed unit.
 * `status` overrides the computed N+1 / N / below N (for "2N", say). `compact` drops the three
 * numbers and keeps the title, the squares and the status, for a row of several counters.
 */
export const UnitCounter: React.FC<{
  x: number;
  y: number;
  w?: number;
  title: string;
  /** One short line under the squares, e.g. "Chiller 2 out for service". */
  sub?: string;
  units: UnitMark[];
  need: number;
  status?: CounterStatus;
  /** Text inside each square (defaults: + on a spare, A and B on sides). */
  labels?: string[];
  compact?: boolean;
  show?: number;
}> = ({x, y, w = 500, title, sub, units, need, status, labels, compact = false, show = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const st = status || statusOf(units, need);
  const size = units.length > 6 ? 38 : 46;
  const gap = 10;
  const avail = units.filter(available).length;
  const stat = (k: string, v: number | string, c: string = theme.ink) => (
    <div style={{flex: 1}}>
      <div style={{font: `500 22px/1.1 ${theme.fontBody}`, color: theme.mute}}>{k}</div>
      <div style={{font: `700 ${type.body + 2}px/1.1 ${theme.fontHead}`, color: c}}>{v}</div>
    </div>
  );
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, opacity: s, transform: `translateY(${(1 - s) * 10}px)`, pointerEvents: 'none'}}>
      <div style={{padding: '14px 20px 16px', borderRadius: 12, background: 'rgba(11, 16, 22, 0.94)', border: `1.5px solid ${theme.rule}`, boxShadow: '0 6px 24px rgba(0,0,0,.35)'}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12}}>
          <div style={{font: `600 ${type.label}px/1.1 ${theme.fontHead}`, color: theme.ink, whiteSpace: 'nowrap'}}>{title}</div>
          <div style={{padding: '2px 14px 4px', borderRadius: 8, border: `2px solid ${TONE[st.tone]}`, color: TONE[st.tone], background: 'rgba(11,16,22,.6)', font: `700 ${type.label}px/1.15 ${theme.fontHead}`, whiteSpace: 'nowrap'}}>{st.text}</div>
        </div>
        <svg width={w - 40} height={size + 6} style={{display: 'block', marginTop: 12}}>
          {units.map((u, i) => (
            <UnitPip key={i} x={2 + i * (size + gap)} y={3} size={size} mark={u} label={labels ? labels[i] : u === 'spare' ? '+' : u === 'a' ? 'A' : u === 'b' ? 'B' : undefined} />
          ))}
        </svg>
        {sub ? <div style={{marginTop: 8, font: `500 ${type.small}px/1.2 ${theme.fontBody}`, color: TONE[st.tone] === theme.ink ? theme.mute : TONE[st.tone]}}>{sub}</div> : null}
        {compact ? null : (
          <div style={{marginTop: 12, paddingTop: 10, borderTop: `1px solid ${theme.rule}`, display: 'flex', gap: 10}}>
            {stat('Load needs', need, flow.a)}
            {stat('Installed', units.length)}
            {stat('Available', avail, avail > need ? theme.ok : avail === need ? theme.warn : theme.hot)}
          </div>
        )}
      </div>
    </div>
  );
};
