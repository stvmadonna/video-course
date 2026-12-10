import React from 'react';
import {theme} from '../theme';

/** Width the tag needs at the right-hand end of the chapter bar. */
export const ANIMATIC_TAG_WIDTH = 330;

/** Corner tag shown on renders made before the voice exists. It sits inside the chapter bar. */
export const AnimaticTag: React.FC<{text?: string}> = ({text = 'Animatic · no voice yet'}) => (
  <div style={{position: 'absolute', right: 28, top: 16, padding: '5px 16px 7px', borderRadius: 8, background: 'rgba(245, 176, 65, 0.16)', border: `1.5px solid ${theme.warn}`, color: theme.warn, font: `600 26px/1.2 ${theme.fontHead}`, letterSpacing: '0.04em', whiteSpace: 'nowrap'}}>{text}</div>
);
