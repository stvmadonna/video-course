// Episode 1, scenes drawn on the whole-site model: the hook, the utility end, the transfer room
// and the outage walkthrough.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Badge} from '../../../src/components/Badge';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {PathStrip, Timeline, TIMELINE_H} from '../../../src/components/Sequence';
import {clamp, lerp, ramp, window_} from '../../../src/lib/ease';
import {poseCamera, type CamKey} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {shiftView, siteShot} from '../../../src/three/shots';
import {NORMAL_LINKS, poseSite, type SiteLinks, type SitePose} from '../../../src/three/site';
import {OUTAGE, STOP_AT, STOPS, STRIP_Y} from '../content';

const POWER_ONLY = {power: true, cool: false, rej: false};
const ALL = {power: true, cool: true, rej: true};
/** Utility gone: everything upstream of the UPS is dead, the UPS and racks are on battery. */
const LOST: Partial<SiteLinks> = {util: 'x', mv: 'x', tx: 'x', lv: 'x', ats: 'x', dist: 'x', mech: 'x', ups: 's', pdu: 's', rpp: 's', b: 's'};
const links = (...over: Array<Partial<SiteLinks>>): SiteLinks => Object.assign({}, NORMAL_LINKS, ...over);

/** The outage timeline sits where the path strip does; labels in that scene stay below it. */
const TL_Y = STRIP_Y + 12;
const TL_BOTTOM = TL_Y - 14 + TIMELINE_H + 10;

/** The whole site from the front, from d metres away. */
const wide = (d: number, t = 0, move?: number): CamKey => ({t, pos: [5.5 + 0.055 * d, 0.46 * d, 2 + 0.886 * d], target: [5.5, 0, 2], move});

// ---------- Hook: s01 to s03 ----------
export const Hook: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const tFail = clock.at('s01') + 1.0; // "fails"
  const tBack = clock.at('s02') - 0.15;
  const out = t >= tFail && t < tBack;
  const litStart = clock.at('s02') + 0.5;
  const litEnd = clock.end('s02') - 0.4;
  const lit = t < litStart ? 0 : Math.min(10, 1 + Math.floor(((t - litStart) / (litEnd - litStart)) * 9.999));
  const shot = siteShot((s, tt) => {
    poseSite(s, tt, {links: tt >= tFail && tt < tBack ? links(LOST) : NORMAL_LINKS, cooling: true, gens: [false, false], show: POWER_ONLY, frozenAt: tFail});
    shiftView(s.camera, 0, 86);
    poseCamera(s.camera, [wide(73)], tt);
  });
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const pole = api.project([-22.75, 7.6, 8]);
          const racks = api.project([27, 2.6, 0]);
          const ups = api.project([4.6, 2.4, 5]);
          return (
            <>
              <Callout x={pole.x} y={pole.y} dx={90} dy={-90} minY={100} title="Utility lost" sub="Everything upstream goes dead" tone="hot" show={window_(t, tFail + 0.1, tBack, 0.4, 0.3)} />
              <Callout x={ups.x} y={ups.y} dx={-330} dy={240} title="UPS on battery" tone="batt" show={window_(t, tFail + 0.7, tBack, 0.4, 0.3)} />
              <Callout x={racks.x} y={racks.y} dx={60} dy={-260} minY={100} title="Servers keep running" sub="Both feeds still live" tone="batt" show={window_(t, tFail + 1.4, tBack, 0.4, 0.3)} />
              {STOP_AT.map((p, i) => {
                const q = api.project(p);
                return <Badge key={i} x={q.x} y={q.y} n={i + 1} show={ramp(t, litStart + ((litEnd - litStart) * i) / 10, litStart + ((litEnd - litStart) * i) / 10 + 0.3)} active={i === lit - 1 && t < litEnd + 0.3} />;
              })}
            </>
          );
        }}
      </Scene3D>
      <PathStrip stops={STOPS} active={Math.max(0, lit - 1)} lit={lit} t={t} y={STRIP_Y} mode="full" backing opacity={ramp(t, clock.at('s02'), clock.at('s02') + 0.5)} />
    </AbsoluteFill>
  );
};

// ---------- s04: the utility end ----------
export const UtilityEnd: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const shot = siteShot((s, tt) => {
    poseSite(s, tt, {links: NORMAL_LINKS, cooling: true, gens: [false, false], show: POWER_ONLY, flowScale: 0.55});
    shiftView(s.camera, 0, 40);
    poseCamera(s.camera, [{t: 0, pos: [-26, 9.6, 29.5], target: [-15.5, 3.2, 8]}], tt);
  });
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const riser = api.project([-22.75, 6.2, 8]);
          const mv = api.project([-16, 2.5, 8.6]);
          const tx = api.project([-8.3, 2.3, 8]);
          return (
            <>
              <Callout x={riser.x} y={riser.y} dx={80} dy={-70} title="Utility feed" sub="Medium voltage: 12 to 35 kV" tone="a" typical show={ramp(t, 0.5, 1.1)} />
              <Callout x={mv.x} y={mv.y} dx={-150} dy={180} title="Medium-voltage switchgear" sub="On sites that own their own" show={ramp(t, 2.2, 2.8)} />
              <Callout x={tx.x} y={tx.y} dx={60} dy={-170} title="Transformer" sub="Next stop" show={ramp(t, 3.6, 4.2)} />
            </>
          );
        }}
      </Scene3D>
      <PathStrip stops={STOPS} active={0} lit={1} t={t} y={STRIP_Y} backing />
    </AbsoluteFill>
  );
};

