// Episode 9, scenes drawn on the whole-site model: the hook, the count system by system, and
// the catch (N+1 during maintenance is N) on a timeline.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Badge} from '../../../src/components/Badge';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {STEP_TIMELINE_H, StepTimeline} from '../../../src/components/ops/StepTimeline';
import {MARK_COLOUR, UnitCounter, type UnitMark} from '../../../src/components/ops/UnitCounter';
import {lerp, ramp, window_} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';
import {poseCamera, type CamKey} from '../../../src/three/camera';
import {Scene3D, type SceneApi} from '../../../src/three/Scene3D';
import {shiftView, siteShot} from '../../../src/three/shots';
import {NORMAL_LINKS, poseSite, type SiteState} from '../../../src/three/site';
import {AT, CATCH, CATCH_BEFORE} from '../content';

const ALL = {power: true, cool: true, rej: true};
const POWER = {power: true, cool: false, rej: false};
const COOL = {power: false, cool: true, rej: true};

/** The whole site from the front, from d metres away. */
const wide = (d: number, t = 0, move?: number): CamKey => ({t, pos: [9 + 0.055 * d, 0.46 * d, -1 + 0.886 * d], target: [9, 0, -1], move, shift: [0, 30]});
// each close-up slides the picture right, clear of the counter in the bottom-left corner
const GENS: Omit<CamKey, 't'> = {pos: [-1, 15, 23], target: [-12.5, 2, -1.2], shift: [150, 10]};
const BUILDING: Omit<CamKey, 't'> = {pos: [23.5, 45, 43], target: [21.5, 0, 1.5], shift: [200, 10]};
const PLANT: Omit<CamKey, 't'> = {pos: [20.5, 16.5, 10.5], target: [5.5, 1, -6], shift: [170, -30]};
const GALLERY: Omit<CamKey, 't'> = {pos: [36, 23, 25], target: [14.5, 1, 0.5], shift: [250, -40]};

const GLYPH: Record<UnitMark, string> = {need: 'N', spare: '+1', a: 'A', b: 'B', out: '–', fail: '×'};
/** A badge on a unit in the 3D picture, in the unit counter's colours. */
const Mark: React.FC<{api: SceneApi<SiteState>; at: [number, number, number]; mark: UnitMark; show: number; lift?: number}> = ({api, at, mark, show, lift = 50}) => {
  const p = api.project(at);
  return <Badge x={p.x} y={p.y} n={GLYPH[mark]} colour={mark === 'need' ? '#3b82f6' : mark === 'spare' ? '#16a34a' : mark === 'out' ? '#d97706' : mark === 'fail' ? '#dc2626' : MARK_COLOUR[mark]} show={show} active={mark === 'fail' || mark === 'out'} lift={lift} />;
};

// ---------- Hook: s01 to s03 ----------
export const Hook: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const tN = clock.at('s01') + 0.5;
  const tSpare = lerp(clock.at('s01'), clock.end('s01'), 0.5);
  const tCount = clock.at('s02') + 0.4;
  const tOut = lerp(clock.at('s03'), clock.end('s03'), 0.45);
  const tBack = clock.end('s03') + 0.1;
  const out = t >= tOut && t < tBack;
  const shot = siteShot((s, tt) => {
    poseSite(s, tt, {links: NORMAL_LINKS, cooling: true, gens: [false, false], show: ALL});
    poseCamera(s.camera, [wide(80)], tt);
  });
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const g1 = api.project(AT.gen1);
          const g2 = api.project(AT.gen2);
          return (
            <>
              <Mark api={api} at={AT.gen1} mark="need" show={ramp(t, tN, tN + 0.3)} />
              <Mark api={api} at={AT.ch1} mark="need" show={ramp(t, tN + 0.3, tN + 0.6)} />
              <Mark api={api} at={AT.gen2} mark={out ? 'out' : 'spare'} show={ramp(t, tSpare, tSpare + 0.3)} />
              <Mark api={api} at={AT.ch2} mark="spare" show={ramp(t, tSpare + 0.3, tSpare + 0.6)} lift={96} />
              <Callout x={g1.x} y={g1.y - 50} dx={-170} dy={-10} minY={100} title="N" sub="What the load needs" tone="a" show={window_(t, tN + 0.5, tCount + 0.2)} />
              <Callout x={g2.x} y={g2.y - 50} dx={150} dy={-90} minY={100} title="+1" sub="What you can lose" tone="ok" show={window_(t, tSpare + 0.5, tCount + 0.2)} />
            </>
          );
        }}
      </Scene3D>
      <UnitCounter x={60} y={606} title="Generators" units={['need', out ? 'out' : 'spare']} need={1} sub={out ? 'One out for service' : 'One spare'} show={ramp(t, tCount, tCount + 0.5)} />
      <Note x={60} y={548} maxWidth={500} tone="plain" text="This example site" show={ramp(t, tCount + 0.3, tCount + 0.8)} />
    </AbsoluteFill>
  );
};

