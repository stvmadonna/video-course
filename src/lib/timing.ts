// Episode timing: everything on screen is placed from timings.json, which is written either by
// "npm run timings" (animatic, from word counts) or "npm run tts" (from the real voice clips).
// Scenes never hard-code a time; they ask the clock when a segment starts.
export type Segment = {
  id: string;
  n: number;
  chapter: string;
  text: string;
  words: number;
  start: number;
  end: number;
  duration: number;
  pauseAfter: number;
  audio: string | null;
};
export type Chapter = {id: string; title: string; start: number; end: number; firstSegment: string; lastSegment: string};
export type Timings = {
  mode: 'animatic' | 'voice';
  episode: string;
  title: string;
  episodeNumber: number;
  track: string;
  /** A day number, or text such as "10 and 11" when an episode goes with more than one day. */
  courseDay: number | string;
  next: string;
  titleCard: number;
  endCard: number;
  gap: number;
  /** Silence before a new chapter. Absent in timings written before chapter gaps existed. */
  chapterGap?: number;
  duration: number;
  words: number;
  chapters: Chapter[];
  segments: Segment[];
  voice?: string;
  wpm?: number;
};

export const toFrames = (sec: number, fps: number) => Math.round(sec * fps);

export function segment(t: Timings, id: string): Segment {
  const s = t.segments.find((x) => x.id === id);
  if (!s) throw new Error(`timings.json has no segment "${id}". Did the script's numbering change? Re-run "npm run timings".`);
  return s;
}

/** Time inside one scene. All values are seconds measured from the scene's first frame. */
export type SceneClock = {
  /** Now. */
  t: number;
  /** Length of the scene. */
  dur: number;
  /** When a segment's narration starts. */
  at: (id: string) => number;
  /** When a segment's narration ends. */
  end: (id: string) => number;
  /** 0..1 progress through a segment's narration (clamped). */
  through: (id: string) => number;
  fps: number;
};

export function makeClock(timings: Timings, sceneStart: number, sceneEnd: number, now: number, fps: number): SceneClock {
  const at = (id: string) => segment(timings, id).start - sceneStart;
  const end = (id: string) => segment(timings, id).end - sceneStart;
  return {
    t: now - sceneStart,
    dur: sceneEnd - sceneStart,
    at,
    end,
    through: (id) => Math.max(0, Math.min(1, (now - sceneStart - at(id)) / Math.max(1e-6, end(id) - at(id)))),
    fps,
  };
}

/** Split narration into caption-sized chunks: by sentence, then at a clause break if still long. */
export function captionChunks(text: string, maxChars = 92): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g)?.map((s) => s.trim()).filter(Boolean) || [text];
  const out: string[] = [];
  const split = (s: string) => {
    if (s.length <= maxChars) {
      out.push(s);
      return;
    }
    // best break: punctuation nearest the middle, else the space nearest the middle
    const mid = s.length / 2;
    let best = -1;
    let bestD = Infinity;
    for (const m of s.matchAll(/[,;:]\s/g)) {
      const d = Math.abs((m.index ?? 0) + 1 - mid);
      if (d < bestD && (m.index ?? 0) > 12 && s.length - (m.index ?? 0) > 12) {
        bestD = d;
        best = (m.index ?? 0) + 1;
      }
    }
    if (best < 0 || bestD > s.length * 0.3) {
      best = -1;
      bestD = Infinity;
      for (const m of s.matchAll(/\s/g)) {
        const d = Math.abs((m.index ?? 0) - mid);
        if (d < bestD) {
          bestD = d;
          best = m.index ?? 0;
        }
      }
    }
    if (best <= 0) {
      out.push(s);
      return;
    }
    split(s.slice(0, best).trim());
    split(s.slice(best).trim());
  };
  // join very short neighbouring sentences so a caption isn't a single word
  const merged: string[] = [];
  for (const s of sentences) {
    const last = merged[merged.length - 1];
    if (last && (last + ' ' + s).length <= maxChars && (last.length < 28 || s.length < 28)) merged[merged.length - 1] = last + ' ' + s;
    else merged.push(s);
  }
  merged.forEach(split);
  return out;
}

/** Caption on screen at global time `now`, or null between segments. */
export function captionAt(timings: Timings, now: number, hold = 0.12): {text: string; segment: Segment; chunk: number; chunks: number} | null {
  const seg = timings.segments.find((s) => now >= s.start && now < s.end + hold);
  if (!seg) return null;
  const chunks = captionChunks(seg.text);
  const weights = chunks.map((c) => c.split(/\s+/).length);
  const total = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  const u = Math.min(0.9999, (now - seg.start) / seg.duration);
  for (let i = 0; i < chunks.length; i++) {
    acc += weights[i] / total;
    if (u < acc) return {text: chunks[i], segment: seg, chunk: i, chunks: chunks.length};
  }
  return {text: chunks[chunks.length - 1], segment: seg, chunk: chunks.length - 1, chunks: chunks.length};
}
