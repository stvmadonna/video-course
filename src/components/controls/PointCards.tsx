// Cards for points and the two ways a protocol presents them: a Modbus register table (numbered
// boxes of raw numbers, with the register map as a separate document beside it), a BACnet object
// card (a named thing with properties), and a small card for one kind of controller point.
// Plain 2D; everything is driven by 0..1 numbers so a scene can reveal a card piece by piece.
import React from 'react';
import {clamp, easeOut} from '../../lib/ease';
import {flow, theme, type} from '../../theme';

const mono = `"IBM Plex Sans", system-ui, sans-serif`;

// ---------- one kind of point ----------
export const PointCard: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  /** Short code, e.g. "AI". */
  code: string;
  name: string;
  /** 'in' towards the controller, 'out' from it. */
  dir: 'in' | 'out';
  what: string;
  example: string;
  /** Second name for the same thing, e.g. "PLC people say DI". */
  aka?: string;
  /** A sketch of the signal over time: a value that varies, or one that is on or off. */
  wave?: 'analog' | 'binary';
  show?: number;
  active?: boolean;
  t: number;
}> = ({x, y, w, h, code, name, dir, what, example, aka, wave, show = 1, active = false, t}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const col = dir === 'in' ? flow.sig : flow.a;
  const off = (t * 46) % 26;
  // the sketch scrolls slowly; its shape depends only on t
  const WW = w - 48;
  const WH = 84;
  let d = '';
  if (wave) {
    for (let px = 0; px <= WW; px += 4) {
      const q = px / 42 + t * 0.9;
      const v = wave === 'analog' ? 0.5 + 0.3 * Math.sin(q) + 0.14 * Math.sin(q * 2.3 + 1) : Math.sin(q * 0.9) + 0.4 * Math.sin(q * 0.37 + 2) > 0 ? 0.86 : 0.14;
      d += `${px ? 'L' : 'M'}${px} ${(WH - 8 - v * (WH - 16)).toFixed(1)} `;
    }
  }
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: s, transform: `translateY(${(1 - s) * 16}px)`, borderRadius: 16, background: active ? 'rgba(28, 39, 51, 0.98)' : 'rgba(17, 24, 32, 0.94)', border: `2px solid ${active ? col : theme.rule}`, borderTop: `10px solid ${col}`, padding: '18px 24px', boxSizing: 'border-box', pointerEvents: 'none'}}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 16}}>
        <div style={{font: `700 76px/1 ${theme.fontHead}`, color: col}}>{code}</div>
        <div style={{font: `600 ${type.label + 2}px/1.1 ${theme.fontHead}`, color: theme.ink}}>{name}</div>
      </div>
      <svg width={w - 48} height={46} style={{display: 'block', marginTop: 12}}>
        <rect x={dir === 'in' ? w - 48 - 150 : 0} y={5} width={150} height={36} rx={8} fill={theme.panelHi} stroke={theme.mute} strokeWidth={2} />
        <text x={dir === 'in' ? w - 48 - 75 : 75} y={31} textAnchor="middle" fill={theme.ink} style={{font: `600 23px ${theme.fontHead}`}}>
          Controller
        </text>
        <line x1={dir === 'in' ? 6 : 158} y1={23} x2={dir === 'in' ? w - 48 - 158 : w - 48 - 6} y2={23} stroke={col} strokeWidth={8} strokeLinecap="round" strokeDasharray="12 14" strokeDashoffset={-off} />
        <path d={dir === 'in' ? `M${w - 48 - 158} 23 l-16 -11 v22 z` : `M${w - 48 - 2} 23 l-16 -11 v22 z`} fill={col} />
      </svg>
      <div style={{marginTop: 10, font: `500 ${type.small}px/1.22 ${theme.fontBody}`, color: theme.ink}}>{what}</div>
      <div style={{marginTop: 10, font: `500 24px/1.22 ${theme.fontBody}`, color: theme.mute}}>
        Example: <span style={{color: col}}>{example}</span>
      </div>
      {wave ? (
        <svg width={WW} height={WH} style={{position: 'absolute', left: 24, bottom: aka ? 58 : 24, borderRadius: 8, background: 'rgba(255,255,255,0.03)', border: `1px solid ${theme.rule}`}}>
          <path d={d} fill="none" stroke={col} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      ) : null}
      {aka ? <div style={{position: 'absolute', left: 24, bottom: 14, font: `500 23px/1.2 ${theme.fontBody}`, color: theme.mute}}>{aka}</div> : null}
    </div>
  );
};

