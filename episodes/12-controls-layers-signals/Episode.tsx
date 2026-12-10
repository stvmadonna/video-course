// Episode 12: Controls: layers and signals.
// The script is script.md; the times come from timings.json; this file only says which scene
// covers which segments. A scene starts at its `first` segment and runs to the next scene's.
import React from 'react';
import {EpisodeShell, type SceneDef} from '../../src/components/EpisodeShell';
import type {Timings} from '../../src/lib/timing';
import {Checks} from './scenes/checks';
import {End, Recap, Soundbite} from './scenes/closing';
import {FourPoints, Signal, ThreeLayers} from './scenes/diagrams';
import {FieldLayer, Hook, Journey, PanelInside, ServerLost} from './scenes/model';
import timingsJson from './timings.json';

// courseDay is text here ("3 and day 4": the two course days whose controls lessons this goes with)
export const timings = timingsJson as unknown as Timings;

export const scenes: SceneDef[] = [
  {id: 'hook', first: 's01', component: Hook},
  {id: 'three-layers', first: 's03', component: ThreeLayers},
  {id: 'server-lost', first: 's09', component: ServerLost},
  {id: 'field-layer', first: 's10', component: FieldLayer},
  {id: 'four-points', first: 's12', component: FourPoints},
  {id: 'panel-inside', first: 's14', component: PanelInside},
  {id: 'signal', first: 's16', component: Signal},
  {id: 'journey', first: 's22', component: Journey},
  {id: 'checks', first: 's27', component: Checks},
  {id: 'soundbite', first: 's32', component: Soundbite},
  {id: 'recap', first: 's34', component: Recap},
  {id: 'end', first: 's40', component: End},
];

export const Episode: React.FC = () => <EpisodeShell timings={timings} scenes={scenes} />;
