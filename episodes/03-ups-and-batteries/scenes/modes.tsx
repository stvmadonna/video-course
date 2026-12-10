// Episode 3, the ways a UPS runs: one outage on a timeline from inside the UPS, then the static
// and maintenance bypasses on a one-line and the cutaway, then what bypass means for the site.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {within, type Api} from '../../../src/components/power/kit';
import {AT, links, POWER_ONLY, wide} from '../../../src/components/power/sitekit';
import {Timeline, TIMELINE_H} from '../../../src/components/Sequence';
import {lerp, ramp, window_} from '../../../src/lib/ease';
import {flow, theme} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {driveUnit, frameKey, shiftView, siteShot, unitShot, type Rect} from '../../../src/three/shots';
import {poseSite} from '../../../src/three/site';
import {DISCHARGE} from '../content';
import {RuntimeGauge} from '../Graphics';
import {PATHS_BOTTOM, ThreePaths, type UpsMode} from '../ThreePaths';
import {POWER_BOX, UPS, VIEW} from './inside';

const TL_Y = 104;
const TL_BOTTOM = TL_Y - 14 + TIMELINE_H + 10;
const UNDER: Rect = {x0: 120, y0: TL_BOTTOM + 16, x1: 1800, y1: 862};

// ---------- s12 to s15: one outage, from inside the UPS ----------
export const Discharge: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const tLost = at('s13') + 0.3;
  const tCall = within(clock, 's13', 0.5);
  const tGen = at('s14') + 1.2;
  const tRamp = within(clock, 's14', 0.5);
  const tCarried = within(clock, 's14', 0.82);
  const tCharge = at('s15') + 0.4;
  const now =
    t < tLost ? -1 + ramp(t, at('s12') + 0.5, tLost)
    : t < tCall ? ramp(t, tLost, tCall) * 0.98
    : t < tGen ? 1 + ramp(t, tCall, tGen) * 0.98
    : t < tRamp ? 2 + ramp(t, tGen, tRamp) * 0.98
    : t < tCharge ? 3 + ramp(t, tRamp, tCharge) * 0.98
    : 4 + ramp(t, tCharge, clock.dur) * 0.6;
  const shot = unitShot('ups', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: tt >= tLost && tt < tCarried ? ['batt'] : []});
    poseCamera(s.camera, [frameKey(s, 0, {view: VIEW, rect: UNDER, zoom: 1.38})], tt);
  });
  // an illustration, not a calculation: a short discharge takes a small bite, and the recharge is slow
  const level = t < tLost ? 1 : t < tCarried ? lerp(1, 0.86, ramp(t, tLost, tCarried)) : lerp(0.86, 0.9, ramp(t, tCharge, clock.dur));
  const gauge = t < tLost ? {label: 'Full, on charge', colour: flow.s} : t < tCarried ? {label: 'Discharging', colour: theme.hot} : t < tCharge ? {label: 'Discharge stopped', colour: flow.s} : {label: 'Recharging: far slower than the discharge', colour: flow.s};
  const onBatt = t >= tLost && t < tCarried;
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api: Api) => {
          const inp = api.project(UPS.input);
          const rect = api.project(UPS.rect);
          const bat = api.project(UPS.batt);
          const load = api.project(UPS.load);
          return (
            <>
              <Callout minY={TL_BOTTOM + 6} x={inp.x} y={inp.y} dx={170} dy={-30} title={t < tLost ? 'Input: utility' : t < tGen ? 'Input lost' : 'Input back: generator power'} tone={t < tLost ? 'a' : t < tGen ? 'hot' : 'gen'} show={ramp(t, 0.8, 1.4)} />
              <Callout minY={TL_BOTTOM + 6} x={load.x} y={load.y} dx={-30} dy={190} title="To the servers" sub={onBatt ? 'Unbroken, from the battery' : undefined} tone={onBatt ? 'batt' : 'a'} show={ramp(t, 1.2, 1.8)} />
              <Callout minY={TL_BOTTOM + 6} x={bat.x} y={bat.y} dx={300} dy={-150} title={onBatt ? 'On battery' : t >= tCharge ? 'Battery recharging' : 'Battery'} sub={onBatt ? 'Discharging into the DC bus' : t >= tCharge ? 'Less runtime until it is full' : undefined} tone="batt" show={ramp(t, tLost + 0.4, tLost + 1.0)} />
              <Callout minY={TL_BOTTOM + 6} x={rect.x} y={rect.y} dx={-330} dy={260} title="Rectifier ramps in" sub={"Typically over 10 to 30 s\nGentle on the engines"} tone="gen" show={window_(t, tRamp, at('s15') + 0.4)} />
            </>
          );
        }}
      </Scene3D>
      <RuntimeGauge x={1390} y={690} level={level} label={gauge.label} colour={gauge.colour} show={ramp(t, at('s13') + 0.1, at('s13') + 0.7)} />
      <Timeline events={DISCHARGE} now={now} before={{c: 'a', text: 'Utility'}} y={TL_Y} show={ramp(t, 0.2, 0.8)} laneLabel="Feeding the inverter" />
    </AbsoluteFill>
  );
};

