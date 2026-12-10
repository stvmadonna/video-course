// Episode 2, the hook: the whole site with the utility gone, a ten-second ring, and the four
// things that have to go right before the ring closes.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {within} from '../../../src/components/power/kit';
import {AT, links, LOST, POWER_ONLY} from '../../../src/components/power/sitekit';
import {clamp, easeOut, lerp, ramp, window_} from '../../../src/lib/ease';
import {flow, theme, type} from '../../../src/theme';
import {poseCamera} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {shiftView, siteShot} from '../../../src/three/shots';
import {NORMAL_LINKS, poseSite} from '../../../src/three/site';
import {FOUR} from '../content';

/** Height of the band that holds the ring and the four tiles; callouts stay below it. */
const BAND_BOTTOM = 318;

/** A ring that closes as `k` goes 0..1, with the time in the middle. */
const TenSecondRing: React.FC<{k: number; show: number; done: number}> = ({k, show, done}) => {
  const r = 78;
  const c = 2 * Math.PI * r;
  return (
    <div style={{position: 'absolute', left: 52, top: 100, width: 200, opacity: show}}>
      <svg width={200} height={176} viewBox="0 0 200 176">
        <circle cx={100} cy={88} r={r} fill="rgba(11,16,22,.9)" stroke={theme.dead} strokeWidth={10} />
        <circle cx={100} cy={88} r={r} fill="none" stroke={flow.g} strokeWidth={10} strokeLinecap="round" strokeDasharray={`${c * clamp(k)} ${c}`} transform="rotate(-90 100 88)" />
        {[0, 1, 2, 3].map((i) => {
          const a = ((i + 1) / 4) * 2 * Math.PI - Math.PI / 2;
          return <line key={i} x1={100 + Math.cos(a) * (r - 13)} y1={88 + Math.sin(a) * (r - 13)} x2={100 + Math.cos(a) * (r + 13)} y2={88 + Math.sin(a) * (r + 13)} stroke={done > i ? '#fff' : theme.mute} strokeWidth={4} strokeLinecap="round" />;
        })}
        <text x={100} y={102} textAnchor="middle" fill={theme.ink} style={{font: `700 50px ${theme.fontHead}`}}>
          10 s
        </text>
      </svg>
      <div style={{marginTop: 2, textAlign: 'center'}}>
        <span style={{padding: '1px 10px 2px', borderRadius: 6, border: `1.5px solid ${theme.warn}`, color: theme.warn, font: `600 22px/1.2 ${theme.fontHead}`, letterSpacing: '0.06em', textTransform: 'uppercase'}}>typical</span>
      </div>
    </div>
  );
};

// ---------- Hook: s01 to s03 ----------
export const Hook: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const tLost = clock.at('s01') + 0.3;
  const t2 = clock.at('s02');
  const t3 = clock.at('s03');
  const land = (i: number) => lerp(t2 + 0.3, within(clock, 's02', 0.42), i / 3);
  const tFail = within(clock, 's02', 0.56);
  const landed = FOUR.reduce((n, _, i) => n + (t >= land(i) ? 1 : 0), 0);
  const failing = t >= tFail && t < t3 - 0.1;
  const shot = siteShot((s, tt) => {
    poseSite(s, tt, {links: tt >= tLost ? links(LOST) : NORMAL_LINKS, cooling: tt < tLost, gens: [false, false], show: POWER_ONLY, frozenAt: tLost});
    shiftView(s.camera, 0, 118);
    poseCamera(s.camera, [
      {t: 0, pos: [1.5, 23, 44], target: [-1.5, 0.5, 4]},
      {t: clock.dur - 0.15, pos: [-5.5, 12.5, 24], target: [-9.6, 2.4, -0.6], move: Math.max(1.2, clock.dur - t3 - 0.3)},
    ], tt);
  });
  const band = ramp(t, 0.2, 0.7);
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const pole = api.project(AT.pole);
          const ups = api.project(AT.ups);
          const gens = api.project(AT.gen1);
          return (
            <>
              <Callout minY={BAND_BOTTOM + 10} x={pole.x} y={pole.y} dx={90} dy={-40} title="Utility lost" tone="hot" show={window_(t, tLost + 0.2, t3)} />
              <Callout minY={BAND_BOTTOM + 10} x={gens.x} y={gens.y} dx={-60} dy={190} title="Generators" sub="Standing still, ready to start" tone="gen" show={window_(t, tLost + 1.4, t3)} />
              <Callout minY={BAND_BOTTOM + 10} x={ups.x} y={ups.y} dx={230} dy={150} title={failing ? 'UPS batteries: all that is left' : 'UPS on battery'} sub={failing ? 'Minutes, not hours' : 'Carrying the servers'} tone="batt" show={window_(t, tLost + 2.4, t3)} />
            </>
          );
        }}
      </Scene3D>
      <div style={{position: 'absolute', left: 0, right: 0, top: 76, height: BAND_BOTTOM - 76, background: 'linear-gradient(rgba(9,13,18,.9), rgba(9,13,18,.74))', borderBottom: `1px solid ${theme.rule}`, opacity: band}} />
      <TenSecondRing k={ramp(t, tLost, clock.end('s01') - 0.2)} show={band} done={landed} />
      <div style={{position: 'absolute', left: 282, top: 104, right: 52, opacity: band}}>
        <div style={{font: `600 ${type.small}px ${theme.fontHead}`, letterSpacing: '0.08em', textTransform: 'uppercase', color: theme.mute}}>Four things have to go right</div>
        <div style={{marginTop: 12, display: 'flex', gap: 16}}>
          {FOUR.map((f, i) => {
            const s = easeOut(ramp(t, land(i), land(i) + 0.45));
            const bad = failing && i === 1;
            return (
              <div key={i} style={{flex: 1, opacity: 0.28 + 0.72 * s, transform: `translateY(${(1 - s) * 10}px)`, display: 'flex', gap: 14, alignItems: 'flex-start', padding: '14px 16px 16px', borderRadius: 12, background: 'rgba(17, 24, 32, 0.94)', border: `1.5px solid ${bad ? theme.hot : s > 0 ? flow.g : theme.rule}`}}>
                <div style={{flex: 'none', width: 44, height: 44, borderRadius: 99, background: bad ? theme.hot : s > 0 ? flow.g : theme.dead, color: '#0b1016', font: `700 27px ${theme.fontHead}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
                <div>
                  <div style={{font: `600 ${type.label}px/1.12 ${theme.fontHead}`, color: theme.ink}}>{f.title}</div>
                  <div style={{marginTop: 4, font: `500 ${type.small}px/1.2 ${theme.fontBody}`, color: bad ? theme.hot : theme.mute}}>{bad ? 'If this one fails...' : f.sub}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
