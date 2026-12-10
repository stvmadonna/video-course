// The loop diagram the cooling episodes share: servers, CRAH, chiller and cooling tower in a row,
// joined by the air loop, the chilled water loop and the condenser water loop. Each leg of each
// loop is coloured by its temperature and carries a temperature label. Plain 2D (SVG), built on
// FlowPath, so it renders fast and any frame depends only on the time and the props.
//
// Heat moves left to right. In every loop the upper leg carries heat away from the hall and the
// lower leg comes back cooled, so all three loops turn the same way.
import React from 'react';
import {clamp, easeOut, lerp} from '../../lib/ease';
import {theme, type} from '../../theme';
import {toneColour, type Tone} from '../Callout';
import {FlowPath, type Pt} from '../FlowPath';
import {degF, LOOP_ORDER, LOOPS, tempColour, type LoopKey} from './heat';

export type StationKey = 'servers' | 'crah' | 'chiller' | 'tower';
export const STATION_ORDER: StationKey[] = ['servers', 'crah', 'chiller', 'tower'];
const STATION_NAME: Record<StationKey, string> = {servers: 'Servers', crah: 'CRAH', chiller: 'Chiller', tower: 'Cooling tower'};

export type LoopBox = {x: number; y: number; w: number; h: number};

/** Where everything in the diagram is, in video pixels, so a scene can pin its own labels to it. */
export function loopGeometry(box: LoopBox) {
  const sw = Math.min(230, box.w * 0.13);
  const d = sw * 0.25;
  const pitch = (box.w - sw) / 3;
  const cx = STATION_ORDER.map((_, i) => box.x + sw / 2 + i * pitch);
  const yTop = box.y + box.h * 0.25;
  const yBot = box.y + box.h * 0.75;
  const yMid = box.y + box.h * 0.5;
  const loops = LOOP_ORDER.map((key, i) => {
    const xa = cx[i] + d;
    const xb = cx[i + 1] - d;
    return {
      key,
      xa,
      xb,
      mid: (xa + xb) / 2,
      out: [[xa, yMid], [xa, yTop], [xb, yTop], [xb, yMid]] as Pt[],
      back: [[xb, yMid], [xb, yBot], [xa, yBot], [xa, yMid]] as Pt[],
    };
  });
  return {sw, d, cx, yTop, yBot, yMid, loops, top: box.y, bottom: box.y + box.h};
}

export type LoopTemps = {out: number; back: number};
export type HeatLoopsProps = {
  /** Seconds. */
  t: number;
  box: LoopBox;
  /** Leg temperatures in degrees Fahrenheit. Left out, a loop shows its typical pair. */
  temps?: Partial<Record<LoopKey, LoopTemps>>;
  /** The temperature pair a loop's colours span, when it runs away from its typical pair. */
  ranges?: Partial<Record<LoopKey, [number, number]>>;
  /**
   * Draw-on, 0 to 7: servers, air loop, CRAH, chilled water, chiller, condenser water, tower.
   * Fractions bring the next piece in. Default: everything.
   */
  reveal?: number;
  /** Loops to keep bright; the others (and the stations they don't touch) fade by `focusK`. */
  focus?: LoopKey[];
  focusK?: number;
  /** Flow speed per loop, 1 normal, 0 stopped (the particles freeze at `frozenAt`). */
  speed?: Partial<Record<LoopKey, number>>;
  frozenAt?: number;
  /** Temperature labels, 0..1. */
  labels?: number;
  /** A leg whose label is drawn as an alarm: "chw.back", "cw.back" and so on. */
  alarm?: string[];
  /** 0: a chiller sits between the two water loops. 1: a plate heat exchanger (free cooling). */
  hx?: number;
  /** How hard heat is being moved across each station, 0..1 (the moving chevrons). Default 1. */
  heat?: Partial<Record<StationKey, number>>;
  /** A short status line under a station. */
  flags?: Partial<Record<StationKey, {text: string; tone?: Tone; show?: number}>>;
  /** Ring a station, 0..1. */
  lit?: Partial<Record<StationKey, number>>;
  /** Symbols on the chilled water loop, each 0..1: the pumps, and the control valve at the CRAH. */
  pump?: number;
  valve?: number;
  /** How far the control valve is open, 0..1 (it turns the symbol). */
  valveOpen?: number;
  /** The "temperatures are typical" line under the diagram, 0..1. */
  legend?: number;
  opacity?: number;
};

const PIPE = 15;

