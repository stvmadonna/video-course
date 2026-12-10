import React from 'react';
import {clamp, easeOut} from '../lib/ease';
import {theme} from '../theme';

/** Numbered marker for a stop in a 3D or 2D picture. (x, y) is the point it marks. */
export const Badge: React.FC<{x: number; y: number; n: number | string; show?: number; active?: boolean; colour?: string; lift?: number}> = ({x, y, n, show = 1, active = false, colour = '#3b82f6', lift = 46}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const r = active ? 25 : 20;
  return (
    <svg style={{position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none'}} opacity={s}>
      <line x1={x} y1={y} x2={x} y2={y - lift * s + r} stroke="#0b1016" strokeWidth={6} strokeOpacity={0.5} />
      <line x1={x} y1={y} x2={x} y2={y - lift * s + r} stroke={colour} strokeWidth={3} />
      <circle cx={x} cy={y} r={5} fill={colour} stroke="#0b1016" strokeWidth={2} />
      <circle cx={x} cy={y - lift * s} r={r} fill={active ? colour : theme.bg} stroke={active ? '#ffffff' : colour} strokeWidth={3.5} />
      <text x={x} y={y - lift * s + (active ? 9 : 8)} textAnchor="middle" fill="#ffffff" style={{font: `700 ${active ? 27 : 23}px ${theme.fontHead}`}}>
        {n}
      </text>
    </svg>
  );
};
