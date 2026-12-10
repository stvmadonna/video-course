import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {theme} from '../theme';
import {getGL, type GL} from './gl';
import {quality} from './quality';
import {tuneMaterials, type StageRig} from './stage';

/**
 * A 3D shot: built once per browser tab, then posed for any time on demand.
 *
 * `update` must be a pure function of `t` (seconds, local to the shot). It may not rely on having
 * been called for earlier frames, and it may not use Math.random() or the clock: Remotion renders
 * frames out of order across several tabs. Use `rng(seed)` from lib/ease if you need noise.
 */
export type Shot<S extends StageRig> = {
  key: string;
  build: (gl: GL) => S;
  update: (state: S, t: number, gl: GL) => void;
  /**
   * Optional: a string that changes whenever something that casts a shadow has moved. The shadow
   * map is then redrawn only when the string changes, which saves a full extra pass per frame in
   * shots where only the camera and the flow particles move. Leave it out to redraw every frame.
   */
  shadowKey?: (state: S, t: number) => string;
};

export type Projected = {x: number; y: number; behind: boolean};
export type SceneApi<S> = {
  state: S;
  /** World position to video pixels (0..width, 0..height). Use it to pin callouts to parts. */
  project: (p: THREE.Vector3 | [number, number, number]) => Projected;
};

const tmp = new THREE.Vector3();

export function Scene3D<S extends StageRig>({
  shot,
  t,
  children,
  backdrop = true,
  opacity = 1,
}: {
  shot: Shot<S>;
  /** Shot-local time in seconds. */
  t: number;
  /** Overlay drawn above the 3D picture, with access to the projector. */
  children?: (api: SceneApi<S>) => React.ReactNode;
  backdrop?: boolean;
  opacity?: number;
}) {
  const {width, height} = useVideoConfig();
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const gl = getGL();

  let state = gl.shots.get(shot.key) as S | undefined;
  if (!state) {
    state = shot.build(gl);
    tuneMaterials(gl, state.scene);
    gl.shots.set(shot.key, state);
  }
  const st = state;
  const cam = st.camera;
  const pose = () => {
    const aspect = width / height;
    if (Math.abs(cam.aspect - aspect) > 1e-6) {
      cam.aspect = aspect;
      cam.updateProjectionMatrix();
    }
    shot.update(st, t, gl);
    st.scene.updateMatrixWorld();
    cam.updateMatrixWorld();
  };
  // Posed during render so overlays can project 3D points in the same pass.
  pose();

  const api: SceneApi<S> = {
    state: st,
    project: (p) => {
      if (Array.isArray(p)) tmp.set(p[0], p[1], p[2]);
      else tmp.copy(p);
      tmp.project(cam);
      return {x: ((tmp.x + 1) / 2) * width, y: ((1 - tmp.y) / 2) * height, behind: tmp.z > 1};
    },
  };

  const q = quality();
  const w = Math.round(width * q.scale);
  const h = Math.round(height * q.scale);

  useLayoutEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    pose(); // again, in case another instance of the same shot posed it since render
    const r = gl.renderer;
    const size = r.getSize(new THREE.Vector2());
    if (size.x !== w || size.y !== h) r.setSize(w, h, false);
    const t0 = performance.now();
    if (shot.shadowKey) {
      const key = shot.shadowKey(st, t);
      const tag = st as unknown as {_shadowKey?: string};
      r.shadowMap.autoUpdate = false;
      if (tag._shadowKey !== key) {
        tag._shadowKey = key;
        r.shadowMap.needsUpdate = true;
      }
    } else {
      r.shadowMap.autoUpdate = true;
    }
    r.render(st.scene, cam);
    const t1 = performance.now();
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(r.domElement, 0, 0);
    if (q.perf) {
      // force the copy to finish so the timing is honest
      ctx.getImageData(0, 0, 1, 1);
      console.log(`[perf] ${shot.key} f${frame} draw ${(t1 - t0).toFixed(0)} ms, copy ${(performance.now() - t1).toFixed(0)} ms, calls ${r.info.render.calls}, tris ${r.info.render.triangles}`);
    }
  });

  return (
    <AbsoluteFill style={{opacity}} data-frame={frame}>
      {backdrop ? <AbsoluteFill style={{background: `radial-gradient(120% 95% at 50% 18%, ${theme.st1}, ${theme.st2})`}} /> : null}
      <canvas ref={ref} width={w} height={h} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
      {children ? children(api) : null}
    </AbsoluteFill>
  );
}
