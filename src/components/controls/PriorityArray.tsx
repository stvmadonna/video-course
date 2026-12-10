// The BACnet priority array as a graphic: sixteen slots on one commandable output, number 1 at
// the top. The lowest-numbered slot that holds a value wins; if all are empty the output takes
// its relinquish default. Plain 2D, driven by which slots hold what.
import React from 'react';
import {clamp, easeOut} from '../../lib/ease';
import {theme} from '../../theme';

export type PrioritySlot = {value: string; by?: string; colour?: string; /** 0..1 fade for a value being written or released. */ k?: number};
export type PrioritySlots = Partial<Record<number, PrioritySlot>>;

/** The standard's own names for the slots that have one. The rest are for sites and makers to assign. */
export const PRIORITY_NAMES: Record<number, string> = {1: 'Manual life safety', 2: 'Automatic life safety', 5: 'Critical equipment control', 6: 'Minimum on/off', 8: 'Manual operator'};

/** The slot that commands the output: the lowest number holding a value, or 0 for none. */
export function winningSlot(slots: PrioritySlots): number {
  for (let i = 1; i <= 16; i++) {
    const s = slots[i];
    if (s && (s.k ?? 1) >= 0.5) return i;
  }
  return 0;
}

export const PriorityArray: React.FC<{
  x: number;
  y: number;
  w: number;
  slots: PrioritySlots;
  relinquishDefault: string;
  title?: string;
  show?: number;
  rowH?: number;
  /** Slot to ring in amber (the one being talked about). */
  ring?: number | null;
  /** 0..1: how many of the sixteen rows have been drawn, for a build-up entrance. */
  drawn?: number;
}> = ({x, y, w, slots, relinquishDefault, title = 'Priority array', show = 1, rowH = 38, ring = null, drawn = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const win = winningSlot(slots);
  const headH = 50;
  const rows = Array.from({length: 16}, (_, i) => i + 1);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, opacity: s, pointerEvents: 'none'}}>
      <div style={{height: headH, display: 'flex', alignItems: 'center', justifyContent: 'space-between', font: `700 30px ${theme.fontHead}`, color: theme.ink}}>
        <span>{title}</span>
        <span style={{font: `500 23px ${theme.fontBody}`, color: theme.mute}}>lowest number with a value wins</span>
      </div>
      <div style={{position: 'relative', height: rowH * 17 + 10}}>
        {rows.map((n) => {
          const sl = slots[n];
          const k = sl ? clamp(sl.k ?? 1) : 0;
          const isWin = n === win;
          const a = clamp(drawn * 16 - (n - 1));
          const named = PRIORITY_NAMES[n];
          const col = sl?.colour || theme.a;
          return (
            <div key={n} style={{position: 'absolute', left: 0, right: 0, top: (n - 1) * rowH, height: rowH - 4, opacity: a, display: 'flex', alignItems: 'center', gap: 12, borderRadius: 8, background: isWin ? 'rgba(28, 39, 51, 0.98)' : 'rgba(17, 24, 32, 0.9)', border: `${isWin || ring === n ? 2.5 : 1}px solid ${ring === n ? theme.warn : isWin ? col : theme.rule}`, boxSizing: 'border-box', padding: '0 10px 0 6px'}}>
              <span style={{flex: 'none', width: 42, height: rowH - 12, borderRadius: 6, background: k > 0.5 ? col : theme.dead, color: '#0b1016', font: `700 24px ${theme.fontHead}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center'}}>{n}</span>
              <span style={{flex: 1, font: `${named ? 600 : 500} 24px ${theme.fontHead}`, color: named || (sl?.by && k > 0.5) ? theme.ink : theme.dead, whiteSpace: 'nowrap', overflow: 'hidden'}}>{sl?.by && k > 0.5 ? sl.by : named || 'available'}</span>
              <span style={{flex: 'none', minWidth: 96, textAlign: 'right', font: `700 26px ${theme.fontHead}`, color: k > 0.5 ? (isWin ? '#fff' : theme.mute) : theme.dead, opacity: k > 0 && k < 1 ? 0.35 + 0.65 * Math.abs(k * 2 - 1) : 1}}>{k > 0.5 ? sl!.value : 'empty'}</span>
              {isWin ? <span style={{flex: 'none', padding: '0 10px 2px', borderRadius: 6, background: col, color: '#0b1016', font: `700 22px ${theme.fontHead}`}}>wins</span> : null}
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 0, right: 0, top: 16 * rowH + 8, height: rowH - 4, opacity: clamp(drawn * 16 - 15), display: 'flex', alignItems: 'center', gap: 12, borderRadius: 8, border: `${win === 0 ? 2.5 : 1}px dashed ${win === 0 ? theme.ok : theme.mute}`, boxSizing: 'border-box', padding: '0 10px 0 14px'}}>
          <span style={{flex: 1, font: `500 24px ${theme.fontHead}`, color: theme.mute, whiteSpace: 'nowrap'}}>Relinquish default, if all sixteen are empty</span>
          <span style={{font: `700 26px ${theme.fontHead}`, color: win === 0 ? '#fff' : theme.mute}}>{relinquishDefault}</span>
        </div>
      </div>
    </div>
  );
};

/** Height of the whole graphic for a given row height. */
export const priorityArrayHeight = (rowH = 38) => 50 + rowH * 17 + 10;