// ---------- Modbus: a table of numbered registers ----------
export type RegisterRow = {
  addr: number | string;
  raw: number | string;
  /** What the register map says this box is. Shown only in the map column. */
  meaning?: string;
};

/**
 * A device's registers as the wire shows them: an address and a raw number. The register map is
 * drawn as a second, separate sheet to the right (`mapShow` 0..1), because that is what it is:
 * a document from the maker, not something the device sends.
 */
export const RegisterTable: React.FC<{
  x: number;
  y: number;
  w: number;
  rows: RegisterRow[];
  title?: string;
  /** Index of the row being read (fractions slide between rows); null for none. */
  active?: number | null;
  /** How many rows the ring covers, for a value that takes two registers. Default 1. */
  activeSpan?: number;
  /** How many rows are filled in (fractions fade the next one). Default: all. */
  filled?: number;
  mapShow?: number;
  mapTitle?: string;
  show?: number;
  rowH?: number;
  /** Colour for the active row. */
  accent?: string;
}> = ({x, y, w, rows, title = 'Holding registers', active = null, activeSpan = 1, filled, mapShow = 0, mapTitle = 'Register map', show = 1, rowH = 58, accent = theme.warn}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const ms = easeOut(clamp(mapShow));
  // the map's place is kept free even before it is shown, so the table never jumps
  const tableW = Math.min(w * 0.44, 430);
  const mapX = tableW + 26;
  const mapW = w - mapX;
  const headH = 92;
  const nFilled = filled ?? rows.length;
  const inRing = (i: number) => active != null && i >= Math.round(active) && i < Math.round(active) + activeSpan;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, opacity: s, pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: tableW, borderRadius: 14, background: 'rgba(11, 16, 22, 0.95)', border: `1.5px solid ${theme.rule}`, overflow: 'hidden'}}>
        <div style={{height: headH, padding: '10px 20px 0', boxSizing: 'border-box', borderBottom: `1.5px solid ${theme.rule}`}}>
          <div style={{font: `600 ${type.label}px/1.15 ${theme.fontHead}`, color: theme.ink, whiteSpace: 'nowrap'}}>{title}</div>
          <div style={{marginTop: 8, display: 'flex', font: `600 22px ${theme.fontHead}`, letterSpacing: '0.08em', textTransform: 'uppercase', color: theme.mute}}>
            <span style={{width: '46%'}}>Address</span>
            <span>Raw number</span>
          </div>
        </div>
        <div style={{position: 'relative', height: rows.length * rowH}}>
          {active != null ? <div style={{position: 'absolute', left: 6, right: 6, top: active * rowH + 4, height: activeSpan * rowH - 8, borderRadius: 9, background: 'rgba(245, 176, 65, 0.16)', border: `2.5px solid ${accent}`}} /> : null}
          {rows.map((r, i) => (
            <div key={i} style={{position: 'absolute', left: 0, right: 0, top: i * rowH, height: rowH, display: 'flex', alignItems: 'center', padding: '0 20px', borderTop: i ? `1px solid ${theme.rule}` : 'none', boxSizing: 'border-box'}}>
              <span style={{width: '46%', font: `600 ${type.label}px ${theme.fontHead}`, color: theme.mute}}>{r.addr}</span>
              <span style={{font: `700 ${type.label + 2}px ${mono}`, color: theme.scrt, opacity: clamp(nFilled - i)}}>{r.raw}</span>
            </div>
          ))}
        </div>
      </div>
      {ms > 0 ? (
        <div style={{position: 'absolute', left: mapX, top: 0, width: mapW, opacity: ms, transform: `translateX(${(1 - ms) * 18}px)`, borderRadius: 6, background: '#e9e4d4', border: '1.5px solid #b9b29b', boxShadow: '0 10px 28px rgba(0,0,0,.4)', overflow: 'hidden'}}>
          <div style={{height: headH, padding: '10px 20px 0', boxSizing: 'border-box', borderBottom: '1.5px solid #b9b29b'}}>
            <div style={{font: `700 ${type.label}px/1.15 ${theme.fontHead}`, color: '#2a2a24'}}>{mapTitle}</div>
            <div style={{marginTop: 8, font: `600 22px ${theme.fontHead}`, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#6b6658', whiteSpace: 'nowrap', overflow: 'hidden'}}>From the manufacturer</div>
          </div>
          <div style={{position: 'relative', height: rows.length * rowH}}>
            {rows.map((r, i) => (
              <div key={i} style={{position: 'absolute', left: 0, right: 0, top: i * rowH, height: rowH, display: 'flex', alignItems: 'center', padding: '0 20px', borderTop: i ? '1px solid #cfc8b2' : 'none', boxSizing: 'border-box', background: inRing(i) ? 'rgba(245, 176, 65, 0.4)' : 'transparent', font: `${inRing(i) ? 700 : 500} ${type.small}px/1.1 ${theme.fontBody}`, color: '#2a2a24', whiteSpace: 'nowrap'}}>
                {r.meaning || ''}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
};

// ---------- BACnet: an object and its properties ----------
export type ObjectProp = {name: string; value: string; colour?: string};

/**
 * A BACnet object: a typed, named thing that describes itself. `props` reveal one by one with
 * `shown` (fractions fade the next one in); `active` rings one property.
 */
export const ObjectCard: React.FC<{
  x: number;
  y: number;
  w: number;
  /** Object type and instance, e.g. "Analog Input 1". */
  kind: string;
  /** Short code for the corner, e.g. "AI". */
  code?: string;
  props: ObjectProp[];
  shown?: number;
  active?: number | null;
  show?: number;
  rowH?: number;
  colour?: string;
  footer?: string;
}> = ({x, y, w, kind, code, props, shown, active = null, show = 1, rowH = 58, colour = theme.cold, footer}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const n = shown ?? props.length;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, opacity: s, transform: `translateY(${(1 - s) * 14}px)`, borderRadius: 14, background: 'rgba(11, 16, 22, 0.95)', border: `2px solid ${colour}`, overflow: 'hidden', pointerEvents: 'none'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '12px 20px 14px', background: 'rgba(76, 198, 232, 0.12)', borderBottom: `1.5px solid ${theme.rule}`}}>
        {code ? <span style={{flex: 'none', minWidth: 64, height: 54, padding: '0 10px', boxSizing: 'border-box', borderRadius: 10, background: colour, color: '#0b1016', font: `700 32px ${theme.fontHead}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center'}}>{code}</span> : null}
        <div>
          <div style={{font: `600 22px ${theme.fontHead}`, letterSpacing: '0.08em', textTransform: 'uppercase', color: theme.mute}}>Object</div>
          <div style={{font: `700 ${type.label + 2}px/1.1 ${theme.fontHead}`, color: theme.ink}}>{kind}</div>
        </div>
      </div>
      <div style={{position: 'relative', height: props.length * rowH}}>
        {active != null && active < n ? <div style={{position: 'absolute', left: 6, right: 6, top: active * rowH + 4, height: rowH - 8, borderRadius: 9, background: 'rgba(245, 176, 65, 0.14)', border: `2.5px solid ${theme.warn}`}} /> : null}
        {props.map((p, i) => {
          const a = easeOut(clamp(n - i));
          return (
            <div key={i} style={{position: 'absolute', left: 0, right: 0, top: i * rowH, height: rowH, display: 'flex', alignItems: 'center', padding: '0 20px', borderTop: i ? `1px solid ${theme.rule}` : 'none', boxSizing: 'border-box', opacity: a, transform: `translateX(${(1 - a) * -12}px)`}}>
              <span style={{width: '44%', font: `500 ${type.small}px ${mono}`, color: theme.mute, whiteSpace: 'nowrap'}}>{p.name}</span>
              <span style={{font: `600 ${type.small + 2}px ${theme.fontHead}`, color: p.colour || theme.ink, whiteSpace: 'nowrap'}}>{p.value}</span>
            </div>
          );
        })}
      </div>
      {footer ? <div style={{padding: '9px 20px 11px', borderTop: `1.5px solid ${theme.rule}`, font: `500 23px/1.2 ${theme.fontBody}`, color: theme.mute}}>{footer}</div> : null}
    </div>
  );
};

/** A plain titled panel, for the half of a frame a card or a diagram sits in. */
export const Panel: React.FC<{x: number; y: number; w: number; h: number; title?: string; tag?: string; colour?: string; show?: number; children?: React.ReactNode}> = ({x, y, w, h, title, tag, colour = theme.a, show = 1, children}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 16, background: 'rgba(14, 20, 27, 0.72)', border: `1.5px solid ${theme.rule}`, opacity: s, pointerEvents: 'none'}}>
      {title ? (
        <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '14px 22px 0', font: `600 ${type.label + 2}px ${theme.fontHead}`, color: theme.ink, whiteSpace: 'nowrap'}}>
          {tag ? <span style={{flex: 'none', minWidth: 44, height: 44, padding: '0 12px', boxSizing: 'border-box', borderRadius: 99, background: colour, color: '#0b1016', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', font: `700 26px ${theme.fontHead}`}}>{tag}</span> : null}
          {title}
        </div>
      ) : null}
      {children}
    </div>
  );
};
