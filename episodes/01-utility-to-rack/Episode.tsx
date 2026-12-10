// Episode 1: From the utility to the rack.
// The script is script.md; the times come from timings.json; this file only says which scene
// covers which segments. A scene starts at its `first` segment and runs to the next scene's.
import React from 'react';
import {EpisodeShell, type SceneDef} from '../../src/components/EpisodeShell';
import type {Timings} from '../../src/lib/timing';
import {End, Recap, Soundbite} from './scenes/closing';
import {TransferLayouts, TwoLayouts} from './scenes/layouts';
import {Hook, Outage, TransferRoom, UtilityEnd} from './scenes/site';
import {AtsInside, Checks, Pdu, Rack, ServiceSwitchgear, Transformer, Ups} from './scenes/units';
import timingsJson from './timings.json';

export const timings = timingsJson as Timings;

export const scenes: SceneDef[] = [
  {id: 'hook', first: 's01', component: Hook},
  {id: 'utility', first: 's04', component: UtilityEnd},
  {id: 'transformer', first: 's05', component: Transformer},
  {id: 'service-switchgear', first: 's06', component: ServiceSwitchgear},
  {id: 'transfer-room', first: 's07', component: TransferRoom},
  {id: 'ups', first: 's09', component: Ups},
  {id: 'pdu', first: 's12', component: Pdu},
  {id: 'rack', first: 's14', component: Rack},
  {id: 'layout-a', first: 's16', component: TransferLayouts},
  {id: 'ats-inside', first: 's19', component: AtsInside},
  {id: 'two-layouts', first: 's20', component: TwoLayouts},
  {id: 'outage', first: 's22', component: Outage},
  {id: 'checks', first: 's30', component: Checks},
  {id: 'soundbite', first: 's35', component: Soundbite},
  {id: 'recap', first: 's37', component: Recap},
  {id: 'end', first: 's43', component: End},
];

export const Episode: React.FC = () => <EpisodeShell timings={timings} scenes={scenes} />;
