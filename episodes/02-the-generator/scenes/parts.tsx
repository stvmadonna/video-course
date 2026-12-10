// Episode 2, the parts of a generator set on a cutaway: engine and alternator, cooling and
// exhaust, fuel, controller and breaker, then the two small parts that keep it ready all year.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {within, type Api} from '../../../src/components/power/kit';
import {ramp, sweep, window_} from '../../../src/lib/ease';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {boxAt, driveUnit, frameKey, SAFE_RECT_TALL, unitShot} from '../../../src/three/shots';

/** Generator 1 with its enclosure, tank and silencer (the model also holds generator 2 and the paralleling gear). */
export const GEN_A = boxAt([0, 2.3, 0], [5.9, 2.45, 1.7]);
/** Both generator sets. */
export const GEN_BOTH = boxAt([0, 2.3, -2.6], [5.9, 2.45, 4.3]);
export const VIEW: [number, number, number] = [0.62, 0.36, 1];
/** Engine fans are the model's first two spinning parts; this is their running speed (radians a second). */
export const FAN = 26;

/** Fan angle for an engine that runs until tStop and then coasts down over `coast` seconds. */
export const coastDown = (tt: number, tStop: number, coast = 2.6) => {
  if (tt < tStop) return FAN * tt;
  const d = Math.min(tt - tStop, coast);
  return FAN * tStop + FAN * (d - (d * d) / (2 * coast));
};

