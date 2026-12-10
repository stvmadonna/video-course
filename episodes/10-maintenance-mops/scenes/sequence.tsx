// Episode 10, a MOP in motion: a UPS goes into maintenance bypass for service and comes back.
// Three things move together: the timeline on top (its lane says what stands behind side A's
// load), the procedure page on the left (steps tick), and the equipment on the right.
//
// The step order is a simplified outline and the frame says so. The lockout step shows the idea
// only: site procedures, equipment labels and qualified-person rules govern.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note, TypicalTag} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {DocCard, ExpectLine} from '../../../src/components/ops/DocCard';
import {StepTimeline} from '../../../src/components/ops/StepTimeline';
import {partCentre} from '../../../src/explorer';
import {clamp, lerp, ramp, sweep, window_} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D, type SceneApi} from '../../../src/three/Scene3D';
import {boxAt, driveUnit, frameKey, unitShot, type Rect} from '../../../src/three/shots';
import type {UnitState} from '../../../src/three/unit';
import {MOP_KIND, MOP_TAG, MOP_TITLE, RUN, RUN_BEFORE, STEPS} from '../content';

type Api = SceneApi<UnitState>;
const part = (api: Api, name: string) => api.project(partCentre(api.state.gl.X, api.state.m, name));

const VIEW: [number, number, number] = [0.45, 0.28, 1];
const PIC: Rect = {x0: 850, y0: 326, x1: 1885, y1: 738};
/** The switchgear is tall: keep its top clear of the timeline. */
const GEAR: Rect = {x0: 850, y0: 356, x1: 1885, y1: 738};
const PIC_TOP = 318;
const PIC_BOTTOM = 742;
const EXPECT_Y = 752;
const NOTE_Y = 808;

