// One-line diagram pieces, drawn in SVG. Put them inside an <svg> that spans the frame
// (viewBox 0 0 1920 1080). Flows between them are <FlowPath> elements.
import React from 'react';
import {clamp} from '../lib/ease';
import {flow, theme, type} from '../theme';

const txt = (size: number, weight = 600, family: string = theme.fontHead) => ({font: `${weight} ${size}px ${family}`});

/** Equipment block with a name and an optional second line. (x, y) is the centre. */
export const Block: React.FC<{x: number; y: number; w: number; h: number; label: string; sub?: string; colour?: string; lit?: number; show?: number; fill?: string}> = ({x, y, w, h, label, sub, colour = theme.rule, lit = 0, show = 1, fill = theme.panel}) => {
  const s = clamp(show);
  if (s <= 0) return null;
  const lines = label.split('|');
  const lh = type.small + 3;
  const total = lines.length * lh + (sub ? 26 : 0);
  return (
    <g opacity={s} transform={`translate(0 ${(1 - s) * 10})`}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={10} fill={fill} stroke={lit > 0 ? theme.warn : colour} strokeWidth={lit > 0 ? 2 + 3 * lit : 2.5} />
      {lines.map((l, i) => (
        <text key={i} x={x} y={y - total / 2 + lh * (i + 0.78)} textAnchor="middle" fill={theme.ink} style={txt(type.small)}>
          {l}
        </text>
      ))}
      {sub ? (
        <text x={x} y={y - total / 2 + lines.length * lh + 21} textAnchor="middle" fill={theme.mute} style={txt(22, 500, theme.fontBody)}>
          {sub}
        </text>
      ) : null}
    </g>
  );
};

/** Source symbol: a circle with a sine mark (utility) or a G (generator). */
export const Source: React.FC<{x: number; y: number; kind: 'utility' | 'generator'; label: string; r?: number; on?: boolean; show?: number; labelBelow?: boolean}> = ({x, y, kind, label, r = 40, on = true, show = 1, labelBelow = true}) => {
  const s = clamp(show);
  if (s <= 0) return null;
  const c = on ? (kind === 'utility' ? flow.a : flow.g) : theme.mute;
  return (
    <g opacity={s}>
      <circle cx={x} cy={y} r={r} fill={theme.panel} stroke={c} strokeWidth={4} />
      {kind === 'utility' ? (
        <path d={`M${x - r * 0.5} ${y} q${r * 0.25} ${-r * 0.6} ${r * 0.5} 0 t${r * 0.5} 0`} fill="none" stroke={c} strokeWidth={4} strokeLinecap="round" />
      ) : (
        <text x={x} y={y + 13} textAnchor="middle" fill={c} style={txt(38, 700)}>
          G
        </text>
      )}
      <text x={x} y={labelBelow ? y + r + 32 : y - r - 14} textAnchor="middle" fill={theme.ink} style={txt(type.small)}>
        {label}
      </text>
    </g>
  );
};

/**
 * Breaker symbol on a horizontal or vertical conductor. `closed` is 0..1 (animate it to open or
 * close). Red means closed and green means open, the convention on most North American gear.
 */
