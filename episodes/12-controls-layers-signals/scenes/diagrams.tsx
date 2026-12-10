// Episode 12, the 2D scenes: the three layers as a block diagram, the four kinds of point, and
// a 4 to 20 mA signal on a gauge. Plain 2D, so these render fast.
import React from 'react';
import {Note, TypicalTag} from '../../../src/components/Callout';
import {Backdrop} from '../../../src/components/Cards';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {Gauge420, MA_FAULT_BELOW, Readouts} from '../../../src/components/controls/Gauge420';
import {layerLayout, LayerStack} from '../../../src/components/controls/LayerStack';
import {PointCard} from '../../../src/components/controls/PointCards';
import {FlowPath} from '../../../src/components/FlowPath';
import {clamp, easeInOut, easeOut, lerp, ramp, window_} from '../../../src/lib/ease';
import {flow, theme, type} from '../../../src/theme';
import {LAYERS, LINKS, POINTS, STACK_GEOM, TX} from '../content';

// ---------- s03 to s08: three layers ----------
export const ThreeLayers: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const focus = t < at('s04') - 0.2 ? null : t < at('s05') - 0.2 ? 2 : t < at('s06') - 0.2 ? 1 : t < at('s08') - 0.2 ? 0 : null;
  // the BMS and then the EPMS are ringed while each is named
  const u7 = (f: number) => lerp(at('s07'), clock.end('s07'), f);
  const bms = window_(t, u7(0.02), u7(0.5), 0.25, 0.25) > 0.5;
  const epms = window_(t, u7(0.52), u7(1.02), 0.25, 0.25) > 0.5;
  const layers = LAYERS.map((l, i) => (i === 0 ? {...l, items: l.items.map((it, k) => ({...it, colour: (k === 0 && bms) || (k === 1 && epms) ? theme.warn : undefined, sub: k === 0 && bms ? 'watches and commands' : k === 1 && epms ? 'mostly watches' : it.sub}))} : l));
  const lay = layerLayout(LAYERS, STACK_GEOM);
  const rule = easeOut(ramp(t, at('s08') + 0.2, at('s08') + 0.9));
  const bx = STACK_GEOM.x + STACK_GEOM.w + 26;
  const bracket = (y0: number, y1: number, colour: string, big: string, small: string, k: number) => (
    <div style={{position: 'absolute', left: bx, top: y0, height: y1 - y0, width: 1920 - bx - 30, opacity: k, transform: `translateX(${(1 - k) * 18}px)`, borderLeft: `8px solid ${colour}`, borderRadius: 6, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 22, boxSizing: 'border-box'}}>
      <div style={{font: `700 ${type.h3}px/1.05 ${theme.fontHead}`, color: colour}}>{big}</div>
      <div style={{marginTop: 6, font: `600 ${type.body}px/1.1 ${theme.fontHead}`, color: theme.ink}}>{small}</div>
    </div>
  );
  return (
    <Backdrop>
      <LayerStack
        t={t}
        layers={layers}
        links={LINKS}
        geom={STACK_GEOM}
        focus={focus}
        show={[ramp(t, 1.5, 2.0), ramp(t, 0.9, 1.4), ramp(t, 0.3, 0.8)]}
        linkShow={[ramp(t, at('s06') + 0.5, at('s06') + 1.3), ramp(t, at('s04') + 1.2, at('s04') + 2.0)]}
      />
      {bracket(lay[0].top, lay[0].bottom, theme.cold, 'Visibility', 'lives high', rule)}
      {bracket(lay[1].top, lay[2].bottom, theme.ok, 'Control', 'lives low', rule)}
    </Backdrop>
  );
};

// ---------- s12 to s13: four kinds of point ----------
export const FourPoints: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const u12 = (f: number) => lerp(clock.at('s12'), clock.end('s12'), f);
  const u13 = (f: number) => lerp(clock.at('s13'), clock.end('s13'), f);
  const starts = [u12(0), u12(0.52), u13(0), u13(0.54)];
  let cur = 0;
  starts.forEach((s0, i) => {
    if (t >= s0) cur = i;
  });
  const W = 432;
  const G = 20;
  const x0 = (1920 - (4 * W + 3 * G)) / 2;
  return (
    <Backdrop>
      <div style={{position: 'absolute', left: x0, top: 112, font: `700 ${type.h3}px ${theme.fontHead}`, color: theme.ink, opacity: ramp(t, 0.1, 0.5)}}>
        Four kinds of point <span style={{color: theme.mute, fontWeight: 500}}>· what a controller has on its terminals</span>
      </div>
      {POINTS.map((p, i) => (
        <PointCard key={p.code} x={x0 + i * (W + G)} y={200} w={W} h={470} {...p} t={t} active={i === cur} show={ramp(t, starts[i] - (i === 0 ? 0 : 0.1), starts[i] + 0.45)} />
      ))}
      <Note x={960} y={704} align="center" maxWidth={1300} tone="sig" text="A points list is the table of every one of these on a system: name, type, range and where it is wired." show={ramp(t, u13(0.8), u13(0.8) + 0.6)} />
    </Backdrop>
  );
};

