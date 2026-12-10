// Typed, deterministic access to the vendored explorer models.
//
// The explorer animates by adding a time step every animation frame, which depends on wall-clock
// time and on which frames came before. Remotion renders frames out of order and in several
// browser tabs at once, so nothing here may depend on history: every helper takes an absolute
// time in seconds and puts the model in exactly the state it has at that time.
import * as THREE from 'three';
// @ts-ignore generated JS module
import {createExplorer} from './explorer.gen.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
export type ExFlow = {
  key: string;
  on: boolean;
  n: number;
  ph: number[];
  ph0?: number[];
  len: number;
  sp: number;
  mat: THREE.MeshBasicMaterial;
  mesh: THREE.InstancedMesh;
  still?: boolean;
  set(s: {on?: boolean; c?: string | number; sp?: number; rev?: boolean; grad?: unknown}): void;
  update(dt: number): void;
};
export type ExSpin = {o: THREE.Object3D; ax: 'x' | 'y' | 'z'; r0: number; r: number; a0?: number};
export type ExLabel = {o: THREE.Object3D; pi: number | [string, string]; pr: number; inn: boolean; loc: THREE.Vector3};
export type ExModel = {
  id: string;
  root: THREE.Group;
  flows: Record<string, ExFlow>;
  spins: ExSpin[];
  anims: Array<(t: number, dt: number) => void>;
  fxA: Array<(t: number, dt: number) => void>;
  labs: ExLabel[];
  states: Record<string, (m: ExModel) => void>;
  bbox: THREE.Box3;
  view?: [number, number, number];
  cut?: boolean;
  t: number;
  apply(ids: string[]): void;
  applyEx(t: number): void;
  f(keys: string, s: Record<string, unknown>): void;
  rate(o: THREE.Object3D, r: number): void;
  pm: Record<string, THREE.Mesh[]>;
  // bookkeeping added by this wrapper
  _applied?: string;
  _cutK?: number;
  _cutMats?: Map<THREE.Material, THREE.Material>;
};
export type Explorer = {
  THREE: typeof THREE;
  HAS3D: boolean;
  FC: Record<string, number>;
  EQ: Record<string, {n: string; full?: string; parts: Array<[string, string]>; [k: string]: any}>;
  SCN: any[];
  BASE: any;
  SITE: any;
  BUILD: Record<string, (m: ExModel) => void>;
  Flow: new (m: {root: THREE.Object3D}, key: string, pts: number[][], o?: Record<string, unknown>) => ExFlow;
  build(id: string, site?: boolean): ExModel;
  newModel(id: string, site?: boolean): ExModel;
  mat(k: string): THREE.MeshStandardMaterial;
  basic(hex: number, o?: Record<string, unknown>): THREE.MeshBasicMaterial;
  tm(kind: string, a?: Record<string, unknown>, rx?: number, ry?: number, o?: Record<string, unknown>): THREE.MeshStandardMaterial;
  lit(kind: string, a?: Record<string, unknown>): THREE.MeshBasicMaterial;
  tex(kind: string, a?: Record<string, unknown>): THREE.Texture;
  lin(hex: number): THREE.Color;
  refresh(o: THREE.Object3D, m?: ExModel): void;
  /** Merge the static meshes under a group into a few draw calls. */
  mergeStatic(o: THREE.Object3D): void;
  envTex(r: THREE.WebGLRenderer): THREE.Texture;
  prim: Record<string, (...a: any[]) => any>;
  parts: Record<string, (...a: any[]) => any>;
};

export function makeExplorer(): Explorer {
  return createExplorer(THREE) as unknown as Explorer;
}

// ---------- deterministic drivers ----------

/** Put one flow's particles where they are at absolute time t (seconds). */
export function seekFlow(f: ExFlow, t: number) {
  if (!f.ph0) f.ph0 = f.ph.slice();
  for (let i = 0; i < f.n; i++) f.ph[i] = f.ph0[i];
  if (f.on) f.update(t);
}

