// Episode 14, scenes drawn on the CRAH model: the hook (one loop, six ways it goes wrong) and
// the loop itself, walked once round: sensor, controller, valve, coil, and back to the sensor.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {FlowPath} from '../../../src/components/FlowPath';
import {PathStrip} from '../../../src/components/Sequence';
import {partCentre} from '../../../src/explorer';
import {lerp, ramp, sweep, window_} from '../../../src/lib/ease';
import {flow, theme, type} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D, type SceneApi} from '../../../src/three/Scene3D';
import {driveUnit, frameKey, SAFE_RECT_TALL, unitShot} from '../../../src/three/shots';
import type {UnitState} from '../../../src/three/unit';
import {LOOP, LOOP_STOPS} from '../content';
import {FaultGrid} from './parts';

type Api = SceneApi<UnitState>;
type P3 = [number, number, number];
const part = (api: Api, name: string) => api.project(partCentre(api.state.gl.X, api.state.m, name));

/** Places in the CRAH model (metres). */
const CRAH = {
  supply: [-0.5, 0.2, 0.44] as P3,
  actuator: [-1.9, 2.4, 0.15] as P3,
  coil: [0.95, 1.3, 0.25] as P3,
};

// ---------- s01 to s02: one loop, and six ways it goes wrong ----------
const RING = {cx: 1440, cy: 470, r: 205};
const WORDS = ['Measure', 'Compare', 'Correct'];
const ringPt = (deg: number, r = RING.r) => ({x: RING.cx + r * Math.cos((deg * Math.PI) / 180), y: RING.cy + r * Math.sin((deg * Math.PI) / 180)});

