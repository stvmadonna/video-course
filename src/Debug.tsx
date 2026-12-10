// Shot finder: one 3D frame with a camera given on the command line. Not part of any episode.
//   npm run stills -- debug --frames 0 --props '{"dbg":{"kind":"site","pos":[10,30,10],"target":[6,0,6]}}'
//   npm run stills -- debug --frames 0 --props '{"dbg":{"kind":"unit","id":"ups","cut":1,"states":["batt"],"fill":0.6}}'
import React from 'react';
import {AbsoluteFill, getInputProps, useCurrentFrame, useVideoConfig} from 'remotion';
import {applyStates, partAnchors, seekModel, setCutaway} from './explorer';
import {theme} from './theme';
import {poseCamera} from './three/camera';
import {Scene3D, type Shot} from './three/Scene3D';
import {buildSite, NORMAL_LINKS, poseSite, type SiteState} from './three/site';
import {frameFrom} from './three/stage';
import {buildUnit, type UnitState} from './three/unit';

type Cam = {pos?: [number, number, number]; target?: [number, number, number]; fov?: number; flowScale?: number};
type Dbg = {cams?: Cam[]; kind?: 'site' | 'unit'; id?: string; pos?: [number, number, number]; target?: [number, number, number]; fov?: number; cut?: number; ex?: number; states?: string[]; view?: [number, number, number]; fill?: number; labels?: boolean; t?: number; links?: Record<string, string>; flowScale?: number; cool?: boolean; gens?: boolean; sig?: boolean};
const d: Dbg = (getInputProps() as {dbg?: Dbg}).dbg || {};
let camIndex = 0;

const site: Shot<SiteState> = {
  key: 'site',
  build: buildSite,
  shadowKey: () => 'static',
  update: (s, t) => {
    const c = d.cams ? d.cams[Math.min(camIndex, d.cams.length - 1)] : d;
    poseSite(s, t, {links: {...NORMAL_LINKS, ...(d.links || {})} as typeof NORMAL_LINKS, cooling: true, gens: [!!d.gens, !!d.gens], show: {power: true, cool: !!d.cool, rej: !!d.cool}, flowScale: c.flowScale ?? d.flowScale, startSignal: d.sig});
    poseCamera(s.camera, [{t: 0, pos: c.pos || [38, 44, 62], target: c.target || [8, 0, -2], fov: c.fov}], t);
  },
};
const unit: Shot<UnitState> = {
  key: 'unit-' + (d.id || 'ups'),
  build: (gl) => buildUnit(gl, d.id || 'ups'),
  update: (s, t) => {
    applyStates(s.m, d.states || []);
    setCutaway(null, s.m, d.cut || 0);
    s.m.applyEx(d.ex || 0);
    seekModel(s.m, t);
    const f = frameFrom(s, s.m.bbox, d.view || s.m.view, d.fill || 0.62);
    poseCamera(s.camera, [{t: 0, pos: d.pos || [f.pos.x, f.pos.y, f.pos.z], target: d.target || [f.target.x, f.target.y, f.target.z], fov: d.fov}], t);
  },
};

export const Debug: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = (d.t || 0) + (d.cams ? 0 : frame / fps);
  camIndex = frame;
  return (
    <AbsoluteFill style={{background: theme.bg}}>
      {d.kind === 'unit' ? (
        <Scene3D shot={unit} t={t}>
          {(api) =>
            d.labels
              ? partAnchors(api.state.gl.X, api.state.m).map((a, i) => {
                  const p = api.project(a.world());
                  return (
                    <div key={i} style={{position: 'absolute', left: p.x, top: p.y, font: `600 18px ${theme.fontHead}`, color: a.inner ? '#ffd27a' : '#fff', background: 'rgba(0,0,0,.6)', padding: '1px 5px', transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap'}}>
                      {a.name}
                    </div>
                  );
                })
              : null
          }
        </Scene3D>
      ) : (
        <Scene3D shot={site} t={t}>
          {(api) =>
            d.labels
              ? [...Object.keys(api.state.site.nodes), 'dist'].map((id) => {
                  const p = api.project(api.state.top(id));
                  return (
                    <div key={id} style={{position: 'absolute', left: p.x, top: p.y, font: `600 18px ${theme.fontHead}`, color: '#fff', background: 'rgba(0,0,0,.6)', padding: '1px 5px', transform: 'translate(-50%,-50%)'}}>
                      {id}
                    </div>
                  );
                })
              : null
          }
        </Scene3D>
      )}
    </AbsoluteFill>
  );
};
