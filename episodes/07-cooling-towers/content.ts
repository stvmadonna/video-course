// Words and numbers that appear on screen in episode 7, in one place so they are easy to check
// against the script. Every temperature, week and reading here is a typical value from the
// course's reference site and is labelled as typical (or as one example) where it is shown.
import type {QuizItem} from '../../src/components/Cards';
import type {TimelineEvent} from '../../src/components/Sequence';

/**
 * One tower on a typical design day, from the explorer's cooling tower readings: water arrives
 * at 95 F and leaves at 85 F with an outdoor wet-bulb of 78 F, so the approach is 7 F.
 */
export const TOWER = {inn: 95, out: 85, wb: 78};

/**
 * The slow failure, from the explorer's "Cooling tower fouling" scenario. Clock labels flagged
 * `typical` are drawn in amber: they are one example. The lane under the events shows the
 * tower's approach (water leaving minus wet-bulb): 7 F, then 10 F, then 15 F on the hot day.
 */
export const FOULING: TimelineEvent[] = [
  {when: 'Week 1', label: 'Treatment slips', typical: true},
  {when: 'Week 4', label: 'Scale forms', typical: true, carry: {c: 'warm', text: '10°F: widening'}},
  {when: 'Week 6', label: 'Chiller works harder', typical: true},
  {when: 'Hot day', label: 'Chiller 1 trips', carry: {c: 'hot', text: '15°F: cannot keep up'}},
  {when: '+5 min', label: 'Standby trips too', typical: true},
];
export const FOULING_BEFORE = {c: 'cws' as const, text: '7°F: normal'};

/**
 * Trends through the same scenario: [progress through the timeline 0..1, value].
 * Approach 7, 7, 10, 10, 15. Water to the chillers 85, 85, 88, 88, 93 (degrees F). Both hold
 * their week 4 values until the hot day, as the scenario does, and step up there.
 * Conductivity (dissolved minerals) 1,200, 1,900, 2,900 microsiemens per centimetre.
 */
export const FOULING_AT = {week0: 0, week1: 0.17, week4: 0.36, week6: 0.55, beforeHot: 0.68, hot: 0.76, plus5: 0.94};
export const APPROACH_TREND: Array<[number, number]> = [[0, 7], [0.17, 7], [0.36, 10], [0.68, 10], [0.76, 15], [1, 15]];
export const WATER_TREND: Array<[number, number]> = [[0, 85], [0.17, 85], [0.36, 88], [0.68, 88], [0.76, 93], [1, 93]];
/** For the chemistry log check: six weeks, [progress 0..1, value]. */
export const LOG_CONDUCTIVITY: Array<[number, number]> = [[0, 1200], [0.17, 1900], [0.67, 2900], [1, 2900]];
export const LOG_APPROACH: Array<[number, number]> = [[0, 7], [0.17, 7], [0.67, 10], [1, 10]];

export const QUIZ: QuizItem[] = [
  {q: 'What is the lowest temperature a tower can cool water toward?', a: 'The outdoor wet-bulb temperature. The approach is the gap that remains.'},
  {q: 'Why does a tower need blowdown and make-up water?', a: 'Evaporation leaves minerals behind. Blowdown drains them away, and make-up replaces the water.'},
  {q: 'On a hot day both chillers trip, one after the other. Why did the spare not help?', a: 'They shared a cause: the same warm tower water.'},
];

export const SOUNDBITE = 'Watch the approach. A tower that is slowly losing shows it there first.';
