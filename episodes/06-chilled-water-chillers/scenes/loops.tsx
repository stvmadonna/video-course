// Episode 6, scenes drawn on the loop diagram: the chilled water loop with its typical
// temperatures, free cooling, and the line to remember. Plain 2D, so these render fast.
import React from 'react';
import {Callout, Note} from '../../../src/components/Callout';
import {Backdrop, QuoteCard} from '../../../src/components/Cards';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {PathStrip} from '../../../src/components/Sequence';
import {HeatLoops, loopGeometry, type LoopBox} from '../../../src/components/cooling/HeatLoops';
import {HEAT_STOPS, LOOPS, STOP, STRIP_Y} from '../../../src/components/cooling/heat';
import {easeInOut, lerp, ramp, window_} from '../../../src/lib/ease';
import {flow, theme, type} from '../../../src/theme';
import {FREE_COOLING, FREE_COOLING_RANGE} from '../content';

const BOX: LoopBox = {x: 110, y: 318, w: 1700, h: 330};

const Heading: React.FC<{text: string; sub: string; show: number}> = ({text, sub, show}) => (
  <div style={{position: 'absolute', left: 60, top: 212, font: `600 ${type.body}px ${theme.fontHead}`, color: theme.ink, opacity: show}}>
    {text} <span style={{color: theme.mute, fontWeight: 500}}>· {sub}</span>
  </div>
);

// ---------- s08 to s10: the chilled water loop ----------
export const ChilledWaterLoop: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t8 = clock.at('s08');
  const t9 = clock.at('s09');
  const t10 = clock.at('s10');
  const tFocus = lerp(t8, clock.end('s08'), 0.5);
  const g = loopGeometry(BOX);
  const chw = g.loops[1];
  const pumpX = lerp(chw.xa, chw.xb, 0.86);
  return (
    <Backdrop>
      <PathStrip stops={HEAT_STOPS} active={STOP.chw} lit={8} t={t} y={STRIP_Y} c="warm" />
      <Heading text="Three loops" sub="heat moves left to right" show={ramp(t, 0.3, 0.8)} />
      <HeatLoops t={t} box={BOX} reveal={ramp(t, 0.3, tFocus - 0.2) * 7} focus={['chw']} focusK={ramp(t, tFocus, tFocus + 0.6)} labels={ramp(t, t9 + 0.4, t9 + 1.0)} legend={ramp(t, t9 + 1.2, t9 + 1.8)} pump={ramp(t, t10 + 0.2, t10 + 0.7)} />
      <Callout x={chw.mid} y={g.yBot + 22} dx={330} dy={150} minY={120} title="Supply: cold, to the CRAHs" tone="a" show={window_(t, t9 + 0.9, t10 + 0.1)} />
      <Callout x={chw.mid} y={g.yTop - 22} dx={140} dy={-145} minY={120} maxWidth={620} title="Return: warmer, back to the chiller" tone="b" show={window_(t, lerp(t9, clock.end('s09'), 0.42), t10 + 0.1)} />
      <Callout x={pumpX} y={g.yBot + 21} dx={260} dy={170} minY={120} title="Pumps drive the loop" sub="Usually one lead, one standby" show={ramp(t, t10 + 0.5, t10 + 1.1)} />
      <Note x={60} y={772} maxWidth={720} tone="a" text="A closed loop: the same treated water goes round for years." show={window_(t, tFocus + 0.3, t9 + 0.3)} />
    </Backdrop>
  );
};

// ---------- s18: free cooling, on the loop diagram ----------
export const FreeCoolingLoop: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const tRest = lerp(clock.at('s18'), clock.end('s18'), 0.42);
  const k = easeInOut(ramp(t, tRest, tRest + 0.9));
  const cw = {out: lerp(LOOPS.cw.out, FREE_COOLING.cw!.out, k), back: lerp(LOOPS.cw.back, FREE_COOLING.cw!.back, k)};
  const range: [number, number] = [lerp(LOOPS.cw.back, FREE_COOLING_RANGE.cw![0], k), lerp(LOOPS.cw.out, FREE_COOLING_RANGE.cw![1], k)];
  const g = loopGeometry(BOX);
  return (
    <Backdrop>
      <PathStrip stops={HEAT_STOPS} active={STOP.chiller} lit={8} t={t} y={STRIP_Y} c="warm" />
      <Heading text={k < 0.5 ? 'A warm day' : 'A cold day'} sub={k < 0.5 ? 'the chiller lifts the heat from one loop to the other' : 'the tower water is colder than the chilled water'} show={ramp(t, 0.2, 0.7)} />
      <HeatLoops t={t} box={BOX} focus={['chw', 'cw']} temps={{cw}} ranges={{cw: range}} hx={k} legend={1} lit={{chiller: window_(t, tRest - 0.2, clock.dur, 0.4, 0.3)}} flags={{chiller: {text: 'Compressors resting', tone: 'ok', show: k}}} />
      <Callout x={g.cx[2] + g.sw / 2} y={g.bottom - 10} dx={200} dy={140} minY={120} title="Free cooling" sub={'Heat crosses plates,\nwith no compressor'} tone="ok" show={ramp(t, tRest + 0.7, tRest + 1.3)} />
      <Note x={60} y={790} maxWidth={1080} text="Only when the weather allows. The changeover point is a site setting." show={ramp(t, tRest + 1.6, tRest + 2.2)} />
    </Backdrop>
  );
};

// ---------- s33 to s34: the interview line ----------
export const Soundbite: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t34 = clock.at('s34');
  const e34 = clock.end('s34');
  const tMove = lerp(t34, e34, 0.36);
  const tTower = lerp(t34, e34, 0.7);
  const box: LoopBox = {x: 200, y: 168, w: 1520, h: 200};
  return (
    <Backdrop>
      <HeatLoops t={t} box={box} labels={0} reveal={ramp(t, 0.1, 1.2) * 7} lit={{chiller: window_(t, tMove, tTower + 0.2, 0.3, 0.4), tower: ramp(t, tTower, tTower + 0.4)}} />
      <QuoteCard show={ramp(t, 0.2, 0.7)} textShow={ramp(t, t34 + 0.1, t34 + 0.7)} eyebrow="One line to keep for an interview" y={470}>
        Chillers don&apos;t make cold. They <span style={{color: flow.warm}}>move heat</span>, and the <span style={{color: flow.cws}}>tower gets rid of it</span>.
      </QuoteCard>
    </Backdrop>
  );
};
