// Episode 1, scenes that open up one piece of equipment: transformer, service switchgear, UPS,
// PDU, rack, the transfer switch, and the four things a technician checks.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {PathStrip} from '../../../src/components/Sequence';
import {partCentre, type ExModel} from '../../../src/explorer';
import {clamp, easeInOut, lerp, ramp, sweep, window_} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D, type SceneApi} from '../../../src/three/Scene3D';
import {boxAt, driveUnit, frameKey, SAFE_RECT_TALL, unitShot, type Rect} from '../../../src/three/shots';
import type {UnitState} from '../../../src/three/unit';
import {STOPS, STRIP_Y} from '../content';

type Api = SceneApi<UnitState>;
/** Screen position of a named explorer part. */
const part = (api: Api, name: string) => api.project(partCentre(api.state.gl.X, api.state.m, name));
const CUT = (t: number) => sweep(t, 0.45, 1.5);

// ---------- s05: transformer ----------
export const Transformer: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const second = lerp(clock.at('s05'), clock.end('s05'), 0.42);
  const shot = unitShot('tx', (s, tt) => {
    driveUnit(s, tt, {cut: CUT(tt)});
    poseCamera(s.camera, [frameKey(s, 0, {zoom: 1.22})], tt);
  });
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const hv = api.project([-1.25, 1.75, 0.45]);
          const wind = part(api, 'High-voltage winding');
          const lv = api.project([2.2, 1.75, 0]);
          return (
            <>
              <Callout x={hv.x} y={hv.y} dx={-110} dy={-130} title="Medium voltage in" sub="12.47 kV on this example" tone="a" show={ramp(t, 1.4, 2.0)} />
              <Callout x={wind.x} y={wind.y} dx={-330} dy={150} title="Windings on an iron core" sub="The turns ratio sets the voltage" show={ramp(t, 2.4, 3.0)} />
              <Callout x={lv.x} y={lv.y} dx={60} dy={-150} title="480 V out" sub="Lower voltage, heavier conductors" tone="a" typical show={ramp(t, 3.2, 3.8)} />
              <Note x={1860} y={778} align="right" maxWidth={700} text="This example: about 26 times less voltage out, so about 26 times more current." show={ramp(t, second + 0.6, second + 1.2)} />
            </>
          );
        }}
      </Scene3D>
      <PathStrip stops={STOPS} active={1} lit={2} t={t} y={STRIP_Y} backing />
    </AbsoluteFill>
  );
};

// ---------- s06: service switchgear ----------
export const ServiceSwitchgear: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const second = lerp(clock.at('s06'), clock.end('s06'), 0.34);
  const third = lerp(clock.at('s06'), clock.end('s06'), 0.72);
  const shot = unitShot('lv', (s, tt) => {
    driveUnit(s, tt, {cut: CUT(tt)});
    poseCamera(s.camera, [frameKey(s, 0, {zoom: 1.16})], tt);
  });
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const main = part(api, 'Main breaker');
          const bus = part(api, 'Horizontal bus');
          const feed = api.project([1.14, 1.5, 0.85]);
          const inc = api.project([-1.14, 2.9, -0.55]);
          return (
            <>
              <Callout x={inc.x} y={inc.y} dx={-170} dy={10} title="From the transformer" tone="a" show={ramp(t, 1.3, 1.9)} />
              <Callout x={main.x} y={main.y} dx={-230} dy={90} title="Main breaker" sub="Cuts the building off from the utility" tone="warn" show={ramp(t, second, second + 0.6)} />
              <Callout x={bus.x} y={bus.y} dx={240} dy={-110} title="Bus" sub="Copper bars every breaker shares" show={ramp(t, second + 1.6, second + 2.2)} />
              <Callout x={feed.x} y={feed.y} dx={170} dy={60} title="Feeder breakers" sub="One for each load" show={ramp(t, third, third + 0.6)} />
            </>
          );
        }}
      </Scene3D>
      <PathStrip stops={STOPS} active={2} lit={3} t={t} y={STRIP_Y} backing />
    </AbsoluteFill>
  );
};

