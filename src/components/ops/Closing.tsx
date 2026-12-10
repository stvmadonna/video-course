// Ops track: the recap quiz and the end card, wired the way the pilot wires them. An episode
// gives its questions and its line; the timing comes from the segments.
import React from 'react';
import {EndCard, RecapQuiz, type QuizItem} from '../Cards';
import {SERIES, type SceneProps} from '../EpisodeShell';
import {ramp} from '../../lib/ease';

/**
 * Three questions, a pause to answer each, then the answer. `questions` and `answers` are the
 * segment ids in which each question is asked and answered.
 */
export function recapScene(quiz: QuizItem[], questions: string[], answers: string[]): React.FC<SceneProps> {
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

/** End card naming the next episode, with this episode's line as the takeaway. */
export function endScene(takeaway: string): React.FC<SceneProps> {
  return ({clock, timings}) => {
    const day = timings.courseDay as number | string;
    const days = typeof day === 'number' ? `course day ${day}` : `course days ${day}`;
    return <EndCard t={clock.t} series={SERIES.title} nextEpisode={timings.episodeNumber + 1} nextTitle={timings.next} takeaway={takeaway} footer={`Episode ${timings.episodeNumber} of ${SERIES.episodes} · goes with ${days}`} />;
  };
}
