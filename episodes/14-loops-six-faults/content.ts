// Words, numbers and trend shapes that appear on screen in episode 14, in one place so they are
// easy to check against the script and the course lessons ("A control loop, and the CRAH's
// sequence" and "Troubleshooting: six patterns").
//
// The six faults are the lesson's own "Six fingerprints". `shows` and `confirm` are the
// lesson's wording, unchanged. Every reading, setpoint and percentage is an example and is
// labelled as one where shown. The trends are pure functions of their own time axis.
import type {QuizItem} from '../../src/components/Cards';
import {sampleAt, simLoop, type LoopOpts} from '../../src/components/controls/loopSim';
import {sstep, wobble, type TrendMark, type TrendPane, type TrendSeries} from '../../src/components/controls/TrendChart';
import type {Stop} from '../../src/components/Sequence';
import {theme} from '../../src/theme';

/** One colour for each kind of line, in every trend of the episode. */
export const LINE = {setpoint: theme.mute, measured: '#4ade80', command: theme.a, feedback: theme.b, other: '#b79cff'};

/** Example read-outs for the loop on the CRAH. The setpoint is a site setting. */
export const LOOP = {setpoint: 68, reading: 70, error: 2, outputFrom: 50, outputTo: 62};
export const LOOP_STOPS: Stop[] = [{label: 'Measure'}, {label: 'Compare'}, {label: 'Decide'}, {label: 'Act'}];

// ---------- the simulated loop, for the P, I and D trends ----------
const RUN = {dur: 240, loadAt: 20, loadStep: 3};
/** Gains chosen so each trend has the shape its name says. They are not tuning advice. */
export const GAINS: Record<'p' | 'pi' | 'pid' | 'hunting' | 'sluggish', LoopOpts> = {
  p: {...RUN, kp: 5},
  pi: {...RUN, kp: 5, ki: 0.3},
  pid: {...RUN, kp: 5, ki: 0.3, kd: 10, noise: 0.15},
  hunting: {...RUN, kp: 14, ki: 1.2},
  sluggish: {...RUN, kp: 1.5, ki: 0.04},
};
export const LOAD_AT = RUN.loadAt;
export const loopSeries = (which: keyof typeof GAINS) => {
  const run = simLoop(GAINS[which]);
  return {
    sat: (x: number) => sampleAt(run.sat, run.dt, x),
    out: (x: number) => sampleAt(run.out, run.dt, x),
  };
};

export const PARTS = [
  {seg: 's08', letter: 'P', name: 'Proportional', text: 'Pushes in proportion to the error right now.', after: 'Alone, it settles a little off target.'},
  {seg: 's09', letter: 'I', name: 'Integral', text: 'Adds up the error over time, and keeps pushing until it is gone.', after: 'Too much, and the loop swings.'},
  {seg: 's10', letter: 'D', name: 'Derivative', text: 'Reacts to how fast the error is changing.', after: 'It amplifies sensor noise.'},
];

export const SHAPES = [
  {seg: 's11', which: 'hunting' as const, title: 'Hunting', cause: 'Swings and never settles. Too much gain, or a sticking valve.'},
  {seg: 's12', which: 'sluggish' as const, title: 'Sluggish', cause: 'Many minutes to come back. Gains too low.'},
  {seg: 's13', which: 'pi' as const, title: 'Well tuned', cause: 'One bump, then it settles.'},
];

// ---------- the six fingerprints ----------
export type Fault = {
  /** Segment with the fingerprint, and the one with the confirm-it step. */
  seg: string;
  confirmSeg: string;
  name: string;
  short: string;
  /** The lesson's "What the trend shows". */
  shows: string;
  /** The lesson's "Confirm it by". */
  confirm: string;
  trend: {panes: TrendPane[]; series: TrendSeries[]; marks?: TrendMark[]};
};

const flat = (v: number) => () => v;
const pct = [0, 50, 100];

