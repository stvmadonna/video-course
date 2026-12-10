// Episode 7, the hook on the whole-site model, and the fouling tower on a timeline (which starts
// on the tower, moves to the chiller, and ends in the plant room with both chillers tripped).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {PathStrip, Timeline, TIMELINE_H} from '../../../src/components/Sequence';
import {HEAT_STOPS, STOP, STRIP_Y} from '../../../src/components/cooling/heat';
import {COOL_ONLY, part, SITE_CAM} from '../../../src/components/cooling/shots';
import {Trend} from '../../../src/components/cooling/Trend';
import {lerp, ramp, sweep, window_} from '../../../src/lib/ease';
import {flow, theme} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {driveUnit, frameKey, shiftView, siteShot, unitShot, type Rect} from '../../../src/three/shots';
import {NORMAL_LINKS, poseSite} from '../../../src/three/site';
import {APPROACH_TREND, FOULING, FOULING_AT, FOULING_BEFORE, WATER_TREND} from '../content';
import {AT, tower} from './tower';

const NO_GENS: [boolean, boolean] = [false, false];
/** Below a full path strip (every stop named). */
const UNDER_FULL_STRIP = 238;

// ---------- Hook: s01 to s03 ----------
export const Hook: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t2 = clock.at('s02');
  const e2 = clock.end('s02');
  const t3 = clock.at('s03');
  const tMove = t3 + 2.2;
  const shot = siteShot((s, tt) => {
    poseSite(s, tt, {links: NORMAL_LINKS, cooling: true, gens: NO_GENS, show: COOL_ONLY, flowScale: lerp(0.8, 0.5, sweep(tt, tMove - 2.0, tMove))});
    shiftView(s.camera, 0, 96);
    poseCamera(s.camera, [SITE_CAM.towers(0), {t: tMove, pos: [22, 10.5, -4.5], target: [9.2, 3.4, -16.6], move: 2.0}], tt);
  });
  const lit = t < t2 + 0.4 ? 5 : Math.min(8, 6 + Math.floor(ramp(t, t2 + 0.4, e2 - 0.6) * 2.999));
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const towers = api.project([7, 6.3, -17]);
          const pipe = api.project([-0.7, 4.2, -12]);
          const top = api.project([3.5, 6.9, -17]);
          const cell = api.project([10.5, 3.2, -15.2]);
          return (
            <>
              <Callout minY={UNDER_FULL_STRIP} x={towers.x} y={towers.y} dx={330} dy={90} title="Where the heat leaves" sub="The cooling towers" tone="hot" show={window_(t, 0.8, t2 + 0.2)} />
              <Callout minY={UNDER_FULL_STRIP} x={pipe.x} y={pipe.y} dx={-250} dy={130} title="Condenser water" sub="Warm, from the chillers" tone="hot" show={window_(t, t2 + 0.5, tMove - 2.1)} />
              <Callout minY={UNDER_FULL_STRIP} x={top.x} y={top.y} dx={-330} dy={-40} title="Evaporation" sub={'A small part of the water\nleaves as vapour'} tone="a" show={window_(t, lerp(t2, e2, 0.42), tMove - 2.1)} />
              <Callout minY={UNDER_FULL_STRIP} x={cell.x} y={cell.y} dx={330} dy={150} title="One cell" sub="A plant has several" show={ramp(t, tMove - 0.2, tMove + 0.4)} />
            </>
          );
        }}
      </Scene3D>
      <PathStrip stops={HEAT_STOPS} active={t < lerp(t2, e2, 0.5) ? STOP.cw : t < t3 ? STOP.sky : STOP.tower} lit={lit} t={t} y={STRIP_Y} mode="full" c="warm" backing opacity={ramp(t, t2, t2 + 0.5)} />
    </AbsoluteFill>
  );
};

// ---------- s20 to s25: a fouling tower, on a timeline ----------
const TL_Y = STRIP_Y + 12;
const TL_BOTTOM = TL_Y - 14 + TIMELINE_H + 10;
/** Pictures sit right of the two trend panels. */
const PIC: Rect = {x0: 640, y0: TL_BOTTOM + 24, x1: 1870, y1: 856};
const PANEL = {x: 60, w: 540};

