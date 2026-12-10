// Episode 14: Loops and the six faults. The last episode of the series.
// The script is script.md; the times come from timings.json; this file only says which scene
// covers which segments. A scene starts at its `first` segment and runs to the next scene's.
import React from 'react';
import {EpisodeShell, type SceneDef} from '../../src/components/EpisodeShell';
import type {Timings} from '../../src/lib/timing';
import {Recap, SeriesEnd, Soundbite} from './scenes/closing';
import {Faults, Hidden} from './scenes/faults';
import {Hook, LoopOnCrah} from './scenes/loop';
import {Order} from './scenes/order';
import {Pid, Shapes} from './scenes/pid';
import timingsJson from './timings.json';

// courseDay is text here ("6 and day 10": the two course days whose controls lessons this goes
// with), and there is no `next`: the closing scene ends the series.
export const timings = timingsJson as unknown as Timings;

export const scenes: SceneDef[] = [
  {id: 'hook', first: 's01', component: Hook},
  {id: 'loop', first: 's03', component: LoopOnCrah},
  {id: 'pid', first: 's07', component: Pid},
  {id: 'shapes', first: 's11', component: Shapes},
  {id: 'faults', first: 's14', component: Faults},
  {id: 'hidden', first: 's27', component: Hidden},
  {id: 'order', first: 's28', component: Order},
  {id: 'soundbite', first: 's32', component: Soundbite},
  {id: 'recap', first: 's34', component: Recap},
  {id: 'series-end', first: 's40', component: SeriesEnd},
];

export const Episode: React.FC = () => <EpisodeShell timings={timings} scenes={scenes} />;