// ---------- s07 to s08: the transfer point and the distribution switchboard ----------
export const TransferRoom: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t8 = clock.at('s08');
  const shot = siteShot((s, tt) => {
    poseSite(s, tt, {links: NORMAL_LINKS, cooling: true, gens: [false, false], show: POWER_ONLY, flowScale: 0.5});
    shiftView(s.camera, 0, 0);
    poseCamera(s.camera, [
      {t: 0, pos: [16.5, 11.5, 31], target: [4.2, 2.3, 8]},
      {t: t8 + 1.6, pos: [22, 10, 27.5], target: [9, 2.3, 8.2], move: 1.8},
    ], tt);
  });
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const lv = api.project([3, 2.4, 10.4]);
          const ats = api.project([6.9, 2.4, 10.1]);
          const gen = api.project([-8.5, 4.3, 1]);
          const join = api.project([7.9, 3.9, 5]);
          const dist = api.project([9.9, 2.4, 10.4]);
          const toUps = api.project([9.6, 3.3, 6.6]);
          const toPlant = api.project([10.9, 3.4, 4]);
          const a = clock.at('s07');
          return (
            <>
              <Callout x={lv.x} y={lv.y} dx={-260} dy={90} title="Service switchgear" show={window_(t, a + 0.3, t8 + 0.4)} />
              <Callout x={ats.x} y={ats.y} dx={-40} dy={170} title="Transfer point" sub="Here, an automatic transfer switch" tone="warn" show={window_(t, a + 1.0, t8 + 0.4)} />
              <Callout x={gen.x} y={gen.y} dx={-60} dy={-110} title="Generators" sub="Standing by" tone="gen" show={window_(t, a + 2.6, t8 + 0.4)} />
              <Callout x={join.x} y={join.y} dx={260} dy={-90} title="Generator feeder" sub="Joins at the transfer point" tone="gen" show={window_(t, a + 3.6, t8 + 0.4)} />
              <Callout x={ats.x} y={ats.y} dx={-300} dy={110} title="Transfer point" tone="warn" show={ramp(t, t8 + 1.9, t8 + 2.5)} />
              <Callout x={dist.x} y={dist.y} dx={120} dy={170} title="Distribution switchboard" show={ramp(t, t8 + 2.0, t8 + 2.6)} />
              <Callout x={toUps.x} y={toUps.y} dx={-260} dy={-150} title="To the UPS" tone="a" show={ramp(t, t8 + 4.0, t8 + 4.6)} />
              <Callout x={toPlant.x} y={toPlant.y} dx={200} dy={-110} title="To the cooling plant" tone="a" show={ramp(t, t8 + 5.2, t8 + 5.8)} />
            </>
          );
        }}
      </Scene3D>
      <PathStrip stops={STOPS} active={t < t8 ? 3 : 4} lit={t < t8 ? 4 : 5} t={t} y={STRIP_Y} ring={3} backing />
    </AbsoluteFill>
  );
};

