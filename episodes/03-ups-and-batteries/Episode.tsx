// Episode 3: UPS and batteries.
// The script is script.md; the times come from timings.json; this file only says which scene
// covers which segments. A scene starts at its `first` segment and runs to the next scene's.
import React from 'react';
import {EpisodeShell, type SceneDef} from '../../src/components/EpisodeShell';
import type {Timings} from '../../src/lib/timing';
import {End, Recap, Soundbite} from './scenes/closing';
import {Hook, Inside} from './scenes/inside';
import {Checks, Faults} from './scenes/lists';
import {Bypass, Discharge, Exposed} from './scenes/modes';
import timingsJson from './timings.json';

export const timings = timingsJson as Timings;

export const scenes: SceneDef[] = [
  {id: 'hook', first: 's01', component: Hook},
  {id: 'inside', first: 's04', component: Inside},
  {id: 'discharge', first: 's12', component: Discharge},
  {id: 'bypass', first: 's16', component: Bypass},
  {id: 'exposed', first: 's19', component: Exposed},
  {id: 'faults', first: 's21', component: Faults},
  {id: 'checks', first: 's26', component: Checks},
  {id: 'soundbite', first: 's32', component: Soundbite},
  {id: 'recap', first: 's34', component: Recap},
  {id: 'end', first: 's40', component: End},
];

export const Episode: React.FC = () => <EpisodeShell timings={timings} scenes={scenes} />;
