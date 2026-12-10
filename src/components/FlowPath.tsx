import React from 'react';
import {flow, theme, type FlowKey} from '../theme';

export type Pt = [number, number];

const d = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
export const pathLength = (pts: Pt[]) => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

/**
 * Animated flow particles along a 2D path, in the explorer's flow colours. Must sit inside an <svg>.
 *
 * The particles are a dashed stroke whose offset is speed x time, so a frame depends only on
 * `t`: no state, no randomness. `c` is a flow colour key ('a' utility, 'g' generator, 's'
 * battery, 'x' dead ...) or any CSS colour. A dead or `still` flow freezes at `frozenAt`.
 */
export const FlowPath: React.FC<{
  pts: Pt[];
  /** Seconds. */
  t: number;
  c?: FlowKey | string;
  /** Pixels per second. Negative runs the flow backwards. */
  speed?: number;
  /** Distance between particles, pixels. */
  spacing?: number;
  /** Particle thickness, pixels. */
  size?: number;
  on?: boolean;
  still?: boolean;
  frozenAt?: number;
  /** Draw the conductor under the particles. */
  wire?: boolean;
  wireColor?: string;
  /** 0..1: how much of the path is drawn, for a draw-on entrance. */
  reveal?: number;
  opacity?: number;
}> = ({pts, t, c = 'a', speed = 120, spacing = 46, size = 9, on = true, still = false, frozenAt = 0, wire = true, wireColor, reveal = 1, opacity = 1}) => {
  const colour = (flow as Record<string, string>)[c] || c;
  const dead = c === 'x';
  const len = pathLength(pts);
  const dash = size * 1.9;
  const time = still || dead ? frozenAt : t;
  const shown = Math.max(0, Math.min(1, reveal)) * len;
  const path = d(pts);
  // particles fade in as the conductor finishes drawing
  const pOp = Math.max(0, Math.min(1, (reveal - 0.8) / 0.2)) * (dead || still ? 0.6 : 0.97);
  return (
    <g opacity={opacity}>
      {wire ? <path d={path} fill="none" stroke={wireColor || theme.dead} strokeWidth={Math.max(3, size * 0.45)} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${shown} ${len + 10}`} /> : null}
      {on && pOp > 0 ? <path d={path} fill="none" stroke={colour} strokeOpacity={pOp} strokeWidth={size} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${dash} ${spacing - dash}`} strokeDashoffset={-((speed * time) % spacing)} /> : null}
    </g>
  );
};

/** Position and direction at a fraction 0..1 along a path (for markers that ride a path). */
export function pointAt(pts: Pt[], u: number): {x: number; y: number; angle: number} {
  const len = pathLength(pts);
  let s = Math.max(0, Math.min(1, u)) * len;
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (s <= seg || i === pts.length - 1) {
      const f = seg ? Math.min(1, s / seg) : 0;
      return {x: pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, y: pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f, angle: Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0])};
    }
    s -= seg;
  }
  return {x: pts[0][0], y: pts[0][1], angle: 0};
}
