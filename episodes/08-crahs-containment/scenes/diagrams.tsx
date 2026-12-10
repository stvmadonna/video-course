// Episode 8, the 2D scenes: what the CRAH controls (the loop diagram with its valve, then the
// inlet temperature target), and the interview line.
import React from 'react';
import {Note} from '../../../src/components/Callout';
import {Backdrop, QuoteCard} from '../../../src/components/Cards';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {PathStrip} from '../../../src/components/Sequence';
import {HeatLoops, type LoopBox} from '../../../src/components/cooling/HeatLoops';
import {HEAT_STOPS, STOP, STRIP_Y, degF} from '../../../src/components/cooling/heat';
import {clamp, easeInOut, easeOut, lerp, ramp, window_} from '../../../src/lib/ease';
import {flow, theme, type} from '../../../src/theme';
import {AIR, INLET_RANGE} from '../content';

const BOX: LoopBox = {x: 110, y: 244, w: 1700, h: 250};

/**
 * A temperature scale for the air at the server inlet: the recommended band, and a marker for
 * the inlet reading. With `numbers` off it is a picture only (used above the interview line).
 */
const InletScale: React.FC<{x: number; y: number; w: number; inlet: number; show?: number; showBand?: number; showInlet?: number; numbers?: boolean; compact?: boolean}> = ({x, y, w, inlet, show = 1, showBand = 1, showInlet = 1, numbers = true, compact = false}) => {
  if (show <= 0) return null;
  const min = 55;
  const max = 95;
  const X = (f: number) => x + ((f - min) / (max - min)) * w;
  const ticks: number[] = [];
  for (let f = min; f <= max; f += 5) ticks.push(f);
  const kB = easeOut(clamp(showBand));
  const kI = easeOut(clamp(showInlet));
  const x0 = X(INLET_RANGE.lo);
  const x1 = X(INLET_RANGE.hi);
  const name = compact ? type.small : type.label;
  return (
    <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: clamp(show)}}>
      <line x1={x - 30} y1={y} x2={x + w + 30} y2={y} stroke={theme.rule} strokeWidth={4} strokeLinecap="round" />
      {ticks.map((f) => (
        <g key={f}>
          <line x1={X(f)} y1={y - 9} x2={X(f)} y2={y + 9} stroke={theme.mute} strokeWidth={2.5} />
          {numbers && f % 10 === 0 ? (
            <text x={X(f)} y={y + 148} textAnchor="middle" fill={theme.mute} style={{font: `500 24px ${theme.fontBody}`}}>
              {degF(f)}
            </text>
          ) : null}
        </g>
      ))}
      {kB > 0 ? (
        <g opacity={kB}>
          <rect x={x0} y={y - 24} width={(x1 - x0) * kB} height={48} rx={10} fill={theme.ok} opacity={0.24} />
          <rect x={x0} y={y - 24} width={(x1 - x0) * kB} height={48} rx={10} fill="none" stroke={theme.ok} strokeWidth={3} />
          <text x={(x0 + x1) / 2} y={y + (compact ? 62 : 66)} textAnchor="middle" fill={theme.ok} style={{font: `700 ${name}px ${theme.fontHead}`}}>
            Recommended at the server inlet
          </text>
          {numbers ? (
            <>
              <text x={x0} y={y - 40} textAnchor="middle" fill={theme.ok} style={{font: `600 ${type.small}px ${theme.fontHead}`}}>
                64.4°F (18°C)
              </text>
              <text x={x1} y={y - 40} textAnchor="middle" fill={theme.ok} style={{font: `600 ${type.small}px ${theme.fontHead}`}}>
                80.6°F (27°C)
              </text>
              <text x={(x0 + x1) / 2} y={y + 102} textAnchor="middle" fill={theme.mute} style={{font: `500 ${type.small}px ${theme.fontBody}`}}>
                The ASHRAE recommended range, a published guideline
              </text>
            </>
          ) : null}
        </g>
      ) : null}
      {kI > 0 ? (
        <g opacity={kI}>
          <line x1={X(inlet)} y1={y - (compact ? 50 : 70)} x2={X(inlet)} y2={y + 16} stroke={flow.air} strokeWidth={5} strokeLinecap="round" />
          <circle cx={X(inlet)} cy={y} r={11} fill={theme.bg} stroke={flow.air} strokeWidth={5} />
          <text x={X(inlet)} y={y - (compact ? 62 : 84)} textAnchor="middle" fill={theme.ink} style={{font: `600 ${name}px ${theme.fontHead}`}}>
            Rack inlet
            {numbers ? (
              <tspan dx={12} fill={theme.warn} style={{fontWeight: 700}}>
                typical: about {degF(inlet)}
              </tspan>
            ) : null}
          </text>
        </g>
      ) : null}
    </svg>
  );
};

