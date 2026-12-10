// Shared by the power-track episodes (2 to 5): small helpers for scenes that open up one piece of
// equipment, and a wrapper that cuts between several pictures inside one scene.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {partCentre} from '../../explorer';
import {ramp, sweep} from '../../lib/ease';
import type {SceneClock} from '../../lib/timing';
import {theme} from '../../theme';
import type {SceneApi} from '../../three/Scene3D';
import type {UnitState} from '../../three/unit';

export type Api = SceneApi<UnitState>;

/** Screen position of a named explorer part. */
export const part = (api: Api, name: string) => api.project(partCentre(api.state.gl.X, api.state.m, name));

/** The standard cutaway entrance: the shell fades to glass over the first second and a half. */
export const CUT = (t: number) => sweep(t, 0.45, 1.5);

/** A time a fraction of the way through a segment's narration. */
export const within = (clock: SceneClock, id: string, f: number) => clock.at(id) + (clock.end(id) - clock.at(id)) * f;

/**
 * One picture among several inside a scene. It is mounted only between `from` and `to` (scene
 * seconds), fades in and out over `fade`, and hands its children the time since `from`.
 */
export const Cut: React.FC<{t: number; from: number; to: number; fade?: number; children: (local: number) => React.ReactNode}> = ({t, from, to, fade = 0.3, children}) => {
  if (t < from - fade * 0.5 || t >= to) return null;
  const opacity = Math.min(ramp(t, from - fade * 0.5, from + fade * 0.5), 1 - ramp(t, to - fade, to));
  return <AbsoluteFill style={{opacity}}>{children(t - from)}</AbsoluteFill>;
};

/** The dark 2D backdrop, for laying under a picture that is fading in. */
export const Dark: React.FC<{opacity?: number}> = ({opacity = 1}) => <AbsoluteFill style={{background: `radial-gradient(120% 95% at 50% 18%, ${theme.st1}, ${theme.st2})`, opacity}} />;

/** Which item of a list is being talked about, from the segments that introduce each item. */
export function listState(clock: SceneClock, segs: string[], hasIntro: boolean) {
  const t = clock.t;
  const starts = segs.map((s) => clock.at(s));
  const intro = hasIntro && t < starts[0] - 0.15;
  let cur = 0;
  for (let i = 0; i < starts.length; i++) if (t >= starts[i] - 0.15) cur = i;
  const local = t - starts[cur];
  const next = cur + 1 < starts.length ? starts[cur + 1] : clock.dur;
  const fade = intro ? 1 - ramp(t, starts[0] - 0.5, starts[0] - 0.15) : Math.min(ramp(local, -0.15, 0.2), 1 - ramp(t, next - 0.45, next - 0.15));
  return {starts, intro, cur, local, next, fade};
}

/** Which of several pictures is on screen, from the times each one starts, fading through between them. */
export function phaseAt(t: number, starts: number[], dur: number) {
  let cur = 0;
  for (let i = 0; i < starts.length; i++) if (t >= starts[i] - 0.15) cur = i;
  const local = t - starts[cur];
  const next = cur + 1 < starts.length ? starts[cur + 1] : dur + 1;
  const fade = Math.min(cur === 0 ? 1 : ramp(local, -0.15, 0.2), 1 - ramp(t, next - 0.45, next - 0.15));
  return {cur, local, fade};
}
