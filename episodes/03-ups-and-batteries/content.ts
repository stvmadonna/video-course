// Words and numbers that appear on screen in episode 3, in one place so they are easy to check
// against the script. Every number here is a typical value and is labelled as one where shown.
// Sources: course day 2 (UPS), the explorer's UPS notes and its "UPS fault to bypass" scenario.
import type {QuizItem} from '../../src/components/Cards';
import type {ListItem} from '../../src/components/power/ListPanel';
import type {TimelineEvent} from '../../src/components/Sequence';

/**
 * One outage, seen from the UPS. Labels flagged `typical` are typical values (drawn in amber);
 * the real ones are site settings. Source: the explorer's utility-outage scenario (start delay
 * 1 to 3 s, transfer at about 10 s, rectifier ramp over 10 to 30 s).
 */
export const DISCHARGE: TimelineEvent[] = [
  {when: '0 s', label: 'Input lost', carry: {c: 's', text: 'Battery'}},
  {when: '1 to 3 s', label: 'Engines called', typical: true},
  {when: 'about 10 s', label: 'Generator power arrives', typical: true},
  {when: '10 to 30 s more', label: 'Rectifier ramps in', typical: true, carry: {c: 'g', text: 'Generators, through the rectifier'}},
  {when: 'then', label: 'Battery recharges'},
];

/** What goes wrong: the explorer's failure states, in the order the script tells them. */
export const FAULTS: ListItem[] = [
  {seg: 's21', title: 'Inverter fault', why: 'Straight to static bypass.'},
  {seg: 's22', title: 'Capacitors at end of life', why: 'The electrolyte dries out with age.'},
  {seg: 's23', title: 'Fans and filters', why: 'Less air, hotter electronics.'},
  {seg: 's24', title: 'Overload', why: 'Above its rating only briefly.'},
  {seg: 's25', title: 'Battery thermal runaway', why: 'Heat, more current, more heat.'},
];

export const CHECKS: ListItem[] = [
  {seg: 's27', title: 'Readings on every block', why: 'Trended. The total can hide one bad block.'},
  {seg: 's28', title: 'Battery room temperature', why: 'Heat shortens battery life fast.'},
  {seg: 's29', title: 'Alarms and the event log', why: 'For transfers nobody noticed.'},
  {seg: 's30', title: 'Capacitor and fan age', why: "Against the manufacturer's schedule."},
  {seg: 's31', title: 'Planned transfer to bypass', why: 'And back, under a written procedure.'},
];

export const QUIZ: QuizItem[] = [
  {q: 'In normal running, what feeds the load?', a: 'The inverter, always.'},
  {q: 'The display says load on static bypass. What has that side lost?', a: 'Its battery protection. It is on raw source power.'},
  {q: "Why is the string's total voltage not enough to trust a battery?", a: 'Because one weak or open block can hide inside a normal total.'},
];

export const SOUNDBITE = 'On double conversion there is nothing to switch. On bypass there is nothing protecting the load.';
