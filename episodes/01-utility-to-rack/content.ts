// Words and numbers that appear on screen in episode 1, in one place so they are easy to check
// against the script. Every number here is a typical value and is labelled as one where shown.
import type {QuizItem} from '../../src/components/Cards';
import type {Stop, TimelineEvent} from '../../src/components/Sequence';

/** The ten stops from the utility to the server. */
export const STOPS: Stop[] = [
  {label: 'Utility feed', short: 'Utility feed'},
  {label: 'Transformer', short: 'Transformer'},
  {label: 'Service switchgear', short: 'Service switchgear'},
  {label: 'Transfer point', short: 'Transfer point'},
  {label: 'Distribution switchgear', short: 'Distribution switchgear'},
  {label: 'UPS', short: 'UPS'},
  {label: 'PDU', short: 'PDU'},
  {label: 'Branch circuits, RPP or busway', short: 'Branch circuits'},
  {label: 'Rack PDUs, side A and side B', short: 'Rack PDUs'},
  {label: 'Server power supplies', short: 'Server power supplies'},
];
export const TRANSFER_STOP = 3;
/** Where the path strip sits, just under the chapter bar. */
export const STRIP_Y = 92;

/** Where each stop sits in the 3D site model (metres), for the numbered badges. */
export const STOP_AT: Array<[number, number, number]> = [
  [-22.75, 5.2, 8],
  [-8.3, 2.7, 8],
  [3, 2.9, 9.6],
  [6.9, 2.9, 9.6],
  [9.9, 2.9, 9.6],
  [4.6, 2.7, 5],
  [15.3, 2.5, 7.2],
  [19.5, 3.1, 8.4],
  [24.5, 2.6, 8.4],
  [29.5, 2.6, 8.4],
];

/**
 * Outage timeline. Clock labels flagged `typical` are typical values (drawn in amber); the real
 * ones are site settings. Source: the explorer's ATS notes and the course's "confirm with your
 * technicians" list, which flag the timer values as typical only.
 */
export const OUTAGE: TimelineEvent[] = [
  {when: '0 s', label: 'Utility lost', carry: {c: 's', text: 'UPS battery'}},
  {when: '1 to 3 s', label: 'Start signal', typical: true},
  {when: 'about 10 s', label: 'Engines at speed', typical: true},
  {when: 'then', label: 'Transfer', carry: {c: 'g', text: 'Generators'}},
  {when: 'next minutes', label: 'Batteries recharge'},
  {when: 'later', label: 'Utility returns'},
  {when: '5 to 30 min', label: 'Retransfer', typical: true, carry: {c: 'a', text: 'Utility'}},
  {when: 'about 5 min', label: 'Cooldown, stop', typical: true},
];

export const QUIZ: QuizItem[] = [
  {q: 'What carries the servers in the first seconds of an outage?', a: 'The UPS, from its batteries.'},
  {q: 'Where do the generators join the path?', a: 'At the transfer point: an ATS, or a pair of breakers in the switchgear.'},
  {q: 'Why wait before going back to the utility?', a: 'To be sure it is stable, so one outage does not become two.'},
];

export const SOUNDBITE = 'Everything downstream of the transfer point gets generator backup, and the UPS covers the gap.';
