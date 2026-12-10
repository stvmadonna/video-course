// The list panel the power-track episodes use for "What a tech checks", "What goes wrong" and
// step lists: every item centred as an introduction, then the same list docked on the left with
// the current item open and a 3D picture beside it. It is the pilot's checklist, made reusable.
import React from 'react';
import {ramp} from '../../lib/ease';
import {theme, type} from '../../theme';
import type {Rect} from '../../three/shots';

export type ListItem = {
  /** Segment whose narration introduces this item. */
  seg: string;
  title: string;
  /** One line shown under the title while the item is current (and in the introduction). */
  why?: string;
};

/** Width of the docked panel, and where the note line under the picture sits. */
export const PANEL_W = 600;
export const NOTE_Y = 806;
/** Left edge for a note beside the docked panel. */
export const NOTE_X = PANEL_W + 78;
/** Where the 3D picture goes beside the docked panel: right of it, above the note line. */
export const LIST_RECT: Rect = {x0: PANEL_W + 100, y0: 120, x1: 1850, y1: 770};

export const ListPanel: React.FC<{
  title: string;
  items: ListItem[];
  /** Index of the current item (ignored in the introduction). */
  current: number;
  t: number;
  /** Centred, every item shown with its line: the introduction. */
  intro?: boolean;
  /** Colour of the current item's marker and border. */
  accent?: string;
  /** Colour of finished items' markers. */
  doneColour?: string;
  /** Number the items, or mark them with a dot. */
  numbered?: boolean;
  /** Introduction only: seconds between items landing. */
  stagger?: number;
  width?: number;
  /** Docked only: darken the frame behind the panel, so a close-up that fills the frame doesn't run under the list. */
  scrim?: boolean;
}> = ({title, items, current, t, intro = false, accent = theme.a, doneColour = theme.ok, numbered = true, stagger = 0.55, width = PANEL_W - 30, scrim = true}) => {
  // five or more items need the tighter spacing to clear the captions in the introduction
  const tight = intro ? items.length > 4 : items.length > 5;
  return (
    <>
    {intro || !scrim ? null : <div style={{position: 'absolute', left: 0, top: 76, bottom: 0, width: width + 100, background: `linear-gradient(90deg, rgba(9,13,18,.88) 0px, rgba(9,13,18,.88) ${width + 52}px, rgba(9,13,18,0) ${width + 100}px)`}} />}
    <div style={{position: 'absolute', left: intro ? 360 : 44, top: intro ? (tight ? 118 : 150) : 124, width: intro ? 1200 : width}}>
      <div style={{font: `700 ${intro ? type.h2 : type.h3}px ${theme.fontHead}`, color: theme.ink}}>{title}</div>
      <div style={{marginTop: intro ? (tight ? 16 : 26) : 18, display: 'flex', flexDirection: 'column', gap: intro ? (tight ? 12 : 18) : tight ? 10 : 14}}>
        {items.map((c, i) => {
          const active = !intro && i === current;
          const done = !intro && i < current;
          const show = intro ? ramp(t, 1.0 + i * stagger, 1.5 + i * stagger) : 1;
          return (
            <div key={i} style={{opacity: show * (intro || active || done ? 1 : 0.5), display: 'flex', gap: 18, alignItems: 'flex-start', padding: intro ? (tight ? '12px 22px 14px' : '18px 24px 20px') : tight ? '10px 16px 12px' : '14px 18px 16px', borderRadius: 12, background: active ? 'rgba(28, 39, 51, 0.97)' : 'rgba(17, 24, 32, 0.9)', border: `1.5px solid ${active ? accent : theme.rule}`}}>
              <div style={{flex: 'none', width: 46, height: 46, borderRadius: 99, background: done ? doneColour : active ? accent : theme.dead, color: '#0b1016', font: `700 28px ${theme.fontHead}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{numbered ? i + 1 : ''}</div>
              <div>
                <div style={{font: `600 ${intro ? type.h3 - (tight ? 10 : 6) : type.label + 2}px/1.15 ${theme.fontHead}`, color: theme.ink}}>{c.title}</div>
                {c.why && (intro || active) ? <div style={{marginTop: 5, font: `500 ${type.small}px/1.25 ${theme.fontBody}`, color: theme.mute}}>{c.why}</div> : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
    </>
  );
};
