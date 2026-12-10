// Episode 11, the hook: two in the morning, the phone lights up with one alarm. The site is dim
// behind it, the hall ringed. What the person on the phone controls is the first five minutes.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, TypicalTag} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {clamp, easeOut, lerp, ramp} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';
import {poseCamera, type CamKey} from '../../../src/three/camera';
import {Scene3D} from '../../../src/three/Scene3D';
import {siteShot} from '../../../src/three/shots';
import {NORMAL_LINKS, poseSite} from '../../../src/three/site';
import {AT} from '../content';

const CAM: CamKey[] = [
  {t: 0, pos: [13.4, 36.8, 69.9], target: [9, 0, -1], shift: [80, 50]},
  {t: 23, pos: [12.96, 33.1, 62.8], target: [9, 0, -1], shift: [80, 50], move: 22},
];
const shot = siteShot((s, tt) => {
  poseSite(s, tt, {links: NORMAL_LINKS, cooling: true, gens: [false, false], show: {power: false, cool: true, rej: false}});
  poseCamera(s.camera, CAM, tt);
});
const ASKS = ['What to ask', 'In what order', 'What to write down'];

// ---------- s01 to s03 ----------
export const Hook: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at_ = (id: string, k: number) => lerp(clock.at(id), clock.end(id), k);
  const ringAt = 1.2;
  const phone = easeOut(ramp(t, 0.5, 1.1));
  // the phone buzzes for the first two seconds
  const buzz = Math.sin(t * 46) * 1.4 * (1 - ramp(t, 1.0, 3.0));
  const first = ramp(t, at_('s02', 0.3), at_('s02', 0.62));
  const next = ramp(t, at_('s02', 0.7), at_('s02', 1.0));
  const BX = 90;
  const BY = 600;
  return (
    <AbsoluteFill>
      <Scene3D shot={shot} t={t}>
        {(api) => {
          const hall = api.project(AT.hall);
          const pulse = 0.5 + 0.5 * Math.sin((t - ringAt) * 3.2);
          const r = 120 + 16 * pulse;
          const on = ramp(t, ringAt, ringAt + 0.5);
          return (
            <>
              {/* night: the picture is dimmed, the alarm is not */}
              <div style={{position: 'absolute', inset: 0, background: 'rgba(4, 7, 11, 0.5)'}} />
              <div style={{position: 'absolute', left: hall.x - r * 1.5, top: hall.y - r * 0.62, width: r * 3, height: r * 1.24, borderRadius: '50%', border: `5px solid ${theme.warn}`, boxShadow: `0 0 ${30 + 30 * pulse}px rgba(245, 176, 65, 0.55), inset 0 0 ${30 + 20 * pulse}px rgba(245, 176, 65, 0.25)`, opacity: on * (0.65 + 0.35 * pulse)}} />
              <Callout x={hall.x} y={hall.y - r * 0.62} dx={150} dy={-130} minY={110} title="Hall 1: high temperature" tone="hot" show={ramp(t, 2.4, 3.0)} />
            </>
          );
        }}
      </Scene3D>

      {/* the phone */}
      <div style={{position: 'absolute', left: 90, top: 150, width: 590, height: 330, boxSizing: 'border-box', borderRadius: 34, background: 'rgba(9, 13, 18, 0.97)', border: `3px solid ${theme.rule}`, boxShadow: '0 24px 70px rgba(0,0,0,.6)', opacity: phone, transform: `translateY(${(1 - phone) * 30}px) rotate(${buzz}deg)`}}>
        <div style={{position: 'absolute', left: 34, top: 22, font: `800 ${type.h1}px/1 ${theme.fontHead}`, color: theme.ink, fontVariantNumeric: 'tabular-nums'}}>02:04</div>
        <div style={{position: 'absolute', right: 30, top: 34}}>
          <TypicalTag text="example" />
        </div>
        <div style={{position: 'absolute', left: 34, right: 30, top: 160, padding: '14px 20px 16px', borderRadius: 16, background: 'rgba(239, 68, 68, 0.14)', border: '2px solid #ef4444'}}>
          <div style={{font: `700 ${type.h3 - 8}px/1.1 ${theme.fontHead}`, color: theme.hot}}>High temperature</div>
          <div style={{marginTop: 6, font: `500 ${type.label}px/1.2 ${theme.fontBody}`, color: theme.ink}}>Hall 1 · rack inlet air</div>
        </div>
      </div>

      {/* five minutes, then five hours */}
      <div style={{position: 'absolute', left: BX - 24, top: BY - 66, width: 940, height: 172, borderRadius: 16, background: 'rgba(9, 13, 18, 0.93)', border: `1.5px solid ${theme.rule}`, opacity: ramp(t, at_('s02', 0.2), at_('s02', 0.28))}} />
      <div style={{position: 'absolute', left: BX, top: BY - 48, font: `600 ${type.label}px ${theme.fontHead}`, color: first >= 1 ? theme.ok : theme.ink, opacity: ramp(t, at_('s02', 0.22), at_('s02', 0.3))}}>The first five minutes</div>
      <svg style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ramp(t, at_('s02', 0.22), at_('s02', 0.3))}}>
        <rect x={BX} y={BY} width={170} height={34} rx={9} fill="rgba(255,255,255,.06)" stroke={theme.dead} strokeWidth={2} />
        <rect x={BX} y={BY} width={170 * clamp(first)} height={34} rx={9} fill={first >= 1 ? theme.ok : theme.warn} />
        <rect x={BX + 182} y={BY} width={700} height={34} rx={9} fill="rgba(255,255,255,.06)" stroke={theme.dead} strokeWidth={2} />
        <rect x={BX + 182} y={BY} width={700 * clamp(next)} height={34} rx={9} fill={theme.ok} opacity={0.55} />
      </svg>
      <div style={{position: 'absolute', left: BX + 182, top: BY + 46, font: `600 ${type.label}px ${theme.fontHead}`, color: theme.mute, opacity: ramp(t, at_('s02', 0.62), at_('s02', 0.7))}}>decide how the next five hours go</div>

      <div style={{position: 'absolute', left: BX - 24, top: 750, display: 'flex', gap: 22}}>
        {ASKS.map((a, i) => {
          const s = easeOut(ramp(t, at_('s03', 0.12 + i * 0.26), at_('s03', 0.24 + i * 0.26)));
          return (
            <span key={a} style={{padding: '8px 24px 12px', borderRadius: 12, background: 'rgba(13, 19, 26, 0.96)', border: `2px solid ${theme.a}`, font: `600 ${type.body}px ${theme.fontHead}`, color: theme.ink, opacity: s, transform: `translateY(${(1 - s) * 10}px)`}}>{a}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
