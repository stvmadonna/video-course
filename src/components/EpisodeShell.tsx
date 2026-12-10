import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ramp} from '../lib/ease';
import {makeClock, segment, toFrames, type SceneClock, type Timings} from '../lib/timing';
import {theme} from '../theme';
import {ANIMATIC_TAG_WIDTH, AnimaticTag} from './AnimaticTag';
import {Captions} from './Captions';
import {TitleCard} from './Cards';
import {ChapterBar} from './ChapterBar';

export type SceneProps = {clock: SceneClock; timings: Timings};
export type SceneDef = {
  id: string;
  /** First narration segment of the scene. It runs until the next scene's first segment. */
  first: string;
  component: React.FC<SceneProps>;
  /** Seconds of fade from/to the background at the scene's edges. 0 for a hard cut. */
  fade?: number;
};

export const SERIES = {title: 'Datacenter power and cooling', episodes: 14};

const SceneHost: React.FC<{def: SceneDef; timings: Timings; start: number; end: number}> = ({def, timings, start, end}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const clock = makeClock(timings, start, end, start + frame / fps, fps);
  const f = def.fade ?? 0.3;
  const opacity = f > 0 ? Math.min(ramp(clock.t, 0, f), 1 - ramp(clock.t, clock.dur - f * 0.8, clock.dur)) : 1;
  const C = def.component;
  return (
    <AbsoluteFill style={{opacity}}>
      <C clock={clock} timings={timings} />
    </AbsoluteFill>
  );
};

/**
 * The frame every episode shares: title card, the episode's scenes laid out from timings.json,
 * chapter bar, burned-in captions, the voice clips (when they exist) and the animatic tag (when
 * they don't). An episode supplies only its timings and its list of scenes.
 */
export const EpisodeShell: React.FC<{timings: Timings; scenes: SceneDef[]; captions?: boolean}> = ({timings, scenes, captions = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const now = frame / fps;
  const starts = scenes.map((s) => segment(timings, s.first).start);
  const titleFrames = toFrames(starts[0], fps);
  return (
    <AbsoluteFill style={{background: theme.bg, fontFamily: theme.fontBody}}>
      <Sequence durationInFrames={titleFrames} name="Title card">
        <TitleCard t={now} dur={starts[0]} series={SERIES.title} episode={timings.episodeNumber} of={SERIES.episodes} title={timings.title} track={timings.track} courseDay={timings.courseDay} />
      </Sequence>
      {scenes.map((def, i) => {
        const start = starts[i];
        const end = i + 1 < scenes.length ? starts[i + 1] : timings.duration;
        const from = toFrames(start, fps);
        const to = toFrames(end, fps);
        return (
          <Sequence key={def.id} from={from} durationInFrames={Math.max(1, to - from)} name={def.id}>
            <SceneHost def={def} timings={timings} start={start} end={end} />
          </Sequence>
        );
      })}
      <ChapterBar timings={timings} opacity={ramp(now, starts[0] - 0.2, starts[0] + 0.3)} reserveRight={timings.mode === 'animatic' ? ANIMATIC_TAG_WIDTH - 12 : 0} />
      {captions ? <Captions timings={timings} /> : null}
      {timings.mode === 'voice'
        ? timings.segments.map((s) =>
            s.audio ? (
              <Sequence key={s.id} from={toFrames(s.start, fps)} durationInFrames={Math.max(1, toFrames(s.duration + 0.3, fps))} name={`voice ${s.id}`}>
                <Audio src={staticFile(s.audio)} />
              </Sequence>
            ) : null,
          )
        : null}
      {timings.mode === 'animatic' ? <AnimaticTag /> : null}
    </AbsoluteFill>
  );
};
