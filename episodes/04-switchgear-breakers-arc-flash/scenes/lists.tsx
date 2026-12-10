// Episode 4, the two list scenes: safe work in order (principles, not a procedure), and the
// four things a technician checks on switchgear.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {Dark, listState, type Api} from '../../../src/components/power/kit';
import {LIST_RECT, ListPanel, NOTE_X, NOTE_Y, PANEL_W} from '../../../src/components/power/ListPanel';
import {ramp} from '../../../src/lib/ease';
import {theme} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {boxAt, driveUnit, frameKey, unitShot} from '../../../src/three/shots';
import {CHECKS, STEPS} from '../content';
import {LiveDeadLive, LockAndTag} from '../Graphics';
import {FRONT, LV, RACK_BOX, SIDE_L} from './lineup';

// ---------- s19 to s24: safe work, in order ----------
export const SafeWork: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const {intro, cur, local, fade} = listState(clock, STEPS.map((c) => c.seg), true);
  const plan = unitShot('lv', (s, tt) => {
    driveUnit(s, tt, {cut: 0});
    poseCamera(s.camera, [frameKey(s, 0, {view: FRONT, rect: LIST_RECT})], tt);
  });
  const open = unitShot('lv', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: tt >= 1.3 ? ['rack'] : []});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.95, 0.35, 1], box: RACK_BOX, rect: LIST_RECT})], tt);
  });
  const lock = unitShot('lv', (s, tt) => {
    driveUnit(s, tt, {cut: 0, states: ['rack']});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.7, 0.25, 1], box: boxAt([-0.3, 1.46, 1.2], [0.6, 0.45, 0.45]), rect: LIST_RECT, zoom: 0.9})], tt);
  });
  const work = unitShot('lv', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['rack']});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.95, 0.35, 1], box: RACK_BOX, rect: LIST_RECT})], tt);
  });
  const up = (a: number) => ramp(local, a, a + 0.5);
  const segLen = (id: string) => clock.end(id) - clock.at(id);
  return (
    <AbsoluteFill>
      {intro ? null : (
        <AbsoluteFill style={{opacity: fade}}>
          {cur === 0 ? (
            <Scene3D shot={plan} t={local}>
              {(api: Api) => {
                const main = api.project(LV.mainFace);
                const tie = api.project(LV.tie);
                return (
                  <>
                    <Callout minY={110} maxY={NOTE_Y - 14} x={main.x} y={main.y} dx={-40} dy={300} title="Main breaker" sub="One way in" tone="warn" show={up(0.5)} />
                    <Callout minY={110} x={tie.x} y={tie.y} dx={300} dy={-170} title="Tie breaker" sub="Another way in" tone="warn" show={up(1.1)} />
                    <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="Sources include ties, generators, a UPS feeding back, and control power." show={up(1.8)} />
                  </>
                );
              }}
            </Scene3D>
          ) : cur === 1 ? (
            <Scene3D shot={open} t={local}>
              {(api: Api) => {
                const out = api.project(LV.racked);
                const bus = api.project(LV.stabs);
                return (
                  <>
                    <Callout minY={110} maxY={NOTE_Y - 14} x={out.x} y={out.y} dx={150} dy={190} title="Open, then racked out" sub="A gap you can see" tone="ok" show={up(1.6)} />
                    <Callout minY={110} x={bus.x} y={bus.y} dx={300} dy={-250} title="The bus behind it" sub="Still live" tone="hot" show={up(2.3)} />
                  </>
                );
              }}
            </Scene3D>
          ) : cur === 2 ? (
            <Scene3D shot={lock} t={local}>
              {(api: Api) => {
                const tag = api.project([-0.28, 1.46, 1.47]);
                return <Callout minY={110} x={tag.x} y={tag.y} dx={300} dy={-210} title="Lock and tag on the breaker" sub="It stays out until they come off" tone="hot" show={up(0.5)} />;
              }}
            </Scene3D>
          ) : cur === 3 ? (
            <>
              <Dark />
              <LiveDeadLive x={PANEL_W + 90} y={250} w={1920 - PANEL_W - 150} step={ramp(local, 0.6, 1.0) + ramp(local, segLen('s23') * 0.32, segLen('s23') * 0.32 + 0.4) + ramp(local, segLen('s23') * 0.75, segLen('s23') * 0.75 + 0.4)} show={up(0.2)} />
              <Note x={NOTE_X} y={620} maxWidth={1150} tone="hot" text="Switched off is not proven dead. The test is the proof." show={up(segLen('s23') * 0.5)} />
            </>
          ) : (
            <Scene3D shot={work} t={local}>
              {(api: Api) => {
                const out = api.project(LV.racked);
                return (
                  <>
                    <Callout minY={110} x={out.x} y={out.y} dx={170} dy={-290} title="Proven dead, locked and tagged" sub="Now the work can start" tone="ok" show={up(0.5)} />
                    <Note x={NOTE_X} y={NOTE_Y - 64} maxWidth={1150} text="Principles only. The site's written procedure has the exact steps." show={up(segLen('s24') * 0.3)} />
                    <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} tone="hot" text="The label on the gear and the site's qualified person rules govern." show={up(segLen('s24') * 0.5)} />
                  </>
                );
              }}
            </Scene3D>
          )}
        </AbsoluteFill>
      )}
      {!intro && cur === 2 ? <LockAndTag x={NOTE_X} y={640} show={ramp(local, 1.0, 1.5) * fade} /> : null}
      <AbsoluteFill style={{opacity: ramp(t, 0.1, 0.5)}}>
        <ListPanel title="Safe work, in order" items={STEPS} current={cur} t={t} intro={intro} accent={theme.ok} stagger={0.9} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- s25 to s29: what a tech checks ----------
