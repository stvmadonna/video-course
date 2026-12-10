// Two sine waves lining up: the picture of synchronizing. The bus wave is drawn in generator
// amber; the incoming generator's wave slides along it until size, speed and timing all match.
// Everything is a function of the numbers passed in, so any frame can be drawn on its own.
import React from 'react';
import {clamp, easeOut} from '../../src/lib/ease';
import {flow, theme, type} from '../../src/theme';

const INCOMING = '#cfe0ff';

const wave = (x0: number, w: number, yMid: number, amp: number, cycles: number, phase: number, reveal = 1) => {
  const n = 120;
  const pts: string[] = [];
  for (let i = 0; i <= Math.round(n * clamp(reveal)); i++) {
    const u = i / n;
    pts.push(`${i ? 'L' : 'M'}${(x0 + u * w).toFixed(1)} ${(yMid - amp * Math.sin(u * cycles * 2 * Math.PI + phase)).toFixed(1)}`);
  }
  return pts.join(' ');
};

const Tick: React.FC<{label: string; on: number}> = ({label, on}) => {
  const s = easeOut(clamp(on));
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 12, opacity: 0.45 + 0.55 * s}}>
      <svg width={38} height={38} viewBox="0 0 38 38" style={{flex: 'none'}}>
        <circle cx={19} cy={19} r={16} fill={s > 0 ? theme.ok : 'none'} fillOpacity={s} stroke={s > 0 ? theme.ok : theme.dead} strokeWidth={2.5} />
        {s > 0.4 ? <path d="M11 19.5 L17 25 L27 13.5" fill="none" stroke="#0b1016" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /> : null}
      </svg>
      <span style={{font: `600 ${type.small}px ${theme.fontHead}`, color: s > 0 ? theme.ink : theme.mute}}>{label}</span>
    </div>
  );
};

/**
 * The panel. `t` moves the waves along. `bus` 0..1 brings the bus wave up from a dead (flat) bus.
 * `incoming` 0..1 shows the second generator's wave; `amp` is its size against the bus (1 = equal);
 * `phase` is how far it is out of step, in radians (0 = in step). `closed` 0..1 marks the breaker closed.
 */
export const SyncWaves: React.FC<{
  x: number;
  y: number;
  t: number;
  show: number;
  bus: number;
  incoming: number;
  amp: number;
  phase: number;
  ticks: [number, number, number];
  closed: number;
  title: string;
  status: string;
  statusColour?: string;
}> = ({x, y, t, show, bus, incoming, amp, phase, ticks, closed, title, status, statusColour = theme.mute}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const W = 572;
  const PW = W - 48;
  const mid = 96;
  const A = 62;
  const drift = t * 2.2;
  const needle = phase; // the synchroscope shows the same angle the waves are apart by
  const cx = 86;
  const cy = 92;
  const R = 62;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: W, opacity: s, transform: `translateY(${(1 - s) * 12}px)`, borderRadius: 14, background: 'rgba(11, 16, 22, 0.93)', border: `1.5px solid ${theme.rule}`, padding: '16px 24px 20px', boxSizing: 'border-box'}}>
      <div style={{font: `700 ${type.label + 2}px ${theme.fontHead}`, color: theme.ink}}>{title}</div>
      <div style={{marginTop: 2, minHeight: 34, font: `600 ${type.small}px ${theme.fontHead}`, color: statusColour}}>{status}</div>
      <svg width={PW} height={196} viewBox={`0 0 ${PW} 196`} style={{marginTop: 6, display: 'block'}}>
        <rect x={0} y={0} width={PW} height={196} rx={10} fill={theme.scr} fillOpacity={0.55} stroke={theme.rule} />
        <line x1={10} y1={mid} x2={PW - 10} y2={mid} stroke={theme.dead} strokeWidth={2} strokeDasharray="6 8" />
        {/* the bus: flat while dead, then the first generator's wave */}
        <path d={wave(12, PW - 24, mid, A * clamp(bus), 2.5, -drift)} fill="none" stroke={flow.g} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        {incoming > 0 ? <path d={wave(12, PW - 24, mid, A * amp, 2.5, -drift + phase)} fill="none" stroke={INCOMING} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={closed > 0.5 ? undefined : '14 9'} opacity={clamp(incoming)} /> : null}
        <text x={18} y={182} fill={flow.g} style={{font: `600 22px ${theme.fontHead}`}}>
          Bus
        </text>
        {incoming > 0 ? (
          <text x={PW - 18} y={182} textAnchor="end" fill={INCOMING} opacity={clamp(incoming)} style={{font: `600 22px ${theme.fontHead}`}}>
            Incoming generator
          </text>
        ) : null}
      </svg>
      <div style={{marginTop: 14, display: 'flex', gap: 22, alignItems: 'center'}}>
        <svg width={172} height={200} viewBox="0 0 172 200" style={{flex: 'none', opacity: 0.35 + 0.65 * clamp(incoming)}}>
          <circle cx={cx} cy={cy} r={R} fill={theme.panel} stroke={theme.mute} strokeWidth={3} />
          <path d={`M${cx - 15} ${cy - R - 2} L${cx} ${cy - R + 15} L${cx + 15} ${cy - R - 2}`} fill={theme.ok} />
          <line x1={cx} y1={cy} x2={cx + Math.sin(needle) * (R - 12)} y2={cy - Math.cos(needle) * (R - 12)} stroke={Math.abs(Math.sin(needle / 2)) < 0.06 ? theme.ok : theme.hot} strokeWidth={6} strokeLinecap="round" />
          <circle cx={cx} cy={cy} r={7} fill={theme.ink} />
          <text x={cx} y={186} textAnchor="middle" fill={theme.mute} style={{font: `600 22px ${theme.fontHead}`}}>
            Synchroscope
          </text>
        </svg>
        <div style={{display: 'flex', flexDirection: 'column', gap: 12}}>
          <Tick label="Same voltage" on={ticks[0]} />
          <Tick label="Same frequency" on={ticks[1]} />
          <Tick label="Waves in step" on={ticks[2]} />
        </div>
      </div>
    </div>
  );
};
