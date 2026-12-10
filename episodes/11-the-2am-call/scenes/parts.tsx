// Episode 11, small 2D parts used by several scenes: a trend sparkline, the alarm list, a speech
// bubble, the stabilise / diagnose / fix chips and a log line. All are pure functions of their
// props: no randomness, no clocks.
import React from 'react';
import {clamp, easeOut, lerp} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';
import type {Alarm} from '../content';

const PANEL = 'rgba(13, 19, 26, 0.95)';

/**
 * A trend: one reading against time. `value(u)` gives the height (0 bottom, 1 top) at time u in
 * 0..1; the line is drawn up to `k`. `limit` draws a dashed limit line at that height.
 */
export const Spark: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  value: (u: number) => number;
  k: number;
  colour?: string;
  limit?: {at: number; label: string};
  /** Text beside the last point, e.g. a reading. */
  reading?: string;
  tag?: {text: string; colour: string; show: number};
  example?: boolean;
  show?: number;
}> = ({x, y, w, h, title, value, k, colour = theme.warn, limit, reading, tag, example = true, show = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const px0 = 26;
  const px1 = w - 30;
  const py0 = h - 26;
  const py1 = 84;
  const n = 60;
  const upTo = clamp(k) * (n - 1);
  const X = (u: number) => lerp(px0, px1, u);
  const Y = (v: number) => lerp(py0, py1, clamp(v));
  const pts: string[] = [];
  for (let i = 0; i <= Math.floor(upTo); i++) pts.push(`${X(i / (n - 1)).toFixed(1)},${Y(value(i / (n - 1))).toFixed(1)}`);
  const uEnd = upTo / (n - 1);
  pts.push(`${X(uEnd).toFixed(1)},${Y(value(uEnd)).toFixed(1)}`);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 14, background: PANEL, border: `1.5px solid ${theme.rule}`, opacity: s, transform: `translateY(${(1 - s) * 10}px)`}}>
      <div style={{position: 'absolute', left: 22, top: 12, right: 16, display: 'flex', alignItems: 'center', gap: 10, font: `600 ${type.label}px ${theme.fontHead}`, color: theme.ink, whiteSpace: 'nowrap'}}>
        {title}
        {example ? <span style={{padding: '1px 9px 2px', borderRadius: 6, border: `1.5px solid ${theme.warn}`, color: theme.warn, font: `600 22px/1.2 ${theme.fontHead}`, letterSpacing: '0.06em', textTransform: 'uppercase'}}>example</span> : null}
      </div>
      {tag && tag.show > 0 ? <div style={{position: 'absolute', right: 18, top: 50, padding: '2px 14px 4px', borderRadius: 99, background: tag.colour, color: '#0b1016', font: `700 ${type.small}px ${theme.fontHead}`, opacity: clamp(tag.show)}}>{tag.text}</div> : null}
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={px0} y1={py0} x2={px1} y2={py0} stroke={theme.dead} strokeWidth={3} />
        {limit ? (
          <>
            <line x1={px0} y1={Y(limit.at)} x2={px1} y2={Y(limit.at)} stroke={theme.hot} strokeWidth={3} strokeDasharray="12 9" />
            <text x={px0 + 4} y={Y(limit.at) - 9} fill={theme.hot} style={{font: `600 22px ${theme.fontHead}`}}>
              {limit.label}
            </text>
          </>
        ) : null}
        <polyline points={pts.join(' ')} fill="none" stroke={colour} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={X(uEnd)} cy={Y(value(uEnd))} r={8} fill={colour} stroke="#0b1016" strokeWidth={2} />
        {reading && k > 0.05 ? (
          <text x={Math.min(X(uEnd), px1 - 4)} y={Y(value(uEnd)) + 34} textAnchor="end" fill={theme.ink} style={{font: `700 ${type.small}px ${theme.fontHead}`}}>
            {reading}
          </text>
        ) : null}
      </svg>
    </div>
  );
};

