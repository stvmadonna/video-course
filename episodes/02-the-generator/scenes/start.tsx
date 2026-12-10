// Episode 2, the start: one generator from start signal to transfer on a timeline (site, transfer
// switch and generator cutaways in turn), then several generators synchronizing onto one bus.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {poseAts} from '../../../src/components/power/ats';
import {Cut, within, type Api} from '../../../src/components/power/kit';
import {AT, links, LOST, ON_GEN, POWER_ONLY, wide} from '../../../src/components/power/sitekit';
import {Timeline, TIMELINE_H} from '../../../src/components/Sequence';
import {easeInOut, easeOut, lerp, ramp, window_} from '../../../src/lib/ease';
import {flow, theme, type} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {boxAt, driveUnit, frameKey, shiftView, siteShot, unitShot, type Rect} from '../../../src/three/shots';
import {NORMAL_LINKS, poseSite} from '../../../src/three/site';
import {START} from '../content';
import {SyncWaves} from '../SyncWaves';
import {FAN, GEN_A, VIEW} from './parts';

/** The timeline sits under the chapter bar; pictures and labels in this scene stay below it. */
const TL_Y = 104;
const TL_BOTTOM = TL_Y - 14 + TIMELINE_H + 10;
/** Where a single model goes under the timeline. */
const UNDER: Rect = {x0: 120, y0: TL_BOTTOM + 16, x1: 1800, y1: 862};

/** The transfer switch from its floor to just above the contacts: where the start contact and the arms are. */
const ATS_LOW = boxAt([-0.6, 1.12, -0.15], [0.75, 1.0, 0.4]);

/** Fan angle for an engine that cranks slowly from tCrank, fires at tFire and runs up to speed. */
const CRANK = 3.2;
const RUNUP = 2.4;
const startAngle = (tt: number, tCrank: number, tFire: number) => {
  if (tt < tCrank) return 0;
  if (tt < tFire) return CRANK * (tt - tCrank);
  const d = tt - tFire;
  const u = Math.min(d, RUNUP);
  return CRANK * (tFire - tCrank) + CRANK * d + (FAN - CRANK) * ((u * u) / (2 * RUNUP) + Math.max(0, d - RUNUP));
};

