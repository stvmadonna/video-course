// Episode 7, scenes that open up one tower cell: the walk through its parts, the water that
// keeps it healthy (and winter), and the five things a technician checks.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {PathStrip} from '../../../src/components/Sequence';
import {Banner} from '../../../src/components/cooling/Banner';
import {CHECK_RECT, ChecksScene, NOTE_X, NOTE_Y, type CheckItem} from '../../../src/components/cooling/Checks';
import {HEAT_STOPS, STOP, STRIP_Y} from '../../../src/components/cooling/heat';
import {airShot} from '../../../src/components/cooling/shots';
import {Trend} from '../../../src/components/cooling/Trend';
import {lerp, ramp, window_} from '../../../src/lib/ease';
import {flow, theme, type} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {boxAt, driveUnit, frameKey, type Rect} from '../../../src/three/shots';
import type {UnitState} from '../../../src/three/unit';
import {LOG_APPROACH, LOG_CONDUCTIVITY} from '../content';

/** The tower with its air drawn as separate streaks. One build serves every scene. */
export const tower = (pose: (s: UnitState, t: number) => void) => airShot('ct', pose, {air: 0.75, key: 'air-ct'});

type P3 = [number, number, number];
/** Points on the cell (model metres) that the labels pin to. */
export const AT: Record<string, P3> = {
  hotBasin: [2.3, 4.9, 1.2],
  fillR: [2.3, 3.1, 1.7],
  fillL: [-2.3, 3.1, 1.7],
  fan: [0.75, 5.36, 0],
  gearbox: [0, 5.05, 0],
  motor: [0, 5.14, 1.52],
  vib: [0.45, 4.97, 0.25],
  louvers: [3.2, 2.7, 0.6],
  driftR: [1.42, 3.3, 1.7],
  driftL: [-1.42, 3.3, 1.7],
  basin: [0, 1.28, 1.0],
  basinFront: [-0.4, 1.2, 1.8],
  heater: [-1.2, 1.08, 1.84],
  makeup: [-3.75, 1.0, -1.4],
  blowdown: [1.2, 0.5, -2.65],
  outlet: [3.2, 0.5, -2.4],
  chem: [4.5, 1.0, 0.6],
  ice: [3.25, 3.9, 0.9],
};
/** From behind and to the left: the make-up line, the outlet and the blowdown valve. */
const BACK_VIEW: P3 = [-0.75, 0.34, -1];
const BACK_RECT: Rect = {x0: 80, y0: 214, x1: 1260, y1: 860};
/** The front view, moved right: room on the left for a note. */
const FRONT_RECT: Rect = {x0: 400, y0: 214, x1: 1830, y1: 860};

// ---------- s04 to s09: inside a cell ----------
export const Cell: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const t9 = at('s09');
  const tCut = 1.4;
  const shot = tower((s, tt) => {
    driveUnit(s, tt, {cut: ramp(tt, tCut, tCut + 1.1)});
    poseCamera(s.camera, [frameKey(s, 0, {zoom: 1.08})], tt);
  });
  const off = t9 + 0.3;
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const p = (k: string) => api.project(AT[k]);
          const hot = p('hotBasin');
          const fill = p('fillL');
          const fan = p('fan');
          const louv = p('louvers');
          const de = p('driftR');
          const basin = p('basinFront');
          return (
            <>
              <Callout x={hot.x} y={hot.y} dx={360} dy={-70} title="1 · Hot water basin" sub={'Spreads the warm water\nthrough rows of nozzles'} tone="hot" show={window_(t, tCut + 1.2, off)} />
              <Callout x={fill.x} y={fill.y} dx={-330} dy={10} title="2 · Fill" sub={'Spreads the water\ninto a thin film'} tone="warn" show={window_(t, at('s05') + 0.3, off)} />
              <Callout x={fan.x} y={fan.y} dx={-380} dy={-30} title="3 · Fan" sub={'Big and slow:\nit pulls the air through'} tone="a" show={window_(t, at('s06') + 0.3, off)} />
              <Callout x={louv.x} y={louv.y} dx={300} dy={30} title="Louvers" sub="Outside air comes in here" tone="a" show={window_(t, lerp(at('s06'), clock.end('s06'), 0.5), off)} />
              <Callout x={de.x} y={de.y} dx={-60} dy={330} title="4 · Drift eliminators" sub="Zig-zag blades that catch droplets" show={window_(t, at('s07') + 0.3, off)} />
              <Callout x={basin.x} y={basin.y} dx={-380} dy={90} title="5 · Cold water basin" sub="Cooled water, back to the chillers" tone="ok" show={window_(t, at('s08') + 0.3, off)} />
            </>
          );
        }}
      </Scene3D>
      <Banner y={744} title="One common design: a crossflow cooling tower" sub="Other sites use counterflow towers, closed circuit coolers, dry coolers or adiabatic systems." show={ramp(t, t9 + 0.5, t9 + 1.1)} />
      <PathStrip stops={HEAT_STOPS} active={STOP.tower} lit={STOP.tower + 1} t={t} y={STRIP_Y} c="warm" backing />
    </AbsoluteFill>
  );
};

