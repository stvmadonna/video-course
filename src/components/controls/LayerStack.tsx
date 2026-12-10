// Layered block diagram for the controls episodes: bands stacked top to bottom (supervisory,
// controllers, field devices), each with a few blocks, and signal particles in the gaps between
// them. Readings climb in green and commands descend in blue, the explorer's own colours.
// Plain 2D and a pure function of `t`.
import React from 'react';
import {clamp, easeOut} from '../../lib/ease';
import {flow, theme, type} from '../../theme';
import {FlowPath, type Pt} from '../FlowPath';

export type LayerItem = {
  label: string;
  sub?: string;
  colour?: string;
  dim?: boolean;
  /** In a 'wires' link above this block: a sensor only sends up, most actuators do both. Default both. */
  dir?: 'up' | 'down' | 'both';
};
export type Layer = {
  /** Small tag in front of the name, e.g. "Layer 1". */
  tag?: string;
  name: string;
  /** One line on what the layer does. */
  role?: string;
  colour: string;
  items: LayerItem[];
  /** A status chip at the band's top right, e.g. "Lost" or "Still running". */
  status?: {text: string; colour: string; show?: number};
};
export type LayerLink = {
  /** 'wires': one pair per block of the lower band. 'net': the lower blocks share one bus. */
  kind: 'wires' | 'net';
  label?: string;
  sub?: string;
  /** Readings going up and commands coming down. false hides that direction. */
  up?: boolean;
  down?: boolean;
  /** A dead link is drawn grey and its particles stop. */
  dead?: boolean;
  /** 0..1 highlight (amber ring round the label). */
  lit?: number;
};

export type LayerGeom = {x: number; y: number; w: number; h: number; gap: number; titleW: number};
export const LAYER_GEOM: LayerGeom = {x: 60, y: 150, w: 1800, h: 690, gap: 86, titleW: 410};

/** Where the bands and their blocks sit, so a scene can pin its own labels to them. */
export function layerLayout(layers: Layer[], g: LayerGeom = LAYER_GEOM) {
  const n = layers.length;
  const bandH = (g.h - g.gap * (n - 1)) / n;
  const x0 = g.x + g.titleW;
  const x1 = g.x + g.w - 22;
  return layers.map((l, i) => {
    const top = g.y + i * (bandH + g.gap);
    const m = l.items.length;
    const chipW = Math.min(300, (x1 - x0 - 18 * (m - 1)) / m);
    const total = chipW * m + 18 * (m - 1);
    const start = x0 + (x1 - x0 - total) / 2;
    return {top, bottom: top + bandH, bandH, chipW, chips: l.items.map((_, k) => start + k * (chipW + 18) + chipW / 2)};
  });
}