export const Breaker: React.FC<{x: number; y: number; closed: number; vertical?: boolean; label?: string; labelSide?: 'top' | 'bottom' | 'left' | 'right'; size?: number; show?: number}> = ({x, y, closed, vertical = false, label, labelSide = 'top', size = 44, show = 1}) => {
  const s = clamp(show);
  if (s <= 0) return null;
  const k = clamp(closed);
  const col = k > 0.5 ? '#ef4444' : '#22c55e';
  const state = k > 0.5 ? 'CLOSED' : 'OPEN';
  const lx = labelSide === 'left' ? x - size * 0.8 : labelSide === 'right' ? x + size * 0.8 : x;
  const ly = labelSide === 'top' ? y - size / 2 - 40 : labelSide === 'bottom' ? y + size / 2 + 34 : y - 6;
  const anchor = labelSide === 'left' ? 'end' : labelSide === 'right' ? 'start' : 'middle';
  return (
    <g opacity={s}>
      <g transform={`translate(${x} ${y}) rotate(${vertical ? 90 : 0})`}>
        <rect x={-size / 2} y={-size / 2} width={size} height={size} rx={7} fill={theme.bg} stroke={col} strokeWidth={3.5} />
        <circle cx={-size * 0.28} cy={0} r={4.5} fill={col} />
        <circle cx={size * 0.28} cy={0} r={4.5} fill={col} />
        <line x1={-size * 0.28} y1={0} x2={-size * 0.28 + size * 0.56 * Math.cos(((1 - k) * 38 * Math.PI) / 180)} y2={-size * 0.56 * Math.sin(((1 - k) * 38 * Math.PI) / 180)} stroke={col} strokeWidth={4.5} strokeLinecap="round" />
      </g>
      {label ? (
        <>
          <text x={lx} y={ly} textAnchor={anchor} fill={theme.ink} style={txt(type.small)}>
            {label}
          </text>
          <text x={lx} y={ly + 26} textAnchor={anchor} fill={col} style={txt(22, 700)}>
            {state}
          </text>
        </>
      ) : null}
    </g>
  );
};

/**
 * Transfer switch symbol: a common (load) terminal on the right and a blade that rests on the
 * upper-left contact (normal source) or the lower-left contact (emergency source).
 * `pos` is 0 on normal, 1 on emergency.
 */
export const TransferSym: React.FC<{x: number; y: number; pos: number; size?: number; show?: number}> = ({x, y, pos, size = 70, show = 1}) => {
  const s = clamp(show);
  if (s <= 0) return null;
  const k = clamp(pos);
  const ang = (-26 + 52 * k) * (Math.PI / 180);
  const L = size * 1.25;
  const px = x + size * 0.62;
  const col = k < 0.5 ? flow.a : flow.g;
  return (
    <g opacity={s}>
      <rect x={x - size} y={y - size} width={size * 2} height={size * 2} rx={12} fill={theme.bg} stroke={theme.warn} strokeWidth={3.5} />
      <circle cx={px - L * Math.cos((26 * Math.PI) / 180)} cy={y - L * Math.sin((26 * Math.PI) / 180)} r={7} fill={flow.a} />
      <circle cx={px - L * Math.cos((26 * Math.PI) / 180)} cy={y + L * Math.sin((26 * Math.PI) / 180)} r={7} fill={flow.g} />
      <line x1={px} y1={y} x2={px - L * Math.cos(ang)} y2={y + L * Math.sin(ang)} stroke={col} strokeWidth={7} strokeLinecap="round" />
      <circle cx={px} cy={y} r={8} fill={theme.ink} />
    </g>
  );
};

/** Bus bar: a heavy line with a name. */
export const Bus: React.FC<{x1: number; x2: number; y: number; label?: string; colour?: string; show?: number}> = ({x1, x2, y, label, colour = theme.ink, show = 1}) => {
  const s = clamp(show);
  if (s <= 0) return null;
  return (
    <g opacity={s}>
      <line x1={x1} y1={y} x2={x1 + (x2 - x1) * s} y2={y} stroke={colour} strokeWidth={9} strokeLinecap="round" />
      {label ? (
        <text x={(x1 + x2) / 2} y={y - 16} textAnchor="middle" fill={theme.mute} style={txt(22, 600)}>
          {label}
        </text>
      ) : null}
    </g>
  );
};

/** Plain SVG text label. */
export const Label: React.FC<{x: number; y: number; text: string; size?: number; colour?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; show?: number}> = ({x, y, text, size = type.small, colour = theme.ink, anchor = 'middle', weight = 600, show = 1}) => {
  const s = clamp(show);
  if (s <= 0) return null;
  return (
    <text x={x} y={y} textAnchor={anchor} fill={colour} opacity={s} style={txt(size, weight)}>
      {text}
    </text>
  );
};
