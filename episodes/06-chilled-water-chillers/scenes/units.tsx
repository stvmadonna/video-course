// Episode 6, scenes that open up one piece of equipment: the chiller, the chilled water pumps,
// the plate heat exchanger, and the four things a technician checks.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {PathStrip} from '../../../src/components/Sequence';
import {CHECK_RECT, ChecksScene, NOTE_X, NOTE_Y, type CheckItem} from '../../../src/components/cooling/Checks';
import {HEAT_STOPS, STOP, STRIP_Y} from '../../../src/components/cooling/heat';
import {CUT, part} from '../../../src/components/cooling/shots';
import {lerp, ramp, window_} from '../../../src/lib/ease';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {boxAt, driveUnit, frameKey, unitShot, type Rect} from '../../../src/three/shots';

/** The two pumps, their drives and the pressure sensor, without the buffer tank beside them. */
const PUMP_BOX = boxAt([-0.2, 1.3, -0.3], [2.3, 1.35, 2.2]);
const PUMP_VIEW: [number, number, number] = [0.62, 0.42, 1];

// ---------- s11 to s15: inside a chiller ----------
export const ChillerInside: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t12 = clock.at('s12');
  const t13 = clock.at('s13');
  const t14 = clock.at('s14');
  const t15 = clock.at('s15');
  const tCut = 1.5;
  const tRef = lerp(clock.at('s11'), clock.end('s11'), 0.6);
  const tNote = lerp(t15, clock.end('s15'), 0.62);
  const shot = unitShot('ch', (s, tt) => {
    driveUnit(s, tt, {cut: ramp(tt, tCut, tCut + 1.1)});
    poseCamera(s.camera, [frameKey(s, 0, {zoom: 1.13})], tt);
  });
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const chwPipe = api.project([-3.1, 3.05, 0.62]);
          const cwPipe = api.project([-3.1, 3.05, -0.62]);
          const ref = api.project([-0.35, 1.7, 0.42]);
          const evap = part(api, 'Evaporator');
          const comp = part(api, 'Compressor');
          const cond = part(api, 'Condenser');
          const exv = part(api, 'Expansion valve');
          return (
            <>
              <Callout x={chwPipe.x} y={chwPipe.y} dx={-260} dy={40} title="Chilled water" sub="In warm, out cold" tone="a" show={window_(t, 0.6, t12 + 0.2)} />
              <Callout x={cwPipe.x} y={cwPipe.y} dx={230} dy={-40} title="Condenser water" sub="In cool, out warmer" tone="hot" show={window_(t, 1.1, t12 + 0.2)} />
              <Callout x={ref.x} y={ref.y} dx={-330} dy={-10} title="Refrigerant" sub={'Boils, then condenses,\nround and round'} show={window_(t, tRef, t12 + 0.2)} />
              <Callout x={evap.x} y={evap.y} dx={-360} dy={150} title="1 · Evaporator" sub={'Refrigerant boils and takes heat\nout of the chilled water'} tone="a" show={ramp(t, t12 + 0.3, t12 + 0.9)} />
              <Callout x={comp.x} y={comp.y} dx={-120} dy={-190} title="2 · Compressor" sub={'Squeezes the vapour:\nhot, and at high pressure'} tone="warn" show={ramp(t, t13 + 0.2, t13 + 0.8)} />
              <Callout x={cond.x} y={cond.y} dx={420} dy={-240} title="3 · Condenser" sub={'Vapour condenses and gives\nits heat to the condenser water'} maxWidth={520} tone="hot" show={ramp(t, t14 + 0.3, t14 + 0.9)} />
              <Callout x={exv.x} y={exv.y} dx={300} dy={70} title="4 · Expansion valve" sub={'Pressure drops,\nthe liquid turns cold'} show={ramp(t, t15 + 0.2, t15 + 0.8)} />
              <Note x={620} y={812} maxWidth={1060} tone="a" text="The two waters never mix. The refrigerant carries the heat across." show={ramp(t, tNote, tNote + 0.6)} />
            </>
          );
        }}
      </Scene3D>
      <PathStrip stops={HEAT_STOPS} active={STOP.chiller} lit={STOP.chiller + 1} t={t} y={STRIP_Y} c="warm" backing />
    </AbsoluteFill>
  );
};

