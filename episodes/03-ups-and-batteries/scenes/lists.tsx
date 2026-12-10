// Episode 3, the two list scenes: the five things that go wrong inside a UPS, each on the
// explorer's own failure state, and the five things a technician checks.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {listState, type Api} from '../../../src/components/power/kit';
import {LIST_RECT, ListPanel, NOTE_X, NOTE_Y} from '../../../src/components/power/ListPanel';
import {ramp} from '../../../src/lib/ease';
import {theme} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {boxAt, driveUnit, frameKey, unitShot} from '../../../src/three/shots';
import {CHECKS, FAULTS} from '../content';
import {BATT_BOX, UPS, VIEW} from './inside';

/** The input and output cabinet and the power cabinet: static switch, rectifier, capacitors, inverter. */
const ELEC = boxAt([-0.55, 1.25, 0], [1.35, 1.25, 0.55]);
/** The power cabinet with its roof fans. */
const POWER_CAB = boxAt([-0.1, 1.2, 0], [0.95, 1.2, 0.55]);
const BATT_VIEW: [number, number, number] = [0.35, 0.22, 1];

// ---------- s21 to s25: what goes wrong ----------
export const Faults: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const {cur, local, fade} = listState(clock, FAULTS.map((c) => c.seg), false);
  const inv = unitShot('ups', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: tt < 1.5 ? [] : ['sbyp', 'inv']});
    poseCamera(s.camera, [frameKey(s, 0, {view: VIEW, box: ELEC, rect: LIST_RECT, zoom: 1.02})], tt);
  });
  const caps = unitShot('ups', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['sbyp', 'caps']});
    poseCamera(s.camera, [frameKey(s, 0, {view: VIEW, box: ELEC, rect: LIST_RECT, zoom: 1.02})], tt);
  });
  const fan = unitShot('ups', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['fan']});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.4, 0.42, 1], box: POWER_CAB, rect: LIST_RECT, zoom: 1.0})], tt);
  });
  const ovl = unitShot('ups', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['ovl']});
    poseCamera(s.camera, [frameKey(s, 0, {view: VIEW, box: ELEC, rect: LIST_RECT, zoom: 1.02})], tt);
  });
  const runaway = unitShot('ups', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['runaway']});
    poseCamera(s.camera, [frameKey(s, 0, {view: BATT_VIEW, box: BATT_BOX, rect: LIST_RECT, zoom: 1.0})], tt);
  });
  const up = (a: number) => ramp(local, a, a + 0.6);
  const seg = (id: string, f: number) => (clock.end(id) - clock.at(id)) * f;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: fade}}>
        {cur === 0 ? (
          <Scene3D shot={inv} t={local}>
            {(api: Api) => {
              const i = api.project(UPS.inv);
              const ssw = api.project(UPS.staticSw);
              return (
                <>
                  <Callout minY={110} x={i.x} y={i.y} dx={250} dy={-250} title="Inverter fault" sub="It cannot carry the load" tone="hot" show={up(1.5)} />
                  <Callout minY={110} maxY={NOTE_Y - 14} x={ssw.x} y={ssw.y} dx={-40} dy={230} title="Static bypass" sub="Takes the load at once" tone="warn" show={up(2.4)} />
                  <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="The servers never notice. The alarm is the only sign." show={up(3.3)} />
                </>
              );
            }}
          </Scene3D>
        ) : cur === 1 ? (
          <Scene3D shot={caps} t={local}>
            {(api: Api) => {
              const c = api.project(UPS.caps);
              return (
                <>
                  <Callout minY={110} x={c.x} y={c.y} dx={300} dy={-270} title="DC bus capacitors" sub="Dried out with age" tone="hot" show={up(0.6)} />
                  <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="The DC is no longer smooth enough, and the load goes to bypass." show={up(1.5)} />
                </>
              );
            }}
          </Scene3D>
        ) : cur === 2 ? (
          <Scene3D shot={fan} t={local}>
            {(api: Api) => {
              const f = api.project(UPS.fans);
              const hs = api.project(UPS.inv);
              const fl = api.project([-0.1, 0.3, 0.42]);
              return (
                <>
                  <Callout minY={110} x={f.x} y={f.y} dx={270} dy={-110} title="Two fans stopped" tone="hot" show={up(0.7)} />
                  <Callout minY={110} x={hs.x} y={hs.y} dx={300} dy={-30} title="Electronics running hot" tone="hot" show={up(1.6)} />
                  <Callout minY={110} maxY={NOTE_Y - 14} x={fl.x} y={fl.y} dx={300} dy={-10} title="Filter clogged" sub="Less air gets in" tone="warn" show={up(2.5)} />
                  <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="Typical life of capacitors and fans: 5 to 7 years. The manufacturer's schedule governs." show={up(Math.max(3.4, seg('s23', 0.5)))} />
                </>
              );
            }}
          </Scene3D>
        ) : cur === 3 ? (
          <Scene3D shot={ovl} t={local}>
            {(api: Api) => {
              const ob = api.project(UPS.outBreaker);
              const i = api.project(UPS.inv);
              return (
                <>
                  <Callout minY={110} x={i.x} y={i.y} dx={250} dy={-250} title="Inverter above its rating" tone="hot" show={up(0.7)} />
                  <Callout minY={110} x={ob.x} y={ob.y} dx={-130} dy={-290} title="Output: too much load" sub="More than the UPS is built for" tone="hot" show={up(1.6)} />
                  <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="Typical: 125% for 10 minutes, then to bypass. The unit's rating governs." show={up(2.6)} />
                </>
              );
            }}
          </Scene3D>
        ) : (
          <Scene3D shot={runaway} t={local}>
            {(api: Api) => {
              const b = api.project([1.1, 1.3, 0.38]);
              const c2 = api.project([2.05, 0.6, 0.45]);
              return (
                <>
                  <Callout minY={110} x={b.x} y={b.y} dx={230} dy={-250} title="Thermal runaway" sub="Heat, more charging current, more heat" tone="hot" show={up(0.9)} />
                  <Callout minY={110} maxY={NOTE_Y - 14} x={c2.x} y={c2.y} dx={-60} dy={170} title="It feeds itself" sub="Until charging is stopped" tone="warn" show={up(seg('s25', 0.3))} />
                  <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="Lead-acid shown. Lithium has its own management system and fire plan." show={up(seg('s25', 0.55))} />
                </>
              );
            }}
          </Scene3D>
        )}
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: ramp(t, 0.1, 0.5)}}>
        <ListPanel title="What goes wrong" items={FAULTS} current={cur} t={t} accent={theme.hot} doneColour={theme.mute} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- s26 to s31: what a tech checks ----------
