// Episode 14, the six fingerprints. One tile for each fault, all laid out the same way: a
// picture of the fault on the left (the explorer's model in that state, or a 2D graphic), its
// trend on the right, and under them the course lesson's own "what the trend shows" and
// "confirm it by". The scene opens and closes on all six trends together.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note} from '../../../src/components/Callout';
import {Backdrop} from '../../../src/components/Cards';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {checkProgress} from '../../../src/components/controls/CheckPanel';
import {Gauge420} from '../../../src/components/controls/Gauge420';
import {TrendChart} from '../../../src/components/controls/TrendChart';
import {PathStrip} from '../../../src/components/Sequence';
import {clamp, ramp} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {boxAt, driveUnit, frameKey, unitShot, type Rect} from '../../../src/three/shots';
import {EXAMPLE, FAULT_AXIS, FAULT_STOPS, FAULTS, TX} from '../content';
import {FaultGrid, Heading} from './parts';

type P3 = [number, number, number];
/** The picture window, the trend beside it, and the two cards under them. */
const WIN: Rect = {x0: 60, y0: 240, x1: 920, y1: 660};
const TREND = {x: 950, y: 240, w: 910, h: 420};
const CARD_Y = 676;
const CARD_H = 186;
const clip = `inset(${WIN.y0}px ${1920 - WIN.x1}px ${1080 - WIN.y1}px ${WIN.x0}px round 14px)`;
const LABELS = {minY: WIN.y0 + 8, maxY: WIN.y1 - 8};

/** Places in the controls panel model and the plant room model (metres). */
const CTL = {door: [-0.85, 1.75, -0.16] as P3, controller: [-1.19, 1.37, -0.37] as P3, actuator: [0.56, 1.22, 0.12] as P3, sensor: [1.9, 2.5, 0.14] as P3, netCable: [-1.344, 2.12, -0.44] as P3};
const MON = {starter: [2.2, 1.4, -1.36] as P3, controller: [1.1, 1.55, -1.28] as P3};

/** Something the confirm card should say beside the lesson's wording: a caveat, or "example". */
const ASIDE = ['24 VAC: typical. On a live unit: by site procedure.', 'Example values', '', 'Example values', 'Back to Auto: by procedure.', 'Example ranges'];

const Card: React.FC<{x: number; w: number; eyebrow: string; text: string; colour: string; show: number; aside?: string}> = ({x, w, eyebrow, text, colour, show, aside}) => (
  <div style={{position: 'absolute', left: x, top: CARD_Y, width: w, height: CARD_H, boxSizing: 'border-box', padding: '14px 24px 0', borderRadius: 14, background: 'rgba(11, 16, 22, 0.93)', border: `1.5px solid ${theme.rule}`, borderLeft: `8px solid ${colour}`, opacity: clamp(show), transform: `translateY(${(1 - clamp(show)) * 12}px)`}}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 16}}>
      <span style={{font: `600 24px ${theme.fontHead}`, letterSpacing: '0.1em', textTransform: 'uppercase', color: colour, whiteSpace: 'nowrap'}}>{eyebrow}</span>
      {aside ? <span style={{font: `500 22px ${theme.fontBody}`, color: theme.mute, whiteSpace: 'nowrap'}}>{aside}</span> : null}
    </div>
    <div style={{marginTop: 8, font: `500 ${type.label}px/1.27 ${theme.fontBody}`, color: theme.ink, textWrap: 'pretty'}}>{text}</div>
  </div>
);