export const FAULTS: Fault[] = [
  {
    seg: 's15',
    confirmSeg: 's16',
    name: 'Stuck actuator',
    short: 'Stuck actuator',
    shows: 'The command moves. The feedback and the process do not.',
    confirm: 'Stroke the valve from 0 to 100% and watch it. Check 24 VAC at the actuator, the linkage, and whether its manual release is engaged.',
    trend: {
      panes: [
        {min: 0, max: 110, ticks: pct, unit: '%', label: 'Valve'},
        {min: 65, max: 75, ticks: [68, 72], unit: '°', label: 'Supply air', weight: 0.7},
      ],
      series: [
        {label: 'Command', colour: LINE.command, fn: (x) => 35 + 65 * sstep(x, 15, 70)},
        {label: 'Feedback', colour: LINE.feedback, fn: (x) => 35 + wobble(x, 0.3, 2)},
        {label: 'Setpoint', colour: LINE.setpoint, fn: flat(68), pane: 1, dash: '10 8', width: 3, quiet: true},
        {label: 'Temperature', colour: LINE.measured, fn: (x) => 71.4 + wobble(x * 0.6, 0.18, 1), pane: 1},
      ],
    },
  },
  {
    seg: 's17',
    confirmSeg: 's18',
    name: 'Drifted sensor',
    short: 'Drifted sensor',
    shows: 'The loop looks perfect: the reading sits on setpoint. But the hall disagrees, and the valve sits somewhere unusual.',
    confirm: 'A calibrated reference beside the sensor.',
    trend: {
      panes: [
        {min: 62, max: 71, ticks: [64, 68], unit: '°', label: 'Supply air'},
        {min: 0, max: 110, ticks: pct, unit: '%', label: 'Valve', weight: 0.7},
      ],
      series: [
        {label: 'Setpoint', colour: LINE.setpoint, fn: flat(68), dash: '10 8', width: 3, quiet: true},
        {label: 'Reading', colour: LINE.measured, fn: (x) => 68 + wobble(x * 0.7, 0.12, 3)},
        {label: 'By a reference', colour: LINE.feedback, fn: (x) => 68 - 4 * sstep(x, 12, 78), dash: '4 10'},
        {label: 'Valve', colour: LINE.command, fn: (x) => 55 + 30 * sstep(x, 12, 78) + wobble(x, 0.6, 4), pane: 1},
      ],
    },
  },
  {
    seg: 's19',
    confirmSeg: 's20',
    name: 'Comms loss',
    short: 'Comms loss',
    shows: 'Every point from one controller goes perfectly flat at the same moment. Other controllers keep moving.',
    confirm: "The last-update time, the controller's heartbeat, the network path, power to the panel.",
    trend: {
      panes: [
        {min: 0, max: 100, label: 'One controller: every point'},
        {min: 0, max: 100, label: 'Another controller', weight: 0.7},
      ],
      series: [
        {label: 'Temperature', colour: LINE.measured, fn: (x) => 74 + wobble(Math.min(x, 45), 7, 1)},
        {label: 'Valve', colour: LINE.command, fn: (x) => 46 + wobble(Math.min(x, 45) * 1.3, 9, 5)},
        {label: 'Fan speed', colour: LINE.feedback, fn: (x) => 20 + wobble(Math.min(x, 45) * 0.8, 6, 8)},
        {label: 'Other', colour: LINE.other, fn: (x) => 66 + wobble(x * 1.1, 9, 11), pane: 1, quiet: true},
        {label: 'Other', colour: theme.cold, fn: (x) => 30 + wobble(x * 0.9, 8, 14), pane: 1, quiet: true},
      ],
      marks: [{at: 45, label: 'the same moment', colour: theme.hot}],
    },
  },
  {
    seg: 's21',
    confirmSeg: 's22',
    name: 'Override left in the priority array',
    short: 'Override left',
    shows: "The program's output and the command disagree. The feedback follows the command.",
    confirm: 'Read the priority array.',
    trend: {
      panes: [{min: 40, max: 100, ticks: [60, 85], unit: '%', label: 'Valve'}],
      series: [
        {label: "Program's output", colour: LINE.other, fn: (x) => 60 + 25 * sstep(x, 30, 62), dash: '10 8'},
        {label: 'Command', colour: LINE.command, fn: flat(60)},
        {label: 'Feedback', colour: LINE.feedback, fn: (x) => 57.6 + wobble(x, 0.35, 6)},
      ],
    },
  },
  {
    seg: 's23',
    confirmSeg: 's24',
    name: 'Hand-Off-Auto left in Hand',
    short: 'Left in Hand',
    shows: 'Speed command and speed feedback disagree, and the feedback is a fixed value. The loop quietly compensates.',
    confirm: "The drive's keypad or the switch position, on site.",
    trend: {
      panes: [
        {min: 0, max: 140, ticks: pct, unit: '%', label: 'Pump speed'},
        {min: 65, max: 71, ticks: [68], unit: '°', label: 'The process still looks fine', weight: 0.6},
      ],
      series: [
        {label: 'Speed command', colour: LINE.command, fn: (x) => 72 - 30 * sstep(x, 10, 85) + wobble(x, 4, 9)},
        {label: 'Speed feedback', colour: LINE.feedback, fn: flat(100)},
        {label: 'Setpoint', colour: LINE.setpoint, fn: flat(68), pane: 1, dash: '10 8', width: 3, quiet: true},
        {label: 'Temperature', colour: LINE.measured, fn: (x) => 68 + wobble(x * 0.7, 0.2, 12), pane: 1, quiet: true},
      ],
    },
  },
  {
    seg: 's25',
    confirmSeg: 's26',
    name: 'Bad scaling',
    short: 'Bad scaling',
    shows: 'The reading is wrong by a factor from the moment of a change. The raw signal is healthy.',
    confirm: 'Compare the raw signal and the range printed on the transmitter with the range set on the input.',
    trend: {
      panes: [
        {min: 30, max: 170, ticks: [68, 136], unit: '°', label: 'Reading on the screen'},
        {min: 0, max: 24, ticks: [4, 20], unit: ' mA', label: 'Raw signal', weight: 0.7},
      ],
      series: [
        {label: 'Reading', colour: LINE.measured, fn: (x) => (x < 40 ? 1 : 2) * (68 + wobble(x * 0.7, 0.5, 15))},
        {label: 'Raw signal', colour: LINE.command, fn: (x) => 14.88 + wobble(x * 0.7, 0.08, 15), pane: 1},
      ],
      marks: [{at: 40, label: 'a change is made', colour: theme.warn}],
    },
  },
];
/** Time axis every fault trend is drawn on. */
export const FAULT_AXIS = {from: 0, to: 100};
export const FAULT_STOPS: Stop[] = FAULTS.map((f) => ({label: f.short}));

