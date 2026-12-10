// Episode 7, scenes drawn in 2D: why evaporation works and what limits it (the loop diagram and
// the approach scale), the summer margin, and the line to remember.
import React from 'react';
import {Note} from '../../../src/components/Callout';
import {Backdrop, QuoteCard} from '../../../src/components/Cards';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {PathStrip} from '../../../src/components/Sequence';
import {HeatLoops, type LoopBox} from '../../../src/components/cooling/HeatLoops';
import {HEAT_STOPS, STOP, STRIP_Y} from '../../../src/components/cooling/heat';
import {easeInOut, lerp, ramp, window_} from '../../../src/lib/ease';
import {flow, theme, type} from '../../../src/theme';
import {TOWER} from '../content';
import {ApproachScale} from './ApproachScale';

const BOX: LoopBox = {x: 110, y: 244, w: 1700, h: 250};
const SCALE = {x: 330, y: 656, w: 1260};

const Heading: React.FC<{text: string; sub: string; show: number}> = ({text, sub, show}) => (
  <div style={{position: 'absolute', left: 60, top: 212, font: `600 ${type.body}px ${theme.fontHead}`, color: theme.ink, opacity: show}}>
    {text} <span style={{color: theme.mute, fontWeight: 500}}>· {sub}</span>
  </div>
);

/** Water running along a sheet of fill, with vapour leaving it: what evaporation looks like. */
const VapourArt: React.FC<{t: number; show: number}> = ({t, show}) => {
  if (show <= 0) return null;
  const x0 = 200;
  const x1 = 980;
  const y = 770;
  return (
    <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: show}}>
      <defs>
        <linearGradient id="vap-film" x1="0" x2="1">
          <stop offset="0" stopColor={flow.hot} />
          <stop offset="1" stopColor={flow.cws} />
        </linearGradient>
      </defs>
      <rect x={x0} y={y + 14} width={x1 - x0} height={12} rx={4} fill={theme.dead} />
      <rect x={x0} y={y - 8} width={x1 - x0} height={22} rx={11} fill="url(#vap-film)" />
      {Array.from({length: 9}, (_, i) => {
        const u = (t * 0.6 + i / 9) % 1;
        return <circle key={i} cx={lerp(x0 + 20, x1 - 20, u)} cy={y + 3} r={5} fill="#0b1016" opacity={0.55} />;
      })}
      {Array.from({length: 14}, (_, i) => {
        const u = (t * 0.32 + (i * 0.37) % 1) % 1;
        const cx = x0 + 50 + ((i * 53) % (x1 - x0 - 100));
        return <circle key={i} cx={cx + Math.sin((u + i) * 5) * 8} cy={y - 16 - u * 150} r={7 - u * 3} fill="#dbeafe" opacity={Math.sin(Math.PI * u) * 0.9} />;
      })}
      <text x={x0} y={y + 62} fill={flow.hot} style={{font: `600 ${type.small}px ${theme.fontHead}`}}>
        Warm water in
      </text>
      <text x={x1} y={y + 62} textAnchor="end" fill={flow.cws} style={{font: `600 ${type.small}px ${theme.fontHead}`}}>
        Cooler water out
      </text>
      <text x={(x0 + x1) / 2} y={y - 186} textAnchor="middle" fill={theme.ink} style={{font: `600 ${type.label}px ${theme.fontHead}`}}>
        Vapour leaves, and takes heat with it
      </text>
    </svg>
  );
};