export const Fouling: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const tW1 = at('s21') + 0.2;
  const tW4 = at('s22') + 0.2;
  const tW6 = at('s23') + 0.2;
  const tHot = at('s24') + 0.3;
  const tTrip = lerp(at('s24'), clock.end('s24'), 0.55);
  const tPlus = at('s25') + 0.3;
  const tTrip2 = lerp(at('s25'), clock.end('s25'), 0.4);

  // the marker on the timeline: -1 is "before", 0 to 4 are the five events
  const now =
    t < tW1 ? -1 + ramp(t, at('s20') + 0.6, tW1) * 0.98
    : t < tW4 ? ramp(t, tW1, tW4) * 0.98
    : t < tW6 ? 1 + ramp(t, tW4, tW6) * 0.98
    : t < tHot ? 2 + ramp(t, tW6, tHot) * 0.98
    : t < tPlus ? 3 + ramp(t, tHot, tPlus) * 0.98
    : 4 + ramp(t, tPlus, clock.dur) * 0.5;
  // the same moment on the trend panels, 0..1
  const F = FOULING_AT;
  const u =
    t < tW1 ? lerp(F.week0, F.week1, ramp(t, at('s20') + 0.6, tW1))
    : t < tW4 ? lerp(F.week1, F.week4, ramp(t, tW1, tW4))
    : t < tW6 ? lerp(F.week4, F.week6, ramp(t, tW4, tW6))
    : t < tHot ? lerp(F.week6, F.beforeHot, ramp(t, tW6, tHot))
    : t < tPlus ? lerp(F.beforeHot, F.hot, ramp(t, tHot, tHot + 1.4)) + (F.plus5 - F.hot) * ramp(t, tHot + 1.4, tPlus)
    : lerp(F.plus5, 1, ramp(t, tPlus, clock.dur));

  const tChiller = at('s23') - 0.1;
  const tSite = at('s24') - 0.1;
  const cell = tower((s, tt) => {
    driveUnit(s, tt, {cut: 1, states: tt >= tW4 ? ['scale'] : []});
    poseCamera(s.camera, [frameKey(s, 0, {rect: PIC, zoom: 1.04})], tt);
  });
  const chiller = unitShot('ch', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['head']});
    poseCamera(s.camera, [frameKey(s, 0, {rect: PIC, zoom: 1.06})], tt);
  });
  const plant = siteShot((s, tt) => {
    poseSite(s, tt, {links: NORMAL_LINKS, cooling: true, gens: NO_GENS, show: COOL_ONLY, flowScale: 0.5});
    shiftView(s.camera, 250, 118);
    poseCamera(s.camera, [SITE_CAM.plant(0)], tt);
  });
  const phase = t < tChiller ? 0 : t < tSite ? 1 : 2;
  const cut = phase === 0 ? tChiller : phase === 1 ? tSite : clock.dur + 9;
  const start = phase === 0 ? -9 : phase === 1 ? tChiller : tSite;
  const fade = Math.min(ramp(t, start, start + 0.4), 1 - ramp(t, cut - 0.35, cut));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: fade}}>
        {phase === 0 ? (
          <Scene3D shot={cell} t={t}>
            {(api) => {
              const chem = api.project(AT.chem);
              const fill = api.project(AT.fillR);
              const hot = api.project(AT.hotBasin);
              const basin = api.project(AT.basinFront);
              return (
                <>
                  <Callout minY={TL_BOTTOM} x={basin.x} y={basin.y} dx={-60} dy={150} title="Treatment working" sub="The tower is clean" tone="ok" show={window_(t, 1.2, tW1)} />
                  <Callout minY={TL_BOTTOM} x={chem.x} y={chem.y} dx={215} dy={-360} title="Chemical feed: stopped" sub="Nothing alarms" tone="warn" show={window_(t, tW1 + 0.3, tW4)} />
                  <Callout minY={TL_BOTTOM} x={basin.x} y={basin.y} dx={-60} dy={150} title="Minerals concentrate" sub="Blowdown is not draining them" tone="warn" show={window_(t, lerp(at('s21'), clock.end('s21'), 0.5), tW4)} />
                  <Callout minY={TL_BOTTOM} x={fill.x} y={fill.y} dx={300} dy={110} title="Scale on the fill" sub="Less water meets the air" tone="hot" show={window_(t, tW4 + 0.4, tChiller)} />
                  <Callout minY={TL_BOTTOM} x={hot.x} y={hot.y} dx={330} dy={-60} title="Plugged nozzles" tone="hot" show={window_(t, tW4 + 1.2, tChiller)} />
                </>
              );
            }}
          </Scene3D>
        ) : phase === 1 ? (
          <Scene3D shot={chiller} t={t}>
            {(api) => {
              const cond = part(api, 'Condenser');
              const panel = part(api, 'Control panel');
              return (
                <>
                  <Callout minY={TL_BOTTOM} x={cond.x} y={cond.y} dx={330} dy={-250} title="Condenser pressure: high" sub={'Warmer water, and scale\ninside the tubes'} tone="hot" show={ramp(t, tW6 + 0.3, tW6 + 0.9)} />
                  <Callout minY={TL_BOTTOM} x={panel.x} y={panel.y} dx={-80} dy={200} title="No alarm yet" sub="It shows only in the trends" tone="warn" show={ramp(t, lerp(at('s23'), clock.end('s23'), 0.55), lerp(at('s23'), clock.end('s23'), 0.55) + 0.6)} />
                </>
              );
            }}
          </Scene3D>
        ) : (
          <Scene3D shot={plant} t={t}>
            {(api) => {
              const ch1 = api.project([4.3, 2.5, -4]);
              const ch2 = api.project([4.3, 2.5, -6.8]);
              const ct = api.project([9, 3.2, -15.2]);
              const cw = api.project([4, 1.6, -10.4]);
              return (
                <>
                  <Callout minY={TL_BOTTOM} x={ct.x} y={ct.y} dx={-110} dy={130} title="Towers: cannot shed the heat" sub="High wet-bulb, fouled fill" tone="hot" show={window_(t, tHot + 0.3, tPlus + 0.2)} />
                  <Callout minY={TL_BOTTOM} x={ch1.x} y={ch1.y} dx={150} dy={230} title="Chiller 1: tripped" sub="High condenser pressure" tone="hot" show={ramp(t, tTrip, tTrip + 0.5)} />
                  <Callout minY={TL_BOTTOM} x={ch2.x} y={ch2.y} dx={-50} dy={-200} title={t < tTrip2 ? 'Chiller 2: starting' : 'Chiller 2: tripped too'} sub={t < tTrip2 ? 'On the same water' : 'The same cutout'} tone={t < tTrip2 ? 'warn' : 'hot'} show={ramp(t, tPlus, tPlus + 0.5)} />
                  <Callout minY={TL_BOTTOM} x={cw.x} y={cw.y} dx={360} dy={40} title="Same warm tower water" sub="A cause both chillers share" tone="warn" show={ramp(t, tTrip2 + 0.5, tTrip2 + 1.1)} />
                </>
              );
            }}
          </Scene3D>
        )}
      </AbsoluteFill>
      <Trend {...PANEL} y={TL_BOTTOM + 22} h={232} title="Tower approach" sub="One example. Typical values." series={[{label: '', colour: flow.cws, pts: APPROACH_TREND}]} now={u} min={4} max={18} show={ramp(t, 0.5, 1.1)} />
      <Trend {...PANEL} y={TL_BOTTOM + 266} h={226} title="Water to the chillers" series={[{label: '', colour: theme.hot, pts: WATER_TREND}]} now={u} min={82} max={96} ticks={[[F.week0, 'Week 0'], [F.week4, 'Week 4'], [F.hot, 'Hot day']]} show={ramp(t, 0.7, 1.3)} />
      <Timeline events={FOULING} now={now} before={FOULING_BEFORE} y={TL_Y} laneLabel="The tower's approach" note="Amber times are one example. Every plant fouls at its own pace." show={ramp(t, 0.2, 0.8)} />
      <Note x={PIC.x0 + 20} y={TL_BOTTOM + 8} maxWidth={860} text="One example. Every week and every number shown is typical." show={window_(t, at('s20') + 1.4, at('s21') + 0.2)} />
    </AbsoluteFill>
  );
};