// ---------- s12 to s17: one generator, from signal to transfer ----------
export const Start: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const tLost = at('s13') + 0.35;
  const tAts = within(clock, 's13', 0.34);
  const tSignal = within(clock, 's13', 0.62);
  const tGen = at('s14') - 0.1;
  const tCrank = within(clock, 's14', 0.5);
  const tFire = at('s15') + 0.9;
  const tSpeed = within(clock, 's15', 0.6);
  const tAts2 = at('s16') - 0.1;
  const tSwing = within(clock, 's16', 0.6);
  const tSite2 = at('s17') - 0.1;
  const tRecharge = within(clock, 's17', 0.5);

  const now =
    t < tLost ? -1 + ramp(t, at('s12') + 0.5, tLost)
    : t < tSignal ? ramp(t, tLost, tSignal) * 0.98
    : t < tCrank ? 1 + ramp(t, tSignal, tCrank) * 0.98
    : t < tFire ? 2 + ramp(t, tCrank, tFire) * 0.98
    : t < tSpeed ? 3 + ramp(t, tFire, tSpeed) * 0.98
    : t < tSwing + 0.9 ? 4 + ramp(t, tSpeed, tSwing + 0.9) * 0.98
    : t < tRecharge ? 5 + ramp(t, tSwing + 0.9, tRecharge) * 0.98
    : 6 + ramp(t, tRecharge, clock.dur) * 0.5;

  const site1 = siteShot((s, tt) => {
    poseSite(s, tt, {links: tt >= tLost ? links(LOST) : NORMAL_LINKS, cooling: tt < tLost, gens: [false, false], show: POWER_ONLY, frozenAt: tLost});
    shiftView(s.camera, 0, 150);
    poseCamera(s.camera, [{t: 0, pos: [1.5, 23, 44], target: [-1.5, 0.5, 4]}], tt);
  });
  const ats1 = unitShot('ats', (s, tt) => {
    poseAts(s, tt, {cut: 1, tSignal: tSignal - tAts});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.5, 0.2, 1], box: ATS_LOW, rect: UNDER, zoom: 1.06})], tt);
  });
  const gen = unitShot('gen', (s, tt) => {
    const g = tt + tGen; // scene time
    driveUnit(s, tt, {cut: 1, states: g >= tFire ? ['first'] : [], spinAngle: (_sp, i) => (i < 2 ? startAngle(g, tCrank, tFire) : undefined)});
    poseCamera(s.camera, [
      frameKey(s, 0, {box: boxAt([2.3, 1.6, 0.6], [2.3, 1.1, 1.0]), view: [0.5, 0.3, 1], rect: UNDER}),
      frameKey(s, at('s15') - tGen + 1.5, {box: GEN_A, view: VIEW, rect: UNDER, zoom: 1.12, move: 1.6}),
    ], tt);
  });
  const ats2 = unitShot('ats', (s, tt) => {
    poseAts(s, tt, {cut: 1, tSignal: 0, tSwing: tSwing - tAts2});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.5, 0.2, 1], box: ATS_LOW, rect: UNDER, zoom: 1.06})], tt);
  });
  const site2 = siteShot((s, tt) => {
    poseSite(s, tt, {links: links(ON_GEN), cooling: true, gens: [true, true], show: POWER_ONLY, startSignal: true});
    shiftView(s.camera, 0, 150);
    poseCamera(s.camera, [wide(88)], tt);
  });
  return (
    <AbsoluteFill>
      <Cut t={t} from={0} to={tAts}>
        {() => (
          <Scene3D shot={site1} t={t}>
            {(api) => {
              const pole = api.project(AT.pole);
              const ats = api.project(AT.ats);
              const ups = api.project(AT.ups);
              const gens = api.project(AT.gen1);
              return (
                <>
                  <Callout minY={TL_BOTTOM} x={gens.x} y={gens.y} dx={-70} dy={170} title="Generators" sub="Standing by, in Auto" tone="gen" show={ramp(t, at('s12') + 1.2, at('s12') + 1.8)} />
                  <Callout minY={TL_BOTTOM} x={pole.x} y={pole.y} dx={80} dy={-30} title="Utility lost" tone="hot" show={ramp(t, tLost, tLost + 0.5)} />
                  <Callout minY={TL_BOTTOM} x={ups.x} y={ups.y} dx={300} dy={-110} title="UPS on battery" tone="batt" show={ramp(t, tLost + 0.4, tLost + 0.9)} />
                  <Callout minY={TL_BOTTOM} x={ats.x} y={ats.y} dx={200} dy={130} title="Transfer point" sub="Waits, to be sure it is real" tone="warn" show={ramp(t, tLost + 0.9, tLost + 1.4)} />
                </>
              );
            }}
          </Scene3D>
        )}
      </Cut>
      <Cut t={t} from={tAts} to={tGen}>
        {(local) => (
          <Scene3D shot={ats1} t={local}>
            {(api: Api) => {
              const n = api.project([-1.15, 1.97, -0.2]);
              const tim = api.project([-0.55, 0.62, -0.36]);
              const sig = api.project([-0.58, 0.3, -0.39]);
              const sigOn = t >= tSignal;
              return (
                <>
                  <Callout minY={TL_BOTTOM} x={n.x} y={n.y} dx={-260} dy={40} title="Utility source" sub="Dead" tone="hot" show={ramp(local, 0.5, 1.0)} />
                  <Callout minY={TL_BOTTOM} x={tim.x} y={tim.y} dx={360} dy={-150} title="Start delay" sub="Rides through a flicker" tone="warn" typical={false} show={ramp(local, 0.9, 1.4)} />
                  <Callout minY={TL_BOTTOM} x={sig.x} y={sig.y} dx={380} dy={20} title={sigOn ? 'Start contact closed' : 'Engine start contact'} sub="Two wires to the generator" tone="sig" show={ramp(local, 1.3, 1.8)} />
                </>
              );
            }}
          </Scene3D>
        )}
      </Cut>
      <Cut t={t} from={tGen} to={tAts2}>
        {(local) => (
          <Scene3D shot={gen} t={local}>
            {(api: Api) => {
              const ctl = api.project([3.75, 2.0, 1.24]);
              const bat = api.project([1.5, 1.05, 1.1]);
              const eng = api.project([-0.9, 1.95, 0.3]);
              const alt = api.project([1.95, 1.6, 0.5]);
              const filt = api.project([-0.5, 1.27, 0.6]);
              const t15 = at('s15');
              return (
                <>
                  <Callout minY={TL_BOTTOM} x={ctl.x} y={ctl.y} dx={300} dy={-90} title="Controller in Auto" sub="Answers the start signal" tone="sig" show={window_(t, tGen + 0.5, t15 + 0.3)} />
                  <Callout minY={TL_BOTTOM} x={bat.x} y={bat.y} dx={-330} dy={110} title="Starting batteries" sub={t >= tCrank ? 'Cranking the engine' : 'Charged and waiting'} tone="warn" show={window_(t, tGen + 1.1, t15 + 0.3)} />
                  <Callout minY={TL_BOTTOM} x={filt.x} y={filt.y} dx={-250} dy={170} title="Fuel flows" tone="batt" show={window_(t, Math.max(tFire - 0.5, t15 + 1.7), tAts2)} />
                  <Callout minY={TL_BOTTOM} x={eng.x} y={eng.y} dx={-330} dy={-150} title={t >= tSpeed ? 'At speed' : 'Engine fires'} sub={t >= tSpeed ? 'Frequency in range' : 'Running up'} tone="warn" show={window_(t, Math.max(tFire, t15 + 1.9), tAts2)} />
                  <Callout minY={TL_BOTTOM} x={alt.x} y={alt.y} dx={330} dy={150} title="Alternator" sub="Full voltage and frequency" tone="gen" show={window_(t, Math.max(tSpeed, t15 + 2.2), tAts2)} />
                </>
              );
            }}
          </Scene3D>
        )}
      </Cut>
      <Cut t={t} from={tAts2} to={tSite2}>
        {(local) => (
          <Scene3D shot={ats2} t={local}>
            {(api: Api) => {
              const e = api.project([-1.15, 0.42, -0.2]);
              const c = api.project([-0.65, 1.2, -0.14]);
              const l = api.project([-0.52, 2.1, -0.36]);
              const onGen = t >= tSwing + 0.9;
              return (
                <>
                  <Callout minY={TL_BOTTOM} x={e.x} y={e.y} dx={-270} dy={-60} title="Generator source" sub="Voltage and frequency in range" tone="gen" show={ramp(local, 0.4, 0.9)} />
                  <Callout minY={TL_BOTTOM} x={c.x} y={c.y} dx={380} dy={-10} title={onGen ? 'Load on the generator' : 'Contacts on the dead utility'} tone={onGen ? 'gen' : 'warn'} show={ramp(local, 0.9, 1.4)} />
                  <Callout minY={TL_BOTTOM} x={l.x} y={l.y} dx={380} dy={-40} title="To the load" tone={onGen ? 'gen' : 'plain'} show={ramp(local, 1.3, 1.8)} />
                  <Note x={60} y={TL_BOTTOM + 14} maxWidth={520} text="Shown: a transfer switch. Other sites do this with a pair of breakers." show={ramp(local, 1.6, 2.1)} />
                </>
              );
            }}
          </Scene3D>
        )}
      </Cut>
      <Cut t={t} from={tSite2} to={clock.dur + 1}>
        {(local) => (
          <Scene3D shot={site2} t={local}>
            {(api) => {
              const gens = api.project(AT.gens);
              const ats = api.project(AT.ats);
              const ups = api.project(AT.ups);
              return (
                <>
                  <Callout minY={TL_BOTTOM} x={gens.x} y={gens.y} dx={-30} dy={-80} title="Generators carrying the site" tone="gen" show={ramp(local, 0.5, 1.0)} />
                  <Callout minY={TL_BOTTOM} x={ats.x} y={ats.y} dx={150} dy={140} title="About 10 s, start to finish" tone="gen" typical show={ramp(local, 1.0, 1.5)} />
                  <Callout minY={TL_BOTTOM} x={ups.x} y={ups.y} dx={-100} dy={190} title="UPS batteries" sub="Carried the servers all that time" tone="batt" show={ramp(local, within(clock, 's17', 0.45) - tSite2, within(clock, 's17', 0.45) - tSite2 + 0.5)} />
                </>
              );
            }}
          </Scene3D>
        )}
      </Cut>
      <Timeline events={START} now={now} before={{c: 'a', text: 'Utility'}} y={TL_Y} show={ramp(t, 0.2, 0.8)} />
    </AbsoluteFill>
  );
};

