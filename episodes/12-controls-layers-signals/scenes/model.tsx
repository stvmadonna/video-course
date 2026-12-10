// Episode 12, scenes drawn on the explorer's models: the controls panel and its field devices
// (hook, inside the panel, the reading's four hops), the BMS room with its network down, and
// the field layer on a CRAH.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {SignalLegend} from '../../../src/components/controls/LayerStack';
import {TrendChart, wobble} from '../../../src/components/controls/TrendChart';
import {FlowPath} from '../../../src/components/FlowPath';
import {PathStrip} from '../../../src/components/Sequence';
import {partCentre} from '../../../src/explorer';
import {lerp, ramp, sweep, window_} from '../../../src/lib/ease';
import {flow, theme} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D, type SceneApi} from '../../../src/three/Scene3D';
import {boxAt, driveUnit, frameKey, SAFE_RECT_TALL, unitShot} from '../../../src/three/shots';
import type {UnitState} from '../../../src/three/unit';
import {EXAMPLE, HOPS, STRIP_Y} from '../content';

type Api = SceneApi<UnitState>;
const part = (api: Api, name: string) => api.project(partCentre(api.state.gl.X, api.state.m, name));

// Places in the controls panel model (metres). The panel is scaled 1.25 about its own centre.
export const CTL = {
  /** The wall and everything on it, without most of the floor in front. */
  wholeBox: boxAt([0.35, 1.5, -0.25], [2.05, 1.5, 0.4]),
  panelBox: boxAt([-0.85, 1.3, -0.3], [0.68, 0.92, 0.26]),
  insideBox: boxAt([-0.85, 1.28, -0.36], [0.6, 0.78, 0.12]),
  sensor: [1.9, 2.5, 0.14] as [number, number, number],
  actuator: [0.56, 1.22, 0.12] as [number, number, number],
  valve: [0.56, 1.2, -0.2] as [number, number, number],
  drive: [1.2, 1.3, -0.27] as [number, number, number],
  door: [-0.85, 1.75, -0.16] as [number, number, number],
  controller: [-1.19, 1.37, -0.37] as [number, number, number],
  io: [-0.72, 1.33, -0.37] as [number, number, number],
  terminals: [-0.95, 1.76, -0.39] as [number, number, number],
  looseTerminal: [-0.525, 1.78, -0.39] as [number, number, number],
  transformer: [-1.15, 0.84, -0.36] as [number, number, number],
  netSwitch: [-0.6, 0.84, -0.36] as [number, number, number],
  netCable: [-1.344, 2.12, -0.44] as [number, number, number],
};

// ---------- s01 to s02: hook ----------
export const Hook: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t2 = clock.at('s02');
  const tDecide = lerp(clock.at('s01'), clock.end('s01'), 0.62);
  const tMove = lerp(clock.at('s01'), clock.end('s01'), 0.4);
  const shot = unitShot('ctl', (s, tt) => {
    driveUnit(s, tt, {cut: sweep(tt, 0.3, 1.3)});
    poseCamera(s.camera, [frameKey(s, 0, {box: CTL.wholeBox, rect: SAFE_RECT_TALL}), frameKey(s, t2 + 2.1, {box: CTL.panelBox, view: [0.3, 0.14, 1], rect: SAFE_RECT_TALL, move: 1.8})], tt);
  });
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const sen = api.project(CTL.sensor);
          const act = api.project(CTL.actuator);
          const door = api.project(CTL.door);
          const ctl = api.project(CTL.controller);
          const net = api.project(CTL.netCable);
          const term = api.project(CTL.terminals);
          return (
            <>
              <Callout x={sen.x} y={sen.y} dx={130} dy={150} minY={104} title="Something measured" sub="A sensor in the supply air" tone="sig" show={window_(t, 1.5, t2 + 0.3)} />
              <Callout x={door.x} y={door.y} dx={-330} dy={-40} minY={104} title="Something decided" sub="The controller, in this panel" tone="ok" show={window_(t, tDecide, t2 + 0.3)} />
              <Callout x={act.x} y={act.y} dx={230} dy={190} minY={104} title="A valve opens" sub="The actuator obeys a command" tone="a" show={window_(t, tMove, t2 + 0.3)} />
              <Callout x={term.x} y={term.y} dx={330} dy={-120} minY={104} title="Where signals arrive" sub="One pair of wires for each" tone="sig" show={ramp(t, t2 + 2.3, t2 + 2.9)} />
              <Callout x={ctl.x} y={ctl.y} dx={-250} dy={130} minY={104} title="Controller" show={ramp(t, t2 + 3.0, t2 + 3.6)} />
              <Callout x={net.x} y={net.y} dx={-230} dy={130} minY={104} title="To the screen" sub="The network cable" tone="sig" show={ramp(t, t2 + 3.8, t2 + 4.4)} />
            </>
          );
        }}
      </Scene3D>
      <SignalLegend x={60} y={104} show={window_(t, 1.0, t2 + 0.6)} />
    </AbsoluteFill>
  );
};

