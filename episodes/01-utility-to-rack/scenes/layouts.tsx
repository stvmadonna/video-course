// Episode 1, the transfer point drawn as one-line diagrams: layout A (a separate automatic
// transfer switch between two lineups of switchgear) and layout B (two breakers inside one
// lineup, under a controller). Plain 2D, so these scenes render fast.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Backdrop} from '../../../src/components/Cards';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {FlowPath} from '../../../src/components/FlowPath';
import {Block, Breaker, Bus, Label, Source, TransferSym} from '../../../src/components/OneLine';
import {PathStrip} from '../../../src/components/Sequence';
import {clamp, easeInOut, easeOut, lerp, ramp, window_} from '../../../src/lib/ease';
import {flow, theme, type, type FlowKey} from '../../../src/theme';
import {STOPS, STRIP_Y, TRANSFER_STOP} from '../content';

/** What is alive: the utility, the generators, and where the transfer has got to (0 utility, 1 generator). */
type Power = {utility: boolean; gen: boolean; pos: number};
const FP = {size: 8, spacing: 40, speed: 90};
const glow = (k = 0) => clamp(k);

/**
 * Layout A. Drawn in a 900 x 450 box; scale the enclosing <g> to make it bigger.
 * `draw` 0..1 brings the pieces in from the utility end; `hi` pulses a piece (0..1 each).
 */
export const LayoutA: React.FC<{t: number; draw?: number; power: Power; hi?: {svc?: number; ats?: number; dist?: number; gen?: number}; sides?: number}> = ({t, draw = 1, power, hi = {}, sides = 0}) => {
  const up: FlowKey = power.utility ? 'a' : 'x';
  const g: FlowKey = power.gen ? 'g' : 'x';
  const down: FlowKey = power.pos <= 0.02 ? up : power.pos >= 0.98 ? g : 'x';
  const d = (a: number, b: number) => ramp(draw, a, b);
  return (
    <g>
      <FlowPath pts={[[78, 150], [110, 150]]} c={up} t={t} reveal={d(0.06, 0.14)} {...FP} />
      <FlowPath pts={[[270, 150], [298, 150], [298, 116], [384, 116]]} c={up} t={t} reveal={d(0.26, 0.4)} {...FP} />
      <FlowPath pts={[[453, 150], [535, 150]]} c={down} t={t} reveal={d(0.5, 0.6)} {...FP} />
      <FlowPath pts={[[705, 150], [740, 150], [740, 124], [768, 124]]} c={down} t={t} reveal={d(0.72, 0.82)} {...FP} />
      <FlowPath pts={[[740, 150], [740, 178], [768, 178]]} c={down} t={t} reveal={d(0.72, 0.82)} {...FP} />
      <FlowPath pts={[[325, 338], [325, 184], [384, 184]]} c={g} t={t} reveal={d(0.88, 1)} {...FP} />
      <Source x={44} y={150} r={34} kind="utility" label="Utility" on={power.utility} show={d(0, 0.08)} />
      <Block x={190} y={150} w={160} h={110} label="Service|switchgear" sub="main breaker" lit={glow(hi.svc)} show={d(0.12, 0.26)} />
      {glow(hi.ats) > 0 ? <rect x={415 - 70} y={150 - 70} width={140} height={140} rx={16} fill="none" stroke={theme.warn} strokeWidth={9} opacity={0.4 * glow(hi.ats)} /> : null}
      <TransferSym x={415} y={150} size={62} pos={power.pos} show={d(0.36, 0.5)} />
      <Label x={415} y={42} text="ATS" size={34} weight={700} colour={theme.warn} show={d(0.4, 0.52)} />
      <Label x={415} y={72} text="automatic transfer switch" size={24} weight={500} colour={theme.mute} show={d(0.42, 0.54)} />
      <Block x={620} y={150} w={170} h={110} label="Distribution|switchgear" lit={glow(hi.dist)} show={d(0.58, 0.72)} />
      <Label x={776} y={133} anchor="start" text="UPS" show={d(0.8, 0.9)} />
      <Label x={776} y={187} anchor="start" text="Cooling" show={d(0.8, 0.9)} />
      {glow(hi.gen) > 0 ? <circle cx={325} cy={372} r={44} fill="none" stroke={flow.g} strokeWidth={8} opacity={0.4 * glow(hi.gen)} /> : null}
      <Source x={325} y={372} r={34} kind="generator" label="Generators" on={power.gen} show={d(0.84, 0.94)} />
      <Label x={374} y={381} anchor="start" size={24} weight={500} colour={power.gen ? flow.g : theme.mute} text={power.gen ? 'running' : 'standing by'} show={d(0.9, 1)} />
      <Label x={190} y={244} text="upstream" size={26} colour={theme.warn} show={sides} />
      <Label x={620} y={244} text="downstream" size={26} colour={theme.warn} show={sides} />
    </g>
  );
};

