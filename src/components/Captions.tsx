import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {captionAt, type Timings} from '../lib/timing';
import {theme, type} from '../theme';

/**
 * Burned-in captions. The text is the narration itself, split into chunks of at most two lines,
 * each shown for a share of the segment proportional to its word count.
 */
export const Captions: React.FC<{timings: Timings; bottom?: number}> = ({timings, bottom = 54}) => {
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const cap = captionAt(timings, frame / fps);
  if (!cap) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom, display: 'flex', justifyContent: 'center', pointerEvents: 'none'}}>
      <div
        style={{
          maxWidth: width * 0.8,
          padding: '14px 30px 16px',
          borderRadius: 14,
          background: 'rgba(9, 13, 18, 0.88)',
          border: `1px solid ${theme.rule}`,
          color: '#ffffff',
          font: `500 ${type.caption}px/1.28 ${theme.fontBody}`,
          textAlign: 'center',
          textWrap: 'balance',
          letterSpacing: '0.002em',
        }}
      >
        {cap.text}
      </div>
    </div>
  );
};