// ---------- s22 to s29: the outage, on a timeline ----------
export const Outage: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  // beats, all placed from the narration
  const tLost = at('s23') + 0.4;
  const tSignal = lerp(at('s24'), clock.end('s24'), 0.62);
  const tCrank = at('s25') + 0.5;
  const tGenBus = lerp(at('s25'), clock.end('s25'), 0.55);
  const tGenAts = clock.end('s25') - 0.3;
  const tXfer = at('s26') + 0.9;
  const tUps = at('s27') + 0.7;
  const tCool = lerp(at('s27'), clock.end('s27'), 0.6);
  const tUtil = at('s28') + 0.6;
  const tTimer = lerp(at('s28'), clock.end('s28'), 0.3);
  const tRetx = at('s29') + 0.7;
  const tStop = lerp(at('s29'), clock.end('s29'), 0.85);

  const state = (tt: number): SitePose => {
    let l: Partial<SiteLinks> = {};
    if (tt >= tLost) l = {...LOST};
    if (tt >= tGenBus) l.gen = 'g';
    if (tt >= tGenAts) l.para = 'g';
    if (tt >= tXfer) Object.assign(l, {ats: 'g', dist: 'g', mech: 'g'});
    if (tt >= tUps) Object.assign(l, {ups: 'g', pdu: 'g', rpp: 'g', b: 'g'});
    if (tt >= tUtil) Object.assign(l, {util: 'u', mv: 'u', tx: 'u', lv: 'u'});
    if (tt >= tRetx) l = {};
    const running = tt >= tCrank && tt < tStop;
    return {
      links: links(l),
      cooling: tt < tLost || tt >= tCool,
      gens: [running, running],
      show: ALL,
      frozenAt: tLost,
      startSignal: tt >= tSignal && tt < tRetx,
      flowScale: 1,
    };
  };
  // timeline position: an event index, moving on as each thing happens
  const now =
    t < tLost ? -1 + ramp(t, at('s22') + 0.5, tLost)
    : t < tSignal ? ramp(t, tLost, tSignal) * 0.98
    : t < tGenAts ? 1 + ramp(t, tSignal, tGenAts) * 0.98
    : t < tXfer ? 2 + ramp(t, tGenAts, tXfer) * 0.98
    : t < tUps ? 3 + ramp(t, tXfer, tUps) * 0.98
    : t < tUtil ? 4 + ramp(t, tUps, tUtil) * 0.98
    : t < tRetx ? 5 + ramp(t, tUtil, tRetx) * 0.98
    : t < tStop ? 6 + ramp(t, tRetx, tStop) * 0.98
    : 7 + ramp(t, tStop, clock.dur) * 0.5;

  const shot = siteShot((s, tt) => {
    poseSite(s, tt, state(tt));
    shiftView(s.camera, 0, 112);
    poseCamera(s.camera, [
      wide(79),
      {t: at('s24') + 1.6, pos: [1.5, 23, 44], target: [-1.5, 0.5, 4], move: 1.8},
      {t: at('s26') + 1.6, pos: [9, 24, 45], target: [7, 0.5, 4.5], move: 1.8},
      wide(79, at('s27') + 1.8, 2.0),
    ], tt);
  });
  const st = state(t);
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const pole = api.project([-22.75, 6.5, 8]);
          const ups = api.project([4.6, 2.4, 5]);
          const ats = api.project([6.9, 2.5, 9.6]);
          const gen = api.project([-10, 4.3, -1.8]);
          const racks = api.project([27, 2.6, 0]);
          const plant = api.project([6, 3, -6]);
          return (
            <>
              <Callout minY={TL_BOTTOM} x={pole.x} y={pole.y} dx={60} dy={-50} title="Utility lost" tone="hot" show={window_(t, tLost, tSignal - 0.2)} />
              <Callout minY={TL_BOTTOM} x={ups.x} y={ups.y} dx={-70} dy={170} title="UPS on battery" sub="No transfer, no gap" tone="batt" show={window_(t, tLost + 0.5, at('s24') + 1.4)} />
              <Callout minY={TL_BOTTOM} x={racks.x} y={racks.y} dx={30} dy={190} title="Servers: no change" tone="batt" show={window_(t, tLost + 1.3, at('s24') + 1.4)} />
              <Callout minY={TL_BOTTOM} x={ats.x} y={ats.y} dx={150} dy={120} title="Start signal" sub="After the confirm delay" tone="sig" show={window_(t, tSignal, at('s25') + 1.2)} />
              <Callout minY={TL_BOTTOM} x={gen.x} y={gen.y} dx={-40} dy={-100} title="Engines running" sub="Up to speed and voltage" tone="gen" show={window_(t, tCrank + 0.8, at('s26') + 1.2)} />
              <Callout minY={TL_BOTTOM} x={ats.x} y={ats.y} dx={160} dy={130} title="Transferred to generator" tone="gen" show={window_(t, tXfer, at('s27') + 1.2)} />
              <Callout minY={TL_BOTTOM} x={ups.x} y={ups.y} dx={-70} dy={170} title="UPS recharging" tone="gen" show={window_(t, tUps + 2.2, at('s28') - 0.2)} />
              <Callout minY={TL_BOTTOM} x={plant.x} y={plant.y} dx={-200} dy={-60} title="Cooling restarts" tone="a" show={window_(t, tCool + 2.2, at('s28') - 0.2)} />
              <Callout minY={TL_BOTTOM} x={pole.x} y={pole.y} dx={60} dy={-50} title="Utility is back" tone="a" show={window_(t, tUtil, tRetx - 0.2)} />
              <Callout minY={TL_BOTTOM} x={ats.x} y={ats.y} dx={150} dy={150} title="Retransfer timer running" sub="Still on generator" tone="warn" show={window_(t, tTimer, tRetx - 0.1)} />
              <Callout minY={TL_BOTTOM} x={ats.x} y={ats.y} dx={150} dy={150} title="Back on utility" tone="a" show={window_(t, tRetx, clock.dur - 0.2)} />
              <Callout minY={TL_BOTTOM} x={gen.x} y={gen.y} dx={90} dy={-110} title={t < tStop ? 'Cooling down, unloaded' : 'Stopped, in standby'} tone={t < tStop ? 'gen' : 'plain'} show={window_(t, tRetx + 1.0, clock.dur - 0.2)} />
            </>
          );
        }}
      </Scene3D>
      <Timeline events={OUTAGE} now={now} before={{c: 'a', text: 'Utility'}} y={TL_Y} show={ramp(t, 0.2, 0.8)} />
      <Note x={60} y={TL_BOTTOM + 8} text="One example site. Every time shown is typical." show={window_(t, at('s22') + 2.2, at('s23') + 0.2)} />
    </AbsoluteFill>
  );
};
