// Episode 10: Maintenance and MOPs.
// The script is script.md; the times come from timings.json; this file only says which scene
// covers which segments. A scene starts at its `first` segment and runs to the next scene's.
import React from 'react';
import {EpisodeShell, type SceneDef} from '../../src/components/EpisodeShell';
import type {Timings} from '../../src/lib/timing';
import {End, Recap, Soundbite} from './scenes/closing';
import {Hook} from './scenes/hook';
import {Kinds} from './scenes/kinds';
import {MopParts} from './scenes/mop';
import {Review, SopEop} from './scenes/review';
import {Sequence} from './scenes/sequence';
import {GoodStep} from './scenes/step';
import timingsJson from './timings.json';

// This episode goes with two course days, so `courseDay` in the script's front matter is the
// text "10 and 11" where the shared type expects a number. The cards print it as given.
export const timings = timingsJson as unknown as Timings;

export const scenes: SceneDef[] = [
  {id: 'hook', first: 's01', component: Hook},
  {id: 'kinds', first: 's04', component: Kinds},
  {id: 'mop-parts', first: 's09', component: MopParts},
  {id: 'good-step', first: 's14', component: GoodStep},
  {id: 'sequence', first: 's18', component: Sequence},
  {id: 'review', first: 's26', component: Review},
  {id: 'sop-eop', first: 's31', component: SopEop},
  {id: 'soundbite', first: 's33', component: Soundbite},
  {id: 'recap', first: 's35', component: Recap},
  {id: 'end', first: 's41', component: End},
];

export const Episode: React.FC = () => <EpisodeShell timings={timings} scenes={scenes} />;
