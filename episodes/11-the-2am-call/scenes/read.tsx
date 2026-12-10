// Episode 11, reading the system in order: the alarms by time, the trends (one unit, or the
// plant behind it), a walk to the unit, and a warning about single sensors and stale screens.
import React from 'react';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {CHECK_RECT, CheckScene, NOTE_Y, PANEL_W} from '../../../src/components/ops/CheckPanel';
import {Tick} from '../../../src/components/ops/DocCard';
import {partCentre} from '../../../src/explorer';
import {ramp, window_} from '../../../src/lib/ease';
import {flow, theme, type} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D, type SceneApi} from '../../../src/three/Scene3D';
import {driveUnit, frameKey, unitShot, type Rect} from '../../../src/three/shots';
import type {UnitState} from '../../../src/three/unit';
import {ALARMS, READ} from '../content';
import {AlarmList, Spark} from './parts';

type Api = SceneApi<UnitState>;
const part = (api: Api, name: string) => api.project(partCentre(api.state.gl.X, api.state.m, name));
const noteX = PANEL_W + 30;
const PX = CHECK_RECT.x0 + 30; // 700
const PANEL = 'rgba(13, 19, 26, 0.95)';

const CH_RECT: Rect = {x0: 1210, y0: 150, x1: 1870, y1: 600};
const chiller = unitShot('ch', (s, tt) => {
  driveUnit(s, tt, {cut: 1, states: ['head']});
  poseCamera(s.camera, [frameKey(s, 0, {rect: CH_RECT, zoom: 1.1})], tt);
});
const WALK_RECT: Rect = {x0: 1180, y0: 150, x1: 1860, y1: 770};
const crah = unitShot('crah', (s, tt) => {
  driveUnit(s, tt, {cut: 1, states: ['fan']});
  poseCamera(s.camera, [frameKey(s, 0, {rect: WALK_RECT}), frameKey(s, 3.4, {rect: WALK_RECT, zoom: 1.22, move: 2.2})], tt);
});

const inlet = (u: number) => (u < 0.5 ? 0.24 + 0.84 * u : 0.66 + 0.06 * (1 - Math.exp(-(u - 0.5) * 9)) + 0.012 * Math.sin(u * 40));
const flat = (u: number) => 0.42 + 0.012 * Math.sin(u * 31) + 0.008 * Math.sin(u * 77);
const climbing = (u: number) => 0.3 + 0.5 * u + 0.012 * Math.sin(u * 31);