/** Small chevrons carrying heat from one point to another. */
const Chevrons: React.FC<{x0: number; y0: number; x1: number; y1: number; t: number; k: number; colour?: string; n?: number}> = ({x0, y0, x1, y1, t, k, colour = theme.hot, n = 3}) => {
  if (k <= 0) return null;
  const ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const u = (t * 0.55 + i / n) % 1;
        const o = Math.min(1, u * 5, (1 - u) * 5) * k;
        return (
          <g key={i} transform={`translate(${lerp(x0, x1, u)} ${lerp(y0, y1, u)}) rotate(${ang})`} opacity={o}>
            <path d="M-7 -9 L4 0 L-7 9" fill="none" stroke={colour} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      })}
    </g>
  );
};

/** What is drawn inside each station's box. Coordinates are relative to the station centre. */
const StationArt: React.FC<{k: StationKey; d: number; h: number; t: number; hx: number; heat: number}> = ({k, d, h, t, hx, heat}) => {
  const ink = theme.mute;
  if (k === 'servers') {
    return (
      <g>
        {[-2, -1, 0, 1, 2].map((i) => (
          <rect key={i} x={-d - 44} y={i * 30 - 11} width={62} height={22} rx={4} fill={theme.bg} stroke={ink} strokeWidth={2} />
        ))}
        {[-2, -1, 0, 1, 2].map((i) => (
          <circle key={i} cx={-d - 34} cy={i * 30} r={3.5} fill={theme.ok} />
        ))}
        <Chevrons x0={-d + 22} y0={0} x1={d - 12} y1={0} t={t} k={heat} n={2} />
      </g>
    );
  }
  if (k === 'crah') {
    // the coil: a zig-zag between the air side and the water side
    const pts: string[] = [];
    for (let i = 0; i <= 8; i++) pts.push(`${i % 2 ? 13 : -13} ${lerp(-h * 0.2, h * 0.2, i / 8)}`);
    return (
      <g>
        <path d={`M${pts.join(' L')}`} fill="none" stroke="#c98a4f" strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
        <Chevrons x0={-d + 14} y0={-h * 0.31} x1={d - 14} y1={-h * 0.31} t={t} k={heat} n={2} />
        <Chevrons x0={-d + 14} y0={h * 0.31} x1={d - 14} y1={h * 0.31} t={t + 0.9} k={heat} n={2} />
      </g>
    );
  }
  if (k === 'chiller') {
    const spin = (t * 200 * heat) % 360;
    return (
      <g>
        <g opacity={1 - hx}>
          <circle cx={0} cy={0} r={27} fill={theme.bg} stroke={heat > 0.05 ? theme.ink : theme.dead} strokeWidth={3} />
          <g transform={`rotate(${spin})`}>
            {[0, 120, 240].map((a) => (
              <path key={a} d="M0 0 L0 -20 A20 20 0 0 1 14 -14 Z" fill={heat > 0.05 ? theme.ink : theme.dead} transform={`rotate(${a})`} />
            ))}
          </g>
        </g>
        <g opacity={hx}>
          {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
            <line key={i} x1={i * 7} y1={-h * 0.3} x2={i * 7} y2={h * 0.3} stroke={i % 2 ? '#9fb2c4' : '#d5dee6'} strokeWidth={3} />
          ))}
        </g>
        <Chevrons x0={-d + 14} y0={-h * 0.33} x1={d - 14} y1={-h * 0.33} t={t} k={heat} n={2} />
        <Chevrons x0={-d + 14} y0={h * 0.33} x1={d - 14} y1={h * 0.33} t={t + 0.9} k={heat} n={2} />
      </g>
    );
  }
  // tower: a fan, and heat leaving upward
  const spin = (t * 150 * heat) % 360;
  return (
    <g>
      <g transform={`translate(${d + 8} ${-h * 0.2})`}>
        <ellipse cx={0} cy={0} rx={30} ry={9} fill={theme.bg} stroke={ink} strokeWidth={2.5} />
        <line x1={-26 * Math.cos((spin * Math.PI) / 180)} y1={0} x2={26 * Math.cos((spin * Math.PI) / 180)} y2={0} stroke={theme.ink} strokeWidth={4} strokeLinecap="round" />
      </g>
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={d - 16} y1={i * 22 - 4} x2={d + 32} y2={i * 22 - 4} stroke={ink} strokeWidth={2.5} strokeDasharray="5 6" />
      ))}
      {/* heat leaving upward; kept inside the box so it never crosses the station's name */}
      <Chevrons x0={d + 8} y0={-h * 0.2 - 16} x1={d + 8} y1={-h * 0.5 + 12} t={t} k={heat} n={2} />
    </g>
  );
};