/** The lines of a priority array that matter here: slot 8 holding a value over the program at 16. */
const ArrayExcerpt: React.FC<{ring: number}> = ({ring}) => {
  const rows: Array<{n: string; name: string; value: string; kind: 'empty' | 'gap' | 'held' | 'waiting'}> = [
    {n: '1', name: 'Manual life safety', value: 'empty', kind: 'empty'},
    {n: '2', name: 'Automatic life safety', value: 'empty', kind: 'empty'},
    {n: '3 to 7', name: '', value: 'empty', kind: 'gap'},
    {n: '8', name: 'Manual operator', value: `${EXAMPLE.held}%`, kind: 'held'},
    {n: '9 to 15', name: '', value: 'empty', kind: 'gap'},
    {n: '16', name: 'Control program', value: `${EXAMPLE.asks}%`, kind: 'waiting'},
  ];
  const x = WIN.x0 + 26;
  const w = WIN.x1 - WIN.x0 - 52;
  return (
    <div style={{position: 'absolute', left: x, top: WIN.y0 + 14, width: w}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', height: 44}}>
        <span style={{font: `700 ${type.label}px ${theme.fontHead}`, color: theme.ink}}>Priority array · valve command</span>
        <span style={{font: `500 23px ${theme.fontBody}`, color: theme.mute}}>lowest number with a value wins</span>
      </div>
      {rows.map((r) => {
        const held = r.kind === 'held';
        const dim = r.kind === 'empty' || r.kind === 'gap';
        return (
          <div key={r.n} style={{marginTop: 6, height: r.kind === 'gap' ? 40 : 58, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 14, padding: '0 14px 0 8px', borderRadius: 9, background: held ? 'rgba(28, 39, 51, 0.98)' : 'rgba(17, 24, 32, 0.9)', border: `${held ? 2.5 + ring * 1.5 : 1}px solid ${held ? theme.warn : theme.rule}`}}>
            <span style={{flex: 'none', minWidth: 46, padding: '0 8px', height: r.kind === 'gap' ? 28 : 40, borderRadius: 7, background: held ? theme.warn : r.kind === 'waiting' ? theme.a : r.kind === 'gap' ? 'transparent' : theme.dead, color: r.kind === 'gap' ? theme.mute : '#0b1016', font: `700 24px ${theme.fontHead}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', whiteSpace: 'nowrap'}}>{r.n}</span>
            <span style={{flex: 1, font: `600 ${type.small}px ${theme.fontHead}`, color: dim ? theme.mute : theme.ink, whiteSpace: 'nowrap'}}>
              {r.name}
              {held ? <span style={{color: theme.warn, fontWeight: 500}}> · an override left behind</span> : null}
              {r.kind === 'waiting' ? <span style={{color: theme.mute, fontWeight: 500}}> · locked out</span> : null}
            </span>
            <span style={{font: `700 ${type.label}px ${theme.fontHead}`, color: dim ? theme.dead : held ? '#fff' : theme.mute}}>{r.value}</span>
            {held ? <span style={{padding: '0 10px 2px', borderRadius: 6, background: theme.warn, color: '#0b1016', font: `700 22px ${theme.fontHead}`}}>wins</span> : null}
          </div>
        );
      })}
    </div>
  );
};

const Chip: React.FC<{x: number; y: number; name: string; value: string; colour: string; show: number}> = ({x, y, name, value, colour, show}) => (
  <div style={{position: 'absolute', left: x, top: y, padding: '7px 16px 9px', borderRadius: 10, background: theme.scr, border: `1.5px solid ${colour}`, opacity: clamp(show), whiteSpace: 'nowrap', font: `500 24px ${theme.fontBody}`, color: theme.mute}}>
    {name} <span style={{font: `700 ${type.small}px ${theme.fontHead}`, color: colour}}>{value}</span>
  </div>
);

export const Faults: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const starts = FAULTS.map((f) => clock.at(f.seg));
  const {intro, cur, local, fade} = checkProgress(starts, t, clock.dur);
  const f = FAULTS[cur];
  const tConfirm = clock.at(f.confirmSeg) - starts[cur];
  const confirm = ramp(local, tConfirm - 0.1, tConfirm + 0.4);
  const stuck = unitShot('ctl', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['stuck']});
    poseCamera(s.camera, [frameKey(s, 0, {box: boxAt([-0.1, 1.45, -0.2], [1.5, 0.75, 0.4]), view: [0.3, 0.16, 1], rect: WIN})], tt);
  });
  const drift = unitShot('ctl', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['drift']});
    poseCamera(s.camera, [frameKey(s, 0, {box: boxAt([0.4, 1.75, -0.25], [1.95, 0.95, 0.4]), rect: WIN})], tt);
  });
  const comms = unitShot('ctl', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['comms']});
    poseCamera(s.camera, [frameKey(s, 0, {box: boxAt([-0.6, 1.6, -0.3], [1.45, 0.72, 0.3]), view: [0.25, 0.12, 1], rect: WIN})], tt);
  });
  const hand = unitShot('mon', (s, tt) => {
    driveUnit(s, tt, {cut: 1, states: ['hand']});
    poseCamera(s.camera, [frameKey(s, 0, {box: boxAt([1.9, 1.45, -1.1], [1.5, 0.72, 0.5]), view: [0.2, 0.16, 1], rect: WIN})], tt);
  });
  const lbl = (a: number) => ramp(local, a, a + 0.6);
  return (
    <Backdrop>
      {intro ? (
        <AbsoluteFill style={{opacity: fade}}>
          <Heading name="Six fingerprints" sub="each fault draws its own shape on a trend" show={ramp(t, 0.1, 0.5)} />
          <FaultGrid x={60} y={190} w={1800} h={650} cols={3} show={(i) => ramp(t, 0.4 + i * 0.3, 0.8 + i * 0.3)} pen={(i) => ramp(t, 0.6 + i * 0.3, 2.6 + i * 0.3)} />
        </AbsoluteFill>
      ) : (
        <>
          <PathStrip stops={FAULT_STOPS} active={cur} lit={FAULTS.length} t={t} y={92} mode="full" c="a" opacity={ramp(t, starts[0] - 0.15, starts[0] + 0.25)} />
          <AbsoluteFill style={{opacity: fade}}>
            {/* the picture window */}
            <div style={{position: 'absolute', left: WIN.x0, top: WIN.y0, width: WIN.x1 - WIN.x0, height: WIN.y1 - WIN.y0, borderRadius: 14, background: 'rgba(11, 16, 22, 0.93)'}} />
            {cur === 3 ? (
              <ArrayExcerpt ring={confirm} />
            ) : cur === 5 ? (
              <>
                <Gauge420 x={WIN.x0 + 40} y={WIN.y0 + 70} w={WIN.x1 - WIN.x0 - 80} ma={TX.ma} lo={TX.lo} hi={TX.hi} unit={TX.unit} setHi={confirm > 0.5 ? TX.setHi : undefined} t={t} faultShow={0} />
                <Chip x={WIN.x0 + 330} y={WIN.y0 + 14} name="Raw signal" value="14.9 mA · healthy" colour="#4ade80" show={lbl(0.8)} />
                <Chip x={WIN.x0 + 40} y={WIN.y1 - 60} name="Transmitter: 0 to 100 °F, so" value={TX.right} colour={theme.a} show={lbl(1.6)} />
                <Chip x={WIN.x0 + 470} y={WIN.y1 - 60} name="Input: 0 to 200 °F, so" value={TX.wrong} colour={theme.warn} show={confirm} />
              </>
            ) : (
              <AbsoluteFill style={{clipPath: clip}}>
                {cur === 0 ? (
                  <Scene3D shot={stuck} t={local}>
                    {(api) => {
                      const door = api.project(CTL.controller);
                      const act = api.project(CTL.actuator);
                      return (
                        <>
                          <Callout x={door.x} y={door.y} dx={-10} dy={-150} {...LABELS} title={`Command: ${EXAMPLE.command}%`} tone="a" show={lbl(1.2)} />
                          <Callout x={act.x} y={act.y} dx={40} dy={-150} {...LABELS} title={`Feedback: ${EXAMPLE.feedback}%`} tone="hot" show={lbl(2.0)} />
                        </>
                      );
                    }}
                  </Scene3D>
                ) : cur === 1 ? (
                  <Scene3D shot={drift} t={local}>
                    {(api) => {
                      const door = api.project(CTL.controller);
                      const sen = api.project(CTL.sensor);
                      return (
                        <>
                          <Callout x={door.x} y={door.y} dx={0} dy={-170} {...LABELS} title={`Screen: ${EXAMPLE.shown} °F`} tone="sig" show={lbl(1.2)} />
                          <Callout x={sen.x} y={sen.y} dx={-110} dy={150} {...LABELS} title={`Reference: ${EXAMPLE.reference} °F`} tone="warn" show={confirm} />
                        </>
                      );
                    }}
                  </Scene3D>
                ) : cur === 2 ? (
                  <Scene3D shot={comms} t={local}>
                    {(api) => {
                      const net = api.project(CTL.netCable);
                      const door = api.project(CTL.controller);
                      return (
                        <>
                          <Callout x={net.x} y={net.y} dx={230} dy={-10} {...LABELS} title="Link to the server: lost" tone="hot" show={lbl(1.2)} />
                          <Callout x={door.x} y={door.y} dx={150} dy={-110} {...LABELS} title="Probably still in control" sub="Check its own trend buffer" tone="ok" show={confirm} />
                        </>
                      );
                    }}
                  </Scene3D>
                ) : (
                  <Scene3D shot={hand} t={local}>
                    {(api) => {
                      const st = api.project(MON.starter);
                      const ctl = api.project(MON.controller);
                      return (
                        <>
                          <Callout x={st.x} y={st.y} dx={40} dy={-140} {...LABELS} title="Switch: in Hand" tone="warn" show={lbl(1.2)} />
                          <Callout x={ctl.x} y={ctl.y} dx={50} dy={150} {...LABELS} title="Speed command" sub="No longer obeyed" tone="a" show={lbl(2.2)} />
                        </>
                      );
                    }}
                  </Scene3D>
                )}
              </AbsoluteFill>
            )}
            <div style={{position: 'absolute', left: WIN.x0, top: WIN.y0, width: WIN.x1 - WIN.x0, height: WIN.y1 - WIN.y0, boxSizing: 'border-box', borderRadius: 14, border: `1.5px solid ${theme.rule}`}} />
            <TrendChart {...TREND} {...FAULT_AXIS} now={FAULT_AXIS.to * ramp(local, 0.4, Math.max(2.5, tConfirm - 0.4))} panes={f.trend.panes} series={f.trend.series} marks={f.trend.marks} title={`${cur + 1} · ${f.name}`} accent={theme.a} />
            <Card x={WIN.x0} w={WIN.x1 - WIN.x0} eyebrow="What the trend shows" text={f.shows} colour={theme.a} show={lbl(0.3)} />
            <Card x={TREND.x} w={TREND.w} eyebrow="Confirm it by" text={f.confirm} colour={theme.ok} show={confirm} aside={ASIDE[cur]} />
          </AbsoluteFill>
        </>
      )}
    </Backdrop>
  );
};

// ---------- s27: how many of these the loop hides ----------
export const Hidden: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const tSecond = clock.at('s27') + (clock.end('s27') - clock.at('s27')) * 0.36;
  const hides = [1, 4];
  return (
    <Backdrop>
      <Heading name="Six fingerprints" sub="and the loop hides some of them" show={ramp(t, 0.1, 0.5)} />
      <FaultGrid x={60} y={190} w={1800} h={590} cols={3} show={(i) => ramp(t, 0.1 + i * 0.08, 0.5 + i * 0.08)} accent={(i) => (hides.includes(i) && t > tSecond ? theme.warn : undefined)} />
      <Note x={60} y={798} maxWidth={1800} tone="warn" text="A loop will control to a wrong sensor, or work around a fixed output, and report that all is well." show={ramp(t, tSecond, tSecond + 0.6)} />
    </Backdrop>
  );
};
