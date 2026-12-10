// Episode 8, scenes on the data hall model: the hook, the air path with containment, and the
// two room sensors the fans and the humidity limit depend on.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {PathStrip} from '../../../src/components/Sequence';
import {Banner} from '../../../src/components/cooling/Banner';
import {HEAT_STOPS, STOP, STRIP_Y} from '../../../src/components/cooling/heat';
import {airShot} from '../../../src/components/cooling/shots';
import {lerp, ramp, window_} from '../../../src/lib/ease';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {boxAt, driveUnit, frameKey, type Rect} from '../../../src/three/shots';
import type {UnitState} from '../../../src/three/unit';

/** The hall with its air drawn as separate streaks. One build serves every scene. */
export const hall = (pose: (s: UnitState, t: number) => void) => airShot('hall', pose, {air: 0.8, key: 'air-hall'});

type P3 = [number, number, number];
/** Points in the hall (model metres) that the labels pin to. */
export const HALL: Record<string, P3> = {
  inlet: [0.3, 1.35, 1.85],
  sensorNear: [1.5, 1.9, 1.83],
  sensorFar: [-1.5, 1.9, 1.83],
  crah: [5.1, 1.5, 0.6],
  crahTop: [5.5, 3.0, 0.4],
  coldAisle: [-0.2, 0.05, 2.7],
  exhaust: [-1.2, 2.45, 0.2],
  roof: [0.7, 3.2, 0.6],
  door: [-1.8, 1.5, -0.1],
  ceiling: [3.2, 3.75, 0],
  blank: [0.9, 1.55, 1.82],
  pressure: [-0.6, 2.5, 0.65],
  humidity: [4.9, 1.6, -1.9],
};
/** Below a full path strip (every stop named). */
const UNDER_FULL_STRIP = 238;
/** The whole room, under a path strip. */
const ROOM: Rect = {x0: 120, y0: 226, x1: 1800, y1: 880};
/** The two rack rows and their containment, without the cooler. */
const ROWS = boxAt([-0.4, 1.7, 0.5], [3.0, 1.9, 2.5]);

// ---------- Hook: s01 to s03 ----------
export const Hook: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t2 = clock.at('s02');
  const t3 = clock.at('s03');
  const tMove = t3 + 1.6;
  const shot = hall((s, tt) => {
    driveUnit(s, tt, {});
    poseCamera(s.camera, [frameKey(s, 0, {rect: ROOM, zoom: 1.05}), frameKey(s, tMove, {rect: ROOM, box: boxAt([3.9, 1.7, 0.2], [2.6, 1.9, 2.4]), view: [-1, 0.42, 0.8], move: 2.0})], tt);
  });
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const p = (k: string) => api.project(HALL[k]);
          const inlet = p('inlet');
          const crah = p('crah');
          const roof = p('roof');
          const sens = p('sensorFar');
          return (
            <>
              <Callout minY={UNDER_FULL_STRIP} x={inlet.x} y={inlet.y} dx={-60} dy={300} title="Server inlet" sub="The air a server breathes in" tone="a" show={window_(t, 0.8, tMove - 0.4)} />
              <Callout minY={UNDER_FULL_STRIP} x={crah.x} y={crah.y} dx={200} dy={230} title="The cooler" sub="Cool air out at the bottom" tone="a" show={window_(t, t2 + 0.4, tMove - 0.4)} />
              <Callout minY={UNDER_FULL_STRIP} x={roof.x} y={roof.y} dx={330} dy={-60} title="Hot aisle, closed in" sub="Doors and a roof" tone="hot" show={window_(t, lerp(t2, t3, 0.35), tMove - 0.4)} />
              <Callout minY={UNDER_FULL_STRIP} x={sens.x} y={sens.y} dx={-330} dy={-40} title="Rack inlet sensors" sub="The readings that matter most" show={window_(t, lerp(t2, t3, 0.6), tMove - 0.4)} />
              <Callout minY={UNDER_FULL_STRIP} x={crah.x} y={crah.y} dx={330} dy={130} title="CRAH" sub="Computer room air handler" tone="a" show={ramp(t, tMove + 1.4, tMove + 2.0)} />
            </>
          );
        }}
      </Scene3D>
      <PathStrip stops={HEAT_STOPS} active={t < t3 ? STOP.servers : STOP.crah} lit={3} t={t} y={STRIP_Y} mode="full" c="warm" backing opacity={ramp(t, t2, t2 + 0.5)} />
    </AbsoluteFill>
  );
};

