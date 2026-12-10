// Render-speed benchmark: the two heaviest kinds of 3D shot (whole site, single-unit cutaway)
// with a caption on top. Used by "npm run bench" to measure seconds per frame on a machine.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {applyStates, seekModel, setCutaway, type ExModel} from './explorer';
import {theme} from './theme';
import {poseCamera} from './three/camera';
import type {GL} from './three/gl';
import {Scene3D, type Shot} from './three/Scene3D';
import {buildSite, NORMAL_LINKS, poseSite, type SiteState} from './three/site';
import {frameFrom, lightBox, makeStage, type StageRig} from './three/stage';

const siteShot: Shot<SiteState> = {
  key: 'bench-site',
  build: buildSite,
  shadowKey: () => 'static',
  update: (s, t) => {
    poseSite(s, t, {links: NORMAL_LINKS, cooling: true, gens: [false, false], show: {power: true, cool: true, rej: true}});
    poseCamera(s.camera, [{t: 0, pos: [38, 44, 62], target: [8, 0, -2]}, {t: 4, pos: [20, 16, 34], target: [6, 1, 6]}], t);
  },
};

type UnitState = StageRig & {m: ExModel; home: ReturnType<typeof frameFrom>};
const unitShot = (id: string): Shot<UnitState> => ({
  key: 'bench-' + id,
  build: (gl: GL) => {
    const rig = makeStage(gl);
    const m = gl.X.build(id);
    rig.scene.add(m.root);
    lightBox(rig, m.bbox);
    return Object.assign(rig, {m, home: frameFrom(rig, m.bbox, m.view, 0.62)});
  },
  update: (s, t) => {
    applyStates(s.m, []);
    setCutaway(null, s.m, Math.min(1, t / 1.5));
    seekModel(s.m, t);
    const p = s.home.pos, g = s.home.target;
    poseCamera(s.camera, [{t: 0, pos: [p.x, p.y, p.z], target: [g.x, g.y, g.z]}], t, 0.05);
  },
  shadowKey: (s) => String((s.m._cutK || 0) >= 0.5),
});
const ups = unitShot('ups');

export const Bench: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / fps;
  const half = durationInFrames / 2;
  return (
    <AbsoluteFill style={{background: theme.bg}}>
      {frame < half ? <Scene3D shot={siteShot} t={t} /> : <Scene3D shot={ups} t={t - half / fps} />}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 70, textAlign: 'center', font: `600 44px ${theme.fontBody}`, color: theme.ink}}>
        <span style={{background: 'rgba(14,20,27,.82)', padding: '10px 22px', borderRadius: 10}}>Benchmark frame {frame}</span>
      </div>
    </AbsoluteFill>
  );
};