// ---------- s09 to s11: UPS ----------
export const Ups: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const tRect = lerp(clock.at('s09'), clock.end('s09'), 0.55);
  const tBatt = clock.at('s10') + 0.3;
  const tInv = lerp(clock.at('s10'), clock.end('s10'), 0.55);
  const tDie = lerp(clock.at('s11'), clock.end('s11'), 0.5);
  const shot = unitShot('ups', (s, tt) => {
    driveUnit(s, tt, {cut: CUT(tt), states: tt >= tDie ? ['batt'] : []});
    poseCamera(s.camera, [frameKey(s, 0, {zoom: 1.2})], tt);
  });
  const dead = t >= tDie;
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const rect = part(api, 'Rectifier');
          const bat = part(api, 'Battery string');
          const inv = part(api, 'Inverter');
          const bus = part(api, 'DC bus and capacitors');
          const inp = api.project([-2.6, 2.66, -0.15]);
          return (
            <>
              <Callout x={inp.x} y={inp.y} dx={-40} dy={-110} title={dead ? 'Input lost' : 'AC in'} tone={dead ? 'hot' : 'a'} show={ramp(t, 1.5, 2.1)} />
              <Callout x={rect.x} y={rect.y} dx={-300} dy={230} title="1 · Rectifier" sub="AC in, DC out" tone="a" show={window_(t, tRect, tDie + 0.3)} />
              <Callout x={bus.x} y={bus.y} dx={-60} dy={-290} title="DC bus" show={window_(t, tBatt - 0.9, tDie + 0.3)} />
              <Callout x={bat.x} y={bat.y} dx={250} dy={-250} title="2 · Batteries" sub={dead ? 'Now feeding the inverter' : 'On the DC bus, always charged'} tone="batt" show={ramp(t, tBatt, tBatt + 0.6)} />
              <Callout x={inv.x} y={inv.y} dx={60} dy={300} title="3 · Inverter" sub="DC in, fresh AC out" tone={dead ? 'batt' : 'a'} show={ramp(t, tInv, tInv + 0.6)} />
              <Note x={60} y={770} maxWidth={820} tone="batt" text="Nothing switched. The battery was already connected, so the output never broke." show={ramp(t, tDie + 0.8, tDie + 1.4)} />
            </>
          );
        }}
      </Scene3D>
      <PathStrip stops={STOPS} active={5} lit={6} t={t} y={STRIP_Y} backing />
    </AbsoluteFill>
  );
};

// ---------- s12 to s13: PDU, RPP and busway ----------
export const Pdu: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t13 = clock.at('s13');
  const tTx = lerp(clock.at('s12'), clock.end('s12'), 0.5);
  const shot = unitShot('pdu', (s, tt) => {
    driveUnit(s, tt, {cut: CUT(tt)});
    poseCamera(s.camera, [
      frameKey(s, 0, {box: boxAt([-2.2, 1.35, 0], [1.75, 1.45, 0.6]), view: [0.3, 0.26, 1], zoom: 1.08}),
      frameKey(s, t13 + 1.5, {move: 1.6, zoom: 1.12}),
    ], tt);
  });
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const trf = part(api, 'Transformer');
          const pan = part(api, 'Output panel');
          const rpp = part(api, 'RPP');
          const bw = api.project([0.3, 2.82, 0]);
          const tap = api.project([1.15, 2.7, 0.13]);
          const inp = api.project([-3.25, 2.4, -0.2]);
          return (
            <>
              <Callout x={inp.x} y={inp.y} dx={-60} dy={-120} title="From the UPS" tone="a" show={window_(t, 1.4, t13 + 0.2)} />
              <Callout x={trf.x} y={trf.y} dx={-170} dy={170} title="Transformer" sub="480 V down to rack voltage" typical show={window_(t, tTx, t13 + 0.2)} />
              <Callout x={pan.x} y={pan.y} dx={120} dy={230} title="Output panel" sub="Breakers for branch circuits" show={window_(t, tTx + 1.6, t13 + 0.2)} />
              <Note x={1860} y={300} align="right" maxWidth={560} text="Some sites feed the racks with no PDU transformer." show={window_(t, tTx + 2.6, t13 + 0.2)} />
              <Callout x={pan.x} y={pan.y} dx={-250} dy={-150} title="PDU panels" show={ramp(t, t13 + 1.7, t13 + 2.3)} />
              <Callout x={rpp.x} y={rpp.y} dx={-70} dy={250} title="RPP" sub="Remote power panel" show={ramp(t, t13 + 3.2, t13 + 3.8)} />
              <Callout x={bw.x} y={bw.y} dx={-120} dy={-120} title="Busway" sub="Power rail over the row" show={ramp(t, t13 + 5.0, t13 + 5.6)} />
              <Callout x={tap.x} y={tap.y} dx={270} dy={-60} title="Tap box" sub="A breaker for one rack" show={ramp(t, t13 + 6.0, t13 + 6.6)} />
            </>
          );
        }}
      </Scene3D>
      <PathStrip stops={STOPS} active={t < t13 ? 6 : 7} lit={t < t13 ? 7 : 8} t={t} y={STRIP_Y} backing />
    </AbsoluteFill>
  );
};