// ---------- s10 to s13: evaporation, wet-bulb and approach ----------
export const Evaporation: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t11 = clock.at('s11');
  const t12 = clock.at('s12');
  const t13 = clock.at('s13');
  const tHeat = lerp(clock.at('s10'), clock.end('s10'), 0.45);
  return (
    <Backdrop>
      <PathStrip stops={HEAT_STOPS} active={STOP.tower} lit={8} t={t} y={STRIP_Y} c="warm" />
      <HeatLoops t={t} box={BOX} reveal={ramp(t, 0.2, 1.4) * 7} focus={['cw']} focusK={ramp(t, 1.2, 1.8)} labels={ramp(t, t13 + 0.2, t13 + 0.8)} lit={{tower: window_(t, tHeat, t11, 0.4, 0.4)}} flags={{tower: {text: 'Evaporation takes the heat', tone: 'ok', show: ramp(t, tHeat, tHeat + 0.5)}}} />
      <ApproachScale
        {...SCALE}
        {...TOWER}
        show={ramp(t, t11 + 0.1, t11 + 0.6)}
        showWb={ramp(t, t11 + 0.7, t11 + 1.2)}
        showOut={ramp(t, t12 + 0.3, t12 + 0.8)}
        showApproach={ramp(t, t12 + 1.0, t12 + 1.5)}
        showIn={ramp(t, t13 + 0.3, t13 + 0.8)}
        numbers={t >= t13 + 0.2}
      />
      <VapourArt t={t} show={window_(t, tHeat - 0.6, t11 + 0.1, 0.5, 0.4)} />
      <Note x={1080} y={600} maxWidth={720} tone="a" text="Water that evaporates takes heat with it. The water left behind is cooler." show={window_(t, tHeat + 0.6, t11 + 0.1)} />
      <Note x={1080} y={716} maxWidth={720} text="Typical: about 1% of the water evaporates for each 10°F of cooling." show={window_(t, lerp(clock.at('s10'), clock.end('s10'), 0.72), t11 + 0.1)} />
      <Note x={60} y={806} maxWidth={1080} text="Typical values. The wet-bulb changes with the weather, hour by hour." show={ramp(t, t13 + 0.4, t13 + 1.0)} />
    </Backdrop>
  );
};

// ---------- s19: summer, when the margin is thinnest ----------
export const Summer: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const u = (f: number) => lerp(clock.at('s19'), clock.end('s19'), f);
  const k = easeInOut(ramp(t, u(0.3), u(0.62)));
  const wb = lerp(TOWER.wb, TOWER.wb + 6, k);
  const approach = TOWER.out - TOWER.wb;
  const range = TOWER.inn - TOWER.out;
  return (
    <Backdrop>
      <PathStrip stops={HEAT_STOPS} active={STOP.sky} lit={8} t={t} y={STRIP_Y} c="warm" />
      <Heading text={k < 0.5 ? 'An ordinary day' : 'A hot, humid day'} sub={k < 0.5 ? 'the tower has room to spare' : 'the wet-bulb is high, and everything above it moves up'} show={ramp(t, 0.2, 0.7)} />
      <ApproachScale x={330} y={560} w={1260} min={70} max={106} wb={wb} out={wb + approach} inn={wb + approach + range} numbers={false} tickLabels={false} showIn={0} outLabel="Water to the chillers" show={ramp(t, 0.2, 0.7)} limit={{f: TOWER.out + 9, label: 'Too warm for the chillers', show: ramp(t, 1.0, 1.6)}} />
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ramp(t, u(0.3), u(0.4)) * (1 - ramp(t, u(0.66), u(0.74)))}}>
        <text x={330} y={346} fill={flow.warm} style={{font: `600 ${type.label}px ${theme.fontHead}`}}>
          The wet-bulb climbs
        </text>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${650 + i * 100} 336 h56 m-22 -20 l22 20 l-22 20`} fill="none" stroke={flow.warm} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </svg>
      <Note x={60} y={760} maxWidth={1180} text="A normal approach with a high wet-bulb: it is the weather. An approach that has widened at similar load: it is the tower." show={ramp(t, u(0.66), u(0.74))} />
      <Note x={1860} y={640} align="right" maxWidth={520} tone="a" text="No numbers here: where the limit sits is a design value for each plant." show={ramp(t, 1.4, 2.0)} />
    </Backdrop>
  );
};

// ---------- s32 to s33: the interview line ----------
export const Soundbite: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t33 = clock.at('s33');
  const e33 = clock.end('s33');
  const k = easeInOut(ramp(t, lerp(t33, e33, 0.25), e33 + 0.4));
  const out = lerp(TOWER.out, TOWER.out + 8, k);
  return (
    <Backdrop>
      <ApproachScale x={420} y={300} w={1080} min={70} max={106} wb={TOWER.wb} out={out} inn={out + 10} compact numbers={false} tickLabels={false} alarm={k > 0.45} show={ramp(t, 0.1, 0.7)} />
      <QuoteCard show={ramp(t, 0.2, 0.7)} textShow={ramp(t, t33 + 0.1, t33 + 0.7)} eyebrow="One line to keep for an interview" y={490}>
        <span style={{color: theme.warn}}>Watch the approach.</span> A tower that is slowly losing shows it there first.
      </QuoteCard>
    </Backdrop>
  );
};
