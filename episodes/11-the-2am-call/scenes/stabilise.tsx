// Episode 11, stabilise before diagnosing: a fan has failed in one air handler, its neighbours
// speed up and carry the hall, planned work on what is left stops, and the temperature trend
// says whether there is time to think.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Badge} from '../../../src/components/Badge';
import {Callout, Note, TypicalTag} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {UnitCounter, type UnitMark} from '../../../src/components/ops/UnitCounter';
import {partCentre} from '../../../src/explorer';
import {easeOut, lerp, ramp, window_} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';
import {poseCamera, type CamKey} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {driveUnit, frameKey, siteShot, unitShot, type Rect} from '../../../src/three/shots';
import {poseSite, NORMAL_LINKS} from '../../../src/three/site';
import {AT, FAILED} from '../content';
import {LogLine, Spark, Stages} from './parts';

const GALLERY: CamKey[] = [
  {t: 0, pos: [36, 23, 25], target: [14.5, 1, 0.5], shift: [250, -40]},
  {t: 44, pos: [33.5, 20.5, 22.5], target: [14.5, 1, 0.5], shift: [250, -40], move: 44},
];
const site = siteShot((s, tt) => {
  poseSite(s, tt, {links: NORMAL_LINKS, cooling: true, gens: [false, false], show: {power: false, cool: true, rej: false}, flowScale: 0.6});
  poseCamera(s.camera, GALLERY, tt);
});
const UNIT_RECT: Rect = {x0: 720, y0: 170, x1: 1860, y1: 850};
const unit = unitShot('crah', (s, tt) => {
  driveUnit(s, tt, {cut: 1, states: ['fan']});
  poseCamera(s.camera, [frameKey(s, 0, {rect: UNIT_RECT})], tt);
});
const LX = 60;
const LW = 570;
const PANEL = 'rgba(13, 19, 26, 0.95)';

