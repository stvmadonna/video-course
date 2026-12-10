// The heat path that the three cooling episodes (6 to 8) share: its eight stops, where they sit
// in the site model, the three loops with their typical temperatures, and the colour of water or
// air at a given temperature.
//
// Every temperature here is a typical value from the course's reference site (58 and 70 F chilled
// water, 85 and 95 F condenser water, 72 and 95 F air). Wherever one is shown it is labelled
// typical: real setpoints are site settings.
import type {Stop} from '../Sequence';
import {clamp} from '../../lib/ease';
import {flow} from '../../theme';

/** The stops heat passes on its way from a server to the sky. */
export const HEAT_STOPS: Stop[] = [
  {label: 'Servers', short: 'Servers'},
  {label: 'Hall air', short: 'Hall air'},
  {label: 'CRAH coil', short: 'CRAH coil'},
  {label: 'Chilled water', short: 'Chilled water'},
  {label: 'Chiller', short: 'Chiller'},
  {label: 'Condenser water', short: 'Condenser water'},
  {label: 'Cooling tower', short: 'Cooling tower'},
  {label: 'Outside air', short: 'Outside air'},
];
/** Indexes into HEAT_STOPS, so scenes can name a stop instead of counting. */
export const STOP = {servers: 0, air: 1, crah: 2, chw: 3, chiller: 4, cw: 5, tower: 6, sky: 7} as const;
/** Where the path strip sits, just under the chapter bar (the same place as in episode 1). */
export const STRIP_Y = 92;

/** Where each stop is in the 3D site model (metres), for numbered badges. */
export const HEAT_AT: Array<[number, number, number]> = [
  [25, 2.4, 1.2],
  [19.5, 3.3, 0],
  [13.2, 2.5, 1.8],
  [12.7, 3.9, -5.4],
  [4.3, 2.7, -4],
  [-0.7, 4.2, -9],
  [3.5, 5.9, -17],
  [10.5, 8.6, -17],
];

export type LoopKey = 'air' | 'chw' | 'cw';
export const LOOP_ORDER: LoopKey[] = ['air', 'chw', 'cw'];

/**
 * One loop: its name, the names of its two legs, typical temperatures (degrees Fahrenheit) and
 * the explorer's flow colours for its cool and warm ends. `out` is the leg carrying heat away
 * from the hall, `back` is the leg coming back cooled.
 */
export type LoopDef = {name: string; outName: string; backName: string; out: number; back: number; cold: string; hot: string};
export const LOOPS: Record<LoopKey, LoopDef> = {
  air: {name: 'Air', outName: 'Hot air', backName: 'Supply air', out: 95, back: 72, cold: flow.air, hot: flow.airh},
  chw: {name: 'Chilled water', outName: 'Return', backName: 'Supply', out: 70, back: 58, cold: flow.cold, hot: flow.warm},
  cw: {name: 'Condenser water', outName: 'To the tower', backName: 'From the tower', out: 95, back: 85, cold: flow.cws, hot: flow.hot},
};

const hex = (c: string) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
/** Blend two #rrggbb colours. */
export function mix(a: string, b: string, k: number): string {
  const p = hex(a);
  const q = hex(b);
  const u = clamp(k);
  return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * u)).join(',')})`;
}

/**
 * Colour of a loop's water or air at temperature `f` (degrees Fahrenheit): the loop's cool
 * colour at its typical cool temperature, its warm colour at its typical warm temperature, and
 * a blend between. Above the warm end it keeps the warm colour. `range` replaces the typical
 * pair, for a mode where the whole loop runs colder (free cooling).
 */
export function tempColour(loop: LoopKey, f: number, range?: [number, number]): string {
  const d = LOOPS[loop];
  const lo = range ? range[0] : d.back;
  const hi = range ? range[1] : d.out;
  return mix(d.cold, d.hot, (f - lo) / Math.max(1e-6, hi - lo));
}

/** "58°F": every temperature on screen is written the same way. */
export const degF = (f: number) => `${Math.round(f)}°F`;
