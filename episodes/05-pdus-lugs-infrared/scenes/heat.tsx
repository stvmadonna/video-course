// Episode 5, hot connections and monitoring: why a loose joint heats, what a thermal camera
// shows, how a finding is judged against its twins, and what the monitoring can and cannot see.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {ThermalLayer, ThermalTwins, type HotSpot} from '../../../src/components/power/Infrared';
import {Dark, listState, phaseAt, within, type Api} from '../../../src/components/power/kit';
import {lerp, ramp, window_} from '../../../src/lib/ease';
import {theme} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {driveUnit, frameKey, unitShot, type Rect} from '../../../src/three/shots';
import {BALANCE, TWINS} from '../content';
import {AfterFinding, Bands, HeatLoop, PhaseBars, SeesTable} from '../Graphics';
import {PDU, PDU_VIEW, TAPS_BOX} from './path';

/** Heat spots for the three tap boxes: two alike, one far hotter. `k` 0..1 brings the heat in. */
export function tapSpots(api: Api, k: number, label?: string): HotSpot[] {
  return PDU.taps.map((p, i) => {
    const c = api.project(p);
    const e = api.project([p[0] + 0.2, p[1], p[2]]);
    const r = Math.abs(e.x - c.x) * (i === 1 ? 2.3 : 1.7);
    return {x: c.x, y: c.y, r, level: (i === 1 ? 1 : 0.5) * k, label: i === 1 ? label : undefined};
  });
}

// ---------- s13 to s18: hot connections ----------
const LOOP_W = 500;
const TAPS_RECT: Rect = {x0: 60 + LOOP_W + 50, y0: 112, x1: 1860, y1: 858};
export const Hot: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const t14 = at('s14');
  const t15 = at('s15');
  const t16 = at('s16');
  const t17 = at('s17');
  const t18 = at('s18');
  const tLoose = within(clock, 's14', 0.1);
  const tCam = within(clock, 's15', 0.3);
  const {cur, fade} = phaseAt(t, [0, t16], clock.dur);
  const shot = unitShot('pdu', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: tt >= tLoose ? ['tap'] : []});
    poseCamera(s.camera, [frameKey(s, 0, {box: TAPS_BOX, view: [0.3, 0.2, 1], rect: TAPS_RECT, zoom: 1.0})], tt);
  });
  const seg14 = (f: number) => within(clock, 's14', f);
  const seg18 = (f: number) => within(clock, 's18', f);
  return (
    <AbsoluteFill>
      {cur === 1 ? <Dark /> : null}
      <AbsoluteFill style={{opacity: fade}}>
        {cur === 0 ? (
          <Scene3D shot={shot} t={t}>
            {(api: Api) => {
              const tap = api.project(PDU.taps[1]);
              const twin = api.project(PDU.taps[2]);
              const joint = api.project(PDU.joint);
              const cord = api.project(PDU.cord);
              const ir = ramp(t, tCam, tCam + 0.8);
              return (
                <>
                  <ThermalLayer rect={TAPS_RECT} show={ir} spots={tapSpots(api, ir, 'Far hotter than its twins')} />
                  <Callout minY={110} x={joint.x} y={joint.y} dx={-60} dy={-150} title="Busway joint" sub="Bolted" show={window_(t, 0.8, t15 + 0.2)} />
                  <Callout minY={110} x={tap.x} y={tap.y} dx={-170} dy={250} title={t >= tLoose ? 'This one has worked loose' : 'Tap box'} sub={t >= tLoose ? undefined : 'Plugged into the busway'} tone={t >= tLoose ? 'hot' : 'warn'} show={window_(t, 1.4, t15 + 0.2)} />
                  <Callout minY={110} x={cord.x} y={cord.y} dx={150} dy={250} title="Cord and plug" sub="Down to the rack" show={window_(t, 2.0, t14 + 0.2)} />
                  <Callout minY={110} x={twin.x} y={twin.y} dx={90} dy={270} title="Its twins" sub="Same kind of load, cooler" tone="a" show={ramp(t, within(clock, 's15', 0.62), within(clock, 's15', 0.62) + 0.6)} />
                  <Note x={TAPS_RECT.x0 + 20} y={786} maxWidth={900} text="Typical guidance: scan with the circuit at 40% load or more." show={ramp(t, within(clock, 's15', 0.7), within(clock, 's15', 0.7) + 0.6)} />
                </>
              );
            }}
          </Scene3D>
        ) : (
          <>
            <ThermalTwins x={60} y={120} w={860} h={520} names={TWINS.names} levels={TWINS.level} readings={TWINS.temps.map((v) => `${v}°C`)} reveal={ramp(t, t16 + 0.2, t16 + 1.2)} show={ramp(t, t16 - 0.1, t16 + 0.4)} />
            <PhaseBars x={980} y={120} w={880} h={250} title="Spot temperatures, same current" tag="example" names={TWINS.names} values={TWINS.temps} unit="°C" max={68} odd={TWINS.odd} heat={TWINS.level} grow={ramp(t, within(clock, 's16', 0.4), within(clock, 's16', 0.4) + 1.0)} note={TWINS.delta} noteColour="#fff" show={ramp(t, within(clock, 's16', 0.3), within(clock, 's16', 0.3) + 0.5)} />
            <Bands x={980} y={570} w={880} show={ramp(t, t17 + 0.3, t17 + 0.9)} />
            <AfterFinding x={60} y={668} w={860} n={ramp(t, seg18(0.05), seg18(0.05) + 0.4) + ramp(t, seg18(0.3), seg18(0.3) + 0.4) + ramp(t, seg18(0.68), seg18(0.68) + 0.4)} show={ramp(t, t18, t18 + 0.5)} />
          </>
        )}
      </AbsoluteFill>
      <HeatLoop x={60} y={170} n={ramp(t, seg14(0.05), seg14(0.05) + 0.4) + ramp(t, seg14(0.3), seg14(0.3) + 0.4) + ramp(t, seg14(0.55), seg14(0.55) + 0.4) + ramp(t, seg14(0.78), seg14(0.78) + 0.4)} show={window_(t, t14 - 0.1, t16 - 0.2)} />
    </AbsoluteFill>
  );
};

