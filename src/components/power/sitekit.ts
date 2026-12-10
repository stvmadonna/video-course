// Whole-site shots for the power track: the link states and the wide camera the pilot uses,
// so episodes 2 to 5 show the site the same way.
import type {CamKey} from '../../three/camera';
import {NORMAL_LINKS, type SiteLinks} from '../../three/site';

export const POWER_ONLY = {power: true, cool: false, rej: false};
export const ALL = {power: true, cool: true, rej: true};

/** Utility gone: everything upstream of the UPS is dead, the UPS and racks are on battery. */
export const LOST: Partial<SiteLinks> = {util: 'x', mv: 'x', tx: 'x', lv: 'x', ats: 'x', dist: 'x', mech: 'x', ups: 's', pdu: 's', rpp: 's', b: 's'};
/** On generator: the generators feed the transfer point and everything downstream of it. */
export const ON_GEN: Partial<SiteLinks> = {util: 'x', mv: 'x', tx: 'x', lv: 'x', gen: 'g', para: 'g', ats: 'g', dist: 'g', mech: 'g', ups: 'g', pdu: 'g', rpp: 'g', b: 'g'};

export const links = (...over: Array<Partial<SiteLinks>>): SiteLinks => Object.assign({}, NORMAL_LINKS, ...over);

/** The whole site from the front, from d metres away. */
export const wide = (d: number, t = 0, move?: number): CamKey => ({t, pos: [5.5 + 0.055 * d, 0.46 * d, 2 + 0.886 * d], target: [5.5, 0, 2], move});

/** Where things are in the site model (metres), for callouts. */
export const AT = {
  pole: [-22.75, 6.5, 8] as [number, number, number],
  gens: [-10, 4.3, -1.8] as [number, number, number],
  gen1: [-8.5, 4.3, 1] as [number, number, number],
  para: [2.4, 2.6, 0.7] as [number, number, number],
  lv: [3, 2.4, 10.4] as [number, number, number],
  ats: [6.9, 2.5, 9.6] as [number, number, number],
  dist: [9.9, 2.4, 10.4] as [number, number, number],
  ups: [4.6, 2.4, 5] as [number, number, number],
  pdu: [15.3, 2.5, 7.2] as [number, number, number],
  rpp: [19.5, 3.1, 8.4] as [number, number, number],
  racks: [27, 2.6, 0] as [number, number, number],
  plant: [6, 3, -6] as [number, number, number],
};
