// Episode 3, the hook and the inside of the UPS: a flicker that the output never sees, then
// rectifier, DC bus, inverter and the battery string on the explorer's UPS cutaway.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {CUT, part, within, type Api} from '../../../src/components/power/kit';
import {easeOut, ramp, window_} from '../../../src/lib/ease';
import {flow, theme, type} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {boxAt, driveUnit, frameKey, SAFE_RECT_TALL, unitShot, type Rect} from '../../../src/three/shots';
import {RuntimeBars, StringStrip, WaveStrip} from '../Graphics';

/** Where things are in the UPS model (metres). */
export const UPS = {
  input: [-2.6, 2.66, -0.15] as [number, number, number],
  load: [-3.05, 2.66, 0.25] as [number, number, number],
  staticSw: [-1.3, 0.78, -0.05] as [number, number, number],
  maint: [-2.1, 1.05, -0.2] as [number, number, number],
  rect: [-0.6, 1.35, 0.06] as [number, number, number],
  caps: [-0.1, 1.2, 0.05] as [number, number, number],
  bus: [-0.1, 1.68, -0.2] as [number, number, number],
  inv: [0.4, 1.35, 0.06] as [number, number, number],
  fans: [-0.1, 2.08, -0.05] as [number, number, number],
  outBreaker: [-1.04, 1.45, 0.0] as [number, number, number],
  battBreaker: [1.15, 1.86, 0.3] as [number, number, number],
  block: [0.95, 1.33, 0.38] as [number, number, number],
  batt: [1.6, 0.9, 0.4] as [number, number, number],
  screen: [-0.5, 1.72, 0.5] as [number, number, number],
};
/** The two battery cabinets. */
export const BATT_BOX = boxAt([1.6, 1.05, 0], [1.0, 1.1, 0.5]);
/** The electronics: maintenance bypass, input and output, and the power cabinet. */
export const POWER_BOX = boxAt([-0.95, 1.4, 0], [2.25, 1.5, 0.6]);
export const VIEW: [number, number, number] = [0.5, 0.3, 1];