/** How far the incoming generator is out of step (radians): it slips fast at first, then slower, and reaches 0 at tStep. */
const outOfStep = (t: number, tIn: number, tStep: number) => Math.pow(1 - ramp(t, tIn, tStep), 1.6) * 5.5 * Math.PI;

// ---------- s18 to s21: several generators on one bus ----------
const WAVE_W = 572;
const PAR_RECT: Rect = {x0: 44 + WAVE_W + 50, y0: 120, x1: 1870, y1: 850};
export const Parallel: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const t19 = at('s19');
  const t20 = at('s20');
  const t21 = at('s21');
  const tRun = t19 + 0.3;
  const tClose1 = within(clock, 's19', 0.45);
  const tIn = t20 + 0.4;
  const tVolt = within(clock, 's20', 0.42);
  const tFreq = within(clock, 's20', 0.6);
  const tStep = within(clock, 's20', 0.8);
  const tClose2 = within(clock, 's21', 0.22);
  const tOne = within(clock, 's21', 0.52);
  // the incoming wave starts out of step and slides in: fast at first, then slower as the engine is trimmed
  const phase = outOfStep(t, tIn, tStep);
  const amp = lerp(0.68, 1, easeInOut(ramp(t, tIn + 0.3, tVolt)));
  const shot = unitShot('gen', (s, tt) => {
    const states = tt < tRun ? [] : tt < tIn ? ['first'] : tt < tClose2 ? ['first', 'sync'] : ['par'];
    // the synchroscope needle on the model shows the same angle as the one in the panel
    const ph = outOfStep(tt, tIn, tStep);
    driveUnit(s, tt, {cut: 1, states, spinAngle: (_sp, i) => (i < 2 ? (tt < tRun ? 0 : FAN * (tt - tRun)) : -ph)});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.7, 0.46, 1], rect: PAR_RECT, zoom: 1.04})], tt);
  });
  const status = t < tRun ? {text: 'Dead bus. Both generators standing by', c: theme.mute} : t < tClose1 ? {text: 'Dead bus: nothing to match', c: theme.mute} : t < tIn ? {text: 'Generator 1 is on the bus', c: flow.g} : t < tStep ? {text: 'Generator 2: out of step', c: theme.hot} : t < tClose2 ? {text: 'Matched: clear to close', c: theme.ok} : {text: 'Both on the bus, sharing load', c: flow.g};
  const one = easeOut(ramp(t, tOne, tOne + 0.6));
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api: Api) => {
          const g1 = api.project([-1, 4.4, 0]);
          const g2 = api.project([-1, 4.4, -5.2]);
          const gear = api.project([8.6, 2.45, -2.6]);
          const bus = api.project([10.2, 3.2, -3.0]);
          return (
            <>
              <Callout minY={110} x={g1.x} y={g1.y} dx={-170} dy={330} title="Generator 1" sub={t < tRun ? undefined : t < tClose1 ? 'Up to speed' : 'On the bus'} tone="gen" show={ramp(t, 0.7, 1.3)} />
              <Callout minY={110} x={g2.x} y={g2.y} dx={-150} dy={-90} title="Generator 2" sub={t < tRun ? undefined : t < tClose2 ? 'Running, breaker open' : 'On the bus'} tone={t >= tRun && t < tClose2 ? 'warn' : 'gen'} show={ramp(t, 1.1, 1.7)} />
              <Callout minY={110} maxY={850} x={gear.x} y={gear.y} dx={-150} dy={230} title="Paralleling switchgear" sub="One breaker per generator" show={ramp(t, 1.6, 2.2)} />
              <Callout minY={110} x={bus.x} y={bus.y} dx={-40} dy={-120} title={t < tClose1 ? 'Shared bus' : 'Shared bus: live'} tone={t < tClose1 ? 'plain' : 'gen'} show={ramp(t, within(clock, 's18', 0.5), within(clock, 's18', 0.5) + 0.6)} />
            </>
          );
        }}
      </Scene3D>
      <SyncWaves
        x={44}
        y={122}
        t={t}
        show={ramp(t, 0.3, 0.9)}
        title="Matching the bus"
        status={status.text}
        statusColour={status.c}
        bus={easeInOut(ramp(t, tClose1, tClose1 + 0.6))}
        incoming={ramp(t, tIn, tIn + 0.4)}
        amp={amp}
        phase={phase}
        ticks={[ramp(t, tVolt, tVolt + 0.3), ramp(t, tFreq, tFreq + 0.3), ramp(t, tStep, tStep + 0.3)]}
        closed={ramp(t, tClose2, tClose2 + 0.3)}
      />
      <div style={{position: 'absolute', left: 44, top: 676, width: WAVE_W, boxSizing: 'border-box', padding: '14px 24px 18px', borderRadius: 14, background: 'rgba(22, 18, 8, 0.94)', border: `2px solid ${theme.warn}`, opacity: one, transform: `translateY(${(1 - one) * 12}px)`}}>
        <div style={{font: `700 ${type.body}px/1.1 ${theme.fontHead}`, color: theme.ink}}>Paralleling is one design.</div>
        <div style={{marginTop: 6, font: `500 ${type.small + 2}px/1.25 ${theme.fontBody}`, color: theme.mute}}>Many sites pair one generator with each transfer switch.</div>
      </div>
    </AbsoluteFill>
  );
};
