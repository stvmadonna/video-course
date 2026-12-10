// 3D shot helpers the cooling episodes share.
import * as THREE from 'three';
import {partCentre, type ExModel} from '../../explorer';
import {sweep} from '../../lib/ease';
import type {CamKey} from '../../three/camera';
import type {SceneApi, Shot} from '../../three/Scene3D';
import type {SitePose} from '../../three/site';
import {buildUnit, unitShadowKey, type UnitState} from '../../three/unit';

export type UnitApi = SceneApi<UnitState>;
/** Screen position of a named explorer part. */
export const part = (api: UnitApi, name: string) => api.project(partCentre(api.state.gl.X, api.state.m, name));
/** The usual cutaway entrance: closed cabinet, then the shell fades to glass. */
export const CUT = (t: number) => sweep(t, 0.45, 1.5);

/**
 * A shot of one explorer model whose air flows are drawn as separate moving streaks.
 *
 * Unit shots double every flow's particle count, which suits water and power (dots). The
 * explorer's air particles are long streaks, and doubled they join into one unbroken ribbon
 * that no longer shows which way the air is going. So here the air flows alone are re-made:
 * `air` times the explorer's own count (default 1) and `size` times its streak thickness.
 * Use it for the CRAH, the data hall and the cooling tower. Other models: plain `unitShot`.
 */
export function airShot(id: string, pose: (s: UnitState, t: number) => void, opt: {air?: number; size?: number; key?: string} = {}): Shot<UnitState> {
  const air = opt.air ?? 1;
  const size = opt.size ?? 1;
  return {
    key: opt.key || `air-${id}-${air}-${size}`,
    build: (gl) => {
      // flowDensity 2 for the water flows, as unitShot does; the air flows are then put back
      const s = buildUnit(gl, id, {flowDensity: 2, flowSize: 0.78});
      type Raw = {o: Record<string, unknown>; pts: THREE.Vector3[]; n: number; sz: number; mesh: THREE.Object3D; kind: string};
      for (const key of Object.keys(s.m.flows)) {
        const old = s.m.flows[key] as unknown as Raw;
        if (old.kind !== 'air') continue;
        if (old.mesh.parent) old.mesh.parent.remove(old.mesh);
        s.m.flows[key] = new gl.X.Flow(s.m, key, old.pts.map((p) => [p.x, p.y, p.z]), {...old.o, n: Math.max(3, Math.round((old.n / 2) * air)), sz: (old.sz / 0.78) * size});
      }
      return s;
    },
    update: pose,
    shadowKey: (s) => unitShadowKey(s, String(Math.round(((s.m as ExModel & {exT?: number}).exT || 0) * 50))),
  };
}

// ---------- the whole-site view, for cooling ----------

/** Site flows for a cooling shot: water and air, no power conductors. */
export const COOL_ONLY: SitePose['show'] = {power: false, cool: true, rej: true};

/**
 * Site cameras the cooling episodes use. The plant room is at the back of the building and the
 * towers are in the yard behind it, so these look from the hall side, high up.
 */
export const SITE_CAM = {
  /** Hall, plant room and towers in one picture. */
  heatPath: (t = 0, move?: number): CamKey => ({t, pos: [38, 33, 27], target: [14.5, 0, -5.5], move}),
  /** The same picture from further back: room for a full path strip above the towers. */
  wide: (t = 0, move?: number): CamKey => ({t, pos: [46.9, 45.5, 39.4], target: [14.5, 0, -5.5], move}),
  /** The racks and the row of CRAHs. */
  hall: (t = 0, move?: number): CamKey => ({t, pos: [29, 15, 20], target: [18, 1.2, 0.5], move}),
  /** The plant room: chillers, pumps, exchanger, buffer tank. */
  plant: (t = 0, move?: number): CamKey => ({t, pos: [24, 17, 9], target: [6, 1, -9], move}),
  /** The two tower cells, seen over the plant room. */
  towers: (t = 0, move?: number): CamKey => ({t, pos: [27, 14, 2], target: [7, 3, -15.5], move}),
  /** Towers in front, plant room behind: from the yard. */
  yard: (t = 0, move?: number): CamKey => ({t, pos: [30, 17, -38], target: [7, 2.4, -11], move}),
};