// ---------- s14 to s15: rack ----------
export const Rack: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t15 = clock.at('s15');
  const tA = lerp(clock.at('s14'), clock.end('s14'), 0.42);
  const tLose = lerp(t15, clock.end('s15'), 0.5);
  const REAR: [number, number, number] = [0.75, 0.24, -1];
  const shot = unitShot('rack', (s, tt) => {
    driveUnit(s, tt, {cut: sweep(tt, 0.4, 1.3), states: tt >= tLose ? ['aloss'] : []});
    poseCamera(s.camera, [
      frameKey(s, 0, {view: REAR, zoom: 1.05}),
      frameKey(s, tA + 0.2, {view: REAR, box: boxAt([0, 1.2, -0.1], [0.42, 1.05, 0.55]), move: 1.7}),
      frameKey(s, t15 + 1.5, {view: REAR, box: boxAt([0, 1.05, -0.36], [0.4, 0.52, 0.2]), move: 1.5}),
    ], tt);
  });
  const lost = t >= tLose;
  return (
    <AbsoluteFill>
      {/* a black rack needs a lighter wall behind it than the usual backdrop */}
      <AbsoluteFill style={{background: 'radial-gradient(75% 70% at 50% 46%, #5c6b7c, #27323e 70%, #141c24)'}} />
      <Scene3D shot={shot} t={t} backdrop={false}>
        {(api) => {
          const a = api.project([-0.24, 1.62, -0.5]);
          const b = api.project([0.24, 1.62, -0.5]);
          const psuA = api.project([-0.115, 0.98, -0.42]);
          const psuB = api.project([0.115, 0.98, -0.42]);
          const busA = api.project([0, 2.95, 0.3]);
          const busB = api.project([0, 2.95, -0.3]);
          return (
            <>
              <Callout x={busA.x} y={busA.y} dx={300} dy={-20} title="Busway A" tone="a" show={window_(t, 1.2, tA - 1.4)} />
              <Callout x={busB.x} y={busB.y} dx={-300} dy={-20} title="Busway B" tone="b" show={window_(t, 1.5, tA - 1.4)} />
              <Callout x={a.x} y={a.y} dx={330} dy={-170} title={lost ? 'Rack PDU A: dead' : 'Rack PDU A'} sub={lost ? undefined : 'Fed from side A'} tone={lost ? 'hot' : 'a'} show={ramp(t, tA + 0.4, tA + 1.0)} />
              <Callout x={b.x} y={b.y} dx={-330} dy={-170} title="Rack PDU B" sub={lost ? 'Carrying every server' : 'Fed from side B'} tone="b" show={ramp(t, tA + 1.2, tA + 1.8)} />
              <Callout x={psuA.x} y={psuA.y} dx={380} dy={40} title={lost ? 'Power supply on A: dark' : 'Power supply on A'} tone={lost ? 'hot' : 'a'} show={ramp(t, t15 + 1.6, t15 + 2.2)} />
              <Callout x={psuB.x} y={psuB.y} dx={-380} dy={40} title="Power supply on B" sub={lost ? 'Carrying the server alone' : undefined} tone="b" show={ramp(t, t15 + 2.1, t15 + 2.7)} />
            </>
          );
        }}
      </Scene3D>
      <Note x={60} y={786} maxWidth={640} tone="b" text="Side A lost. Side B carries on alone, and the server never notices." show={ramp(t, tLose + 0.7, tLose + 1.3)} />
      <PathStrip stops={STOPS} active={t < t15 ? 8 : 9} lit={t < t15 ? 9 : 10} t={t} y={STRIP_Y} backing />
    </AbsoluteFill>
  );
};

