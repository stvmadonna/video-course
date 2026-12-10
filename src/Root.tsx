import React from 'react';
import {Composition} from 'remotion';
import {Episode as Episode01, timings as timings01} from '../episodes/01-utility-to-rack/Episode';
import {Bench} from './Bench';
import {Debug} from './Debug';
import {loadFonts} from './fonts';
import {toFrames, type Timings} from './lib/timing';
import {FPS, H, W} from './theme';

loadFonts();

/** One entry per episode. The composition id is the episode's folder name. */
const EPISODES: Array<{component: React.FC; timings: Timings}> = [{component: Episode01, timings: timings01}];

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
