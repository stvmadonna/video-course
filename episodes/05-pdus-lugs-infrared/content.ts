// Words and numbers that appear on screen in episode 5, in one place so they are easy to check
// against the script. Sources: course day 9 (from the UPS to the rack, and the monitoring), the
// explorer's PDU and rack notes, and its "Hot lug on an infrared scan" scenario.
import type {QuizItem} from '../../src/components/Cards';
import type {ListItem} from '../../src/components/power/ListPanel';

/** Three common ways from the PDU to a rack. */
export const WAYS = [
  {n: 1, head: 'Whips', sub: "Cables from the PDU's own panels"},
  {n: 2, head: 'An RPP', sub: 'A remote power panel near the racks'},
  {n: 3, head: 'Busway', sub: 'Overhead, with a tap box for each rack'},
];

/** Two common output voltages. Sites differ: the nameplate is the authority. */
export const VOLTAGES = 'Two common outputs: 415/240 V and 208/120 V. Sites differ.';

/** The rule of thumb for a rack fed from two sides. Typical, and labelled so on screen. */
export const RULE = {each: 0.4, limit: 0.8, over: 0.55};

/**
 * The explorer's infrared finding: phase B of a feeder's lugs at 68°C, its twins at 41°C under
 * the same current. An example, shown as one. `level` is where each sits on the colour ramp.
 */
export const TWINS = {names: ['Phase A', 'Phase B', 'Phase C'], temps: [41, 68, 41], level: [0.5, 1, 0.5], odd: 1, delta: '27°C above its twins'};

/** Phase currents for the balance picture: balanced, then one phase heavy. Examples. */
export const BALANCE = {names: ['Phase A', 'Phase B', 'Phase C'], even: [262, 258, 265], uneven: [318, 204, 263], odd: 0};

/** What happens to a finding. */
export const AFTER = ['A work order', 'A planned repair, power off', 'A second scan, under load'];

/** Severity bands exist, but their numbers belong to the site's standard. */
export const BANDS = ['Watch it', 'Plan a repair', 'Repair now'];

export const SEES = ['Current on every circuit', 'Load on each phase', 'Breaker positions'];
export const BLIND = ['A loose joint', 'A hot lug that still carries normal current'];

export const CHECKS: ListItem[] = [
  {seg: 's24', title: 'Infrared scans under load', why: 'Compared with twins. Scanned again after the repair.'},
  {seg: 's25', title: 'Torque marks', why: 'A paint line shows if a bolt has moved.'},
  {seg: 's26', title: 'Panel schedules against labels', why: 'A wrong label opens the wrong breaker.'},
  {seg: 's27', title: 'Phase balance and branch loading', why: 'From the monitoring reports.'},
];

export const QUIZ: QuizItem[] = [
  {q: 'Why keep each rack circuit under about 40% of its breaker?', a: 'So that when the other side is lost, it doubles and still stays under 80%.'},
  {q: 'Why does an infrared scan have to be done under load?', a: 'Because a loose joint only heats when current flows through it.'},
  {q: 'What can the monitoring not see?', a: 'A loose connection. It carries normal current until it fails.'},
];

export const SOUNDBITE = 'Compare a connection with its twins on the other phases. The odd one out is the finding.';