export const Checks: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const {intro, cur, local, fade} = listState(clock, CHECKS.map((c) => c.seg), true);
  const tTo = (clock.end('s31') - clock.at('s31')) * 0.3;
  const tBack = (clock.end('s31') - clock.at('s31')) * 0.72;
  const blocks = unitShot('ups', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['cell']});
    poseCamera(s.camera, [frameKey(s, 0, {view: BATT_VIEW, box: BATT_BOX, rect: LIST_RECT})], tt);
  });
  const room = unitShot('ups', (s, tt) => {
    driveUnit(s, tt, {cut: 0.55, states: []});
    poseCamera(s.camera, [frameKey(s, 0, {view: [-0.3, 0.25, 1], box: BATT_BOX, rect: LIST_RECT, zoom: 0.96})], tt);
  });
  const log = unitShot('ups', (s, tt) => {
    driveUnit(s, tt, {cut: 0, states: ['sbyp']});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.16, 0.08, 1], box: boxAt([-0.45, 1.45, 0.45], [0.95, 0.6, 0.1]), rect: LIST_RECT})], tt);
  });
  const age = unitShot('ups', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: []});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.4, 0.42, 1], box: boxAt([-0.1, 1.45, 0], [0.95, 0.85, 0.5]), rect: LIST_RECT})], tt);
  });
  const xfer = unitShot('ups', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: tt >= tTo && tt < tBack ? ['sbyp'] : []});
    poseCamera(s.camera, [frameKey(s, 0, {view: VIEW, box: boxAt([-0.55, 1.25, 0], [1.35, 1.25, 0.55]), rect: LIST_RECT, zoom: 1.02})], tt);
  });
  const up = (a: number) => ramp(local, a, a + 0.5);
  return (
    <AbsoluteFill>
      {intro ? null : (
        <AbsoluteFill style={{opacity: fade}}>
          {cur === 0 ? (
            <Scene3D shot={blocks} t={local}>
              {(api: Api) => {
                const blk = api.project(UPS.block);
                const bb = api.project(UPS.battBreaker);
                return (
                  <>
                    <Callout minY={110} x={blk.x} y={blk.y} maxY={NOTE_Y - 14} dx={-40} dy={250} title="This block reads low" sub="Found by measuring every block" tone="warn" show={up(0.6)} />
                    <Callout minY={110} x={bb.x} y={bb.y} dx={250} dy={-70} title="String total" sub="Still looks normal" show={up(1.6)} />
                    <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="Typical readings: voltage and internal resistance, block by block." show={up(2.6)} />
                  </>
                );
              }}
            </Scene3D>
          ) : cur === 1 ? (
            <Scene3D shot={room} t={local}>
              {(api: Api) => {
                const top = api.project([1.6, 2.02, 0.3]);
                return (
                  <>
                    <Callout minY={110} x={top.x} y={top.y} dx={-200} dy={-130} title="Battery room: near 77°F" sub="Lead-acid" tone="batt" typical show={up(0.5)} />
                    <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="Rule of thumb for lead-acid: about 15°F hotter halves its life." show={up(1.3)} />
                  </>
                );
              }}
            </Scene3D>
          ) : cur === 2 ? (
            <Scene3D shot={log} t={local}>
              {(api: Api) => {
                const scr = api.project(UPS.screen);
                return (
                  <>
                    <Callout minY={110} x={scr.x} y={scr.y} dx={300} dy={-170} title="Display and event log" sub="Every transfer has a time stamp" tone="warn" show={up(0.5)} />
                    <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="A trip to bypass and back can happen with nobody in the room." show={up(1.4)} />
                  </>
                );
              }}
            </Scene3D>
          ) : cur === 3 ? (
            <Scene3D shot={age} t={local}>
              {(api: Api) => {
                const c = api.project(UPS.caps);
                const f = api.project(UPS.fans);
                return (
                  <>
                    <Callout minY={110} x={f.x} y={f.y} dx={300} dy={-90} title="Fans" sub="Date fitted" tone="warn" show={up(0.5)} />
                    <Callout minY={110} maxY={NOTE_Y - 14} x={c.x} y={c.y} dx={330} dy={150} title="Capacitors" sub="Date fitted" tone="warn" show={up(1.2)} />
                    <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="Typical life: 5 to 7 years. Replaced on schedule, not on failure." show={up(1.9)} />
                  </>
                );
              }}
            </Scene3D>
          ) : (
            <Scene3D shot={xfer} t={local}>
              {(api: Api) => {
                const ssw = api.project(UPS.staticSw);
                const i = api.project(UPS.inv);
                const onByp = local >= tTo && local < tBack;
                return (
                  <>
                    <Callout minY={110} maxY={NOTE_Y - 14} x={ssw.x} y={ssw.y} dx={-40} dy={230} title={onByp ? 'On static bypass' : 'Static bypass'} sub={onByp ? 'On purpose, for a moment' : local >= tBack ? 'Proven' : 'Ready'} tone={onByp ? 'warn' : local >= tBack ? 'ok' : 'plain'} show={up(0.5)} />
                    <Callout minY={110} x={i.x} y={i.y} dx={250} dy={-250} title={onByp ? 'Inverter: off the load' : local >= tBack ? 'Back on the inverter' : 'On the inverter'} tone={onByp ? 'plain' : local >= tBack ? 'ok' : 'a'} show={up(1.0)} />
                    <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="Only under a written procedure, with the other side confirmed healthy first." show={up(1.8)} />
                  </>
                );
              }}
            </Scene3D>
          )}
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{opacity: ramp(t, 0.1, 0.5)}}>
        <ListPanel title="What a tech checks" items={CHECKS} current={cur} t={t} intro={intro} stagger={0.3} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