export const LayerStack: React.FC<{
  t: number;
  layers: Layer[];
  /** links[i] joins layers[i] (above) and layers[i + 1] (below). */
  links: LayerLink[];
  /** 0..1 entrance per layer and per link. Default: all shown. */
  show?: number[];
  linkShow?: number[];
  /** Index of the layer being talked about; the others dim. */
  focus?: number | null;
  geom?: LayerGeom;
}> = ({t, layers, links, show, linkShow, focus = null, geom = LAYER_GEOM}) => {
  const lay = layerLayout(layers, geom);
  const g = geom;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        {links.map((ln, i) => {
          const s = clamp(linkShow ? linkShow[i] ?? 1 : 1);
          if (s <= 0 || !lay[i + 1]) return null;
          const upper = lay[i];
          const lower = lay[i + 1];
          const yA = upper.bottom + 4;
          const yB = lower.top - 4;
          const mid = (yA + yB) / 2;
          const upC = ln.dead ? 'x' : flow.sig;
          const dnC = ln.dead ? 'x' : flow.a;
          const fp = {size: 7, spacing: 30, t, reveal: s, frozenAt: 1.3, still: !!ln.dead};
          const runs: React.ReactNode[] = [];
          const pair = (key: string, cx: number, y0: number, y1: number, dir: 'up' | 'down' | 'both' = 'both') => {
            // y0 is the lower end, y1 the upper end
            const up = ln.up !== false && dir !== 'down';
            const down = ln.down !== false && dir !== 'up';
            if (up) runs.push(<FlowPath key={key + 'u'} pts={[[cx - (down ? 9 : 0), y0], [cx - (down ? 9 : 0), y1]] as Pt[]} c={upC} speed={70} {...fp} />);
            if (down) runs.push(<FlowPath key={key + 'd'} pts={[[cx + (up ? 9 : 0), y1], [cx + (up ? 9 : 0), y0]] as Pt[]} c={dnC} speed={70} {...fp} />);
          };
          if (ln.kind === 'wires') lower.chips.forEach((cx, k) => pair(`w${k}`, cx, yB, yA, layers[i + 1].items[k].dir));
          else {
            const xs = [...lower.chips, ...upper.chips];
            const bx0 = Math.min(...xs);
            const bx1 = Math.max(...xs);
            lower.chips.forEach((cx, k) => pair(`l${k}`, cx, yB, mid + 5));
            upper.chips.forEach((cx, k) => pair(`u${k}`, cx, mid - 5, yA));
            runs.push(<line key="bus" x1={bx0 - 30} y1={mid} x2={bx0 - 30 + (bx1 - bx0 + 60) * s} y2={mid} stroke={ln.dead ? flow.x : theme.ink} strokeOpacity={ln.dead ? 0.8 : 0.85} strokeWidth={7} strokeLinecap="round" strokeDasharray={ln.dead ? '14 12' : undefined} />);
          }
          return <g key={i}>{runs}</g>;
        })}
      </svg>
      {layers.map((l, i) => {
        const s = easeOut(clamp(show ? show[i] ?? 1 : 1));
        if (s <= 0) return null;
        const L = lay[i];
        const dim = focus != null && focus !== i;
        return (
          <div key={i} style={{position: 'absolute', left: g.x, top: L.top, width: g.w, height: L.bandH, opacity: s * (dim ? 0.42 : 1), transform: `translateY(${(1 - s) * 14}px)`, borderRadius: 16, background: 'rgba(17, 24, 32, 0.92)', border: `2px solid ${focus === i ? l.colour : theme.rule}`, borderLeft: `10px solid ${l.colour}`}}>
            <div style={{position: 'absolute', left: 26, top: 0, width: g.titleW - 50, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
              {l.tag ? <div style={{font: `700 ${type.small - 2}px ${theme.fontHead}`, letterSpacing: '0.1em', textTransform: 'uppercase', color: l.colour}}>{l.tag}</div> : null}
              <div style={{font: `700 40px/1.08 ${theme.fontHead}`, color: theme.ink}}>{l.name}</div>
              {l.role ? <div style={{marginTop: 6, font: `500 ${type.small - 2}px/1.22 ${theme.fontBody}`, color: theme.mute}}>{l.role}</div> : null}
            </div>
            {l.items.map((it, k) => (
              <div key={k} style={{position: 'absolute', left: L.chips[k] - g.x - L.chipW / 2, top: 20, width: L.chipW, height: L.bandH - 40, borderRadius: 12, background: theme.panelHi, border: `2px solid ${it.colour || theme.rule}`, opacity: it.dim ? 0.4 : 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 10px'}}>
                <div style={{font: `600 ${type.label}px/1.1 ${theme.fontHead}`, color: theme.ink}}>{it.label}</div>
                {it.sub ? <div style={{marginTop: 5, font: `500 23px/1.18 ${theme.fontBody}`, color: it.colour || theme.mute}}>{it.sub}</div> : null}
              </div>
            ))}
            {l.status && (l.status.show ?? 1) > 0 ? (
              <div style={{position: 'absolute', right: 18, top: -22, opacity: clamp(l.status.show ?? 1), padding: '3px 16px 5px', borderRadius: 8, background: 'rgba(11,16,22,.97)', border: `2px solid ${l.status.colour}`, color: l.status.colour, font: `700 ${type.small}px ${theme.fontHead}`, whiteSpace: 'nowrap'}}>{l.status.text}</div>
            ) : null}
          </div>
        );
      })}
      {links.map((ln, i) => {
        const s = easeOut(clamp(linkShow ? linkShow[i] ?? 1 : 1));
        if (s <= 0 || !ln.label || !lay[i + 1]) return null;
        const mid = (lay[i].bottom + lay[i + 1].top) / 2;
        const lit = clamp(ln.lit ?? 0);
        return (
          <div key={i} style={{position: 'absolute', left: g.x + 10, top: mid, width: g.titleW - 30, transform: 'translateY(-50%)', opacity: s, padding: '5px 14px 7px', borderRadius: 9, background: lit > 0 ? `rgba(245, 176, 65, ${0.14 * lit})` : 'transparent', border: `2px solid ${lit > 0 ? theme.warn : 'transparent'}`}}>
            <div style={{font: `600 ${type.small}px/1.12 ${theme.fontHead}`, color: ln.dead ? theme.hot : theme.ink}}>{ln.label}</div>
            {ln.sub ? <div style={{font: `500 23px/1.18 ${theme.fontBody}`, color: theme.mute}}>{ln.sub}</div> : null}
          </div>
        );
      })}
    </div>
  );
};

/** The key to the particle colours, for a corner of a scene. */
export const SignalLegend: React.FC<{x: number; y: number; show?: number; power?: boolean}> = ({x, y, show = 1, power = false}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const item = (c: string, text: string) => (
    <span style={{display: 'inline-flex', alignItems: 'center', gap: 10}}>
      <span style={{display: 'inline-block', width: 34, height: 10, borderRadius: 5, background: c}} />
      {text}
    </span>
  );
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: s, display: 'flex', gap: 28, padding: '7px 18px 9px', borderRadius: 9, background: 'rgba(11,16,22,.93)', border: `1.5px solid ${theme.rule}`, font: `500 24px ${theme.fontBody}`, color: theme.ink, whiteSpace: 'nowrap'}}>
      {item(flow.sig, 'Readings in')}
      {item(flow.a, 'Commands out')}
      {power ? item(flow.p, '24 V control power') : null}
    </div>
  );
};