// ---------- s14 to s18: water treatment, then winter ----------
const Formula: React.FC<{x: number; y: number; show: number}> = ({x, y, show}) =>
  show <= 0 ? null : (
    <div style={{position: 'absolute', left: x, top: y, width: 560, opacity: show, transform: `translateY(${(1 - show) * 10}px)`, padding: '18px 24px 20px', borderRadius: 14, background: 'rgba(11, 16, 22, 0.95)', border: `1.5px solid ${theme.rule}`, boxShadow: '0 6px 24px rgba(0,0,0,.35)'}}>
      <div style={{font: `700 ${type.body}px/1.15 ${theme.fontHead}`, color: theme.ink}}>Cycles of concentration</div>
      <div style={{marginTop: 14, display: 'flex', flexDirection: 'column', alignItems: 'center', font: `600 ${type.label}px/1.2 ${theme.fontHead}`}}>
        <div style={{color: flow.warm}}>minerals in the tower water</div>
        <div style={{margin: '8px 0', width: 460, height: 4, borderRadius: 2, background: theme.ink}} />
        <div style={{color: flow.cold}}>minerals in the make-up water</div>
      </div>
      <div style={{marginTop: 16, font: `500 ${type.small}px/1.3 ${theme.fontBody}`, color: theme.mute}}>Blowdown holds it at a target. The target is a site setting.</div>
    </div>
  );

export const WaterAndWeather: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const u14 = (f: number) => lerp(at('s14'), clock.end('s14'), f);
  const t15 = at('s15');
  const t16 = at('s16');
  const t17 = at('s17');
  const t18 = at('s18');
  const tFront = t16 + 1.4;
  const shot = tower((s, tt) => {
    const states = tt < t16 + 0.9 ? [] : tt < t17 ? ['scale'] : tt < t18 ? ['bio'] : ['freeze'];
    driveUnit(s, tt, {cut: 1, states});
    poseCamera(s.camera, [frameKey(s, 0, {view: BACK_VIEW, rect: BACK_RECT, zoom: 1.1}), frameKey(s, tFront, {rect: FRONT_RECT, zoom: 1.08, move: 1.6})], tt);
  });
  const back = t < tFront - 1.5;
  const front = t >= tFront - 0.2;
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const p = (k: string) => api.project(AT[k]);
          const mk = p('makeup');
          const bd = p('blowdown');
          const out = p('outlet');
          const fill = p('fillR');
          const hot = p('hotBasin');
          const basin = p('basinFront');
          const chem = p('chem');
          const ice = p('ice');
          const heat = p('heater');
          return (
            <>
              {back ? (
                <>
                  <Callout x={mk.x} y={mk.y} dx={150} dy={-90} title="Make-up valve" sub="Fresh water in" tone="a" show={window_(t, u14(0.5), tFront - 1.7)} />
                  <Callout x={bd.x} y={bd.y} dx={70} dy={150} title="Blowdown valve" sub="Drains minerals away" tone="ok" show={window_(t, u14(0.3), tFront - 1.7)} />
                  <Callout x={out.x} y={out.y} dx={-110} dy={-150} title="Cooled water out" sub="To the chillers" show={window_(t, 0.8, t15 + 0.2)} />
                </>
              ) : null}
              {front ? (
                <>
                  <Callout x={fill.x} y={fill.y} dx={330} dy={-90} title="Scale" sub={'A mineral crust on the fill:\nless water meets the air'} tone="warn" show={window_(t, tFront, t17)} />
                  <Callout x={hot.x} y={hot.y} dx={360} dy={-70} title="Plugged nozzles" sub="Dry streaks where no water falls" tone="warn" show={window_(t, tFront + 0.6, t17)} />
                  <Callout x={basin.x} y={basin.y} dx={-380} dy={90} title="Bacteria growth" sub={'Warm water, open to the air.\nLegionella is the serious one.'} tone="hot" show={window_(t, t17 + 0.4, t18)} />
                  <Callout x={chem.x} y={chem.y} dx={250} dy={-130} title="Chemical feed" sub="Part of the treatment" show={window_(t, t17 + 1.2, t18)} />
                  <Callout x={ice.x} y={ice.y} dx={330} dy={-60} title="Ice on the louvers" sub="It can crush the fill" tone="a" show={ramp(t, t18 + 0.4, t18 + 1.0)} />
                  <Callout x={heat.x} y={heat.y} dx={-380} dy={90} title="Basin heater" sub="Keeps an idle basin from freezing" tone="warn" show={ramp(t, lerp(t18, clock.end('s18'), 0.45), lerp(t18, clock.end('s18'), 0.45) + 0.6)} />
                </>
              ) : null}
            </>
          );
        }}
      </Scene3D>
      <Formula x={1300} y={280} show={window_(t, t15 + 0.3, tFront - 1.7)} />
      <Note x={1300} y={706} maxWidth={560} tone="a" text="Evaporation takes pure water. The minerals stay behind in the basin." show={window_(t, u14(0.12), t15 + 0.2)} />
      <Note x={60} y={236} maxWidth={520} tone="hot" text="Legionella is a regulated subject. The site's water management plan governs testing, treatment and cleaning." show={window_(t, lerp(t17, clock.end('s17'), 0.42), t18)} />
      <Note x={60} y={236} maxWidth={520} text="Typical: freeze protection is checked before the first freeze." show={ramp(t, lerp(t18, clock.end('s18'), 0.6), lerp(t18, clock.end('s18'), 0.6) + 0.6)} />
      <PathStrip stops={HEAT_STOPS} active={STOP.tower} lit={STOP.tower + 1} t={t} y={STRIP_Y} c="warm" backing />
    </AbsoluteFill>
  );
};

