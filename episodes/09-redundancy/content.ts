// Words and numbers that appear on screen in episode 9, in one place so they are easy to check
// against the script. The unit counts are this example site's (the explorer's site model: two
// generators, a UPS on each of two sides, two chillers, six CRAHs) and are labelled as an example
// where shown. The load percentages are examples too. Nothing here is a rating or a tier claim.
import type {QuizItem} from '../../src/components/Cards';
import type {CheckItem} from '../../src/components/ops/CheckPanel';
import type {StepEvent} from '../../src/components/ops/StepTimeline';
import {theme} from '../../src/theme';

/** Where each counted unit sits in the 3D site model (metres): a point on top of the unit. */
export const AT = {
  gen1: [-13, 4.5, 1] as [number, number, number],
  gen2: [-13, 4.5, -4.6] as [number, number, number],
  ch1: [4.3, 2.9, -4] as [number, number, number],
  ch2: [4.3, 2.9, -6.8] as [number, number, number],
  crah: [-9, -5.4, -1.8, 1.8, 5.4, 9].map((z) => [13.2, 2.4, z] as [number, number, number]),
  ups: [4.6, 2.4, 5] as [number, number, number],
  sideb: [39, 2.5, -3.2] as [number, number, number],
  racks: [25, 2.6, 0] as [number, number, number],
  tank: [10.6, 3.2, -10.6] as [number, number, number],
  hall: [24, 2.6, -3] as [number, number, number],
};

/** The catch: N+1 during maintenance is N. The lane is the chiller plant's redundancy. */
export const CATCH: StepEvent[] = [
  {when: 'Normal', label: 'Two chillers ready'},
  {when: 'Planned', label: 'Chiller 2 out for service', lane: {c: theme.warn, text: 'N: no spare'}},
  {when: 'Unplanned', label: 'Chiller 1 trips', lane: {c: '#ef4444', text: 'Below N'}},
  {when: 'Typically minutes', label: 'Riding on stored water', amber: true},
];
export const CATCH_BEFORE = {c: theme.ok, text: 'N+1'};

/** 2N loading, two cases. Percent of one side's rating. Examples, not limits. */
export const LOAD_OK = {each: 42, after: 84};
export const LOAD_BAD = {each: 60, after: 120};

export const CHECKS: CheckItem[] = [
  {seg: 's29', title: 'What does the load need now?', why: 'N today, not on the day the site was built.'},
  {seg: 's30', title: 'What is really available?', why: 'In alarm or out of automatic does not count.'},
  {seg: 's31', title: 'What is left during the work?', why: 'Say it as a count: N+1 becomes N.'},
  {seg: 's32', title: 'What does the next failure do?', why: 'And how fast can this unit go back?'},
];

export const QUIZ: QuizItem[] = [
  {q: 'What does N stand for?', a: 'The number of units the load needs, with no spare.'},
  {q: 'A plant built N+1 has one unit out for service. What is it at now?', a: 'N. One more failure, and it cannot carry the load.'},
  {q: 'In a 2N design, how heavily can each side be loaded?', a: 'Below half of its rating, so one side can carry everything.'},
];

export const SOUNDBITE = 'Before you take a unit out, say what the site is at now, and what it will be at when you are done.';
