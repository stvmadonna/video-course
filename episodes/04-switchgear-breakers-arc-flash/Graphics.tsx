// 2D graphics for episode 4: breaker positions, the three kinds of trip, a small one-line for
// coordination, the arc flash boundary picture with a sample label, and the meter check.
import React from 'react';
import {toneColour} from '../../src/components/Callout';
import {FlowPath} from '../../src/components/FlowPath';
import {Block, Breaker, Label, Source} from '../../src/components/OneLine';
import {clamp, easeOut} from '../../src/lib/ease';
import {flow, theme, type, type FlowKey} from '../../src/theme';
import {POSITIONS, TRIPS} from './content';

const panel = {borderRadius: 14, background: 'rgba(11, 16, 22, 0.94)', border: `1px solid ${theme.rule}`} as const;

/** Connected, Test, Disconnected: `pos` 0..2 is the current position. */
export const PositionStrip: React.FC<{x: number; y: number; pos: number; show?: number}> = ({x, y, pos, show = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const cur = Math.round(clamp(pos, 0, 2));
  return (
    <div style={{position: 'absolute', left: x, top: y, padding: '14px 22px 18px', opacity: s, transform: `translateY(${(1 - s) * 10}px)`, ...panel}}>
      <div style={{font: `700 ${type.small}px/1.1 ${theme.fontHead}`, letterSpacing: '0.08em', textTransform: 'uppercase', color: theme.mute}}>Breaker position</div>
      <div style={{marginTop: 12, display: 'flex', alignItems: 'center', gap: 12}}>
        {POSITIONS.map((p, i) => (
          <React.Fragment key={p}>
            {i ? <div style={{width: 34, height: 4, borderRadius: 2, background: i <= cur ? theme.ink : theme.dead}} /> : null}
            <div style={{padding: '8px 20px 10px', borderRadius: 10, border: `2px solid ${i === cur ? (i === 2 ? theme.ok : theme.warn) : theme.rule}`, background: i === cur ? 'rgba(28,39,51,.97)' : 'transparent', color: i === cur ? theme.ink : theme.mute, font: `${i === cur ? 700 : 500} ${type.label}px/1.1 ${theme.fontHead}`}}>{p}</div>
          </React.Fragment>
        ))}
      </div>
      <div style={{marginTop: 12, font: `500 ${type.small}px/1.2 ${theme.fontBody}`, color: theme.mute}}>{cur === 0 ? 'Gripping the bus, carrying load.' : cur === 1 ? 'Off the bus. Controls can still be tested.' : 'Off the bus, with shutters over the live parts.'}</div>
    </div>
  );
};

/** The three reasons a breaker trips. `shown` counts how many rows have landed (fractions fade the next one in). */
export const TripKinds: React.FC<{x: number; y: number; w: number; shown: number; show?: number}> = ({x, y, w, shown, show = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '20px 28px 26px', opacity: s, ...panel}}>
      <div style={{font: `700 ${type.h3 - 6}px/1.1 ${theme.fontHead}`, color: theme.ink}}>Why a breaker trips</div>
      <div style={{marginTop: 6, font: `500 ${type.small}px/1.2 ${theme.fontBody}`, color: theme.mute}}>The bar is how long the breaker waits. The trip unit's settings decide it.</div>
      {TRIPS.map((r, i) => {
        const k = easeOut(clamp(shown - i));
        const col = toneColour[r.colour];
        return (
          <div key={r.name} style={{marginTop: 22, opacity: k, transform: `translateY(${(1 - k) * 10}px)`}}>
            <div style={{display: 'flex', alignItems: 'baseline', gap: 18}}>
              <div style={{flex: 'none', width: 250, font: `700 ${type.body}px/1.1 ${theme.fontHead}`, color: col}}>{r.name}</div>
              <div style={{font: `500 ${type.small + 2}px/1.2 ${theme.fontBody}`, color: theme.ink}}>{r.how}</div>
            </div>
            <div style={{marginTop: 10, height: 18, borderRadius: 6, background: theme.dead, overflow: 'hidden'}}>
              <div style={{width: `${r.speed * 100 * k}%`, minWidth: 10, height: '100%', background: col}} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export type Feeder = {label: string; closed: number; c: FlowKey; mark?: 'fault' | 'stuck' | 'nuisance'};
/** Main breaker, bus and three feeders, drawn top to bottom inside a panel `w` wide. */
export const CoordTree: React.FC<{x: number; y: number; w: number; t: number; main: {closed: number; c: FlowKey}; bus: FlowKey; feeders: Feeder[]; status: {text: string; colour: string}; show?: number}> = ({x, y, w, t, main, bus, feeders, status, show = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const H = 640;
  const cx = x + w / 2;
  const ySrc = y + 84;
  const yMain = y + 184;
  const yBus = y + 272;
  const yBrk = y + 362;
  const yLoad = y + 484;
  const fx = feeders.map((_, i) => x + w * (0.19 + 0.31 * i));
  const FP = {size: 7, spacing: 30, speed: 80};
  return (
    <div style={{position: 'absolute', inset: 0, opacity: s, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: x, top: y, width: w, height: H, ...panel}} />
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <FlowPath pts={[[cx, ySrc + 30], [cx, yMain - 26]]} c="a" t={t} {...FP} />
        <FlowPath pts={[[cx, yMain + 26], [cx, yBus]]} c={main.c} t={t} {...FP} />
        <line x1={fx[0] - 60} y1={yBus} x2={fx[fx.length - 1] + 60} y2={yBus} stroke={flow[bus]} strokeWidth={9} strokeLinecap="round" />
        <Label x={fx[fx.length - 1] + 60} y={yBus - 16} anchor="end" text="Bus" size={22} colour={theme.mute} />
        {feeders.map((f, i) => (
          <g key={i}>
            <FlowPath pts={[[fx[i], yBus], [fx[i], yBrk - 26]]} c={bus === 'x' ? 'x' : f.c === 'r' ? 'r' : 'a'} t={t} {...FP} />
            <FlowPath pts={[[fx[i], yBrk + 26], [fx[i], yLoad - 30]]} c={f.c} t={t} {...FP} speed={f.c === 'r' ? 220 : 80} />
            <Breaker x={fx[i]} y={yBrk} closed={f.closed} vertical size={46} />
            {f.mark === 'stuck' ? <circle cx={fx[i]} cy={yBrk} r={40} fill="none" stroke={theme.hot} strokeWidth={4} strokeDasharray="8 6" /> : null}
            {f.mark === 'nuisance' ? <circle cx={fx[i]} cy={yBrk} r={40} fill="none" stroke={theme.warn} strokeWidth={4} strokeDasharray="8 6" /> : null}
            <Block x={fx[i]} y={yLoad} w={w * 0.27} h={54} label={f.label} colour={f.c === 'x' ? theme.dead : f.c === 'r' ? theme.hot : flow.a} />
            {f.mark === 'fault' || f.mark === 'stuck' ? (
              <path d={`M${fx[i] + 6} ${yBrk + 44} l-16 26 h14 l-10 24 l26 -32 h-14 l10 -18 z`} fill={theme.hot} stroke="#0b1016" strokeWidth={2} />
            ) : null}
          </g>
        ))}
        <Breaker x={cx} y={yMain} closed={main.closed} vertical size={54} label="Main" labelSide="right" />
        <Source x={cx} y={ySrc} r={26} kind="utility" label="From the transformer" labelBelow={false} />
      </svg>
      <div style={{position: 'absolute', left: x + 24, top: y + H - 86, width: w - 48, height: 66, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', font: `700 ${type.label - 2}px/1.15 ${theme.fontHead}`, color: status.colour}}>{status.text}</div>
    </div>
  );
};

/**
 * The arc flash boundary picture: the gear at the left, heat fading with distance, a working
 * distance and the boundary. No distances are given: they come from the label. `rings` 0..1
 * draws the two lines in; `tie` 0..1 lights the two lines when the label is being read.
 */
export const Boundary: React.FC<{x: number; y: number; w: number; h: number; rings: number; tie?: number; show?: number}> = ({x, y, w, h, rings, tie = 0, show = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const gx = 86; // the gear's face
  const base = h - 128;
  const r1 = w * 0.3;
  const r2 = w * 0.68;
  const k1 = easeOut(clamp(rings * 2));
  const k2 = easeOut(clamp(rings * 2 - 1));
  const arc = (r: number) => `M${gx} ${base - r} A${r} ${r} 0 0 1 ${gx + r} ${base}`;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: s, ...panel, overflow: 'hidden'}}>
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <radialGradient id="heat" cx={gx} cy={base} r={r2 * 1.25} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#ff5a1f" stopOpacity="0.95" />
            <stop offset="0.25" stopColor="#ff7b3a" stopOpacity="0.55" />
            <stop offset="0.55" stopColor="#f5b041" stopOpacity="0.2" />
            <stop offset="0.8" stopColor="#f5b041" stopOpacity="0.04" />
            <stop offset="1" stopColor="#f5b041" stopOpacity="0" />
          </radialGradient>
          <clipPath id="floor">
            <rect x={gx} y={0} width={w} height={base} />
          </clipPath>
        </defs>
        <circle cx={gx} cy={base} r={r2 * 1.25} fill="url(#heat)" clipPath="url(#floor)" />
        <line x1={24} y1={base} x2={w - 24} y2={base} stroke={theme.rule} strokeWidth={3} />
        {/* the gear, seen from the side */}
        <rect x={24} y={base - 250} width={gx - 24} height={250} rx={5} fill="#2a323b" stroke={theme.mute} strokeWidth={2} />
        <rect x={gx - 12} y={base - 150} width={12} height={54} fill={theme.hot} />
        <text x={30} y={base - 262} fill={theme.mute} style={{font: `600 22px ${theme.fontHead}`}}>Gear</text>
        <path d={arc(r1)} fill="none" stroke={tie > 0 ? '#fff' : theme.ink} strokeWidth={tie > 0 ? 5 : 3} strokeDasharray={`${r1 * 1.6 * k1} 4000`} />
        <path d={arc(r2)} fill="none" stroke={theme.warn} strokeWidth={tie > 0 ? 6 : 4} strokeDasharray={`${r2 * 1.6 * k2} 4000`} />
        {/* a figure at the working distance and one outside the boundary */}
        {[{px: gx + r1, c: theme.ink, k: k1}, {px: gx + r2 + 70, c: theme.ok, k: k2}].map((f, i) => (
          <g key={i} opacity={f.k} stroke={f.c} strokeWidth={5} strokeLinecap="round" fill="none">
            <circle cx={f.px} cy={base - 122} r={13} fill={f.c} stroke="none" />
            <path d={`M${f.px} ${base - 106} V${base - 52} M${f.px} ${base - 52} l-14 50 M${f.px} ${base - 52} l14 50 M${f.px - 20} ${base - 84} H${f.px + 20}`} />
          </g>
        ))}
      </svg>
      <div style={{position: 'absolute', left: 28, top: 18, font: `700 ${type.label}px/1.1 ${theme.fontHead}`, color: theme.ink}}>Energy falls off with distance</div>
      <div style={{position: 'absolute', left: gx + r1 - 150, top: base + 14, width: 300, textAlign: 'center', opacity: k1, font: `600 ${type.small}px/1.15 ${theme.fontHead}`, color: theme.ink}}>Working distance</div>
      <div style={{position: 'absolute', left: gx + r2 - 170, top: base + 14, width: 340, textAlign: 'center', opacity: k2, font: `700 ${type.small}px/1.15 ${theme.fontHead}`, color: theme.warn}}>Arc flash boundary</div>
      <div style={{position: 'absolute', left: w - 28 - 700, top: base + 50, width: 700, textAlign: 'right', opacity: k2, font: `500 24px/1.2 ${theme.fontBody}`, color: theme.mute}}>Defined as 1.2 cal/cm²: the onset of a second-degree burn</div>
    </div>
  );
};

/** A sample arc flash label. Every value is left to the site's study: `hi` lights a row (0 none, 1 energy, 2 boundary, 3 date). */
export const SampleLabel: React.FC<{x: number; y: number; w: number; hi: number; show?: number}> = ({x, y, w, hi, show = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const rows = ['Incident energy, at a working distance', 'Arc flash boundary', 'Shock hazard and approach boundaries', 'Study date'];
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, opacity: s, transform: `translateY(${(1 - s) * 10}px)`, borderRadius: 12, overflow: 'hidden', background: '#e9e6dc', boxShadow: '0 10px 30px rgba(0,0,0,.45)'}}>
      <div style={{background: '#e8730c', color: '#111', padding: '10px 22px 12px', font: `800 ${type.body}px/1 ${theme.fontHead}`, letterSpacing: '0.06em'}}>WARNING</div>
      <div style={{padding: '12px 22px 4px', font: `700 ${type.label}px/1.1 ${theme.fontHead}`, color: '#111'}}>Arc flash and shock hazard</div>
      <div style={{padding: '6px 22px 16px'}}>
        {rows.map((r, i) => (
          <div key={r} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, marginTop: 8, padding: '7px 12px 8px', borderRadius: 7, background: hi === i + 1 ? '#fff3c4' : 'transparent', border: `2px solid ${hi === i + 1 ? '#e8730c' : 'transparent'}`}}>
            <div style={{font: `600 ${type.small}px/1.15 ${theme.fontBody}`, color: '#111'}}>{r}</div>
            <div style={{flex: 'none', font: `600 22px/1.1 ${theme.fontBody}`, color: '#6b5a2c', fontStyle: 'italic'}}>from the study</div>
          </div>
        ))}
      </div>
    </div>
  );
};

/** Prove the meter, test the circuit, prove the meter again. `step` 0..3 is how many are done. */
export const LiveDeadLive: React.FC<{x: number; y: number; w: number; step: number; show?: number}> = ({x, y, w, step, show = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const tiles = [
    {head: 'Prove the meter', sub: 'On a known live source', read: 'LIVE', colour: theme.hot},
    {head: 'Test the circuit', sub: 'Every conductor', read: '0 V', colour: theme.ok},
    {head: 'Prove the meter again', sub: 'On the same live source', read: 'LIVE', colour: theme.hot},
  ];
  const gap = 18;
  const tw = (w - gap * 2) / 3;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, display: 'flex', gap, opacity: s}}>
      {tiles.map((tile, i) => {
        const k = easeOut(clamp(step - i));
        return (
          <div key={i} style={{width: tw, boxSizing: 'border-box', padding: '16px 20px 20px', opacity: 0.35 + 0.65 * k, ...panel, border: `2px solid ${k > 0.5 ? tile.colour : theme.rule}`}}>
            <div style={{font: `700 ${type.small}px/1 ${theme.fontHead}`, color: theme.mute}}>{i + 1}</div>
            <div style={{marginTop: 6, font: `700 ${type.label}px/1.1 ${theme.fontHead}`, color: theme.ink}}>{tile.head}</div>
            <div style={{marginTop: 4, font: `500 ${type.small}px/1.2 ${theme.fontBody}`, color: theme.mute}}>{tile.sub}</div>
            <div style={{marginTop: 14, height: 76, borderRadius: 8, background: theme.scr, border: `1px solid ${theme.rule}`, display: 'flex', alignItems: 'center', justifyContent: 'center', font: `700 ${type.h3}px/1 ${theme.fontHead}`, color: k > 0.5 ? theme.scrt : 'transparent'}}>{tile.read}</div>
          </div>
        );
      })}
    </div>
  );
};