// ---------- Hook: s01 to s03 ----------
const STRIP_X = 60;
const STRIP_W = 1800;
const STRIP_1 = 98;
const STRIP_2 = 212;
const HOOK_RECT: Rect = {x0: 150, y0: 360, x1: 1770, y1: 812};
const GAP = 0.5;
export const Hook: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t2 = clock.at('s02');
  const t3 = clock.at('s03');
  const g1 = within(clock, 's01', 0.12);
  const g2 = within(clock, 's02', 0.5);
  // the model stays on battery a little longer than the flicker, so it can be seen
  const onBatt = (tt: number) => tt >= g2 && tt < g2 + 1.3;
  const shot = unitShot('ups', (s, tt) => {
    driveUnit(s, tt, {cut: 0, states: onBatt(tt) ? ['batt'] : []});
    poseCamera(s.camera, [
      frameKey(s, 0, {rect: HOOK_RECT, zoom: 1.34}),
      frameKey(s, clock.dur - 0.1, {rect: HOOK_RECT, zoom: 1.5, move: Math.max(1.2, clock.dur - t3)}),
    ], tt);
  });
  const flick = (g: number) => t >= g && t < g + GAP + 4.8;
  const out = ramp(t, t2 + 0.2, t2 + 0.8);
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api: Api) => {
          const inp = api.project(UPS.input);
          const load = api.project(UPS.load);
          const bat = api.project([1.6, 2.0, 0.45]);
          const scr = api.project(UPS.screen);
          const b = onBatt(t);
          return (
            <>
              <Callout minY={340} x={inp.x} y={inp.y} dx={150} dy={-34} title={b ? 'Input gone' : 'Utility in'} tone={b ? 'hot' : 'a'} show={ramp(t, 0.9, 1.5)} />
              <Callout minY={340} x={load.x} y={load.y} dx={-40} dy={170} title="Out to the servers" sub={b ? 'Never broke' : undefined} tone={b ? 'batt' : 'a'} show={ramp(t, t2 + 0.9, t2 + 1.5)} />
              <Callout minY={340} x={scr.x} y={scr.y} dx={-120} dy={250} title="UPS" sub="Uninterruptible power supply" show={window_(t, t2 + 0.4, g2 + 0.1)} />
              <Callout minY={340} x={bat.x} y={bat.y} dx={130} dy={-70} title="On battery" sub="For a moment" tone="batt" show={window_(t, g2 + 0.1, g2 + 2.4)} />
            </>
          );
        }}
      </Scene3D>
      <div style={{position: 'absolute', left: 0, right: 0, top: 76, height: 330 - 76, background: 'linear-gradient(rgba(9,13,18,.9), rgba(9,13,18,.72))', borderBottom: `1px solid ${theme.rule}`, opacity: ramp(t, 0.1, 0.6)}} />
      <WaveStrip x={STRIP_X} y={STRIP_1} w={STRIP_W} t={t} label="Utility in" colour={flow.a} gaps={[g1, g2]} gapLen={GAP} status={flick(g1) || flick(g2) ? {text: 'A flicker: a fraction of a second', colour: theme.hot} : {text: 'Steady', colour: theme.mute}} show={ramp(t, 0.1, 0.6)} />
      <WaveStrip x={STRIP_X} y={STRIP_2} w={STRIP_W} t={t} label="Out of the UPS" colour={flow.a} status={{text: 'Unbroken', colour: theme.ok}} show={out} />
      {t < t2 ? (
        <div style={{position: 'absolute', left: STRIP_X, top: STRIP_2, width: STRIP_W, height: 104, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: easeOut(ramp(t, within(clock, 's01', 0.55), within(clock, 's01', 0.55) + 0.5)) * (1 - out)}}>
          <div style={{padding: '10px 26px 12px', borderRadius: 12, background: 'rgba(11,16,22,.93)', border: `2px solid ${theme.hot}`, font: `600 ${type.body}px/1.1 ${theme.fontHead}`, color: theme.ink}}>Long enough to reboot a server</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** AC, DC, AC as three chips with arrows between them. */
const Conversion: React.FC<{show: number}> = ({show}) => {
  const s = easeOut(show);
  if (s <= 0) return null;
  const chip = (text: string, colour: string) => <div style={{padding: '4px 20px 6px', borderRadius: 10, border: `2px solid ${colour}`, color: colour, font: `700 ${type.body}px/1.1 ${theme.fontHead}`}}>{text}</div>;
  const arrow = (
    <svg width={54} height={24} viewBox="0 0 54 24">
      <path d="M2 12 H44 M34 3 L46 12 L34 21" fill="none" stroke={theme.mute} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  return (
    <div style={{position: 'absolute', left: 60, top: 768, display: 'flex', opacity: s, transform: `translateY(${(1 - s) * 10}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '14px 30px 16px', borderRadius: 14, background: 'rgba(11,16,22,.94)', border: `1px solid ${theme.rule}`}}>
        <div style={{font: `700 ${type.h3 - 4}px/1 ${theme.fontHead}`, color: theme.ink, marginRight: 18}}>Double conversion</div>
        {chip('AC', theme.a)}
        {arrow}
        {chip('DC', theme.warn)}
        {arrow}
        {chip('AC', theme.a)}
      </div>
    </div>
  );
};

// ---------- s04 to s11: rectifier, DC bus, inverter, battery ----------
const PANEL_X = 54;
const PANEL_W = 900;
const BATT_RECT: Rect = {x0: PANEL_X + PANEL_W + 70, y0: 130, x1: 1850, y1: 850};
export const Inside: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const tRect = within(clock, 's04', 0.5);
  const t5 = at('s05');
  const t6 = at('s06');
  const tLoad = within(clock, 's06', 0.7);
  const t7 = at('s07');
  const t8 = at('s08');
  const t9 = at('s09');
  const tDie = within(clock, 's09', 0.22);
  const t10 = at('s10');
  const tWeak = within(clock, 's10', 0.42);
  const tOpen = within(clock, 's10', 0.82);
  const t11 = at('s11');
  const shot = unitShot('ups', (s, tt) => {
    driveUnit(s, tt, {cut: CUT(tt), states: tt >= tDie && tt < t10 - 0.2 ? ['batt'] : tt >= tWeak && tt < t11 ? ['cell'] : []});
    poseCamera(s.camera, [
      frameKey(s, 0, {rect: SAFE_RECT_TALL, zoom: 1.16}),
      frameKey(s, t8 + 1.5, {box: boxAt([0.95, 1.25, 0], [1.75, 1.35, 0.6]), view: VIEW, rect: SAFE_RECT_TALL, zoom: 1.02, move: 1.6}),
      frameKey(s, t9 + 1.3, {rect: SAFE_RECT_TALL, zoom: 1.16, move: 1.5}),
      frameKey(s, t10 + 1.4, {box: BATT_BOX, view: [0.35, 0.22, 1], rect: BATT_RECT, zoom: 1.0, move: 1.6}),
    ], tt);
  });
  const dead = t >= tDie && t < t10 - 0.2;
  const side = ramp(t, t10 + 0.5, t10 + 1.1);
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api: Api) => {
          const rect = part(api, 'Rectifier');
          const inv = part(api, 'Inverter');
          const bus = api.project(UPS.bus);
          const inp = api.project(UPS.input);
          const load = api.project(UPS.load);
          const bat = api.project(UPS.batt);
          const bb = api.project(UPS.battBreaker);
          const blk = api.project(UPS.block);
          return (
            <>
              {/* s04 to s07: the three stages */}
              <Callout minY={110} x={inp.x} y={inp.y} dx={150} dy={-36} title="AC in" tone="a" show={window_(t, 1.6, t8 + 0.4)} />
              <Callout minY={110} x={rect.x} y={rect.y} dx={-260} dy={180} title="1 · Rectifier" sub="AC in, DC out" tone="a" show={window_(t, tRect, t8 + 0.4)} />
              <Callout minY={110} x={bus.x} y={bus.y} dx={110} dy={-190} title="2 · DC bus and capacitors" sub="The capacitors smooth the DC" tone="warn" show={window_(t, t5 + 0.5, t8 + 0.4)} />
              <Callout minY={110} x={inv.x} y={inv.y} dx={150} dy={290} title="3 · Inverter" sub="Builds fresh AC from the DC" tone="a" show={window_(t, t6 + 0.5, t8 + 0.4)} />
              <Callout minY={110} x={load.x} y={load.y} dx={-30} dy={190} title="To the load" tone="a" show={window_(t, tLoad, t8 + 0.4)} />
              {/* s08: the battery */}
              <Callout minY={110} x={bat.x} y={bat.y} dx={-360} dy={120} title="Battery string" sub="Blocks in series, always on charge" tone="batt" show={window_(t, t8 + 1.6, t9 + 0.5)} />
              <Callout minY={110} x={bb.x} y={bb.y} dx={170} dy={-190} title="Battery breaker" sub="Joins the string to the DC bus" tone="batt" show={window_(t, within(clock, 's08', 0.5), t9 + 0.5)} />
              <Callout minY={110} x={bus.x} y={bus.y} dx={-330} dy={-150} title="DC bus" tone="warn" show={window_(t, t8 + 2.2, t9 + 0.5)} />
              <Note x={1860} y={786} align="right" maxWidth={760} tone="batt" text="About 40 blocks on this example. Sealed lead-acid shown." show={window_(t, within(clock, 's08', 0.55), t9 + 0.3)} />
              {/* s09: the input dies */}
              <Callout minY={110} x={inp.x} y={inp.y} dx={150} dy={-36} title="Input lost" tone="hot" show={window_(t, tDie, t10 - 0.2)} />
              <Callout minY={110} x={bat.x} y={bat.y} dx={90} dy={-420} title="Battery holds the bus up" tone="batt" show={window_(t, tDie + 0.6, t10 - 0.2)} />
              <Callout minY={110} x={inv.x} y={inv.y} dx={-250} dy={330} title="Inverter carries on" sub="It never saw a change" tone="batt" show={window_(t, within(clock, 's09', 0.6), t10 - 0.2)} />
              <Note x={1860} y={786} align="right" maxWidth={760} tone="batt" text="Nothing switched. The battery was already connected." show={window_(t, within(clock, 's09', 0.3), t10 - 0.3)} />
              {/* s10: one block */}
              <Callout minY={110} x={blk.x} y={blk.y} dx={150} dy={-330} title="One weak block" sub="Hidden in a normal total voltage" tone="warn" show={window_(t, tWeak + 0.3, t11 - 0.1)} />
            </>
          );
        }}
      </Scene3D>
      <Conversion show={window_(t, t7 + 0.3, t8 + 0.3)} />
      <div style={{position: 'absolute', left: 0, top: 76, bottom: 0, width: 1080, background: 'linear-gradient(90deg, rgba(9,13,18,.86) 0px, rgba(9,13,18,.86) 930px, rgba(9,13,18,0) 1080px)', opacity: side}} />
      <div style={{opacity: side}}>
        <StringStrip x={PANEL_X} y={230} w={PANEL_W} weak={ramp(t, tWeak, tWeak + 0.3)} open={ramp(t, tOpen, tOpen + 0.2)} show={window_(t, t10 + 0.5, t11 + 0.2)} />
        <RuntimeBars x={PANEL_X} y={200} w={PANEL_W} fill={ramp(t, t11 + 0.8, t11 + 2.4)} show={ramp(t, t11 + 0.3, t11 + 0.9)} />
      </div>
    </AbsoluteFill>
  );
};