export const Checks: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const {intro, cur, local, fade} = listState(clock, CHECKS.map((c) => c.seg), true);
  const lug = unitShot('lv', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['lug']});
    poseCamera(s.camera, [frameKey(s, 0, {view: SIDE_L, rect: LIST_RECT, zoom: 1.1})], tt);
  });
  const faces = unitShot('lv', (s, tt) => {
    driveUnit(s, tt, {cut: 0});
    poseCamera(s.camera, [frameKey(s, 0, {view: FRONT, rect: LIST_RECT})], tt);
  });
  const trip = unitShot('lv', (s, tt) => {
    driveUnit(s, tt, {cut: 0});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.25, 0.12, 1], box: boxAt([-0.38, 1.46, 0.9], [0.55, 0.36, 0.05]), rect: LIST_RECT, zoom: 0.7})], tt);
  });
  const label = unitShot('lv', (s, tt) => {
    driveUnit(s, tt, {cut: 0});
    poseCamera(s.camera, [frameKey(s, 0, {view: [0.3, 0.12, 1], box: boxAt([-1.0, 1.75, 0.9], [0.7, 0.5, 0.05]), rect: LIST_RECT, zoom: 0.9})], tt);
  });
  const up = (a: number) => ramp(local, a, a + 0.5);
  return (
    <AbsoluteFill>
      {intro ? null : (
        <AbsoluteFill style={{opacity: fade}}>
          {cur === 0 ? (
            <Scene3D shot={lug} t={local}>
              {(api: Api) => {
                const hot = api.project(LV.lug);
                const twin = api.project([-0.38, 0.82, -0.56]);
                return (
                  <>
                    <Callout minY={110} x={hot.x} y={hot.y} dx={300} dy={-210} title="One lug running hot" sub="Loose, so it has resistance" tone="hot" show={up(0.5)} />
                    <Callout minY={110} maxY={NOTE_Y - 14} x={twin.x} y={twin.y} dx={330} dy={90} title="Its twins" sub="Same load, cooler" tone="a" show={up(1.3)} />
                    <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="Typical guidance: scan with the gear carrying 40% load or more." show={up(2.2)} />
                  </>
                );
              }}
            </Scene3D>
          ) : cur === 1 ? (
            <Scene3D shot={faces} t={local}>
              {(api: Api) => {
                const a = api.project(LV.upsDoor);
                const b = api.project([1.14, 0.94, 0.93]);
                return (
                  <>
                    <Callout minY={110} x={a.x} y={a.y} dx={-60} dy={-310} title="Last operated?" tone="warn" show={up(0.5)} />
                    <Callout minY={110} maxY={NOTE_Y - 14} x={b.x} y={b.y} dx={120} dy={210} title="Last trip tested?" tone="warn" show={up(1.1)} />
                    <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="Typical: operated every year, trip tested every 3 to 5 years." show={up(1.8)} />
                  </>
                );
              }}
            </Scene3D>
          ) : cur === 2 ? (
            <Scene3D shot={trip} t={local}>
              {(api: Api) => {
                const tu = api.project([-0.38, 1.5, 0.93]);
                return (
                  <>
                    <Callout minY={110} x={tu.x} y={tu.y} dx={330} dy={-190} title="Trip unit settings" sub="How long it waits, at each level of current" tone="warn" show={up(0.5)} />
                    <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="They have to match the coordination study. The labels are built on the same settings." show={up(1.4)} />
                  </>
                );
              }}
            </Scene3D>
          ) : (
            <Scene3D shot={label} t={local}>
              {(api: Api) => {
                const lb = api.project(LV.label);
                return (
                  <>
                    <Callout minY={110} x={lb.x} y={lb.y} dx={330} dy={-150} title="Arc flash label" sub="Read it before the door opens" tone="hot" show={up(0.5)} />
                    <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="Typical: the study is reviewed at least every 5 years, and after any change." show={up(1.6)} />
                  </>
                );
              }}
            </Scene3D>
          )}
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{opacity: ramp(t, 0.1, 0.5)}}>
        <ListPanel title="What a tech checks" items={CHECKS} current={cur} t={t} intro={intro} stagger={0.35} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