// ---------- s04 to s11 ----------
export const Parts: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const t5 = at('s05');
  const t6 = at('s06');
  const t7 = at('s07');
  const t8 = at('s08');
  const t9 = at('s09');
  const t10 = at('s10');
  const t11 = at('s11');
  const tStop = t10 - 0.3;
  const shot = unitShot('gen', (s, tt) => {
    driveUnit(s, tt, {cut: sweep(tt, 0.9, 2.1), states: tt < tStop ? ['par'] : [], spinAngle: (_sp, i) => (i < 2 ? coastDown(tt, tStop) : undefined)});
    poseCamera(s.camera, [
      frameKey(s, 0, {box: GEN_A, view: VIEW, rect: SAFE_RECT_TALL, zoom: 1.04}),
      frameKey(s, t6 + 1.5, {box: boxAt([-2.3, 2.75, 0], [3.3, 2.75, 1.5]), view: VIEW, rect: SAFE_RECT_TALL, move: 1.6}),
      frameKey(s, t7 + 1.4, {box: boxAt([-1.2, 1.15, 0.4], [2.5, 1.2, 1.2]), view: VIEW, rect: SAFE_RECT_TALL, move: 1.5}),
      frameKey(s, t8 + 1.4, {box: boxAt([3.2, 1.9, 0], [1.7, 1.3, 1.5]), view: [0.85, 0.32, 1], rect: SAFE_RECT_TALL, move: 1.6}),
      frameKey(s, t10 + 1.5, {box: boxAt([0.6, 1.55, 0.7], [3.1, 1.15, 0.9]), view: VIEW, rect: SAFE_RECT_TALL, move: 1.6}),
    ], tt);
  });
  const tGov = within(clock, 's05', 0.1);
  const tAvr = within(clock, 's05', 0.45);
  const tRad = within(clock, 's06', 0.32);
  const tExh = within(clock, 's06', 0.68);
  const tTank = within(clock, 's07', 0.2);
  const tPump = within(clock, 's07', 0.55);
  const tAuto = within(clock, 's08', 0.52);
  const tBat = within(clock, 's10', 0.42);
  const tHeat = within(clock, 's10', 0.78);
  const tWhy = within(clock, 's11', 0.5);
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api: Api) => {
          const eng = api.project([-0.9, 1.95, 0.3]);
          const alt = api.project([1.95, 1.6, 0.5]);
          const out = api.project([3.0, 2.9, -0.5]);
          const rad = api.project([-4.0, 2.4, 0.6]);
          const sil = api.project([0.4, 4.2, 0.3]);
          const filt = api.project([-0.5, 1.27, 0.6]);
          const tank = api.project([-2.6, 0.45, 1.45]);
          const ctl = api.project([3.75, 2.0, 1.24]);
          const brk = api.project([3.75, 1.7, -0.75]);
          const bat = api.project([1.5, 1.05, 1.1]);
          const chg = api.project([3.0, 2.31, 1.36]);
          const htr = api.project([-1.9, 1.15, 0.62]);
          return (
            <>
              {/* s04: two machines on one shaft */}
              <Callout minY={110} x={eng.x} y={eng.y} dx={-200} dy={-300} title="Diesel engine" sub="Fuel in, rotation out" tone="warn" show={window_(t, 2.4, t5 + 0.1)} />
              <Callout minY={110} x={alt.x} y={alt.y} dx={150} dy={240} title="Alternator" sub="Rotation in, electricity out" tone="gen" show={window_(t, within(clock, 's04', 0.6), t5 + 0.1)} />
              <Callout minY={110} x={out.x} y={out.y} dx={250} dy={-150} title="Power out" tone="gen" show={window_(t, within(clock, 's04', 0.82), t6 + 0.2)} />
              {/* s05: what sets frequency, what sets voltage */}
              <Callout minY={110} x={eng.x} y={eng.y} dx={-200} dy={-300} title="Speed sets frequency" sub="Held by the governor" tone="warn" show={window_(t, tGov, t6 + 0.2)} />
              <Callout minY={110} x={alt.x} y={alt.y} dx={150} dy={240} title="Magnet strength sets voltage" sub="Held by the voltage regulator" tone="gen" show={window_(t, tAvr, t6 + 0.2)} />
              <Note x={60} y={786} maxWidth={760} text="Typical: 1,800 rpm gives 60 Hz on a four-pole alternator." show={window_(t, tAvr + 1.0, t6 + 0.2)} />
              {/* s06: cooling and exhaust */}
              <Callout minY={110} x={rad.x} y={rad.y} dx={-120} dy={260} title="Radiator and fan" sub="Carry the engine's heat away" tone="a" show={window_(t, Math.max(tRad, t6 + 1.7), t7 + 0.2)} />
              <Callout minY={110} x={sil.x} y={sil.y} dx={330} dy={-40} title="Exhaust silencer" sub="On the roof, because it runs hot" show={window_(t, Math.max(tExh, t6 + 2.4), t7 + 0.2)} />
              {/* s07: fuel */}
              <Callout minY={110} x={tank.x} y={tank.y} dx={-170} dy={150} title="Day tank" sub="At the engine" tone="batt" show={window_(t, Math.max(tTank, t7 + 1.6), t8 + 0.2)} />
              <Callout minY={110} x={filt.x} y={filt.y} dx={150} dy={-250} title="Fuel filter" sub="Fuel on its way to the engine" tone="batt" show={window_(t, Math.max(tPump, t7 + 2.3), t8 + 0.2)} />
              <Note x={1860} y={786} align="right" maxWidth={900} tone="batt" text="Bulk tank, transfer pump, day tank, engine. Some sets carry all their fuel under the engine." show={window_(t, tPump + 1.2, t8 + 0.2)} />
              {/* s08 to s09: controller and breaker */}
              <Callout minY={110} x={ctl.x} y={ctl.y} dx={-330} dy={-150} title="Controller" sub="Starts, protects and stops the engine" show={window_(t, t8 + 1.6, t10 + 0.2)} />
              <Callout minY={110} x={ctl.x} y={ctl.y} dx={-330} dy={190} title="Left in Auto" sub="Only Auto answers a start signal" tone="ok" show={window_(t, Math.max(tAuto, t8 + 2.4), t10 + 0.2)} />
              <Callout minY={110} x={brk.x} y={brk.y} dx={300} dy={-120} title="Generator breaker" sub="Connects the alternator to the site" tone="gen" show={window_(t, t9 + 0.5, t10 + 0.2)} />
              {/* s10 to s11: always charged, always warm */}
              <Callout minY={110} x={bat.x} y={bat.y} dx={-300} dy={150} title="Starting batteries" sub={t < t11 ? 'They crank the engine' : 'Kept full, all year'} tone="warn" show={ramp(t, Math.max(tBat, t10 + 1.7), Math.max(tBat, t10 + 1.7) + 0.6)} />
              <Callout minY={110} x={chg.x} y={chg.y} dx={250} dy={-170} title="Charger" sub={t < t11 ? undefined : 'Always on'} tone="warn" show={ramp(t, Math.max(tBat, t10 + 1.7) + 0.5, Math.max(tBat, t10 + 1.7) + 1.1)} />
              <Callout minY={110} x={htr.x} y={htr.y} dx={-220} dy={-260} title="Block heater" sub={t < t11 ? 'In the coolant circuit' : 'Keeps the coolant warm, all year'} tone="hot" show={ramp(t, Math.max(tHeat, t10 + 2.6), Math.max(tHeat, t10 + 2.6) + 0.6)} />
              <Note x={1860} y={766} align="right" maxWidth={640} tone="ok" text="Standing by: batteries charged, coolant warm, controller in Auto." show={ramp(t, tWhy, tWhy + 0.6)} />
            </>
          );
        }}
      </Scene3D>
    </AbsoluteFill>
  );
};