/** A temperature label sitting on a pipe: the leg's name and its temperature. */
const TempChip: React.FC<{x: number; y: number; name: string; f: number; colour: string; alarm: boolean; show: number}> = ({x, y, name, f, colour, alarm, show}) => {
  if (show <= 0) return null;
  const text = degF(f);
  const wName = name.length * 12.2;
  const w = wName + text.length * 15.5 + 46;
  return (
    <g opacity={show} transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-22} width={w} height={44} rx={10} fill="rgba(11,16,22,0.96)" stroke={alarm ? theme.hot : colour} strokeWidth={alarm ? 3.5 : 2.5} />
      <text x={-w / 2 + 16} y={9} fill={theme.ink} style={{font: `500 24px ${theme.fontHead}`}}>
        {name}
      </text>
      <text x={w / 2 - 16} y={10} textAnchor="end" fill={alarm ? theme.hot : theme.warn} style={{font: `700 28px ${theme.fontHead}`}}>
        {text}
      </text>
    </g>
  );
};

/** Pump symbol: a circle with a triangle pointing the way the water goes. */
const PumpSym: React.FC<{x: number; y: number; show: number; dir?: 1 | -1; running?: boolean}> = ({x, y, show, dir = -1, running = true}) =>
  show <= 0 ? null : (
    <g opacity={show} transform={`translate(${x} ${y})`}>
      <circle r={21} fill={theme.bg} stroke={running ? theme.ink : theme.dead} strokeWidth={3.5} />
      <path d={`M${dir * 13} 0 L${-dir * 8} -11 L${-dir * 8} 11 Z`} fill={running ? theme.ink : theme.dead} />
    </g>
  );

/** Control valve symbol: a bow tie with an actuator on top. `open` 0..1 tilts the stem marker. */
const ValveSym: React.FC<{x: number; y: number; show: number; open?: number}> = ({x, y, show, open = 0.55}) =>
  show <= 0 ? null : (
    <g opacity={show} transform={`translate(${x} ${y})`}>
      <path d="M-18 -12 L18 12 L18 -12 L-18 12 Z" fill={theme.bg} stroke={theme.warn} strokeWidth={3.5} strokeLinejoin="round" />
      <line x1={0} y1={0} x2={0} y2={-24} stroke={theme.warn} strokeWidth={3.5} />
      <rect x={-13} y={-42} width={26} height={18} rx={4} fill={theme.warn} />
      <rect x={-13} y={-42} width={26 * clamp(open)} height={18} rx={4} fill="#0b1016" opacity={0.35} />
    </g>
  );

