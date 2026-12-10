// Episode 10, the hook: a UPS opened for service is a side with nothing behind it. The written
// procedure slides in beside it, its steps tick, and the UPS comes back.
import React from 'react';
import {Callout} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {DocCard} from '../../../src/components/ops/DocCard';
import {partCentre} from '../../../src/explorer';
import {lerp, ramp, sweep, window_} from '../../../src/lib/ease';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D, type SceneApi} from '../../../src/three/Scene3D';
import {driveUnit, frameKey, unitShot, type Rect} from '../../../src/three/shots';
import type {UnitState} from '../../../src/three/unit';
import {MOP_KIND, MOP_TAG, MOP_TITLE, STEPS} from '../content';

type Api = SceneApi<UnitState>;
const part = (api: Api, name: string) => api.project(partCentre(api.state.gl.X, api.state.m, name));

const VIEW: [number, number, number] = [0.45, 0.28, 1];
const FULL: Rect = {x0: 330, y0: 120, x1: 1590, y1: 850};
const RIGHT: Rect = {x0: 880, y0: 130, x1: 1885, y1: 850};

// ---------- s01 to s03 ----------
export const Hook: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const tOpen = lerp(clock.at('s01'), clock.end('s01'), 0.45);
  const t2 = clock.at('s02');
  const e2 = clock.end('s02');
  const t3 = clock.at('s03');
  const tStatic = t3 + 0.5;
  const tNormal = lerp(t3, clock.end('s03'), 0.55);
  const shot = unitShot('ups', (s, tt) => {
    driveUnit(s, tt, {cut: sweep(tt, 1.0, 2.4), states: tt < tOpen ? [] : tt < tStatic ? ['mbyp'] : tt < tNormal ? ['sbyp'] : []});
    poseCamera(s.camera, [frameKey(s, 0, {view: VIEW, rect: FULL}), frameKey(s, t2 + 1.3, {view: VIEW, rect: RIGHT, move: 1.3})], tt);
  });
  // the steps that got the unit here tick quickly; the rest tick as the narration runs
  const done = 4 * ramp(t, t2 + 1.0, t2 + 2.6) + 3 * ramp(t, t2 + 3.6, e2 - 0.2) + ramp(t, tStatic - 0.1, tStatic + 0.3) + ramp(t, tNormal - 0.1, tNormal + 0.3);
  return (
    <Scene3D shot={shot} t={t}>
      {(api) => {
        const inv = part(api, 'Inverter');
        const mb = part(api, 'Maintenance bypass');
        const batt = part(api, 'Battery string');
        return (
          <>
            <Callout x={inv.x} y={inv.y} dx={-60} dy={-290} minY={110} title="Opened for service" sub="This side is exposed" tone="warn" show={window_(t, tOpen + 0.5, tStatic)} />
            <Callout x={mb.x} y={mb.y} dx={-40} dy={300} maxY={860} title="Load on the bypass path" sub="No battery behind it" tone="hot" show={window_(t, tOpen + 1.3, t2 + 0.2)} />
            <Callout x={batt.x} y={batt.y} dx={60} dy={-300} minY={110} title="Battery behind the load again" tone="batt" show={ramp(t, tNormal + 0.3, tNormal + 0.9)} />
            <DocCard x={50} y={128} w={790} kind={MOP_KIND} title={MOP_TITLE} tag={MOP_TAG} rows={STEPS} done={done} open="none" size={28} pad={8} show={ramp(t, t2 + 0.2, t2 + 0.9)} />
          </>
        );
      }}
    </Scene3D>
  );
};
