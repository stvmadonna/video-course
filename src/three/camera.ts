import * as THREE from 'three';
import {easeInOut, clamp} from '../lib/ease';

export type CamKey = {
  /** Time in seconds (local to the shot) at which the camera is exactly here. */
  t: number;
  pos: [number, number, number];
  target: [number, number, number];
  fov?: number;
  /** Hold: stay at this key until the next one's move starts `move` seconds before its time. */
  move?: number;
  /**
   * Slide the finished picture on screen by this many video pixels (right, down) without changing
   * the perspective. `frameKey` fills it in so a model sits in the clear part of the frame.
   */
  shift?: [number, number];
};

/** Video size the shift is measured in. */
export const VIEW_W = 1920;
export const VIEW_H = 1080;

const a = new THREE.Vector3();
const b = new THREE.Vector3();

/**
 * Pose a camera from keyframes at absolute time t. Between keys it eases; if the later key has
 * `move`, the camera holds at the earlier key and only travels during the last `move` seconds.
 * Pure function of t, so any frame can be rendered on its own.
 */
export function poseCamera(cam: THREE.PerspectiveCamera, keys: CamKey[], t: number, drift = 0, baseFov = 32) {
  let i = 0;
  while (i < keys.length - 1 && keys[i + 1].t <= t) i++;
  const k0 = keys[i];
  const k1 = keys[Math.min(i + 1, keys.length - 1)];
  let u = 0;
  if (k1 !== k0) {
    const start = k1.move != null ? Math.max(k0.t, k1.t - k1.move) : k0.t;
    u = easeInOut(clamp((t - start) / Math.max(1e-6, k1.t - start)));
  }
  a.fromArray(k0.pos).lerp(b.fromArray(k1.pos), u);
  cam.position.copy(a);
  a.fromArray(k0.target).lerp(b.fromArray(k1.target), u);
  if (drift) {
    // slow orbit around the target so a held shot never looks frozen
    const off = cam.position.clone().sub(a);
    off.applyAxisAngle(new THREE.Vector3(0, 1, 0), drift * (t - k0.t));
    cam.position.copy(a).add(off);
  }
  cam.lookAt(a);
  const f0 = k0.fov ?? baseFov;
  const f1 = k1.fov ?? baseFov;
  const fov = f0 + (f1 - f0) * u;
  if (Math.abs(fov - cam.fov) > 1e-4) {
    cam.fov = fov;
    cam.updateProjectionMatrix();
  }
  if (k0.shift || k1.shift) {
    const s0 = k0.shift || [0, 0];
    const s1 = k1.shift || [0, 0];
    cam.setViewOffset(VIEW_W, VIEW_H, -(s0[0] + (s1[0] - s0[0]) * u), -(s0[1] + (s1[1] - s0[1]) * u), VIEW_W, VIEW_H);
  }
}