export const HeatLoops: React.FC<HeatLoopsProps> = ({t, box, temps = {}, ranges = {}, reveal = 7, focus, focusK = 1, speed = {}, frozenAt = 0, labels = 1, alarm = [], hx = 0, heat = {}, flags = {}, lit = {}, pump = 0, valve = 0, valveOpen, legend = 0, opacity = 1}) => {
  if (opacity <= 0) return null;
  const g = loopGeometry(box);
  const dimLoop = (k: LoopKey) => (focus && !focus.includes(k) ? lerp(1, 0.22, clamp(focusK)) : 1);
  // a station stays bright if any loop it touches is in focus
  const dimStation = (i: number) => {
    if (!focus) return 1;
    const touches = [LOOP_ORDER[i - 1], LOOP_ORDER[i]].filter(Boolean) as LoopKey[];
    return touches.some((k) => focus.includes(k)) ? 1 : lerp(1, 0.25, clamp(focusK));
  };
  const stationShow = (i: number) => easeOut(clamp(reveal - i * 2));
  const loopShow = (i: number) => clamp(reveal - (i * 2 + 1));
  const hxK = clamp(hx);
  // a short diagram has no room for the second line inside each loop
  const roomy = box.h >= 260;
  return (
    <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity}}>
      {/* station boxes underneath, then the loops, then what is inside each station */}
      {STATION_ORDER.map((k, i) => {
        const s = stationShow(i);
        if (s <= 0) return null;
        const x = g.cx[i];
        const ring = clamp(lit[k] ?? 0);
        const flag = flags[k];
        const name = k === 'chiller' && hxK > 0.5 ? 'Plate heat exchanger' : STATION_NAME[k];
        const fs = flag ? clamp(flag.show ?? 1) : 0;
        return (
          <g key={k} opacity={s * dimStation(i)}>
            <rect x={x - g.sw / 2} y={g.top} width={g.sw} height={box.h} rx={16} fill="rgba(21, 30, 39, 0.78)" stroke={ring > 0 ? theme.warn : theme.rule} strokeWidth={2.5 + ring * 3.5} />
            <text x={x} y={g.top - 18} textAnchor="middle" fill={theme.ink} style={{font: `700 ${type.label}px ${theme.fontHead}`}}>
              {name}
            </text>
            {flag && fs > 0 ? (
              <text x={x} y={g.bottom + 38} textAnchor="middle" fill={toneColour[flag.tone || 'warn']} opacity={fs} style={{font: `600 ${type.small}px ${theme.fontHead}`}}>
                {flag.text}
              </text>
            ) : null}
          </g>
        );
      })}
      {g.loops.map((L, i) => {
        const def = LOOPS[L.key];
        const T = temps[L.key] || {out: def.out, back: def.back};
        const cOut = tempColour(L.key, T.out, ranges[L.key]);
        const cBack = tempColour(L.key, T.back, ranges[L.key]);
        const sp = speed[L.key] ?? 1;
        const show = loopShow(i);
        if (show <= 0) return null;
        const leg = (pts: Pt[], c: string, r: number) => (
          <>
            <FlowPath pts={pts} t={t} c={c} wire wireColor="#0a0f14" size={PIPE * 2.9} on={false} reveal={r} />
            <FlowPath pts={pts} t={t} c={c} wire wireColor={c} size={PIPE * 2.2} on={false} reveal={r} opacity={0.3} />
            <FlowPath pts={pts} t={t} c={c} wire={false} size={PIPE * 0.62} spacing={36} speed={84 * (sp || 1)} still={sp <= 0} frozenAt={frozenAt} reveal={r} />
          </>
        );
        return (
          <g key={L.key} opacity={dimLoop(L.key)}>
            {leg(L.out, cOut, clamp(show * 2))}
            {leg(L.back, cBack, clamp(show * 2 - 1))}
            <text x={L.mid} y={g.yMid + (roomy ? -2 : 11)} textAnchor="middle" fill={theme.ink} opacity={clamp(show * 2)} style={{font: `700 ${roomy ? type.label + 2 : type.small}px ${theme.fontHead}`}}>
              {def.name}
            </text>
            {roomy ? (
              <text x={L.mid} y={g.yMid + 30} textAnchor="middle" fill={theme.mute} opacity={clamp(show * 2)} style={{font: `500 24px ${theme.fontBody}`}}>
                {L.key === 'cw' ? 'open loop' : L.key === 'chw' ? 'closed loop' : 'through the hall'}
              </text>
            ) : null}
            <TempChip x={L.mid} y={g.yTop} name={def.outName} f={T.out} colour={cOut} alarm={alarm.includes(`${L.key}.out`)} show={clamp(show * 2) * clamp(labels)} />
            <TempChip x={L.mid} y={g.yBot} name={def.backName} f={T.back} colour={cBack} alarm={alarm.includes(`${L.key}.back`)} show={clamp(show * 2 - 1) * clamp(labels)} />
            {L.key === 'chw' ? (
              <>
                <PumpSym x={lerp(L.xa, L.xb, 0.86)} y={g.yBot} show={clamp(pump) * clamp(show * 2 - 1)} running={sp > 0} />
                <ValveSym x={lerp(L.xa, L.xb, 0.12)} y={g.yBot} show={clamp(valve) * clamp(show * 2 - 1)} open={valveOpen} />
              </>
            ) : null}
          </g>
        );
      })}
      {STATION_ORDER.map((k, i) => {
        const s = stationShow(i);
        if (s <= 0) return null;
        return (
          <g key={k} opacity={s * dimStation(i)} transform={`translate(${g.cx[i]} ${g.yMid})`}>
            <StationArt k={k} d={g.d} h={box.h} t={t} hx={hxK} heat={clamp(heat[k] ?? 1)} />
          </g>
        );
      })}
      {legend > 0 ? (
        <g opacity={clamp(legend)} transform={`translate(${box.x} ${g.bottom + 86})`}>
          <rect x={0} y={-25} width={118} height={34} rx={6} fill="none" stroke={theme.warn} strokeWidth={1.5} />
          <text x={59} y={0} textAnchor="middle" fill={theme.warn} style={{font: `600 22px ${theme.fontHead}`, letterSpacing: '0.06em'}}>
            TYPICAL
          </text>
          <text x={134} y={1} fill={theme.mute} style={{font: `500 ${type.small}px ${theme.fontBody}`}}>
            Every temperature shown is a typical value. Real setpoints are site settings.
          </text>
        </g>
      ) : null}
    </svg>
  );
};
