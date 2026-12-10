// Episode 4: Switchgear, breakers and arc flash.
// The script is script.md; the times come from timings.json; this file only says which scene
// covers which segments. A scene starts at its `first` segment and runs to the next scene's.
import React from 'react';
import {EpisodeShell, type SceneDef} from '../../src/components/EpisodeShell';
import type {Timings} from '../../src/lib/timing';
import {End, Recap, Soundbite} from './scenes/closing';
import {Arc, Trips} from './scenes/faults';
import {Hook, Lineup} from './scenes/lineup';
import {Checks, SafeWork} from './scenes/lists';
import timingsJson from './timings.json';

export const timings = timingsJson as Timings;

export const scenes: SceneDef[] = [
  {id: 'hook', first: 's01', component: Hook},
  {id: 'lineup', first: 's04', component: Lineup},
  {id: 'trips', first: 's10', component: Trips},
  {id: 'arc', first: 's14', component: Arc},
  {id: 'safework', first: 's19', component: SafeWork},
  {id: 'checks', first: 's25', component: Checks},
  {id: 'soundbite', first: 's30', component: Soundbite},
  {id: 'recap', first: 's32', component: Recap},
  {id: 'end', first: 's38', component: End},
];

export const Episode: React.FC = () => <EpisodeShell timings={timings} scenes={scenes} />;
