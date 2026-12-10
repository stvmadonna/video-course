// Episode 13, "what a tech checks": the checklist on the left, and on the right the model or
// the graphic each check is about.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {CHECK_NOTE_X, CHECK_NOTE_Y, CHECK_RECT, checkProgress, CheckPanel} from '../../../src/components/controls/CheckPanel';
import {PriorityArray} from '../../../src/components/controls/PriorityArray';
import {ramp} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {boxAt, driveUnit, frameKey, unitShot} from '../../../src/three/shots';
import {CHECKS, PROTO, READ, STORY} from '../content';
import {MON, PDU} from './model';

export const Checks: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const starts = CHECKS.map((c) => clock.at(c.seg));
  const {intro, cur, local, next, fade} = checkProgress(starts, t, clock.dur);
  const device = unitShot('pdu', (s, tt) => {
    driveUnit(s, tt, {cut: 0});
    poseCamera(s.camera, [frameKey(s, 0, {box: PDU.box, rect: CHECK_RECT})], tt);
  });
  const hand = unitShot('mon', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: tt >= 1.4 ? ['hand'] : []});
    poseCamera(s.camera, [frameKey(s, 0, {box: boxAt([1.9, 1.5, -1.1], [1.35, 0.95, 0.5]), view: [0.2, 0.16, 1], rect: CHECK_RECT})], tt);
  });
  const comms = unitShot('mon', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: tt >= 1.4 ? ['comms'] : []});
    poseCamera(s.camera, [frameKey(s, 0, {box: MON.box, rect: CHECK_RECT})], tt);
  });
  return (
    <AbsoluteFill>
      {intro ? null : (
        <AbsoluteFill style={{opacity: fade}}>
          {cur === 0 ? (
            <Scene3D shot={device} t={local}>
              {(api) => {
                const dsp = api.project(PDU.display);
                return (
                  <>
                    <Callout x={dsp.x} y={dsp.y} dx={-30} dy={-200} minY={110} title={`On the device: ${READ.value}`} sub="Its own display" tone="b" show={ramp(local, 0.8, 1.4)} />
                    <div style={{position: 'absolute', left: 1330, top: 250, width: 500, padding: '14px 22px 18px', borderRadius: 12, background: theme.scr, border: `1.5px solid ${theme.rule}`, boxSizing: 'border-box', opacity: ramp(local, 1.6, 2.2)}}>
                      <div style={{font: `500 24px ${theme.fontBody}`, color: theme.mute}}>On the operator's screen</div>
                      <div style={{marginTop: 4, font: `700 60px/1.1 ${theme.fontHead}`, color: theme.scrt}}>{READ.value}</div>
                      <div style={{marginTop: 8, font: `600 ${type.small}px ${theme.fontHead}`, color: theme.ok, opacity: ramp(local, 2.4, 2.9)}}>✓ The two agree</div>
                    </div>
                    <Note x={CHECK_NOTE_X} y={CHECK_NOTE_Y} maxWidth={1180} tone="plain" text="Example values. If they differ, suspect the decoding before the meter." show={ramp(local, 3.0, 3.6)} />
                  </>
                );
              }}
            </Scene3D>
          ) : cur === 1 ? (
            <>
              <AbsoluteFill style={{background: `radial-gradient(120% 95% at 50% 18%, ${theme.st1}, ${theme.st2})`}} />
              <PriorityArray
                x={CHECK_RECT.x0 + 30}
                y={112}
                w={760}
                rowH={35}
                title="Read all sixteen slots"
                relinquishDefault="set per point"
                ring={STORY.operatorSlot}
                slots={{[STORY.operatorSlot]: {value: `${STORY.typed}%`, by: 'Operator · never released', colour: theme.warn, k: ramp(local, 0.9, 1.3)}, [STORY.programSlot]: {value: `${STORY.later}%`, by: 'Control program', colour: PROTO.bacnet}}}
                show={ramp(local, 0.1, 0.6)}
              />
              <Note x={1500} y={300} maxWidth={350} tone="warn" text="One forgotten override usually has company. Run the override report." show={ramp(local, 2.0, 2.6)} />
              <Note x={CHECK_NOTE_X} y={CHECK_NOTE_Y} maxWidth={1180} tone="hot" text="Releasing an override on a live system: by the site's procedure." show={ramp(local, 3.0, 3.6)} />
            </>
          ) : cur === 2 ? (
            <Scene3D shot={hand} t={local}>
              {(api) => {
                const st = api.project(MON.starter);
                const ctl = api.project(MON.controller);
                return (
                  <>
                    <Callout x={st.x} y={st.y} dx={110} dy={-220} minY={110} title="Switch left in Hand" sub="The pump runs, whatever is commanded" tone="warn" show={ramp(local, 1.5, 2.1)} />
                    <Callout x={ctl.x} y={ctl.y} dx={-60} dy={250} maxY={CHECK_NOTE_Y - 14} title="Controller's command" sub="No longer reaches the starter" tone="a" show={ramp(local, 2.4, 3.0)} />
                    <Note x={CHECK_NOTE_X} y={CHECK_NOTE_Y} maxWidth={1180} text="Whether the switch position shows on the screen varies by site." show={ramp(local, 3.4, 4.0)} />
                  </>
                );
              }}
            </Scene3D>
          ) : (
            <Scene3D shot={comms} t={local}>
              {(api) => {
                const net = api.project(MON.netSwitch);
                const scr = api.project(MON.screens);
                return (
                  <>
                    <Callout x={net.x} y={net.y} dx={60} dy={230} maxY={CHECK_NOTE_Y - 14} title="Link lost" sub="Nothing new reaches the server" tone="hot" show={ramp(local, 1.5, 2.1)} />
                    <Callout x={scr.x} y={scr.y} dx={60} dy={-210} minY={110} title="Values stop changing" sub="Does this raise an alarm?" tone="warn" show={ramp(local, 2.4, 3.0)} />
                    <Note x={CHECK_NOTE_X} y={CHECK_NOTE_Y} maxWidth={1180} tone="plain" text="A gateway can keep serving its last good number after the device behind it has died." show={ramp(local, 3.6, 4.2)} />
                  </>
                );
              }}
            </Scene3D>
          )}
        </AbsoluteFill>
      )}
      {intro ? <AbsoluteFill style={{background: `radial-gradient(120% 95% at 50% 18%, ${theme.st1}, ${theme.st2})`, opacity: fade}} /> : null}
      <AbsoluteFill style={{opacity: intro ? fade : ramp(t, starts[0] - 0.15, starts[0] + 0.25)}}>
        <CheckPanel items={CHECKS} current={cur} t={t} intro={intro} title="What a controls tech checks" backing={cur !== 1} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