// ---------- s18 to s25 ----------
export const Sequence: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const at_ = (id: string, k: number) => lerp(at(id), clock.end(id), k);
  const t19 = at('s19');
  const t20 = at('s20');
  const t21 = at('s21');
  const t22 = at('s22');
  const t23 = at('s23');
  const t24 = at('s24');
  const t25 = at('s25');
  // when the equipment changes state
  const tStatic = at_('s21', 0.3);
  const tMaint = at_('s22', 0.22);
  const tStatic2 = at_('s24', 0.72);
  const tNormal = at_('s25', 0.2);
  // when each row of the page becomes the current one, and when it is ticked
  const rowAt = [t20, t21, t22, at_('s22', 0.5), t23, t24, at_('s24', 0.32), at_('s24', 0.66), t25];
  const rowDone = [at_('s20', 0.72), at_('s21', 0.76), at_('s22', 0.42), at_('s22', 0.86), at_('s23', 0.84), at_('s24', 0.25), at_('s24', 0.6), at_('s24', 0.93), at_('s25', 0.55)];
  let active = -1;
  rowAt.forEach((tt, i) => {
    if (t >= tt) active = i;
  });
  const done = rowDone.reduce((n, tt) => n + ramp(t, tt, tt + 0.35), 0);
  // when each event on the timeline becomes the current one
  const eventAt = [t20, t21, t22, t23, t24, rowAt[6], t25];
  const now = -1 + eventAt.reduce((n, tt) => n + ramp(t, tt - 0.5, tt), 0) + 0.9 * ramp(t, tNormal, tNormal + 1.6);

  const ups = unitShot('ups', (s, tt) => {
    driveUnit(s, tt, {cut: sweep(tt, 0.2, 1.2), states: tt < tStatic ? [] : tt < tMaint ? ['sbyp'] : tt < tStatic2 ? ['mbyp'] : tt < tNormal ? ['sbyp'] : []});
    poseCamera(s.camera, [frameKey(s, 0, {view: VIEW, rect: PIC, zoom: 1.16})], tt);
  });
  const tPush = at_('s23', 0.34) - t23;
  const gear = unitShot('lv', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['rack']});
    const c = partCentre(s.gl.X, s.m, 'Draw-out mechanism');
    poseCamera(s.camera, [frameKey(s, 0, {rect: GEAR, zoom: 1.12}), frameKey(s, tPush + 1.6, {rect: GEAR, box: boxAt([c.x, c.y, c.z], [1.3, 1.0, 0.6]), move: 1.6})], tt);
  });
  const onGear = t >= t23 && t < t24;
  const upsShow = t < t23 ? 1 - ramp(t, t23 - 0.3, t23) : ramp(t, t24, t24 + 0.3);
  const gearShow = Math.min(ramp(t, t23, t23 + 0.3), 1 - ramp(t, t24 - 0.3, t24));
  const cur = active >= 0 ? STEPS[active] : null;
  const expect = cur && cur.kind !== 'field' ? cur.expect : undefined;
  const expectShow = active >= 0 ? Math.min(ramp(t, rowAt[active] + 0.2, rowAt[active] + 0.6), active + 1 < rowAt.length ? 1 - ramp(t, rowAt[active + 1] - 0.25, rowAt[active + 1]) : 1) : 0;
  const co = {minY: PIC_TOP, maxY: PIC_BOTTOM};
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(120% 95% at 62% 50%, ${theme.st1}, ${theme.st2})`}} />
      {onGear ? (
        <AbsoluteFill style={{opacity: gearShow}}>
          <Scene3D shot={gear} t={t - t23} backdrop={false}>
            {(api) => {
              const draw = part(api, 'Draw-out mechanism');
              return (
                <>
                  <Callout x={draw.x} y={draw.y} dx={-70} dy={-170} {...co} title="Racked out" sub="A gap you can see" tone="warn" show={ramp(t, t23 + 0.8, t23 + 1.4)} />
                  <Callout x={draw.x + 16} y={draw.y + 12} dx={300} dy={120} {...co} title="Lock and tag" sub="Then test for dead" tone="hot" show={ramp(t, t23 + tPush + 1.8, t23 + tPush + 2.4)} />
                </>
              );
            }}
          </Scene3D>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{opacity: upsShow}}>
          <Scene3D shot={ups} t={t} backdrop={false}>
            {(api) => {
              const disp = part(api, 'Controller and display');
              const sbs = part(api, 'Static bypass switch');
              const mb = part(api, 'Maintenance bypass');
              const inv = part(api, 'Inverter');
              const batt = part(api, 'Battery string');
              return (
                <>
                  <Callout x={disp.x} y={disp.y} dx={80} dy={-170} {...co} title="UPS A: on inverter" tone="sig" show={window_(t, 1.3, tStatic)} />
                  <Callout x={batt.x} y={batt.y} dx={-30} dy={190} {...co} title="Battery behind the load" tone="batt" show={window_(t, t19 + 0.6, tStatic)} />
                  <Callout x={sbs.x} y={sbs.y} dx={-40} dy={200} {...co} title="Static bypass carries the load" tone="warn" show={window_(t, tStatic + 0.4, tMaint)} />
                  <Callout x={disp.x} y={disp.y} dx={80} dy={-170} {...co} title="Display: on bypass" tone="sig" show={window_(t, tStatic + 1.0, tMaint)} />
                  <Callout x={mb.x} y={mb.y} dx={-60} dy={-190} {...co} title="Maintenance bypass closed" tone="warn" show={window_(t, tMaint + 0.4, t23)} />
                  <Callout x={inv.x} y={inv.y} dx={-40} dy={200} {...co} title="UPS open and isolated" sub="No battery behind side A" tone="hot" show={window_(t, rowAt[3] + 0.4, t23)} />
                  <Callout x={inv.x} y={inv.y} dx={-40} dy={200} {...co} title="Service complete" tone="ok" show={window_(t, t24 + 0.5, tStatic2)} />
                  <Callout x={sbs.x} y={sbs.y} dx={-40} dy={200} {...co} title="Back through static bypass" tone="warn" show={window_(t, tStatic2 + 0.4, tNormal)} />
                  <Callout x={batt.x} y={batt.y} dx={-30} dy={190} {...co} title="Battery behind the load again" tone="batt" show={ramp(t, tNormal + 0.5, tNormal + 1.1)} />
                </>
              );
            }}
          </Scene3D>
        </AbsoluteFill>
      )}

      <StepTimeline events={RUN} now={now} before={RUN_BEFORE} y={104} laneLabel="What stands behind side A's load" note="Step order simplified" show={ramp(t, 0.3, 0.9)} />
      <DocCard x={44} y={PIC_TOP} w={770} kind={MOP_KIND} title={MOP_TITLE} tag={MOP_TAG} rows={STEPS} done={done} active={active} open="none" stamp={ramp(t, at_('s25', 0.72), at_('s25', 0.72) + 0.5)} size={type.small} pad={3} show={ramp(t, 0.5, 1.1)} />

      {/* the expected result of the current step, under the equipment */}
      {expect ? (
        <div style={{position: 'absolute', left: PIC.x0, top: EXPECT_Y, display: 'flex', alignItems: 'center', opacity: clamp(expectShow)}}>
          <ExpectLine text={expect} size={type.label} />
          {active === 0 ? <TypicalTag text="example readings" /> : null}
        </div>
      ) : null}
      <Note x={PIC.x0} y={NOTE_Y} maxWidth={1035} text="Simplified outline. The manufacturer and the site's MOP set the real order." show={Math.min(ramp(t, t19 + 0.4, t19 + 1.0), t < t23 ? 1 - ramp(t, t23 - 0.3, t23) : ramp(t, t24, t24 + 0.4))} />
      <Note x={PIC.x0} y={NOTE_Y} maxWidth={1035} tone="hot" text="Principles only. Site procedures, labels and qualified-person rules govern." show={window_(t, t23 + 0.2, t24)} />
    </AbsoluteFill>
  );
};
