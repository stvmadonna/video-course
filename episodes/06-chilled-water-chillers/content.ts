// Words and numbers that appear on screen in episode 6, in one place so they are easy to check
// against the script. Every temperature and time here is a typical value from the course's
// reference site and is labelled as typical (or as one example) where it is shown.
import type {QuizItem} from '../../src/components/Cards';
import type {TimelineEvent} from '../../src/components/Sequence';
import type {LoopTemps} from '../../src/components/cooling/HeatLoops';
import type {LoopKey} from '../../src/components/cooling/heat';

/**
 * Free cooling on a cold day, from the explorer's plate heat exchanger readings: tower water
 * arrives at 55 F and leaves at 67 F; chilled water comes in at 70 F and leaves at 58 F.
 * `out` is the leg carrying heat away, `back` the leg coming back cooled.
 */
export const FREE_COOLING: Partial<Record<LoopKey, LoopTemps>> = {cw: {out: 67, back: 55}};
export const FREE_COOLING_RANGE: Partial<Record<LoopKey, [number, number]>> = {cw: [55, 67]};

/**
 * The chiller trip, from the explorer's "Chiller trip" scenario. Clock labels flagged `typical`
 * are drawn in amber: they are one example, and every site has its own.
 */
export const TRIP: TimelineEvent[] = [
  {when: '0 s', label: 'Chiller 1 trips', carry: {c: 'warm', text: 'Stored cold water only'}},
  {when: '30 s', label: 'Standby called', typical: true},
  {when: '2 min', label: 'Riding through', typical: true},
  {when: '5 min', label: 'Standby loading', typical: true, carry: {c: 'cold', text: 'Chiller 2, with no spare'}},
  {when: '12 min', label: 'Back at setpoint', typical: true},
  {when: 'next', label: 'Find the cause'},
];

/**
 * Trends during the trip, same scenario: [progress through the timeline 0..1, degrees F].
 * Chilled water supply 58, 59, 62, 63 (peak), 58. Rack inlet 75, 78, 80 (peak), 75.
 */
export const TRIP_SUPPLY: Array<[number, number]> = [[0, 58], [0.08, 58], [0.25, 59], [0.45, 62], [0.62, 63], [0.82, 58], [1, 58]];
export const TRIP_INLET: Array<[number, number]> = [[0, 75], [0.14, 75], [0.45, 78], [0.66, 80], [0.86, 75], [1, 75]];
/** Upper end of the ASHRAE recommended range for server inlet air: 80.6 F (27 C). */
export const INLET_LIMIT = 80.6;

export const QUIZ: QuizItem[] = [
  {q: 'What happens to the refrigerant in the evaporator?', a: 'It boils, and takes heat out of the chilled water.'},
  {q: 'A chiller trips. What keeps the hall cool for the next few minutes?', a: 'The cold water already in the loop, as long as the pumps and fans keep running.'},
  {q: 'What is free cooling?', a: 'Cold tower water cools the chilled water through a plate heat exchanger, and the compressors rest.'},
];

export const SOUNDBITE = "Chillers don't make cold. They move heat, and the tower gets rid of it.";
