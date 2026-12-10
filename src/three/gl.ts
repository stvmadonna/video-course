// One WebGL renderer and one explorer instance per browser tab, shared by every 3D shot.
// Sharing keeps compiled shaders, textures and built models alive between shots, which matters
// a lot under software rendering, and it stays well inside Chromium's limit on WebGL contexts.
import * as THREE from 'three';
import {makeExplorer, type Explorer} from '../explorer';
import {quality} from './quality';

export type GL = {
  renderer: THREE.WebGLRenderer;
  X: Explorer;
  env: THREE.Texture;
  /** Built shots, by key. A shot is built once per tab and then only re-posed. */
  shots: Map<string, unknown>;
};

let gl: GL | null = null;

export function getGL(): GL {
  if (gl) return gl;
  const q = quality();
  const canvas = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({canvas, antialias: q.antialias, alpha: true, powerPreference: 'high-performance'});
  renderer.setPixelRatio(1);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = q.shadow > 0;
  renderer.shadowMap.type = {soft: THREE.PCFSoftShadowMap, pcf: THREE.PCFShadowMap, vsm: THREE.VSMShadowMap, basic: THREE.BasicShadowMap}[q.shadowType];
  renderer.setClearColor(0x000000, 0);
  renderer.localClippingEnabled = true;
  const X = makeExplorer();
  if (!X.HAS3D) throw new Error('WebGL is not available in this browser. Render with chromiumOptions.gl set (see scripts/render.mjs).');
  const env = X.envTex(renderer);
  gl = {renderer, X, env, shots: new Map()};
  return gl;
}

export {THREE};