// ---------- s09: the network dies, the controller carries on ----------
export const ServerLost: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const tDie = lerp(clock.at('s09'), clock.end('s09'), 0.16);
  const tLose = lerp(clock.at('s09'), clock.end('s09'), 0.56);
  const shot = unitShot('mon', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: tt >= tDie ? ['comms'] : []});
    poseCamera(s.camera, [frameKey(s, 0, {box: boxAt([0.2, 1.3, -0.5], [3.35, 1.35, 1.05]), rect: SAFE_RECT_TALL})], tt);
  });
  const dead = t >= tDie;
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const net = api.project([-0.3, 1.0, -0.9]);
          const scr = api.project([-2.3, 1.45, 0.05]);
          const ctl = api.project([1.1, 1.55, -1.28]);
          const vlv = api.project([2.9, 1.42, -1.05]);
          const sen = api.project([3.1, 0.75, -0.6]);
          return (
            <>
              <Callout x={net.x} y={net.y} dx={40} dy={250} minY={104} title={dead ? 'Network switch fails' : 'Network'} sub={dead ? 'Nothing reaches the server' : 'Controllers to the server'} tone={dead ? 'hot' : 'sig'} show={ramp(t, 0.5, 1.1)} />
              <Callout x={scr.x} y={scr.y} dx={-40} dy={-230} minY={104} title={dead ? 'Screens: values frozen' : 'Operator screens'} sub={dead ? 'Sight, alarms, remote commands: lost' : undefined} tone={dead ? 'warn' : 'plain'} show={ramp(t, 0.9, 1.5)} />
              <Callout x={ctl.x} y={ctl.y} dx={-40} dy={-190} minY={104} title="Controller: still in control" sub="Running its loop on its own" tone="ok" show={ramp(t, tLose, tLose + 0.6)} />
              <Callout x={sen.x} y={sen.y} dx={-110} dy={190} title="Sensor still read" tone="sig" show={ramp(t, tLose + 0.9, tLose + 1.5)} />
              <Callout x={vlv.x} y={vlv.y} dx={-250} dy={250} minY={104} title="Valve still commanded" tone="a" show={ramp(t, tLose + 1.5, tLose + 2.1)} />
            </>
          );
        }}
      </Scene3D>
      <Note x={60} y={770} maxWidth={640} tone="ok" text="Two questions on any failure: is the plant still controlled? Can we still see it?" show={ramp(t, tLose + 2.4, tLose + 3.0)} />
    </AbsoluteFill>
  );
};

