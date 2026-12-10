// Episode 2: The generator.
// The script is script.md; the times come from timings.json; this file only says which scene
// covers which segments. A scene starts at its `first` segment and runs to the next scene's.
import React from 'react';
import {EpisodeShell, type SceneDef} from '../../src/components/EpisodeShell';
import type {Timings} from '../../src/lib/timing';
import {End, Recap, Soundbite} from './scenes/closing';
import {Checks, Stops} from './scenes/lists';
import {Parts} from './scenes/parts';
import {Hook} from './scenes/site';
import {Parallel, Start} from './scenes/start';
import timingsJson from './timings.json';

export const timings = timingsJson as Timings;

export const scenes: SceneDef[] = [
  {id: 'hook', first: 's01', component: Hook},
  {id: 'parts', first: 's04', component: Parts},
  {id: 'start', first: 's12', component: Start},
  {id: 'parallel', first: 's18', component: Parallel},
  {id: 'stops', first: 's22', component: Stops},
  {id: 'checks', first: 's27', component: Checks},
  {id: 'soundbite', first: 's33', component: Soundbite},
  {id: 'recap', first: 's35', component: Recap},
  {id: 'end', first: 's41', component: End},
];

export const Episode: React.FC = () => <EpisodeShell timings={timings} scenes={scenes} />;
