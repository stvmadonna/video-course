// Episode 4, the hook and the lineup: where the fault current comes from on the whole site, then
// the low voltage switchgear cutaway from the main breaker to the lugs, one breaker up close, and
// a breaker racked out.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {CUT, within, type Api} from '../../../src/components/power/kit';
import {POWER_ONLY, wide} from '../../../src/components/power/sitekit';
import {ramp, window_} from '../../../src/lib/ease';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {boxAt, driveUnit, frameKey, SAFE_RECT_TALL, shiftView, siteShot, unitShot} from '../../../src/three/shots';
import {NORMAL_LINKS, poseSite} from '../../../src/three/site';
import {PositionStrip} from '../Graphics';

type P3 = [number, number, number];
/** Where things are in the switchgear model (metres). The front is +z; the cables leave at the back. */
export const LV = {
  main: [-1.14, 1.22, 0.84] as P3,
  mainFace: [-1.14, 1.3, 0.93] as P3,
  incoming: [-1.14, 2.72, -0.55] as P3,
  meter: [-1.28, 2.06, 0.93] as P3,
  hbus: [0.75, 2.06, 0.08] as P3,
  vbus: [0.38, 1.2, 0.26] as P3,
  feeders: [1.14, 0.94, 0.84] as P3,
  ups: [-0.38, 1.46, 0.84] as P3, // the UPS A feeder breaker's face
  upsDoor: [-0.38, 1.46, 0.93] as P3,
  chiller: [0.38, 0.94, 0.84] as P3,
  tie: [-0.38, 1.98, 0.93] as P3,
  chutes: [-0.38, 1.72, 0.55] as P3,
  cts: [-0.38, 1.34, -0.1] as P3,
  stabs: [-0.38, 1.46, 0.3] as P3,
  lug: [-0.38, 1.34, -0.56] as P3,
  lugEnd: [1.3, 0.82, -0.56] as P3, // a lug in the end section, seen through the glass end
  ctEnd: [1.3, 0.82, -0.1] as P3,
  cablesEnd: [1.2, 2.3, -0.68] as P3,
  cables: [-0.32, 2.5, -0.66] as P3,
  arc: [0.38, 1.5, 0.26] as P3,
  label: [-1.14, 1.86, 0.93] as P3,
  racked: [-0.38, 1.46, 1.46] as P3, // the same breaker's face once it is racked out
};
export const FRONT: P3 = [0.5, 0.3, 1];
/** From the right-hand end, looking along the back of the lineup: the glass end shows the lugs and current sensors. */
export const SIDE_R: P3 = [1, 0.26, -0.16];
/** The same from the left-hand end. */
export const SIDE_L: P3 = [-1, 0.26, -0.16];
/** One feeder cubicle and the breaker in it. */
export const ONE_BREAKER = boxAt([-0.38, 1.46, 0.45], [0.8, 0.62, 0.6]);
/** The section with the racked-out breaker, with room in front for the breaker to roll into. */
export const RACK_BOX = boxAt([-0.38, 1.35, 0.55], [0.95, 0.85, 1.15]);

