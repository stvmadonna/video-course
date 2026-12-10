// Episode 6, scenes drawn on the whole-site model: the hook, the walk along the heat path, and
// the chiller trip (which starts on the chiller itself and then moves to the plant room).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Badge} from '../../../src/components/Badge';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {PathStrip, Timeline, TIMELINE_H} from '../../../src/components/Sequence';
import {Banner} from '../../../src/components/cooling/Banner';
import {HEAT_AT, HEAT_STOPS, STOP, STRIP_Y} from '../../../src/components/cooling/heat';
import {COOL_ONLY, part, SITE_CAM} from '../../../src/components/cooling/shots';
import {Trend} from '../../../src/components/cooling/Trend';
import {lerp, ramp, sweep, window_} from '../../../src/lib/ease';
import {flow, theme} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {driveUnit, frameKey, shiftView, siteShot, unitShot, type Rect} from '../../../src/three/shots';
import {NORMAL_LINKS, poseSite} from '../../../src/three/site';
import {INLET_LIMIT, TRIP, TRIP_INLET, TRIP_SUPPLY} from '../content';

const NO_GENS: [boolean, boolean] = [false, false];
/** Below a full path strip (every stop named). */
const UNDER_FULL_STRIP = 238;

// ---------- Hook: s01 to s03 ----------
export const Hook: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t2 = clock.at('s02');
  const e2 = clock.end('s02');
  const t3 = clock.at('s03');
  const tWater = lerp(clock.at('s01'), clock.end('s01'), 0.56);
  const tMove = t3 + 2.2;
  const shot = siteShot((s, tt) => {
    poseSite(s, tt, {links: NORMAL_LINKS, cooling: true, gens: NO_GENS, show: COOL_ONLY, flowScale: lerp(1, 0.55, sweep(tt, tMove - 1.8, tMove))});
    shiftView(s.camera, 0, 100);
    poseCamera(s.camera, [SITE_CAM.wide(0), SITE_CAM.plant(tMove, 1.8)], tt);
  });
  // the eight stops light one after another through s02
  const litStart = t2 + 0.4;
  const litEnd = e2 - 0.3;
  const lit = t < litStart ? 0 : Math.min(8, 1 + Math.floor(((t - litStart) / (litEnd - litStart)) * 7.999));
  const active = t >= t3 ? STOP.chiller : Math.max(0, lit - 1);
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const racks = api.project([27, 2.4, 1.2]);
          const water = api.project([12.5, 3.6, 4]);
          const chiller = api.project([4.3, 2.7, -4]);
          return (
            <>
              <Callout minY={UNDER_FULL_STRIP} x={racks.x} y={racks.y} dx={90} dy={150} title="Every watt becomes heat" sub="Servers turn power into heat" tone="hot" show={window_(t, 0.7, t2 - 0.1)} />
              <Callout minY={UNDER_FULL_STRIP} x={water.x} y={water.y} dx={-360} dy={130} title="It leaves as warm water" sub="Chilled water, on its way back" tone="b" show={window_(t, tWater, t2 - 0.1)} />
              {HEAT_AT.map((p, i) => {
                const q = api.project(p);
                const at = litStart + ((litEnd - litStart) * i) / 8;
                return <Badge key={i} x={q.x} y={q.y} n={i + 1} colour={flow.warm} show={window_(t, at, tMove - 1.9, 0.3, 0.3)} active={i === lit - 1 && t < litEnd + 0.3} />;
              })}
              <Callout minY={UNDER_FULL_STRIP} x={chiller.x} y={chiller.y} dx={-330} dy={-150} title="The chiller" sub="Between the two water loops" tone="a" show={ramp(t, tMove - 0.2, tMove + 0.4)} />
            </>
          );
        }}
      </Scene3D>
      <PathStrip stops={HEAT_STOPS} active={active} lit={t >= t3 ? 8 : lit} t={t} y={STRIP_Y} mode="full" c="warm" backing opacity={ramp(t, t2, t2 + 0.5)} />
    </AbsoluteFill>
  );
};

