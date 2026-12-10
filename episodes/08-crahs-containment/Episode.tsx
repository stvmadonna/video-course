// Episode 8: CRAHs and containment.
// The script is script.md; the times come from timings.json; this file only says which scene
// covers which segments. A scene starts at its `first` segment and runs to the next scene's.
import React from 'react';
import {EpisodeShell, type SceneDef} from '../../src/components/EpisodeShell';
import {makeEnd, makeRecap} from '../../src/components/cooling/closing';
import type {Timings} from '../../src/lib/timing';
import {QUIZ, SOUNDBITE} from './content';
import {Checks, CrahInside, QuietFailures} from './scenes/crah';
import {Controls, Soundbite} from './scenes/diagrams';
import {FanFailure} from './scenes/failure';
import {AirPath, HallSensors, Hook} from './scenes/hall';
import timingsJson from './timings.json';

export const timings = timingsJson as Timings;

const Recap = makeRecap(QUIZ, ['s35', 's37', 's39'], ['s36', 's38', 's40']);
const End = makeEnd(SOUNDBITE);

export const scenes: SceneDef[] = [
  {id: 'hook', first: 's01', component: Hook},
  {id: 'crah-inside', first: 's04', component: CrahInside},
  {id: 'air-path', first: 's10', component: AirPath},
  {id: 'controls', first: 's16', component: Controls},
  {id: 'hall-sensors', first: 's18', component: HallSensors},
  {id: 'fan-failure', first: 's20', component: FanFailure},
  {id: 'quiet-failures', first: 's24', component: QuietFailures},
  {id: 'checks', first: 's27', component: Checks},
  {id: 'soundbite', first: 's33', component: Soundbite},
  {id: 'recap', first: 's35', component: Recap},
  {id: 'end', first: 's41', component: End},
];

export const Episode: React.FC = () => <EpisodeShell timings={timings} scenes={scenes} />;
