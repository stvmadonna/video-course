// Small 2D graphics for episode 3: scope-style wave strips (a flicker on the input, nothing on
// the output), the battery string as a row of blocks, and the runtime bars and gauge.
import React from 'react';
import {TypicalTag} from '../../src/components/Callout';
import {clamp, easeOut, ramp} from '../../src/lib/ease';
import {flow, theme, type} from '../../src/theme';

const panel = {borderRadius: 14, background: 'rgba(11, 16, 22, 0.93)', border: `1px solid ${theme.rule}`} as const;

/**
 * One scrolling AC wave, newest at the right. `gaps` are the scene times at which a break of
 * `gapLen` seconds reaches the right-hand edge; it then scrolls left with the wave.
 */
export const WaveStrip: React.FC<{
  x: number;
  y: number;
  w: number;
  h?: number;
  t: number;
  label: string;
  colour: string;
  gaps?: number[];
  gapLen?: number;
  /** Right-hand status, e.g. "Flicker" while a gap is on screen. */
  status?: {text: string; colour: string};
  show?: number;
}> = ({x, y, w, h = 104, t, label, colour, gaps = [], gapLen = 0.5, status, show = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const LABEL_W = 250;
  const STATUS_W = 420;
  const x0 = x + LABEL_W;
  const x1 = x + w - STATUS_W;
  const speed = 235; // px per second
  const wavelength = 58;
  const mid = y + h / 2;
  const amp = h * 0.33;
  const when = (px: number) => t - (x1 - px) / speed; // the moment of the wave drawn at px
  const level = (px: number) => {
    const tau = when(px);
    let k = 1;
    for (const g of gaps) k = Math.min(k, 1 - Math.min(ramp(tau, g - 0.03, g + 0.03), 1 - ramp(tau, g + gapLen - 0.03, g + gapLen + 0.03)));
    return k;
  };
  let d = '';
  for (let px = x0; px <= x1; px += 3) {
    const v = mid - Math.sin(((px + t * speed) / wavelength) * 2 * Math.PI) * amp * level(px);
    d += `${px === x0 ? 'M' : 'L'}${px.toFixed(1)} ${v.toFixed(1)}`;
  }
  // a bracket under each gap that is on screen
  const marks = gaps
    .map((g) => ({a: x1 - (t - g) * speed, b: x1 - (t - g - gapLen) * speed}))
    .map((m) => ({a: Math.max(x0, m.a), b: Math.min(x1, m.b)}))
    .filter((m) => m.b - m.a > 6);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: s, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: x, top: y, width: w, height: h, ...panel}} />
      <div style={{position: 'absolute', left: x + 24, top: y, height: h, width: LABEL_W - 30, display: 'flex', alignItems: 'center', font: `700 ${type.label}px/1.1 ${theme.fontHead}`, color: theme.ink}}>{label}</div>
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <line x1={x0} y1={mid} x2={x1} y2={mid} stroke={theme.dead} strokeWidth={1.5} strokeDasharray="5 7" />
        {marks.map((m, i) => (
          <g key={i}>
            <rect x={m.a} y={y + 8} width={m.b - m.a} height={h - 16} rx={6} fill={theme.hot} opacity={0.16} />
            <line x1={m.a} y1={mid} x2={m.b} y2={mid} stroke={theme.hot} strokeWidth={4} strokeLinecap="round" />
          </g>
        ))}
        <path d={d} fill="none" stroke={colour} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      {status ? <div style={{position: 'absolute', left: x1 + 16, top: y, width: STATUS_W - 34, height: h, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', textAlign: 'right', font: `700 ${type.small}px/1.12 ${theme.fontHead}`, color: status.colour, whiteSpace: 'nowrap'}}>{status.text}</div> : null}
    </div>
  );
};

/**
 * The battery as what it is electrically: `n` blocks in one row, wired end to end. `weak` 0..1
 * turns one block amber; `open` 0..1 breaks the row at that block and greys the whole string.
 */
export const StringStrip: React.FC<{x: number; y: number; w: number; n?: number; at?: number; weak?: number; open?: number; show?: number}> = ({x, y, w, n = 40, at = 13, weak = 0, open = 0, show = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const pad = 26;
  const step = (w - pad * 2) / n;
  const bw = step * 0.72;
  const bh = 84;
  const o = clamp(open);
  const wk = clamp(weak);
  const live = o > 0.5 ? theme.dead : flow.s;
  const status = o > 0.5 ? {text: 'One open block: the string is broken. No battery at all.', colour: theme.hot} : wk > 0.5 ? {text: 'One weak block: it limits the whole string.', colour: theme.warn} : {text: 'One string. The same current runs through every block.', colour: theme.mute};
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: 244, opacity: s, transform: `translateY(${(1 - s) * 10}px)`, ...panel}}>
      <div style={{position: 'absolute', left: pad, top: 18, font: `700 ${type.label}px/1.1 ${theme.fontHead}`, color: theme.ink}}>
        {n} blocks in series
        <TypicalTag text="this example" />
      </div>
      <svg width={w} height={244} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={pad} y1={76 + bh / 2} x2={w - pad} y2={76 + bh / 2} stroke={live} strokeWidth={4} />
        {Array.from({length: n}, (_, i) => {
          const bx = pad + step * i + (step - bw) / 2;
          const odd = i === at;
          const fill = odd ? (o > 0.5 ? '#2a1418' : wk > 0 ? theme.warn : flow.s) : o > 0.5 ? theme.dead : flow.s;
          return (
            <g key={i}>
              <rect x={bx} y={76} width={bw} height={bh} rx={3} fill={fill} opacity={odd ? 1 : 0.85} stroke={odd && (wk > 0 || o > 0) ? (o > 0.5 ? theme.hot : '#fff') : 'none'} strokeWidth={2} />
              <rect x={bx + bw * 0.3} y={71} width={bw * 0.4} height={5} fill={fill} />
            </g>
          );
        })}
        {o > 0.5 ? (
          <g stroke={theme.hot} strokeWidth={4} strokeLinecap="round">
            <line x1={pad + step * (at + 0.5) - 9} y1={76 + bh / 2 - 9} x2={pad + step * (at + 0.5) + 9} y2={76 + bh / 2 + 9} />
            <line x1={pad + step * (at + 0.5) + 9} y1={76 + bh / 2 - 9} x2={pad + step * (at + 0.5) - 9} y2={76 + bh / 2 + 9} />
          </g>
        ) : null}
      </svg>
      <div style={{position: 'absolute', left: pad, right: pad, top: 184, font: `600 ${type.small}px/1.2 ${theme.fontBody}`, color: status.colour}}>{status.text}</div>
    </div>
  );
};

