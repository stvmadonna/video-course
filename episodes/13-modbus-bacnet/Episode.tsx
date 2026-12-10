// Episode 13: Modbus and BACnet.
// The script is script.md; the times come from timings.json; this file only says which scene
// covers which segments. A scene starts at its `first` segment and runs to the next scene's.
import React from 'react';
import {EpisodeShell, type SceneDef} from '../../src/components/EpisodeShell';
import type {Timings} from '../../src/lib/timing';
import {BacnetObject, BothWays, Priority} from './scenes/bacnet';
import {Checks} from './scenes/checks';
import {End, Recap, Soundbite} from './scenes/closing';
import {Carry, ModbusIdea, Reading} from './scenes/modbus';
import {Hook, Where} from './scenes/model';
import timingsJson from './timings.json';

// courseDay is text here ("5 and day 7": the two course days whose controls lessons this goes with)
export const timings = timingsJson as unknown as Timings;

export const scenes: SceneDef[] = [
  {id: 'hook', first: 's01', component: Hook},
  {id: 'modbus-idea', first: 's03', component: ModbusIdea},
  {id: 'where', first: 's06', component: Where},
  {id: 'carry', first: 's07', component: Carry},
  {id: 'reading', first: 's08', component: Reading},
  {id: 'bacnet-object', first: 's13', component: BacnetObject},
  {id: 'both-ways', first: 's17', component: BothWays},
  {id: 'priority', first: 's18', component: Priority},
  {id: 'checks', first: 's25', component: Checks},
  {id: 'soundbite', first: 's30', component: Soundbite},
  {id: 'recap', first: 's32', component: Recap},
  {id: 'end', first: 's38', component: End},
];

export const Episode: React.FC = () => <EpisodeShell timings={timings} scenes={scenes} />;