// ---------- s16 to s18: the two bypasses ----------
const BELOW: Rect = {x0: 150, y0: PATHS_BOTTOM + 22, x1: 1770, y1: 862};
export const Bypass: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const tPaths = at('s16') + 0.6;
  const tStatic = within(clock, 's16', 0.3);
  const tXfer = within(clock, 's16', 0.66);
  const t17 = at('s17');
  const t18 = at('s18');
  const tMaint = within(clock, 's18', 0.3);
  const tMove = within(clock, 's18', 0.62);
  const mode: UpsMode = t < tXfer ? 'normal' : t < tMove ? 'sbyp' : 'mbyp';
  const shot = unitShot('ups', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: tt < tXfer ? [] : tt < tMove ? ['sbyp'] : ['mbyp']});
    poseCamera(s.camera, [frameKey(s, 0, {box: POWER_BOX, view: VIEW, rect: BELOW, zoom: 1.32})], tt);
  });
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api: Api) => {
          const ssw = api.project(UPS.staticSw);
          const inv = api.project(UPS.inv);
          const mb = api.project(UPS.maint);
          const bat = api.project([0.95, 1.0, 0.4]);
          return (
            <>
              <Callout minY={PATHS_BOTTOM + 8} x={ssw.x} y={ssw.y} dx={-380} dy={30} title="Static bypass switch" sub="Electronic: no moving parts" tone="warn" show={window_(t, tStatic, t18 + 0.3)} />
              <Callout minY={PATHS_BOTTOM + 8} x={inv.x} y={inv.y} dx={330} dy={-150} title={mode === 'normal' ? 'Inverter' : 'Inverter: off the load'} sub={mode === 'normal' ? 'Carrying the load' : undefined} tone={mode === 'normal' ? 'a' : 'plain'} show={window_(t, 1.0, t18 + 0.3)} />
              <Callout minY={PATHS_BOTTOM + 8} x={ssw.x} y={ssw.y} dx={-300} dy={200} title="About 4 ms" sub="Too fast for a server to notice" tone="warn" typical show={window_(t, tXfer + 0.3, t18 + 0.3)} />
              <Callout minY={PATHS_BOTTOM + 8} x={bat.x} y={bat.y} dx={300} dy={110} title="Battery" sub="No longer behind the load" tone="batt" show={window_(t, within(clock, 's17', 0.55), t18 + 0.3)} />
              <Callout minY={PATHS_BOTTOM + 8} x={mb.x} y={mb.y} dx={-300} dy={-60} title="Maintenance bypass" sub="Breakers worked by hand" tone="warn" show={ramp(t, tMaint, tMaint + 0.6)} />
              <Callout minY={PATHS_BOTTOM + 8} x={inv.x} y={inv.y} dx={330} dy={-150} title="Everything in the UPS: off" sub="Shut down so it can be worked on" show={ramp(t, tMove + 0.5, tMove + 1.1)} />
              <Note x={1860} y={790} align="right" maxWidth={720} text="Moved one breaker at a time, under a written procedure." show={ramp(t, tMove + 1.2, tMove + 1.8)} />
            </>
          );
        }}
      </Scene3D>
      <ThreePaths
        t={t}
        mode={mode}
        show={ramp(t, 0.1, 0.6)}
        bypasses={ramp(t, tPaths, tPaths + 0.6)}
        hi={{inv: window_(t, 0.8, tStatic), sbyp: window_(t, tStatic, t17 + 1.5), mbyp: window_(t, tMaint, clock.dur + 1)}}
        mark={mode === 'normal' ? {text: 'On the inverter', colour: theme.a} : mode === 'sbyp' ? {text: 'On static bypass', colour: flow.p} : {text: 'On maintenance bypass', colour: flow.p}}
      />
    </AbsoluteFill>
  );
};

// ---------- s19 to s20: what bypass means for the site ----------
const SIDE_B: [number, number, number] = [38, 2.6, -3.2];
export const Exposed: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t20 = clock.at('s20');
  const shot = siteShot((s, tt) => {
    poseSite(s, tt, {links: links({ups: 'p', pdu: 'p', rpp: 'p'}), cooling: true, gens: [false, false], show: POWER_ONLY});
    shiftView(s.camera, 0, 40);
    poseCamera(s.camera, [wide(86)], tt);
  });
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const ups = api.project(AT.ups);
          const racks = api.project(AT.racks);
          const b = api.project(SIDE_B);
          return (
            <>
              <Callout minY={110} x={ups.x} y={ups.y} dx={-250} dy={-190} title="UPS A: on bypass" sub="Its battery is out of the path" tone="warn" show={ramp(t, 0.5, 1.1)} />
              <Callout minY={110} x={racks.x} y={racks.y} dx={-90} dy={250} title="Side A: raw source power" sub="No battery behind it" tone="warn" show={ramp(t, within(clock, 's19', 0.35), within(clock, 's19', 0.35) + 0.6)} />
              <Callout minY={110} x={b.x} y={b.y} dx={-400} dy={-150} maxWidth={520} title={t < t20 + 0.4 ? 'Side B: still protected' : 'Side B: is it healthy?'} sub={t < t20 + 0.4 ? 'Its own UPS and battery' : 'Can it carry everything alone?'} tone="b" show={ramp(t, within(clock, 's19', 0.7), within(clock, 's19', 0.7) + 0.6)} />
              <Note x={60} y={786} maxWidth={860} text="Planned work on the other side waits until this one is repaired." show={ramp(t, within(clock, 's20', 0.5), within(clock, 's20', 0.5) + 0.6)} />
            </>
          );
        }}
      </Scene3D>
    </AbsoluteFill>
  );
};
