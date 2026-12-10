#!/usr/bin/env node
// Voice step: one clip per narration segment, then timings from the real audio.
// The provider is "provider" in voice.config.json: "azure" (the default) or "piper".
//
//   azure: export AZURE_SPEECH_REGION=eastus   (required)
//          export AZURE_SPEECH_KEY=...         (optional: left out, no key header is sent, for
//                                               setups where a network proxy injects the key)
//   piper: nothing to set; runs locally (the render container has piper). Model from
//          piper.voice, downloaded into voices/ on first use.
//   npm run tts -- 01-utility-to-rack
//
// What it does, per segment of episodes/<id>/script.md:
//   1. applies lexicon.json: azure gets SSML, piper gets plain text (aliases, letters, phonemes)
//   2. azure: POSTs it to https://<region>.tts.speech.microsoft.com/cognitiveservices/v1
//      piper: runs piper and converts to the same 48 kHz mono WAV
//   3. saves public/audio/<id>/sNN.wav and measures its length with ffprobe
// then writes episodes/<id>/timings.json (mode "voice"), which the composition reads to place
// audio, captions and every animation beat. Unchanged segments are skipped on a re-run.
//
// Options: --dry-run       write the SSML to out/ssml/<id>/ (piper: the text to
//                          out/piper-text/<id>/) and stop; synthesizes nothing
//          --only s05,s12  just these segments (others keep their existing audio)
//          --force         re-synthesize everything
//          --voice <name>  override voice.config.json for this run (piper: a model name)
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {extFor, probeDuration, synthesize, trimSilence} from './lib/azure.mjs';
import {parseArgs} from './lib/browser.mjs';
import {ensureVoice, PIPER_FORMAT, synthesizePiper} from './lib/piper.mjs';
import {fmtTime, layout, parseScript, ROOT} from './lib/script-parse.mjs';
import {applyLexiconPlain, buildSsml, loadLexicon, loadVoiceConfig} from './lib/ssml.mjs';

const args = parseArgs(process.argv.slice(2));
const id = args._[0];
if (!id) {
  console.error('Usage: npm run tts -- <episode-id> [--dry-run] [--only s05,s12] [--force] [--voice name]');
  process.exit(1);
}

const cfg = loadVoiceConfig();
const terms = loadLexicon(id); // series lexicon plus episodes/<id>/lexicon.json if present
const parsed = parseScript(id);
const piper = cfg.provider === 'piper';
const pcfg = cfg.piper || {};
const voice = args.voice ? String(args.voice) : piper ? pcfg.voice : cfg.voice;
const only = args.only ? new Set(String(args.only).split(',').map((s) => s.trim())) : null;
const format = piper ? PIPER_FORMAT : cfg.outputFormat;
const ext = extFor(format);
// The settings that change piper's audio; part of each clip's cache key.
const piperSettings = piper ? {lengthScale: pcfg.lengthScale, sentenceSilence: pcfg.sentenceSilence, noiseScale: pcfg.noiseScale, noiseWScale: pcfg.noiseWScale, speaker: pcfg.speaker} : null;

// azure: d.doc is the SSML document; piper: d.text is the plain text piper reads.
const docs = parsed.segments.map((s) => (piper ? {seg: s, ...applyLexiconPlain(s.text, terms)} : {seg: s, ...buildSsml(s.text, cfg, terms, voice)}));

if (args['dry-run']) {
  const dir = path.join(ROOT, piper ? 'out/piper-text' : 'out/ssml', id);
  fs.mkdirSync(dir, {recursive: true});
  const usedAll = new Set();
  for (const d of docs) {
    if (piper) fs.writeFileSync(path.join(dir, `${d.seg.id}.txt`), d.text + '\n');
    else fs.writeFileSync(path.join(dir, `${d.seg.id}.ssml.xml`), d.doc + '\n');
    d.used.forEach((u) => usedAll.add(u));
  }
  if (piper) console.log(`[tts] dry run: wrote ${docs.length} text files to ${path.relative(process.cwd(), dir)} (piper voice ${voice}). Nothing was synthesized.`);
  else console.log(`[tts] dry run: wrote ${docs.length} SSML files to ${path.relative(process.cwd(), dir)} (voice ${voice}). Nothing was sent.`);
  console.log(`[tts] lexicon terms used in this script: ${[...usedAll].sort().join(', ') || '(none)'}`);
  process.exit(0);
}

