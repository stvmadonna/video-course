// Words and numbers that appear on screen in episode 11, in one place so they are easy to check
// against the script. One made-up incident runs through the episode: a fan fails in one air
// handler (CRAH 3) of an N+1 gallery of six. Every clock time, temperature and fan speed here is
// an example and is labelled so where shown. Who must be called, and how fast, is set by each
// operator: nothing here is an escalation path or a severity level.
import type {QuizItem} from '../../src/components/Cards';
import type {CheckItem} from '../../src/components/ops/CheckPanel';
import type {DocRow} from '../../src/components/ops/DocCard';
import type {StepEvent} from '../../src/components/ops/StepTimeline';
import {theme} from '../../src/theme';

/** Where things sit in the 3D site model (metres). The six air handlers run along the hall. */
export const AT = {
  crah: [-9, -5.4, -1.8, 1.8, 5.4, 9].map((z) => [13.2, 2.4, z] as [number, number, number]),
  hall: [24, 2.6, 0] as [number, number, number],
};
/** Which of the six is "CRAH 3" in this story. */
export const FAILED = 3;

export const QUESTIONS: CheckItem[] = [
  {seg: 's04', title: 'Safety', why: 'Is anyone hurt or in danger?'},
  {seg: 's06', title: 'Load and the clock', why: 'Is the load up? How long do we have?'},
  {seg: 's07', title: 'What you see', why: 'Readings, not conclusions.'},
  {seg: 's08', title: 'One at a time', why: 'Ask, listen, repeat it back.'},
];

export const READ: CheckItem[] = [
  {seg: 's15', title: 'Alarms, by time', why: 'The earliest is usually nearest the cause.'},
  {seg: 's16', title: 'Trends', why: 'One unit, or the plant behind it?'},
  {seg: 's17', title: 'Walk it', why: "Read the unit's own display."},
  {seg: 's18', title: 'Do not trust one sensor', why: 'Check it against its neighbours.'},
];

export type Alarm = {time: string; source: string; text: string; sev: 'hot' | 'warn'};
/** The alarm list, oldest first. Example times. */
export const ALARMS: Alarm[] = [
  {time: '02:03:41', source: 'CRAH 3', text: 'Fan 2 fault', sev: 'hot'},
  {time: '02:03:48', source: 'CRAH 3', text: 'Airflow low', sev: 'warn'},
  {time: '02:04:05', source: 'CRAH 2 and 4', text: 'Fan speed high', sev: 'warn'},
  {time: '02:04:12', source: 'Hall 1, row 6', text: 'Inlet temperature high', sev: 'hot'},
];

/** What an escalation contains. */
export const ESCALATION: DocRow[] = [
  {kind: 'field', label: 'What', text: 'One fan failed in CRAH 3'},
  {kind: 'field', label: 'Where', text: 'Hall 1, air handler gallery'},
  {kind: 'field', label: 'Since', text: '02:04'},
  {kind: 'field', label: 'Done', text: 'Five units carrying. Planned work paused.'},
  {kind: 'field', label: 'Next update', text: '02:30'},
];

/** A generic emergency procedure page. Example format, not any operator's. */
export const EOP: DocRow[] = [
  {kind: 'step', n: 1, text: 'Confirm people are safe', expect: 'No one hurt. No smoke or water.'},
  {kind: 'step', n: 2, text: 'Confirm the other units carry the hall', expect: 'Inlet temperatures holding'},
  {kind: 'step', n: 3, text: 'Stop planned work on the cooling path', expect: 'Work paused and logged'},
  {kind: 'step', n: 4, text: 'Escalate, and agree the next update', expect: 'Call made. Time agreed.'},
  {kind: 'hold', text: 'Repair follows its own approved procedure'},
];

/** The incident as it will be written up. The lane is the air handler count. */
export const INCIDENT: StepEvent[] = [
  {when: '02:03', label: 'Fan fault', lane: {c: theme.warn, text: 'N: no spare'}},
  {when: '02:04', label: 'Alarm and call'},
  {when: '02:06', label: 'Stable'},
  {when: '02:12', label: 'Walked'},
  {when: '02:14', label: 'Escalated'},
  {when: '02:55', label: 'Fan replaced', lane: {c: theme.ok, text: 'N+1'}},
];
export const INCIDENT_BEFORE = {c: theme.ok, text: 'N+1'};

export const QUIZ: QuizItem[] = [
  {q: 'What is the first question on any incident call?', a: 'Is anyone hurt or in danger?'},
  {q: 'A unit has failed and the hall is warm. What comes before finding the cause?', a: 'Stabilise. Confirm the remaining units are carrying the load, and stop any work that leans on them.'},
  {q: 'What goes into an escalation?', a: 'What happened, where, since when, what has been done, and the time of the next update.'},
];

export const SOUNDBITE = 'Stabilise, then diagnose, then fix. And write down the time at each step.';