// ---------- s19 to s22: monitoring ----------
const SIDE_W = 640;
const BESIDE: Rect = {x0: 60 + SIDE_W + 50, y0: 112, x1: 1860, y1: 858};
/** The low voltage switchgear from its left-hand end: the glass end shows the lugs at the back. */
const LV_END: [number, number, number] = [-1, 0.26, -0.16];
const LV_LUG: [number, number, number] = [-0.38, 1.34, -0.56];
export const Monitor: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const {cur, local, fade} = listState(clock, ['s19', 's20', 's21', 's22'], false);
  const room = unitShot('mon', (s, tt) => {
    driveUnit(s, tt, {cut: 1});
    poseCamera(s.camera, [frameKey(s, 0, {rect: {x0: 90, y0: 112, x1: 1830, y1: 858}, zoom: 1.12})], tt);
  });
  const tUneven = within(clock, 's20', 0.3) - at('s20');
  const pdu = unitShot('pdu', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: tt >= tUneven ? ['imb'] : []});
    poseCamera(s.camera, [frameKey(s, 0, {view: PDU_VIEW, rect: BESIDE, zoom: 1.1})], tt);
  });
  const lug = unitShot('lv', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['lug']});
    poseCamera(s.camera, [frameKey(s, 0, {view: LV_END, rect: BESIDE, zoom: 1.1})], tt);
  });
  const tDown = within(clock, 's22', 0.25) - at('s22');
  const frozen = unitShot('mon', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: tt >= tDown ? ['comms'] : []});
    poseCamera(s.camera, [frameKey(s, 0, {rect: {x0: 90, y0: 112, x1: 1830, y1: 858}, zoom: 1.12})], tt);
  });
  const up = (a: number) => ramp(local, a, a + 0.6);
  const mix = ramp(local, tUneven, tUneven + 1.2);
  const amps = BALANCE.even.map((v, i) => Math.round(lerp(v, BALANCE.uneven[i], cur === 1 ? mix : 0)));
  const len = (id: string) => clock.end(id) - clock.at(id);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: fade}}>
        {cur === 0 ? (
          <Scene3D shot={room} t={local}>
            {(api: Api) => {
              const ws = api.project([-2.3, 1.45, 0.02]);
              const meter = api.project([0.05, 1.45, -1.25]);
              const net = api.project([-0.3, 1.0, -0.9]);
              return (
                <>
                  <Callout minY={110} x={ws.x} y={ws.y} dx={-40} dy={-190} title="EPMS workstation" sub="Electrical power monitoring system" tone="ok" show={up(len('s19') * 0.3)} />
                  <Callout minY={110} x={meter.x} y={meter.y} dx={250} dy={-210} title="A meter on the breaker" sub="Current, load, open or closed" tone="ok" show={up(len('s19') * 0.55)} />
                  <Callout minY={110} x={net.x} y={net.y} dx={-330} dy={190} title="Network" sub="Carries every reading" tone="sig" show={up(len('s19') * 0.75)} />
                </>
              );
            }}
          </Scene3D>
        ) : cur === 1 ? (
          <Scene3D shot={pdu} t={local}>
            {(api: Api) => {
              const pan = api.project(PDU.panel);
              const rack = api.project(PDU.racks[2]);
              return (
                <>
                  <Callout minY={110} x={pan.x} y={pan.y} dx={60} dy={-330} title="Output panel" sub="One phase is carrying far more" tone="warn" show={up(tUneven + 0.3)} />
                  <Callout minY={110} x={rack.x} y={rack.y} dx={-60} dy={250} title="Racks added one at a time" sub="Each lands on any free phase" show={up(len('s20') * 0.55)} />
                </>
              );
            }}
          </Scene3D>
        ) : cur === 2 ? (
          <Scene3D shot={lug} t={local}>
            {(api: Api) => {
              const hot = api.project(LV_LUG);
              return (
                <>
                  <Callout minY={110} x={hot.x} y={hot.y} dx={330} dy={-190} title="A loose lug, running hot" sub="In the switchgear upstream" tone="hot" show={up(0.5)} />
                  <Callout minY={110} x={hot.x} y={hot.y} dx={300} dy={170} title="Its current: normal" sub="Monitoring shows nothing wrong" tone="ok" show={up(len('s21') * 0.45)} />
                </>
              );
            }}
          </Scene3D>
        ) : (
          <Scene3D shot={frozen} t={local}>
            {(api: Api) => {
              const ws = api.project([-2.3, 1.45, 0.02]);
              const net = api.project([-0.3, 1.0, -0.9]);
              const meter = api.project([0.05, 1.45, -1.25]);
              const down = local >= tDown;
              return (
                <>
                  <Callout minY={110} x={net.x} y={net.y} dx={-330} dy={190} title={down ? 'Network switch: down' : 'Network'} tone={down ? 'hot' : 'sig'} show={up(0.4)} />
                  <Callout minY={110} x={ws.x} y={ws.y} dx={-40} dy={-190} title={down ? 'The last value, frozen' : 'EPMS workstation'} sub={down ? 'It looks just like a steady one' : undefined} tone={down ? 'warn' : 'ok'} show={up(0.8)} />
                  <Callout minY={110} x={meter.x} y={meter.y} dx={250} dy={-210} title="A second source" sub="Its own display, or a meter" tone="ok" show={up(len('s22') * 0.6)} />
                </>
              );
            }}
          </Scene3D>
        )}
      </AbsoluteFill>
      <PhaseBars x={60} y={150} w={SIDE_W} h={260} title="Current on each phase" tag="example" names={BALANCE.names} values={amps} unit=" A" max={330} odd={mix > 0.5 ? BALANCE.odd : undefined} grow={ramp(t, at('s20') + 0.4, at('s20') + 1.2)} note={mix > 0.5 ? 'Out of balance: one phase far heavier' : 'In balance'} noteColour={mix > 0.5 ? theme.warn : theme.ok} show={cur === 1 ? fade * ramp(t, at('s20') + 0.2, at('s20') + 0.7) : 0} />
      <SeesTable x={60} y={150} w={SIDE_W} sees={1} blind={ramp(t, at('s21') + 0.4, at('s21') + 1.0)} show={cur === 2 ? fade * ramp(t, at('s21') + 0.1, at('s21') + 0.6) : 0} />
    </AbsoluteFill>
  );
};