// ---------- s26 to s31: what a tech checks ----------
const checkShot = (states: string[], o: {view?: P3; box?: ReturnType<typeof boxAt>; zoom?: number} = {}) =>
  tower((s, tt) => {
    driveUnit(s, tt, {cut: 1, states});
    poseCamera(s.camera, [frameKey(s, 0, {rect: CHECK_RECT, ...o})], tt);
  });
const basinShot = checkShot(['makeup'], {view: BACK_VIEW});
const fanShot = checkShot(['fan'], {view: [0.55, 0.62, 1], box: boxAt([0, 5.25, 0.5], [1.75, 0.75, 1.45])});
const fillShot = checkShot([]);
const bioShot = checkShot(['bio']);

const CHECKS: CheckItem[] = [
  {
    seg: 's27',
    title: 'Basin level and make-up water',
    why: 'A basin can empty in well under an hour.',
    picture: (local) => (
      <Scene3D shot={basinShot} t={local}>
        {(api) => {
          const mk = api.project(AT.makeup);
          const out = api.project(AT.outlet);
          return (
            <>
              <Callout x={mk.x} y={mk.y} dx={90} dy={70} minY={110} title="Make-up valve" sub={'Stuck shut:\nno water coming in'} tone="hot" show={ramp(local, 0.8, 1.4)} />
              <Callout x={out.x} y={out.y} dx={-40} dy={170} minY={110} maxY={NOTE_Y - 14} title="Basin level: low" sub="The pumps lose suction next" tone="warn" show={ramp(local, 1.8, 2.4)} />
              <Note x={NOTE_X} y={NOTE_Y} maxWidth={1100} text="Typical: float valve and low-level alarm are checked on rounds." show={ramp(local, 3.0, 3.6)} />
            </>
          );
        }}
      </Scene3D>
    ),
  },
  {
    seg: 's28',
    title: 'Fan and gearbox',
    why: 'Oil level, noise and vibration.',
    picture: (local) => (
      <Scene3D shot={fanShot} t={local}>
        {(api) => {
          const gb = api.project(AT.gearbox);
          const vs = api.project(AT.vib);
          return (
            <>
              <Callout x={gb.x} y={gb.y} dx={-200} dy={-190} minY={110} title="Gearbox" sub="Oil level and condition" tone="hot" show={ramp(local, 0.6, 1.2)} />
              <Callout x={vs.x} y={vs.y} dx={250} dy={170} minY={110} maxY={NOTE_Y - 14} title="Vibration switch" sub={'Stops the fan\nif it starts to shake'} tone="warn" show={ramp(local, 1.4, 2.0)} />
              <Note x={NOTE_X} y={NOTE_Y} maxWidth={820} text="Work on a fan is done locked out. Site procedures and qualified-person rules govern." show={ramp(local, 2.2, 2.8)} />
            </>
          );
        }}
      </Scene3D>
    ),
  },
  {
    seg: 's29',
    title: 'Chemistry log and approach trend',
    why: 'Slow failures show in trends first.',
    picture: (local, dur) => {
      const now = ramp(local, 0.5, Math.max(1.5, dur - 0.8));
      return (
        <AbsoluteFill>
          <Trend x={690} y={150} w={560} h={360} title="Conductivity" sub="Dissolved minerals, µS/cm. One example." series={[{label: '', colour: flow.warm, pts: LOG_CONDUCTIVITY}]} now={now} min={800} max={3300} fmt={(v) => `${(Math.round(v / 100) * 100).toLocaleString('en-US')}`} ticks={[[0, 'Week 0'], [1, 'Week 6']]} show={ramp(local, 0.2, 0.7)} />
          <Trend x={1280} y={150} w={560} h={360} title="Tower approach" sub="Water leaving minus wet-bulb. One example." series={[{label: '', colour: flow.cws, pts: LOG_APPROACH}]} now={now} min={4} max={13} ticks={[[0, 'Week 0'], [1, 'Week 6']]} show={ramp(local, 0.4, 0.9)} />
          <Note x={NOTE_X + 60} y={570} maxWidth={1150} tone="a" text="Neither reading has alarmed. Both have been climbing for weeks." show={ramp(local, 1.6, 2.2)} />
          <Note x={NOTE_X} y={NOTE_Y} maxWidth={820} text="Typical: water tested weekly. Judge the trend, not one reading." show={ramp(local, 2.4, 3.0)} />
        </AbsoluteFill>
      );
    },
  },
  {
    seg: 's30',
    title: 'Fill, nozzles and drift eliminators',
    why: 'Clean, wet all over, and undamaged.',
    picture: (local) => (
      <Scene3D shot={fillShot} t={local}>
        {(api) => {
          const hot = api.project(AT.hotBasin);
          const fill = api.project(AT.fillR);
          const de = api.project(AT.driftL);
          return (
            <>
              <Callout x={hot.x} y={hot.y} dx={200} dy={-150} minY={110} title="Nozzles" sub="Even flow, none plugged" tone="hot" show={ramp(local, 0.6, 1.2)} />
              <Callout x={fill.x} y={fill.y} dx={260} dy={120} minY={110} maxY={NOTE_Y - 14} title="Fill" sub="No crust, no dry streaks" tone="warn" show={ramp(local, 1.4, 2.0)} />
              <Callout x={de.x} y={de.y} dx={-60} dy={330} minY={110} maxY={NOTE_Y - 14} title="Drift eliminators" sub="In place and undamaged" show={ramp(local, 2.2, 2.8)} />
              <Note x={NOTE_X} y={NOTE_Y} maxWidth={1000} text="Typical: cleaned one cell at a time, in cooler weather." show={ramp(local, 3.0, 3.6)} />
            </>
          );
        }}
      </Scene3D>
    ),
  },
  {
    seg: 's31',
    title: 'Legionella controls',
    why: 'Whatever the water management plan calls for.',
    picture: (local) => (
      <Scene3D shot={bioShot} t={local}>
        {(api) => {
          const basin = api.project(AT.basinFront);
          const chem = api.project(AT.chem);
          return (
            <>
              <Callout x={basin.x} y={basin.y} dx={-80} dy={150} minY={110} maxY={NOTE_Y - 44} title="Slime, algae, a musty smell" sub="Warning signs of growth" tone="hot" show={ramp(local, 0.6, 1.2)} />
              <Callout x={chem.x} y={chem.y} dx={60} dy={110} minY={110} title="Treatment and testing" sub="As the plan sets out" tone="ok" show={ramp(local, 1.4, 2.0)} />
              <Note x={NOTE_X} y={NOTE_Y - 30} maxWidth={660} tone="hot" text="Principle only. The water management plan and site procedures govern this work." show={ramp(local, 2.0, 2.6)} />
            </>
          );
        }}
      </Scene3D>
    ),
  },
];

export const Checks: React.FC<SceneProps> = ({clock}) => <ChecksScene clock={clock} items={CHECKS} />;