const audioDir = path.join(ROOT, 'public/audio', id);
fs.mkdirSync(audioDir, {recursive: true});
const manifestFile = path.join(audioDir, 'manifest.json');
const manifest = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : {};

if (piper) {
  ensureVoice(voice); // fail (or download) before the first segment
  const set = Object.entries(piperSettings).filter(([, v]) => v != null).map(([k, v]) => `${k} ${v}`).join(', ');
  console.log(`[tts] ${id}: ${docs.length} segments, piper voice ${voice}, format ${format}${set ? ` (${set})` : ''}`);
} else console.log(`[tts] ${id}: ${docs.length} segments, voice ${voice}, format ${cfg.outputFormat}${process.env.AZURE_SPEECH_KEY ? '' : ' (no AZURE_SPEECH_KEY set: sending without a key header)'}`);
let made = 0;
const durations = [];
for (const d of docs) {
  const file = path.join(audioDir, `${d.seg.id}.${ext}`);
  const key = piper ? ['piper', voice, d.text, piperSettings, format, !!cfg.trimSilence] : [d.doc, cfg.outputFormat, !!cfg.trimSilence];
  const hash = createHash('sha256').update(JSON.stringify(key)).digest('hex').slice(0, 16);
  const fresh = fs.existsSync(file) && manifest[d.seg.id]?.hash === hash;
  const wanted = only ? only.has(d.seg.id) : true;
  if (!fs.existsSync(file) && !wanted) throw new Error(`${d.seg.id} has no audio yet and is not in --only. Run without --only first.`);
  if (wanted && (args.force || !fresh)) {
    const raw = cfg.trimSilence ? file.replace(/\.(\w+)$/, '.raw.$1') : file;
    if (piper) await synthesizePiper({text: d.text, outFile: raw, voice, cfg: pcfg});
    else await synthesize({ssml: d.doc, outFile: raw, outputFormat: cfg.outputFormat});
    if (cfg.trimSilence) {
      trimSilence(raw, file);
      fs.rmSync(raw);
    }
    manifest[d.seg.id] = {hash, provider: cfg.provider, voice, text: d.seg.text};
    fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + '\n');
    made++;
  }
  const dur = probeDuration(file);
  durations.push(dur);
  console.log(`  ${d.seg.id}  ${dur.toFixed(2).padStart(6)} s  ${wanted && (args.force || !fresh) ? 'new   ' : 'cached'}  ${d.seg.text.slice(0, 64)}${d.seg.text.length > 64 ? '...' : ''}`);
}

const timings = {
  mode: 'voice',
  voice,
  generated: 'npm run tts',
  ...layout(parsed, durations, {perSegment: (s) => ({audio: `audio/${id}/${s.id}.${ext}`})}),
};
const out = path.join(parsed.dir, 'timings.json');
fs.writeFileSync(out, JSON.stringify(timings, null, 2) + '\n');
const spoken = durations.reduce((a, b) => a + b, 0);
console.log(`[tts] ${made} clip(s) synthesized, ${docs.length - made} reused. Speech ${fmtTime(spoken)}, about ${Math.round(timings.words / (spoken / 60))} words a minute.`);
console.log(`[tts] episode length ${fmtTime(timings.duration)} -> ${path.relative(process.cwd(), out)} (mode "voice")`);
console.log(`[tts] next: npm run render -- ${id}`);
