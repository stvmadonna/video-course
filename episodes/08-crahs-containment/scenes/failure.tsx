// Episode 8, one fan failing in one CRAH, on a timeline: the unit, then the racks nearest it,
// then the unit again once the fan has been swapped.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {Timeline, TIMELINE_H} from '../../../src/components/Sequence';
import {STRIP_Y} from '../../../src/components/cooling/heat';
import {Trend} from '../../../src/components/cooling/Trend';
import {lerp, ramp, window_} from '../../../src/lib/ease';
import {flow, theme} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {boxAt, driveUnit, frameKey, type Rect} from '../../../src/three/shots';
import {FAN_AT, FAN_BEFORE, FAN_FAILURE, INLET_RANGE, INLET_TREND, SPEED_TREND} from '../content';
import {AT, crah} from './crah';
import {HALL, hall} from './hall';

const TL_Y = STRIP_Y + 12;
const TL_BOTTOM = TL_Y - 14 + TIMELINE_H + 10;
/** Pictures sit right of the two trend panels. */
const PIC: Rect = {x0: 660, y0: TL_BOTTOM + 30, x1: 1860, y1: 860};
const PANEL = {x: 60, w: 540};

export const FanFailure: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const tFail = at('s20') + 2.0;
  const tComp = lerp(at('s21'), clock.end('s21'), 0.42);
  const tWarm = at('s22') + 0.3;
  const tTech = at('s23') + 0.3;
  const tSwap = lerp(at('s23'), clock.end('s23'), 0.62);

  // the marker on the timeline: -1 is "before", 0 to 4 are the five events
  const now =
    t < tFail ? -1 + ramp(t, at('s20') + 0.6, tFail) * 0.98
    : t < tComp ? ramp(t, tFail, tComp) * 0.98
    : t < tWarm ? 1 + ramp(t, tComp, tWarm) * 0.98
    : t < tTech ? 2 + ramp(t, tWarm, tTech) * 0.98
    : t < tSwap ? 3 + ramp(t, tTech, tSwap) * 0.98
    : 4 + ramp(t, tSwap, clock.dur) * 0.5;
  // the same moment on the trend panels, 0..1
  const F = FAN_AT;
  const u =
    t < tFail ? lerp(F.before, F.fail, ramp(t, at('s20') + 0.6, tFail))
    : t < tComp ? lerp(F.fail, F.comp, ramp(t, tFail, tComp))
    : t < tWarm ? lerp(F.comp, 0.3, ramp(t, tComp, tWarm))
    : t < tTech ? lerp(0.3, F.tech, ramp(t, tWarm, tTech))
    : t < tSwap ? lerp(F.tech, F.swap, ramp(t, tTech, tSwap))
    : lerp(F.swap, 1, ramp(t, tSwap, tSwap + 2.2));

  const tHall = at('s22') - 0.1;
  const tBack = at('s23') - 0.1;
  const unit = crah((s, tt) => {
    driveUnit(s, tt, {cut: 1, states: tt >= tFail && tt < tSwap ? ['fan'] : []});
    poseCamera(s.camera, [frameKey(s, 0, {rect: PIC, zoom: 1.02})], tt);
  });
  const room = hall((s, tt) => {
    driveUnit(s, tt, {});
    poseCamera(s.camera, [frameKey(s, 0, {rect: PIC, box: boxAt([1.4, 1.7, 0.3], [4.6, 1.9, 2.6])})], tt);
  });
  const phase = t < tHall ? 0 : t < tBack ? 1 : 2;
  const cut = phase === 0 ? tHall : phase === 1 ? tBack : clock.dur + 9;
  const start = phase === 0 ? -9 : phase === 1 ? tHall : tBack;
  const fade = Math.min(ramp(t, start, start + 0.4), 1 - ramp(t, cut - 0.35, cut));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: fade}}>
        {phase === 1 ? (
          <Scene3D shot={room} t={t}>
            {(api) => {
              const near = api.project(HALL.sensorNear);
              const far = api.project(HALL.sensorFar);
              const cr = api.project(HALL.crah);
              return (
                <>
                  <Callout minY={TL_BOTTOM} x={cr.x} y={cr.y} dx={60} dy={230} title="This CRAH" sub="Running on two fans" tone="warn" show={window_(t, tWarm - 0.1, tBack)} />
                  <Callout minY={TL_BOTTOM} x={near.x} y={near.y} dx={120} dy={-200} title="Nearest racks" sub="Typical: 3 to 5°F warmer" tone="warn" show={window_(t, tWarm + 0.4, tBack)} />
                  <Callout minY={TL_BOTTOM} x={far.x} y={far.y} dx={-200} dy={230} title="The rest of the hall" sub="Holds" tone="ok" show={window_(t, lerp(at('s22'), clock.end('s22'), 0.6), tBack)} />
                </>
              );
            }}
          </Scene3D>
        ) : (
          <Scene3D shot={unit} t={t}>
            {(api) => {
              const f2 = api.project(AT.fan2);
              const f3 = api.project(AT.fan3);
              const f1 = api.project(AT.fan1);
              return (
                <>
                  <Callout minY={TL_BOTTOM} x={f2.x} y={f2.y} dx={-330} dy={60} title="Fan 2: stopped" sub="About a third less air" tone="hot" show={window_(t, tFail + 0.3, tHall)} />
                  <Callout minY={TL_BOTTOM} x={f3.x} y={f3.y} dx={330} dy={40} title="Fans 1 and 3: faster" sub={'So are the fans\nin the other units'} tone="warn" show={window_(t, tComp + 0.2, tHall)} />
                  <Callout minY={TL_BOTTOM} x={f1.x} y={f1.y} dx={-200} dy={-250} title="Cold aisle pressure" sub="Sags, then recovers" tone="a" show={window_(t, at('s21') + 0.6, tHall)} />
                  <Callout minY={TL_BOTTOM} x={f2.x} y={f2.y} dx={-330} dy={60} title={t < tSwap ? 'Fan 2: being swapped' : 'Fan 2: swapped'} sub={t < tSwap ? 'A spare from site stores' : 'Three fans again,\nspeeds settle back'} tone={t < tSwap ? 'warn' : 'ok'} show={ramp(t, tTech + 0.3, tTech + 0.9)} />
                </>
              );
            }}
          </Scene3D>
        )}
      </AbsoluteFill>
      <Trend {...PANEL} y={TL_BOTTOM + 22} h={250} title="Nearest rack inlet" sub="One example. Typical values." series={[{label: '', colour: theme.hot, pts: INLET_TREND}]} now={u} min={70} max={84} limit={{v: INLET_RANGE.hi, label: 'Limit 80.6°F'}} labelBelow show={ramp(t, 0.5, 1.1)} />
      <Trend {...PANEL} y={TL_BOTTOM + 284} h={214} title="Fan speed, other units" series={[{label: '', colour: flow.air, pts: SPEED_TREND}]} now={u} min={50} max={100} fmt={(v) => `${Math.round(v)}%`} ticks={[[F.fail, '0 s'], [F.warm, '3 min'], [F.swap, '45 min']]} show={ramp(t, 0.7, 1.3)} />
      <Timeline events={FAN_FAILURE} now={now} before={FAN_BEFORE} y={TL_Y} laneLabel="Spare airflow" note="Amber times are one example. Every hall responds at its own pace." show={ramp(t, 0.2, 0.8)} />
      <Note x={PIC.x0} y={TL_BOTTOM + 8} maxWidth={860} text="One example. Every time and number shown is typical." show={window_(t, at('s20') + 1.2, at('s21') + 0.2)} />
    </AbsoluteFill>
  );
};
