// Episode 11: The 2 AM call.
// The script is script.md; the times come from timings.json; this file only says which scene
// covers which segments. A scene starts at its `first` segment and runs to the next scene's.
import React from 'react';
import {EpisodeShell, type SceneDef} from '../../src/components/EpisodeShell';
import type {Timings} from '../../src/lib/timing';
import {End, Recap, Soundbite} from './scenes/closing';
import {After, Escalate} from './scenes/escalate';
import {Hook} from './scenes/hook';
import {Questions} from './scenes/questions';
import {ReadInOrder} from './scenes/read';
import {Stabilise} from './scenes/stabilise';
import timingsJson from './timings.json';

export const timings = timingsJson as Timings;

export const scenes: SceneDef[] = [
  {id: 'hook', first: 's01', component: Hook},
  {id: 'questions', first: 's04', component: Questions},
  {id: 'stabilise', first: 's09', component: Stabilise},
  {id: 'read-in-order', first: 's14', component: ReadInOrder},
  {id: 'escalate', first: 's19', component: Escalate},
  {id: 'after', first: 's22', component: After},
  {id: 'soundbite', first: 's24', component: Soundbite},
  {id: 'recap', first: 's26', component: Recap},
  {id: 'end', first: 's32', component: End},
];

export const Episode: React.FC = () => <EpisodeShell timings={timings} scenes={scenes} />;