// ---------- s16 to s17: pumps and their drives ----------
export const Pumps: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const u16 = (f: number) => lerp(clock.at('s16'), clock.end('s16'), f);
  const t17 = clock.at('s17');
  const tFault = lerp(t17, clock.end('s17'), 0.3);
  const shot = unitShot('chw', (s, tt) => {
    driveUnit(s, tt, {cut: CUT(tt), states: tt >= tFault ? ['vfd'] : []});
    poseCamera(s.camera, [frameKey(s, 0, {box: PUMP_BOX, view: PUMP_VIEW, zoom: 1.04})], tt);
  });
  const fault = t >= tFault;
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const p1 = api.project([0.6, 0.98, 0.95]);
          const p2 = api.project([0.6, 0.98, -0.95]);
          const vfd = api.project([1.75, 1.75, 0.95]);
          const dp = api.project([-1.5, 1.55, -2.2]);
          return (
            <>
              <Callout x={p1.x} y={p1.y} dx={-120} dy={210} title={fault ? 'Pump 1: stopped' : 'Pump 1: lead'} sub={fault ? undefined : 'Running'} tone={fault ? 'hot' : 'a'} show={ramp(t, 1.0, 1.6)} />
              <Callout x={p2.x} y={p2.y} dx={330} dy={-10} title={fault ? 'Pump 2: running' : 'Pump 2: standby'} sub={fault ? 'Started by itself' : 'Stopped, ready'} tone={fault ? 'ok' : 'plain'} show={ramp(t, 1.5, 2.1)} />
              <Callout x={vfd.x} y={vfd.y} dx={130} dy={-150} title={fault ? 'Drive 1: fault' : 'VFD'} sub={fault ? 'The lead pump has tripped' : 'Variable frequency drive:\nit sets the pump speed'} tone={fault ? 'hot' : 'warn'} show={ramp(t, u16(0.12), u16(0.12) + 0.6)} />
              <Callout x={dp.x} y={dp.y} dx={-250} dy={-130} title="Differential pressure sensor" sub="Tells the pumps how hard to work" tone="a" show={ramp(t, u16(0.46), u16(0.46) + 0.6)} />
              <Note x={60} y={776} maxWidth={640} tone="a" text="Less load, slower pumps. More load, faster. Flow follows load." show={window_(t, u16(0.78), t17 + 0.2)} />
              <Note x={60} y={776} maxWidth={640} text="How fast the standby starts is a site setting: typically seconds." show={ramp(t, tFault + 0.6, tFault + 1.2)} />
            </>
          );
        }}
      </Scene3D>
      <PathStrip stops={HEAT_STOPS} active={STOP.chw} lit={STOP.chw + 1} t={t} y={STRIP_Y} c="warm" backing />
    </AbsoluteFill>
  );
};

