// The explorer's whole-site view as a 3D shot: one building with the roof off and the yard beside
// it. Built from the vendored SITE object, then driven by absolute time.
import * as THREE from 'three';
import {seekFlow, type ExFlow} from '../explorer';
import type {GL} from './gl';
import {makeStage, type StageRig} from './stage';
import {quality} from './quality';

/** What each conductor is carrying: utility, side B utility, generator, stored (battery), bypass, dead. */
export type LinkState = 'u' | 'ub' | 'g' | 's' | 'p' | 'x' | 'i';
export type LinkKey = 'util' | 'mv' | 'tx' | 'lv' | 'ats' | 'dist' | 'mech' | 'gen' | 'para' | 'ups' | 'pdu' | 'rpp' | 'b';
export type SiteLinks = Record<LinkKey, LinkState>;

export const NORMAL_LINKS: SiteLinks = {util: 'u', mv: 'u', tx: 'u', lv: 'u', ats: 'u', dist: 'u', mech: 'u', gen: 'i', para: 'i', ups: 'u', pdu: 'u', rpp: 'u', b: 'ub'};

const DENSITY = 1.5;

/** Where each piece of equipment is, for callouts: [x, top y, z]. Explorer nodes plus the added switchboard. */
export const DIST = {x: 9.9, z: 9.6, h: 2.3};

export type SitePose = {
  links: SiteLinks;
  /** Cooling plant running (water and air flows moving, fans turning). */
  cooling: boolean;
  /** Generators running (exhaust plumes). */
  gens: [boolean, boolean];
  /** Which flow families are drawn at all. */
  show: {power: boolean; cool: boolean; rej: boolean};
  /** Time at which dead conductors and stopped plant froze. Their particles hold that position. */
  frozenAt?: number;
  /** Particle size multiplier: 1 suits the whole-site view, about 0.4 a close-up. */
  flowScale?: number;
  /** Engine start signal (green) running from the transfer switch to the generators. */
  startSignal?: boolean;
};

export type SiteState = StageRig & {
  gl: GL;
  site: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  flows: Array<ExFlow & {g: string; _k?: string; sz: number; sz0?: number}>;
  signal: Array<ExFlow & {g: string; _k?: string; sz: number; sz0?: number}>;
  /** Top-centre of each equipment node (explorer SITE.DEF), for callouts. */
  top: (id: string) => THREE.Vector3;
  box: (id: string) => THREE.Box3;
};

const COL: Record<string, string> = {u: 'a', ub: 'b', g: 'g', s: 's', p: 'p'};

export function buildSite(gl: GL): SiteState {
  const {X} = gl;
  const rig = makeStage(gl, {pad: false});
  const S = X.SITE;
  if (!S.ready) {
    // The explorer's SITE.init expects its interactive Stage. This stand-in gives it the few
    // members it touches; labels and picking are done by the video's own overlay instead.
    const fakeStage = {
      scene: rig.scene,
      pickList: [] as unknown[],
      ticks: [] as unknown[],
      addLab: () => ({el: {className: '', innerHTML: ''}, w: 0, pr: 0}),
      frameBox: () => {},
    };
    S.init(fakeStage);
    addDistribution(gl, S);
  } else {
    rig.scene.add(S.root);
  }
  const flows = S.all() as SiteState['flows'];
  // lights and shadows sized for the whole site
  const box = new THREE.Box3(new THREE.Vector3(-25, 0, -20), new THREE.Vector3(42, 6, 12));
  const c = box.getCenter(new THREE.Vector3());
  const R = box.getSize(new THREE.Vector3()).length() / 2;
  rig.sun.position.copy(c).add(new THREE.Vector3(0.45, 1, 0.6).multiplyScalar(R * 2.2));
  rig.sun.target.position.copy(c);
  const sc = rig.sun.shadow.camera;
  sc.left = sc.bottom = -R * 1.05;
  sc.right = sc.top = R * 1.05;
  sc.near = 0.1;
  sc.far = R * 6;
  sc.updateProjectionMatrix();
  // One shadow map covers the whole 80 m site and is drawn once (the shot's shadowKey is static),
  // so it can afford to be large.
  if (quality().shadow > 0) rig.sun.shadow.mapSize.set(4096, 4096);
  rig.sun.shadow.bias = -0.0005;
  rig.sun.shadow.normalBias = 0.06;
  rig.ground.visible = false;
  rig.camera.near = 0.5;
  rig.camera.far = 600;
  rig.camera.updateProjectionMatrix();
  return Object.assign(rig, {
    gl,
    site: S,
    flows,
    signal: S._signal as SiteState['signal'],
    top: (id: string) => (id === 'dist' ? new THREE.Vector3(DIST.x, DIST.h + 0.4, DIST.z) : (S.nodes[id].top as THREE.Vector3).clone()),
    box: (id: string) => (S.nodes[id].box as THREE.Box3).clone(),
  });
}

/**
 * The explorer's site view runs the transfer switch straight into the UPS. The series teaches the
 * common layout with switchgear on both sides of the transfer point, so this adds a distribution
 * switchboard downstream of the ATS (the explorer's own low-voltage lineup, placed beside it) and
 * re-routes the conductors: ATS to switchboard, switchboard to UPS and to the plant. The
 * generator feeder is moved clear of the new lineup. It also adds the engine start signal.
 * Nothing in the explorer source is changed; this happens on the built scene.
 */