// ---------- s12 to s17: find each scheme on the site ----------
export const OnThisSite: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const MOVE = 1.5;
  const shot = siteShot((s, tt) => {
    const seg = tt < at('s13') ? 12 : tt < at('s14') ? 13 : tt < at('s15') ? 14 : tt < at('s16') ? 15 : tt < at('s17') ? 16 : 17;
    poseSite(s, tt, {links: NORMAL_LINKS, cooling: true, gens: [false, false], show: seg === 13 || seg === 14 ? POWER : seg === 15 || seg === 16 ? COOL : ALL, flowScale: seg === 12 || seg === 17 ? 1 : seg === 14 ? 0.9 : 0.6});
    poseCamera(s.camera, [
      wide(80),
      {t: at('s13') + MOVE, ...GENS, move: MOVE},
      {t: at('s14') + MOVE, ...BUILDING, move: MOVE},
      {t: at('s15') + MOVE, ...PLANT, move: MOVE},
      {t: at('s16') + MOVE, ...GALLERY, move: MOVE},
      wide(80, at('s17') + MOVE, MOVE),
    ], tt);
  });
  // each system's labels wait for the camera to arrive, and leave as the next move starts
  const on = (a: string, b: string | null) => window_(t, at(a) + MOVE - 0.2, b ? at(b) + 0.1 : clock.dur + 1, 0.4, 0.3);
  const CX = 60;
  const CY = 596;
  const ROW_Y = 716;
  const row = ramp(t, at('s17') + MOVE, at('s17') + MOVE + 0.5);
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const ups = api.project(AT.ups);
          const sb = api.project(AT.sideb);
          const racks = api.project(AT.racks);
          return (
            <>
              <Mark api={api} at={AT.gen1} mark="need" show={on('s13', 's14')} />
              <Mark api={api} at={AT.gen2} mark="spare" show={on('s13', 's14')} />
              <Callout x={ups.x} y={ups.y} dx={-170} dy={-120} minY={100} title="UPS, side A" tone="a" show={on('s14', 's15')} />
              <Callout x={sb.x} y={sb.y} dx={-60} dy={-150} minY={100} title="Side B" sub="A second complete system" tone="b" show={on('s14', 's15')} />
              <Callout x={racks.x} y={racks.y} dx={40} dy={210} title="Every rack: A and B" sub="Two power supplies per server" show={window_(t, lerp(at('s14'), clock.end('s14'), 0.55), at('s15') + 0.1)} />
              <Mark api={api} at={AT.ch1} mark="need" show={on('s15', 's16')} />
              <Mark api={api} at={AT.ch2} mark="spare" show={on('s15', 's16')} />
              {AT.crah.map((p, i) => (
                <Mark key={i} api={api} at={p} mark={i === 0 ? 'spare' : 'need'} show={ramp(t, at('s16') + MOVE - 0.2 + (5 - i) * 0.18, at('s16') + MOVE + 0.1 + (5 - i) * 0.18) * on('s16', 's17')} lift={42} />
              ))}
            </>
          );
        }}
      </Scene3D>
      <Note x={60} y={100} maxWidth={760} text="One example site. The counts are this example's." show={window_(t, at('s12') + 0.8, at('s13') + 0.2)} />
      <UnitCounter x={CX} y={CY} title="Generators" units={['need', 'spare']} need={1} show={on('s13', 's14')} />
      <UnitCounter x={CX} y={CY + 60} title="UPS" units={['a', 'b']} need={1} status={{text: '2N', tone: 'ok'}} sub="Each side can carry it all" show={on('s14', 's15')} compact />
      <UnitCounter x={CX} y={CY} title="Chillers" units={['need', 'spare']} need={1} show={on('s15', 's16')} />
      <UnitCounter x={CX} y={CY - 6} title="CRAHs" units={['need', 'need', 'need', 'need', 'need', 'spare']} need={5} show={on('s16', 's17')} />
      <UnitCounter x={60} y={ROW_Y} w={432} title="Generators" units={['need', 'spare']} need={1} compact show={row} />
      <UnitCounter x={516} y={ROW_Y} w={432} title="UPS" units={['a', 'b']} need={1} status={{text: '2N', tone: 'ok'}} compact show={ramp(t, at('s17') + MOVE + 0.3, at('s17') + MOVE + 0.8)} />
      <UnitCounter x={972} y={ROW_Y} w={432} title="Chillers" units={['need', 'spare']} need={1} compact show={ramp(t, at('s17') + MOVE + 0.6, at('s17') + MOVE + 1.1)} />
      <UnitCounter x={1428} y={ROW_Y} w={432} title="CRAHs" units={['need', 'need', 'need', 'need', 'need', 'spare']} need={5} compact show={ramp(t, at('s17') + MOVE + 0.9, at('s17') + MOVE + 1.4)} />
    </AbsoluteFill>
  );
};

