// One theme for the whole series: the explorer's dark palette.
// Values are copied from the explorer's stylesheet (dcx/head.html, dark side of each light-dark pair)
// and its flow colours (dcx/c0-core.js, FC), so the videos and the explorer read as one family.
export const theme = {
  bg: '#0e141b',
  ink: '#e7ecf1',
  mute: '#9ba6b1',
  rule: '#2b3541',
  panel: '#151e27',
  panelHi: '#1c2733',
  a: '#7ea5ff', // side A / utility power
  b: '#ff9157', // side B
  cold: '#4cc6e8',
  hot: '#ff7b80',
  warn: '#f5b041',
  fuel: '#b79cff',
  ok: '#4ade80',
  dead: '#3d4855',
  // 3D stage backdrop (explorer .stage radial gradient, dark)
  st1: '#2b3744',
  st2: '#0f161d',
  // equipment-screen green used for readouts
  scr: '#0f241b',
  scrt: '#a8f5cb',
  fontHead: 'Barlow, "IBM Plex Sans", system-ui, sans-serif',
  fontBody: '"IBM Plex Sans", system-ui, sans-serif',
} as const;

// Flow colours, exactly as the explorer draws them (FC in c0-core.js).
export const flow = {
  a: '#3b82f6', // utility / side A power
  b: '#f97316', // side B power
  g: '#f5a524', // generator power
  s: '#a78bfa', // stored energy (battery)
  p: '#fde047', // bypass / unprotected
  r: '#ef4444', // fault
  x: '#6b7480', // dead conductor
  sig: '#22c55e', // control signal
  cold: '#38bdf8',
  warm: '#fb923c',
  hot: '#ef4444',
  cws: '#2dd4bf',
  air: '#7dd3fc',
  airh: '#f87171',
  fuel: '#a78bfa',
} as const;
export type FlowKey = keyof typeof flow;

// Type scale for 1920x1080. Nothing on screen goes below `small`.
export const type = {
  small: 26,
  label: 30,
  body: 36,
  caption: 44,
  h3: 48,
  h2: 68,
  h1: 112,
} as const;

export const FPS = 30;
export const W = 1920;
export const H = 1080;
// Safe areas kept clear for the chapter bar (top) and captions (bottom).
export const SAFE = {top: 92, bottom: 196, side: 72} as const;
