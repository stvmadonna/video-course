import {getInputProps} from 'remotion';

// Render-cost dials for the 3D layer. Text, captions and diagrams are always drawn at full
// 1920x1080 by the browser; only the WebGL picture is affected by these.
export type Quality = {
  /** WebGL resolution as a fraction of the video frame (1 = 1920x1080). */
  scale: number;
  /** Shadow map size in pixels; 0 turns shadows off. */
  shadow: number;
  /**
   * Shadow filter. 'soft' (PCF soft, what the explorer uses) and 'pcf' take many shadow-map
   * samples per pixel; 'vsm' is soft with one sample; 'basic' is hard-edged with one sample.
   */
  shadowType: 'soft' | 'pcf' | 'vsm' | 'basic';
  /** Multisample antialiasing on the WebGL canvas. */
  antialias: boolean;
  /**
   * Image-based (environment map) lighting. 'all' is the explorer's own lighting and the most
   * expensive thing in a software-rendered frame. 'metal' keeps reflections only on metal and
   * glass, where they are visible, and lights everything else with a stronger sky light.
   */
  ibl: 'all' | 'metal';
  /** Log per-frame draw times to the browser console (shown by scripts/render.mjs). */
  perf?: boolean;
};

export const DEFAULT_QUALITY: Quality = {scale: 1, shadow: 2048, shadowType: 'basic', antialias: true, ibl: 'metal'};

let q: Quality | null = null;
export function quality(): Quality {
  if (q) return q;
  const p = (getInputProps() as {quality?: Partial<Quality>}) || {};
  q = {...DEFAULT_QUALITY, ...(p.quality || {})};
  return q;
}