/** Example values for the model windows: the explorer's own for these states. */
export const EXAMPLE = {command: 100, feedback: 35, shown: 68, reference: 64, held: 60, asks: 85};
/** The transmitter in the bad scaling tile: its printed range, and the range set on the input. */
export const TX = {lo: 0, hi: 100, setHi: 200, unit: '°F', ma: 14.88, right: '68 °F', wrong: '136 °F'};

// ---------- what a tech checks: the order ----------
export const STEPS = [
  {seg: 's28', q: 'Is it real?', short: 'Is it real?', do: "Find a second source: a neighbouring sensor, the unit's own display, a person with a meter.", catches: [2]},
  {seg: 's29', q: 'Is it the sensor?', short: 'The sensor?', do: 'A calibrated reference beside it. Then the raw signal against the range set on the input.', catches: [1, 5]},
  {seg: 's30', q: 'Is it the output?', short: 'The output?', do: 'Command against feedback: what was asked for, and what happened?', catches: [0, 4]},
  {seg: 's31', q: 'Is it the logic?', short: 'The logic?', do: 'Read the priority array. Then ask what changed: an override, a download, a replaced sensor, a maintenance job.', catches: [3]},
];
export const STEP_STOPS: Stop[] = STEPS.map((s) => ({label: s.q}));

export const SOUNDBITE = 'Prove the sensor, then the actuator, then the logic. In that order.';

export const QUIZ: QuizItem[] = [
  {q: 'On a trend, how do you tell a loop that hunts from one that is sluggish?', a: 'Hunting swings and never settles. Sluggish takes many minutes to come back.'},
  {q: 'The command moves, but the feedback and the process do not. Which fault is it?', a: 'A stuck actuator. Stroke the valve and watch it.'},
  {q: 'The reading sits on setpoint, but the hall disagrees. What do you suspect?', a: 'A drifted sensor. Check it with a calibrated reference beside it.'},
];

// ---------- the end of the series ----------
export const TRACKS: Array<{name: string; episodes: Array<[number, string]>}> = [
  {
    name: 'Power',
    episodes: [
      [1, 'From the utility to the rack'],
      [2, 'The generator'],
      [3, 'UPS and batteries'],
      [4, 'Switchgear, breakers and arc flash'],
      [5, 'PDUs, lugs and infrared scans'],
    ],
  },
  {
    name: 'Cooling',
    episodes: [
      [6, 'Chilled water and chillers'],
      [7, 'Cooling towers'],
      [8, 'CRAHs and containment'],
    ],
  },
  {
    name: 'Operations',
    episodes: [
      [9, 'Redundancy: N, N+1 and 2N'],
      [10, 'Maintenance and MOPs'],
      [11, 'The 2 AM call'],
    ],
  },
  {
    name: 'Controls',
    episodes: [
      [12, 'Controls: layers and signals'],
      [13, 'Modbus and BACnet'],
      [14, 'Loops and the six faults'],
    ],
  },
];
export const FOOTER = 'Episode 14 of 14 · goes with the controls lessons of course days 6 and 10';
