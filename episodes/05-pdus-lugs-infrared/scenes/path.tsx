// Episode 5, the path to the rack: the hook on the whole site, the PDU cutaway with the three
// ways to reach a rack, and the rack's two feeds with the loading rule of thumb.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {CUT, part, within, type Api} from '../../../src/components/power/kit';
import {AT, POWER_ONLY} from '../../../src/components/power/sitekit';
import {lerp, ramp, window_} from '../../../src/lib/ease';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {boxAt, driveUnit, frameKey, SAFE_RECT_TALL, shiftView, siteShot, unitShot, type Rect} from '../../../src/three/shots';
import {NORMAL_LINKS, poseSite} from '../../../src/three/site';
import {RULE, VOLTAGES} from '../content';
import {FailoverBars, Ways, WAYS_BOTTOM} from '../Graphics';

type P3 = [number, number, number];
/** Where things are in the PDU model (metres): the PDU cabinet at the left, the RPP, then busway over three racks. */
export const PDU = {
  input: [-3.25, 2.4, -0.2] as P3,
  screen: [-3.15, 1.6, 0.5] as P3,
  busway: [-0.4, 2.82, 0] as P3,
  joint: [0.05, 2.75, 0.06] as P3,
  taps: [[0.5, 2.71, 0.2], [1.15, 2.71, 0.2], [1.8, 2.71, 0.2]] as P3[],
  cord: [1.8, 2.3, 0.3] as P3,
  racks: [[0.5, 1.4, 0.45], [1.15, 1.4, 0.45], [1.8, 1.4, 0.45]] as P3[],
  panel: [-2.2, 1.4, -0.15] as P3,
};
export const PDU_VIEW: P3 = [0.35, 0.3, 1];
/** The PDU cabinet and the RPP beside it. */
export const PDU_CAB = boxAt([-2.2, 1.35, 0], [1.75, 1.45, 0.6]);
/** The busway, its tap boxes, the cords and the tops of the racks. */
export const TAPS_BOX = boxAt([1.1, 2.15, 0.15], [1.3, 1.0, 0.45]);

// ---------- Hook: s01 to s03 ----------
export const Hook: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t2 = clock.at('s02');
  const shot = siteShot((s, tt) => {
    poseSite(s, tt, {links: NORMAL_LINKS, cooling: true, gens: [false, false], show: POWER_ONLY, flowScale: 1 - 0.4 * ramp(tt, t2, clock.end('s02'))});
    shiftView(s.camera, 0, 30);
    poseCamera(s.camera, [
      {t: 0, pos: [16, 22, 40], target: [15, 0.5, 5]},
      {t: clock.end('s02') - 0.3, pos: [19, 11, 25], target: [18.5, 1.2, 5.5], move: Math.max(2, clock.end('s02') - t2 - 0.6)},
    ], tt);
  });
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const ups = api.project(AT.ups);
          const pdu = api.project(AT.pdu);
          const rpp = api.project(AT.rpp);
          const racks = api.project(AT.racks);
          return (
            <>
              <Callout minY={110} x={ups.x} y={ups.y} dx={-200} dy={-150} title="UPS" tone="a" show={window_(t, 0.6, t2 + 0.4)} />
              <Callout minY={110} x={pdu.x} y={pdu.y} dx={-60} dy={-230} title="PDU" sub="Power distribution unit" tone="a" show={ramp(t, 1.2, 1.8)} />
              <Callout minY={110} x={rpp.x} y={rpp.y} dx={120} dy={-290} title="Panels and busway" sub="One small breaker per circuit" tone="a" show={ramp(t, 2.0, 2.6)} />
              <Callout minY={110} x={racks.x} y={racks.y} dx={170} dy={190} title="Racks" sub="Two cords to every server" tone="a" show={ramp(t, 2.8, 3.4)} />
              <Note x={60} y={786} maxWidth={900} text="Every lug, joint and plug is a connection." show={ramp(t, within(clock, 's01', 0.6), within(clock, 's01', 0.6) + 0.6)} />
            </>
          );
        }}
      </Scene3D>
    </AbsoluteFill>
  );
};

