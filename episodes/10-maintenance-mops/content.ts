// Words that appear on screen in episode 10, in one place so they are easy to check against the
// script. The document shown is a generic structure, not any operator's format, and every frame
// that shows it carries an "Example format" tag. The UPS switching steps are a simplified
// outline: the manufacturer's sequence and the site's approved MOP set the real order. Readings
// in steps are examples.
import type {QuizItem} from '../../src/components/Cards';
import type {CheckItem} from '../../src/components/ops/CheckPanel';
import type {DocRow} from '../../src/components/ops/DocCard';
import type {StepEvent} from '../../src/components/ops/StepTimeline';

export const MOP_KIND = 'Method of procedure';
export const MOP_TITLE = 'UPS A: yearly service in maintenance bypass';
export const MOP_TAG = 'Example format';

/** The parts of a MOP, as section rows on the page. */
export const PARTS: DocRow[] = [
  {kind: 'field', label: 'Scope', text: 'Which equipment, by the name on its label'},
  {kind: 'field', label: 'Risk', text: 'What protection the work removes'},
  {kind: 'field', label: 'Prerequisites', text: 'What must be true before step 1'},
  {kind: 'field', label: 'Steps', text: 'Each with an expected result and a checker'},
  {kind: 'field', label: 'Hold points', text: 'Planned stops for a check and a signature'},
  {kind: 'field', label: 'Back-out', text: 'The way back to safe, from each point'},
  {kind: 'field', label: 'Sign-off', text: 'Restored, verified, closed'},
];

/** The procedure that runs in "A MOP in motion". A simplified outline, labelled so on screen. */
export const STEPS: DocRow[] = [
  {kind: 'hold', text: 'Side B verified, with readings', expect: 'On inverter · 42% load · no alarms'},
  {kind: 'step', n: 1, text: 'Transfer the load to static bypass', expect: 'Display: on bypass. Output steady.'},
  {kind: 'step', n: 2, text: 'Close the maintenance bypass breaker', expect: 'Bypass path carries the load'},
  {kind: 'step', n: 3, text: 'Open and isolate the UPS', expect: 'UPS dark. Load unchanged.'},
  {kind: 'step', n: 4, text: 'Lock, tag and test for dead', expect: 'Qualified person confirms'},
  {kind: 'step', n: 5, text: 'Carry out the service', expect: 'Work complete. Tools counted out.'},
  {kind: 'hold', text: 'Ready to restore', expect: 'Checks signed. Locks removed.'},
  {kind: 'step', n: 6, text: 'Return through static bypass', expect: 'Display: on bypass. No alarms.'},
  {kind: 'step', n: 7, text: 'Transfer back to the inverter', expect: 'On inverter. Battery ready.'},
];

/** The same job on the timeline. The lane says what stands behind side A's load. */
export const RUN: StepEvent[] = [
  {when: 'Hold', label: 'Side B verified', amber: true},
  {when: 'Step 1', label: 'Static bypass', lane: {c: 'p', text: 'Raw source: no battery behind side A'}},
  {when: 'Steps 2, 3', label: 'Maintenance bypass'},
  {when: 'Step 4', label: 'Lock, tag, test'},
  {when: 'Step 5', label: 'Service'},
  {when: 'Hold', label: 'Ready to restore', amber: true},
  {when: 'Steps 6, 7', label: 'Back on inverter', lane: {c: 's', text: 'Battery'}},
];
export const RUN_BEFORE = {c: 's', text: 'UPS A inverter and battery'};

/** What a reviewer looks for. */
export const REVIEW: CheckItem[] = [
  {seg: 's27', title: 'A single point of failure', why: 'What protects the load while this unit is out?'},
  {seg: 's28', title: 'Missing verification', why: 'An expected result and a second person, every step.'},
  {seg: 's29', title: 'Vague steps', why: 'Healthy means readings, written down.'},
  {seg: 's30', title: 'No stop condition', why: 'Who can stop the work, and the way back.'},
];

/** "Verify the other side is healthy", written as readings. Examples. */
export const READINGS = ['UPS B on inverter', 'Load 42% of rating', 'Battery charged, breaker closed', 'No active alarms', 'Generators in Auto'];

export const QUIZ: QuizItem[] = [
  {q: 'What are the three kinds of maintenance?', a: 'Preventive, by calendar or run hours. Predictive, from readings. Corrective, after a failure or a finding.'},
  {q: 'What does every step in a MOP need?', a: 'An expected result, and someone who verifies it.'},
  {q: 'What is a hold point?', a: 'A planned stop, until a stated condition is checked and signed.'},
];

export const SOUNDBITE = 'If a step has no expected result, it is not a step. It is a hope.';