// ---------- s09 to s13 ----------
export const Stabilise: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const at_ = (id: string, k: number) => lerp(at(id), clock.end(id), k);
  const t10 = at('s10');
  const t11 = at('s11');
  const t12 = at('s12');
  const t13 = at('s13');
  const onUnit = t >= t10 && t < t11;
  const siteShow = t < t10 ? 1 - ramp(t, t10 - 0.3, t10) : ramp(t, t11, t11 + 0.3);
  const unitShow = Math.min(ramp(t, t10, t10 + 0.3), 1 - ramp(t, t11 - 0.3, t11));
  const tFail = t11 + 0.6;
  const failed = t >= tFail;
  const units: UnitMark[] = AT.crah.map((_, i) => (failed ? (i === FAILED ? 'fail' : 'need') : i === 0 ? 'spare' : 'need'));
  const tPause = at_('s12', 0.36);
  const paused = easeOut(ramp(t, tPause, tPause + 0.45));
  const tHold = at_('s13', 0.62);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(120% 95% at 60% 30%, ${theme.st1}, ${theme.st2})`}} />
      {onUnit ? (
        <AbsoluteFill style={{opacity: unitShow}}>
          <Scene3D shot={unit} t={t - t10} backdrop={false}>
            {(api) => {
              const fans = api.project(partCentre(api.state.gl.X, api.state.m, 'EC fans'));
              const coil = api.project(partCentre(api.state.gl.X, api.state.m, 'Chilled water coil'));
              return (
                <>
                  <Callout x={fans.x} y={fans.y} dx={250} dy={130} maxY={860} title="One fan failed" sub="Its air stream is gone" tone="hot" show={ramp(t, t10 + 2.2, t10 + 2.8)} />
                  <Callout x={coil.x} y={coil.y} dx={230} dy={-170} minY={170} title="Coil and water: normal" tone="ok" show={ramp(t, t10 + 4.6, t10 + 5.2)} />
                </>
              );
            }}
          </Scene3D>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{opacity: siteShow}}>
          <Scene3D shot={site} t={t} backdrop={false}>
            {(api) => {
              const bad = api.project(AT.crah[FAILED]);
              const nb = api.project(AT.crah[FAILED + 1]);
              return (
                <>
                  {AT.crah.map((p, i) => {
                    const q = api.project(p);
                    const mark = units[i];
                    return <Badge key={i} x={q.x} y={q.y} n={mark === 'fail' ? '×' : mark === 'spare' ? '+1' : 'N'} colour={mark === 'fail' ? '#dc2626' : mark === 'spare' ? '#16a34a' : '#3b82f6'} active={mark === 'fail'} lift={42} show={ramp(t, t11 + 0.3 + i * 0.05, t11 + 0.6 + i * 0.05)} />;
                  })}
                  <Callout x={bad.x} y={bad.y - 46} dx={150} dy={-150} minY={170} title="CRAH 3: one fan failed" tone="hot" show={window_(t, tFail + 0.3, t13)} />
                  <Callout x={nb.x} y={nb.y - 46} dx={330} dy={40} title="Neighbours speed up" sub="They carry the heat" tone="a" show={window_(t, at_('s11', 0.34), t13)} />
                </>
              );
            }}
          </Scene3D>
        </AbsoluteFill>
      )}

      <Stages x={LX} y={98} lit={0} size={34} show={ramp(t, 0.4, 1.0)} />

      {/* s10: what matters first */}
      <Note x={LX} y={196} maxWidth={LW} tone="plain" text="Inside CRAH 3" show={window_(t, t10 + 0.5, t11)} />
      <div style={{position: 'absolute', left: LX, top: 286, width: LW, opacity: window_(t, at_('s10', 0.5), t11)}}>
        <div style={{font: `600 ${type.body}px/1.2 ${theme.fontHead}`, color: theme.mute}}>
          Not yet: <span style={{textDecoration: 'line-through'}}>why did it fail?</span>
        </div>
        <div style={{marginTop: 18, font: `700 ${type.h3 - 4}px/1.15 ${theme.fontHead}`, color: theme.ink, opacity: ramp(t, at_('s10', 0.7), at_('s10', 0.78))}}>
          First: is the hall <span style={{color: theme.ok}}>still being cooled?</span>
        </div>
      </div>

      {/* s11: the count */}
      <div style={{position: 'absolute', left: LX, top: 500, display: 'flex', alignItems: 'center', padding: '8px 16px 10px', borderRadius: 10, background: PANEL, border: `1.5px solid ${theme.a}`, font: `600 ${type.small + 2}px ${theme.fontHead}`, color: theme.ink, opacity: window_(t, at_('s11', 0.42), t13)}}>
        Neighbours' fan speed: 65% → 78%
        <TypicalTag text="example" />
      </div>
      <UnitCounter x={LX} y={590} title="CRAHs" units={units} need={5} sub={failed ? 'Five carrying. No spare.' : 'Five needed, one spare'} show={ramp(t, t11 + 0.2, t11 + 0.7)} />

      {/* s12: protect what is left */}
      <div style={{position: 'absolute', left: LX, top: 186, width: LW, height: 136, boxSizing: 'border-box', borderRadius: 14, background: PANEL, border: `1.5px solid ${paused > 0 ? theme.warn : theme.rule}`, opacity: window_(t, t12 + 0.3, t13)}}>
        <div style={{position: 'absolute', left: 22, top: 14, font: `600 ${type.small}px ${theme.fontHead}`, letterSpacing: '0.08em', textTransform: 'uppercase', color: theme.mute}}>
          Planned tonight
        </div>
        <div style={{position: 'absolute', left: 22, top: 62, font: `700 ${type.body + 2}px ${theme.fontHead}`, color: paused > 0 ? theme.mute : theme.ink}}>
          Filter change, CRAH 5
          <TypicalTag text="example" />
        </div>
        {paused > 0 ? <div style={{position: 'absolute', right: 16, top: 8, padding: '2px 14px 4px', borderRadius: 10, border: `4px solid ${theme.warn}`, background: 'rgba(13, 19, 26, 0.92)', color: theme.warn, font: `800 ${type.label}px ${theme.fontHead}`, letterSpacing: '0.08em', opacity: paused, transform: `rotate(-6deg) scale(${1.5 - 0.5 * paused})`}}>PAUSED</div> : null}
      </div>
      <Note x={LX} y={346} maxWidth={LW} tone="hot" text="No resets or restarts just to see what happens." show={window_(t, at_('s12', 0.62), t13)} />

      {/* s13: the clock again */}
      <Spark x={LX} y={176} w={LW} h={300} title="Hall 1 inlet" value={(u) => (u < 0.5 ? 0.24 + 0.84 * u : 0.66 + 0.06 * (1 - Math.exp(-(u - 0.5) * 9)) + 0.012 * Math.sin(u * 40))} k={ramp(t, t13 + 0.6, at_('s13', 0.7))} limit={{at: 0.92, label: 'site limit'}} reading="79°F (26°C)" tag={{text: 'holding', colour: theme.ok, show: ramp(t, tHold, tHold + 0.4)}} show={ramp(t, t13, t13 + 0.5)} />
      <LogLine x={LX} y={500} text="02:06  stable: five units carrying" show={ramp(t, tHold + 0.5, tHold + 1.0)} />
    </AbsoluteFill>
  );
};
