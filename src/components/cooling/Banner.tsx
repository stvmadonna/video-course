// The "one common layout" banner: a boxed statement with a second line under it, centred on a
// given height. Every cooling episode uses it once, where the script says that the design shown
// is one of several and names the others.
import React from 'react';
import {clamp, easeOut} from '../../lib/ease';
import {theme, type} from '../../theme';

export const Banner: React.FC<{y: number; title: string; sub?: string; show: number; width?: number}> = ({y, title, sub, show, width = 1320}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: s, transform: `translateY(${(1 - s) * 12}px)`, pointerEvents: 'none'}}>
      <div style={{maxWidth: width, padding: '14px 34px 18px', borderRadius: 14, background: 'rgba(22, 20, 12, 0.95)', border: `2px solid ${theme.warn}`, textAlign: 'center', boxShadow: '0 8px 30px rgba(0,0,0,.4)'}}>
        <div style={{font: `700 ${type.h3 - 4}px/1.12 ${theme.fontHead}`, color: theme.ink, textWrap: 'balance'}}>{title}</div>
        {sub ? <div style={{marginTop: 7, font: `500 ${type.small + 2}px/1.28 ${theme.fontBody}`, color: theme.mute, textWrap: 'balance'}}>{sub}</div> : null}
      </div>
    </div>
  );
};