export const Hook: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t2 = clock.at('s02');
  const u = (f: number) => lerp(clock.at('s01'), clock.end('s01'), f);
  const shot = unitShot('crah', (s, tt) => {
    driveUnit(s, tt, {cut: sweep(tt, 0.3, 1.3)});
    poseCamera(s.camera, [frameKey(s, 0, {rect: {x0: 10, y0: 110, x1: 990, y1: 860}})], tt);
  });
  const lit = [u(0.48), u(0.66), u(0.84)];
  const ring = window_(t, 0.5, t2 + 0.3);
  // the marker goes round once for each time the loop is described, and keeps going
  const turn = ((t - 0.5) / 3.4) % 1;
  const marker = ringPt(-90 + 360 * turn);
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t} />
      {/* a dark band on the right, so the ring and the tiles do not sit on the model */}
      <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: 990, background: `linear-gradient(270deg, ${theme.st2} 0, ${theme.st2} 890px, rgba(11, 16, 22, 0) 100%)`}} />
      <div style={{position: 'absolute', inset: 0, opacity: ring}}>
        <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <circle cx={RING.cx} cy={RING.cy} r={RING.r} fill="none" stroke={theme.dead} strokeWidth={5} />
          <circle cx={RING.cx} cy={RING.cy} r={RING.r} fill="none" stroke={flow.sig} strokeWidth={9} strokeLinecap="round" strokeDasharray="20 36" strokeDashoffset={-((t * 120) % 56)} opacity={0.85} />
          <circle cx={marker.x} cy={marker.y} r={17} fill="#fff" stroke={flow.sig} strokeWidth={6} />
        </svg>
        {WORDS.map((w, i) => {
          const p = ringPt(-90 + i * 120);
          const on = ramp(t, lit[i], lit[i] + 0.3);
          return (
            <div key={w} style={{position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%, -50%) scale(${1 + 0.08 * on})`, padding: '10px 28px 13px', borderRadius: 99, background: on > 0.5 ? '#4ade80' : 'rgba(17, 24, 32, 0.98)', border: `2.5px solid ${on > 0.5 ? '#4ade80' : theme.rule}`, color: on > 0.5 ? '#0b1016' : theme.mute, font: `700 ${type.body + 2}px ${theme.fontHead}`, whiteSpace: 'nowrap'}}>
              {w}
            </div>
          );
        })}
        <div style={{position: 'absolute', left: RING.cx - 150, top: RING.cy - 44, width: 300, textAlign: 'center', font: `600 ${type.label}px/1.2 ${theme.fontHead}`, color: theme.mute}}>
          one loop,
          <br />
          round and round
        </div>
      </div>
      <div style={{position: 'absolute', left: 1010, top: 112, font: `700 ${type.label + 4}px ${theme.fontHead}`, color: theme.ink, opacity: ramp(t, t2 + 0.3, t2 + 0.8)}}>Six ways it goes wrong</div>
      <FaultGrid x={1010} y={170} w={850} h={680} cols={2} named={false} show={(i) => ramp(t, t2 + 0.5 + i * 0.45, t2 + 0.9 + i * 0.45)} pen={(i) => ramp(t, t2 + 0.7 + i * 0.45, t2 + 3.2 + i * 0.45)} />
    </AbsoluteFill>
  );
};

// ---------- s03 to s06: the loop on the CRAH ----------
export const LoopOnCrah: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const mid = (id: string, f: number) => lerp(at(id), clock.end(id), f);
  const shot = unitShot('crah', (s, tt) => {
    driveUnit(s, tt, {cut: 1});
    poseCamera(s.camera, [frameKey(s, 0, {rect: {...SAFE_RECT_TALL, y0: 230}, zoom: 1.02})], tt);
  });
  // which of the four words is lit: measure, compare, decide and act, then round again
  const tAct = mid('s05', 0.6);
  const tRound = mid('s06', 0.55);
  const active = t < at('s04') ? 0 : t < at('s05') ? 1 : t < tAct ? 2 : t < tRound ? 3 : Math.floor((t - tRound) / 0.8) % 4;
  const read = ramp(t, at('s04') + 0.2, at('s04') + 1.2);
  const cmd = ramp(t, at('s05') + 0.4, at('s05') + 1.4);
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const sup = api.project(CRAH.supply);
          const act = api.project(CRAH.actuator);
          const coil = api.project(CRAH.coil);
          const ctl = part(api, 'Controller');
          return (
            <>
              <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
                <FlowPath pts={[[sup.x, sup.y], [ctl.x, ctl.y]]} c={flow.sig} t={t} size={7} spacing={30} speed={80} reveal={read} wireColor="rgba(11,16,22,.7)" />
                <FlowPath pts={[[ctl.x, ctl.y], [act.x, act.y]]} c={flow.a} t={t} size={7} spacing={30} speed={80} reveal={cmd} wireColor="rgba(11,16,22,.7)" />
              </svg>
              <Callout x={sup.x} y={sup.y} dx={-330} dy={40} minY={236} title="Supply air sensor" sub={`Measures: ${LOOP.reading} °F`} tone="sig" show={ramp(t, mid('s03', 0.5), mid('s03', 0.5) + 0.6)} />
              <Callout x={ctl.x} y={ctl.y} dx={390} dy={-40} minY={236} title="Controller" sub={`Setpoint ${LOOP.setpoint} °F. Error: ${LOOP.error} °F`} tone="ok" show={ramp(t, at('s04') + 0.6, at('s04') + 1.2)} />
              <Callout x={act.x} y={act.y} dx={-200} dy={130} minY={236} title="Chilled water valve" sub={`Output: ${LOOP.outputFrom} to ${LOOP.outputTo}%`} tone="a" show={ramp(t, mid('s05', 0.45), mid('s05', 0.45) + 0.6)} />
              <Callout x={coil.x} y={coil.y} dx={300} dy={140} minY={236} title="Coil" sub="More water, cooler air" tone="plain" show={ramp(t, at('s06') + 0.5, at('s06') + 1.1)} />
            </>
          );
        }}
      </Scene3D>
      <PathStrip stops={LOOP_STOPS} active={active} lit={4} t={t} y={92} mode="full" backing c="sig" />
      <Note x={60} y={250} maxWidth={520} tone="plain" text="Example values. The setpoint is a site setting." show={window_(t, at('s04') + 1.6, at('s06') - 0.2)} />
      <Note x={60} y={250} maxWidth={520} tone="warn" text="One common arrangement. Some sites control the valve on return air instead." show={ramp(t, tRound, tRound + 0.6)} />
    </AbsoluteFill>
  );
};
