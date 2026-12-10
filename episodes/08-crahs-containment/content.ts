// Words and numbers that appear on screen in episode 8, in one place so they are easy to check
// against the script. Every temperature, speed and time here is a typical value from the
// course's reference site and is labelled as typical (or as one example) where it is shown.
import type {QuizItem} from '../../src/components/Cards';
import type {TimelineEvent} from '../../src/components/Sequence';

/** Typical air temperatures at one CRAH and across the servers (degrees F). */
export const AIR = {ret: 95, supply: 72, inlet: 75, riseLo: 20, riseHi: 30};

/**
 * The ASHRAE recommended range for air at the server inlet: 64.4 to 80.6 F (18 to 27 C).
 * It is a published guideline, so it is shown as one; a site's own limits are site settings.
 */
export const INLET_RANGE = {lo: 64.4, hi: 80.6};

/**
 * One fan fails in one CRAH, from the explorer's "CRAH fan failure" scenario. Clock labels
 * flagged `typical` are drawn in amber: they are one example. The lane under the events shows
 * what has happened to the hall's spare airflow.
 */
export const FAN_FAILURE: TimelineEvent[] = [
  {when: '0 s', label: 'A fan fails'},
  {when: '10 s', label: 'The room compensates', typical: true, carry: {c: 'warm', text: 'Spare airflow: in use'}},
  {when: '3 min', label: 'A local warm-up', typical: true},
  {when: '10 min', label: 'Tech on site', typical: true},
  {when: '45 min', label: 'Fan swapped', typical: true, carry: {c: 'cws', text: 'Restored'}},
];
export const FAN_BEFORE = {c: 'cws' as const, text: 'Spare airflow: in hand'};

/** Where each event sits on the trend panels, 0..1. */
export const FAN_AT = {before: 0, fail: 0.1, comp: 0.2, warm: 0.45, tech: 0.68, swap: 0.9};
/** Nearest rack inlet: 75 F, about 79 F while the unit is short of a fan, then 75 F again. */
export const INLET_TREND: Array<[number, number]> = [[0, 75], [0.12, 75], [0.45, 79], [0.86, 79], [0.96, 75], [1, 75]];
/** Fan speed in the other units: about 65 percent, about 78 percent while they cover, then back. */
export const SPEED_TREND: Array<[number, number]> = [[0, 65], [0.11, 65], [0.2, 78], [0.88, 78], [0.96, 65], [1, 65]];

export const QUIZ: QuizItem[] = [
  {q: 'What is the difference between a CRAH and a CRAC?', a: 'A CRAH uses chilled water from a plant. A CRAC has its own compressor and refrigerant.'},
  {q: 'A containment door is left open. What happens at the server inlets nearby?', a: 'Hot air leaks back and mixes with the supply, so those inlets get warmer.'},
  {q: 'Supply air is as warm as return air, but the screen shows the valve fully open. Why?', a: 'The valve is stuck shut, or its actuator has failed. No water is flowing through the coil.'},
];

export const SOUNDBITE = 'Measure at the server inlet. That is the only temperature the load feels.';