// ---------- s04 to s07: follow the heat ----------
export const HeatPath: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t4 = clock.at('s04');
  const t5 = clock.at('s05');
  const t6 = clock.at('s06');
  const t7 = clock.at('s07');
  const u4 = (f: number) => lerp(t4, clock.end('s04'), f);
  const u5 = (f: number) => lerp(t5, clock.end('s05'), f);
  const u6 = (f: number) => lerp(t6, clock.end('s06'), f);
  const m5 = t5 + 1.7;
  const m6 = t6 + 1.8;
  const m7 = t7 + 1.8;
  const shot = siteShot((s, tt) => {
    const wide = Math.max(sweep(tt, m6 - 1.8, m6) * 0.5, sweep(tt, m7 - 1.8, m7));
    poseSite(s, tt, {links: NORMAL_LINKS, cooling: true, gens: NO_GENS, show: COOL_ONLY, flowScale: lerp(0.5, 1, wide)});
    shiftView(s.camera, 0, 30);
    poseCamera(s.camera, [
      SITE_CAM.hall(0),
      {t: m5, pos: [27, 12.5, 7], target: [13.6, 2.6, -1.5], move: 1.7},
      {t: m6, pos: [29, 25, 14], target: [5.5, 1, -10.5], move: 1.8},
      SITE_CAM.heatPath(m7, 1.8),
    ], tt);
  });
  const active = t < u4(0.3) ? STOP.servers : t < u4(0.72) ? STOP.air : t < u5(0.5) ? STOP.crah : t < t6 ? STOP.chw : t < u6(0.45) ? STOP.chiller : t < u6(0.62) ? STOP.cw : t < u6(0.86) ? STOP.tower : STOP.sky;
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const racks = api.project([22, 2.3, 1.9]);
          const hot = api.project([21, 3.3, 0]);
          const crah = api.project([13.2, 2.4, 5.4]);
          const sup = api.project([12.9, 3.9, 3.5]);
          const ret = api.project([12.5, 3.6, -3.4]);
          const coil = api.project([13.2, 2.3, 1.8]);
          const ch = api.project([4.3, 2.6, -4]);
          const cw = api.project([-0.7, 4.2, -9]);
          const ct = api.project([7, 5.9, -17]);
          return (
            <>
              <Callout x={racks.x} y={racks.y} dx={170} dy={210} title="Servers" sub="Fans blow the heat into the air" show={window_(t, 0.5, m5 - 1.6)} />
              <Callout x={hot.x} y={hot.y} dx={80} dy={-150} title="Hot air" sub="Back to the CRAHs along the ceiling" tone="hot" show={window_(t, u4(0.42), m5 - 1.6)} />
              <Callout x={crah.x} y={crah.y} dx={-250} dy={-70} title="CRAH" sub="Computer room air handler" tone="a" show={window_(t, u4(0.72), m5 - 1.6)} />
              <Callout x={coil.x} y={coil.y} dx={250} dy={170} title="Coil inside each CRAH" sub="Air gives its heat to the water" show={window_(t, m5 + 0.1, m6 - 1.7)} />
              <Callout x={sup.x} y={sup.y} dx={210} dy={-118} title="Chilled water supply" sub="Cold, from the plant" tone="a" show={window_(t, m5 + 0.9, m6 - 1.7)} />
              <Callout x={ret.x} y={ret.y} dx={-330} dy={-90} title="Chilled water return" sub="Warmer, back to the plant" tone="b" show={window_(t, u5(0.62), m6 - 1.7)} />
              <Callout x={ch.x} y={ch.y} dx={-330} dy={150} title="Chiller" sub="Moves heat into the second loop" tone="a" show={window_(t, m6 + 0.1, m7 - 1.7)} />
              <Callout x={cw.x} y={cw.y} dx={-250} dy={-40} title="Condenser water" sub="Carries it outside" tone="hot" show={window_(t, u6(0.45), m7 - 1.7)} />
              <Callout x={ct.x} y={ct.y} dx={300} dy={40} title="Cooling towers" sub="Give the heat to the sky" tone="hot" show={window_(t, u6(0.66), m7 - 1.7)} />
            </>
          );
        }}
      </Scene3D>
      <Banner y={648} title="One common layout: a water-cooled chiller plant" sub="Other sites use air-cooled chillers, outside air and evaporation, or liquid piped to the chips." show={ramp(t, t7 + 0.5, t7 + 1.1)} />
      <PathStrip stops={HEAT_STOPS} active={t >= t7 ? STOP.chiller : active} lit={t >= t7 ? 8 : active + 1} t={t} y={STRIP_Y} c="warm" backing />
    </AbsoluteFill>
  );
};

