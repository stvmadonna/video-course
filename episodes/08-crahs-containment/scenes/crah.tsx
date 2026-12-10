// Episode 8, scenes that open up one CRAH: the walk through its parts, the three quiet
// failures, and the five things a technician checks.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {PathStrip} from '../../../src/components/Sequence';
import {Banner} from '../../../src/components/cooling/Banner';
import {CHECK_RECT, ChecksScene, NOTE_X, NOTE_Y, type CheckItem} from '../../../src/components/cooling/Checks';
import {HEAT_STOPS, STOP, STRIP_Y} from '../../../src/components/cooling/heat';
import {airShot} from '../../../src/components/cooling/shots';
import {lerp, ramp, window_} from '../../../src/lib/ease';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {boxAt, driveUnit, frameKey, type Rect} from '../../../src/three/shots';
import type {UnitState} from '../../../src/three/unit';
import {HALL, hall} from './hall';

/** The CRAH with its air drawn as separate streaks. One build serves every scene. */
export const crah = (pose: (s: UnitState, t: number) => void) => airShot('crah', pose, {key: 'air-crah'});

type P3 = [number, number, number];
/** Points on the unit (model metres) that the labels pin to. */
export const AT: Record<string, P3> = {
  airIn: [0.6, 3.15, 0.1],
  filters: [-0.7, 2.0, 0.44],
  coil: [1.0, 1.42, 0.3],
  valve: [-1.9, 2.1, 0.15],
  waterOut: [-1.9, 1.15, 0.15],
  fan1: [-1, 0.47, 0.36],
  fan2: [0, 0.47, 0.36],
  fan3: [1, 0.47, 0.36],
  airOut: [0, 0.42, 1.5],
  sensorTop: [0.6, 2.12, 0.4],
  sensorLow: [-0.5, 0.2, 0.44],
  controller: [0, 1.55, 0.38],
  pan: [0.7, 0.86, 0.44],
  leak: [-1.35, 0.2, 0.22],
  dps: [1.3, 1.75, 0.34],
};
/** The unit in the middle, with room for labels on both sides. */
const UNIT: Rect = {x0: 440, y0: 214, x1: 1480, y1: 880};

// ---------- s04 to s09: inside a CRAH ----------
export const CrahInside: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const t9 = at('s09');
  const tCut = 1.4;
  const shot = crah((s, tt) => {
    driveUnit(s, tt, {cut: ramp(tt, tCut, tCut + 1.1)});
    poseCamera(s.camera, [frameKey(s, 0, {rect: UNIT, zoom: 1.0}), frameKey(s, t9 + 0.2, {rect: {x0: 440, y0: 214, x1: 1480, y1: 736}, zoom: 1.0, move: 1.0})], tt);
  });
  const off = t9 + 0.3;
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const p = (k: string) => api.project(AT[k]);
          const airIn = p('airIn');
          const filt = p('filters');
          const coil = p('coil');
          const valve = p('valve');
          const fan = p('fan3');
          const out = p('airOut');
          const sens = p('sensorTop');
          const ctl = p('controller');
          return (
            <>
              <Callout x={airIn.x} y={airIn.y} dx={380} dy={-20} title="Warm air in" sub="Typical: about 95°F" tone="hot" show={window_(t, 0.6, off)} />
              <Callout x={filt.x} y={filt.y} dx={-400} dy={-150} title="1 · Filters" sub="Keep dust off the coil" show={window_(t, tCut + 1.2, off)} />
              <Callout x={coil.x} y={coil.y} dx={420} dy={0} title="2 · Chilled water coil" sub={'Copper tubes and thin fins,\nfull of chilled water'} tone="a" show={window_(t, at('s05') + 0.3, off)} />
              <Callout x={valve.x} y={valve.y} dx={-270} dy={40} title="3 · Control valve" sub={'Meters the water\nthrough the coil'} tone="warn" show={window_(t, lerp(at('s06'), clock.end('s06'), 0.4), off)} />
              <Callout x={fan.x} y={fan.y} dx={400} dy={90} title="4 · Fans" sub={'Pull the air through,\npush it back to the room'} tone="a" show={window_(t, at('s07') + 0.3, off)} />
              <Callout x={out.x} y={out.y} dx={-420} dy={110} title="Cool air out" sub="Typical: about 72°F" tone="a" show={window_(t, lerp(at('s07'), clock.end('s07'), 0.5), off)} />
              <Callout x={sens.x} y={sens.y} dx={430} dy={-60} title="5 · Air sensors" sub="Return air here, supply air below" show={window_(t, at('s08') + 0.3, off)} />
              <Callout x={ctl.x} y={ctl.y} dx={-500} dy={120} title="Controller" sub={'Runs the valve\nand the fans'} show={window_(t, lerp(at('s08'), clock.end('s08'), 0.5), off)} />
            </>
          );
        }}
      </Scene3D>
      <Banner y={744} width={1500} title="A CRAH needs chilled water. A CRAC has its own compressor." sub="Other sites use air handlers, fan walls, or in-row and rear-door coolers." show={ramp(t, t9 + 0.5, t9 + 1.1)} />
      <PathStrip stops={HEAT_STOPS} active={STOP.crah} lit={STOP.crah + 1} t={t} y={STRIP_Y} c="warm" backing />
    </AbsoluteFill>
  );
};