/** A padlock and a tag, for the lockout step. */
export const LockAndTag: React.FC<{x: number; y: number; show?: number}> = ({x, y, show = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, padding: '16px 24px 18px', display: 'flex', alignItems: 'center', gap: 22, opacity: s, transform: `translateY(${(1 - s) * 10}px)`, ...panel}}>
      <svg width={150} height={120} viewBox="0 0 150 120">
        <path d="M22 56 V40 a22 22 0 0 1 44 0 V56" fill="none" stroke={theme.mute} strokeWidth={9} />
        <rect x={10} y={54} width={68} height={56} rx={8} fill={theme.hot} />
        <circle cx={44} cy={78} r={7} fill="#0b1016" />
        <rect x={41} y={80} width={6} height={16} fill="#0b1016" />
        <path d="M96 30 h38 a6 6 0 0 1 6 6 v68 a6 6 0 0 1 -6 6 h-38 a6 6 0 0 1 -6 -6 v-68 a6 6 0 0 1 6 -6 z" fill="#f4f1e6" stroke={theme.hot} strokeWidth={4} />
        <circle cx={115} cy={42} r={5} fill="#0b1016" />
        <rect x={98} y={56} width={34} height={7} fill={theme.hot} />
        <rect x={98} y={70} width={34} height={5} fill="#777" />
        <rect x={98} y={82} width={26} height={5} fill="#777" />
      </svg>
      <div>
        <div style={{font: `700 ${type.label}px/1.1 ${theme.fontHead}`, color: theme.ink}}>Lock and tag</div>
        <div style={{marginTop: 6, maxWidth: 380, font: `500 ${type.small}px/1.25 ${theme.fontBody}`, color: theme.mute}}>Each worker's own lock. The tag says who, and why.</div>
      </div>
    </div>
  );
};
