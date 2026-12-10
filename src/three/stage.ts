// Scene, lights and ground for a 3D shot: a port of the explorer's Stage (c0-core.js) without the
// interactive parts. Same environment map, hemisphere light, sun and shadow catcher, so models
// look the way they do in the explorer.
import * as THREE from 'three';
import type {GL} from './gl';
import {quality} from './quality';

/** Fill-light levels that stand in for the environment map in 'metal' lighting mode. */
export const LITE = {hemi: 0.85, ambient: 0.25};

/**
 * In 'metal' lighting mode, give the environment map to the materials that visibly reflect it
 * (metals, glass, water) and leave it off everything else. Call after building a shot.
 */
export function tuneMaterials(gl: GL, root: THREE.Object3D) {
  // The explorer's concrete texture is a lattice of specks that lines up into dotted diagonals.
  // In a video about flows drawn as dotted lines that is confusing, so concrete is flat colour here.
  const {X} = gl;
  const conc = new Map<unknown, number>();
  for (const [a, c] of [[{}, 0xa3a29c], [{bg: '#c2c4c1'}, 0xc2c4c1], [{bg: '#b3b4b0'}, 0xb3b4b0]] as Array<[Record<string, unknown>, number]>) conc.set(X.tex('conc', a).image, c);
  root.traverse((o) => {
    const me = o as THREE.Mesh;
    if (!me.isMesh) return;
    for (const m0 of Array.isArray(me.material) ? me.material : [me.material]) {
      const m = m0 as THREE.MeshStandardMaterial;
      if (m && m.map && conc.has(m.map.image)) {
        m.color = X.lin(conc.get(m.map.image) as number);
        m.map = null;
        m.needsUpdate = true;
      }
    }
  });
  if (quality().ibl === 'all') return;
  root.traverse((o) => {
    const me = o as THREE.Mesh;
    if (!me.isMesh) return;
    const list = Array.isArray(me.material) ? me.material : [me.material];
    for (const m0 of list) {
      const m = m0 as THREE.MeshStandardMaterial;
      if (!m || !m.isMeshStandardMaterial || m.userData.tuned) continue;
      m.userData.tuned = 1;
      const shiny = m.metalness >= 0.6 || (m.transparent && m.roughness <= 0.3);
      if (shiny && !m.envMap) {
        m.envMap = gl.env;
        m.needsUpdate = true;
      }
    }
  });
}

export type StageRig = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  sun: THREE.DirectionalLight;
  ground: THREE.Mesh;
  pad: THREE.Mesh;
};

export function makeStage(gl: GL, opt: {fov?: number; pad?: boolean; exposure?: number} = {}): StageRig {
  const {X} = gl;
  const q = quality();
  const scene = new THREE.Scene();
  // Environment lighting on every surface is what the explorer does, and it costs about half of
  // each software-rendered frame. In 'metal' mode only metal and glass keep it (see tuneMaterials)
  // and a stronger sky light fills in for the rest.
  const lite = q.ibl !== 'all';
  scene.environment = lite ? null : gl.env;
  const camera = new THREE.PerspectiveCamera(opt.fov || 32, 16 / 9, 0.1, 3000);
  camera.position.set(6, 4, 9);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a94a0, lite ? LITE.hemi : 0.2));
  if (lite && LITE.ambient) scene.add(new THREE.AmbientLight(0xffffff, LITE.ambient));
  const sun = new THREE.DirectionalLight(0xfff6ea, 1.2);
  sun.castShadow = q.shadow > 0;
  if (q.shadow > 0) sun.shadow.mapSize.set(q.shadow, q.shadow);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);
  scene.add(sun.target);
  const circ = new THREE.CircleGeometry(1, 48);
  const ground = new THREE.Mesh(circ, new THREE.ShadowMaterial({opacity: 0.5}));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  // dark-theme pad, as the explorer's Stage.theme() sets it
  const pad = new THREE.Mesh(circ, new THREE.MeshStandardMaterial({color: X.lin(0x2a3440), roughness: 0.95, metalness: 0, transparent: true, opacity: 0.75}));
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = -0.004;
  pad.visible = opt.pad !== false;
  scene.add(pad);
  return {scene, camera, sun, ground, pad};
}

/** Aim the sun, shadow frustum, ground and clip planes at a bounding box (explorer Stage.frameBox). */
export function lightBox(rig: StageRig, box: THREE.Box3, padScale = 1.9) {
  const c = box.getCenter(new THREE.Vector3());
  const R = box.getSize(new THREE.Vector3()).length() / 2;
  rig.sun.position.copy(c).add(new THREE.Vector3(0.45, 1, 0.6).multiplyScalar(R * 2.2));
  rig.sun.target.position.copy(c);
  const sc = rig.sun.shadow.camera;
  sc.left = sc.bottom = -R * 1.15;
  sc.right = sc.top = R * 1.15;
  sc.near = 0.1;
  sc.far = R * 6;
  sc.updateProjectionMatrix();
  rig.ground.scale.setScalar(R * 4);
  rig.ground.position.set(c.x, 0.001, c.z);
  rig.pad.scale.setScalar(R * padScale);
  rig.pad.position.set(c.x, -0.004, c.z);
  rig.camera.near = Math.max(0.05, R / 60);
  rig.camera.far = R * 40;
  rig.camera.updateProjectionMatrix();
  return {centre: c, radius: R};
}

/**
 * Camera position that frames a box from a view direction, the way the explorer does.
 * `fill` below 1 moves the camera closer (model larger in frame).
 */
export function frameFrom(rig: StageRig, box: THREE.Box3, view: [number, number, number] = [0.55, 0.36, 1], fill = 0.8) {
  const cam = rig.camera;
  const c = box.getCenter(new THREE.Vector3());
  const R = box.getSize(new THREE.Vector3()).length() / 2;
  const f = (cam.fov * Math.PI) / 180;
  const hf = 2 * Math.atan(Math.tan(f / 2) * cam.aspect);
  const dist = (R / Math.sin(Math.min(f, hf) / 2)) * fill;
  const dir = new THREE.Vector3().fromArray(view).normalize();
  const target = new THREE.Vector3(c.x, c.y * 0.92, c.z);
  return {pos: target.clone().addScaledVector(dir, dist), target, dist};
}
