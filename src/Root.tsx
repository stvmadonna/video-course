import React from 'react';
import {Composition} from 'remotion';
import {Bench} from './Bench';
import {Debug} from './Debug';
import {loadFonts} from './fonts';
import {toFrames, type Timings} from './lib/timing';
import {FPS, H, W} from './theme';

loadFonts();

/**
 * Every episodes/<id>/Episode.tsx is picked up by itself: nothing to register here.
 * The file must export `Episode` and `timings`. The composition id is timings.episode,
 * which is the episode's folder name.
 */
declare const require: {context(dir: string, deep: boolean, filter: RegExp): {keys(): string[]; (key: string): unknown}};
type EpisodeModule = {Episode: React.FC; timings: Timings};
const found = require.context('../episodes', true, /^\.\/[^/]+\/Episode\.tsx$/);
const EPISODES: Array<{component: React.FC; timings: Timings}> = found
  .keys()
  .sort()
  .map((key) => {
    const m = found(key) as EpisodeModule;
    if (!m.Episode || !m.timings) throw new Error(`episodes/${key.slice(2)} must export Episode and timings`);
    return {component: m.Episode, timings: m.timings};
  });

export const Root: React.FC = () => {
  return (
    <>
      {EPISODES.map((e) => (
        <Composition key={e.timings.episode} id={e.timings.episode} component={e.component} durationInFrames={toFrames(e.timings.duration, FPS)} fps={FPS} width={W} height={H} defaultProps={{mode: e.timings.mode}} />
      ))}
      <Composition id="bench" component={Bench} durationInFrames={120} fps={FPS} width={W} height={H} />
      <Composition id="debug" component={Debug} durationInFrames={300} fps={FPS} width={W} height={H} />
    </>
  );
};