// ---------- Hook: s01 to s03 ----------
export const Hook: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t2 = clock.at('s02');
  const shot = siteShot((s, tt) => {
    poseSite(s, tt, {links: NORMAL_LINKS, cooling: true, gens: [false, false], show: POWER_ONLY, flowScale: 1 - 0.55 * ramp(tt, t2, clock.end('s02') - 0.4)});
    shiftView(s.camera, 0, 30);
    poseCamera(s.camera, [
      {t: 0, pos: [-6, 21, 40], target: [-8, 0.5, 6]},
      {t: clock.end('s02') - 0.4, pos: [6.5, 5.6, 20.5], target: [3.4, 1.3, 9.6], move: Math.max(2, clock.end('s02') - t2 - 0.8)},
    ], tt);
  });
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const util = api.project(api.state.top('util'));
          const tx = api.project(api.state.top('tx'));
          const lv = api.project(api.state.top('lv'));
          return (
            <>
              <Callout minY={110} x={util.x} y={util.y} dx={-40} dy={-120} title="Utility" tone="a" show={window_(t, 0.6, t2 + 0.6)} />
              <Callout minY={110} x={tx.x} y={tx.y} dx={-60} dy={-190} title="Transformer" sub="The source of the fault current" tone="a" show={window_(t, 1.2, t2 + 0.6)} />
              <Callout minY={110} x={lv.x} y={lv.y} dx={230} dy={-150} title="Low voltage switchgear" sub="Its breakers have to interrupt it" tone="warn" show={ramp(t, within(clock, 's01', 0.55), within(clock, 's01', 0.55) + 0.6)} />
              <Note x={60} y={786} maxWidth={900} text="A short circuit here: tens of thousands of amps is typical." show={window_(t, within(clock, 's01', 0.2), t2 + 0.4)} />
            </>
          );
        }}
      </Scene3D>
    </AbsoluteFill>
  );
};

/** Which of several pictures is on screen, fading through black between them. */
export function phaseAt(t: number, starts: number[], dur: number) {
  let cur = 0;
  for (let i = 0; i < starts.length; i++) if (t >= starts[i] - 0.15) cur = i;
  const local = t - starts[cur];
  const next = cur + 1 < starts.length ? starts[cur + 1] : dur + 1;
  const fade = Math.min(cur === 0 ? 1 : ramp(local, -0.15, 0.2), 1 - ramp(t, next - 0.45, next - 0.15));
  return {cur, local, fade};
}