/**
 * Runtime against the job it has to do, on one scale: the generator start is a sliver at the
 * left of a battery that lasts minutes. `fill` 0..1 draws the bars in.
 */
export const RuntimeBars: React.FC<{x: number; y: number; w: number; fill: number; show?: number}> = ({x, y, w, fill, show = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const pad = 26;
  const bar = w - pad * 2;
  const f = easeOut(clamp(fill));
  const tenMin = 600;
  const px = (sec: number) => (sec / tenMin) * bar;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: 330, opacity: s, transform: `translateY(${(1 - s) * 10}px)`, ...panel}}>
      <div style={{position: 'absolute', left: pad, top: 18, font: `700 ${type.label}px/1.1 ${theme.fontHead}`, color: theme.ink}}>
        Battery runtime at full load
        <TypicalTag />
      </div>
      <div style={{position: 'absolute', left: pad, top: 74, font: `600 ${type.small}px ${theme.fontHead}`, color: flow.s}}>Battery: 5 to 10 minutes</div>
      <div style={{position: 'absolute', left: pad, top: 112, width: bar, height: 40, borderRadius: 8, background: theme.dead, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, height: '100%', width: px(300) * f, background: flow.s}} />
        <div style={{position: 'absolute', left: px(300) * f, top: 0, height: '100%', width: Math.max(0, px(600) * f - px(300) * f), background: `repeating-linear-gradient(135deg, ${flow.s} 0 8px, rgba(167,139,250,.35) 8px 16px)`}} />
      </div>
      <div style={{position: 'absolute', left: pad, top: 176, font: `600 ${type.small}px ${theme.fontHead}`, color: flow.g}}>Generator start: about 10 seconds</div>
      <div style={{position: 'absolute', left: pad, top: 214, width: bar, height: 40, borderRadius: 8, background: theme.dead, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, height: '100%', width: Math.max(6, px(10)) * f, background: flow.g}} />
      </div>
      <div style={{position: 'absolute', left: pad, right: pad, top: 274, font: `500 ${type.small}px/1.2 ${theme.fontBody}`, color: theme.mute}}>The rest is margin, for a start that goes slowly.</div>
    </div>
  );
};

/** How much battery is left, as a bar. An illustration: the scene says so with `tag`. */
export const RuntimeGauge: React.FC<{x: number; y: number; w?: number; level: number; label: string; colour: string; tag?: string; show?: number}> = ({x, y, w = 470, level, label, colour, tag = 'example', show = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '14px 22px 18px', opacity: s, transform: `translateY(${(1 - s) * 10}px)`, ...panel}}>
      <div style={{font: `700 ${type.small}px/1.1 ${theme.fontHead}`, color: theme.ink, whiteSpace: 'nowrap'}}>
        Battery runtime left
        <TypicalTag text={tag} />
      </div>
      <div style={{marginTop: 12, height: 34, borderRadius: 8, background: theme.dead, overflow: 'hidden'}}>
        <div style={{width: `${clamp(level) * 100}%`, height: '100%', background: colour}} />
      </div>
      <div style={{marginTop: 9, font: `600 ${type.small}px/1.15 ${theme.fontBody}`, color: colour}}>{label}</div>
    </div>
  );
};
