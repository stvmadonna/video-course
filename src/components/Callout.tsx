import React from 'react';
import {clamp, easeOut} from '../lib/ease';
import {theme, type} from '../theme';

export type Tone = 'plain' | 'a' | 'b' | 'gen' | 'batt' | 'warn' | 'hot' | 'ok' | 'sig';
export const toneColour: Record<Tone, string> = {plain: theme.ink, a: theme.a, b: theme.b, gen: '#f5a524', batt: '#b79cff', warn: theme.warn, hot: theme.hot, ok: theme.ok, sig: '#4ade80'};

/**
 * A label pinned to a point by a leader line. (x, y) is the thing being labelled; (dx, dy) is
 * where the label sits relative to it. Positions are video pixels. For 3D, get (x, y) from the
 * Scene3D projector.
 *
 * `show` is 0..1 and drives the entrance: the dot lands, the leader draws, the label fades up.
 */
export const Callout: React.FC<{
  x: number;
  y: number;
  dx: number;
  dy: number;
  title: string;
  sub?: string;
  tone?: Tone;
  show?: number;
  /** Width cap for the label, pixels. */
  maxWidth?: number;
  /** Mark the value as typical with a small tag. */
  typical?: boolean;
  /**
   * The label is kept between these two heights (video pixels), so it can't slide under the path
   * strip or the captions when the camera moves. Defaults: below a path strip, above two-line captions.
   */
  minY?: number;
  maxY?: number;
}> = ({x, y, dx: dx0, dy: dy0, title, sub, tone = 'plain', show = 1, maxWidth = 460, typical = false, minY = 206, maxY = 872}) => {
  const s = clamp(show);
  if (s <= 0) return null;
  const col = toneColour[tone];
  const line = easeOut(clamp(s / 0.6));
  const box = easeOut(clamp((s - 0.35) / 0.65));
  // the label hangs off the end of the leader, on the far side from the anchor
  const horizontal = Math.abs(dx0) >= Math.abs(dy0) * 0.6;
  // estimated label size, to keep it on screen (text metrics aren't available while rendering)
  const subLines = sub ? sub.split('\n') : [];
  const w = Math.min(maxWidth, Math.max(title.length * 15.4 + (typical ? 128 : 0), ...subLines.map((l) => l.length * 13.6)) + 36);
  const h = 58 + (sub ? 3 + subLines.reduce((n, l) => n + Math.max(1, Math.ceil((l.length * 13.6) / (w - 36))), 0) * 32.5 : 0);
  let lx = x + dx0;
  let ly = y + dy0;
  if (horizontal) {
    lx = dx0 >= 0 ? Math.min(lx, 1904 - 6 - w) : Math.max(lx, 22 + w);
    ly = clamp(ly, minY + h / 2, maxY - h / 2);
  } else {
    lx = clamp(lx, 16 + w / 2, 1904 - w / 2);
    ly = dy0 < 0 ? Math.max(ly, minY + h + 6) : Math.min(ly, maxY - h - 6);
  }
  const dx = lx - x;
  const dy = ly - y;
  const tx = horizontal ? (dx0 >= 0 ? '0%' : '-100%') : '-50%';
  const ty = horizontal ? '-50%' : dy0 >= 0 ? '0%' : '-100%';
  return (
    <>
      <svg style={{position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none'}}>
        <line x1={x} y1={y} x2={x + dx * line} y2={y + dy * line} stroke="#0b1016" strokeWidth={6} strokeOpacity={0.55} strokeLinecap="round" />
        <line x1={x} y1={y} x2={x + dx * line} y2={y + dy * line} stroke={col} strokeWidth={2.5} strokeLinecap="round" />
        <circle cx={x} cy={y} r={7 * easeOut(clamp(s / 0.3))} fill={col} stroke="#0b1016" strokeWidth={2.5} />
      </svg>
      <div style={{position: 'absolute', left: lx, top: ly, transform: `translate(${tx}, ${ty}) translate(${horizontal ? (dx0 >= 0 ? 6 : -6) : 0}px, ${horizontal ? 0 : dy0 >= 0 ? 6 : -6}px)`, opacity: box, maxWidth, pointerEvents: 'none'}}>
        <div style={{padding: '9px 16px 10px', borderRadius: 9, background: 'rgba(11, 16, 22, 0.93)', border: `1.5px solid ${tone === 'plain' ? theme.rule : col}`, boxShadow: '0 6px 24px rgba(0,0,0,.35)'}}>
          <div style={{font: `600 ${type.label}px/1.15 ${theme.fontHead}`, color: theme.ink, whiteSpace: 'nowrap'}}>
            {title}
            {typical ? <TypicalTag /> : null}
          </div>
          {sub ? <div style={{font: `500 ${type.small}px/1.25 ${theme.fontBody}`, color: tone === 'plain' ? theme.mute : col, marginTop: 3, whiteSpace: 'pre-line'}}>{sub}</div> : null}
        </div>
      </div>
    </>
  );
};

/** Small "typical" marker for any number that is a typical value, not a site's setting. */
export const TypicalTag: React.FC<{text?: string}> = ({text = 'typical'}) => (
  <span style={{display: 'inline-block', marginLeft: 10, padding: '1px 9px 2px', borderRadius: 6, border: `1.5px solid ${theme.warn}`, color: theme.warn, font: `600 22px/1.2 ${theme.fontHead}`, letterSpacing: '0.06em', textTransform: 'uppercase', verticalAlign: 'middle'}}>{text}</span>
);

/**
 * A free-standing note box (no leader), for a caveat or a rule of thumb. (x, y) is its top-left
 * corner, top-right corner with align "right", or top centre with align "center".
 */
export const Note: React.FC<{x: number; y: number; text: string; tone?: Tone; show?: number; align?: 'left' | 'right' | 'center'; maxWidth?: number}> = ({x, y, text, tone = 'warn', show = 1, align = 'left', maxWidth = 620}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const col = toneColour[tone];
  const left = align === 'left' ? x : align === 'right' ? x - maxWidth : x - maxWidth / 2;
  return (
    <div style={{position: 'absolute', left, top: y, width: maxWidth, display: 'flex', justifyContent: align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center', transform: `translateY(${(1 - s) * 10}px)`, opacity: s, pointerEvents: 'none'}}>
      <div style={{padding: '9px 18px 11px', borderRadius: 9, background: 'rgba(11, 16, 22, 0.93)', border: `1.5px solid ${col}`, borderLeftWidth: 6, font: `500 ${type.small + 2}px/1.3 ${theme.fontBody}`, color: theme.ink, textWrap: 'balance'}}>{text}</div>
    </div>
  );
};
