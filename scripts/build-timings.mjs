#!/usr/bin/env node
// Build animatic timings for an episode from its script: each segment is timed from its word
// count (about 150 words a minute), so the whole episode can be laid out, animated and rendered
// before any voice exists.
//
//   npm run timings -- 01-utility-to-rack            writes episodes/<id>/timings.json (mode "animatic")
//   npm run timings -- 01-utility-to-rack --wpm 160
//
// "npm run tts" later overwrites the same file with measured audio durations (mode "voice").
// Run this again to go back to the silent animatic.
import fs from 'node:fs';
import path from 'node:path';
import {parseArgs} from './lib/browser.mjs';
import {fmtTime, layout, parseScript} from './lib/script-parse.mjs';

const args = parseArgs(process.argv.slice(2));
const id = args._[0];
if (!id) {
  console.error('Usage: npm run timings -- <episode-id> [--wpm 150]');
  process.exit(1);
}
const wpm = Number(args.wpm || 150);
const parsed = parseScript(id);
// A floor so a three-word segment still stays on screen long enough to read.
const durations = parsed.segments.map((s) => Math.max(1.4, (s.words / wpm) * 60));
const timings = {mode: 'animatic', wpm, generated: 'npm run timings', ...layout(parsed, durations, {perSegment: () => ({audio: null})})};
const out = path.join(parsed.dir, 'timings.json');
fs.writeFileSync(out, JSON.stringify(timings, null, 2) + '\n');
console.log(`[timings] ${id}: ${timings.segments.length} segments, ${timings.words} words at ${wpm} wpm`);
for (const c of timings.chapters) console.log(`  ${fmtTime(c.start).padStart(5)}  ${c.title} (${c.firstSegment} to ${c.lastSegment})`);
console.log(`[timings] total ${fmtTime(timings.duration)} (${timings.duration.toFixed(1)} s) -> ${path.relative(process.cwd(), out)}`);
if (timings.words < 600 || timings.words > 750) console.warn(`[timings] note: ${timings.words} words is outside the 600 to 750 target for a 4 to 5 minute episode`);
if (timings.duration < 180 || timings.duration > 300) console.warn(`[timings] note: ${fmtTime(timings.duration)} is outside the 3 to 5 minute target`);
