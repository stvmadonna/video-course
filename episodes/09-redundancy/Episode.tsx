// Episode 9: Redundancy: N, N+1 and 2N.
// The script is script.md; the times come from timings.json; this file only says which scene
// covers which segments. A scene starts at its `first` segment and runs to the next scene's.
import React from 'react';
import {EpisodeShell, type SceneDef} from '../../src/components/EpisodeShell';
import type {Timings} from '../../src/lib/timing';
import {Checks} from './scenes/checks';
import {End, Recap, Soundbite} from './scenes/closing';
import {Loading} from './scenes/loading';
import {Counting} from './scenes/schemes';
import {Hook, OnThisSite, TheCatch} from './scenes/site';
import timingsJson from './timings.json';

export const timings = timingsJson as Timings;

export const scenes: SceneDef[] = [
  {id: 'hook', first: 's01', component: Hook},
  {id: 'counting', first: 's04', component: Counting},
  {id: 'on-this-site', first: 's12', component: OnThisSite},
  {id: 'the-catch', first: 's18', component: TheCatch},
  {id: 'loading', first: 's24', component: Loading},
  {id: 'checks', first: 's28', component: Checks},
  {id: 'soundbite', first: 's33', component: Soundbite},
  {id: 'recap', first: 's35', component: Recap},
  {id: 'end', first: 's41', component: End},
];

export const Episode: React.FC = () => <EpisodeShell timings={timings} scenes={scenes} />;
