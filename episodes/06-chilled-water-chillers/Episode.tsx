// Episode 6: Chilled water and chillers.
// The script is script.md; the times come from timings.json; this file only says which scene
// covers which segments. A scene starts at its `first` segment and runs to the next scene's.
import React from 'react';
import {EpisodeShell, type SceneDef} from '../../src/components/EpisodeShell';
import {makeEnd, makeRecap} from '../../src/components/cooling/closing';
import type {Timings} from '../../src/lib/timing';
import {QUIZ, SOUNDBITE} from './content';
import {ChilledWaterLoop, FreeCoolingLoop, Soundbite} from './scenes/loops';
import {ChillerTrip, HeatPath, Hook} from './scenes/site';
import {Checks, ChillerInside, PlateExchanger, Pumps} from './scenes/units';
import timingsJson from './timings.json';

export const timings = timingsJson as Timings;

const Recap = makeRecap(QUIZ, ['s35', 's37', 's39'], ['s36', 's38', 's40']);
const End = makeEnd(SOUNDBITE);

export const scenes: SceneDef[] = [
  {id: 'hook', first: 's01', component: Hook},
  {id: 'heat-path', first: 's04', component: HeatPath},
  {id: 'chilled-water-loop', first: 's08', component: ChilledWaterLoop},
  {id: 'chiller-inside', first: 's11', component: ChillerInside},
  {id: 'pumps', first: 's16', component: Pumps},
  {id: 'free-cooling-loop', first: 's18', component: FreeCoolingLoop},
  {id: 'plate-exchanger', first: 's19', component: PlateExchanger},
  {id: 'chiller-trip', first: 's21', component: ChillerTrip},
  {id: 'checks', first: 's28', component: Checks},
  {id: 'soundbite', first: 's33', component: Soundbite},
  {id: 'recap', first: 's35', component: Recap},
  {id: 'end', first: 's41', component: End},
];

export const Episode: React.FC = () => <EpisodeShell timings={timings} scenes={scenes} />;