// ---------- s18 to s23: the catch, on a timeline ----------
const TL_Y = 104;
const TL_BOTTOM = TL_Y - 14 + STEP_TIMELINE_H + 10;
export const TheCatch: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const tNormal = at('s19') + 0.3;
  const tOut = at('s20') + 0.7;
  const tTrip = at('s21') + 0.6;
  const tRide = at('s22') + 0.5;
  const shot = siteShot((s, tt) => {
    poseSite(s, tt, {links: NORMAL_LINKS, cooling: tt < tTrip, gens: [false, false], show: COOL, frozenAt: tTrip, flowScale: 0.6});
    shiftView(s.camera, 150, 120);
    poseCamera(s.camera, [{t: 0, pos: [22, 18.5, 12.5], target: [6, 1, -6]}], tt);
  });
  const now =
    t < tNormal ? -1 + ramp(t, at('s18') + 0.6, tNormal)
    : t < tOut ? ramp(t, tNormal, tOut) * 0.98
    : t < tTrip ? 1 + ramp(t, tOut, tTrip) * 0.98
    : t < tRide ? 2 + ramp(t, tTrip, tRide) * 0.98
    : 3 + ramp(t, tRide, clock.end('s22')) * 0.9;
  const ch1: UnitMark = t >= tTrip ? 'fail' : 'need';
  const ch2: UnitMark = t >= tOut ? 'out' : 'spare';
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const c1 = api.project(AT.ch1);
          const c2 = api.project(AT.ch2);
          const tank = api.project(AT.tank);
          return (
            <>
              <Mark api={api} at={AT.ch1} mark={ch1} show={ramp(t, 0.6, 0.9)} />
              <Mark api={api} at={AT.ch2} mark={ch2} show={ramp(t, 0.8, 1.1)} />
              <Callout minY={TL_BOTTOM} x={c2.x} y={c2.y - 50} dx={-190} dy={-30} title="Chiller 2" sub="Out for yearly service" tone="warn" show={ramp(t, tOut + 0.2, tOut + 0.8)} />
              <Callout minY={TL_BOTTOM} x={c1.x} y={c1.y} dx={-250} dy={150} title="Chiller 1: tripped" sub="No spare left to start" tone="hot" show={window_(t, tTrip + 0.2, at('s23') + 0.3, 0.6, 0.3)} />
              <Callout minY={TL_BOTTOM} x={tank.x} y={tank.y} dx={230} dy={-20} title="Stored cold water" sub="Minutes of ride-through" tone="a" typical show={window_(t, tRide, at('s23') + 0.2)} />
            </>
          );
        }}
      </Scene3D>
      <StepTimeline events={CATCH} now={now} before={CATCH_BEFORE} y={TL_Y} show={ramp(t, 0.2, 0.8)} laneLabel="Chiller plant redundancy" note="This example: the load needs one chiller." />
      <UnitCounter x={60} y={TL_BOTTOM + 16} w={470} title="Chillers" units={[ch1, ch2]} need={1} sub={t >= tTrip ? 'Nothing left to start' : t >= tOut ? 'One out for service' : 'One spare'} show={ramp(t, at('s18') + 1.0, at('s18') + 1.5)} />
      <Note x={1860} y={770} align="right" maxWidth={640} tone="hot" text="Hall inlet air is warming. The stored water is the clock." show={window_(t, lerp(at('s22'), clock.end('s22'), 0.5), at('s23') + 0.2)} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 700, display: 'flex', justifyContent: 'center', opacity: ramp(t, at('s23') + 0.4, at('s23') + 0.9)}}>
        <Banner />
      </div>
    </AbsoluteFill>
  );
};

const Banner: React.FC = () => (
  <div style={{padding: '14px 34px 18px', borderRadius: 14, background: 'rgba(11, 16, 22, 0.94)', border: `2px solid ${theme.warn}`, textAlign: 'center', font: `700 ${type.h3}px/1.1 ${theme.fontHead}`, color: theme.ink}}>
    N+1 during maintenance is N.
    <div style={{marginTop: 6, font: `500 ${type.small + 2}px ${theme.fontBody}`, color: theme.mute}}>It covers one unit out, for maintenance or for a failure. Not both at once.</div>
  </div>
);