/** The alarm list, oldest first. `shown` rows are revealed; `ring` (0..1) circles the first. */
export const AlarmList: React.FC<{x: number; y: number; w: number; alarms: Alarm[]; shown: number; ring: number; dimRest: number; show?: number}> = ({x, y, w, alarms, shown, ring, dimRest, show = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const rowH = 92;
  const r = clamp(ring);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', borderRadius: 14, background: PANEL, border: `1.5px solid ${theme.rule}`, opacity: s, overflow: 'visible'}}>
      <div style={{padding: '14px 24px 12px', borderBottom: `1.5px solid ${theme.rule}`, display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(28, 39, 51, 0.75)', borderRadius: '14px 14px 0 0'}}>
        <span style={{font: `700 ${type.label}px ${theme.fontHead}`, letterSpacing: '0.1em', textTransform: 'uppercase', color: theme.ink}}>Alarms</span>
        <span style={{font: `500 ${type.small}px ${theme.fontBody}`, color: theme.mute}}>sorted by time, oldest first</span>
        <span style={{marginLeft: 'auto', padding: '1px 10px 2px', borderRadius: 6, border: `1.5px solid ${theme.warn}`, color: theme.warn, font: `600 22px/1.2 ${theme.fontHead}`, letterSpacing: '0.06em', textTransform: 'uppercase'}}>example</span>
      </div>
      {alarms.map((a, i) => {
        const v = easeOut(clamp(shown - i));
        const c = a.sev === 'hot' ? '#ef4444' : theme.warn;
        return (
          <div key={i} style={{position: 'relative', height: rowH, display: 'flex', alignItems: 'center', gap: 22, padding: '0 24px', borderBottom: i < alarms.length - 1 ? `1px solid ${theme.rule}` : 'none', opacity: v * (i > 0 ? 1 - 0.45 * clamp(dimRest) : 1), transform: `translateX(${(1 - v) * 16}px)`}}>
            <span style={{flex: 'none', width: 16, height: 52, borderRadius: 4, background: c}} />
            <span style={{flex: 'none', width: 168, font: `700 ${type.label}px ${theme.fontHead}`, color: theme.scrt, fontVariantNumeric: 'tabular-nums'}}>{a.time}</span>
            <span style={{flex: 'none', width: 250, font: `600 ${type.label}px ${theme.fontHead}`, color: theme.ink}}>{a.source}</span>
            <span style={{font: `500 ${type.label}px ${theme.fontBody}`, color: theme.ink}}>{a.text}</span>
            {i === 0 && r > 0 ? (
              <>
                <span style={{position: 'absolute', left: 8, right: 8, top: 8, bottom: 8, borderRadius: 12, border: `4px solid ${theme.ok}`, opacity: r}} />
                <span style={{position: 'absolute', right: 26, top: 27, padding: '2px 14px 4px', borderRadius: 99, background: theme.ok, color: '#0b1016', font: `700 ${type.small}px ${theme.fontHead}`, opacity: r}}>earliest</span>
              </>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

/** A speech bubble. `side` is where its tail points: the caller on the left, the site on the right. */
export const Bubble: React.FC<{x: number; y: number; w: number; text: string; side: 'left' | 'right'; who: string; tone?: 'plain' | 'ok' | 'dim'; tag?: string; show: number}> = ({x, y, w, text, side, who, tone = 'plain', tag, show}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const edge = tone === 'ok' ? theme.ok : tone === 'dim' ? theme.dead : theme.a;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, opacity: s * (tone === 'dim' ? 0.6 : 1), transform: `translateY(${(1 - s) * 12}px)`}}>
      <div style={{font: `600 ${type.small}px ${theme.fontHead}`, color: theme.mute, textAlign: side, marginBottom: 6, letterSpacing: '0.06em', textTransform: 'uppercase'}}>{who}</div>
      <div style={{position: 'relative', padding: '16px 26px 20px', borderRadius: 18, background: PANEL, border: `2.5px solid ${edge}`, font: `600 ${type.body + 2}px/1.2 ${theme.fontHead}`, color: tone === 'dim' ? theme.mute : theme.ink}}>
        {text}
        <span style={{position: 'absolute', bottom: -15, [side]: 44, width: 26, height: 26, background: 'rgb(13, 19, 26)', borderRight: `2.5px solid ${edge}`, borderBottom: `2.5px solid ${edge}`, transform: 'rotate(45deg)'}} />
      </div>
      {tag ? <div style={{marginTop: 22, textAlign: side, font: `700 ${type.label}px ${theme.fontHead}`, color: tone === 'ok' ? theme.ok : tone === 'dim' ? theme.hot : theme.a}}>{tag}</div> : null}
    </div>
  );
};

const STAGES = ['Stabilise', 'Diagnose', 'Fix'];
/** The order of work in an incident, as three chips. `lit` is the current one; `stamps` go under them. */
export const Stages: React.FC<{x: number; y: number; lit: number; size?: number; stamps?: Array<{text: string; show: number}>; show?: number}> = ({x, y, lit, size = type.body, stamps, show = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'flex-start', gap: size * 0.4, opacity: s}}>
      {STAGES.map((st, i) => (
        <React.Fragment key={st}>
          {i > 0 ? <span style={{font: `700 ${size}px/1.5 ${theme.fontHead}`, color: theme.mute}}>→</span> : null}
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
            <span style={{padding: `${size * 0.14}px ${size * 0.6}px ${size * 0.22}px`, borderRadius: size * 0.36, border: `2.5px solid ${i === lit ? theme.ok : i < lit ? theme.mute : theme.rule}`, background: i === lit ? theme.ok : PANEL, color: i === lit ? '#0b1016' : i < lit ? theme.ink : theme.mute, font: `700 ${size}px/1.15 ${theme.fontHead}`}}>{st}</span>
            {stamps && stamps[i] ? <LogLine text={stamps[i].text} show={stamps[i].show} /> : null}
          </div>
        </React.Fragment>
      ))}
    </div>
  );
};

/** A line written into the log: a time and a few words, in equipment-screen green. */
export const LogLine: React.FC<{text: string; show: number; x?: number; y?: number}> = ({text, show, x, y}) => {
  const s = easeOut(clamp(show));
  const style: React.CSSProperties = x === undefined ? {} : {position: 'absolute', left: x, top: y};
  return (
    <div style={{...style, display: 'inline-flex', alignItems: 'center', gap: 10, padding: '3px 14px 5px', borderRadius: 8, background: theme.scr, border: '1px solid rgba(168, 245, 203, 0.35)', opacity: s, transform: `translateY(${(1 - s) * 8}px)`, whiteSpace: 'nowrap'}}>
      <span style={{font: `700 22px ${theme.fontHead}`, letterSpacing: '0.1em', color: theme.scrt, opacity: 0.75}}>LOG</span>
      <span style={{font: `600 ${type.small}px ${theme.fontHead}`, color: theme.scrt}}>{text}</span>
    </div>
  );
};
