#!/usr/bin/env node
// Render the same short passage in three candidate voices, to pick the series voice by ear.
//
//   export AZURE_SPEECH_REGION=eastus   (and AZURE_SPEECH_KEY, unless a proxy injects it)
//   npm run voice-samples               -> out/voice-samples/<voice>.wav
//   npm run voice-samples -- --voices en-US-EmmaNeural,en-US-GuyNeural
//   npm run voice-samples -- --list     -> prints the en-US voices this region offers
//
// The candidates and the passage are in voice.config.json (sampleVoices, sampleText). To choose
// one, put its name in voice.config.json as "voice".
import {execFile} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {azureEndpoint, extFor, probeDuration, synthesize, trimSilence} from './lib/azure.mjs';
import {parseArgs} from './lib/browser.mjs';
import {ROOT} from './lib/script-parse.mjs';
import {buildSsml, loadLexicon, loadVoiceConfig} from './lib/ssml.mjs';

const args = parseArgs(process.argv.slice(2));
const cfg = loadVoiceConfig();
const terms = loadLexicon();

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

const voices = args.voices ? String(args.voices).split(',').map((s) => s.trim()) : cfg.sampleVoices;
const dir = path.join(ROOT, 'out/voice-samples');
fs.mkdirSync(dir, {recursive: true});
const ext = extFor(cfg.outputFormat);
console.log(`[voice-samples] ${voices.length} voices, ${cfg.sampleText.split(/\s+/).length} words each`);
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
