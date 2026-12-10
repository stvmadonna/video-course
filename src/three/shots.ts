// Small helpers for writing 3D shots: one for a single piece of equipment, one for the site,
// plus camera conveniences. An episode's scene file is mostly calls to these.
import * as THREE from 'three';
import {applyStates, seekModel, setCutaway, type ExModel, type ExSpin} from '../explorer';
import {VIEW_H, VIEW_W, type CamKey} from './camera';
import type {Shot} from './Scene3D';
import {buildSite, type SiteState} from './site';
import {buildUnit, unitShadowKey, type UnitState} from './unit';

/** A shot of one explorer model. `pose` sets states, cutaway, flows and camera for time t. */
export function unitShot(id: string, pose: (s: UnitState, t: number) => void, opt: {key?: string; fov?: number} = {}): Shot<UnitState> {
  return {
    key: opt.key || 'unit-' + id,
    build: (gl) => buildUnit(gl, id, {fov: opt.fov}),
    update: pose,
    shadowKey: (s) => unitShadowKey(s, String(Math.round(((s.m as ExModel & {exT?: number}).exT || 0) * 50))),
  };
}

/** A shot of the whole site. All site shots share one built model. */
export function siteShot(pose: (s: SiteState, t: number) => void): Shot<SiteState> {
  return {key: 'site', build: buildSite, update: pose, shadowKey: () => 'static'};
}

/**
 * Standard per-frame driver for a unit: named states, cutaway blend (0..1), explode (0..1), then
 * flows and spinning parts at time t.
 */
export function driveUnit(s: UnitState, t: number, o: {states?: string[]; cut?: number; explode?: number; spinAngle?: (sp: ExSpin, i: number) => number | undefined} = {}) {
  applyStates(s.m, o.states || []);
  setCutaway(null, s.m, o.cut ?? 0);
  s.m.applyEx(o.explode ?? 0);
  seekModel(s.m, t, o.spinAngle);
}

/** A rectangle of the video frame, in pixels. */
export type Rect = {x0: number; y0: number; x1: number; y1: number};
/** The part of the frame left clear by the chapter bar, a path strip and two-line captions. */
export const SAFE_RECT: Rect = {x0: 90, y0: 214, x1: 1830, y1: 860};
/** The same without a path strip. */
export const SAFE_RECT_TALL: Rect = {x0: 90, y0: 104, x1: 1830, y1: 860};

const scratch = new THREE.PerspectiveCamera();
const v = new THREE.Vector3();

/**
 * Find the camera that looks at a box from direction `view` and fits the whole box inside `rect`
 * as large as it will go, and the picture shift that centres it there. `zoom` above 1 goes closer
 * than the fit (the box then overflows the rectangle).
 */
export function frameInto(box: THREE.Box3, view: [number, number, number], rect: Rect = SAFE_RECT, o: {fov?: number; zoom?: number} = {}) {
  const c = box.getCenter(new THREE.Vector3());
  const dir = new THREE.Vector3().fromArray(view).normalize();
  const corners: THREE.Vector3[] = [];
  for (let i = 0; i < 8; i++) corners.push(new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z));
  const cam = scratch;
  cam.fov = o.fov ?? 32;
  cam.aspect = VIEW_W / VIEW_H;
  cam.near = 0.01;
  cam.far = 1e5;
  cam.updateProjectionMatrix();
  const measure = (d: number) => {
    cam.position.copy(c).addScaledVector(dir, d);
    cam.lookAt(c);
    cam.updateMatrixWorld();
    const b = {x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, ok: true};
    for (const p of corners) {
      v.copy(p).project(cam);
      if (v.z > 1 || v.z < -1) b.ok = false;
      const px = ((v.x + 1) / 2) * VIEW_W;
      const py = ((1 - v.y) / 2) * VIEW_H;
      b.x0 = Math.min(b.x0, px);
      b.x1 = Math.max(b.x1, px);
      b.y0 = Math.min(b.y0, py);
      b.y1 = Math.max(b.y1, py);
    }
    return b;
  };
  const R = box.getSize(new THREE.Vector3()).length() / 2;
  let lo = R * 1.02;
  let hi = R * 60;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    const b = measure(mid);
    if (b.ok && b.x1 - b.x0 <= rect.x1 - rect.x0 && b.y1 - b.y0 <= rect.y1 - rect.y0) hi = mid;
    else lo = mid;
  }
  const b = measure(hi / (o.zoom ?? 1));
  const shift: [number, number] = [(rect.x0 + rect.x1) / 2 - (b.x0 + b.x1) / 2, (rect.y0 + rect.y1) / 2 - (b.y0 + b.y1) / 2];
  return {pos: cam.position.toArray() as [number, number, number], target: c.toArray() as [number, number, number], shift};
}

/**
 * A camera key that frames the unit (or a box inside it) from a view direction, fitted into
 * `rect` (default: the area clear of the path strip and the captions). Give two keys with
 * different boxes, the later one with `move`, for a camera move between them.
 */
export function frameKey(s: UnitState, t: number, o: {view?: [number, number, number]; box?: THREE.Box3; rect?: Rect; zoom?: number; move?: number; fov?: number} = {}): CamKey {
  const f = frameInto(o.box || s.m.bbox, o.view || s.m.view || [0.55, 0.36, 1], o.rect || SAFE_RECT, {fov: o.fov, zoom: o.zoom});
  return {t, pos: f.pos, target: f.target, shift: f.shift, move: o.move, fov: o.fov};
}

/** Box around a point, for framing a region of a model: centre and half-size in metres. */
export const boxAt = (c: [number, number, number], half: [number, number, number]) => new THREE.Box3(new THREE.Vector3(c[0] - half[0], c[1] - half[1], c[2] - half[2]), new THREE.Vector3(c[0] + half[0], c[1] + half[1], c[2] + half[2]));

/**
 * Slide the whole 3D picture on screen without changing the camera: positive dx moves it right,
 * positive dy moves it down (video pixels at 1920x1080). Use it to keep the subject clear of a
 * panel, a timeline or the captions. Call it every frame from the shot's pose function.
 */
export function shiftView(cam: THREE.PerspectiveCamera, dx: number, dy: number, w = 1920, h = 1080) {
  const v = cam.view;
  if (!dx && !dy) {
    if (v && v.enabled) cam.clearViewOffset();
    return;
  }
  if (v && v.enabled && v.offsetX === -dx && v.offsetY === -dy && v.fullWidth === w) return;
  cam.setViewOffset(w, h, -dx, -dy, w, h);
}
