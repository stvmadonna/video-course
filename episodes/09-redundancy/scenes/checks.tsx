// Episode 9, what a technician answers before any unit comes out of service: four questions on
// the left, one piece of equipment on the right for each.
import React from 'react';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {CHECK_RECT, CheckScene, NOTE_Y, PANEL_W} from '../../../src/components/ops/CheckPanel';
import {partCentre} from '../../../src/explorer';
import {ramp} from '../../../src/lib/ease';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D, type SceneApi} from '../../../src/three/Scene3D';
import {boxAt, driveUnit, frameKey, unitShot} from '../../../src/three/shots';
import type {UnitState} from '../../../src/three/unit';
import {CHECKS} from '../content';

type Api = SceneApi<UnitState>;
const part = (api: Api, name: string) => api.project(partCentre(api.state.gl.X, api.state.m, name));
const noteX = PANEL_W + 30;

const chiller = unitShot('ch', (s, tt) => {
  driveUnit(s, tt, {cut: 1});
  poseCamera(s.camera, [frameKey(s, 0, {rect: CHECK_RECT, zoom: 1.22})], tt);
});
const gens = unitShot('gen', (s, tt) => {
  driveUnit(s, tt, {cut: 1, states: ['first', 'nostart']});
  poseCamera(s.camera, [frameKey(s, 0, {view: [0.6, 0.36, 1], rect: CHECK_RECT, zoom: 1.12})], tt);
});
const ups = unitShot('ups', (s, tt) => {
  driveUnit(s, tt, {cut: 1, states: ['mbyp']});
  poseCamera(s.camera, [frameKey(s, 0, {view: [0.45, 0.28, 1], rect: CHECK_RECT, zoom: 1.18})], tt);
});
const rack = unitShot('rack', (s, tt) => {
  driveUnit(s, tt, {cut: 1, states: ['aloss']});
  poseCamera(s.camera, [frameKey(s, 0, {view: [0.75, 0.24, -1], box: boxAt([0, 1.2, -0.1], [0.42, 1.05, 0.55]), rect: CHECK_RECT})], tt);
});

// ---------- s28 to s32 ----------
export const Checks: React.FC<SceneProps> = ({clock}) => (
  <CheckScene
    clock={clock}
    title="Before a unit comes out"
    items={CHECKS}
    picture={(cur, local) =>
      cur === 0 ? (
        <Scene3D shot={chiller} t={local}>
          {(api) => {
            const ev = part(api, 'Evaporator');
            return (
              <>
                <Callout x={ev.x} y={ev.y} dx={-80} dy={-330} minY={110} title="How many must run today?" sub="Load grows. N moves with it." tone="a" show={ramp(local, 0.9, 1.5)} />
                <Note x={noteX} y={NOTE_Y} maxWidth={1180} text="Read N from today's load, not from the design drawing." show={ramp(local, 2.4, 3.0)} />
              </>
            );
          }}
        </Scene3D>
      ) : cur === 1 ? (
        <Scene3D shot={gens} t={local}>
          {(api) => {
            const g1 = api.project([0, 1.4, 1.95]);
            const g2 = api.project([0, 4.2, -5.2]);
            return (
              <>
                <Callout x={g1.x} y={g1.y} dx={-150} dy={300} maxY={NOTE_Y - 14} title="Generator 1: on the bus" tone="gen" show={ramp(local, 0.9, 1.5)} />
                <Callout x={g2.x} y={g2.y} dx={200} dy={-120} minY={110} title="Generator 2: failed to start" sub="Installed, but not available" tone="hot" show={ramp(local, 1.6, 2.2)} />
                <Note x={noteX} y={NOTE_Y} maxWidth={1180} text="Count what would answer right now: healthy, in automatic, no standing alarm." show={ramp(local, 2.6, 3.2)} />
              </>
            );
          }}
        </Scene3D>
      ) : cur === 2 ? (
        <Scene3D shot={ups} t={local}>
          {(api) => {
            const mb = part(api, 'Maintenance bypass');
            const inv = part(api, 'Inverter');
            return (
              <>
                <Callout x={mb.x} y={mb.y} dx={-40} dy={-300} minY={110} title="On maintenance bypass" sub="This side: no battery behind it" tone="warn" show={ramp(local, 0.7, 1.3)} />
                <Callout x={inv.x} y={inv.y} dx={200} dy={250} maxY={NOTE_Y - 14} title="UPS out for the work" show={ramp(local, 1.3, 1.9)} />
                <Note x={noteX} y={NOTE_Y} maxWidth={1180} text="Say the count before and during: 2N now, N while this side is out." show={ramp(local, 2.0, 2.6)} />
              </>
            );
          }}
        </Scene3D>
      ) : (
        <>
          <Scene3D shot={rack} t={local}>
            {(api) => {
              const a = api.project([-0.24, 1.62, -0.5]);
              const b = api.project([0.24, 1.62, -0.5]);
              return (
                <>
                  <Callout x={a.x} y={a.y} dx={300} dy={-150} minY={110} title="If side A fails now" tone="hot" show={ramp(local, 0.8, 1.4)} />
                  <Callout x={b.x} y={b.y} dx={-190} dy={200} maxY={NOTE_Y - 14} title="Side B is all there is" tone="b" show={ramp(local, 1.4, 2.0)} />
                  <Note x={noteX} y={NOTE_Y} maxWidth={1180} text="Know the next failure's effect, and the time to put this unit back." show={ramp(local, 2.4, 3.0)} />
                </>
              );
            }}
          </Scene3D>
        </>
      )
    }
  />
);