// ---------- s24 to s26: the quiet failures ----------
export const QuietFailures: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t24 = clock.at('s24');
  const t25 = clock.at('s25');
  const t26 = clock.at('s26');
  const tValve = t24 + 1.6;
  const shot = crah((s, tt) => {
    const states = tt < tValve ? [] : tt < t25 ? ['valve'] : tt < t26 ? ['sensor'] : ['restart'];
    driveUnit(s, tt, {cut: 1, states});
    poseCamera(s.camera, [frameKey(s, 0, {rect: UNIT, zoom: 1.0})], tt);
  });
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const p = (k: string) => api.project(AT[k]);
          const valve = p('valve');
          const out = p('airOut');
          const sens = p('sensorTop');
          const fan = p('fan2');
          return (
            <>
              <Callout x={valve.x} y={valve.y} dx={-270} dy={-40} title="Valve: stuck shut" sub={'The screen still says\nfully open'} tone="hot" show={window_(t, tValve + 0.3, t25)} />
              <Callout x={out.x} y={out.y} dx={420} dy={110} title="Supply air: as warm as return air" sub="Hot air, into the cold aisle" tone="hot" maxWidth={560} show={window_(t, tValve + 1.2, t25)} />
              <Callout x={sens.x} y={sens.y} dx={430} dy={-120} title="Air sensor: reads low" sub={'One example: it says 62°F,\nthe air is really 80°F'} tone="warn" show={window_(t, t25 + 0.4, t26)} />
              <Callout x={valve.x} y={valve.y} dx={-270} dy={-40} title="Valve: nearly shut" sub={'The unit thinks\nthe air is cold'} tone="warn" show={window_(t, t25 + 1.4, t26)} />
              <Callout x={fan.x} y={fan.y} dx={-430} dy={90} title="Standby after a power blip" sub={'Fans stopped, waiting\nfor a manual restart'} tone="hot" show={ramp(t, t26 + 0.5, t26 + 1.1)} />
            </>
          );
        }}
      </Scene3D>
      <Note x={1860} y={236} align="right" maxWidth={520} tone="hot" text="Worse than a unit that is off: it heats the cold aisle." show={window_(t, lerp(t24, t25, 0.55), t25)} />
      <Note x={1860} y={640} align="right" maxWidth={520} tone="a" text="Rack inlet sensors and a handheld meter catch it." show={window_(t, lerp(t25, t26, 0.5), t26)} />
      <Note x={1860} y={236} align="right" maxWidth={520} text="Typical: units restart by themselves, a few seconds apart." show={ramp(t, lerp(t26, clock.end('s26'), 0.5), lerp(t26, clock.end('s26'), 0.5) + 0.6)} />
      <PathStrip stops={HEAT_STOPS} active={STOP.crah} lit={STOP.crah + 1} t={t} y={STRIP_Y} c="warm" backing />
    </AbsoluteFill>
  );
};

// ---------- s27 to s32: what a tech checks ----------
type View = {view?: P3; box?: ReturnType<typeof boxAt>; zoom?: number};
const checkShot = (states: string[], o: View = {}) =>
  crah((s, tt) => {
    driveUnit(s, tt, {cut: 1, states});
    poseCamera(s.camera, [frameKey(s, 0, {rect: CHECK_RECT, ...o})], tt);
  });
const filterShot = checkShot(['filter']);
const valveShot = checkShot([], {view: [-0.7, 0.3, 1], box: boxAt([-1.5, 1.9, 0.1], [0.95, 1.05, 0.6])});
const sensorShot = checkShot(['sensor']);
const leakShot = checkShot(['leak']);
const hallShot = hall((s, tt) => {
  driveUnit(s, tt, {});
  poseCamera(s.camera, [frameKey(s, 0, {rect: CHECK_RECT, box: boxAt([1.4, 1.7, 0.3], [4.6, 1.9, 2.6])})], tt);
});

