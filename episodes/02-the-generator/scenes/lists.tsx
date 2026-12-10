// Episode 2, the two list scenes: the five things that stop a generator, each on the explorer's
// own failure state, and the five things a technician checks.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {Dark, listState, type Api} from '../../../src/components/power/kit';
import {LIST_RECT, ListPanel, NOTE_X, NOTE_Y} from '../../../src/components/power/ListPanel';
import {ramp} from '../../../src/lib/ease';
import {theme} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {boxAt, driveUnit, frameKey, unitShot} from '../../../src/three/shots';
import {CHECKS, STOPS} from '../content';
import {GEN_A, GEN_BOTH, VIEW} from './parts';

/** Looking down on both sets, so generator 2 (behind) shows over generator 1. */
const HIGH: [number, number, number] = [0.5, 0.72, 1];
/** The paralleling switchgear's doors. */
const GEAR_FRONT = boxAt([8.6, 1.3, -2.2], [1.55, 1.25, 0.5]);

// ---------- s22 to s26: what stops it ----------
export const Stops: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const {cur, local, fade} = listState(clock, STOPS.map((c) => c.seg), false);
  const noStart = unitShot('gen', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['first', 'nostart']});
    poseCamera(s.camera, [frameKey(s, 0, {view: HIGH, box: GEN_BOTH, rect: LIST_RECT, zoom: 1.06})], tt);
  });
  const noSync = unitShot('gen', (s, tt) => {
    driveUnit(s, tt, {cut: 0, states: ['first', 'sync', 'nosync']});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.3, 0.16, 1], box: GEAR_FRONT, rect: LIST_RECT})], tt);
  });
  const fuel = unitShot('gen', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['par', 'fuel']});
    poseCamera(s.camera, [frameKey(s, 0, {view: HIGH, box: GEN_BOTH, rect: LIST_RECT, zoom: 1.06})], tt);
  });
  const hot = unitShot('gen', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['par', 'hot']});
    poseCamera(s.camera, [frameKey(s, 0, {view: [-0.75, 0.3, 1], box: boxAt([-1.6, 2.5, 0], [3.9, 2.4, 1.6]), rect: LIST_RECT, zoom: 1.05})], tt);
  });
  const revp = unitShot('gen', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['par', 'revp']});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.7, 0.5, 1], box: boxAt([4.6, 1.9, -3.2], [6.0, 1.9, 3.6]), rect: LIST_RECT, zoom: 1.04})], tt);
  });
  const up = (a: number) => ramp(local, a, a + 0.6);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: fade}}>
        {cur === 0 ? (
          <Scene3D shot={noStart} t={local}>
            {(api: Api) => {
              const bat = api.project([1.5, 1.05, -4.1]);
              const g1 = api.project([-2.5, 3.7, 1.2]);
              return (
                <>
                  <Callout minY={110} x={bat.x} y={bat.y} dx={300} dy={-250} title="Generator 2: no start" sub="Weak batteries: a slow crank, then a lockout" tone="hot" show={up(1.0)} />
                  <Callout minY={110} maxY={NOTE_Y - 14} x={g1.x} y={g1.y} dx={-40} dy={200} title="Generator 1" sub="Carries the bus alone" tone="gen" show={up(2.4)} />
                  <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="A controller left in Off looks the same from the yard: it ignores the start signal." show={up(Math.max(3.4, (clock.end('s22') - clock.at('s22')) * 0.72))} />
                </>
              );
            }}
          </Scene3D>
        ) : cur === 1 ? (
          <Scene3D shot={noSync} t={local}>
            {(api: Api) => {
              const scope = api.project([8.4, 1.5, -1.82]);
              const r25 = api.project([9.3, 1.85, -1.82]);
              const brk = api.project([9.5, 0.8, -1.82]);
              return (
                <>
                  <Callout minY={110} maxY={NOTE_Y - 14} x={scope.x} y={scope.y} dx={-60} dy={330} title="Synchroscope" sub="The needle keeps turning" tone="hot" show={up(0.9)} />
                  <Callout minY={110} x={r25.x} y={r25.y} dx={160} dy={-170} title="Sync-check relay" sub="Will not allow the close" tone="hot" show={up(1.9)} />
                  <Callout minY={110} maxY={NOTE_Y - 14} x={brk.x} y={brk.y} dx={250} dy={60} title="Generator 2 breaker" sub="Still open" tone="warn" show={up(3.0)} />
                  <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="The plant is short one unit, as if that engine had never started." show={up(4.0)} />
                </>
              );
            }}
          </Scene3D>
        ) : cur === 2 ? (
          <Scene3D shot={fuel} t={local}>
            {(api: Api) => {
              const ff = api.project([-0.5, 1.27, -4.6]);
              const tank = api.project([5.2, 0.5, -3.75]);
              return (
                <>
                  <Callout minY={110} x={ff.x} y={ff.y} dx={330} dy={-230} title="Generator 2: starved" sub="Fuel filter plugged" tone="hot" show={up(0.9)} />
                  <Callout minY={110} maxY={NOTE_Y - 14} x={tank.x} y={tank.y} dx={-330} dy={250} title="Its day tank" sub="Or it stopped refilling" tone="batt" show={up(2.4)} />
                  <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="Generators often share their fuel, so this can hit every one of them at once." show={up(3.8)} />
                </>
              );
            }}
          </Scene3D>
        ) : cur === 3 ? (
          <Scene3D shot={hot} t={local}>
            {(api: Api) => {
              const rad = api.project([-4.1, 2.6, 0.5]);
              const eng = api.project([-0.9, 1.9, 0.5]);
              return (
                <>
                  <Callout minY={110} x={rad.x} y={rad.y} dx={-150} dy={-260} title="Radiator clogged" sub="Heat has nowhere to go" tone="hot" show={up(0.9)} />
                  <Callout minY={110} maxY={NOTE_Y - 14} x={eng.x} y={eng.y} dx={260} dy={230} title="Coolant temperature climbing" sub="Then the engine shuts itself down" tone="warn" show={up(2.2)} />
                  <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="Short, light test runs never get hot enough to show it." show={up(3.6)} />
                </>
              );
            }}
          </Scene3D>
        ) : (
          <Scene3D shot={revp} t={local}>
            {(api: Api) => {
              const g2 = api.project([1.95, 2.4, -5.2]);
              const back = api.project([5.9, 0.3, -6.15]);
              const relay = api.project([9.7, 1.85, -1.82]);
              return (
                <>
                  <Callout minY={110} x={g2.x} y={g2.y} dx={80} dy={-200} title="Generator 2" sub="No power out, still connected" tone="hot" show={up(0.9)} />
                  <Callout minY={110} maxY={NOTE_Y - 14} x={back.x} y={back.y} dx={-200} dy={210} title="Power flowing backwards" sub="The bus is spinning it like a motor" tone="hot" show={up(2.2)} />
                  <Callout minY={110} x={relay.x} y={relay.y} dx={60} dy={-230} title="Reverse power relay" sub="Trips its breaker" tone="warn" show={up(Math.max(3.4, (clock.end('s26') - clock.at('s26')) * 0.72))} />
                  <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="Its share of the load lands on the others in an instant." show={up(Math.max(4.6, (clock.end('s26') - clock.at('s26')) * 0.85))} />
                </>
              );
            }}
          </Scene3D>
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: ramp(t, 0.1, 0.5)}}>
        <ListPanel title="What stops it" items={STOPS} current={cur} t={t} accent={theme.hot} doneColour={theme.mute} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- s27 to s32: what a tech checks ----------
