// Episode 10, reviewing a MOP: four things a reviewer looks for, each with a picture, then the
// MOP beside its two cousins, the SOP and the EOP.
import React from 'react';
import {Callout, Note, TypicalTag} from '../../../src/components/Callout';
import {Backdrop} from '../../../src/components/Cards';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {CHECK_RECT, CheckScene, NOTE_Y, PANEL_W} from '../../../src/components/ops/CheckPanel';
import {StepDot, Tick} from '../../../src/components/ops/DocCard';
import {partCentre} from '../../../src/explorer';
import {easeOut, lerp, ramp} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D, type SceneApi} from '../../../src/three/Scene3D';
import {driveUnit, frameKey, unitShot} from '../../../src/three/shots';
import type {UnitState} from '../../../src/three/unit';
import {READINGS, REVIEW} from '../content';

type Api = SceneApi<UnitState>;
const part = (api: Api, name: string) => api.project(partCentre(api.state.gl.X, api.state.m, name));
const noteX = PANEL_W + 30;
const PX = CHECK_RECT.x0; // 670
const PW = CHECK_RECT.x1 - CHECK_RECT.x0; // 1180

const ats = unitShot('ats', (s, tt) => {
  driveUnit(s, tt, {cut: 1, states: ['byp']});
  poseCamera(s.camera, [frameKey(s, 0, {rect: CHECK_RECT, zoom: 1.05})], tt);
});
const ups = unitShot('ups', (s, tt) => {
  driveUnit(s, tt, {cut: 1, states: ['sbyp']});
  poseCamera(s.camera, [frameKey(s, 0, {view: [0.45, 0.28, 1], rect: CHECK_RECT, zoom: 1.12})], tt);
});