/**
 * Layout B. Same box and the same shape as layout A, but the transfer is two breakers on one bus.
 * `ub` and `gb` are how closed the utility and generator breakers are (0 open, 1 closed).
 */
export const LayoutB: React.FC<{t: number; draw?: number; utility: boolean; gen: boolean; ub: number; gb: number; ctl?: number}> = ({t, draw = 1, utility, gen, ub, gb, ctl = 0}) => {
  const up: FlowKey = utility ? 'a' : 'x';
  const g: FlowKey = gen ? 'g' : 'x';
  const down: FlowKey = ub > 0.5 && utility ? 'a' : gb > 0.5 && gen ? 'g' : 'x';
  const d = (a: number, b: number) => ramp(draw, a, b);
  const sig = flow.sig;
  const sigOp = d(0.8, 0.95) * (0.55 + 0.45 * clamp(ctl));
  return (
    <g>
      <rect x={104} y={46} width={600} height={280} rx={14} fill="rgba(255,255,255,0.025)" stroke={theme.mute} strokeWidth={2} strokeDasharray="10 8" opacity={d(0.1, 0.25)} />
      <Label x={404} y={34} text="one switchgear lineup" size={24} weight={500} colour={theme.mute} show={d(0.12, 0.26)} />
      <FlowPath pts={[[78, 150], [178, 150]]} c={up} t={t} reveal={d(0.06, 0.18)} {...FP} />
      <FlowPath pts={[[222, 150], [330, 150]]} c={ub > 0.5 ? up : 'x'} t={t} reveal={d(0.3, 0.4)} {...FP} />
      <FlowPath pts={[[560, 150], [740, 150], [740, 124], [768, 124]]} c={down} t={t} reveal={d(0.55, 0.7)} {...FP} />
      <FlowPath pts={[[740, 150], [740, 178], [768, 178]]} c={down} t={t} reveal={d(0.6, 0.7)} {...FP} />
      <FlowPath pts={[[445, 351], [445, 297]]} c={g} t={t} reveal={d(0.7, 0.8)} {...FP} />
      <FlowPath pts={[[445, 253], [445, 157]]} c={gb > 0.5 ? g : 'x'} t={t} reveal={d(0.7, 0.8)} {...FP} />
      <Source x={44} y={150} r={34} kind="utility" label="Utility" on={utility} show={d(0, 0.08)} />
      <Breaker x={200} y={150} closed={ub} label="Utility breaker" labelSide="top" show={d(0.2, 0.34)} />
      <Bus x1={330} x2={560} y={150} label="bus" colour={down === 'x' ? theme.mute : flow[down]} show={d(0.38, 0.52)} />
      <Breaker x={445} y={275} closed={gb} vertical label="Generator breaker" labelSide="right" show={d(0.62, 0.76)} />
      <Label x={776} y={133} anchor="start" text="UPS" show={d(0.66, 0.76)} />
      <Label x={776} y={187} anchor="start" text="Cooling" show={d(0.66, 0.76)} />
      <Source x={445} y={388} r={34} kind="generator" label="Generators" on={gen} show={d(0.66, 0.78)} />
      <Label x={494} y={397} anchor="start" size={24} weight={500} colour={gen ? flow.g : theme.mute} text={gen ? 'running' : 'standing by'} show={d(0.72, 0.84)} />
      {/* controller and its two control wires */}
      <path d="M200 246 V174" fill="none" stroke={sig} strokeWidth={3} strokeDasharray="7 7" strokeDashoffset={-((t * 40) % 14)} opacity={sigOp} />
      <path d="M338 276 H421" fill="none" stroke={sig} strokeWidth={3} strokeDasharray="7 7" strokeDashoffset={-((t * 40) % 14)} opacity={sigOp} />
      {clamp(ctl) > 0 ? <rect x={118 - 8} y={246 - 8} width={220 + 16} height={60 + 16} rx={16} fill="none" stroke={sig} strokeWidth={8} opacity={0.35 * clamp(ctl)} /> : null}
      <Block x={228} y={276} w={220} h={60} label="Controller" colour={sig} show={d(0.8, 0.94)} />
    </g>
  );
};

