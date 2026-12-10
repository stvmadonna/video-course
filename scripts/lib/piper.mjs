// Piper local neural text-to-speech, one piper run per clip. The provider when Azure is not
// available (voice.config.json "provider": "piper").
//
// Piper reads plain text on stdin (no SSML; inline phonemes as [[ krˈɔː ]]) and writes WAV at the
// model's own rate, 22.05 kHz for the en_US high voices. ffmpeg then converts it to what the
// Azure path produces (riff-48khz-16bit-mono-pcm), so every clip has one format whichever
// provider made it. Models live in voices/ (gitignored) and are downloaded on first use.
import {execFile, execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {ROOT} from './script-parse.mjs';

export const VOICES_DIR = path.join(ROOT, 'voices');
export const PIPER_FORMAT = 'riff-48khz-16bit-mono-pcm';
const HF = 'https://huggingface.co/rhasspy/piper-voices/resolve/main';

export const modelPath = (name) => path.join(VOICES_DIR, `${name}.onnx`);

/** Names of the models in voices/ that have both the .onnx and its .onnx.json. */
export function installedVoices() {
  if (!fs.existsSync(VOICES_DIR)) return [];
  return fs
    .readdirSync(VOICES_DIR)
    .filter((f) => f.endsWith('.onnx') && fs.existsSync(path.join(VOICES_DIR, f + '.json')))
    .map((f) => f.slice(0, -5))
    .sort();
}

/**
 * Path to the voice's .onnx, downloading the model and its .onnx.json into voices/ if missing.
 * Names follow the piper-voices layout: <lang>_<REGION>-<speaker>-<quality>, e.g. en_US-ryan-high.
 */
export function ensureVoice(name) {
  const model = modelPath(name);
  if (fs.existsSync(model) && fs.existsSync(model + '.json')) return model;
  const m = /^([a-z]{2,3})_([A-Z]{2})-(.+)-(x_low|low|medium|high)$/.exec(name);
  if (!m) throw new Error(`Piper voice "${name}" is not in voices/ and does not look like <lang>_<REGION>-<speaker>-<quality> (for example en_US-ryan-high), so it cannot be downloaded`);
  const [, lang, region, speaker, quality] = m;
  const url = `${HF}/${lang}/${lang}_${region}/${speaker}/${quality}/${name}.onnx`;
  fs.mkdirSync(VOICES_DIR, {recursive: true});
  for (const [src, file] of [[url, model], [url + '.json', model + '.json']]) {
    if (fs.existsSync(file)) continue;
    console.log(`[piper] downloading ${path.basename(file)}`);
    const part = file + '.part';
    try {
      execFileSync('curl', ['-sfL', '--show-error', '--max-time', '900', '-o', part, src], {stdio: ['ignore', 'ignore', 'pipe']});
      fs.renameSync(part, file);
    } catch (e) {
      if (fs.existsSync(part)) fs.rmSync(part);
      throw new Error(`Could not download Piper voice ${name} from ${src}: ${String(e.stderr || '').trim() || e.message}`);
    }
  }
  return model;
}

/** piper command-line flags for the settings in voice.config.json's "piper" block. */
export function piperFlags(cfg = {}) {
  const flags = [];
  if (cfg.lengthScale != null) flags.push('--length-scale', String(cfg.lengthScale));
  if (cfg.sentenceSilence != null) flags.push('--sentence-silence', String(cfg.sentenceSilence));
  if (cfg.noiseScale != null) flags.push('--noise-scale', String(cfg.noiseScale));
  if (cfg.noiseWScale != null) flags.push('--noise-w-scale', String(cfg.noiseWScale));
  if (cfg.speaker != null) flags.push('-s', String(cfg.speaker));
  return flags;
}

/**
 * Synthesize plain `text` with Piper `voice` to `outFile` as 48 kHz mono 16-bit WAV.
 * `cfg` is the "piper" block of voice.config.json (lengthScale, sentenceSilence, ...).
 */
export async function synthesizePiper({text, outFile, voice, cfg = {}}) {
  const model = ensureVoice(voice);
  const raw = outFile + '.piper.wav';
  try {
    await new Promise((resolve, reject) => {
      // No shell: the text goes on stdin, one line, so piper writes a single WAV.
      const child = execFile('piper', ['-m', model, '-f', raw, ...piperFlags(cfg)], {maxBuffer: 16 << 20}, (err, stdout, stderr) => {
        if (!err) return resolve();
        const why = err.code === 'ENOENT' ? 'piper is not on the PATH. Run this in the render container (docker compose -f homelab/compose.yml run --rm render ...).' : String(stderr).trim().slice(-1200) || err.message;
        reject(new Error(`piper failed (voice ${voice}): ${why}`));
      });
      child.stdin.on('error', () => {}); // piper exiting early is reported by the callback above
      child.stdin.end(text.replace(/\s+/g, ' ').trim() + '\n');
    });
    if (!fs.existsSync(raw) || fs.statSync(raw).size <= 44) throw new Error(`piper wrote no audio (voice ${voice}) for: ${text.slice(0, 120)}`);
    try {
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-ac', '1', '-ar', '48000', '-c:a', 'pcm_s16le', outFile], {stdio: ['ignore', 'ignore', 'pipe']});
    } catch (e) {
      throw new Error(`ffmpeg could not convert piper output to 48 kHz WAV: ${String(e.stderr || '').trim() || e.message}`);
    }
  } finally {
    if (fs.existsSync(raw)) fs.rmSync(raw);
  }
}
