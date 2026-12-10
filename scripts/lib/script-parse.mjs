// Parses an episode's script.md into chapters and narration segments, and lays segments out in time.
// Shared by build-timings.mjs (animatic, timed from word count) and tts.mjs (timed from audio).
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export function episodeDir(id) {
  const dir = path.join(ROOT, 'episodes', id);
  if (!fs.existsSync(path.join(dir, 'script.md'))) {
    const have = fs.existsSync(path.join(ROOT, 'episodes')) ? fs.readdirSync(path.join(ROOT, 'episodes')).join(', ') : '(none)';
    throw new Error(`No script at episodes/${id}/script.md. Episodes here: ${have}`);
  }
  return dir;
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const countWords = (s) => s.trim().split(/\s+/).filter(Boolean).length;

export function parseScript(id) {
  const dir = episodeDir(id);
  const src = fs.readFileSync(path.join(dir, 'script.md'), 'utf8').replace(/\r\n/g, '\n');
  const meta = {};
  let body = src;
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(src);
  if (fm) {
    body = src.slice(fm[0].length);
    for (const line of fm[1].split('\n')) {
      const m = /^([A-Za-z]+):\s*(.*)$/.exec(line);
      if (m) meta[m[1]] = /^-?\d+(\.\d+)?$/.test(m[2]) ? Number(m[2]) : m[2];
    }
  }
  const chapters = [];
  const segments = [];
  let chapter = null;
  let seg = null;
  for (const line of body.split('\n')) {
    let m;
    if ((m = /^##\s+(.+?)\s*$/.exec(line))) {
      chapter = {id: slug(m[1]), title: m[1]};
      chapters.push(chapter);
      seg = null;
    } else if ((m = /^(\d+)\.\s+(.+?)\s*$/.exec(line))) {
      if (!chapter) throw new Error(`Segment ${m[1]} comes before any "## Chapter" heading`);
      const n = Number(m[1]);
      if (n !== segments.length + 1) throw new Error(`Segment numbering jumps: expected ${segments.length + 1}, found ${n}`);
      seg = {n, id: 's' + String(n).padStart(2, '0'), chapter: chapter.id, text: m[2], visuals: '', pause: 0, words: countWords(m[2])};
      segments.push(seg);
    } else if (seg && (m = /^\s+-\s+Visuals:\s*(.*)$/i.exec(line))) {
      seg.visuals = m[1].trim();
    } else if (seg && (m = /^\s+-\s+Pause:\s*([\d.]+)/i.exec(line))) {
      seg.pause = Number(m[1]);
    }
  }
  if (!segments.length) throw new Error('No numbered segments found in script.md');
  const missing = segments.filter((s) => !s.visuals).map((s) => s.id);
  if (missing.length) console.warn(`[script] segments without a Visuals note: ${missing.join(', ')}`);
  return {id, dir, meta, chapters, segments};
}

/**
 * Lay segments end to end. `durations[i]` is the spoken length of segment i in seconds.
 * Title card first, then each segment, a gap, and any pause the script asks for; end card last.
 */
export function layout(parsed, durations, extra = {}) {
  const {meta, chapters, segments} = parsed;
  const r = (x) => Math.round(x * 1000) / 1000;
  const gap = Number(meta.gap ?? 0.25);
  let t = Number(meta.titleCard ?? 4);
  const segs = segments.map((s, i) => {
    const start = t;
    const end = start + durations[i];
    t = end + gap + s.pause;
    return {id: s.id, n: s.n, chapter: s.chapter, text: s.text, words: s.words, start: r(start), end: r(end), duration: r(durations[i]), pauseAfter: s.pause, ...(extra.perSegment ? extra.perSegment(s, i) : {})};
  });
  const duration = r(t + Number(meta.endCard ?? 4));
  const chs = chapters
    .map((c) => {
      const mine = segs.filter((s) => s.chapter === c.id);
      return mine.length ? {id: c.id, title: c.title, start: mine[0].start, firstSegment: mine[0].id, lastSegment: mine[mine.length - 1].id} : null;
    })
    .filter(Boolean);
  chs.forEach((c, i) => (c.end = i + 1 < chs.length ? chs[i + 1].start : duration));
  return {
    episode: parsed.id,
    title: meta.title,
    episodeNumber: meta.episode,
    track: meta.track,
    courseDay: meta.courseDay,
    next: meta.next,
    titleCard: Number(meta.titleCard ?? 4),
    endCard: Number(meta.endCard ?? 4),
    gap,
    duration,
    words: segments.reduce((a, s) => a + s.words, 0),
    chapters: chs,
    segments: segs,
  };
}

export const fmtTime = (s) => {
  const r = Math.round(s); // round first, so 239.6 s prints 4:00 and not 3:60
  return `${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}`;
};
