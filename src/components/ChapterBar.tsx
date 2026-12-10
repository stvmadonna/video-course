import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {Timings} from '../lib/timing';
import {theme, type} from '../theme';

/**
 * Chapter bar along the top: episode tag on the left, one cell per chapter. The current chapter
 * is named and fills as it plays; finished chapters stay lit. `reserveRight` keeps the right-hand
 * end clear (for the animatic tag).
 */
export const ChapterBar: React.FC<{timings: Timings; opacity?: number; reserveRight?: number}> = ({timings, opacity = 1, reserveRight = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const now = frame / fps;
  const chapters = timings.chapters;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 76, opacity, display: 'flex', alignItems: 'center', gap: 26, padding: `0 ${40 + reserveRight}px 0 40px`, background: 'linear-gradient(rgba(9,13,18,.92), rgba(9,13,18,.78))', borderBottom: `1px solid ${theme.rule}`}}>
      <div style={{font: `700 ${type.small}px ${theme.fontHead}`, letterSpacing: '0.1em', textTransform: 'uppercase', color: theme.mute, whiteSpace: 'nowrap'}}>
        <span style={{color: theme.a}}>Ep {String(timings.episodeNumber).padStart(2, '0')}</span>
        <span style={{margin: '0 12px', color: theme.rule}}>|</span>
        {timings.track}
      </div>
      <div style={{flex: 1, display: 'flex', gap: 8, alignItems: 'center'}}>
        {chapters.map((c, i) => {
          const done = now >= c.end;
          const active = now >= c.start && now < c.end;
          const p = active ? (now - c.start) / (c.end - c.start) : done ? 1 : 0;
          return (
            <div key={c.id} style={{flex: active ? '0 0 auto' : '1 1 0', minWidth: active ? 300 : 0, display: 'flex', flexDirection: 'column', gap: 7}}>
              <div style={{height: 30, display: 'flex', alignItems: 'center', gap: 10, font: `600 ${type.small}px ${theme.fontHead}`, color: active ? theme.ink : done ? theme.mute : theme.dead, whiteSpace: 'nowrap', overflow: 'hidden'}}>
                <span style={{font: `700 22px ${theme.fontHead}`, color: active ? theme.bg : done ? theme.bg : theme.mute, background: active ? theme.a : done ? theme.mute : 'transparent', border: `1.5px solid ${active ? theme.a : done ? theme.mute : theme.dead}`, borderRadius: 99, width: 30, height: 30, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>{i + 1}</span>
                {active ? c.title : null}
              </div>
              <div style={{height: 5, borderRadius: 3, background: theme.dead, overflow: 'hidden'}}>
                <div style={{width: `${p * 100}%`, height: '100%', background: active ? theme.a : theme.mute}} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