// ---------- s04 to s09: the lineup, one breaker, racking out ----------
export const Lineup: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const t5 = at('s05');
  const t6 = at('s06');
  const tBack = within(clock, 's06', 0.52);
  const t7 = at('s07');
  const t8 = at('s08');
  const t9 = at('s09');
  const tRack = within(clock, 's09', 0.3);
  const tFace = within(clock, 's07', 0.48);
  const {cur, local, fade} = phaseAt(t, [0, tBack, tFace, t9], clock.dur);
  const front = unitShot('lv', (s, tt) => {
    driveUnit(s, tt, {cut: CUT(tt)});
    poseCamera(s.camera, [frameKey(s, 0, {view: FRONT, rect: SAFE_RECT_TALL, zoom: 1.17})], tt);
  });
  const back = unitShot('lv', (s, tt) => {
    driveUnit(s, tt, {cut: 1});
    poseCamera(s.camera, [frameKey(s, 0, {view: SIDE_R, rect: SAFE_RECT_TALL, zoom: 1.2})], tt);
  });
  const one = unitShot('lv', (s, tt) => {
    driveUnit(s, tt, {cut: 1});
    poseCamera(s.camera, [frameKey(s, 0, {view: [-0.2, 0.34, 1], box: ONE_BREAKER, rect: SAFE_RECT_TALL})], tt);
  });
  const rack = unitShot('lv', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: tt >= tRack - t9 ? ['rack'] : []});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.95, 0.35, 1], box: RACK_BOX, rect: {x0: 560, y0: 120, x1: 1850, y1: 850}})], tt);
  });
  const up = (a: number) => ramp(local, a, a + 0.6);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: fade}}>
        {cur === 0 ? (
          <Scene3D shot={front} t={t}>
            {(api: Api) => {
              const main = api.project(LV.main);
              const inc = api.project(LV.incoming);
              const hb = api.project(LV.hbus);
              const vb = api.project(LV.vbus);
              const fd = api.project(LV.feeders);
              return (
                <>
                  <Callout minY={110} x={inc.x} y={inc.y} dx={-250} dy={-10} title="From the transformer" tone="a" show={ramp(t, 1.6, 2.2)} />
                  <Callout minY={110} x={main.x} y={main.y} dx={-300} dy={150} title="Main breaker" sub="The one way in" tone="a" show={ramp(t, within(clock, 's04', 0.55), within(clock, 's04', 0.55) + 0.6)} />
                  <Callout minY={110} x={hb.x} y={hb.y} dx={200} dy={-150} title="Horizontal bus" sub="Copper bars, along the lineup" tone="warn" show={ramp(t, t5 + 0.5, t5 + 1.1)} />
                  <Callout minY={110} x={vb.x} y={vb.y} dx={-140} dy={330} title="Vertical bus" sub="Down each section" tone="warn" show={ramp(t, within(clock, 's05', 0.6), within(clock, 's05', 0.6) + 0.6)} />
                  <Callout minY={110} x={fd.x} y={fd.y} dx={270} dy={90} title="Feeder breakers" sub="One per load" tone="a" show={ramp(t, t6 + 0.4, t6 + 1.0)} />
                </>
              );
            }}
          </Scene3D>
        ) : cur === 1 ? (
          <Scene3D shot={back} t={local}>
            {(api: Api) => {
              const lug = api.project(LV.lugEnd);
              const cab = api.project(LV.cablesEnd);
              const ct = api.project(LV.ctEnd);
              return (
                <>
                  <Callout minY={110} x={lug.x} y={lug.y} dx={-360} dy={40} title="Cable lugs" sub="Bolted, at the back" tone="warn" show={up(0.3)} />
                  <Callout minY={110} x={cab.x} y={cab.y} dx={-330} dy={-90} title="Cables out to the load" tone="a" show={up(1.0)} />
                  <Callout minY={110} x={ct.x} y={ct.y} dx={330} dy={170} title="Current sensors" sub="A ring around each conductor" tone="a" show={ramp(t, t7 + 0.3, t7 + 0.9)} />
                  <Note x={60} y={786} maxWidth={760} text="Seen from the end of the lineup. The front is on the left." show={up(0.2)} />
                </>
              );
            }}
          </Scene3D>
        ) : cur === 2 ? (
          <Scene3D shot={one} t={local}>
            {(api: Api) => {
              const tu = api.project(LV.ups);
              const ch = api.project(LV.chutes);
              return (
                <>
                  <Callout minY={110} x={tu.x} y={tu.y} dx={-360} dy={170} title="Trip unit" sub="Decides when to open" tone="warn" show={up(0.4)} />
                  <Callout minY={110} x={ch.x} y={ch.y} dx={360} dy={-170} title="Arc chutes" sub="Split the arc and cool it" tone="hot" show={ramp(t, within(clock, 's08', 0.3), within(clock, 's08', 0.3) + 0.6)} />
                  <Note x={60} y={786} maxWidth={700} text="The contacts are inside, under the arc chutes." show={ramp(t, t8 + 0.4, t8 + 1.0)} />
                </>
              );
            }}
          </Scene3D>
        ) : (
          <Scene3D shot={rack} t={local}>
            {(api: Api) => {
              const out = api.project(LV.racked);
              const bus = api.project(LV.stabs);
              const racked = t >= tRack;
              return (
                <>
                  <Callout minY={110} x={out.x} y={out.y} dx={190} dy={210} title="Racked out" sub="Rolled forward on its rails" tone="ok" show={ramp(t, tRack + 0.4, tRack + 1.0)} />
                  <Callout minY={110} x={bus.x} y={bus.y} dx={330} dy={-250} title={racked ? 'Off the bus' : 'Stabs on the bus'} sub={racked ? 'Shutters cover the live parts' : undefined} tone={racked ? 'ok' : 'warn'} show={up(0.5)} />
                </>
              );
            }}
          </Scene3D>
        )}
      </AbsoluteFill>
      <PositionStrip x={54} y={150} pos={t < tRack ? 0 : t < tRack + 0.7 ? 1 : 2} show={ramp(t, t9 + 0.2, t9 + 0.8)} />
    </AbsoluteFill>
  );
};
