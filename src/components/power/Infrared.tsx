// A false-colour "thermal camera" look for the power-track episodes. It never touches the 3D
// model: `ThermalLayer` sits in a Scene3D's overlay, turns the picture under it into a cool
// duotone with a backdrop filter, and paints each connection's heat on top from a temperature
// ramp. It is an illustration of a thermal image, and its frame says so.
import React from 'react';
import {clamp, easeOut} from '../../lib/ease';
import {theme, type} from '../../theme';
import type {Rect} from '../../three/shots';

/** The ramp, cold to hot: navy, purple, magenta, orange, yellow, white. */
const RAMP: Array<[number, [number, number, number]]> = [
  [0, [10, 14, 58]],
  [0.25, [84, 26, 140]],
  [0.45, [196, 40, 122]],
  [0.65, [255, 106, 42]],
  [0.82, [255, 208, 64]],
  [1, [255, 255, 255]],
];
/** Colour for a level 0..1 on the ramp. */
export function heatColour(level: number, alpha = 1): string {
  const v = clamp(level);
  let i = 0;
  while (i < RAMP.length - 2 && v > RAMP[i + 1][0]) i++;
  const [a, ca] = RAMP[i];
  const [b, cb] = RAMP[i + 1];
  const k = clamp((v - a) / (b - a));
  const c = ca.map((x, j) => Math.round(x + (cb[j] - x) * k));
  return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${alpha})`;
}
export const RAMP_CSS = `linear-gradient(90deg, ${RAMP.map(([p, c]) => `rgb(${c[0]}, ${c[1]}, ${c[2]}) ${p * 100}%`).join(', ')})`;

/** One warm thing in the picture: where it is (video pixels), how big, and how hot (0..1 on the ramp). */
export type HotSpot = {x: number; y: number; r: number; level: number; label?: string};

/** A soft blob whose centre is `level` on the ramp and whose edge cools to nothing. */
const Blob: React.FC<{s: HotSpot}> = ({s}) => {
  const stops = [0, 0.22, 0.45, 0.7, 1].map((d) => `${heatColour(s.level * (1 - d * 0.75), d >= 1 ? 0 : 1 - d * 0.55)} ${d * 100}%`);
  return <div style={{position: 'absolute', left: s.x - s.r, top: s.y - s.r, width: s.r * 2, height: s.r * 2, borderRadius: '50%', background: `radial-gradient(circle, ${stops.join(', ')})`}} />;
};

/**
 * Put this first in a Scene3D's overlay. Inside `rect` the 3D picture turns to thermal colours and
 * each spot glows at its level; everything drawn after it (callouts, notes) stays as it is.
 * `show` 0..1 fades it in.
 */
export const ThermalLayer: React.FC<{rect: Rect; show: number; spots: HotSpot[]; title?: string}> = ({rect, show, spots, title = 'Thermal image'}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const box = {position: 'absolute' as const, left: rect.x0, top: rect.y0, width: rect.x1 - rect.x0, height: rect.y1 - rect.y0, borderRadius: 18};
  return (
    <>
      {/* grey and dim what is underneath, then tint it: dark parts navy, light parts purple */}
      <div style={{...box, opacity: s, backdropFilter: 'grayscale(1) brightness(0.62) contrast(1.25)', WebkitBackdropFilter: 'grayscale(1) brightness(0.62) contrast(1.25)'}} />
      <div style={{...box, opacity: s, background: 'rgb(150, 70, 215)', mixBlendMode: 'multiply'}} />
      <div style={{...box, opacity: s, background: 'rgb(12, 16, 66)', mixBlendMode: 'screen'}} />
      <div style={{...box, opacity: s, overflow: 'hidden'}}>
        {spots.map((sp, i) => (
          <Blob key={i} s={{...sp, x: sp.x - rect.x0, y: sp.y - rect.y0}} />
        ))}
      </div>
      {spots.map((sp, i) =>
        sp.label ? (
          // above the spot, or below it when there is no room above inside the frame
          <div key={i} style={{position: 'absolute', left: sp.x, top: sp.y - sp.r - 60 < rect.y0 ? sp.y + sp.r + 12 : sp.y - sp.r - 12, transform: sp.y - sp.r - 60 < rect.y0 ? 'translate(-50%, 0)' : 'translate(-50%, -100%)', opacity: s, padding: '3px 12px 4px', borderRadius: 7, background: 'rgba(5, 8, 20, 0.86)', border: `1.5px solid ${heatColour(sp.level)}`, font: `700 ${type.small}px/1.1 ${theme.fontHead}`, color: '#fff', whiteSpace: 'nowrap'}}>{sp.label}</div>
        ) : null,
      )}
      {/* the camera's frame, its name and its scale */}
      <div style={{...box, opacity: s, border: '2px solid rgba(255,255,255,.75)', boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: rect.x0 + 18, top: rect.y0 + 14, opacity: s, padding: '4px 14px 6px', borderRadius: 8, background: 'rgba(5, 8, 20, 0.86)', font: `700 ${type.small}px/1.1 ${theme.fontHead}`, color: '#fff'}}>
        {title} <span style={{fontWeight: 500, color: theme.mute}}>· illustration</span>
      </div>
      <ThermalScale x={rect.x1 - 18 - 330} y={rect.y1 - 62} w={330} show={s} />
    </>
  );
};

/** The colour scale of the thermal pictures: cooler to hotter, with no numbers. */
export const ThermalScale: React.FC<{x: number; y: number; w: number; show?: number}> = ({x, y, w, show = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, opacity: show, padding: '6px 12px 8px', boxSizing: 'border-box', borderRadius: 8, background: 'rgba(5, 8, 20, 0.86)'}}>
    <div style={{height: 14, borderRadius: 4, background: RAMP_CSS}} />
    <div style={{marginTop: 4, display: 'flex', justifyContent: 'space-between', font: `600 20px/1 ${theme.fontHead}`, color: theme.mute}}>
      <span>cooler</span>
      <span>hotter</span>
    </div>
  </div>
);

/**
 * Three twin connections as a thermal camera would show them, drawn in 2D: a lug on each phase,
 * coloured by `levels` (0..1 on the ramp) with a spot reading over each.
 */
export const ThermalTwins: React.FC<{x: number; y: number; w: number; h: number; names: string[]; levels: number[]; readings?: string[]; title?: string; show?: number; reveal?: number}> = ({x, y, w, h, names, levels, readings, title = 'Thermal image', show = 1, reveal = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const n = names.length;
  const cw = w / n;
  const k = clamp(reveal);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: s, borderRadius: 18, overflow: 'hidden', background: heatColour(0.06), border: '2px solid rgba(255,255,255,.75)', boxSizing: 'border-box'}}>
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          {levels.map((lv, i) => (
            <radialGradient key={i} id={`twin-${i}-${Math.round(x)}-${Math.round(y)}`} cx="50%" cy="46%" r="62%">
              <stop offset="0" stopColor={heatColour(lv * k)} />
              <stop offset="0.5" stopColor={heatColour(lv * k * 0.82)} />
              <stop offset="1" stopColor={heatColour(lv * k * 0.5)} />
            </radialGradient>
          ))}
        </defs>
        {/* the bar the lugs bolt to */}
        <rect x={0} y={h * 0.2} width={w} height={h * 0.1} fill={heatColour(0.2)} />
        {names.map((_, i) => {
          const cx = cw * (i + 0.5);
          const fill = `url(#twin-${i}-${Math.round(x)}-${Math.round(y)})`;
          return (
            <g key={i}>
              {/* heat spreading into the bar and down the cable */}
              <ellipse cx={cx} cy={h * 0.36} rx={cw * 0.42 * (0.5 + levels[i] * k * 0.6)} ry={h * 0.3 * (0.5 + levels[i] * k * 0.6)} fill={heatColour(levels[i] * k * 0.6, 0.35)} />
              <rect x={cx - cw * 0.11} y={h * 0.5} width={cw * 0.22} height={h * 0.5} fill={heatColour(levels[i] * k * 0.55)} />
              <rect x={cx - cw * 0.17} y={h * 0.18} width={cw * 0.34} height={h * 0.36} rx={8} fill={fill} />
              <circle cx={cx} cy={h * 0.3} r={cw * 0.07} fill={heatColour(levels[i] * k * 0.9)} stroke="rgba(0,0,0,.35)" strokeWidth={2} />
            </g>
          );
        })}
      </svg>
      <div style={{position: 'absolute', left: 16, top: 12, padding: '4px 14px 6px', borderRadius: 8, background: 'rgba(5, 8, 20, 0.86)', font: `700 ${type.small}px/1.1 ${theme.fontHead}`, color: '#fff'}}>
        {title} <span style={{fontWeight: 500, color: theme.mute}}>· illustration</span>
      </div>
      {names.map((nm, i) => (
        <div key={nm} style={{position: 'absolute', left: cw * i, width: cw, bottom: 14, textAlign: 'center'}}>
          {readings ? <div style={{font: `700 ${type.body}px/1.1 ${theme.fontHead}`, color: '#fff', opacity: k}}>{readings[i]}</div> : null}
          <div style={{marginTop: 2, font: `600 ${type.small}px/1.1 ${theme.fontHead}`, color: 'rgba(255,255,255,.8)'}}>{nm}</div>
        </div>
      ))}
    </div>
  );
};
