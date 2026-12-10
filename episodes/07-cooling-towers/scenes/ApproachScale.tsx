// A temperature scale for one cooling tower: the outdoor wet-bulb (the limit), the water
// leaving the tower, the water arriving, and the approach between the first two. Plain 2D.
// Every value drawn on it is a typical value and is tagged so by the scene that uses it.
import React from 'react';
import {clamp, easeOut} from '../../../src/lib/ease';
import {flow, theme, type} from '../../../src/theme';
import {degF} from '../../../src/components/cooling/heat';

export type ApproachScaleProps = {
  x: number;
  /** Height of the axis line, video pixels. */
  y: number;
  w: number;
  /** Degrees Fahrenheit. */
  wb: number;
  out: number;
  inn: number;
  min?: number;
  max?: number;
  /** Each 0..1. */
  show?: number;
  showWb?: number;
  showOut?: number;
  showIn?: number;
  showApproach?: number;
  /** Write the values beside the names. Off when the scale only shows which way things move. */
  numbers?: boolean;
  /** Draw the approach as an alarm (it has widened). */
  alarm?: boolean;
  /** Smaller type: for a scale that sits above a quote. */
  compact?: boolean;
  /** Degrees under the ticks. Off when the picture is about direction, not values. */
  tickLabels?: boolean;
  /** A fixed line the leaving water must stay under, and the margin left before it. */
  limit?: {f: number; label: string; show?: number};
  /** The name on the water-leaving marker. */
  outLabel?: string;
};

export const ApproachScale: React.FC<ApproachScaleProps> = ({x, y, w, wb, out, inn, min = 70, max = 100, show = 1, showWb = 1, showOut = 1, showIn = 1, showApproach = 1, numbers = true, alarm = false, compact = false, tickLabels = true, limit, outLabel = 'Water leaving'}) => {
  if (show <= 0) return null;
  const X = (f: number) => x + ((f - min) / (max - min)) * w;
  const ticks: number[] = [];
  for (let f = Math.ceil(min / 5) * 5; f <= max; f += 5) ticks.push(f);
  const kWb = easeOut(clamp(showWb));
  const kOut = easeOut(clamp(showOut));
  const kIn = easeOut(clamp(showIn));
  const kAp = easeOut(clamp(showApproach));
  const xWb = X(wb);
  const xOut = X(out);
  const xIn = X(inn);
  const apCol = alarm ? theme.hot : theme.warn;
  const name = compact ? type.small : type.label;
  const marker = (mx: number, k: number, colour: string, label: string, value: number, up: number, anchor: 'start' | 'middle' | 'end') =>
    k <= 0 ? null : (
      <g opacity={k}>
        <line x1={mx} y1={y - up + 12} x2={mx} y2={y + 16} stroke={colour} strokeWidth={5} strokeLinecap="round" />
        <circle cx={mx} cy={y} r={11} fill={theme.bg} stroke={colour} strokeWidth={5} />
        <text x={mx + (anchor === 'start' ? -4 : anchor === 'end' ? 4 : 0)} y={y - up} textAnchor={anchor} fill={theme.ink} style={{font: `600 ${name}px ${theme.fontHead}`}}>
          {label}
          {numbers ? (
            <tspan dx={12} fill={theme.warn} style={{fontWeight: 700}}>
              {degF(value)}
            </tspan>
          ) : null}
        </text>
      </g>
    );
  return (
    <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: clamp(show)}}>
      <defs>
        <pattern id="apx-hatch" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="16" stroke={theme.mute} strokeWidth="3" opacity="0.55" />
        </pattern>
        <linearGradient id="apx-cool" x1="0" x2="1">
          <stop offset="0" stopColor={flow.cws} />
          <stop offset="1" stopColor={flow.hot} />
        </linearGradient>
      </defs>
      {/* below the wet-bulb: out of reach */}
      {kWb > 0 ? (
        <g opacity={kWb}>
          <rect x={x - 30} y={y - 26} width={Math.max(0, xWb - x + 30)} height={52} rx={8} fill="url(#apx-hatch)" />
          {compact ? null : (
            <text x={xWb - 12} y={y + 64} textAnchor="end" fill={theme.mute} style={{font: `500 ${type.small}px ${theme.fontBody}`}}>
              A tower cannot cool below the wet-bulb
            </text>
          )}
        </g>
      ) : null}
      {/* the axis */}
      <line x1={x - 30} y1={y} x2={x + w + 30} y2={y} stroke={theme.rule} strokeWidth={4} strokeLinecap="round" />
      {ticks.map((f) => (
        <g key={f}>
          <line x1={X(f)} y1={y - 9} x2={X(f)} y2={y + 9} stroke={theme.mute} strokeWidth={2.5} />
          {!tickLabels ? null : (
            <text x={X(f)} y={y + 118} textAnchor="middle" fill={theme.mute} style={{font: `500 24px ${theme.fontBody}`}}>
              {degF(f)}
            </text>
          )}
        </g>
      ))}
      {/* the cooling the tower does: water arrives warm on the right and leaves cooler on the left */}
      {kIn > 0 && kOut > 0 ? <rect x={xOut} y={y - 9} width={Math.max(0, xIn - xOut)} height={18} rx={9} fill="url(#apx-cool)" opacity={0.85 * Math.min(kIn, kOut)} /> : null}
      {marker(xWb, kWb, theme.ink, 'Wet-bulb', wb, compact ? 44 : 62, 'end')}
      {marker(xOut, kOut, flow.cws, outLabel, out, compact ? 84 : 116, 'end')}
      {marker(xIn, kIn, flow.hot, 'Water arriving', inn, compact ? 44 : 62, 'start')}
      {/* the limit, and the margin between the water leaving and it */}
      {limit && (limit.show ?? 1) > 0 ? (
        <g opacity={easeOut(clamp(limit.show ?? 1))}>
          <line x1={X(limit.f)} y1={y - 150} x2={X(limit.f)} y2={y + 44} stroke={theme.hot} strokeWidth={4} strokeDasharray="10 8" strokeLinecap="round" />
          <text x={X(limit.f)} y={y - 166} textAnchor="middle" fill={theme.hot} style={{font: `600 ${name}px ${theme.fontHead}`}}>
            {limit.label}
          </text>
          <path d={`M${xOut + 8} ${y + 44} H${X(limit.f) - 6}`} fill="none" stroke={X(limit.f) - xOut < 160 ? theme.hot : theme.ok} strokeWidth={4.5} strokeLinecap="round" />
          <text x={(xOut + X(limit.f)) / 2} y={y + 84} textAnchor="middle" fill={X(limit.f) - xOut < 160 ? theme.hot : theme.ok} style={{font: `700 ${name}px ${theme.fontHead}`}}>
            Margin
          </text>
        </g>
      ) : null}
      {/* the approach: the gap between the wet-bulb and the water leaving */}
      {kAp > 0 ? (
        <g opacity={kAp}>
          <path d={`M${xWb} ${y + 24} V${y + 44} H${xOut} V${y + 24}`} fill="none" stroke={apCol} strokeWidth={4.5} strokeLinejoin="round" strokeLinecap="round" />
          <text x={(xWb + xOut) / 2} y={y + (compact ? 78 : 84)} textAnchor="middle" fill={apCol} style={{font: `700 ${name}px ${theme.fontHead}`}}>
            Approach{numbers ? ` ${degF(out - wb)}` : ''}
          </text>
        </g>
      ) : null}
    </svg>
  );
};
