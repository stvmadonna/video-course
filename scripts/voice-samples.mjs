#!/usr/bin/env node
// Render the same short passage in three candidate voices, to pick the series voice by ear.
// The provider is "provider" in voice.config.json: "azure" (the default) or "piper".
//
//   azure: export AZURE_SPEECH_REGION=eastus   (and AZURE_SPEECH_KEY, unless a proxy injects it)
//   npm run voice-samples               -> out/voice-samples/<voice>.wav (piper: <voice>.mp3)
//   npm run voice-samples -- --voices en-US-EmmaNeural,en-US-GuyNeural   (piper: en_US-amy-medium,...)
//   npm run voice-samples -- --list     -> azure: the en-US voices this region offers;
//                                          piper: the models installed in voices/
//
// The candidates and the passage are in voice.config.json (sampleVoices or piper.sampleVoices,
// sampleText). To choose one, put its name in voice.config.json as "voice" (piper: piper.voice).
// A piper model that is not in voices/ yet is downloaded first.
import {execFile, execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {azureEndpoint, extFor, probeDuration, synthesize, trimSilence} from './lib/azure.mjs';
import {parseArgs} from './lib/browser.mjs';
import {installedVoices, modelPath, synthesizePiper} from './lib/piper.mjs';
import {ROOT} from './lib/script-parse.mjs';
import {applyLexiconPlain, buildSsml, loadLexicon, loadVoiceConfig} from './lib/ssml.mjs';

const args = parseArgs(process.argv.slice(2));
const cfg = loadVoiceConfig();
const terms = loadLexicon();
const piper = cfg.provider === 'piper';

if (args.list && piper) {
  const names = installedVoices();
  if (!names.length) console.log('[voice-samples] no piper models in voices/ yet; one is downloaded on first use');
  for (const n of names) {
    const meta = JSON.parse(fs.readFileSync(modelPath(n) + '.json', 'utf8'));
    const mb = fs.statSync(modelPath(n)).size / 1e6;
    console.log(`${n.padEnd(36)} ${String(meta.audio?.sample_rate ?? '?').padStart(5)} Hz  ${meta.num_speakers ?? 1} speaker(s)  ${mb.toFixed(0)} MB`);
  }
  process.exit(0);
}

if (args.list) {
  // Voice names differ by region and change over time; this asks the service what it has.
  const url = azureEndpoint().replace(/\/cognitiveservices\/v1$/, '/cognitiveservices/voices/list');
  const key = process.env.AZURE_SPEECH_KEY;
  const conf = [`url = "${url}"`, 'silent', 'show-error', 'max-time = 60', ...(key ? [`header = "Ocp-Apim-Subscription-Key: ${key}"`] : [])].join('\n');
  const body = await new Promise((resolve, reject) => {
    const c = execFile('curl', ['-K', '-'], {maxBuffer: 64 << 20}, (err, stdout, stderr) => (err ? reject(new Error(String(stderr) || err.message)) : resolve(String(stdout))));
    c.stdin.end(conf);
  });
  let list;
  try {
    list = JSON.parse(body);
  } catch {
    throw new Error('Could not read the voice list. Response began: ' + body.slice(0, 200));
  }
  for (const v of list.filter((x) => x.Locale === (cfg.locale || 'en-US'))) console.log(`${v.ShortName.padEnd(40)} ${v.Gender.padEnd(7)} ${v.VoiceType}${v.StyleList ? '  styles: ' + v.StyleList.join(', ') : ''}`);
  process.exit(0);
}

const voices = args.voices ? String(args.voices).split(',').map((s) => s.trim()) : piper ? cfg.piper.sampleVoices || [cfg.piper.voice] : cfg.sampleVoices;
const dir = path.join(ROOT, 'out/voice-samples');
fs.mkdirSync(dir, {recursive: true});
console.log(`[voice-samples] ${voices.length} ${piper ? 'piper ' : ''}voices, ${cfg.sampleText.split(/\s+/).length} words each`);

if (piper) {
  const {text} = applyLexiconPlain(cfg.sampleText, terms);
  for (const voice of voices) {
    const file = path.join(dir, `${voice}.mp3`);
    const raw = path.join(dir, `${voice}.raw.wav`);
    const wav = path.join(dir, `${voice}.wav`);
    try {
      await synthesizePiper({text, outFile: raw, voice, cfg: cfg.piper});
      trimSilence(raw, wav);
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-codec:a', 'libmp3lame', '-q:a', '2', file]);
    } finally {
      for (const f of [raw, wav]) if (fs.existsSync(f)) fs.rmSync(f);
    }
    console.log(`  ${voice.padEnd(28)} ${probeDuration(file).toFixed(1)} s -> ${path.relative(process.cwd(), file)}`);
  }
  console.log('[voice-samples] listen, then set "voice" in the "piper" block of voice.config.json to the one you want.');
  process.exit(0);
}

const ext = extFor(cfg.outputFormat);
for (const voice of voices) {
  const {doc} = buildSsml(cfg.sampleText, cfg, terms, voice);
  const file = path.join(dir, `${voice}.${ext}`);
  const raw = file.replace(/\.(\w+)$/, '.raw.$1');
  await synthesize({ssml: doc, outFile: raw, outputFormat: cfg.outputFormat});
  trimSilence(raw, file);
  fs.rmSync(raw);
  console.log(`  ${voice.padEnd(28)} ${probeDuration(file).toFixed(1)} s -> ${path.relative(process.cwd(), file)}`);
}
console.log('[voice-samples] listen, then set "voice" in voice.config.json to the one you want.');
