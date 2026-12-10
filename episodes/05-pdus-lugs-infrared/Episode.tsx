// Episode 5: PDUs, lugs and infrared scans.
// The script is script.md; the times come from timings.json; this file only says which scene
// covers which segments. A scene starts at its `first` segment and runs to the next scene's.
import React from 'react';
import {EpisodeShell, type SceneDef} from '../../src/components/EpisodeShell';
import type {Timings} from '../../src/lib/timing';
import {End, Recap, Soundbite} from './scenes/closing';
import {Hot, Monitor} from './scenes/heat';
import {Checks} from './scenes/lists';
import {Hook, Pdu, Rack} from './scenes/path';
import timingsJson from './timings.json';

export const timings = timingsJson as Timings;

export const scenes: SceneDef[] = [
  {id: 'hook', first: 's01', component: Hook},
  {id: 'pdu', first: 's04', component: Pdu},
  {id: 'rack', first: 's09', component: Rack},
  {id: 'hot', first: 's13', component: Hot},
  {id: 'monitor', first: 's19', component: Monitor},
  {id: 'checks', first: 's23', component: Checks},
  {id: 'soundbite', first: 's28', component: Soundbite},
  {id: 'recap', first: 's30', component: Recap},
  {id: 'end', first: 's36', component: End},
];

export const Episode: React.FC = () => <EpisodeShell timings={timings} scenes={scenes} />;