// ---------- the transfer switch: shared by s19 and the transfer exercise in s32 ----------
/** The cabinet without its overhead cables. */
const ATS_BOX = boxAt([-0.2, 1.35, 0], [1.1, 1.6, 0.5]);
type AtsModel = ExModel & {_arms?: THREE.Object3D[]};
/** The explorer keeps the contact arms private; find them once by seeing what its 'gen' state turns. */
function atsArms(m: AtsModel): THREE.Object3D[] {
  if (m._arms) return m._arms;
  m.apply(['gen']);
  const arms: THREE.Object3D[] = [];
  m.root.traverse((o) => {
    if (!(o as THREE.Mesh).isMesh && Math.abs(o.rotation.x - Math.PI) < 1e-6 && o.children.length === 2) arms.push(o);
  });
  m.apply([]);
  m._applied = '';
  m._cutK = undefined;
  m._arms = arms;
  return arms;
}
/**
 * Pose the transfer switch through one transfer: on utility until tSwing, arms swing over
 * `swing` seconds, then on generator. With `signal`, the start signal runs from tSignal.
 */
function poseAts(s: UnitState, tt: number, o: {cut: number; tSwing: number; swing?: number; tSignal?: number}) {
  const arms = atsArms(s.m as AtsModel);
  const sw = o.swing ?? 0.9;
  const k = clamp((tt - o.tSwing) / sw);
  const states = k >= 1 ? ['gen'] : k > 0 ? ['xfer'] : o.tSignal != null && tt >= o.tSignal ? ['sense'] : [];
  driveUnit(s, tt, {cut: o.cut, states});
  const ang = easeInOut(k) * Math.PI;
  for (const a of arms) a.rotation.x = ang;
}

// ---------- s19: inside the ATS ----------
export const AtsInside: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const tSwing = lerp(clock.at('s19'), clock.end('s19'), 0.7);
  const shot = unitShot('ats', (s, tt) => {
    poseAts(s, tt, {cut: sweep(tt, 0.3, 1.2), tSwing});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.5, 0.2, 1], box: ATS_BOX, rect: SAFE_RECT_TALL, zoom: 1.1})], tt);
  });
  const onGen = t >= tSwing + 0.9;
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const n = api.project([-1.15, 1.97, -0.2]);
          const e = api.project([-1.15, 0.42, -0.2]);
          const c = api.project([-0.65, 1.2, -0.14]);
          const l = api.project([-0.52, 2.2, -0.36]);
          return (
            <>
              <Callout minY={110} x={n.x} y={n.y} dx={-240} dy={-40} title="Utility source" sub={onGen ? 'Disconnected' : 'Connected'} tone={onGen ? 'plain' : 'a'} show={ramp(t, 1.0, 1.6)} />
              <Callout minY={110} x={e.x} y={e.y} dx={-240} dy={40} title="Generator source" sub={onGen ? 'Connected' : 'Waiting'} tone="gen" show={ramp(t, 1.5, 2.1)} />
              <Callout minY={110} x={c.x} y={c.y} dx={330} dy={10} title="Contacts" sub="The one moving part" tone="warn" show={ramp(t, 2.2, 2.8)} />
              <Callout minY={110} x={l.x} y={l.y} dx={300} dy={-70} title="To the load" tone={onGen ? 'gen' : 'a'} show={ramp(t, 3.0, 3.6)} />
            </>
          );
        }}
      </Scene3D>
    </AbsoluteFill>
  );
};

