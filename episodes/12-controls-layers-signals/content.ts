// Words and numbers that appear on screen in episode 12, in one place so they are easy to check
// against the script and the course lessons ("The three layers", "Field devices and signals").
// Every number here is an example or a typical value and is labelled as one where shown.
import type {QuizItem} from '../../src/components/Cards';
import type {CheckItem} from '../../src/components/controls/CheckPanel';
import type {Layer, LayerGeom, LayerLink} from '../../src/components/controls/LayerStack';
import type {Stop} from '../../src/components/Sequence';
import {flow, theme} from '../../src/theme';

/** The three layers, top to bottom. The roles are the course lesson's own words. */
export const LAYERS: Layer[] = [
  {tag: 'Layer 3', name: 'Supervisory', role: 'Screens that watch', colour: theme.cold, items: [{label: 'BMS', sub: 'mechanical plant'}, {label: 'EPMS', sub: 'power path'}, {label: 'Operator screen', sub: 'alarms and trends'}]},
  {tag: 'Layer 2', name: 'Controllers', role: 'Boxes that decide', colour: theme.ok, items: [{label: 'Controller', sub: 'air handler'}, {label: 'Controller', sub: 'pumps'}, {label: 'Controller', sub: 'chiller'}]},
  {tag: 'Layer 1', name: 'Field devices', role: 'Things that measure and move', colour: theme.warn, items: [{label: 'Temperature sensor', sub: 'measures', dir: 'up'}, {label: 'Pressure sensor', sub: 'measures', dir: 'up'}, {label: 'Valve actuator', sub: 'moves'}, {label: 'Fan drive', sub: 'moves'}]},
];
export const LINKS: LayerLink[] = [
  {kind: 'net', label: 'Network', sub: 'many points on one cable'},
  {kind: 'wires', label: 'Wires', sub: 'one signal per pair'},
];
/** The stack leaves a column on the right for the "control" and "visibility" brackets. */
export const STACK_GEOM: LayerGeom = {x: 60, y: 138, w: 1470, h: 700, gap: 84, titleW: 372};

/** Four kinds of point. Examples are the course lesson's. */
export const POINTS = [
  {code: 'AI', name: 'Analog input', dir: 'in' as const, wave: 'analog' as const, what: 'A value that varies, coming in.', example: 'supply air temperature'},
  {code: 'AO', name: 'Analog output', dir: 'out' as const, wave: 'analog' as const, what: 'A varying command, going out.', example: 'valve position'},
  {code: 'BI', name: 'Binary input', dir: 'in' as const, wave: 'binary' as const, what: 'An on or off status, coming in.', example: 'fan running', aka: 'PLC documents say digital input, DI'},
  {code: 'BO', name: 'Binary output', dir: 'out' as const, wave: 'binary' as const, what: 'A start or stop command, going out.', example: 'start a fan', aka: 'PLC documents say digital output, DO'},
];

/**
 * The example transmitter on the gauge: the one in the course's 4 to 20 mA exercise. Its label
 * reads "4 to 20 mA = 0 to 100 degrees F". The wrong range is the exercise's too.
 */
export const TX = {lo: 0, hi: 100, unit: '°F', wrongHi: 150};

/** A reading's four hops from the duct to the screen. */
export const HOPS: Stop[] = [
  {label: 'Sensor'},
  {label: 'Wire and terminal'},
  {label: 'Controller and its input'},
  {label: 'Network to the screen'},
];
export const STRIP_Y = 92;

/** Example read-outs, the explorer's own for this panel. */
export const EXAMPLE = {setpoint: 68, shown: 68, handheld: 64, command: 100, feedback: 35};

export const CHECKS: CheckItem[] = [
  {seg: 's28', title: 'Device against screen', why: 'A calibrated meter beside the sensor.'},
  {seg: 's29', title: 'Command against feedback', why: 'What was asked for, and what happened.'},
  {seg: 's30', title: 'Terminals', why: 'Tight, and labelled to match the wiring diagram.'},
  {seg: 's31', title: 'The points list', why: 'Every point: type, range, where it lands.'},
];

/** An example points list for the panel in the model (its modules are DO, DI, AO, AO, AI, AI). */
export const POINTS_LIST: Array<[string, string, string, string]> = [
  ['Supply air temperature', 'AI', '0 to 100 °F', 'AI-1'],
  ['Valve position feedback', 'AI', '0 to 100%', 'AI-2'],
  ['Valve command', 'AO', '0 to 100%', 'AO-1'],
  ['Fan speed command', 'AO', '0 to 100%', 'AO-2'],
  ['Fan running', 'BI', 'on or off', 'DI-1'],
  ['Fan start', 'BO', 'start or stop', 'DO-1'],
];

export const QUIZ: QuizItem[] = [
  {q: 'The BMS server goes down. What happens to the cooling?', a: 'It should keep running. Control lives in the controllers. You lose sight, alarms and remote commands.'},
  {q: 'Why does 4 to 20 mA start at 4?', a: 'So that zero can only mean a fault: a broken wire or a dead transmitter.'},
  {q: 'The command says 100% and the feedback says 35%. What does that tell you?', a: 'The valve did not obey. Look at the actuator before the program.'},
];

export const SOUNDBITE = 'When a screen and a meter disagree, walk the signal one hop at a time.';
export const FOOTER = 'Episode 12 of 14 · goes with the controls lessons of course days 3 and 4';

export const SIG = {reading: flow.sig, command: flow.a, power: flow.p};