// ---------- s10 to s11: the field layer on a CRAH ----------
export const FieldLayer: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t11 = clock.at('s11');
  const u = (f: number) => lerp(clock.at('s10'), clock.end('s10'), f);
  const shot = unitShot('crah', (s, tt) => {
    driveUnit(s, tt, {cut: sweep(tt, 0.3, 1.3)});
    poseCamera(s.camera, [frameKey(s, 0, {rect: SAFE_RECT_TALL, zoom: 1.04})], tt);
  });
  const wires = ramp(t, t11 + 0.3, t11 + 1.3);
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const sup = api.project([-0.5, 0.2, 0.44]);
          const ret = api.project([0.6, 2.12, 0.4]);
          const act = api.project([-1.9, 2.4, 0.15]);
          const fan = api.project([1, 0.47, 0.3]);
          const ctl = part(api, 'Controller');
          const line = (a: {x: number; y: number}, b: {x: number; y: number}, c: string, k: number) => <FlowPath pts={[[a.x, a.y], [b.x, b.y]]} c={c} t={t} size={7} spacing={30} speed={80} reveal={ramp(wires, k, k + 0.5)} wireColor="rgba(11,16,22,.7)" />;
          return (
            <>
              <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
                {line(ret, ctl, flow.sig, 0)}
                {line(sup, ctl, flow.sig, 0.15)}
                {line(ctl, act, flow.a, 0.3)}
                {line(ctl, fan, flow.a, 0.45)}
              </svg>
              <Callout x={ret.x} y={ret.y} dx={300} dy={-150} minY={104} title="Air temperature sensors" sub="Return air here, supply air below" tone="sig" show={ramp(t, u(0.42), u(0.42) + 0.6)} />
              <Callout x={sup.x} y={sup.y} dx={-330} dy={60} title="Supply air sensor" tone="sig" show={ramp(t, u(0.5), u(0.5) + 0.6)} />
              <Callout x={act.x} y={act.y} dx={-230} dy={70} minY={104} title="Valve actuator" sub="On the chilled water valve" tone="a" show={ramp(t, u(0.66), u(0.66) + 0.6)} />
              <Callout x={fan.x} y={fan.y} dx={300} dy={-40} title="Fans with speed control" tone="a" show={ramp(t, u(0.86), u(0.86) + 0.6)} />
              <Callout x={ctl.x} y={ctl.y} dx={330} dy={-10} title="Controller" sub="Each device lands on a point" tone="ok" show={ramp(t, t11 + 0.2, t11 + 0.8)} />
            </>
          );
        }}
      </Scene3D>
      <SignalLegend x={60} y={104} show={ramp(t, t11 + 0.6, t11 + 1.2)} />
    </AbsoluteFill>
  );
};

// ---------- s14 to s15: inside the controls panel ----------
export const PanelInside: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t15 = clock.at('s15');
  const u = (f: number) => lerp(clock.at('s14'), clock.end('s14'), f);
  const shot = unitShot('ctl', (s, tt) => {
    driveUnit(s, tt, {cut: 1});
    poseCamera(s.camera, [frameKey(s, 0, {box: boxAt([-0.85, 1.3, -0.33], [0.7, 0.92, 0.15]), view: [0.22, 0.1, 1], rect: SAFE_RECT_TALL})], tt);
  });
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const io = api.project(CTL.io);
          const term = api.project(CTL.terminals);
          const ctl = api.project(CTL.controller);
          const xf = api.project(CTL.transformer);
          const sw = api.project(CTL.netSwitch);
          return (
            <>
              <Callout x={term.x} y={term.y} dx={-330} dy={40} minY={104} title="Terminal blocks" sub="Where each field wire lands" show={ramp(t, u(0.3), u(0.3) + 0.6)} />
              <Callout x={io.x} y={io.y} dx={420} dy={-60} minY={104} title="Input and output modules" sub="Analog in, analog out, and the two on-off kinds" tone="sig" show={ramp(t, u(0.55), u(0.55) + 0.6)} />
              <Callout x={ctl.x} y={ctl.y} dx={-290} dy={40} title="Controller" sub="Runs the program" tone="ok" show={ramp(t, u(0.85), u(0.85) + 0.6)} />
              <Callout x={xf.x} y={xf.y} dx={-270} dy={90} title="24 V transformer" sub="Control power, with a fuse" tone="warn" typical show={ramp(t, t15 + 0.5, t15 + 1.1)} />
              <Callout x={sw.x} y={sw.y} dx={400} dy={60} title="Network switch" sub="The link up to the BMS" tone="sig" show={ramp(t, t15 + 1.6, t15 + 2.2)} />
            </>
          );
        }}
      </Scene3D>
      <Note x={1860} y={104} align="right" maxWidth={640} text="One common arrangement. The site's drawings are the authority." show={ramp(t, t15 + 0.2, t15 + 0.8)} />
      <SignalLegend x={60} y={104} power show={ramp(t, 0.5, 1.1)} />
    </AbsoluteFill>
  );
};