// ---------- s19 to s20: the plate heat exchanger ----------
/** The exchanger sits left of centre, which leaves the right for the mild-day and hot-day notes. */
const HX_RECT: Rect = {x0: 150, y0: 200, x1: 1530, y1: 870};
export const PlateExchanger: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const u19 = (f: number) => lerp(clock.at('s19'), clock.end('s19'), f);
  const t20 = clock.at('s20');
  const tPart = t20 + 0.3;
  const tSummer = lerp(t20, clock.end('s20'), 0.68);
  const shot = unitShot('hx', (s, tt) => {
    driveUnit(s, tt, {cut: CUT(tt), states: tt < tPart ? [] : tt < tSummer ? ['part'] : ['summer']});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.34, 0.3, 1], rect: HX_RECT, zoom: 1.06})], tt);
  });
  const mode = t < tPart ? 0 : t < tSummer ? 1 : 2;
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const tw = api.project([-1.6, 1.9, -1.5]);
          const cw = api.project([-1.6, 1.9, 1.5]);
          const plates = api.project([0.2, 1.5, 0.46]);
          const valves = api.project([-1.6, 2.28, 0.95]);
          return (
            <>
              <Callout x={tw.x} y={tw.y} dx={-110} dy={-140} title="Tower water" sub={mode === 2 ? 'Not flowing' : 'In cold, out warmer'} tone={mode === 2 ? 'plain' : 'ok'} show={ramp(t, 1.2, 1.8)} />
              <Callout x={cw.x} y={cw.y} dx={-250} dy={130} title="Chilled water" sub={mode === 2 ? 'Not flowing' : mode === 1 ? 'Out cooler, not yet cold' : 'In warm, out cold'} tone={mode === 2 ? 'plain' : 'a'} show={ramp(t, 1.7, 2.3)} />
              <Callout x={plates.x} y={plates.y} dx={400} dy={-170} title="Thin steel plates" sub={'Heat crosses the steel.\nThe two waters never touch.'} tone="warn" show={window_(t, u19(0.5), t20 + 0.3)} />
              <Callout x={valves.x} y={valves.y} dx={-330} dy={44} title="Changeover valves: shut" tone="hot" show={ramp(t, tSummer + 0.2, tSummer + 0.8)} />
              <Note x={1860} y={400} align="right" maxWidth={500} tone="ok" text="Mild day: partial free cooling. The exchanger takes part of the heat and a chiller finishes the job." show={window_(t, tPart, tSummer)} />
              <Note x={1860} y={400} align="right" maxWidth={500} tone="hot" text="Hot day: valved off. Nothing flows through the plates and the chillers do all the work." show={ramp(t, tSummer, tSummer + 0.5)} />
            </>
          );
        }}
      </Scene3D>
      <PathStrip stops={HEAT_STOPS} active={STOP.chiller} lit={STOP.cw + 1} t={t} y={STRIP_Y} c="warm" backing />
    </AbsoluteFill>
  );
};

// ---------- s28 to s32: what a tech checks ----------
const approach = unitShot('ch', (s, tt) => {
  driveUnit(s, tt, {cut: 1});
  poseCamera(s.camera, [frameKey(s, 0, {rect: CHECK_RECT, zoom: 1.1})], tt);
});
const pumpClose = unitShot('chw', (s, tt) => {
  driveUnit(s, tt, {cut: 1, states: ['bearing', 'seal']});
  poseCamera(s.camera, [frameKey(s, 0, {box: boxAt([-0.1, 0.75, 0.95], [1.25, 0.7, 0.6]), view: [0.25, 0.32, 1], rect: CHECK_RECT})], tt);
});
const pumpsWide = (states: (tt: number) => string[]) =>
  unitShot('chw', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: states(tt)});
    poseCamera(s.camera, [frameKey(s, 0, {box: PUMP_BOX, view: PUMP_VIEW, rect: CHECK_RECT, zoom: 1.04})], tt);
  });

