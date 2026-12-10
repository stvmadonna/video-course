// Words and numbers that appear on screen in episode 13, in one place so they are easy to check
// against the script and the course lessons ("Modbus: numbered boxes of numbers", "BACnet:
// objects, properties and the priority array"). Every address, raw number and command value
// here is an example and is labelled as one where shown.
import type {QuizItem} from '../../src/components/Cards';
import type {CheckItem} from '../../src/components/controls/CheckPanel';
import type {ObjectProp, RegisterRow} from '../../src/components/controls/PointCards';
import {theme} from '../../src/theme';

/** One colour for each protocol, used wherever it is named. */
export const PROTO = {modbus: theme.b, bacnet: theme.a};

/**
 * An example device's holding registers. Address 100 is the one the episode reads; its
 * neighbours are there for the off-by-one trap. 102 and 103 hold one energy total between
 * them (18 x 65536 + 54919 = 1,234,567). 104 is a signed value (65486 means -50 tenths).
 */
export const REGS: RegisterRow[] = [
  {addr: 99, raw: 6000, meaning: 'Frequency · × 0.01 Hz'},
  {addr: 100, raw: 4803, meaning: 'Voltage · × 0.1 V'},
  {addr: 101, raw: 1252, meaning: 'Current · × 0.1 A'},
  {addr: 102, raw: 18, meaning: 'Energy, first half · kWh'},
  {addr: 103, raw: 54919, meaning: 'Energy, second half · kWh'},
  {addr: 104, raw: 65486, meaning: 'Temperature · × 0.1 °F · signed'},
];
/** Index in REGS of the register the episode reads. */
export const READ_ROW = 1;
export const READ = {address: 100, mapNumber: 40101, raw: 4803, scale: '× 0.1', value: '480.3 V', wrong: '4803 V', neighbour: '125.2 V'};

export const TRAPS = [
  {seg: 's10', title: 'The address', row: 2, span: 1, good: ['The map says 40101:', 'address 100 on the wire'], bad: ['Off by one, address 101:', 'the current, shown as volts']},
  {seg: 's11', title: 'Two registers, which first?', row: 3, span: 2, good: ['18 then 54919', '1,234,567 kWh'], bad: ['54919 then 18', '3,599,171,602 kWh']},
  {seg: 's12', title: 'The sign', row: 5, span: 1, good: ['65486 read as signed', '−5.0 °F'], bad: ['65486 read as unsigned', '6548.6 °F']},
];

/** The same supply air temperature as a BACnet object. Property names are the standard's own. */
export const OBJECT = {kind: 'Analog Input 1', code: 'AI'};
export const OBJECT_PROPS: ObjectProp[] = [
  {name: 'Object_Name', value: 'Supply air temperature'},
  {name: 'Present_Value', value: '68.0'},
  {name: 'Units', value: 'degrees Fahrenheit'},
  {name: 'Status_Flags', value: 'none set'},
  {name: 'Reliability', value: 'no fault detected', colour: theme.ok},
];
/** What one example controller holds: one object for each point. */
export const OBJECT_LIST = [
  ['AI 1', 'Supply air temperature'],
  ['AO 1', 'Chilled water valve command'],
  ['BI 1', 'Fan running status'],
  ['BO 1', 'Fan start command'],
  ['AV 1', 'Supply air setpoint'],
];
/** The same temperature as registers: raw 680 at × 0.1 is 68.0. */
export const TEMP_REGS: RegisterRow[] = [
  {addr: 11, raw: 721, meaning: 'Return air temp. · × 0.1 °F'},
  {addr: 12, raw: 680, meaning: 'Supply air temp. · × 0.1 °F'},
  {addr: 13, raw: 55, meaning: 'Valve command · %'},
];

/** The override story, in example values. Slot 16 for the program is typical and varies. */
export const STORY = {program: 60, override: 100, typed: 60, later: 85, programSlot: 16, operatorSlot: 8};

export const CHECKS: CheckItem[] = [
  {seg: 's26', title: 'Map against the device', why: 'Screen and the device’s own display agree.'},
  {seg: 's27', title: 'Overrides left in place', why: 'Read the whole priority array.'},
  {seg: 's28', title: 'Switches left in Hand', why: 'Found at the equipment itself.'},
  {seg: 's29', title: 'Communication loss', why: 'A frozen value should raise an alarm.'},
];

export const QUIZ: QuizItem[] = [
  {q: 'A new meter answers, but the number on the screen is nonsense. Where do you look?', a: 'At the decoding. Check the register map: the address, the scale, the sign, and which register comes first.'},
  {q: 'In a priority array, which slot wins?', a: 'The lowest number that holds a value. An operator at 8 beats a program at 16.'},
  {q: 'An operator typed in the right value instead of releasing an override. What goes wrong?', a: 'The slot stays occupied, so the program is locked out. Relinquish it instead.'},
];

export const SOUNDBITE = 'Modbus tells you a number. BACnet tells you what the number is. Check the map either way.';
export const FOOTER = 'Episode 13 of 14 · goes with the controls lessons of course days 5 and 7';
