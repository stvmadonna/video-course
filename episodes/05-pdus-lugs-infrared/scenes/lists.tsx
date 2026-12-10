// Episode 5, what a tech checks: scans against twins, torque marks, panel schedules against
// labels, and phase balance and branch loading.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {ThermalLayer} from '../../../src/components/power/Infrared';
import {Dark, listState, type Api} from '../../../src/components/power/kit';
import {LIST_RECT, ListPanel, NOTE_X, NOTE_Y} from '../../../src/components/power/ListPanel';
import {ramp} from '../../../src/lib/ease';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {driveUnit, frameKey, unitShot} from '../../../src/three/shots';
import {CHECKS} from '../content';
import {TorqueMark} from '../Graphics';
import {tapSpots} from './heat';
import {PDU, PDU_VIEW, TAPS_BOX} from './path';

// ---------- s23 to s27: what a tech checks ----------
export const Checks: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const {intro, cur, local, fade} = listState(clock, CHECKS.map((c) => c.seg), true);
  const scan = unitShot('pdu', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['tap']});
    poseCamera(s.camera, [frameKey(s, 0, {box: TAPS_BOX, view: [0.3, 0.2, 1], rect: LIST_RECT})], tt);
  });
  const label = unitShot('pdu', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: tt >= 1.2 ? ['label'] : []});
    poseCamera(s.camera, [frameKey(s, 0, {box: TAPS_BOX, view: [0.3, 0.2, 1], rect: LIST_RECT})], tt);
  });
  const load = unitShot('pdu', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['ovl']});
    poseCamera(s.camera, [frameKey(s, 0, {view: PDU_VIEW, rect: LIST_RECT, zoom: 1.08})], tt);
  });
  const up = (a: number) => ramp(local, a, a + 0.5);
  const len = (id: string) => clock.end(id) - clock.at(id);
  return (
    <AbsoluteFill>
      {intro ? null : (
        <AbsoluteFill style={{opacity: fade}}>
          {cur === 0 ? (
            <Scene3D shot={scan} t={local}>
              {(api: Api) => {
                const twin = api.project(PDU.taps[0]);
                const ir = ramp(local, 0.5, 1.2);
                return (
                  <>
                    <ThermalLayer rect={LIST_RECT} show={ir} spots={tapSpots(api, ir, 'The odd one out')} />
                    <Callout minY={110} maxY={NOTE_Y - 14} x={twin.x} y={twin.y} dx={-40} dy={250} title="Its twins" sub="The comparison that matters" tone="a" show={up(1.6)} />
                    <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="After the repair, the same connection is scanned again, under load." show={up(len('s24') * 0.55)} />
                  </>
                );
              }}
            </Scene3D>
          ) : cur === 1 ? (
            <>
              <Dark />
              <TorqueMark x={NOTE_X} y={190} w={1150} moved={ramp(local, len('s25') * 0.5, len('s25') * 0.5 + 0.8)} show={up(0.2)} />
              <Note x={NOTE_X} y={610} maxWidth={1150} text="Put on when the joint is tightened to the maker's torque. Read on every round." show={up(1.2)} />
            </>
          ) : cur === 2 ? (
            <Scene3D shot={label} t={local}>
              {(api: Api) => {
                const tap = api.project(PDU.taps[2]);
                const rack = api.project(PDU.racks[2]);
                return (
                  <>
                    <Callout minY={110} x={tap.x} y={tap.y} dx={-330} dy={-110} title="The wrong breaker, opened" sub="The label said it was a spare" tone="hot" show={up(1.4)} />
                    <Callout minY={110} maxY={NOTE_Y - 14} x={rack.x} y={rack.y} dx={-360} dy={130} title="This rack's feed: dead" tone="hot" show={up(2.2)} />
                    <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="A second person confirms each breaker before it is touched." show={up(len('s26') * 0.6)} />
                  </>
                );
              }}
            </Scene3D>
          ) : (
            <Scene3D shot={load} t={local}>
              {(api: Api) => {
                const tap = api.project(PDU.taps[0]);
                const scr = api.project(PDU.screen);
                return (
                  <>
                    <Callout minY={110} x={tap.x} y={tap.y} dx={170} dy={-110} title="A branch over its share" sub="It would trip on failover" tone="hot" show={up(0.5)} />
                    <Callout minY={110} maxY={NOTE_Y - 14} x={scr.x} y={scr.y} dx={60} dy={330} title="PDU display" sub="Amps on each phase" tone="ok" show={up(1.2)} />
                    <Note x={NOTE_X} y={NOTE_Y} maxWidth={1150} text="Typical: a branch alarm at 40% of the breaker, not only at 80%." show={up(1.9)} />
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
