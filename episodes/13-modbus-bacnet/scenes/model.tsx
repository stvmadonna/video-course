// Episode 13, scenes drawn on the explorer's models: the BMS room (hook) and a power
// distribution unit with its meters (where Modbus is usually met).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {lerp, ramp, sweep, window_} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {boxAt, driveUnit, frameKey, SAFE_RECT_TALL, unitShot} from '../../../src/three/shots';
import {PROTO} from '../content';

type P3 = [number, number, number];
/** Places in the BMS room model (metres). */
export const MON = {
  box: boxAt([0.2, 1.3, -0.5], [3.35, 1.35, 1.05]),
  screens: [-2.3, 1.45, 0.05] as P3,
  meter: [0.05, 1.45, -1.25] as P3,
  controller: [1.1, 1.55, -1.28] as P3,
  netSwitch: [-0.3, 1.0, -0.9] as P3,
  starter: [2.2, 1.4, -1.36] as P3,
};
/** Places in the power distribution unit model. */
export const PDU = {
  box: boxAt([-2.3, 1.1, 0], [1.5, 1.15, 0.55]),
  display: [-3.15, 1.6, 0.5] as P3,
  monitor: [-0.91, 1.25, 0.12] as P3,
  panel: [-2.2, 1.4, -0.15] as P3,
};

// ---------- s01 to s02: two languages ----------
export const Hook: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t2 = clock.at('s02');
  const u = (f: number) => lerp(t2, clock.end('s02'), f);
  const shot = unitShot('mon', (s, tt) => {
    driveUnit(s, tt, {cut: 1});
    poseCamera(s.camera, [frameKey(s, 0, {box: MON.box, rect: SAFE_RECT_TALL})], tt);
  });
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const scr = api.project(MON.screens);
          const mtr = api.project(MON.meter);
          const ctl = api.project(MON.controller);
          return (
            <>
              <Callout x={scr.x} y={scr.y} dx={-40} dy={-230} minY={104} title="Operator screens" sub="Every value here arrived as a message" tone="sig" show={window_(t, 1.2, t2 + 0.3)} />
              <Callout x={mtr.x} y={mtr.y} dx={-170} dy={-190} minY={104} title="Power meter" sub="Modbus: numbered boxes" tone="b" show={ramp(t, u(0.04), u(0.04) + 0.6)} />
              <Callout x={ctl.x} y={ctl.y} dx={190} dy={-190} minY={104} title="Controller" sub="BACnet: named objects" tone="a" show={ramp(t, u(0.34), u(0.34) + 0.6)} />
            </>
          );
        }}
      </Scene3D>
      <Note x={60} y={770} maxWidth={660} tone="plain" text="A typical split: Modbus on the power side, BACnet on the mechanical side. Not a rule." show={ramp(t, u(0.66), u(0.66) + 0.6)} />
    </AbsoluteFill>
  );
};

// ---------- s06: where Modbus is usually met ----------
const KINDS = ['Power meters', 'Power distribution units', 'Battery systems', 'Generators'];
export const Where: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const u = (f: number) => lerp(clock.at('s06'), clock.end('s06'), f);
  const tOpen = u(0.34);
  const shot = unitShot('pdu', (s, tt) => {
    driveUnit(s, tt, {cut: sweep(tt, tOpen, tOpen + 1.2)});
    poseCamera(s.camera, [frameKey(s, 0, {box: PDU.box, rect: {x0: 60, y0: 104, x1: 1200, y1: 860}})], tt);
  });
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const dsp = api.project(PDU.display);
          const bcm = api.project(PDU.monitor);
          return (
            <>
              <Callout x={dsp.x} y={dsp.y} dx={-40} dy={-210} minY={104} title="Display and meters" sub="Volts, amps and kilowatts" tone="b" show={window_(t, 0.6, tOpen + 0.3)} />
              <Callout x={bcm.x} y={bcm.y} dx={-50} dy={-330} minY={104} title="Branch circuit monitoring" sub="A current reading for every circuit" tone="b" typical show={ramp(t, tOpen + 1.0, tOpen + 1.6)} />
            </>
          );
        }}
      </Scene3D>
      {/* a dark band on the right, so the list does not sit on the racks behind it */}
      <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: 760, background: `linear-gradient(270deg, ${theme.st2} 0, ${theme.st2} 660px, rgba(11, 16, 22, 0) 100%)`}} />
      <div style={{position: 'absolute', left: 1290, top: 250, width: 560, opacity: ramp(t, u(0.04), u(0.04) + 0.5)}}>
        <div style={{font: `600 ${type.small}px ${theme.fontHead}`, letterSpacing: '0.08em', textTransform: 'uppercase', color: theme.mute}}>Often a Modbus server</div>
        {KINDS.map((k, i) => {
          const a = ramp(t, u(0.12 + i * 0.12), u(0.12 + i * 0.12) + 0.4);
          return (
            <div key={i} style={{marginTop: 12, padding: '12px 20px 14px', borderRadius: 10, background: 'rgba(11, 16, 22, 0.93)', border: `1.5px solid ${a > 0.5 ? PROTO.modbus : theme.rule}`, font: `600 ${type.label}px ${theme.fontHead}`, color: theme.ink, opacity: 0.3 + 0.7 * a}}>
              {k}
            </div>
          );
        })}
      </div>
      <Note x={1290} y={610} maxWidth={560} tone="plain" text="Typical, not a rule. The site's points list says which protocol each device speaks." show={ramp(t, u(0.62), u(0.62) + 0.6)} />
    </AbsoluteFill>
  );
};
