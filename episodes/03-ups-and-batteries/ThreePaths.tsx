// The three ways through a UPS as a one-line diagram: through the inverter, through the static
// bypass, and around everything through the maintenance bypass, with the battery on the DC bus.
// It sits in a band under the chapter bar; the band's bottom edge is PATHS_BOTTOM.
import React from 'react';
import {FlowPath, type Pt} from '../../src/components/FlowPath';
import {Block, Label, Source} from '../../src/components/OneLine';
import {clamp} from '../../src/lib/ease';
import {flow, theme, type FlowKey} from '../../src/theme';

export type UpsMode = 'normal' | 'batt' | 'sbyp' | 'mbyp';
export const PATHS_BOTTOM = 334;

const yM = 180; // the path through the inverter
const yB = 110; // battery
const yS = 246; // static bypass
const yX = 300; // maintenance bypass
const xSrc = 92;
const xT1 = 170; // where the maintenance bypass leaves
const xA = 250; // where the static bypass leaves
const xR = 480;
const xBus1 = 610;
const xBus2 = 880;
const xBat = 800;
const xI = 1010;
const xB = 1330; // where the static bypass rejoins
const xT2 = 1430; // where the maintenance bypass rejoins
const xLoad = 1690;
const FP = {size: 7, spacing: 36, speed: 85};

/**
 * `mode` decides what flows where. `hi` rings a block (0..1 each). `bypasses` 0..1 fades the two
 * bypass paths in, so a scene can introduce the inverter path first. `battery` 0..1 does the same
 * for the battery. `mark` puts a short status line at the right-hand end.
 */
export const ThreePaths: React.FC<{
  t: number;
  mode: UpsMode;
  show?: number;
  hi?: {rect?: number; bus?: number; inv?: number; bat?: number; sbyp?: number; mbyp?: number};
  bypasses?: number;
  battery?: number;
  mark?: {text: string; colour: string};
}> = ({t, mode, show = 1, hi = {}, bypasses = 1, battery = 1, mark}) => {
  const s = clamp(show);
  if (s <= 0) return null;
  const src: FlowKey = 'a';
  const inPath: FlowKey = mode === 'normal' || mode === 'sbyp' ? 'a' : mode === 'batt' ? 'x' : 'x';
  const invPath: FlowKey = mode === 'normal' ? 'a' : mode === 'batt' ? 's' : 'x';
  const out: FlowKey = mode === 'normal' ? 'a' : mode === 'batt' ? 's' : 'p';
  const head: FlowKey = mode === 'batt' ? 'x' : src;
  const batUp: Pt[] = [[xBat, yM - 6], [xBat, yB + 24]];
  const batDown: Pt[] = [[xBat, yB + 24], [xBat, yM - 6]];
  const staticPts: Pt[] = [[xA, yM], [xA, yS], [xB, yS], [xB, yM]];
  const maintPts: Pt[] = [[xT1, yM], [xT1, yX], [xT2, yX], [xT2, yM]];
  const busColour = mode === 'mbyp' ? theme.mute : mode === 'batt' ? flow.s : flow.a;
  const protectedNow = mode === 'normal' || mode === 'batt';
  return (
    <div style={{position: 'absolute', inset: 0, opacity: s, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 76, height: PATHS_BOTTOM - 76, background: 'linear-gradient(rgba(9,13,18,.92), rgba(9,13,18,.8))', borderBottom: `1px solid ${theme.rule}`}} />
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        {/* the UPS itself: everything inside the dashed box */}
        <rect x={208} y={84} width={1168} height={188} rx={14} fill="rgba(255,255,255,0.025)" stroke={theme.mute} strokeWidth={2} strokeDasharray="10 8" />
        <Label x={224} y={110} anchor="start" text="UPS" size={24} weight={700} colour={theme.mute} />
        {/* through the inverter */}
        <FlowPath pts={[[xSrc + 30, yM], [xT1, yM]]} c={head} t={t} {...FP} />
        <FlowPath pts={[[xT1, yM], [xA, yM]]} c={mode === 'mbyp' ? 'x' : head} t={t} {...FP} />
        <FlowPath pts={[[xA, yM], [xR - 95, yM]]} c={inPath} t={t} {...FP} />
        <FlowPath pts={[[xR + 95, yM], [xBus1, yM]]} c={inPath} t={t} {...FP} />
        <FlowPath pts={[[xBus2, yM], [xI - 95, yM]]} c={invPath} t={t} {...FP} />
        <FlowPath pts={[[xI + 95, yM], [xB, yM]]} c={invPath} t={t} {...FP} />
        <FlowPath pts={[[xB, yM], [xT2, yM]]} c={mode === 'mbyp' ? 'x' : out} t={t} {...FP} />
        <FlowPath pts={[[xT2, yM], [xLoad - 100, yM]]} c={out} t={t} {...FP} />
        <line x1={xBus1} y1={yM} x2={xBus2} y2={yM} stroke={busColour} strokeWidth={9} strokeLinecap="round" />
        {clamp(hi.bus || 0) > 0 ? <line x1={xBus1} y1={yM} x2={xBus2} y2={yM} stroke={theme.warn} strokeWidth={19} strokeLinecap="round" opacity={0.35 * clamp(hi.bus || 0)} /> : null}
        <Label x={xBus1 + 78} y={yM - 16} text="DC bus" size={22} colour={theme.mute} />
        {/* battery on the DC bus: charging in normal running, discharging on battery */}
        <g opacity={clamp(battery)}>
          {mode === 'batt' ? <FlowPath pts={batDown} c="s" t={t} {...FP} speed={110} /> : <FlowPath pts={batUp} c={mode === 'mbyp' ? 'x' : 'a'} t={t} {...FP} speed={26} />}
          <Block x={xBat} y={yB} w={200} h={46} label="Battery" colour={mode === 'batt' ? flow.s : protectedNow ? theme.rule : theme.dead} lit={clamp(hi.bat || 0)} />
        </g>
        <Block x={xR} y={yM} w={190} h={56} label="Rectifier" lit={clamp(hi.rect || 0)} />
        <Block x={xI} y={yM} w={190} h={56} label="Inverter" lit={clamp(hi.inv || 0)} />
        {/* the two bypasses */}
        <g opacity={clamp(bypasses)}>
          <FlowPath pts={staticPts} c={mode === 'sbyp' ? 'p' : 'x'} t={t} {...FP} />
          <Block x={(xA + xB) / 2} y={yS} w={320} h={42} label="Static bypass switch" colour={mode === 'sbyp' ? flow.p : theme.rule} lit={clamp(hi.sbyp || 0)} />
          <FlowPath pts={maintPts} c={mode === 'mbyp' ? 'p' : 'x'} t={t} {...FP} />
          <Block x={(xT1 + xT2) / 2} y={yX} w={410} h={42} label="Maintenance bypass breakers" colour={mode === 'mbyp' ? flow.p : theme.rule} lit={clamp(hi.mbyp || 0)} />
        </g>
        <Source x={xSrc} y={yM} r={28} kind="utility" label="Source" on={mode !== 'batt'} labelBelow={false} />
        <Block x={xLoad} y={yM} w={200} h={56} label="Servers" colour={flow[out]} />
        {mark ? <Label x={xLoad} y={yM + 64} text={mark.text} size={24} weight={700} colour={mark.colour} /> : null}
      </svg>
    </div>
  );
};
