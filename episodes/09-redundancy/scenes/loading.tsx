// Episode 9, the second catch: in 2N each side must be able to carry both halves. The rack
// model loses side A on the right; load bars on the left show what side B is left holding.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, Note, TypicalTag} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {clamp, easeInOut, lerp, ramp, sweep, window_} from '../../../src/lib/ease';
import {flow, theme, type} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {boxAt, driveUnit, frameKey, unitShot, type Rect} from '../../../src/three/shots';
import {LOAD_BAD, LOAD_OK} from '../content';

const PANEL_X = 50;
const PANEL_W = 720;
const RACK_RECT: Rect = {x0: 860, y0: 110, x1: 1860, y1: 860};

/** One side's load as a bar, 0 to 125 percent of its rating, with marks at half and at 100. */
const Bar: React.FC<{y: number; side: 'A' | 'B'; pct: number; lost?: boolean}> = ({y, side, pct, lost = false}) => {
  const x0 = 96;
  const w = PANEL_W - 96 - 120;
  const px = (p: number) => x0 + (w * p) / 125;
  const over = pct > 100.5;
  const col = lost ? theme.dead : over ? '#ef4444' : side === 'A' ? flow.a : flow.b;
  return (
    <g>
      <text x={24} y={y + 30} fill={lost ? theme.mute : side === 'A' ? theme.a : theme.b} style={{font: `700 ${type.label}px ${theme.fontHead}`}}>
        {side}
      </text>
      <rect x={x0} y={y} width={w} height={40} rx={8} fill="rgba(255,255,255,.05)" stroke={theme.dead} strokeWidth={2} />
      <rect x={x0} y={y} width={Math.max(0, px(pct) - x0)} height={40} rx={8} fill={col} />
      <line x1={px(50)} y1={y - 8} x2={px(50)} y2={y + 48} stroke={theme.warn} strokeWidth={3} strokeDasharray="6 5" />
      <line x1={px(100)} y1={y - 8} x2={px(100)} y2={y + 48} stroke={theme.ink} strokeWidth={3} />
      <text x={x0 + w + 16} y={y + 31} fill={lost ? theme.mute : over ? theme.hot : theme.ink} style={{font: `700 ${type.label}px ${theme.fontHead}`}}>
        {lost ? 'lost' : `${Math.round(pct)}%`}
      </text>
    </g>
  );
};

const Case: React.FC<{y: number; title: string; each: number; after: number; k: number; verdict: string; good: boolean; show: number}> = ({y, title, each, after, k, verdict, good, show}) => {
  const s = clamp(show);
  if (s <= 0) return null;
  const kk = easeInOut(clamp(k));
  const x0 = 96;
  const w = PANEL_W - 96 - 120;
  return (
    <div style={{position: 'absolute', left: PANEL_X, top: y, width: PANEL_W, height: 280, opacity: s, transform: `translateY(${(1 - s) * 10}px)`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 14, background: 'rgba(11, 16, 22, 0.94)', border: `1.5px solid ${kk >= 1 ? (good ? theme.ok : theme.hot) : theme.rule}`}} />
      <div style={{position: 'absolute', left: 24, top: 14, font: `600 ${type.label}px ${theme.fontHead}`, color: theme.ink}}>
        {title}
        <TypicalTag text="example" />
      </div>
      <svg width={PANEL_W} height={280} style={{position: 'absolute', left: 0, top: 0}}>
        <Bar y={92} side="A" pct={each * (1 - kk)} lost={kk >= 1} />
        <Bar y={164} side="B" pct={lerp(each, after, kk)} />
        <text x={x0 + (w * 50) / 125} y={80} textAnchor="middle" fill={theme.warn} style={{font: `600 22px ${theme.fontHead}`}}>
          half
        </text>
        <text x={x0 + (w * 100) / 125} y={80} textAnchor="middle" fill={theme.ink} style={{font: `600 22px ${theme.fontHead}`}}>
          rating
        </text>
      </svg>
      <div style={{position: 'absolute', left: 24, right: 24, top: 228, font: `600 ${type.small + 2}px/1.2 ${theme.fontHead}`, color: good ? theme.ok : theme.hot, opacity: ramp(kk, 0.8, 1)}}>{verdict}</div>
    </div>
  );
};