// ---------- s16 to s21: a 4 to 20 mA signal ----------
/** The current loop above the gauge: transmitter, two wires, controller input. */
const Loop: React.FC<{t: number; stretch: number; broken: number; frozenAt: number; show: number}> = ({t, stretch, broken, frozenAt, show}) => {
  const xa = lerp(620, 240, stretch);
  const xb = lerp(1300, 1680, stretch);
  const yTop = 166;
  const yBot = 250;
  const dead = broken > 0.5;
  const gapX = (xa + xb) / 2;
  const c = dead ? 'x' : flow.sig;
  const fp = {t, size: 9, spacing: 44, speed: 150, still: dead, frozenAt, opacity: show};
  const box = (x: number, label: string, sub: string) => (
    <g opacity={show}>
      <rect x={x - 150} y={yTop - 36} width={300} height={yBot - yTop + 72} rx={12} fill={theme.panel} stroke={theme.rule} strokeWidth={2.5} />
      <text x={x} y={yTop + 16} textAnchor="middle" fill={theme.ink} style={{font: `600 ${type.label}px ${theme.fontHead}`}}>
        {label}
      </text>
      <text x={x} y={yTop + 52} textAnchor="middle" fill={theme.mute} style={{font: `500 23px ${theme.fontBody}`}}>
        {sub}
      </text>
    </g>
  );
  return (
    <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      {dead ? (
        <>
          <FlowPath pts={[[xa + 150, yTop], [gapX - 26, yTop]]} c={c} {...fp} />
          <FlowPath pts={[[gapX + 26, yTop], [xb - 150, yTop]]} c={c} {...fp} />
          <path d={`M${gapX - 26} ${yTop - 18} l14 36 M${gapX + 12} ${yTop - 18} l14 36`} stroke={theme.hot} strokeWidth={5} strokeLinecap="round" opacity={show} />
        </>
      ) : (
        <FlowPath pts={[[xa + 150, yTop], [xb - 150, yTop]]} c={c} {...fp} />
      )}
      <FlowPath pts={[[xb - 150, yBot], [xa + 150, yBot]]} c={c} {...fp} />
      {box(xa, 'Transmitter', 'sets the current')}
      {box(xb, 'Controller input', 'measures the current')}
    </svg>
  );
};

