// Words and numbers that appear on screen in episode 4, in one place so they are easy to check
// against the script. This is safety content: the steps are principles, not a procedure, and no
// distance, energy or protective-equipment figure is shown as universal. Sources: course day 5
// (switchgear, breakers and electrical safety) and the explorer's LV switchgear notes.
import type {QuizItem} from '../../src/components/Cards';
import type {ListItem} from '../../src/components/power/ListPanel';

/** Why a breaker trips, and how fast. */
export const TRIPS: Array<{name: string; how: string; speed: number; colour: 'warn' | 'hot' | 'batt'}> = [
  {name: 'Overload', how: 'Trips slowly: the bigger the overload, the sooner', speed: 0.9, colour: 'warn'},
  {name: 'Short circuit', how: 'Trips at once', speed: 0.06, colour: 'hot'},
  {name: 'Ground fault', how: 'Current leaking to grounded metal', speed: 0.3, colour: 'batt'},
];

/** The three positions of a draw-out breaker. */
export const POSITIONS = ['Connected', 'Test', 'Disconnected'];

/** Safe work, in order. Principles: the site's written procedure is the authority. */
export const STEPS: ListItem[] = [
  {seg: 's20', title: 'Plan', why: 'Find every source that can feed it.'},
  {seg: 's21', title: 'De-energize', why: 'Open the breaker. Rack it out where the gear allows.'},
  {seg: 's22', title: 'Lock out and tag out', why: 'So it cannot be closed while anyone is working.'},
  {seg: 's23', title: 'Test for absence of voltage', why: 'Meter proven before and after.'},
  {seg: 's24', title: 'Then work', why: 'Site procedures and the label govern.'},
];

export const CHECKS: ListItem[] = [
  {seg: 's26', title: 'Infrared scans under load', why: 'One lug hotter than its twins.'},
  {seg: 's27', title: 'Breaker maintenance records', why: 'Last operated, last trip tested.'},
  {seg: 's28', title: 'Trip settings', why: 'Against the coordination study.'},
  {seg: 's29', title: 'Arc flash labels', why: 'Current, from a current study.'},
];

export const QUIZ: QuizItem[] = [
  {q: 'A fault on one feeder. Which breaker should trip?', a: 'The one nearest the fault, and only that one.'},
  {q: 'What three things set how bad an arc flash is?', a: 'The fault current, the time to clear it, and the distance.'},
  {q: 'A breaker is open, locked and tagged. What is still missing before anyone touches the bus?', a: 'A test for absence of voltage, with a proven meter.'},
];

export const SOUNDBITE = 'Test before touch. A breaker that says open has not proved the bus is dead.';