/**
 * Put a whole model at absolute time t: flows, spinning parts, pointer animations and effects.
 * `spinAngle` lets a shot supply an integrated angle for a part whose speed changes during the
 * shot (an engine fan running up), which a plain rate x time can't express.
 */
export function seekModel(m: ExModel, t: number, spinAngle?: (s: ExSpin, i: number) => number | undefined) {
  m.t = t;
  m.spins.forEach((s, i) => {
    if (s.a0 === undefined) s.a0 = s.o.rotation[s.ax];
    const a = spinAngle ? spinAngle(s, i) : undefined;
    s.o.rotation[s.ax] = s.a0 + (a === undefined ? s.r * t : a);
  });
  for (const k in m.flows) seekFlow(m.flows[k], t);
  for (const a of m.anims) a(t, 0);
  for (const a of m.fxA) a(t, 0);
}

/** Apply a list of the explorer's named states (modes or failure modes). Cheap to call every frame. */
export function applyStates(m: ExModel, ids: string[]) {
  const key = ids.join(',');
  if (m._applied === key) return;
  m.apply(ids);
  m._applied = key;
  // m.apply resets materials, so the cutaway blend has to be laid back on top.
  const k = m._cutK || 0;
  m._cutK = undefined;
  if (k) setCutaway(null, m, k);
}

const ghostTarget = {color: new THREE.Color(0x8fb0d0).convertSRGBToLinear(), opacity: 0.07};

/**
 * Cutaway with a blend. k = 0 is the closed cabinet, k = 1 is the explorer's cutaway (shell panels
 * turned to faint glass, flow particles drawn through everything). Values between fade the shell.
 */
export function setCutaway(_x: Explorer | null, m: ExModel, k: number) {
  k = Math.max(0, Math.min(1, k));
  const q = Math.round(k * 40) / 40;
  if (m._cutK === q) return;
  m._cutK = q;
  m.cut = q > 0.5;
  if (!m._cutMats) m._cutMats = new Map();
  for (const key in m.flows) m.flows[key].mat.depthTest = q < 0.5;
  m.root.traverse((o) => {
    const me = o as THREE.Mesh;
    if (!me.isMesh || (me as unknown as THREE.InstancedMesh).isInstancedMesh || !me.userData._sh) return;
    const base = (me.userData.m0 || me.material) as THREE.MeshStandardMaterial;
    if (q === 0) {
      me.material = base;
      me.castShadow = !!me.userData.cs0;
      return;
    }
    let g = m._cutMats!.get(base) as THREE.MeshStandardMaterial | undefined;
    if (!g) {
      g = base.clone();
      g.transparent = true;
      g.userData.c0 = base.color.clone();
      g.userData.o0 = base.transparent ? base.opacity : 1;
      m._cutMats!.set(base, g);
    }
    g.color.copy(g.userData.c0).lerp(ghostTarget.color, q);
    g.opacity = g.userData.o0 + (ghostTarget.opacity - g.userData.o0) * q;
    g.depthWrite = q < 0.35;
    me.material = g;
    me.castShadow = !!me.userData.cs0 && q < 0.5;
  });
}

/** Explorer label anchors for a model: part name and a function giving its world position. */
export function partAnchors(x: Explorer, m: ExModel) {
  const eq = x.EQ[m.id];
  return m.labs.map((l) => ({
    name: typeof l.pi === 'number' ? eq.parts[l.pi][0] : l.pi[0],
    inner: l.inn,
    priority: l.pr,
    world: (v = new THREE.Vector3()) => l.o.localToWorld(v.copy(l.loc)),
  }));
}

/** World-space centre of the meshes that make up a named part (falls back to the model centre). */
export function partCentre(x: Explorer, m: ExModel, name: string, v = new THREE.Vector3()) {
  const a = partAnchors(x, m).find((p) => p.name === name);
  if (a) return a.world(v);
  return m.bbox.getCenter(v);
}