export const Checks: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const {starts, intro, cur, local, fade} = listState(clock, CHECKS.map((c) => c.seg), true);
  const batt = unitShot('gen', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: []});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.4, 0.3, 1], box: boxAt([2.3, 1.6, 1.0], [1.5, 1.0, 0.5]), rect: LIST_RECT})], tt);
  });
  const fluids = unitShot('gen', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: []});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.3, 0.3, 1], box: boxAt([-2.3, 1.8, 0.2], [2.5, 1.7, 1.3]), rect: LIST_RECT})], tt);
  });
  const run = unitShot('gen', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['first']});
    poseCamera(s.camera, [frameKey(s, 0, {view: VIEW, box: GEN_A, rect: LIST_RECT, zoom: 1.1})], tt);
  });
  const bank = unitShot('gen', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['par']});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.7, 0.5, 1], rect: LIST_RECT, zoom: 1.05})], tt);
  });
  const auto = unitShot('gen', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: []});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.45, 0.22, 1], box: boxAt([3.5, 1.85, 0.9], [1.0, 0.75, 0.6]), rect: LIST_RECT})], tt);
  });
  const up = (a: number) => ramp(local, a, a + 0.6);
  return (
    <AbsoluteFill>
      {intro ? null : (
        <AbsoluteFill style={{opacity: fade}}>
          {cur === 0 ? (
            <Scene3D shot={batt} t={local}>
              {(api: Api) => {
                const bat = api.project([1.5, 1.08, 1.1]);
                const chg = api.project([3.0, 2.31, 1.36]);
                return (
                  <>
                    <Callout minY={110} maxY={NOTE_Y - 14} x={bat.x} y={bat.y} dx={170} dy={190} title="Starting batteries" sub="Voltage, terminals, age" tone="warn" show={up(0.8)} />
                    <Callout minY={110} x={chg.x} y={chg.y} dx={-330} dy={-110} title="Charger" sub="On, and no alarm" tone="ok" show={up(1.8)} />
                    <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="Typical: checked on every walk-down, load-tested and replaced on a schedule." show={up(2.8)} />
                  </>
                );
              }}
            </Scene3D>
          ) : cur === 1 ? (
            <Scene3D shot={fluids} t={local}>
              {(api: Api) => {
                const htr = api.project([-1.9, 1.15, 0.62]);
                const fuelP = api.project([-3.6, 0.45, 1.45]);
                const cool = api.project([-4.1, 3.3, 0.6]);
                return (
                  <>
                    <Callout minY={110} x={htr.x} y={htr.y} dx={300} dy={-220} title="Block heater" sub="Warm to the touch" tone="hot" show={up(0.6)} />
                    <Callout minY={110} maxY={NOTE_Y - 14} x={fuelP.x} y={fuelP.y} dx={250} dy={110} title="Fuel" sub="At level, sampled for water" tone="batt" show={up(1.4)} />
                    <Callout minY={110} x={cool.x} y={cool.y} dx={170} dy={-110} title="Coolant" sub="At level, no leaks" tone="a" show={up(2.2)} />
                  </>
                );
              }}
            </Scene3D>
          ) : cur === 2 ? (
            <Scene3D shot={run} t={local}>
              {(api: Api) => {
                const eng = api.project([-0.9, 1.95, 0.3]);
                const out = api.project([3.0, 2.9, -0.5]);
                return (
                  <>
                    <Callout minY={110} x={eng.x} y={eng.y} dx={-120} dy={-250} title="Engine working" sub="Fuel, air and exhaust at running flow" tone="gen" show={up(0.9)} />
                    <Callout minY={110} x={out.x} y={out.y} dx={90} dy={-170} title="Real load on the output" tone="gen" show={up(2.0)} />
                    <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="A common code minimum: monthly, 30 minutes, at 30% of nameplate or more. The site's schedule governs." show={up(3.0)} />
                  </>
                );
              }}
            </Scene3D>
          ) : cur === 3 ? (
            <Scene3D shot={bank} t={local}>
              {(api: Api) => {
                const g1 = api.project([-1.8, 5.3, 0]);
                const bus = api.project([10.2, 3.2, -3.0]);
                return (
                  <>
                    <Callout minY={110} maxY={NOTE_Y - 14} x={g1.x} y={g1.y} dx={-40} dy={430} title="Full load, held" sub="Until temperatures level off" tone="gen" show={up(0.9)} />
                    <Callout minY={110} x={bus.x} y={bus.y} dx={-60} dy={-130} title="To the load bank" sub="Resistors: an artificial load" tone="gen" show={up(2.0)} />
                    <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="Light runs leave unburned fuel and soot in the exhaust. Real load burns it off." show={up(3.0)} />
                  </>
                );
              }}
            </Scene3D>
          ) : (
            <Scene3D shot={auto} t={local}>
              {(api: Api) => {
                const ctl = api.project([3.75, 1.95, 1.24]);
                return (
                  <>
                    <Callout minY={110} x={ctl.x} y={ctl.y} dx={120} dy={-250} title="Controller: Auto" sub="Only Auto answers a start signal" tone="ok" show={up(0.7)} />
                    <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="The classic failure after a service is a controller left in Off." show={up(1.8)} />
                  </>
                );
              }}
            </Scene3D>
          )}
        </AbsoluteFill>
      )}
      {intro ? <Dark opacity={fade} /> : null}
      <AbsoluteFill style={{opacity: intro ? fade : ramp(t, starts[0] - 0.15, starts[0] + 0.25)}}>
        <ListPanel title="What a tech checks" items={CHECKS} current={cur} t={t} intro={intro} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
