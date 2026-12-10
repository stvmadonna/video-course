// Episode 4, faults: why a breaker trips and which one should (coordination), then arc flash:
// what it is, the three things that set its energy, and what the label tells you.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {Dark, listState, part, within, type Api} from '../../../src/components/power/kit';
import {easeOut, ramp, window_} from '../../../src/lib/ease';
import {flow, theme, type} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {driveUnit, frameKey, SAFE_RECT_TALL, unitShot, type Rect} from '../../../src/three/shots';
import {Boundary, CoordTree, SampleLabel, TripKinds, type Feeder} from '../Graphics';
import {FRONT, LV, phaseAt} from './lineup';

const TREE_X = 44;
const TREE_W = 660;
const RIGHT: Rect = {x0: TREE_X + TREE_W + 60, y0: 120, x1: 1870, y1: 850};

// ---------- s10 to s13: three kinds of trip, and coordination ----------
export const Trips: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const t11 = at('s11');
  const t12 = at('s12');
  const t13 = at('s13');
  const tFault = within(clock, 's11', 0.28);
  const tClear = within(clock, 's11', 0.5);
  const tFault2 = within(clock, 's12', 0.12);
  const tMain = within(clock, 's12', 0.5);
  const tNuis = within(clock, 's13', 0.3);
  const {cur, local, fade} = phaseAt(t, [0, t11], clock.dur);
  const closed = unitShot('lv', (s, tt) => {
    driveUnit(s, tt, {cut: 0});
    poseCamera(s.camera, [frameKey(s, 0, {view: FRONT, rect: {x0: 1040, y0: 150, x1: 1870, y1: 830}})], tt);
  });
  const open = unitShot('lv', (s, tt) => {
    const g = tt + t11; // scene time
    driveUnit(s, tt, {cut: 1, states: g >= tFault2 && g < t13 - 0.2 ? ['notrip'] : g >= tNuis ? ['nuis'] : []});
    poseCamera(s.camera, [frameKey(s, 0, {view: FRONT, rect: RIGHT, zoom: 1.08})], tt);
  });
  // the one-line follows the same story
  const feeders: Feeder[] =
    t < tFault ? [{label: 'UPS A', closed: 1, c: 'a'}, {label: 'Chiller 1', closed: 1, c: 'a'}, {label: 'CRAH A', closed: 1, c: 'a'}]
    : t < tClear ? [{label: 'UPS A', closed: 1, c: 'a'}, {label: 'Chiller 1', closed: 1, c: 'r', mark: 'fault'}, {label: 'CRAH A', closed: 1, c: 'a'}]
    : t < tFault2 ? [{label: 'UPS A', closed: 1, c: 'a'}, {label: 'Chiller 1', closed: 0, c: 'x', mark: 'fault'}, {label: 'CRAH A', closed: 1, c: 'a'}]
    : t < tMain ? [{label: 'UPS A', closed: 1, c: 'a'}, {label: 'Chiller 1', closed: 1, c: 'r', mark: 'stuck'}, {label: 'CRAH A', closed: 1, c: 'a'}]
    : t < t13 - 0.2 ? [{label: 'UPS A', closed: 1, c: 'x'}, {label: 'Chiller 1', closed: 1, c: 'x', mark: 'stuck'}, {label: 'CRAH A', closed: 1, c: 'x'}]
    : t < tNuis ? [{label: 'UPS A', closed: 1, c: 'a'}, {label: 'Chiller 1', closed: 1, c: 'a'}, {label: 'CRAH A', closed: 1, c: 'a'}]
    : [{label: 'UPS A', closed: 0, c: 'x', mark: 'nuisance'}, {label: 'Chiller 1', closed: 1, c: 'a'}, {label: 'CRAH A', closed: 1, c: 'a'}];
  const mainOpen = t >= tMain && t < t13 - 0.2;
  const faultNow = (t >= tFault && t < tClear) || (t >= tFault2 && t < tMain);
  const status =
    t < tFault ? {text: 'Normal: every breaker closed', colour: theme.mute}
    : t < tClear ? {text: 'Short circuit on one feeder', colour: theme.hot}
    : t < tFault2 ? {text: 'Coordinated: only that load is dark', colour: theme.ok}
    : t < tMain ? {text: 'Its breaker fails to trip', colour: theme.hot}
    : t < t13 - 0.2 ? {text: 'The main trips: the whole bus is dark', colour: theme.hot}
    : t < tNuis ? {text: 'Normal: every breaker closed', colour: theme.mute}
    : {text: 'Tripped with no fault: settings too tight', colour: theme.warn};
  const up = (a: number) => ramp(local, a, a + 0.6);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: fade}}>
        {cur === 0 ? (
          <Scene3D shot={closed} t={t}>
            {(api: Api) => {
              const tu = api.project(LV.upsDoor);
              return <Callout minY={110} x={tu.x} y={tu.y} dx={170} dy={-330} title="A trip unit on every breaker" sub="It reads the current and decides" tone="warn" show={ramp(t, 1.0, 1.6)} />;
            }}
          </Scene3D>
        ) : (
          <Scene3D shot={open} t={local}>
            {(api: Api) => {
              const ch = api.project(LV.chiller);
              const main = api.project(LV.main);
              const ups = api.project(LV.ups);
              const stuck = t >= tFault2 && t < t13 - 0.2;
              return (
                <>
                  <Callout minY={110} x={ch.x} y={ch.y} dx={300} dy={170} title={stuck ? 'Feeder breaker: stuck closed' : t >= tClear ? 'This breaker opens' : 'Chiller 1 feeder'} sub={stuck ? 'It never clears the fault' : t >= tClear ? 'Nearest the fault' : 'The fault is on its cable'} tone={stuck || (t >= tFault && t < tClear) ? 'hot' : t >= tClear ? 'ok' : 'plain'} show={window_(t, tFault - 0.6, t13 - 0.2)} />
                  <Callout minY={110} x={main.x} y={main.y} dx={-60} dy={-390} title={t >= tMain ? 'Main breaker: trips instead' : 'Main breaker: stays closed'} sub={t >= tMain ? 'Everything on the bus goes dark' : undefined} tone={t >= tMain ? 'hot' : 'a'} show={window_(t, tClear + 0.4, t13 - 0.2)} />
                  <Callout minY={110} x={ups.x} y={ups.y} dx={330} dy={-210} title="UPS A feeder: tripped" sub="No fault behind it" tone="warn" show={ramp(t, tNuis + 0.2, tNuis + 0.8)} />
                  <Note x={1860} y={790} align="right" maxWidth={820} text="Settings are checked against the coordination study, on both sides." show={ramp(t, within(clock, 's13', 0.62), within(clock, 's13', 0.62) + 0.6)} />
                </>
              );
            }}
          </Scene3D>
        )}
      </AbsoluteFill>
      <TripKinds x={60} y={170} w={940} shown={ramp(t, 0.5, 1.0) + ramp(t, within(clock, 's10', 0.28), within(clock, 's10', 0.28) + 0.5) + ramp(t, within(clock, 's10', 0.6), within(clock, 's10', 0.6) + 0.5)} show={window_(t, 0.2, t11 - 0.1)} />
      <CoordTree x={TREE_X} y={112} w={TREE_W} t={t} main={{closed: mainOpen ? 0 : 1, c: mainOpen ? 'x' : faultNow ? 'r' : 'a'}} bus={mainOpen ? 'x' : faultNow ? 'r' : 'a'} feeders={feeders} status={status} show={ramp(t, t11 + 0.1, t11 + 0.6)} />
    </AbsoluteFill>
  );
};