// ---------- s30 to s34: what a tech checks ----------
const CHECKS = [
  {seg: 's31', title: 'Generator runs under load', why: 'An engine that only idles proves little.'},
  {seg: 's32', title: 'Transfer switch exercises', why: 'Start signal and transfer, proven together.'},
  {seg: 's33', title: 'UPS and battery tests', why: 'A string is as strong as its weakest block.'},
  {seg: 's34', title: 'Infrared scans under load', why: 'Find a loose connection while it is only warm.'},
];
const PANEL_W = 600;
const NOTE_Y = 806;
/** Where the 3D picture goes beside the checklist: right of the panel, above the note line. */
const CHECK_RECT: Rect = {x0: PANEL_W + 70, y0: 120, x1: 1850, y1: 770};

const CheckList: React.FC<{current: number; t: number; intro: boolean}> = ({current, t, intro}) => (
  <div style={{position: 'absolute', left: intro ? 360 : 44, top: intro ? 150 : 124, width: intro ? 1200 : PANEL_W - 30}}>
    <div style={{font: `700 ${intro ? type.h2 : type.h3}px ${theme.fontHead}`, color: theme.ink}}>What a tech checks</div>
    <div style={{marginTop: intro ? 26 : 18, display: 'flex', flexDirection: 'column', gap: intro ? 18 : 14}}>
      {CHECKS.map((c, i) => {
        const active = !intro && i === current;
        const done = !intro && i < current;
        const show = intro ? ramp(t, 1.0 + i * 0.55, 1.5 + i * 0.55) : 1;
        return (
          <div key={i} style={{opacity: show * (intro || active || done ? 1 : 0.5), display: 'flex', gap: 18, alignItems: 'flex-start', padding: intro ? '18px 24px 20px' : '14px 18px 16px', borderRadius: 12, background: active ? 'rgba(28, 39, 51, 0.97)' : 'rgba(17, 24, 32, 0.9)', border: `1.5px solid ${active ? theme.a : theme.rule}`}}>
            <div style={{flex: 'none', width: 46, height: 46, borderRadius: 99, background: done ? theme.ok : active ? theme.a : theme.dead, color: '#0b1016', font: `700 28px ${theme.fontHead}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
            <div>
              <div style={{font: `600 ${intro ? type.h3 - 6 : type.label + 2}px/1.15 ${theme.fontHead}`, color: theme.ink}}>{c.title}</div>
              {intro || active ? <div style={{marginTop: 5, font: `500 ${type.small}px/1.25 ${theme.fontBody}`, color: theme.mute}}>{c.why}</div> : null}
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

export const Checks: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const starts = CHECKS.map((c) => clock.at(c.seg));
  const intro = t < starts[0] - 0.15;
  let cur = 0;
  for (let i = 0; i < starts.length; i++) if (t >= starts[i] - 0.15) cur = i;
  const local = t - starts[cur];
  const next = cur + 1 < starts.length ? starts[cur + 1] : clock.dur;
  const fade = intro ? 1 - ramp(t, starts[0] - 0.5, starts[0] - 0.15) : Math.min(ramp(local, -0.15, 0.2), 1 - ramp(t, next - 0.45, next - 0.15));

  const gen = unitShot('gen', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['par']});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.6, 0.36, 1], rect: CHECK_RECT, zoom: 1.12})], tt);
  });
  const tSig = 0.9;
  const tSwing = Math.max(2.4, (clock.end('s32') - starts[1]) * 0.6);
  const ats = unitShot('ats', (s, tt) => {
    poseAts(s, tt, {cut: 1, tSignal: tSig, tSwing});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.5, 0.2, 1], box: ATS_BOX, rect: CHECK_RECT})], tt);
  });
  const ups = unitShot('ups', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['batt', 'cell']});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.45, 0.28, 1], rect: CHECK_RECT, zoom: 1.18})], tt);
  });
  const lv = unitShot('lv', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['lug']});
    poseCamera(s.camera, [frameKey(s, 0, {view: [-1, 0.22, 0.3], rect: CHECK_RECT, zoom: 1.05})], tt);
  });
  const noteX = PANEL_W + 30;
  return (
    <AbsoluteFill>
      {intro ? null : (
        <AbsoluteFill style={{opacity: fade}}>
          {cur === 0 ? (
            <Scene3D shot={gen} t={local}>
              {(api) => {
                const eng = part(api, 'Engine and alternator');
                const out = part(api, 'Generator bus');
                return (
                  <>
                    <Callout x={eng.x} y={eng.y} dx={-60} dy={-230} minY={110} title="Engine working" sub="Fuel, air and exhaust at running flow" tone="gen" show={ramp(local, 1.0, 1.6)} />
                    <Callout x={out.x} y={out.y} dx={60} dy={-200} minY={110} title="Real load on the output" tone="gen" show={ramp(local, 2.2, 2.8)} />
                    <Note x={noteX} y={NOTE_Y} maxWidth={1180} text="Typical: monthly, 30 minutes or more, at 30% load or more." show={ramp(local, 3.0, 3.6)} />
                  </>
                );
              }}
            </Scene3D>
          ) : cur === 1 ? (
            <Scene3D shot={ats} t={local}>
              {(api) => {
                const sig = api.project([-0.58, 0.36, -0.39]);
                const c = api.project([-0.65, 1.2, -0.14]);
                return (
                  <>
                    <Callout x={sig.x} y={sig.y} dx={300} dy={70} minY={110} maxY={NOTE_Y - 14} title="Start signal out" sub="Two wires to the generators" tone="sig" show={ramp(local, tSig, tSig + 0.6)} />
                    <Callout x={c.x} y={c.y} dx={340} dy={-40} minY={110} title={local >= tSwing + 0.9 ? 'Transferred' : 'Contacts on utility'} tone={local >= tSwing + 0.9 ? 'gen' : 'a'} show={ramp(local, 1.6, 2.2)} />
                    <Note x={noteX} y={NOTE_Y} maxWidth={1180} text="Started from the transfer switch, not from the generator's own panel." show={ramp(local, 3.0, 3.6)} />
                  </>
                );
              }}
            </Scene3D>
          ) : cur === 2 ? (
            <Scene3D shot={ups} t={local}>
              {(api) => {
                const blocks = api.project([1.35, 0.99, 0.2]);
                return (
                  <>
                    <Callout x={blocks.x} y={blocks.y} dx={200} dy={-260} minY={110} title="One weak block" sub="It limits the whole string" tone="warn" show={ramp(local, 1.0, 1.6)} />
                    <Note x={noteX} y={NOTE_Y} maxWidth={1180} text="Typical: readings on every block each quarter, plus periodic discharge tests." show={ramp(local, 2.6, 3.2)} />
                  </>
                );
              }}
            </Scene3D>
          ) : (
            <Scene3D shot={lv} t={local}>
              {(api) => {
                const lug = api.project([-0.38, 1.34, -0.54]);
                return (
                  <>
                    <Callout x={lug.x} y={lug.y} dx={360} dy={-130} minY={110} title="Hot lug" sub="Hotter than its twins" tone="hot" show={ramp(local, 1.0, 1.6)} />
                    <Note x={noteX} y={NOTE_Y} maxWidth={1180} text="A scan needs load to show anything: typically about 40% or more." show={ramp(local, 2.6, 3.2)} />
                  </>
                );
              }}
            </Scene3D>
          )}
        </AbsoluteFill>
      )}
      {intro ? <AbsoluteFill style={{background: `radial-gradient(120% 95% at 50% 18%, ${theme.st1}, ${theme.st2})`, opacity: fade}} /> : null}
      <AbsoluteFill style={{opacity: intro ? fade : ramp(t, starts[0] - 0.15, starts[0] + 0.25)}}>
        <CheckList current={cur} t={t} intro={intro} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
