// Ops track: a document page (a MOP, an EOP, an incident summary) drawn in the series' dark
// palette. Rows are section fields, numbered steps and hold points. Rows can be revealed one by
// one, ticked one by one, and one row can be the current one: it is outlined, and a step or hold
// point opens to show its expected result in equipment-screen green.
//
// The page is a generic structure, not any operator's format: give it a `tag` such as
// "Example format" so the frame says so.
import React from 'react';
import {clamp, easeOut} from '../../lib/ease';
import {theme, type} from '../../theme';

export type DocRow =
  | {kind: 'field'; label: string; text?: string}
  | {kind: 'step'; n: number | string; text: string; expect?: string}
  | {kind: 'hold'; text: string; expect?: string};

/** A tick drawn stroke by stroke: `k` 0..1. */
export const Tick: React.FC<{size: number; k: number; colour?: string; weight?: number}> = ({size, k, colour = '#0b1016', weight = 4}) => {
  const len = 30;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block'}}>
      <path d="M5 12.5 L10 17.5 L19 7" fill="none" stroke={colour} strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - clamp(k))} />
    </svg>
  );
};

/** The round marker at the start of a step: its number, then a tick on green once done. */
export const StepDot: React.FC<{n: number | string; done: number; active?: boolean; size?: number}> = ({n, done, active = false, size = 40}) => {
  const d = clamp(done);
  return (
    <div style={{flex: 'none', position: 'relative', width: size, height: size, borderRadius: 99, background: d > 0 ? theme.ok : active ? theme.a : theme.dead, color: '#0b1016', font: `700 ${Math.round(size * 0.58)}px ${theme.fontHead}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      {d > 0 ? <Tick size={size * 0.74} k={d} /> : n}
    </div>
  );
};

/** The expected result of a step, as a line off an equipment screen. */
export const ExpectLine: React.FC<{text: string; size?: number; label?: string; show?: number}> = ({text, size = type.small, label = 'Expect', show = 1}) => (
  <div style={{display: 'flex', alignItems: 'baseline', gap: 12, opacity: clamp(show)}}>
    <span style={{flex: 'none', font: `700 ${Math.round(size * 0.82)}px ${theme.fontHead}`, letterSpacing: '0.08em', textTransform: 'uppercase', color: theme.scrt}}>{label}</span>
    <span style={{padding: '2px 12px 4px', borderRadius: 7, background: theme.scr, border: '1px solid rgba(168, 245, 203, 0.35)', font: `600 ${size}px/1.2 ${theme.fontHead}`, color: theme.scrt}}>{text}</span>
  </div>
);

export const DocCard: React.FC<{
  x: number;
  y: number;
  w: number;
  /** The kind of document, small and in capitals: "Method of procedure". */
  kind: string;
  title: string;
  /** Amber tag in the header: "Example format". */
  tag?: string;
  rows: DocRow[];
  /** How many rows are revealed; a fraction fades the next one in. Default: all. */
  shown?: number;
  /** How many rows are done; a fraction draws the next tick. */
  done?: number;
  /** The current row (outlined, opened), or -1. */
  active?: number;
  /** 0..1: how far the current row has opened. The row in `prev` closes by the same amount. */
  activeK?: number;
  prev?: number;
  /** Which steps and hold points show their expected result: the current one (default), all, or none. */
  open?: 'active' | 'all' | 'none';
  /** 0..1: a "Signed off" stamp lands on the page. */
  stamp?: number;
  stampText?: string;
  /** Text size of a row. Never below the series' smallest size. */
  size?: number;
  /** Vertical padding of a row. */
  pad?: number;
  show?: number;
}> = ({x, y, w, kind, title, tag, rows, shown, done = 0, active = -1, activeK = 1, prev = -1, open = 'active', stamp = 0, stampText = 'Signed off', size = type.small + 2, pad = 7, show = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const fs = Math.max(type.small, size);
  const nShown = shown === undefined ? rows.length : shown;
  const dot = Math.round(fs * 1.34);
  const labelW = Math.round(fs * 7.6);
  const st = easeOut(clamp(stamp));
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, opacity: s, transform: `translateY(${(1 - s) * 14}px)`, pointerEvents: 'none'}}>
      <div style={{borderRadius: 14, background: 'rgba(13, 19, 26, 0.96)', border: `1.5px solid ${theme.rule}`, boxShadow: '0 18px 50px rgba(0,0,0,.45)', overflow: 'hidden'}}>
        <div style={{padding: '14px 22px 13px', borderBottom: `1.5px solid ${theme.rule}`, background: 'rgba(28, 39, 51, 0.75)'}}>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16}}>
            <span style={{font: `600 ${Math.round(fs * 0.84)}px ${theme.fontHead}`, letterSpacing: '0.12em', textTransform: 'uppercase', color: theme.mute, whiteSpace: 'nowrap'}}>{kind}</span>
            {tag ? <span style={{flex: 'none', padding: '1px 10px 2px', borderRadius: 6, border: `1.5px solid ${theme.warn}`, color: theme.warn, font: `600 22px/1.2 ${theme.fontHead}`, letterSpacing: '0.06em', textTransform: 'uppercase', whiteSpace: 'nowrap'}}>{tag}</span> : null}
          </div>
          <div style={{marginTop: 4, font: `700 ${Math.round(fs * 1.22)}px/1.15 ${theme.fontHead}`, color: theme.ink}}>{title}</div>
        </div>
        <div style={{padding: '8px 12px 10px', display: 'flex', flexDirection: 'column', gap: 2}}>
          {rows.map((r, i) => {
            const vis = easeOut(clamp(nShown - i));
            const d = clamp(done - i);
            const isActive = i === active;
            const openK = r.kind !== 'field' && r.expect && open !== 'none' ? (open === 'all' ? 1 : isActive ? easeOut(clamp(activeK)) : i === prev ? 1 - easeOut(clamp(activeK)) : 0) : 0;
            const hold = r.kind === 'hold';
            const edge = isActive ? (hold ? theme.warn : theme.a) : 'transparent';
            const bg = isActive ? 'rgba(28, 39, 51, 0.97)' : hold ? 'rgba(245, 176, 65, 0.09)' : 'transparent';
            const ink = isActive ? '#fff' : d > 0 ? theme.ink : active >= 0 || done > 0 ? theme.mute : theme.ink;
            return (
              <div key={i} style={{opacity: vis, borderRadius: 9, border: `1.5px solid ${edge}`, background: bg, padding: `${pad}px 10px ${pad + 1}px`}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
                  {r.kind === 'field' ? (
                    <>
                      <span style={{flex: 'none', width: labelW, font: `700 ${fs}px/1.15 ${theme.fontHead}`, color: isActive ? theme.a : d > 0 ? theme.ink : theme.mute}}>{r.label}</span>
                      <span style={{font: `500 ${fs}px/1.2 ${theme.fontBody}`, color: ink}}>{r.text}</span>
                    </>
                  ) : hold ? (
                    <>
                      <div style={{flex: 'none', position: 'relative', height: dot, minWidth: dot * 2.1, padding: '0 10px', boxSizing: 'border-box', borderRadius: 7, background: d > 0 ? theme.ok : theme.warn, color: '#0b1016', font: `700 ${Math.round(fs * 0.8)}px ${theme.fontHead}`, letterSpacing: '0.08em', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4}}>
                        HOLD
                        {d > 0 ? <Tick size={dot * 0.6} k={d} /> : null}
                      </div>
                      <span style={{font: `600 ${fs}px/1.2 ${theme.fontHead}`, color: isActive ? '#fff' : d > 0 ? theme.ink : theme.warn}}>{r.text}</span>
                    </>
                  ) : (
                    <>
                      <StepDot n={r.n} done={d} active={isActive} size={dot} />
                      <span style={{font: `${isActive ? 600 : 500} ${fs}px/1.2 ${theme.fontHead}`, color: ink}}>{r.text}</span>
                    </>
                  )}
                </div>
                {r.kind !== 'field' && r.expect && openK > 0 ? (
                  <div style={{height: (fs * 1.2 + 16) * openK, overflow: 'hidden'}}>
                    <div style={{paddingTop: 7, paddingLeft: (hold ? dot * 2.1 : dot) + 14}}>
                      <ExpectLine text={r.expect} size={fs - 2 < type.small ? type.small : fs - 2} show={openK} />
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
      {st > 0 ? (
        <div style={{position: 'absolute', right: 26, bottom: 22, padding: '6px 20px 8px', borderRadius: 10, border: `4px solid ${theme.ok}`, color: theme.ok, background: 'rgba(13, 19, 26, 0.9)', font: `800 ${Math.round(fs * 1.35)}px ${theme.fontHead}`, letterSpacing: '0.08em', textTransform: 'uppercase', opacity: st, transform: `rotate(-7deg) scale(${1.6 - 0.6 * st})`}}>{stampText}</div>
      ) : null}
    </div>
  );
};
