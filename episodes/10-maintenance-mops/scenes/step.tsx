// Episode 10, one step looked at closely: an action alone, then the same step with its expected
// result, the person who does it and the person who checks it, and a hold point in front of it.
// The UPS on the right does what the step says.
import React from 'react';
import {Callout, TypicalTag} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {ExpectLine, StepDot, Tick} from '../../../src/components/ops/DocCard';
import {partCentre} from '../../../src/explorer';
import {clamp, easeOut, lerp, ramp, sweep, window_} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D, type SceneApi} from '../../../src/three/Scene3D';
import {driveUnit, frameKey, unitShot, type Rect} from '../../../src/three/shots';
import type {UnitState} from '../../../src/three/unit';

type Api = SceneApi<UnitState>;
const part = (api: Api, name: string) => api.project(partCentre(api.state.gl.X, api.state.m, name));

const VIEW: [number, number, number] = [0.45, 0.28, 1];
const UPS_RECT: Rect = {x0: 950, y0: 150, x1: 1885, y1: 850};
const LX = 56;
const LW = 850;

/** A signature box: a label, a scribble that draws, and a tick. */
const SignBox: React.FC<{x: number; y: number; w: number; label: string; k: number; show: number}> = ({x, y, w, label, k, show}) => {
  const s = clamp(show);
  if (s <= 0) return null;
  const kk = clamp(k);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: 104, boxSizing: 'border-box', borderRadius: 10, border: `2px solid ${kk >= 1 ? theme.ok : theme.rule}`, background: 'rgba(11, 16, 22, 0.9)', opacity: s}}>
      <div style={{position: 'absolute', left: 16, top: 8, font: `600 ${type.small}px ${theme.fontHead}`, color: theme.mute}}>{label}</div>
      <svg width={w} height={104} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={16} y1={86} x2={w - 70} y2={86} stroke={theme.dead} strokeWidth={2} />
        <path d="M24 78 c14 -34 26 -34 28 -8 c2 18 12 -30 24 -22 c10 8 -2 26 12 24 c16 -2 14 -30 30 -26 c12 4 2 28 20 26 c14 -2 22 -18 44 -20" fill="none" stroke={theme.ink} strokeWidth={3.5} strokeLinecap="round" strokeDasharray={330} strokeDashoffset={330 * (1 - clamp(kk / 0.7))} />
      </svg>
      <div style={{position: 'absolute', right: 14, top: 46}}>
        <Tick size={44} k={clamp((kk - 0.6) / 0.4)} colour={theme.ok} weight={4.5} />
      </div>
    </div>
  );
};