/** "Verify the other side is healthy", struck through, and the same check as readings. */
const Vague: React.FC<{local: number}> = ({local}) => {
  const strike = ramp(local, 1.0, 1.5);
  return (
    <>
      <div style={{position: 'absolute', left: PX + 40, top: 150, width: PW - 80, height: 96, boxSizing: 'border-box', borderRadius: 14, background: 'rgba(13, 19, 26, 0.96)', border: `1.5px solid ${strike >= 1 ? theme.hot : theme.rule}`, opacity: ramp(local, 0.2, 0.6)}}>
        <div style={{position: 'absolute', left: 22, top: 22, display: 'flex', alignItems: 'center', gap: 18}}>
          <StepDot n={3} done={0} size={52} />
          <span style={{position: 'relative', font: `600 ${type.h3 - 8}px/1.1 ${theme.fontHead}`, color: strike >= 1 ? theme.mute : theme.ink}}>
            Verify the other side is healthy.
            <span style={{position: 'absolute', left: -6, top: '54%', height: 5, borderRadius: 3, width: `calc(${strike * 100}% + ${12 * strike}px)`, background: theme.hot}} />
          </span>
        </div>
        <div style={{position: 'absolute', right: 22, top: 30, font: `600 ${type.label}px ${theme.fontHead}`, color: theme.hot, opacity: ramp(local, 1.4, 1.8)}}>Healthy how?</div>
      </div>
      <div style={{position: 'absolute', left: PX + 40, top: 280, width: PW - 80, height: 470, boxSizing: 'border-box', borderRadius: 14, background: 'rgba(13, 19, 26, 0.96)', border: `1.5px solid ${theme.ok}`, opacity: ramp(local, 1.9, 2.3)}}>
        <div style={{position: 'absolute', left: 26, top: 18, font: `700 ${type.body}px ${theme.fontHead}`, color: theme.ink}}>
          The same step, as readings
          <TypicalTag text="example" />
        </div>
        <div style={{position: 'absolute', left: 26, top: 88, display: 'flex', flexDirection: 'column', gap: 15}}>
          {READINGS.map((r, i) => {
            const k = ramp(local, 2.3 + i * 0.42, 2.6 + i * 0.42);
            return (
              <div key={r} style={{display: 'flex', alignItems: 'center', gap: 18, opacity: k, transform: `translateX(${(1 - easeOut(k)) * 14}px)`}}>
                <div style={{width: 44, height: 44, boxSizing: 'border-box', borderRadius: 8, border: `3px solid ${theme.ok}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <Tick size={30} k={k} colour={theme.ok} />
                </div>
                <span style={{padding: '3px 16px 6px', borderRadius: 8, background: theme.scr, border: '1px solid rgba(168, 245, 203, 0.35)', font: `600 ${type.body - 2}px/1.2 ${theme.fontHead}`, color: theme.scrt}}>{r}</span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

/** Steps with a way back from each, a hold point, and the point after which the job finishes forward. */
const BackOut: React.FC<{local: number}> = ({local}) => {
  const n = 6;
  const x0 = PX + 110;
  const x1 = PX + PW - 110;
  const sx = (i: number) => lerp(x0, x1, i / (n - 1));
  const lineY = 400;
  const safeY = 640;
  const holdX = (sx(2) + sx(3)) / 2;
  const s = ramp(local, 0.2, 0.7);
  const back = (i: number) => ramp(local, 1.3 + i * 0.35, 1.7 + i * 0.35);
  const hold = ramp(local, 2.6, 3.0);
  const ponr = ramp(local, 3.2, 3.6);
  return (
    <>
      <div style={{position: 'absolute', left: PX + 40, top: 136, width: PW - 80, display: 'flex', alignItems: 'center', gap: 20, opacity: s}}>
        <svg width={76} height={76} viewBox="0 0 76 76">
          <path d="M24 4 H52 L72 24 V52 L52 72 H24 L4 52 V24 Z" fill="#ef4444" stroke="#fff" strokeWidth={3} />
          <text x={38} y={47} textAnchor="middle" fill="#fff" style={{font: `800 24px ${theme.fontHead}`}}>
            STOP
          </text>
        </svg>
        <div>
          <div style={{font: `700 ${type.body}px/1.15 ${theme.fontHead}`, color: theme.ink}}>Who can stop the work? It is written down.</div>
          <div style={{font: `500 ${type.label}px/1.2 ${theme.fontBody}`, color: theme.mute}}>A result that is not the expected one is a stop.</div>
        </div>
      </div>
      <svg style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: s}}>
        <line x1={x0} y1={lineY} x2={x1} y2={lineY} stroke={theme.dead} strokeWidth={6} strokeLinecap="round" />
        {/* the safe state every back-out returns to */}
        <rect x={x0 - 60} y={safeY} width={holdX - x0 + 40} height={58} rx={10} fill="rgba(74, 222, 128, 0.14)" stroke={theme.ok} strokeWidth={2.5} />
        {[0, 1, 2].map((i) => {
          const k = back(i);
          const len = safeY - lineY - 40;
          return (
            <g key={i} opacity={k}>
              <line x1={sx(i)} y1={lineY + 34} x2={sx(i)} y2={lineY + 34 + len * k} stroke={theme.ok} strokeWidth={5} strokeDasharray="10 8" />
              <path d={`M${sx(i) - 13} ${safeY - 22} h26 l-13 18 z`} fill={theme.ok} opacity={k >= 1 ? 1 : 0} />
            </g>
          );
        })}
        {/* the point of no return */}
        <g opacity={ponr}>
          <line x1={holdX + 74} y1={lineY - 96} x2={holdX + 74} y2={safeY + 58} stroke={theme.hot} strokeWidth={4} strokeDasharray="12 9" />
          <line x1={sx(3)} y1={lineY + 60} x2={x1 - 10} y2={lineY + 60} stroke={theme.ink} strokeWidth={5} strokeLinecap="round" />
          <path d={`M${x1 - 12} ${lineY + 47} l22 13 l-22 13 z`} fill={theme.ink} />
        </g>
      </svg>
      {Array.from({length: n}, (_, i) => (
        <div key={i} style={{position: 'absolute', left: sx(i) - 28, top: lineY - 28, opacity: s}}>
          <StepDot n={i + 1} done={0} active={i < 3} size={56} />
        </div>
      ))}
      <div style={{position: 'absolute', left: x0 - 44, top: safeY + 11, font: `600 ${type.label}px ${theme.fontHead}`, color: theme.ok, opacity: s * back(0)}}>Back-out: return to the safe state</div>
      <div style={{position: 'absolute', left: holdX - 52, top: lineY - 22, width: 104, height: 44, borderRadius: 8, background: theme.warn, color: '#0b1016', font: `800 ${type.small}px/44px ${theme.fontHead}`, letterSpacing: '0.08em', textAlign: 'center', opacity: hold, transform: `translateY(${(1 - easeOut(hold)) * -16}px)`}}>HOLD</div>
      <div style={{position: 'absolute', left: holdX + 92, top: lineY - 104, font: `600 ${type.label}px ${theme.fontHead}`, color: theme.hot, opacity: ponr}}>Point of no return</div>
      <div style={{position: 'absolute', left: sx(3) - 10, top: lineY + 78, font: `500 ${type.small}px/1.25 ${theme.fontBody}`, color: theme.ink, opacity: ponr}}>Past here, the way back is to finish.</div>
    </>
  );
};

// ---------- s26 to s30 ----------
export const Review: React.FC<SceneProps> = ({clock}) => (
  <CheckScene
    clock={clock}
    title="Reviewing a MOP"
    items={REVIEW}
    picture={(cur, local) =>
      cur === 0 ? (
        <Scene3D shot={ats} t={local}>
          {(api) => {
            const byp = part(api, 'Bypass-isolation switch');
            const main = part(api, 'Main contacts');
            return (
              <>
                <Callout x={byp.x} y={byp.y} dx={240} dy={-170} minY={110} title="Bypass carries the load" tone="warn" show={ramp(local, 0.8, 1.4)} />
                <Callout x={main.x} y={main.y} dx={-200} dy={250} maxY={NOTE_Y - 14} title="Bypassed: no automatic transfer" sub="Transfer switch isolated for the work" tone="hot" show={ramp(local, 1.6, 2.2)} />
                <Note x={noteX} y={NOTE_Y} maxWidth={1180} text="For every step, ask: what protects the load right now?" show={ramp(local, 2.8, 3.4)} />
              </>
            );
          }}
        </Scene3D>
      ) : cur === 1 ? (
        <Scene3D shot={ups} t={local}>
          {(api) => {
            const disp = part(api, 'Controller and display');
            const sbs = part(api, 'Static bypass switch');
            return (
              <>
                <Callout x={disp.x} y={disp.y} dx={150} dy={-230} minY={110} title="Expected: on bypass" sub="Read off the display" tone="sig" show={ramp(local, 0.6, 1.2)} />
                <Callout x={sbs.x} y={sbs.y} dx={-120} dy={270} maxY={NOTE_Y - 14} title="Confirmed by a second person" tone="ok" show={ramp(local, 1.5, 2.1)} />
                <Note x={noteX} y={NOTE_Y} maxWidth={1180} text="A result you can read, and a second person who reads it." show={ramp(local, 2.4, 3.0)} />
              </>
            );
          }}
        </Scene3D>
      ) : cur === 2 ? (
        <Vague local={local} />
      ) : (
        <BackOut local={local} />
      )
    }
  />
);

const COUSINS = [
  {short: 'MOP', full: 'Method of procedure', line: 'One planned job, step by step.', eg: 'For example: a yearly UPS service.', c: theme.a},
  {short: 'SOP', full: 'Standard operating procedure', line: 'Routine tasks, done the same way each time.', eg: 'For example: daily rounds and readings.', c: theme.ok},
  {short: 'EOP', full: 'Emergency operating procedure', line: 'What to do, in order, when something fails.', eg: 'For example: loss of a chiller.', c: theme.hot},
];

// ---------- s31 to s32 ----------
export const SopEop: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const t32 = clock.at('s32');
  const tSop = lerp(0, t32, 0.36);
  const cur = t < tSop ? 0 : t < t32 ? 1 : 2;
  const W = 550;
  const X = [75, 685, 1295];
  return (
    <Backdrop>
      {COUSINS.map((c, i) => {
        const s = easeOut(ramp(t, 0.2 + i * 0.25, 0.7 + i * 0.25));
        const lit = cur === i;
        return (
          <div key={c.short} style={{position: 'absolute', left: X[i], top: 170, width: W, height: 470, boxSizing: 'border-box', borderRadius: 16, background: lit ? 'rgba(24, 34, 45, 0.97)' : 'rgba(15, 21, 28, 0.94)', border: `2px solid ${lit ? c.c : theme.rule}`, opacity: s * (lit || i < cur ? 1 : 0.6), transform: `translateY(${(1 - s) * 14}px)`}}>
            <div style={{position: 'absolute', left: 32, top: 22, font: `800 ${type.h1 - 8}px/1 ${theme.fontHead}`, letterSpacing: '0.04em', color: lit ? c.c : theme.ink}}>{c.short}</div>
            <div style={{position: 'absolute', left: 32, right: 24, top: 142, font: `600 ${type.label + 2}px/1.15 ${theme.fontHead}`, color: theme.mute}}>{c.full}</div>
            <div style={{position: 'absolute', left: 32, right: 28, top: 208, font: `600 ${type.body + 4}px/1.18 ${theme.fontHead}`, color: theme.ink}}>{c.line}</div>
            <div style={{position: 'absolute', left: 32, right: 28, top: 384, font: `500 ${type.small}px/1.25 ${theme.fontBody}`, color: theme.mute}}>{c.eg}</div>
          </div>
        );
      })}
      <Note x={960} y={700} align="center" maxWidth={900} text="Names and formats vary by operator." show={ramp(t, lerp(t32, clock.end('s32'), 0.45), lerp(t32, clock.end('s32'), 0.45) + 0.5)} />
    </Backdrop>
  );
};