/** Two sliders that move together: more water through the coil, cooler supply air. No numbers. */
const ValveLink: React.FC<{k: number; show: number}> = ({k, show}) => {
  if (show <= 0) return null;
  const y = 668;
  const tracks = [
    {x: 250, title: 'Valve', lo: 'less water', hi: 'more water', colour: flow.cold},
    {x: 1110, title: 'Supply air', lo: 'warmer', hi: 'cooler', colour: flow.air},
  ];
  const w = 560;
  const kx = lerp(0.22, 0.8, easeInOut(clamp(k)));
  return (
    <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: clamp(show)}}>
      {tracks.map((tr) => (
        <g key={tr.title}>
          <text x={tr.x} y={y - 54} fill={theme.ink} style={{font: `700 ${type.body}px ${theme.fontHead}`}}>
            {tr.title}
          </text>
          <line x1={tr.x} y1={y} x2={tr.x + w} y2={y} stroke={theme.rule} strokeWidth={14} strokeLinecap="round" />
          <line x1={tr.x} y1={y} x2={tr.x + w * kx} y2={y} stroke={tr.colour} strokeWidth={14} strokeLinecap="round" />
          <circle cx={tr.x + w * kx} cy={y} r={20} fill={theme.bg} stroke={tr.colour} strokeWidth={6} />
          <text x={tr.x} y={y + 58} fill={theme.mute} style={{font: `500 ${type.small}px ${theme.fontBody}`}}>
            {tr.lo}
          </text>
          <text x={tr.x + w} y={y + 58} textAnchor="end" fill={theme.mute} style={{font: `500 ${type.small}px ${theme.fontBody}`}}>
            {tr.hi}
          </text>
        </g>
      ))}
      <path d={`M${905} ${y} h110 m-26 -24 l26 24 l-26 24`} fill="none" stroke={theme.mute} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- s16 to s17: what the CRAH controls ----------
export const Controls: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t16 = clock.at('s16');
  const e16 = clock.end('s16');
  const t17 = clock.at('s17');
  const e17 = clock.end('s17');
  const tValve = lerp(t16, e16, 0.3);
  const k = ramp(t, tValve + 0.8, e16 - 0.4);
  return (
    <Backdrop>
      <PathStrip stops={HEAT_STOPS} active={STOP.crah} lit={STOP.crah + 1} t={t} y={STRIP_Y} c="warm" />
      <HeatLoops t={t} box={BOX} reveal={ramp(t, 0.2, 1.2) * 7} focus={['air', 'chw']} focusK={ramp(t, 0.9, 1.5)} valve={ramp(t, tValve, tValve + 0.5)} valveOpen={lerp(0.25, 0.85, easeInOut(k))} lit={{crah: window_(t, tValve, t17, 0.4, 0.4)}} flags={{crah: {text: 'Valve: holds the supply air temperature', tone: 'a', show: window_(t, tValve + 0.2, t17 + 0.2)}}} />
      <ValveLink k={k} show={window_(t, tValve + 0.3, t17 - 0.1)} />
      <InletScale x={330} y={680} w={1260} inlet={AIR.inlet} show={ramp(t, t17 + 0.1, t17 + 0.6)} showInlet={ramp(t, t17 + 0.5, t17 + 1.1)} showBand={ramp(t, lerp(t17, e17, 0.3), lerp(t17, e17, 0.3) + 0.8)} />
      <Note x={60} y={790} maxWidth={900} text="Typical values. Setpoints are site settings." show={window_(t, 1.6, t17 - 0.1)} />
    </Backdrop>
  );
};

// ---------- s33 to s34: the interview line ----------
export const Soundbite: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t34 = clock.at('s34');
  return (
    <Backdrop>
      <InletScale x={420} y={300} w={1080} inlet={AIR.inlet} compact numbers={false} show={ramp(t, 0.1, 0.7)} showInlet={ramp(t, 0.6, 1.2)} />
      <QuoteCard show={ramp(t, 0.2, 0.7)} textShow={ramp(t, t34 + 0.1, t34 + 0.7)} eyebrow="One line to keep for an interview" y={490}>
        <span style={{color: theme.warn}}>Measure at the server inlet.</span> That is the only temperature the load feels.
      </QuoteCard>
    </Backdrop>
  );
};
