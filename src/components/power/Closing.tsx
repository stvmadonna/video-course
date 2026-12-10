// The closing scenes every power-track episode shares: the recap quiz and the end card, built
// from the episode's own questions and its one line. Same behaviour as the pilot's closing scenes.
import React from 'react';
import {EndCard, RecapQuiz, type QuizItem} from '../Cards';
import {SERIES, type SceneProps} from '../EpisodeShell';
import {ramp} from '../../lib/ease';

/**
 * Recap scene. `questions` and `answers` are the segments that read each question and each
 * answer; the pause between them shows a countdown so the viewer can answer first.
 */
export function makeRecap(quiz: QuizItem[], questions: string[], answers: string[]): React.FC<SceneProps> {
  const Recap: React.FC<SceneProps> = ({clock}) => {
    const t = clock.t;
    const asked = questions.reduce((n, id) => n + ramp(t, clock.at(id) - 0.1, clock.at(id) + 0.4), 0);
    const answered = answers.reduce((n, id) => n + ramp(t, clock.at(id), clock.at(id) + 0.45), 0);
    let countdown: number | undefined;
    questions.forEach((q, i) => {
      const a = clock.end(q);
      const b = clock.at(answers[i]);
      if (t >= a && t < b) countdown = 1 - ramp(t, a, b);
    });
    return <RecapQuiz items={quiz} asked={asked} answered={answered} countdown={countdown} />;
  };
  return Recap;
}

/** End card: the next episode's title from timings.json, and this episode's one line. */
export function makeEnd(soundbite: string): React.FC<SceneProps> {
  const End: React.FC<SceneProps> = ({clock, timings}) => (
    <EndCard t={clock.t} series={SERIES.title} nextEpisode={timings.episodeNumber + 1} nextTitle={timings.next} takeaway={soundbite} footer={`Episode ${timings.episodeNumber} of ${SERIES.episodes} · goes with course day ${timings.courseDay}`} />
  );
  return End;
}