// ---------- s14 to s17 ----------
export const GoodStep: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const at_ = (id: string, k: number) => lerp(at(id), clock.end(id), k);
  const t15 = at('s15');
  const t16 = at('s16');
  const t17 = at('s17');
  const tBypass = at_('s15', 0.42);
  const tRewind = t17 + 0.7;
  const tSigned = at_('s17', 0.62);
  const shot = unitShot('ups', (s, tt) => {
    driveUnit(s, tt, {cut: sweep(tt, 0.2, 1.2), states: tt >= tBypass && tt < tRewind ? ['sbyp'] : []});
    poseCamera(s.camera, [frameKey(s, 0, {view: VIEW, rect: UPS_RECT})], tt);
  });
  const hold = t >= t17;
  const done = hold ? 0 : ramp(t, at_('s16', 0.74), at_('s16', 0.8));
  const doneBy = hold ? 0 : ramp(t, at_('s16', 0.1), at_('s16', 0.3));
  const checkedBy = hold ? 0 : ramp(t, at_('s16', 0.36), at_('s16', 0.6));
  const holdIn = easeOut(ramp(t, t17 + 0.2, t17 + 0.8));
  const signed = ramp(t, tSigned, tSigned + 0.6);
  const waiting = hold && signed < 1;
  const CARD_Y = lerp(176, 286, holdIn);
  return (
    <Scene3D shot={shot} t={t}>
      {(api) => {
        const disp = part(api, 'Controller and display');
        const sbs = part(api, 'Static bypass switch');
        const batt = part(api, 'Battery string');
        return (
          <>
            <Callout x={disp.x} y={disp.y} dx={90} dy={-250} minY={110} title="Reads: on inverter" tone="sig" show={window_(t, 1.4, tBypass)} />
            <Callout x={disp.x} y={disp.y} dx={90} dy={-250} minY={110} title="Reads: on bypass" tone="sig" show={window_(t, tBypass + 0.3, tRewind)} />
            <Callout x={sbs.x} y={sbs.y} dx={-30} dy={300} maxY={860} title="Load on static bypass" tone="warn" show={window_(t, tBypass + 0.9, tRewind)} />
            <Callout x={disp.x} y={disp.y} dx={90} dy={-250} minY={110} title={signed >= 1 ? 'Clear to start step 1' : 'Waiting at the hold point'} tone={signed >= 1 ? 'ok' : 'warn'} show={ramp(t, tRewind + 0.4, tRewind + 1.0)} />
            <Callout x={batt.x} y={batt.y} dx={-230} dy={250} maxY={860} title="Still on inverter" sub="Battery behind the load" tone="batt" show={ramp(t, tRewind + 1.2, tRewind + 1.8)} />

            <div style={{position: 'absolute', left: LX, top: 108, font: `600 ${type.label}px ${theme.fontHead}`, letterSpacing: '0.1em', textTransform: 'uppercase', color: theme.mute, opacity: ramp(t, 0.3, 0.8)}}>
              Look at one step
              <TypicalTag text="example" />
            </div>

            {/* the hold point, in front of the step */}
            {holdIn > 0 ? (
              <div style={{position: 'absolute', left: LX, top: 160, width: LW, height: 104, boxSizing: 'border-box', borderRadius: 12, background: 'rgba(40, 30, 12, 0.96)', border: `2.5px solid ${signed >= 1 ? theme.ok : theme.warn}`, opacity: holdIn, transform: `translateY(${(1 - holdIn) * -40}px)`}}>
                <div style={{position: 'absolute', left: 18, top: 14, padding: '3px 14px 5px', borderRadius: 7, background: signed >= 1 ? theme.ok : theme.warn, color: '#0b1016', font: `800 ${type.small}px ${theme.fontHead}`, letterSpacing: '0.08em'}}>HOLD POINT</div>
                <div style={{position: 'absolute', left: 20, top: 56, font: `600 ${type.label}px ${theme.fontHead}`, color: theme.ink}}>Side B verified, with readings</div>
                <div style={{position: 'absolute', right: 20, top: 16, display: 'flex', alignItems: 'center', gap: 10, font: `600 ${type.small}px ${theme.fontHead}`, color: signed > 0 ? theme.ok : theme.mute}}>
                  {signed > 0 ? 'Checked and signed' : 'Work waits here'}
                  <div style={{width: 40, height: 40, boxSizing: 'border-box', borderRadius: 8, border: `3px solid ${signed > 0 ? theme.ok : theme.dead}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                    <Tick size={28} k={signed} colour={theme.ok} />
                  </div>
                </div>
              </div>
            ) : null}

            {/* the step */}
            <div style={{position: 'absolute', left: LX, top: CARD_Y, width: LW, height: 452, boxSizing: 'border-box', borderRadius: 14, background: 'rgba(13, 19, 26, 0.96)', border: `1.5px solid ${done >= 1 ? theme.ok : theme.rule}`, opacity: ramp(t, 0.4, 1.0) * (waiting ? 0.62 : 1)}}>
              <div style={{position: 'absolute', left: 24, top: 24, display: 'flex', alignItems: 'center', gap: 20}}>
                <StepDot n={1} done={done} active={hold ? signed >= 1 : true} size={64} />
                <span style={{font: `700 ${type.h3 - 4}px/1.1 ${theme.fontHead}`, color: theme.ink}}>Transfer the UPS to bypass.</span>
              </div>
              <div style={{position: 'absolute', left: 108, top: 108, font: `600 ${type.label}px ${theme.fontHead}`, color: theme.hot, opacity: window_(t, at_('s14', 0.45), t15 + 0.3)}}>An action, and nothing more.</div>
              <div style={{position: 'absolute', left: 108, top: 106, display: 'flex', flexDirection: 'column', gap: 14}}>
                <ExpectLine text="Display reads: on bypass" size={type.label} show={ramp(t, at_('s15', 0.2), at_('s15', 0.32))} />
                <ExpectLine label="Alarms" text="UPS on bypass. No others." size={type.label} show={ramp(t, at_('s15', 0.62), at_('s15', 0.74))} />
              </div>
              <SignBox x={24} y={236} w={390} label="Done by" k={doneBy} show={ramp(t, t16 + 0.2, t16 + 0.7)} />
              <SignBox x={436} y={236} w={390} label="Checked by" k={checkedBy} show={ramp(t, t16 + 0.2, t16 + 0.7)} />
              <div style={{position: 'absolute', left: 24, top: 366, font: `600 ${type.label}px ${theme.fontHead}`, color: theme.ok, opacity: hold ? 0 : ramp(t, at_('s16', 0.84), at_('s16', 0.92))}}>Result confirmed. Now step 2 may start.</div>
              <div style={{position: 'absolute', left: 24, top: 366, font: `600 ${type.label}px ${theme.fontHead}`, color: theme.warn, opacity: waiting ? ramp(t, t17 + 1.0, t17 + 1.5) : 0}}>Not started: the hold point comes first.</div>
            </div>
          </>
        );
      }}
    </Scene3D>
  );
};
