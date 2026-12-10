// The transfer switch as a posed shot: on utility, start signal out, contacts swinging, on
// generator. The same approach as the pilot's transfer-switch scenes (which keep theirs private),
// so the switch moves the same way wherever the power track shows it.
import * as THREE from 'three';
import type {ExModel} from '../../explorer';
import {clamp, easeInOut} from '../../lib/ease';
import {boxAt, driveUnit} from '../../three/shots';
import type {UnitState} from '../../three/unit';

/** The cabinet without its overhead cables. */
export const ATS_BOX = boxAt([-0.2, 1.35, 0], [1.1, 1.6, 0.5]);

type AtsModel = ExModel & {_arms?: THREE.Object3D[]};

/** The explorer keeps the contact arms private; find them once by seeing what its 'gen' state turns. */
function atsArms(m: AtsModel): THREE.Object3D[] {
  if (m._arms) return m._arms;
  m.apply(['gen']);
  const arms: THREE.Object3D[] = [];
  m.root.traverse((o) => {
    if (!(o as THREE.Mesh).isMesh && Math.abs(o.rotation.x - Math.PI) < 1e-6 && o.children.length === 2) arms.push(o);
  });
  m.apply([]);
  m._applied = '';
  m._cutK = undefined;
  m._arms = arms;
  return arms;
}

/**
 * Pose the transfer switch through one transfer: on utility until `tLost` (if given), dead and
 * calling for the engines from `tSignal`, arms swinging over `swing` seconds from `tSwing`, then
 * on generator. Leave `tSwing` out for a switch that only senses and signals.
 */
export function poseAts(s: UnitState, tt: number, o: {cut: number; tSwing?: number; swing?: number; tSignal?: number}) {
  const arms = atsArms(s.m as AtsModel);
  const sw = o.swing ?? 0.9;
  const k = o.tSwing == null ? 0 : clamp((tt - o.tSwing) / sw);
  const states = k >= 1 ? ['gen'] : k > 0 ? ['xfer'] : o.tSignal != null && tt >= o.tSignal ? ['sense'] : [];
  driveUnit(s, tt, {cut: o.cut, states});
  const ang = easeInOut(k) * Math.PI;
  for (const a of arms) a.rotation.x = ang;
}