function addDistribution(gl: GL, S: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
  const {X} = gl;
  const holder = new THREE.Group();
  S.root.add(holder);
  const sw = X.build('lv', true).root;
  sw.position.set(DIST.x, 0, DIST.z);
  holder.add(sw);
  X.mergeStatic(holder);
  const drop = (f: ExFlow) => f.mesh.parent && f.mesh.parent.remove(f.mesh);
  const mk = (key: string, pts: number[][], o: Record<string, unknown> = {}) => {
    const f = new X.Flow({root: S.root}, key, pts, {sz: 0.11, sp: 4, den: DENSITY, c: 'a', ...o}) as SiteState['flows'][number];
    f.g = 'power';
    f.mesh.renderOrder = 20;
    return f;
  };
  S.link.ats.forEach(drop);
  S.link.ats = [mk('ats0', [[6.4, 2.6, 9.25], [6.4, 3.4, 9.25], [8.76, 3.4, 9.05], [8.76, 2.7, 9.05]])];
  S.link.dist = [mk('dist0', [[9.6, 2.5, 9.0], [9.6, 3.3, 9.0], [9.6, 3.3, 5], [3.3, 2.75, 5]])];
  drop(S.link.mech[0]);
  S.link.mech[0] = mk('mech0', [[10.6, 2.5, 9.0], [10.9, 3.4, 9.0], [10.9, 3.4, -9.4], [7, 3.4, -9.4], [7, 3.4, -14.5], [7, 5, -17]]);
  S.link.para.forEach(drop);
  S.link.para = [mk('para0', [[2.4, 2.5, 0.7], [2.4, 3.9, 0.7], [7.9, 3.9, 0.7], [7.9, 3.9, 9.3], [7.3, 2.5, 9.6]])];
  // Re-make the explorer's own conductors with more particles per metre. Its spacing suits the
  // far overview; the videos also fly in close, where sparse particles stop reading as a flow.
  for (const key of Object.keys(S.link)) {
    S.link[key] = S.link[key].map((f: any, i: number) => { // eslint-disable-line @typescript-eslint/no-explicit-any
      if (String(f.key).endsWith('0') && ['ats', 'dist', 'para'].includes(key)) return f;
      if (key === 'mech' && i === 0) return f;
      drop(f);
      return mk(f.key, f.pts.map((p: THREE.Vector3) => [p.x, p.y, p.z]), {c: f.d.c});
    });
  }
  // engine start signal: transfer switch to each generator's controller
  const sig = {sz: 0.07, sp: 7, den: 1.4, c: 'sig', on: false};
  S._signal = [
    mk('sig0', [[6.6, 0.3, 9.1], [6.6, 0.3, 7.4], [1.0, 0.3, 7.4], [-1.6, 0.3, 3.4], [-9.25, 0.3, 3.4], [-9.25, 1.9, 2.3]], sig),
    mk('sig1', [[-1.6, 0.3, 3.4], [-4.5, 0.3, -1.8], [-9.25, 0.3, -1.8], [-9.25, 1.9, -3.3]], sig),
  ];
}

/** Put the site's conductors, water, air, fans and exhaust in the given state at time t. */
export function poseSite(st: SiteState, t: number, pose: SitePose) {
  const S = st.site;
  const k0 = pose.flowScale ?? 1;
  const setFlow = (f: SiteState['flows'][number], on: boolean, c: string | null, still: boolean) => {
    if (f.sz0 === undefined) f.sz0 = f.sz;
    f.sz = f.sz0 * k0;
    const k = `${on}|${c}|${still}`;
    if (f._k !== k) {
      f._k = k;
      if (c) f.set({on, c});
      else f.set({on});
      f.still = still;
      f.mat.opacity = still ? 0.55 : 0.95;
    }
    f.mesh.visible = on;
    seekFlow(f, still ? (pose.frozenAt ?? 0) : t);
  };
  for (const key in S.link) {
    const v = pose.links[key as LinkKey];
    const dead = !COL[v];
    for (const f of S.link[key]) setFlow(f, pose.show.power, dead ? 'x' : COL[v], dead);
  }
  for (const key in S.water) for (const f of S.water[key]) setFlow(f, key === 'cw' ? pose.show.rej : pose.show.cool, null, !pose.cooling);
  S.exh.forEach((f: SiteState['flows'][number], i: number) => setFlow(f, pose.show.power && pose.gens[i], null, false));
  for (const f of st.signal) setFlow(f, !!pose.startSignal, null, false);
  // tower and unit fans: angle is rate x time, so any frame stands alone
  const fanT = pose.cooling ? t : (pose.frozenAt ?? 0);
  for (const s of S.sm.spins) {
    if (s.a0 === undefined) s.a0 = s.o.rotation[s.ax];
    s.o.rotation[s.ax] = s.a0 + (s.r0 ? 9 * fanT : 0);
  }
  for (const id in S.nodes) S.nodes[id].halo.visible = false;
}