// ---------- s22 to s26: one reading, four hops ----------
/** What the screen's trend shows during each fault. Trend time runs 0 to 60. */
const SP = EXAMPLE.setpoint;
const healthy = (x: number) => SP + wobble(x, 0.25, 1);
const SETPOINT = {label: 'Setpoint', colour: theme.mute, fn: () => SP, dash: '10 8', width: 3};
const DRIFT = {
  title: 'On the screen: looks perfect',
  series: [SETPOINT, {label: 'Screen', colour: flow.sig, fn: healthy}, {label: 'Meter at the sensor', colour: theme.warn, fn: (x: number) => SP - (EXAMPLE.shown - EXAMPLE.handheld) * ramp(x, 6, 46) + wobble(x, 0.25, 4)}],
};
const LOOSE = {
  title: 'On the screen: jumps and drops out',
  series: [
    SETPOINT,
    {
      label: 'Screen',
      colour: theme.hot,
      fn: (x: number) => {
        if ((x > 14 && x < 17) || (x > 30 && x < 31.5) || (x > 41 && x < 46)) return 60.4;
        return SP + wobble(x, 0.3, 1) + (x > 22 && x < 24 ? 3.2 : 0) + (x > 50 && x < 52 ? -2.4 : 0);
      },
    },
  ],
};
const COMMS = {
  title: 'On the screen: perfectly flat',
  series: [SETPOINT, {label: 'Screen', colour: flow.sig, fn: (x: number) => healthy(Math.min(x, 20))}, {label: 'At the controller', colour: theme.warn, fn: (x: number) => (x < 20 ? null : SP + wobble(x, 0.9, 2) + 1.2 * Math.sin(x * 0.21))}],
};
/** The trend sits right of the model, under the path strip. */
const TREND = {x: 1262, w: 618, h: 340, from: 0, to: 60, panes: [{min: 60, max: 72, ticks: [60, 64, 68, 72], unit: '°'}]};
/** Where the model is fitted while a trend is up, and when it has the frame to itself. */
const LEFT = {x0: 240, y0: 250, x1: 1240, y1: 850};
const WIDE = {x0: 90, y0: 240, x1: 1830, y1: 850};

