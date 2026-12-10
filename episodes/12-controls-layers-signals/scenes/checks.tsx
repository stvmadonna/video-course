// Episode 12, "what a tech checks": the checklist on the left, and on the right the controls
// panel in the state each check is looking for, or the points list itself.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {CHECK_NOTE_X, CHECK_NOTE_Y, CHECK_PANEL_W, CHECK_RECT, checkProgress, CheckPanel} from '../../../src/components/controls/CheckPanel';
import {clamp, ramp} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {boxAt, driveUnit, frameKey, unitShot} from '../../../src/three/shots';
import {CHECKS, EXAMPLE, POINTS_LIST} from '../content';
import {CTL} from './model';

const PointsList: React.FC<{local: number; dur: number}> = ({local, dur}) => {
  const x = CHECK_PANEL_W + 70;
  const w = 1850 - x;
  const cols = ['44%', '12%', '24%', '20%'];
  const ticked = ramp(local, 1.6, Math.max(3, dur - 1.2)) * POINTS_LIST.length;
  return (
    <div style={{position: 'absolute', left: x, top: 150, width: w, borderRadius: 14, background: 'rgba(11, 16, 22, 0.95)', border: `1.5px solid ${theme.rule}`, overflow: 'hidden', opacity: ramp(local, 0.1, 0.6)}}>
      <div style={{padding: '14px 24px 12px', font: `700 ${type.label + 2}px ${theme.fontHead}`, color: theme.ink, borderBottom: `1.5px solid ${theme.rule}`}}>
        Points list <span style={{color: theme.mute, fontWeight: 500}}>· an example, for the panel in this episode</span>
      </div>
      <div style={{display: 'flex', padding: '10px 24px 8px', font: `600 22px ${theme.fontHead}`, letterSpacing: '0.08em', textTransform: 'uppercase', color: theme.mute}}>
        {['Point', 'Type', 'Range', 'Lands on'].map((h, i) => (
          <span key={h} style={{width: cols[i]}}>{h}</span>
        ))}
      </div>
      {POINTS_LIST.map((r, i) => {
        const k = clamp(ticked - i);
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', height: 66, padding: '0 24px', borderTop: `1px solid ${theme.rule}`, background: k > 0 && k < 1 ? 'rgba(126, 165, 255, 0.12)' : 'transparent', opacity: ramp(local, 0.4 + i * 0.12, 0.8 + i * 0.12)}}>
            <span style={{width: cols[0], font: `600 ${type.label}px ${theme.fontHead}`, color: theme.ink}}>{r[0]}</span>
            <span style={{width: cols[1], font: `700 ${type.label}px ${theme.fontHead}`, color: r[1].endsWith('I') ? '#4ade80' : theme.a}}>{r[1]}</span>
            <span style={{width: cols[2], font: `500 ${type.small}px ${theme.fontBody}`, color: theme.ink}}>{r[2]}</span>
            <span style={{flex: 1, font: `500 ${type.small}px ${theme.fontBody}`, color: theme.mute}}>{r[3]}</span>
            <span style={{flex: 'none', width: 40, height: 40, borderRadius: 99, background: k >= 1 ? theme.ok : 'transparent', border: `2.5px solid ${k >= 1 ? theme.ok : theme.dead}`, color: '#0b1016', font: `700 26px ${theme.fontHead}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center'}}>{k >= 1 ? '✓' : ''}</span>
          </div>
        );
      })}
    </div>
  );
};

export const Checks: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const starts = CHECKS.map((c) => clock.at(c.seg));
  const {intro, cur, local, next, fade} = checkProgress(starts, t, clock.dur);
  const drift = unitShot('ctl', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['drift']});
    poseCamera(s.camera, [frameKey(s, 0, {box: boxAt([0.35, 1.6, -0.25], [2.05, 1.3, 0.4]), rect: CHECK_RECT})], tt);
  });
  const stuck = unitShot('ctl', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['stuck']});
    poseCamera(s.camera, [frameKey(s, 0, {box: boxAt([0.0, 1.45, -0.2], [1.55, 1.1, 0.4]), view: [0.3, 0.16, 1], rect: CHECK_RECT})], tt);
  });
  const term = unitShot('ctl', (s, tt) => {
    driveUnit(s, tt, {cut: 1});
    poseCamera(s.camera, [frameKey(s, 0, {box: boxAt([-0.85, 1.5, -0.36], [0.66, 0.62, 0.12]), view: [0.2, 0.1, 1], rect: CHECK_RECT})], tt);
  });
  return (
    <AbsoluteFill>
      {intro ? null : (
        <AbsoluteFill style={{opacity: fade}}>
          {cur === 0 ? (
            <Scene3D shot={drift} t={local}>
              {(api) => {
                const sen = api.project(CTL.sensor);
                const door = api.project(CTL.door);
                return (
                  <>
                    <Callout x={sen.x} y={sen.y} dx={-70} dy={140} minY={110} title={`Meter at the sensor: ${EXAMPLE.handheld} °F`} sub="A calibrated reference" tone="warn" show={ramp(local, 1.6, 2.2)} />
                    <Callout x={door.x} y={door.y} dx={-20} dy={-250} minY={110} title={`Screen: ${EXAMPLE.shown} °F`} sub="On setpoint, and no alarm" tone="sig" show={ramp(local, 0.8, 1.4)} />
                    <Note x={CHECK_NOTE_X} y={CHECK_NOTE_Y} maxWidth={1180} text="Example values. The two should agree; here the sensor has drifted." show={ramp(local, 2.6, 3.2)} />
                  </>
                );
              }}
            </Scene3D>
          ) : cur === 1 ? (
            <Scene3D shot={stuck} t={local}>
              {(api) => {
                const act = api.project(CTL.actuator);
                const door = api.project(CTL.door);
                return (
                  <>
                    <Callout x={door.x} y={door.y} dx={-10} dy={-170} minY={110} title={`Command: ${EXAMPLE.command}%`} sub="What the controller asked for" tone="a" show={ramp(local, 0.8, 1.4)} />
                    <Callout x={act.x} y={act.y} dx={250} dy={-170} minY={110} title={`Feedback: ${EXAMPLE.feedback}%`} sub="What the valve really did" tone="hot" show={ramp(local, 1.6, 2.2)} />
                    <Note x={CHECK_NOTE_X} y={CHECK_NOTE_Y} maxWidth={1180} text="Example values. A lasting gap means the device did not obey." show={ramp(local, 2.6, 3.2)} />
                  </>
                );
              }}
            </Scene3D>
          ) : cur === 2 ? (
            <Scene3D shot={term} t={local}>
              {(api) => {
                const tb = api.project(CTL.terminals);
                const lt = api.project(CTL.looseTerminal);
                return (
                  <>
                    <Callout x={tb.x} y={tb.y} dx={-40} dy={-190} minY={110} title="Every terminal is numbered" sub="The number matches the wiring diagram" show={ramp(local, 0.8, 1.4)} />
                    <Callout x={lt.x} y={lt.y} dx={170} dy={90} maxY={CHECK_NOTE_Y - 14} title="Tight, every one" sub="A loose one makes a reading jump" tone="warn" show={ramp(local, 1.8, 2.4)} />
                    <Note x={CHECK_NOTE_X} y={CHECK_NOTE_Y} maxWidth={1180} tone="hot" text="Work inside a panel: by site procedure, by qualified people." show={ramp(local, Math.max(2.4, (next - starts[2]) * 0.45), Math.max(3.0, (next - starts[2]) * 0.45 + 0.6))} />
                  </>
                );
              }}
            </Scene3D>
          ) : (
            <>
              <AbsoluteFill style={{background: `radial-gradient(120% 95% at 50% 18%, ${theme.st1}, ${theme.st2})`}} />
              <PointsList local={local} dur={next - starts[3]} />
            </>
          )}
        </AbsoluteFill>
      )}
      {intro ? <AbsoluteFill style={{background: `radial-gradient(120% 95% at 50% 18%, ${theme.st1}, ${theme.st2})`, opacity: fade}} /> : null}
      <AbsoluteFill style={{opacity: intro ? fade : ramp(t, starts[0] - 0.15, starts[0] + 0.25)}}>
        <CheckPanel items={CHECKS} current={cur} t={t} intro={intro} title="What a controls tech checks" backing={cur < 3} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
