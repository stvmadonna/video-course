// Episode 7: Cooling towers.
// The script is script.md; the times come from timings.json; this file only says which scene
// covers which segments. A scene starts at its `first` segment and runs to the next scene's.
import React from 'react';
import {EpisodeShell, type SceneDef} from '../../src/components/EpisodeShell';
import {makeEnd, makeRecap} from '../../src/components/cooling/closing';
import type {Timings} from '../../src/lib/timing';
import {QUIZ, SOUNDBITE} from './content';
import {Evaporation, Soundbite, Summer} from './scenes/diagrams';
import {Fouling, Hook} from './scenes/site';
import {Cell, Checks, WaterAndWeather} from './scenes/tower';
import timingsJson from './timings.json';

export const timings = timingsJson as Timings;

const Recap = makeRecap(QUIZ, ['s34', 's36', 's38'], ['s35', 's37', 's39']);
const End = makeEnd(SOUNDBITE);

export const scenes: SceneDef[] = [
  {id: 'hook', first: 's01', component: Hook},
  {id: 'cell', first: 's04', component: Cell},
  {id: 'evaporation', first: 's10', component: Evaporation},
  {id: 'water-and-weather', first: 's14', component: WaterAndWeather},
  {id: 'summer', first: 's19', component: Summer},
  {id: 'fouling', first: 's20', component: Fouling},
  {id: 'checks', first: 's26', component: Checks},
  {id: 'soundbite', first: 's32', component: Soundbite},
  {id: 'recap', first: 's34', component: Recap},
  {id: 'end', first: 's40', component: End},
];

export const Episode: React.FC = () => <EpisodeShell timings={timings} scenes={scenes} />;
