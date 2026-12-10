// Words and numbers that appear on screen in episode 2, in one place so they are easy to check
// against the script. Every number here is a typical value (or a common code minimum) and is
// labelled as one where shown. Sources: course day 3 (generators), day 4 (the transfer), and the
// explorer's generator and transfer-switch notes.
import type {QuizItem} from '../../src/components/Cards';
import type {ListItem} from '../../src/components/power/ListPanel';
import type {TimelineEvent} from '../../src/components/Sequence';

/** The four things that have to go right in the start window (the hook). */
export const FOUR = [
  {title: 'Signal answered', sub: 'Controller in Auto'},
  {title: 'Batteries crank', sub: 'Starting batteries'},
  {title: 'Engine fires', sub: 'Fuel and a warm block'},
  {title: 'Speed and voltage', sub: 'In range, then transfer'},
];

/**
 * The start, on a clock. Labels flagged `typical` are typical values (drawn in amber); the real
 * ones are site settings. Source: the study guide's start sequence (0 s, about 2 s, about 5 to
 * 8 s, within 10 s) and the transfer switch notes (start delay 1 to 3 s).
 */
export const START: TimelineEvent[] = [
  {when: '0 s', label: 'Utility lost', carry: {c: 's', text: 'UPS battery'}},
  {when: '1 to 3 s', label: 'Start signal', typical: true},
  {when: 'then', label: 'Batteries crank'},
  {when: 'then', label: 'Engine fires'},
  {when: '5 to 8 s', label: 'Speed and voltage', typical: true},
  {when: 'about 10 s', label: 'Transfer', typical: true, carry: {c: 'g', text: 'Generator'}},
  {when: 'next minutes', label: 'Batteries recharge'},
];

/** What stops a generator: the explorer's five failure states, in the order the script tells them. */
export const STOPS: ListItem[] = [
  {seg: 's22', title: 'It never starts', why: 'Weak starting batteries, or a controller left in Off.'},
  {seg: 's23', title: 'It will not synchronize', why: 'Running, breaker open: it adds nothing.'},
  {seg: 's24', title: 'It starves of fuel', why: 'Plugged filters, or a day tank not refilling.'},
  {seg: 's25', title: 'It overheats', why: 'A clogged radiator shows only under real load.'},
  {seg: 's26', title: 'Reverse power', why: 'Spun by the others, tripped off the bus.'},
];

export const CHECKS: ListItem[] = [
  {seg: 's28', title: 'Starting batteries and charger', why: 'Where most failed starts begin.'},
  {seg: 's29', title: 'Block heater, fuel, coolant', why: 'Warm, and at level.'},
  {seg: 's30', title: 'Monthly run under real load', why: 'Started from the transfer point. Readings compared with last month.'},
  {seg: 's31', title: 'Yearly load bank test', why: 'Where monthly runs are too light.'},
  {seg: 's32', title: 'Controller back in Auto', why: 'The last check before leaving the yard.'},
];

export const QUIZ: QuizItem[] = [
  {q: 'What is the most common reason a standby generator fails to start?', a: 'Weak or dead starting batteries.'},
  {q: 'What must match before a second generator closes onto a live bus?', a: 'Voltage, frequency and timing.'},
  {q: 'Why run it under load, and not just start it?', a: 'Because fuel, cooling and load sharing only show their faults under load.'},
];

export const SOUNDBITE = 'A generator that starts is not proven. A generator that carries load is.';
