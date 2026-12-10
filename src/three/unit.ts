// A single piece of equipment from the explorer (UPS, ATS, transformer ...) as a 3D shot,
// with the explorer's lighting and ground.
import * as THREE from 'three';
import type {ExModel} from '../explorer';
import type {GL} from './gl';
import {lightBox, makeStage, type StageRig} from './stage';

export type UnitState = StageRig & {gl: GL; m: ExModel; centre: THREE.Vector3; radius: number};

/** Build explorer model `id` (mv, tx, lv, gen, ats, ups, pdu, rack, ch, chw, crah, hall, ct, hx, mon, ctl). */
export function buildUnit(gl: GL, id: string, opt: {fov?: number; pad?: boolean; flowDensity?: number; flowSize?: number} = {}): UnitState {
  const rig = makeStage(gl, opt);
  const m = gl.X.build(id);
  densifyFlows(gl, m, opt.flowDensity ?? FLOW.density, opt.flowSize ?? FLOW.size);
  rig.scene.add(m.root);
  const {centre, radius} = lightBox(rig, m.bbox);
  return Object.assign(rig, {gl, m, centre, radius});
}

/**
 * The explorer spaces its flow particles for a model you can orbit. In a video frame, more and
 * smaller particles read better as a stream with a direction. Change the numbers here to change
 * every unit shot in the series.
 */
export const FLOW = {density: 2, size: 0.78};

/** Re-make each of a model's flows with `density` times the particles at `size` times the size. */
export function densifyFlows(gl: GL, m: ExModel, density: number, size: number) {
  if (density === 1 && size === 1) return;
  type Raw = {o: Record<string, unknown>; pts: THREE.Vector3[]; n: number; sz: number; mesh: THREE.Object3D};
  for (const key of Object.keys(m.flows)) {
    const old = m.flows[key] as unknown as Raw;
    const parent = old.mesh.parent;
    if (parent) parent.remove(old.mesh);
    const f = new gl.X.Flow(m, key, old.pts.map((p) => [p.x, p.y, p.z]), {...old.o, n: Math.max(3, Math.round(old.n * density)), sz: old.sz * size});
    m.flows[key] = f;
  }
}

/** Shadow-cache key for a unit: redraw the shadow map only when casters change. */
export const unitShadowKey = (s: UnitState, extra = '') => `${(s.m._cutK || 0) >= 0.5}|${s.m._applied || ''}|${extra}`;
