// A 4 to 20 mA signal drawn as a gauge: the loop current along the top, and under it the
// range the controller scales it onto. The stretch below 4 mA is drawn as what it is, a fault
// zone, so the "live zero" is visible. Plain 2D, driven by one number.
import React from 'react';
import {clamp, easeOut} from '../../lib/ease';
import {flow, theme, type} from '../../theme';

/** Below this the controller treats the signal as a broken wire or dead transmitter (typical). */
export const MA_FAULT_BELOW = 3.6;

export const Gauge420: React.FC<{
  x: number;
  y: number;
  w: number;
  /** Loop current, mA. */
  ma: number;
  /** The transmitter's range: what 4 mA and 20 mA stand for. */
  lo: number;
  hi: number;
  unit: string;
  /** The range the controller's input was set up with, if different (bad scaling). */
  setLo?: number;
  setHi?: number;
  show?: number;
  /** 0..1 reveals: the range scale under the current scale, and the fault zone's name. */
  rangeShow?: number;
  faultShow?: number;
  /** Seconds, for the moving particles in the loop wire. */
  t: number;
  /** Names for the two scales. */
  rangeLabel?: string;
}> = ({x, y, w, ma, lo, hi, unit, setLo, setHi, show = 1, rangeShow = 1, faultShow = 1, t, rangeLabel = 'Transmitter range'}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const MAX = 22;
  const X = (v: number) => x + (clamp(v, 0, MAX) / MAX) * w;
  const barY = y + 92;
  const barH = 46;
  const fault = ma < MA_FAULT_BELOW;
  const span = clamp((ma - 4) / 16, -0.1, 1.1);
  const rs = easeOut(clamp(rangeShow));
  const fs = easeOut(clamp(faultShow));
  const sLo = setLo ?? lo;
  const sHi = setHi ?? hi;
  const wrong = sLo !== lo || sHi !== hi;
  const ticks = [0, 4, 8, 12, 16, 20];
  const mark = X(ma);
  const col = fault ? theme.hot : flow.sig;
  const dash = 30;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: s, pointerEvents: 'none'}}>
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        {/* current scale */}
        <rect x={X(0)} y={barY} width={X(MA_FAULT_BELOW) - X(0)} height={barH} rx={8} fill={theme.hot} fillOpacity={0.12 + 0.2 * fs} stroke={theme.hot} strokeOpacity={0.35 + 0.65 * fs} strokeWidth={2} />
        <rect x={X(4)} y={barY} width={X(20) - X(4)} height={barH} rx={8} fill={flow.sig} fillOpacity={0.16} stroke={flow.sig} strokeWidth={2} />
        <rect x={X(20) + 6} y={barY} width={X(MAX) - X(20) - 6} height={barH} rx={8} fill={theme.dead} fillOpacity={0.3} stroke={theme.dead} strokeWidth={2} />
        {/* the live part of the loop, with particles moving at a speed that follows the current */}
        {!fault ? <line x1={X(4)} y1={barY + barH / 2} x2={Math.max(X(4), mark)} y2={barY + barH / 2} stroke={flow.sig} strokeWidth={12} strokeLinecap="round" strokeDasharray={`14 ${dash - 14}`} strokeDashoffset={-((t * (40 + ma * 5)) % dash)} /> : null}
        {ticks.map((v) => (
          <g key={v}>
            <line x1={X(v)} y1={barY - 8} x2={X(v)} y2={barY + barH + 8} stroke={v === 4 || v === 20 ? theme.ink : theme.mute} strokeWidth={v === 4 || v === 20 ? 3 : 1.5} />
            <text x={X(v)} y={barY - 36} textAnchor="middle" fill={v === 4 || v === 20 ? theme.ink : theme.mute} style={{font: `${v === 4 || v === 20 ? 700 : 500} ${type.small}px ${theme.fontHead}`}}>
              {v} mA
            </text>
          </g>
        ))}
        {/* marker */}
        <path d={`M${mark} ${barY - 4} l-13 -20 h26 z`} fill={col} stroke="#0b1016" strokeWidth={2} />
        <line x1={mark} y1={barY - 4} x2={mark} y2={barY + barH + 4 + 96 * rs} stroke={col} strokeWidth={4} />
        {/* range scale */}
        <g opacity={rs}>
          <rect x={X(4)} y={barY + barH + 54} width={X(20) - X(4)} height={barH} rx={8} fill={wrong ? theme.warn : theme.a} fillOpacity={0.14} stroke={wrong ? theme.warn : theme.a} strokeWidth={2} />
          {[0, 0.25, 0.5, 0.75, 1].map((f) => (
            <g key={f}>
              <line x1={X(4 + 16 * f)} y1={barY + barH + 46} x2={X(4 + 16 * f)} y2={barY + 2 * barH + 62} stroke={theme.mute} strokeWidth={1.5} />
              {/* a tick is labelled only where its value is a whole number */}
              {Number.isInteger(sLo + (sHi - sLo) * f) ? (
                <text x={X(4 + 16 * f)} y={barY + 2 * barH + 92} textAnchor="middle" fill={wrong ? theme.warn : theme.ink} style={{font: `600 ${type.small}px ${theme.fontHead}`}}>
                  {sLo + (sHi - sLo) * f}
                  {unit}
                </text>
              ) : null}
            </g>
          ))}
          {!fault ? <circle cx={mark} cy={barY + barH + 54 + barH / 2} r={11} fill={wrong ? theme.warn : theme.a} stroke="#0b1016" strokeWidth={2.5} /> : null}
        </g>
      </svg>
      <div style={{position: 'absolute', left: x, top: y - 14, font: `600 ${type.small}px ${theme.fontHead}`, letterSpacing: '0.08em', textTransform: 'uppercase', color: theme.mute}}>Loop current</div>
      <div style={{position: 'absolute', left: X(0), top: barY + 6, width: X(MA_FAULT_BELOW) - X(0), textAlign: 'center', font: `700 ${type.small}px/1.2 ${theme.fontHead}`, color: theme.hot, opacity: fs}}>Fault zone</div>
      <div style={{position: 'absolute', left: x, top: barY + barH + 62, width: X(4) - x - 14, textAlign: 'right', font: `600 ${type.small - 2}px/1.1 ${theme.fontHead}`, color: wrong ? theme.warn : theme.mute, opacity: rs}}>{wrong ? 'Range set on the input' : rangeLabel}</div>
    </div>
  );
};

/** A row of read-outs under a gauge or beside a model: name above, value below. */
export const Readouts: React.FC<{x: number; y: number; w: number; items: Array<{name: string; value: string; colour?: string; show?: number}>; show?: number}> = ({x, y, w, items, show = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, display: 'flex', gap: 18, opacity: s, pointerEvents: 'none'}}>
      {items.map((it, i) => (
        <div key={i} style={{flex: 1, opacity: clamp(it.show ?? 1), padding: '12px 20px 14px', borderRadius: 12, background: theme.scr, border: `1.5px solid ${it.colour || theme.rule}`}}>
          <div style={{font: `500 24px/1.15 ${theme.fontBody}`, color: theme.mute}}>{it.name}</div>
          <div style={{marginTop: 4, font: `700 40px/1.1 ${theme.fontHead}`, color: it.colour || theme.scrt, whiteSpace: 'nowrap'}}>{it.value}</div>
        </div>
      ))}
    </div>
  );
};