// ---------- s21 to s27: a chiller trip, on a timeline ----------
/** The timeline sits where the path strip does; pictures and labels in this scene stay below it. */
const TL_Y = STRIP_Y + 12;
const TL_BOTTOM = TL_Y - 14 + TIMELINE_H + 10;
const UNDER_TL: Rect = {x0: 120, y0: TL_BOTTOM + 30, x1: 1800, y1: 850};

export const ChillerTrip: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const u22 = (f: number) => lerp(at('s22'), clock.end('s22'), f);
  // beats, all placed from the narration
  const tTrip = u22(0.1);
  const tLow = u22(0.5);
  const tSurge = u22(0.66);
  const tOil = u22(0.82);
  const tSite = at('s23') - 0.1;
  const tCall = lerp(at('s24'), clock.end('s24'), 0.35);
  const tRide = at('s25') + 0.7;
  const tLoad = at('s26') + 0.5;
  const tBack = lerp(at('s26'), clock.end('s26'), 0.7);
  const tCause = at('s27') + 0.6;

  const now =
    t < tTrip ? -1 + ramp(t, at('s21') + 0.6, tTrip)
    : t < tCall ? ramp(t, tTrip, tCall) * 0.98
    : t < tRide ? 1 + ramp(t, tCall, tRide) * 0.98
    : t < tLoad ? 2 + ramp(t, tRide, tLoad) * 0.98
    : t < tBack ? 3 + ramp(t, tLoad, tBack) * 0.98
    : t < tCause ? 4 + ramp(t, tBack, tCause) * 0.98
    : 5 + ramp(t, tCause, clock.dur) * 0.5;

  const chiller = unitShot('ch', (s, tt) => {
    const states = tt < tTrip ? [] : tt < tLow ? ['head'] : tt < tSurge ? ['lowevap'] : tt < tOil ? ['surge'] : ['oil'];
    // the compressor wheel stops where it was when the cutout acted
    driveUnit(s, tt, {cut: sweep(tt, 0.3, 1.2), states, spinAngle: (sp) => sp.r * Math.min(tt, tTrip + 0.6)});
    poseCamera(s.camera, [frameKey(s, 0, {rect: UNDER_TL, zoom: 1.12})], tt);
  });
  const plant = siteShot((s, tt) => {
    poseSite(s, tt, {links: NORMAL_LINKS, cooling: true, gens: NO_GENS, show: COOL_ONLY, flowScale: 0.5});
    shiftView(s.camera, 150, 118);
    poseCamera(s.camera, [SITE_CAM.plant(0)], tt);
  });
  const onSite = t >= tSite;
  const fade = onSite ? ramp(t, tSite, tSite + 0.4) : 1 - ramp(t, tSite - 0.35, tSite);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: fade}}>
        {onSite ? (
          <Scene3D shot={plant} t={t}>
            {(api) => {
              const ch1 = api.project([4.3, 2.5, -4]);
              const ch2 = api.project([4.3, 2.5, -6.8]);
              const pumps = api.project([9.9, 1.3, -8.2]);
              const tank = api.project([10.6, 3.2, -10.6]);
              return (
                <>
                  <Callout minY={TL_BOTTOM} x={ch1.x} y={ch1.y} dx={-240} dy={-160} title="Chiller 1: tripped" sub="Compressor stopped" tone="hot" show={window_(t, tSite + 0.5, at('s27') + 0.2)} />
                  <Callout minY={TL_BOTTOM} x={pumps.x} y={pumps.y} dx={330} dy={150} title="Pumps: still running" sub="Water circulates, and warms" tone="a" show={window_(t, lerp(at('s23'), clock.end('s23'), 0.2), at('s25') + 0.2)} />
                  <Callout minY={TL_BOTTOM} x={ch2.x} y={ch2.y} dx={-330} dy={-215} title="Chiller 2: starting" sub={'Proving flow, then stepping\nthrough its start'} tone="warn" show={window_(t, tCall, tLoad)} />
                  <Callout minY={TL_BOTTOM} x={tank.x} y={tank.y} dx={300} dy={-80} title="Buffer tank" sub="Stored cold water: the ride-through" tone="a" show={window_(t, tRide, tLoad + 0.6)} />
                  <Callout minY={TL_BOTTOM} x={ch2.x} y={ch2.y} dx={-330} dy={-215} title="Chiller 2: running" sub="The site has no spare now" tone="ok" show={ramp(t, tLoad + 0.1, tLoad + 0.7)} />
                  <Callout minY={TL_BOTTOM} x={ch1.x} y={ch1.y} dx={-240} dy={-160} title="Chiller 1: no reset yet" sub="Not until the cause is known" tone="warn" show={ramp(t, at('s27') + 0.3, at('s27') + 0.9)} />
                </>
              );
            }}
          </Scene3D>
        ) : (
          <Scene3D shot={chiller} t={t}>
            {(api) => {
              const cond = part(api, 'Condenser');
              const evap = part(api, 'Evaporator');
              const comp = part(api, 'Compressor');
              const oil = part(api, 'Oil system');
              const saf = api.project([1.0, 2.9, -0.62]);
              return (
                <>
                  <Callout minY={TL_BOTTOM} x={comp.x} y={comp.y} dx={-320} dy={-60} title="Chiller 1: running" sub="Carrying the load" tone="a" show={window_(t, 1.3, tTrip)} />
                  <Callout minY={TL_BOTTOM} x={saf.x} y={saf.y} dx={250} dy={10} title="Safety cutout" sub="Stops the compressor" tone="hot" show={ramp(t, tTrip, tTrip + 0.5)} />
                  <Callout minY={TL_BOTTOM} x={cond.x} y={cond.y} dx={330} dy={190} title="High condenser pressure" sub="This trip" tone="hot" show={window_(t, tTrip + 0.3, tLow)} />
                  <Callout minY={TL_BOTTOM} x={evap.x} y={evap.y} dx={-300} dy={150} title="Low evaporator temperature" sub="Another cutout" tone="a" show={window_(t, tLow, tSurge)} />
                  <Callout minY={TL_BOTTOM} x={comp.x} y={comp.y} dx={-320} dy={-60} title="Surge" sub="Another cutout" tone="warn" show={window_(t, tSurge, tOil)} />
                  <Callout minY={TL_BOTTOM} x={oil.x} y={oil.y} dx={-360} dy={110} title="Low oil pressure" sub="Another cutout" tone="warn" show={window_(t, tOil, tSite)} />
                </>
              );
            }}
          </Scene3D>
        )}
      </AbsoluteFill>
      <Trend x={60} y={574} w={560} h={238} title="Chilled water supply and rack inlet" sub="One example. Typical values." series={[{label: 'Chilled water supply', colour: flow.cold, pts: TRIP_SUPPLY}, {label: 'Rack inlet air', colour: theme.hot, pts: TRIP_INLET}]} now={now / 5} min={54} max={84} limit={{v: INLET_LIMIT, label: 'Recommended inlet limit'}} ticks={[[0, '0 s'], [0.4, '2 min'], [0.8, '12 min']]} show={ramp(t, tSite + 0.3, tSite + 0.9)} />
      <Timeline events={TRIP} now={now} before={{c: 'cold', text: 'Chiller 1'}} y={TL_Y} laneLabel="Taking the heat out of the loop" show={ramp(t, 0.2, 0.8)} />
      <Note x={60} y={TL_BOTTOM + 8} maxWidth={760} text="One example site. Every time shown is typical." show={window_(t, at('s21') + 1.6, at('s22') + 0.2)} />
    </AbsoluteFill>
  );
};