/** The three things that set arc flash energy, ticked off as the narration reaches them. */
const Factors: React.FC<{x: number; y: number; w: number; n: number; show: number}> = ({x, y, w, n, show}) => {
  const s = easeOut(show);
  if (s <= 0) return null;
  const rows = [
    {head: 'Fault current', sub: 'How much the source can deliver'},
    {head: 'Time', sub: 'How long before something clears it'},
    {head: 'Distance', sub: 'How close you are'},
  ];
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '16px 22px 20px', borderRadius: 14, background: 'rgba(11, 16, 22, 0.94)', border: `1px solid ${theme.rule}`, opacity: s}}>
      <div style={{font: `700 ${type.small}px/1.1 ${theme.fontHead}`, letterSpacing: '0.08em', textTransform: 'uppercase', color: theme.mute}}>How bad an arc flash is</div>
      {rows.map((r, i) => {
        const on = n > i;
        const now = n === i + 1;
        return (
          <div key={r.head} style={{marginTop: 12, display: 'flex', gap: 14, alignItems: 'center', opacity: on ? 1 : 0.4}}>
            <div style={{flex: 'none', width: 40, height: 40, borderRadius: 99, background: now ? theme.warn : on ? theme.mute : theme.dead, color: '#0b1016', font: `700 26px ${theme.fontHead}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
            <div>
              <div style={{font: `700 ${type.label}px/1.1 ${theme.fontHead}`, color: theme.ink}}>{r.head}</div>
              <div style={{font: `500 ${type.small}px/1.2 ${theme.fontBody}`, color: theme.mute}}>{r.sub}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- s14 to s18: arc flash ----------
const FACT_W = 570;
const BESIDE: Rect = {x0: 60 + FACT_W + 60, y0: 120, x1: 1860, y1: 850};
export const Arc: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const t15 = at('s15');
  const t16 = at('s16');
  const t17 = at('s17');
  const t18 = at('s18');
  const tArc = within(clock, 's14', 0.14);
  const {cur, local, fade} = listState(clock, ['s14', 's15', 's16', 's17'], false);
  const arc = unitShot('lv', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: tt >= tArc ? ['arc'] : []});
    poseCamera(s.camera, [frameKey(s, 0, {view: FRONT, rect: SAFE_RECT_TALL, zoom: 1.12})], tt);
  });
  const tx = unitShot('tx', (s, tt) => {
    driveUnit(s, tt, {cut: 1});
    poseCamera(s.camera, [frameKey(s, 0, {rect: BESIDE, zoom: 1.05})], tt);
  });
  const mv = unitShot('mv', (s, tt) => {
    driveUnit(s, tt, {cut: 0, states: tt >= 1.4 ? ['relay'] : []});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.35, 0.22, 1], rect: BESIDE, zoom: 1.05})], tt);
  });
  const up = (a: number) => ramp(local, a, a + 0.6);
  const n = t < t15 ? 0 : t < t16 ? 1 : t < t17 ? 2 : 3;
  const tEnergy = within(clock, 's18', 0.12);
  const tBound = within(clock, 's18', 0.36);
  const tStudy = within(clock, 's18', 0.6);
  return (
    <AbsoluteFill>
      {cur === 3 ? <Dark /> : null}
      <AbsoluteFill style={{opacity: fade}}>
        {cur === 0 ? (
          <Scene3D shot={arc} t={local}>
            {(api: Api) => {
              const a = api.project(LV.arc);
              const main = api.project(LV.main);
              return (
                <>
                  <Callout minY={110} x={a.x} y={a.y} dx={330} dy={-190} title="Arc flash" sub="Current jumping through the air" tone="hot" show={up(tArc + 0.3)} />
                  <Callout minY={110} x={main.x} y={main.y} dx={-300} dy={170} title="Main breaker trips" sub="The arc lasts until it does" tone="warn" show={up(within(clock, 's14', 0.5))} />
                  <Note x={60} y={786} maxWidth={760} tone="hot" text="Extreme heat, a pressure blast, molten metal." show={up(within(clock, 's14', 0.45))} />
                  <Note x={1860} y={786} align="right" maxWidth={980} text="Most arc flashes happen while someone is working on the gear." show={up(within(clock, 's14', 0.75))} />
                </>
              );
            }}
          </Scene3D>
        ) : cur === 1 ? (
          <Scene3D shot={tx} t={local}>
            {(api: Api) => {
              const lvw = part(api, 'Low-voltage winding');
              const bush = part(api, 'Bushings');
              return (
                <>
                  <Callout minY={110} x={lvw.x} y={lvw.y} dx={-150} dy={270} title="Transformer" sub="Sets the available fault current" tone="hot" show={up(0.5)} />
                  <Callout minY={110} x={bush.x} y={bush.y} dx={250} dy={-130} title="To the switchgear" tone="a" show={up(1.2)} />
                  <Note x={1860} y={790} align="right" maxWidth={1240} text="This example: about 52 kA into a short circuit. Tens of thousands of amps is typical." show={up(1.8)} />
                </>
              );
            }}
          </Scene3D>
        ) : cur === 2 ? (
          <Scene3D shot={mv} t={local}>
            {(api: Api) => {
              const relay = part(api, 'Protective relay');
              const brk = api.project([0, 1.1, 1.18]);
              return (
                <>
                  <Callout minY={110} x={relay.x} y={relay.y} dx={300} dy={-150} title="Protective relay" sub={local >= 1.4 ? 'Sees the fault and trips' : 'Watching the current'} tone="warn" show={up(0.5)} />
                  <Callout minY={110} x={brk.x} y={brk.y} dx={330} dy={150} title={local >= 1.4 ? 'Breaker: open' : 'Breaker'} sub="Every moment it takes adds energy" tone={local >= 1.4 ? 'ok' : 'plain'} show={up(1.2)} />
                  <Note x={1860} y={790} align="right" maxWidth={1240} text="Shown: the medium voltage breaker upstream. A slow breaker means a longer arc." show={up(within(clock, 's16', 0.55) - t16)} />
                </>
              );
            }}
          </Scene3D>
        ) : (
          <>
            <Boundary x={60} y={128} w={1120} h={700} rings={ramp(t, t17 + 0.6, within(clock, 's17', 0.9))} tie={t >= tEnergy ? 1 : 0} show={ramp(t, t17 - 0.1, t17 + 0.4)} />
            <SampleLabel x={1230} y={300} w={630} hi={t < tEnergy ? 0 : t < tBound ? 1 : t < tStudy ? 2 : 4} show={ramp(t, t18 - 0.1, t18 + 0.5)} />
            <Note x={1860} y={720} align="right" maxWidth={630} text="It assumes the breakers are maintained. A slow breaker makes the label wrong." show={ramp(t, within(clock, 's18', 0.72), within(clock, 's18', 0.72) + 0.6)} />
          </>
        )}
      </AbsoluteFill>
      <Factors x={cur === 3 ? 1230 : 60} y={cur === 3 ? 128 : 150} w={cur === 3 ? 630 : FACT_W} n={n} show={cur === 3 ? window_(t, t17 + 0.2, t18 - 0.1) : window_(t, t15 + 0.2, t17 - 0.2)} />
    </AbsoluteFill>
  );
};
