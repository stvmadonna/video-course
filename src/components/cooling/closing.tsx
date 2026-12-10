// Closing scenes the cooling episodes share: the three-question recap and the end card. They are
// the same as episode 1's, taking the episode's own quiz, segments and one line.
import React from 'react';
import {EndCard, RecapQuiz, type QuizItem} from '../Cards';
import {SERIES, type SceneProps} from '../EpisodeShell';
import {ramp} from '../../lib/ease';

/**
 * Recap scene. `questions` and `answers` are the segment ids in which each question is asked
 * and answered; the pause the script leaves after a question drives the "say it first" bar.
 */
export function makeRecap(quiz: QuizItem[], questions: string[], answers: string[]): React.FC<SceneProps> {
  return ({clock}) => {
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
}

/** End card: the next episode's title, and this episode's one line. */
export function makeEnd(soundbite: string): React.FC<SceneProps> {
  return ({clock, timings}) => (
    <EndCard t={clock.t} series={SERIES.title} nextEpisode={timings.episodeNumber + 1} nextTitle={timings.next} takeaway={soundbite} footer={`Episode ${timings.episodeNumber} of ${SERIES.episodes} · goes with course day ${timings.courseDay}`} />
  );
}