export const Journey: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const tDrift = at('s23') + 0.9;
  const tLoose = at('s24') + 1.9;
  const tXf = lerp(at('s25'), clock.end('s25'), 0.42);
  const tNet = lerp(at('s26'), clock.end('s26'), 0.36);
  // each fault shows from its cue until just before the next hop
  const faults: Array<[number, number, string]> = [
    [tDrift, at('s24') - 0.2, 'drift'],
    [tLoose, at('s25') - 0.3, 'loose'],
    [tXf, at('s26') - 0.3, 'xfmr'],
    [tNet, Infinity, 'comms'],
  ];
  const states = (tt: number) => faults.filter(([a, b]) => tt >= a && tt < b).map((f) => f[2]);
  const shot = unitShot('ctl', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: states(tt)});
    poseCamera(s.camera, [
      frameKey(s, 0, {box: boxAt([0.35, 1.45, -0.25], [2.05, 1.3, 0.4]), rect: LEFT}),
      frameKey(s, at('s24') + 1.7, {box: CTL.insideBox, view: [0.2, 0.1, 1], move: 1.6, rect: {x0: 60, y0: 250, x1: 1200, y1: 850}}),
      frameKey(s, at('s25') + 1.5, {box: CTL.insideBox, view: [0.22, 0.1, 1], move: 1.5, rect: WIDE}),
      frameKey(s, at('s26') + 1.5, {box: boxAt([-0.95, 1.55, -0.36], [0.75, 1.3, 0.12]), view: [0.25, 0.12, 1], move: 1.5, rect: {x0: 90, y0: 240, x1: 1150, y1: 850}}),
    ], tt);
  });
  const hop = t < at('s23') - 0.2 ? -1 : t < at('s24') - 0.2 ? 0 : t < at('s25') - 0.2 ? 1 : t < at('s26') - 0.2 ? 2 : 3;
  const lit = hop < 0 ? Math.min(4, ramp(t, at('s22') + 1.2, clock.end('s22')) * 4) : 4;
  const commsDown = t >= tNet;
  const trendShow = (a: number, b: number) => window_(t, a, b, 0.4, 0.3);
  const pen = (a: number, b: number) => 60 * ramp(t, a, b);
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const sen = api.project(CTL.sensor);
          const term = api.project(CTL.looseTerminal);
          const io = api.project(CTL.io);
          const xf = api.project(CTL.transformer);
          const sw = api.project(CTL.netSwitch);
          const net = api.project(CTL.netCable);
          const ctl = api.project(CTL.controller);
          const door = api.project([-0.85, 0.62, -0.16]);
          return (
            <>
              <Callout x={sen.x} y={sen.y} dx={190} dy={40} minY={244} title="1 · Sensor" sub="In the supply air" tone="sig" show={window_(t, at('s22') + 1.2, at('s23') + 0.6)} />
              <Callout x={door.x} y={door.y} dx={150} dy={170} maxY={860} title="2 and 3 · In the panel" sub="Terminal, input, controller" show={window_(t, at('s22') + 2.4, at('s23') + 0.2)} />
              <Callout x={net.x} y={net.y} dx={-110} dy={-90} minY={244} title="4 · Network" sub="To the screen" tone="sig" show={window_(t, at('s22') + 3.6, at('s23') + 0.2)} />
              <Callout x={sen.x} y={sen.y} dx={190} dy={40} minY={244} title="Sensor has drifted" sub="Nothing alarms" tone="warn" show={window_(t, tDrift, at('s24') - 0.1)} />
              <Callout x={term.x} y={term.y} dx={230} dy={330} title="Loose terminal" sub="The signal comes and goes" tone="hot" show={window_(t, tLoose, at('s25') - 0.1)} />
              <Callout x={io.x} y={io.y} dx={330} dy={-150} minY={244} title="Analog input" sub="Range and sensor type are set here" tone="sig" show={window_(t, at('s25') + 1.6, tXf + 0.2)} />
              <Callout x={xf.x} y={xf.y} dx={-240} dy={-40} title="Transformer or fuse fails" sub="No control power" tone="hot" show={window_(t, tXf, at('s26') - 0.1)} />
              <Callout x={ctl.x} y={ctl.y} dx={-200} dy={-170} minY={244} title="Controller dark" sub="Every point offline at once" tone="hot" show={window_(t, tXf + 0.8, at('s26') - 0.1)} />
              <Callout x={sw.x} y={sw.y} dx={300} dy={110} title={commsDown ? 'Network link lost' : 'Network switch'} tone={commsDown ? 'hot' : 'sig'} show={window_(t, at('s26') + 1.7, clock.dur)} />
              <Callout x={ctl.x} y={ctl.y} dx={-180} dy={-200} minY={244} title="Controller carries on" sub="The loop still runs here" tone="ok" show={window_(t, tNet + 1.0, clock.dur)} />
            </>
          );
        }}
      </Scene3D>
      <TrendChart {...TREND} y={426} h={330} now={pen(tDrift + 0.3, at('s24') - 0.6)} {...DRIFT} show={trendShow(tDrift + 0.2, at('s24') - 0.05)} />
      <Note x={TREND.x} y={778} maxWidth={TREND.w} text="Example values, on one example panel." show={window_(t, tDrift + 0.6, at('s24') - 0.1)} />
      <TrendChart {...TREND} y={250} now={pen(tLoose + 0.2, at('s25') - 0.7)} {...LOOSE} show={trendShow(tLoose, at('s25') - 0.05)} accent={theme.hot} />
      <Note x={1860} y={250} align="right" maxWidth={640} tone="warn" text="With no power, each valve goes to its fail position. Which way is a design choice." show={window_(t, tXf + 1.8, at('s26') - 0.1)} />
      <TrendChart {...TREND} y={250} now={20 + 40 * ramp(t, tNet + 0.2, clock.dur - 0.6)} {...COMMS} marks={[{at: 20, label: 'link lost', colour: theme.hot}]} show={trendShow(tNet, clock.dur + 1)} />
      <PathStrip stops={HOPS} active={Math.max(0, hop)} lit={lit} t={t} y={STRIP_Y} mode="full" backing c="sig" />
    </AbsoluteFill>
  );
};