// ---------- s24 to s27 ----------
export const Loading: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const tLose1 = lerp(at('s25'), clock.end('s25'), 0.5);
  const tCase2 = at('s26') + 0.2;
  const tLose2 = lerp(at('s26'), clock.end('s26'), 0.42);
  const t27 = at('s27');
  const lostAt = (tt: number) => (tt >= tLose1 && tt < tCase2) || (tt >= tLose2 && tt < t27);
  const REAR: [number, number, number] = [0.75, 0.24, -1];
  const shot = unitShot('rack', (s, tt) => {
    driveUnit(s, tt, {cut: sweep(tt, 0.4, 1.3), states: lostAt(tt) ? ['aloss'] : []});
    poseCamera(s.camera, [
      frameKey(s, 0, {view: REAR, box: boxAt([0, 1.2, -0.1], [0.42, 1.05, 0.55]), rect: RACK_RECT}),
      frameKey(s, t27 + 1.5, {view: REAR, box: boxAt([0, 1.05, -0.36], [0.4, 0.52, 0.2]), rect: RACK_RECT, move: 1.5}),
    ], tt);
  });
  const lost = lostAt(t);
  return (
    <AbsoluteFill>
      {/* a black rack needs a lighter wall behind it than the usual backdrop */}
      <AbsoluteFill style={{background: 'radial-gradient(75% 70% at 62% 46%, #5c6b7c, #27323e 70%, #141c24)'}} />
      <Scene3D shot={shot} t={t} backdrop={false}>
        {(api) => {
          const a = api.project([-0.24, 1.62, -0.5]);
          const b = api.project([0.24, 1.62, -0.5]);
          const psuA = api.project([-0.115, 0.98, -0.42]);
          const psuB = api.project([0.115, 0.98, -0.42]);
          return (
            <>
              <Callout x={a.x} y={a.y} dx={250} dy={-150} minY={100} title={lost ? 'Side A: lost' : 'Side A'} tone={lost ? 'hot' : 'a'} show={window_(t, 1.2, t27 + 0.2)} />
              <Callout x={b.x} y={b.y} dx={-170} dy={-210} minY={100} title="Side B" sub={lost ? 'Carrying every server' : undefined} tone="b" show={window_(t, 1.5, t27 + 0.2)} />
              <Callout x={psuA.x} y={psuA.y} dx={330} dy={60} title="Cord to side A" tone="a" show={ramp(t, t27 + 1.6, t27 + 2.2)} />
              <Callout x={psuB.x} y={psuB.y} dx={-300} dy={110} title="Cord to side B" tone="b" show={ramp(t, t27 + 2.0, t27 + 2.6)} />
            </>
          );
        }}
      </Scene3D>
      <div style={{position: 'absolute', left: PANEL_X, top: 104, font: `700 ${type.h3 - 4}px ${theme.fontHead}`, color: theme.ink, opacity: ramp(t, 0.3, 0.8)}}>
        2N: load on each side <span style={{color: theme.mute, fontWeight: 500, fontSize: type.small}}>· percent of its rating</span>
      </div>
      <Case y={170} title="Each side below half" each={LOAD_OK.each} after={LOAD_OK.after} k={ramp(t, tLose1, tLose1 + 0.9)} verdict="Side B doubles, and holds." good show={ramp(t, at('s24') + 1.2, at('s24') + 1.7)} />
      <Case y={462} title="Load has crept past half" each={LOAD_BAD.each} after={LOAD_BAD.after} k={ramp(t, tLose2, tLose2 + 0.9)} verdict="Side B is over its rating. It cannot hold." good={false} show={ramp(t, tCase2, tCase2 + 0.5)} />
      <Note x={PANEL_X} y={758} maxWidth={PANEL_W} tone="hot" text="Both cords on one side: that server goes down with its side." show={ramp(t, lerp(t27, clock.end('s27'), 0.5), lerp(t27, clock.end('s27'), 0.5) + 0.5)} />
    </AbsoluteFill>
  );
};