const CHECKS: CheckItem[] = [
  {
    seg: 's28',
    title: 'Filter pressure drop',
    why: 'Changed at the limit, not by the calendar alone.',
    picture: (local) => (
      <Scene3D shot={filterShot} t={local}>
        {(api) => {
          const dps = api.project(AT.dps);
          const filt = api.project(AT.filters);
          return (
            <>
              <Callout x={filt.x} y={filt.y} dx={-60} dy={-250} minY={110} title="Filters: loaded with dust" sub="Less air, more fan power" tone="warn" show={ramp(local, 0.6, 1.2)} />
              <Callout x={dps.x} y={dps.y} dx={300} dy={-40} minY={110} title="Pressure switch" sub={'Measures the drop\nacross the filters'} tone="a" show={ramp(local, 1.4, 2.0)} />
              <Note x={NOTE_X} y={NOTE_Y} maxWidth={1180} text="Typical: changed at about 1 inch of water, or double the clean reading." show={ramp(local, 2.4, 3.0)} />
            </>
          );
        }}
      </Scene3D>
    ),
  },
  {
    seg: 's29',
    title: 'Valve stroke',
    why: 'Fully open, fully shut, and the air follows.',
    picture: (local) => (
      <Scene3D shot={valveShot} t={local}>
        {(api) => {
          const valve = api.project(AT.valve);
          return (
            <>
              <Callout x={valve.x} y={valve.y} dx={380} dy={-120} minY={110} title="Valve and actuator" sub={'Stroked fully open\nand fully shut'} tone="warn" show={ramp(local, 0.6, 1.2)} />
              <Note x={NOTE_X} y={NOTE_Y} maxWidth={1180} text="Typical: a stroke test each year. The supply air should follow." show={ramp(local, 2.0, 2.6)} />
            </>
          );
        }}
      </Scene3D>
    ),
  },
  {
    seg: 's30',
    title: 'Sensor calibration',
    why: 'Against a meter, and against the rack sensors.',
    picture: (local) => (
      <Scene3D shot={sensorShot} t={local}>
        {(api) => {
          const top = api.project(AT.sensorTop);
          const low = api.project(AT.sensorLow);
          return (
            <>
              <Callout x={top.x} y={top.y} dx={330} dy={-150} minY={110} title="Return air sensor" sub="Checked against a calibrated meter" tone="warn" show={ramp(local, 0.6, 1.2)} />
              <Callout x={low.x} y={low.y} dx={-120} dy={150} minY={110} maxY={NOTE_Y - 14} title="Supply air sensor" sub="Compared with the rack inlets" tone="a" show={ramp(local, 1.4, 2.0)} />
              <Note x={NOTE_X} y={NOTE_Y} maxWidth={1180} text="Typical: calibrated each year." show={ramp(local, 2.2, 2.8)} />
            </>
          );
        }}
      </Scene3D>
    ),
  },
  {
    seg: 's31',
    title: 'Leak detection',
    why: 'Under the unit and along the pipes.',
    picture: (local) => (
      <Scene3D shot={leakShot} t={local}>
        {(api) => {
          const lk = api.project(AT.leak);
          const pan = api.project(AT.pan);
          return (
            <>
              <Callout x={lk.x} y={lk.y} dx={-80} dy={150} minY={110} maxY={NOTE_Y - 14} title="Leak detector" sub="A sensing cable under the unit" tone="hot" show={ramp(local, 0.5, 1.1)} />
              <Callout x={pan.x} y={pan.y} dx={380} dy={60} minY={110} title="Drain pan" sub="Kept clean and draining" show={ramp(local, 1.2, 1.8)} />
              <Note x={NOTE_X} y={NOTE_Y} maxWidth={1180} text="Typical: tested, with isolation valves that can be reached." show={ramp(local, 1.8, 2.4)} />
            </>
          );
        }}
      </Scene3D>
    ),
  },
  {
    seg: 's32',
    title: 'Containment',
    why: 'Doors closed, panels in, no gaps.',
    picture: (local) => (
      <Scene3D shot={hallShot} t={local}>
        {(api) => {
          const door = api.project(HALL.door);
          const blank = api.project(HALL.blank);
          const roof = api.project(HALL.roof);
          return (
            <>
              <Callout x={door.x} y={door.y} dx={-40} dy={-330} minY={110} title="Doors closed" tone="ok" show={ramp(local, 0.5, 1.1)} />
              <Callout x={roof.x} y={roof.y} dx={300} dy={-110} minY={110} title="Roof panels in place" tone="ok" show={ramp(local, 1.2, 1.8)} />
              <Callout x={blank.x} y={blank.y} dx={330} dy={170} minY={110} maxY={NOTE_Y - 14} title="A blanking panel" sub="In every empty slot" tone="ok" show={ramp(local, 2.0, 2.6)} />
              <Note x={NOTE_X} y={NOTE_Y} maxWidth={1180} text="Typical: looked at on the daily walk-through." show={ramp(local, 2.8, 3.4)} />
            </>
          );
        }}
      </Scene3D>
    ),
  },
];

export const Checks: React.FC<SceneProps> = ({clock}) => <ChecksScene clock={clock} items={CHECKS} />;
