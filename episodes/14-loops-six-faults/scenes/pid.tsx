// Episode 14, the loop's arithmetic in 2D: P, I and D, each drawn as the trend it gives after
// the same rise in load, and the three shapes a tech learns to spot: hunting, sluggish, right.
// Every line comes from the small simulated loop in src/components/controls/loopSim.ts.
import React from 'react';
import {Note, TypicalTag} from '../../../src/components/Callout';
import {Backdrop} from '../../../src/components/Cards';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {TrendChart, type TrendSeries} from '../../../src/components/controls/TrendChart';
import {lerp, ramp, window_} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';
import {LINE, LOAD_AT, loopSeries, LOOP, PARTS, SHAPES} from '../content';
import {Heading} from './parts';

const setpoint: TrendSeries = {label: 'Setpoint', colour: LINE.setpoint, fn: () => LOOP.setpoint, dash: '10 8', width: 3};
const LOAD_MARK = [{at: LOAD_AT, label: 'load rises', colour: theme.warn}];

// ---------- s07 to s10: P, I and D ----------
const PID_AXIS = {from: 0, to: 150};
const STAGE_NOTES = ['P alone: some error is always left over.', 'With I added, the reading comes back to the setpoint.', 'With D on a noisy sensor, the output chatters.'];

export const Pid: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const starts = PARTS.map((p) => at(p.seg));
  const stage = t < starts[1] ? 0 : t < starts[2] ? 1 : 2;
  const P = loopSeries('p');
  const PI = loopSeries('pi');
  const PID = loopSeries('pid');
  const ends = [clock.end('s08') - 0.4, clock.end('s09') - 0.4, clock.end('s10') - 1.8];
  const now = PID_AXIS.to * ramp(t, starts[stage] + 0.3, ends[stage]);
  const ghost = 'rgba(155, 166, 177, 0.6)';
  const series: TrendSeries[] =
    stage === 0
      ? [setpoint, {label: 'Supply air', colour: LINE.measured, fn: P.sat}, {label: 'Output to the valve', colour: LINE.command, fn: P.out, pane: 1}]
      : stage === 1
        ? [setpoint, {label: 'P alone', colour: ghost, fn: P.sat, width: 3}, {label: 'Supply air', colour: LINE.measured, fn: PI.sat}, {label: 'P alone', colour: ghost, fn: P.out, pane: 1, width: 3, quiet: true}, {label: 'Output to the valve', colour: LINE.command, fn: PI.out, pane: 1}]
        : [setpoint, {label: 'Supply air', colour: LINE.measured, fn: PID.sat}, {label: 'Output to the valve', colour: LINE.command, fn: PID.out, pane: 1}];
  // the chart blinks out briefly as each new run starts
  const chartShow = Math.min(ramp(t, 0.4, 0.9), stage > 0 ? ramp(t, starts[stage] - 0.05, starts[stage] + 0.3) : 1);
  return (
    <Backdrop>
      <Heading name="PID" sub="three parts, added together" show={ramp(t, 0.1, 0.5)} />
      {PARTS.map((p, i) => {
        const on = ramp(t, starts[i] - 0.1, starts[i] + 0.3);
        const active = stage === i && t >= starts[0] - 0.1;
        const tAfter = starts[i] + (clock.end(p.seg) - starts[i]) * 0.5;
        return (
          <div key={p.letter} style={{position: 'absolute', left: 80, top: 196 + i * 198, width: 640, height: 180, boxSizing: 'border-box', padding: '16px 22px 0 138px', borderRadius: 14, background: active ? 'rgba(28, 39, 51, 0.98)' : 'rgba(17, 24, 32, 0.94)', border: `${active ? 2.5 : 1.5}px solid ${active ? theme.a : theme.rule}`, opacity: ramp(t, 0.3 + i * 0.3, 0.8 + i * 0.3) * (0.45 + 0.55 * Math.max(on, t < starts[0] ? 1 : 0))}}>
            <div style={{position: 'absolute', left: 22, top: 22, width: 94, height: 94, borderRadius: 14, background: on > 0.5 ? theme.a : theme.dead, color: '#0b1016', font: `700 68px ${theme.fontHead}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{p.letter}</div>
            <div style={{font: `700 ${type.label + 2}px/1.1 ${theme.fontHead}`, color: theme.ink}}>
              {p.name}
              {i === 2 ? <TypicalTag text="typically left off" /> : null}
            </div>
            <div style={{marginTop: 6, font: `500 ${type.small}px/1.25 ${theme.fontBody}`, color: theme.ink}}>{p.text}</div>
            <div style={{marginTop: 4, font: `500 ${type.small}px/1.25 ${theme.fontBody}`, color: theme.warn, opacity: ramp(t, tAfter, tAfter + 0.5)}}>
              {p.after}
            </div>
          </div>
        );
      })}
      <TrendChart x={770} y={196} w={1090} h={576} {...PID_AXIS} now={now} panes={[{min: 66.6, max: 70.6, ticks: [68, 70], unit: '°', label: 'Supply air temperature, °F'}, {min: 40, max: 85, ticks: [50, 70], unit: '%', label: 'Output to the valve', weight: 0.8}]} series={series} marks={LOAD_MARK} title="The same rise in load, three times" timeLabel="time" show={chartShow} />
      {STAGE_NOTES.map((text, i) => (
        <Note key={i} x={770} y={786} maxWidth={1090} tone={i === 1 ? 'ok' : 'warn'} text={text} show={window_(t, lerp(starts[i], clock.end(PARTS[i].seg), 0.55), i < 2 ? starts[i + 1] - 0.1 : clock.dur + 1)} />
      ))}
    </Backdrop>
  );
};

// ---------- s11 to s13: hunting, sluggish, right ----------
const SHAPE_AXIS = {from: 0, to: 240};
const SHAPE_PANES = [
  {min: 64, max: 73, ticks: [68, 72], unit: '°', label: 'Supply air'},
  {min: 0, max: 110, ticks: [0, 50, 100], unit: '%', label: 'Output', weight: 0.8},
];

export const Shapes: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const starts = SHAPES.map((s) => clock.at(s.seg));
  const cur = t < starts[1] ? 0 : t < starts[2] ? 1 : 2;
  const W = 586;
  const t13 = starts[2];
  const three = ramp(t, lerp(t13, clock.end('s13'), 0.42), lerp(t13, clock.end('s13'), 0.42) + 0.5);
  return (
    <Backdrop>
      <Heading name="On a trend" sub="three shapes to know on sight" show={ramp(t, 0.1, 0.5)} />
      {SHAPES.map((s, i) => {
        const run = loopSeries(s.which);
        const x = 60 + i * (W + 21);
        const end = clock.end(s.seg);
        const pen = ramp(t, starts[i] + 0.3, end - 0.8);
        const seen = ramp(t, starts[i] - 0.3, starts[i] + 0.2);
        return (
          <React.Fragment key={s.title}>
            <TrendChart x={x} y={190} w={W} h={480} {...SHAPE_AXIS} now={SHAPE_AXIS.to * pen} panes={SHAPE_PANES} series={[setpoint, {label: 'Measured', colour: LINE.measured, fn: run.sat}, {label: 'Output', colour: LINE.command, fn: run.out, pane: 1}]} marks={[{at: LOAD_AT, colour: theme.warn}]} title={s.title} show={0.35 + 0.65 * seen} accent={cur === i ? (i === 2 ? theme.ok : theme.hot) : undefined} />
            <div style={{position: 'absolute', left: x, top: 684, width: W, boxSizing: 'border-box', padding: '10px 18px 12px', borderRadius: 10, background: 'rgba(11, 16, 22, 0.93)', border: `1.5px solid ${theme.rule}`, borderLeft: `6px solid ${i === 2 ? theme.ok : theme.hot}`, font: `500 ${type.small}px/1.25 ${theme.fontBody}`, color: theme.ink, minHeight: 88, opacity: ramp(t, lerp(starts[i], end, 0.4), lerp(starts[i], end, 0.4) + 0.5)}}>{s.cause}</div>
          </React.Fragment>
        );
      })}
      <Note x={60} y={798} maxWidth={1800} tone="plain" text="Trend the setpoint, the measured value and the output together. Tuning: one value at a time, old values written down." show={three} />
    </Backdrop>
  );
};