const CHECKS: CheckItem[] = [
  {
    seg: 's29',
    title: 'Approach temperatures',
    why: 'A gap that widens over weeks means fouled tubes.',
    picture: (local) => (
      <Scene3D shot={approach} t={local}>
        {(api) => {
          const evap = part(api, 'Evaporator');
          const cond = part(api, 'Condenser');
          return (
            <>
              <Callout x={evap.x} y={evap.y} dx={-200} dy={170} minY={110} maxY={NOTE_Y - 14} title="Evaporator approach" sub={'Leaving water temperature\nminus refrigerant temperature'} tone="a" show={ramp(local, 0.8, 1.4)} />
              <Callout x={cond.x} y={cond.y} dx={260} dy={-250} minY={110} title="Condenser approach" sub={'Refrigerant temperature\nminus leaving water temperature'} tone="hot" show={ramp(local, 1.8, 2.4)} />
              <Note x={NOTE_X} y={NOTE_Y} maxWidth={820} text="Typical: a few degrees when the tubes are clean, logged daily. Judge the trend, not one reading." show={ramp(local, 3.0, 3.6)} />
            </>
          );
        }}
      </Scene3D>
    ),
  },
  {
    seg: 's30',
    title: 'Pump vibration, bearings and seals',
    why: 'A growl, a hot bearing or a drip come first.',
    picture: (local) => (
      <Scene3D shot={pumpClose} t={local}>
        {(api) => {
          const brg = api.project([-0.22, 0.66, 0.95]);
          const seal = api.project([-0.44, 0.6, 1.05]);
          return (
            <>
              <Callout x={brg.x} y={brg.y} dx={170} dy={-230} minY={110} title="Hot bearing" sub="Vibration climbs for weeks first" tone="hot" show={ramp(local, 0.8, 1.4)} />
              <Callout x={seal.x} y={seal.y} dx={60} dy={215} minY={110} maxY={NOTE_Y - 14} title="Seal drip" sub="Where the shaft enters the casing" tone="warn" show={ramp(local, 1.8, 2.4)} />
              <Note x={NOTE_X} y={NOTE_Y} maxWidth={820} text="Typical: vibration measured quarterly, and every pump looked at and listened to on rounds." show={ramp(local, 3.0, 3.6)} />
            </>
          );
        }}
      </Scene3D>
    ),
  },
  {
    seg: 's31',
    title: 'Differential pressure and valve line-up',
    why: 'On setpoint, with every valve back in position.',
    picture: (local, dur) => {
      const tValve = dur * 0.5;
      return (
        <Scene3D shot={pumpsWide((tt) => (tt >= tValve ? ['valve'] : []))} t={local}>
          {(api) => {
            const dp = api.project([-1.5, 1.55, -2.2]);
            const iso = api.project([-1.85, 0.92, -0.95]);
            return (
              <>
                <Callout x={dp.x} y={dp.y} dx={-170} dy={-150} minY={110} title="Differential pressure" sub="The reading, against its setpoint" tone="a" show={ramp(local, 0.8, 1.4)} />
                <Callout x={iso.x} y={iso.y} dx={-120} dy={230} minY={110} maxY={NOTE_Y - 14} title="A valve left shut" sub={'After maintenance:\nlow flow, or none'} tone="hot" show={ramp(local, tValve + 0.2, tValve + 0.8)} />
                <Note x={NOTE_X} y={NOTE_Y} maxWidth={820} text="The setpoint is a site setting. After maintenance, the valve line-up is walked before return to service." show={ramp(local, 2.6, 3.2)} />
              </>
            );
          }}
        </Scene3D>
      );
    },
  },
  {
    seg: 's32',
    title: 'Lead and standby rotation',
    why: 'The standby is proven before it is needed.',
    picture: (local) => (
      <Scene3D shot={pumpsWide(() => [])} t={local}>
        {(api) => {
          const p1 = api.project([0.6, 0.98, 0.95]);
          const p2 = api.project([0.6, 0.98, -0.95]);
          return (
            <>
              <Callout x={p1.x} y={p1.y} dx={-120} dy={210} minY={110} maxY={NOTE_Y - 14} title="Pump 1: lead this time" tone="a" show={ramp(local, 0.8, 1.4)} />
              <Callout x={p2.x} y={p2.y} dx={250} dy={-170} minY={110} title="Pump 2: standby" sub="Proven every time they swap" tone="ok" show={ramp(local, 1.6, 2.2)} />
              <Note x={NOTE_X} y={NOTE_Y} maxWidth={820} text="Typical: lead and standby swap monthly. The same goes for the chillers." show={ramp(local, 2.8, 3.4)} />
            </>
          );
        }}
      </Scene3D>
    ),
  },
];

export const Checks: React.FC<SceneProps> = ({clock}) => <ChecksScene clock={clock} items={CHECKS} />;