// ---------- s10 to s15: the air path, containment, and what mixing does ----------
export const AirPath: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const t14 = at('s14');
  const e14 = clock.end('s14');
  const t15 = at('s15');
  const tDoor = t14 + 0.6;
  const tPanel = lerp(t14, e14, 0.55);
  const shot = hall((s, tt) => {
    const states = tt < tDoor || tt >= t15 ? [] : tt < tPanel ? ['door'] : ['door', 'hot'];
    driveUnit(s, tt, {states});
    poseCamera(s.camera, [frameKey(s, 0, {rect: ROOM, zoom: 1.05}), frameKey(s, t14 - 0.2, {rect: ROOM, box: ROWS, move: 1.4}), frameKey(s, t15, {rect: ROOM, zoom: 1.05, move: 1.4})], tt);
  });
  const off = t14 - 0.3;
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const p = (k: string) => api.project(HALL[k]);
          const crah = p('crah');
          const cold = p('coldAisle');
          const ex = p('exhaust');
          const roof = p('roof');
          const ceil = p('ceiling');
          const door = p('door');
          const far = p('sensorFar');
          const blank = p('blank');
          return (
            <>
              <Callout x={crah.x} y={crah.y} dx={160} dy={250} title="CRAH" sub="Cool supply air" tone="a" show={window_(t, 0.7, off)} />
              <Callout x={cold.x} y={cold.y} dx={-120} dy={130} title="Cold aisle" sub="The server fronts face it" tone="a" show={window_(t, lerp(at('s10'), at('s11'), 0.5), off)} />
              <Callout x={ex.x} y={ex.y} dx={-380} dy={60} title="Through the servers" sub="Typical: 20 to 30°F warmer" tone="warn" show={window_(t, at('s11') + 0.4, off)} />
              <Callout x={roof.x} y={roof.y} dx={-520} dy={-110} title="Hot aisle containment" sub={'Doors at the ends,\na roof on top'} tone="hot" show={window_(t, at('s12') + 0.4, off)} />
              <Callout x={ceil.x} y={ceil.y} dx={360} dy={30} title="Ceiling return" sub="Hot air, back to the CRAH" tone="hot" show={window_(t, at('s13') + 0.3, off)} />
              <Callout x={door.x} y={door.y} dx={-300} dy={-150} title="Door left open" sub={'Hot air spills round\nto the rack fronts'} tone="hot" show={window_(t, tDoor + 0.5, t15)} />
              <Callout x={far.x} y={far.y} dx={-330} dy={170} title="Inlet: too warm" sub="The nearest racks feel it first" tone="warn" show={window_(t, tDoor + 1.3, t15)} />
              <Callout x={blank.x} y={blank.y} dx={380} dy={150} title="Missing blanking panel" sub="Hot air loops forward" tone="hot" show={window_(t, tPanel + 0.3, t15)} />
            </>
          );
        }}
      </Scene3D>
      <Banner y={744} width={1500} title="One common layout: room coolers and a contained hot aisle" sub="Other halls use a raised floor, a contained cold aisle, fan walls, or liquid cooling at the rack." show={ramp(t, t15 + 0.5, t15 + 1.1)} />
      <PathStrip stops={HEAT_STOPS} active={STOP.air} lit={STOP.crah + 1} t={t} y={STRIP_Y} c="warm" backing />
    </AbsoluteFill>
  );
};

// ---------- s18 to s19: what the fans follow, and the dew point limit ----------
export const HallSensors: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t18 = clock.at('s18');
  const e18 = clock.end('s18');
  const t19 = clock.at('s19');
  const e19 = clock.end('s19');
  const tWrong = lerp(t18, e18, 0.66);
  const tHumid = lerp(t19, e19, 0.3);
  const shot = hall((s, tt) => {
    const states = tt < tWrong ? [] : tt < t19 ? ['dp'] : tt < tHumid ? [] : ['humid'];
    driveUnit(s, tt, {states});
    poseCamera(s.camera, [frameKey(s, 0, {rect: ROOM, zoom: 1.05})], tt);
  });
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const p = (k: string) => api.project(HALL[k]);
          const pr = p('pressure');
          const crah = p('crah');
          const hum = p('humidity');
          return (
            <>
              <Callout x={pr.x} y={pr.y} dx={-380} dy={-80} title="Pressure sensor" sub={t < tWrong ? 'Cold side against hot side:\nfan speed follows it' : 'If it reads wrong,\nthe fans follow it anyway'} tone={t < tWrong ? 'a' : 'warn'} show={window_(t, t18 + 0.8, t19)} />
              <Callout x={crah.x} y={crah.y} dx={160} dy={250} title="CRAH fans" sub={'Faster or slower,\nto hold the pressure'} tone="a" show={window_(t, lerp(t18, e18, 0.3), t19)} />
              <Callout x={hum.x} y={hum.y} dx={-200} dy={-260} title="Humidity sensor" sub={t < tHumid ? 'Reports the dew point' : 'Dew point too high: water\ncondenses on cold surfaces'} tone={t < tHumid ? 'plain' : 'warn'} show={ramp(t, t19 + 0.4, t19 + 1.0)} />
            </>
          );
        }}
      </Scene3D>
      <Note x={60} y={806} maxWidth={900} text="Setpoints and limits are site settings." show={ramp(t, t19 + 0.2, t19 + 0.8)} />
      <PathStrip stops={HEAT_STOPS} active={STOP.air} lit={STOP.crah + 1} t={t} y={STRIP_Y} c="warm" backing />
    </AbsoluteFill>
  );
};