// ---------- s16 to s18: back to the transfer point, layout A ----------
export const TransferLayouts: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t17 = clock.at('s17');
  const t18 = clock.at('s18');
  const e18 = clock.end('s18');
  const draw = ramp(t, 0.7, t17 - 0.4);
  const u = (f: number) => lerp(t18, e18, f);
  const hi = {
    svc: Math.max(window_(t, t17 + 0.3, t18, 0.3, 0.3), window_(t, u(0.04), u(0.3), 0.25, 0.3)),
    ats: window_(t, u(0.3), u(0.56), 0.25, 0.3),
    dist: Math.max(window_(t, t17 + 0.3, t18, 0.3, 0.3), window_(t, u(0.66), u(1), 0.25, 0.3)),
    gen: 0,
  };
  const S = 1.36;
  const ox = (1920 - 900 * S) / 2 + 12;
  const oy = 270;
  return (
    <Backdrop>
      <PathStrip stops={STOPS} active={TRANSFER_STOP} lit={STOPS.length} t={t} y={STRIP_Y} mode="full" ring={TRANSFER_STOP} />
      <div style={{position: 'absolute', left: 60, top: 236, font: `600 ${type.body}px ${theme.fontHead}`, color: theme.ink, opacity: ramp(t, 0.4, 0.9)}}>
        Around stop 4 <span style={{color: theme.mute, fontWeight: 500}}>· one common layout</span>
      </div>
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <g transform={`translate(${ox} ${oy}) scale(${S})`}>
          <LayoutA t={t} draw={draw} power={{utility: true, gen: false, pos: 0}} hi={hi} sides={ramp(t, t17 + 0.4, t17 + 0.9)} />
        </g>
      </svg>
    </Backdrop>
  );
};

// ---------- s20 to s21: layout B beside layout A, both making the same transfer ----------
export const TwoLayouts: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t20 = clock.at('s20');
  const e20 = clock.end('s20');
  const t21 = clock.at('s21');
  const u = (f: number) => lerp(t20, e20, f);
  const tLost = u(0.42);
  const tOpen = u(0.56);
  const tGen = u(0.6);
  const tClose = u(0.72);
  const tCtl = u(0.86);
  const utility = t < tLost;
  const gen = t >= tGen;
  const ub = 1 - easeInOut(ramp(t, tOpen, tOpen + 0.4));
  const gb = easeInOut(ramp(t, tClose, tClose + 0.4));
  const pos = easeInOut(ramp(t, tClose - 0.15, tClose + 0.45));
  const P = {y: 146, h: 560, w: 912};
  const panel = (x: number, title: string, tag: string, show: number) => (
    <div style={{position: 'absolute', left: x, top: P.y, width: P.w, height: P.h, borderRadius: 16, background: 'rgba(14, 20, 27, 0.72)', border: `1.5px solid ${theme.rule}`, opacity: show}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '14px 22px 0', font: `600 ${type.label + 2}px ${theme.fontHead}`, color: theme.ink}}>
        <span style={{flex: 'none', width: 44, height: 44, borderRadius: 99, background: theme.a, color: '#0b1016', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', font: `700 28px ${theme.fontHead}`}}>{tag}</span>
        {title}
      </div>
    </div>
  );
  const showA = ramp(t, 0.1, 0.6);
  const showB = ramp(t, 0.5, 1.0);
  const banner = easeOut(ramp(t, t21 + 0.3, t21 + 0.9));
  const status = t < tLost ? null : t < tClose + 0.4 ? {text: 'Utility lost', col: theme.hot} : {text: 'On generator', col: flow.g};
  return (
    <Backdrop>
      {panel(36, 'Separate transfer switch', 'A', showA)}
      {panel(972, 'Transfer inside the switchgear', 'B', showB)}
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <g transform={`translate(${36 + 16} ${P.y + 84})`} opacity={showA}>
          <LayoutA t={t} power={{utility, gen, pos}} hi={{ats: window_(t, tClose - 0.3, tClose + 1.4, 0.25, 0.5)}} />
        </g>
        <g transform={`translate(${972 + 16} ${P.y + 84})`}>
          <LayoutB t={t} draw={ramp(t, 0.6, u(0.36))} utility={utility} gen={gen} ub={ub} gb={gb} ctl={Math.max(window_(t, tLost, tClose + 0.6, 0.3, 0.4) * 0.6, window_(t, tCtl, t21 + 0.2, 0.3, 0.5))} />
        </g>
      </svg>
      {status ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 92, display: 'flex', justifyContent: 'center'}}>
          <span style={{padding: '4px 18px 6px', borderRadius: 8, background: 'rgba(11,16,22,.95)', border: `1.5px solid ${status.col}`, color: status.col, font: `600 ${type.small}px ${theme.fontHead}`}}>{status.text}</span>
        </div>
      ) : null}
      <div style={{position: 'absolute', left: 0, right: 0, top: 728, display: 'flex', justifyContent: 'center', opacity: banner, transform: `translateY(${(1 - banner) * 12}px)`}}>
        <div style={{padding: '14px 34px 18px', borderRadius: 14, background: 'rgba(245, 176, 65, 0.12)', border: `2px solid ${theme.warn}`, textAlign: 'center'}}>
          <div style={{font: `700 ${type.h3}px/1.1 ${theme.fontHead}`, color: theme.ink}}>One common layout. Check the one-line.</div>
          <div style={{marginTop: 6, font: `500 ${type.small + 2}px ${theme.fontBody}`, color: theme.mute}}>Every site differs. Its one-line diagram is the authority.</div>
        </div>
      </div>
    </Backdrop>
  );
};