// ---------- s04 to s08: the PDU, and three ways to a rack ----------
const UNDER_WAYS: Rect = {x0: 90, y0: WAYS_BOTTOM + 6, x1: 1830, y1: 860};
export const Pdu: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const t5 = at('s05');
  const t6 = at('s06');
  const t7 = at('s07');
  const t8 = at('s08');
  const tBus = within(clock, 's08', 0.45);
  const shot = unitShot('pdu', (s, tt) => {
    driveUnit(s, tt, {cut: CUT(tt)});
    poseCamera(s.camera, [
      frameKey(s, 0, {box: PDU_CAB, view: [0.3, 0.26, 1], rect: SAFE_RECT_TALL, zoom: 1.08}),
      frameKey(s, t7 + 1.5, {view: PDU_VIEW, rect: UNDER_WAYS, zoom: 1.14, move: 1.7}),
    ], tt);
  });
  const way = t < t8 ? 1 : t < tBus ? 2 : 3;
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api: Api) => {
          const inp = api.project(PDU.input);
          const ib = part(api, 'Input breaker');
          const trf = part(api, 'Transformer');
          const pan = part(api, 'Output panel');
          const bcm = part(api, 'Branch circuit monitoring');
          const rpp = part(api, 'RPP');
          const bw = api.project(PDU.busway);
          const tap = api.project(PDU.taps[1]);
          return (
            <>
              <Callout minY={110} x={inp.x} y={inp.y} dx={-200} dy={-110} title="From the UPS" tone="a" show={window_(t, 1.5, t7 + 0.2)} />
              <Callout minY={110} x={ib.x} y={ib.y} dx={-330} dy={60} title="Input breaker" tone="a" show={window_(t, within(clock, 's04', 0.6), t7 + 0.2)} />
              <Callout minY={110} x={trf.x} y={trf.y} dx={-300} dy={190} title="Transformer" sub="Steps the voltage down" tone="warn" show={window_(t, t5 + 0.4, t7 + 0.2)} />
              <Note x={1860} y={786} align="right" maxWidth={900} text={VOLTAGES} show={window_(t, within(clock, 's05', 0.5), t6 + 0.2)} />
              <Callout minY={110} x={pan.x} y={pan.y} dx={170} dy={-330} title="Output panel" sub="A breaker for each circuit" tone="a" show={window_(t, t6 + 0.4, t7 + 0.2)} />
              <Callout minY={110} x={bcm.x} y={bcm.y} dx={330} dy={150} title="Branch circuit monitoring" sub="A current sensor on every circuit" tone="ok" show={window_(t, within(clock, 's06', 0.55), t7 + 0.2)} />
              {/* s07 and s08: three ways out */}
              <Callout minY={WAYS_BOTTOM + 8} x={pan.x} y={pan.y} dx={-250} dy={210} title="1 · Whips" sub="Flexible cables, from these panels" tone="a" show={ramp(t, t7 + 1.7, t7 + 2.3)} />
              <Callout minY={WAYS_BOTTOM + 8} x={rpp.x} y={rpp.y} dx={-40} dy={330} title="2 · RPP" sub="Small breakers, nearer the racks" tone="a" show={ramp(t, t8 + 0.4, t8 + 1.0)} />
              <Callout minY={WAYS_BOTTOM + 8} x={bw.x} y={bw.y} dx={-130} dy={-70} title="3 · Busway" sub="Copper bars in a track, overhead" tone="a" show={ramp(t, tBus, tBus + 0.6)} />
              <Callout minY={WAYS_BOTTOM + 8} x={tap.x} y={tap.y} dx={330} dy={90} title="Tap box" sub="A breaker and a cord for one rack" tone="warn" show={ramp(t, within(clock, 's08', 0.72), within(clock, 's08', 0.72) + 0.6)} />
            </>
          );
        }}
      </Scene3D>
      <Ways lit={way} now={way} show={ramp(t, t7 + 0.1, t7 + 0.7)} />
    </AbsoluteFill>
  );
};

// ---------- s09 to s12: two feeds to every rack, and room on each ----------
const RACK_RECT: Rect = {x0: 960, y0: 110, x1: 1860, y1: 860};
const RACK_MID: Rect = {x0: 510, y0: 110, x1: 1410, y1: 860};
const BARS_X = 60;
const BARS_W = 860;
export const Rack: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const tLost = within(clock, 's10', 0.12);
  const t11 = at('s11');
  const t12 = at('s12');
  const tDouble = within(clock, 's11', 0.6);
  const tTrip = within(clock, 's12', 0.3);
  const tSame = within(clock, 's12', 0.62);
  const shot = unitShot('rack', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: tt >= tSame ? ['aloss', 'same'] : tt >= tLost ? ['aloss'] : []});
    // in the middle while the two feeds are shown, then aside to make room for the bars
    poseCamera(s.camera, [frameKey(s, 0, {rect: RACK_MID, zoom: 1.12}), frameKey(s, t11 + 0.6, {rect: RACK_RECT, zoom: 1.12, move: 0.9})], tt);
  });
  const lost = t >= tLost;
  // the bars: 40% each and A lost in s11; then the same again from 55% in s12
  const load = lerp(RULE.each, RULE.over, ramp(t, t12 + 0.1, t12 + 0.6));
  const gone = t < t12 ? ramp(t, tDouble, tDouble + 1.0) : t < tTrip ? 1 - ramp(t, t12, t12 + 0.4) : ramp(t, tTrip, tTrip + 1.0);
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api: Api) => {
          const pa = api.project([-0.24, 1.55, -0.5]);
          const pb = api.project([0.24, 1.05, -0.5]);
          const psu = api.project([0.115, 1.206, -0.42]);
          const dark = api.project([0, 0.51, -0.4]);
          return (
            <>
              <Callout minY={110} x={pa.x} y={pa.y} dx={250} dy={-250} title={lost ? 'Rack PDU A: lost' : 'Rack PDU A'} sub={lost ? undefined : 'Fed from side A'} tone={lost ? 'hot' : 'a'} show={ramp(t, 0.8, 1.4)} />
              <Callout minY={110} x={pb.x} y={pb.y} dx={250} dy={190} title="Rack PDU B" sub={lost ? 'Carrying everything' : 'Fed from side B'} tone="b" show={ramp(t, 1.4, 2.0)} />
              <Callout minY={110} x={psu.x} y={psu.y} dx={-360} dy={-30} title="Two power supplies" sub="One cord to each side" show={window_(t, within(clock, 's09', 0.55), t11 - 0.2)} />
              <Callout minY={110} x={dark.x} y={dark.y} dx={-30} dy={170} title="Both cords on side A" sub="This server went down" tone="hot" show={ramp(t, tSame + 0.2, tSame + 0.8)} />
              <Note x={60} y={770} maxWidth={600} tone="batt" text="Nothing switched. The B supplies simply picked up the other half." show={window_(t, within(clock, 's10', 0.5), t11 - 0.1)} />
            </>
          );
        }}
      </Scene3D>
      <FailoverBars x={BARS_X} y={150} w={BARS_W} load={load} lost={gone} show={ramp(t, t11 + 0.5, t11 + 1.1)} />
    </AbsoluteFill>
  );
};