// ---------- s14 to s18 ----------
export const ReadInOrder: React.FC<SceneProps> = ({clock}) => {
  const len = (id: string) => clock.end(id) - clock.at(id);
  const d16 = len('s16');
  const d18 = len('s18');
  const tUp = d16 * 0.6;
  const tLink = d18 * 0.64;
  const mon = unitShot('mon', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: tt < tLink ? ['sensor'] : ['comms']});
    poseCamera(s.camera, [frameKey(s, 0, {rect: CHECK_RECT})], tt);
  });
  return (
    <CheckScene
      clock={clock}
      title="Read it in order"
      items={READ}
      picture={(cur, local) =>
        cur === 0 ? (
          <>
            <AlarmList x={PX} y={146} w={1120} alarms={ALARMS} shown={4 * ramp(local, 0.4, 2.4)} ring={ramp(local, 2.9, 3.4)} dimRest={ramp(local, 5.0, 5.5)} show={ramp(local, 0.1, 0.5)} />
            <div style={{position: 'absolute', left: PX + 24, top: 612, font: `600 ${type.body}px/1.2 ${theme.fontHead}`, color: theme.mute, opacity: ramp(local, 5.0, 5.5)}}>Everything after it: consequences.</div>
            <Note x={noteX} y={NOTE_Y} maxWidth={1180} text="Sort by time. The order is the story." show={ramp(local, 3.6, 4.2)} />
          </>
        ) : cur === 1 ? (
          local < tUp ? (
            <>
              <Spark x={PX} y={146} w={545} h={340} title="Chilled water supply" value={flat} k={ramp(local, 0.8, 3.4)} colour={flow.cold} tag={{text: 'flat', colour: theme.ok, show: ramp(local, 3.4, 3.8)}} show={window_(local, 0.2, tUp, 0.4, 0.25)} />
              <Spark x={PX + 575} y={146} w={545} h={340} title="Hall 1 inlet" value={inlet} k={ramp(local, 0.8, 3.4)} limit={{at: 0.92, label: 'site limit'}} tag={{text: 'up, then level', colour: theme.warn, show: ramp(local, 3.4, 3.8)}} show={window_(local, 0.4, tUp, 0.4, 0.25)} />
              <div style={{position: 'absolute', left: PX, top: 524, width: 1120, font: `600 ${type.body + 2}px/1.2 ${theme.fontHead}`, color: theme.ink, opacity: window_(local, 3.9, tUp, 0.4, 0.25)}}>
                Supply flat: <span style={{color: theme.ok}}>the plant is fine. This is one unit.</span>
              </div>
            </>
          ) : (
            <Scene3D shot={chiller} t={local - tUp}>
              {(api) => {
                const cond = part(api, 'Condenser');
                return (
                  <>
                    <Spark x={PX} y={146} w={480} h={340} title="If the supply climbs" value={climbing} k={ramp(local, tUp + 0.3, tUp + 2.4)} colour="#ef4444" example={false} tag={{text: 'climbing', colour: theme.hot, show: ramp(local, tUp + 1.4, tUp + 1.8)}} show={ramp(local, tUp, tUp + 0.4)} />
                    <Callout x={cond.x} y={cond.y} dx={-60} dy={230} maxY={NOTE_Y - 14} title="Look upstream: a chiller" sub="Here, tripped on high pressure" tone="hot" show={ramp(local, tUp + 1.2, tUp + 1.8)} />
                    <div style={{position: 'absolute', left: PX, top: 524, width: 500, font: `600 ${type.body}px/1.2 ${theme.fontHead}`, color: theme.ink, opacity: ramp(local, tUp + 0.8, tUp + 1.3)}}>
                      Supply climbing too: <span style={{color: theme.hot}}>the plant, not one unit.</span>
                    </div>
                  </>
                );
              }}
            </Scene3D>
          )
        ) : cur === 2 ? (
          <Scene3D shot={crah} t={local}>
            {(api) => {
              const ctl = part(api, 'Controller');
              return (
                <>
                  <Callout x={ctl.x} y={ctl.y} dx={-120} dy={-230} minY={110} title="On the unit: fan 2 fault" sub="Read at the unit's own display" tone="sig" show={ramp(local, 3.6, 4.2)} />
                  <div style={{position: 'absolute', left: PX - 10, top: 470, width: 470, boxSizing: 'border-box', borderRadius: 14, background: PANEL, border: `1.5px solid ${theme.rule}`, padding: '14px 20px 18px', opacity: ramp(local, 5.4, 5.9)}}>
                    <div style={{font: `600 ${type.small}px ${theme.fontHead}`, letterSpacing: '0.08em', textTransform: 'uppercase', color: theme.mute}}>Control room screen</div>
                    <div style={{marginTop: 8, font: `600 ${type.label}px/1.2 ${theme.fontHead}`, color: theme.warn}}>CRAH 3: airflow low</div>
                  </div>
                  <div style={{position: 'absolute', left: PX - 10, top: 596, display: 'flex', alignItems: 'center', gap: 12, font: `700 ${type.label}px ${theme.fontHead}`, color: theme.ok, opacity: ramp(local, 6.6, 7.0)}}>
                    <Tick size={36} k={ramp(local, 6.6, 7.1)} colour={theme.ok} weight={4.5} />
                    Same story
                  </div>
                  <Note x={noteX} y={NOTE_Y} maxWidth={1180} text="If the unit and the screen disagree, that is a finding in itself." show={ramp(local, 7.6, 8.2)} />
                </>
              );
            }}
          </Scene3D>
        ) : (
          <Scene3D shot={mon} t={local}>
            {(api) => {
              const sen = part(api, 'Sensors');
              const net = part(api, 'Network');
              const ws = part(api, 'Operator workstation');
              return (
                <>
                  <Callout x={sen.x} y={sen.y} dx={-40} dy={-230} minY={110} title="One sensor disagrees" sub="Check its neighbours, or a handheld meter" tone="warn" show={window_(local, 1.4, tLink)} />
                  <Callout x={net.x} y={net.y} dx={-60} dy={-230} minY={110} title="Link lost" tone="hot" show={ramp(local, tLink + 0.5, tLink + 1.1)} />
                  <Callout x={ws.x} y={ws.y} dx={180} dy={220} maxY={NOTE_Y - 14} title="Nothing moving: check the link" tone="warn" show={ramp(local, tLink + 1.3, tLink + 1.9)} />
                  <Note x={noteX} y={NOTE_Y} maxWidth={1180} text="A reading that stands alone is a question, not an answer." show={window_(local, 4.4, tLink)} />
                  <Note x={noteX} y={NOTE_Y} maxWidth={1180} text="A calm screen is only good news if the data is fresh." show={ramp(local, tLink + 2.2, tLink + 2.8)} />
                </>
              );
            }}
          </Scene3D>
        )
      }
    />
  );
};