export const Signal: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const u = (id: string, f: number) => lerp(at(id), clock.end(id), f);
  // the loop current, in mA, as the narration goes
  const tBreak = u('s19', 0.52);
  const tMend = at('s21') + 0.3;
  let ma = 4 + 8 * easeInOut(ramp(t, 1.0, 2.4)); // settles at 12
  const a17 = u('s17', 0.42);
  if (t >= a17) ma = lerp(12, 4, easeInOut(ramp(t, a17, a17 + 0.7)));
  const b17 = u('s17', 0.72);
  if (t >= b17) ma = lerp(4, 20, easeInOut(ramp(t, b17, b17 + 0.9)));
  const c17 = clock.end('s17') + 0.1;
  if (t >= c17) ma = lerp(20, 12, easeInOut(ramp(t, c17, c17 + 0.8)));
  if (t >= tBreak) ma = lerp(12, 0, easeOut(ramp(t, tBreak, tBreak + 0.5)));
  if (t >= tMend) ma = lerp(0, 12, easeInOut(ramp(t, tMend, tMend + 0.7)));
  const fault = ma < MA_FAULT_BELOW;
  const broken = t >= tBreak && t < tMend ? 1 : 0;
  const tWrong = u('s21', 0.45);
  const wrong = t >= tWrong;
  const span = clamp((ma - 4) / 16);
  const hi = wrong ? TX.wrongHi : TX.hi;
  const shownVal = TX.lo + (hi - TX.lo) * span;
  const stretch = easeInOut(ramp(t, at('s18') + 0.3, at('s18') + 1.8));
  const volts = window_(t, u('s20', 0.34), at('s21') - 0.1, 0.4, 0.3);
  const GX = 260;
  const GW = 1400;
  const VX = (v: number) => GX + 200 + (v / 10) * 1000;
  return (
    <Backdrop>
      <div style={{opacity: 1 - volts}}>
        <Loop t={t} stretch={stretch} broken={broken} frozenAt={tBreak} show={ramp(t, 0.2, 0.8)} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 190, textAlign: 'center', font: `600 ${type.small}px ${theme.fontHead}`, color: broken ? theme.hot : flow.sig, opacity: Math.max(window_(t, at('s18') + 1.2, tBreak, 0.4, 0.2), broken ? ramp(t, tBreak + 0.2, tBreak + 0.6) : 0)}}>{broken ? 'Broken wire: no current anywhere' : 'The same current everywhere in the loop'}</div>
      </div>
      {/* the other common signal, for comparison */}
      <div style={{position: 'absolute', inset: 0, opacity: volts}}>
        <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <rect x={VX(0)} y={186} width={VX(10) - VX(0)} height={44} rx={8} fill={theme.a} fillOpacity={0.14} stroke={theme.a} strokeWidth={2} />
          {[0, 5, 10].map((v) => (
            <g key={v}>
              <line x1={VX(v)} y1={178} x2={VX(v)} y2={238} stroke={theme.ink} strokeWidth={v === 0 ? 4 : 2} />
              <text x={VX(v)} y={166} textAnchor="middle" fill={theme.ink} style={{font: `600 ${type.small}px ${theme.fontHead}`}}>
                {v} V
              </text>
            </g>
          ))}
          <circle cx={VX(0)} cy={208} r={13} fill={theme.warn} stroke="#0b1016" strokeWidth={3} />
        </svg>
        <div style={{position: 'absolute', left: GX, top: 96, font: `600 ${type.small}px ${theme.fontHead}`, letterSpacing: '0.08em', textTransform: 'uppercase', color: theme.mute}}>The other common signal: 0 to 10 V</div>
        <div style={{position: 'absolute', left: VX(0) - 20, top: 250, font: `600 ${type.label}px ${theme.fontHead}`, color: theme.warn}}>0 V: is that 0%, or a wire that fell off?</div>
      </div>
      <Gauge420 x={GX} y={368} w={GW} ma={ma} lo={TX.lo} hi={TX.hi} unit={TX.unit} setHi={wrong ? TX.wrongHi : undefined} t={t} show={ramp(t, 0.5, 1.1)} rangeShow={ramp(t, at('s17') + 0.3, at('s17') + 1.0)} faultShow={ramp(t, tBreak - 0.2, tBreak + 0.3)} />
      <div style={{position: 'absolute', left: GX, top: 396, width: (GW * 4) / 22, textAlign: 'center', font: `700 ${type.label}px ${theme.fontHead}`, color: theme.warn, opacity: window_(t, at('s20') + 0.2, at('s21') - 0.1, 0.4, 0.3)}}>
        <span style={{padding: '2px 14px 4px', borderRadius: 8, background: 'rgba(11,16,22,.95)', border: `2px solid ${theme.warn}`}}>Live zero</span>
      </div>
      <Readouts
        x={GX}
        y={676}
        w={GW}
        show={ramp(t, 1.2, 1.8)}
        items={[
          {name: 'Loop current', value: `${ma.toFixed(1)} mA`, colour: fault ? theme.hot : undefined},
          {name: 'Percent of span', value: fault ? 'none' : `${Math.round(span * 100)}%`, colour: fault ? theme.hot : undefined, show: ramp(t, at('s17') + 0.5, at('s17') + 1.0)},
          {name: 'The controller shows', value: fault ? 'Fault' : `${shownVal.toFixed(0)} ${TX.unit}`, colour: fault ? theme.hot : wrong ? theme.warn : undefined, show: ramp(t, at('s17') + 0.7, at('s17') + 1.2)},
        ]}
      />
      <div style={{position: 'absolute', left: GX, width: GW, top: 350, font: `500 24px ${theme.fontBody}`, color: theme.mute, opacity: ramp(t, at('s17') + 0.6, at('s17') + 1.2), display: 'flex', alignItems: 'center', justifyContent: 'flex-end'}}>
        Example transmitter: 4 to 20 mA stands for 0 to 100 {TX.unit}
        <TypicalTag text="example" />
      </div>
      <Note x={GX} y={800} maxWidth={GW} tone="hot" text="Below about 3.6 mA, the controller calls it a fault. A typical threshold." show={window_(t, tBreak + 0.5, at('s21') - 0.1)} />
      <Note x={GX} y={800} maxWidth={GW} tone="warn" text="Signal healthy. Number wrong. The input was set up for 0 to 150." show={ramp(t, tWrong + 0.4, tWrong + 1.0)} />
    </Backdrop>
  );
};
