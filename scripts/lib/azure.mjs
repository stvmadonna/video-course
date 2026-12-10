// Azure Speech REST text-to-speech, one request per clip, sent with curl.
//
// curl is used rather than Node's fetch because it honours HTTPS_PROXY and the system CA
// settings without extra code, which matters where the subscription key is added to the
// request by a network proxy instead of being present in this process.
import {execFile, execFileSync} from 'node:child_process';
import fs from 'node:fs';

export function azureEndpoint() {
  // AZURE_SPEECH_ENDPOINT is an optional full override (sovereign clouds, custom domains).
  if (process.env.AZURE_SPEECH_ENDPOINT) return process.env.AZURE_SPEECH_ENDPOINT;
  const region = process.env.AZURE_SPEECH_REGION;
  if (!region) throw new Error('AZURE_SPEECH_REGION is not set (for example: export AZURE_SPEECH_REGION=eastus)');
  if (!/^[a-z0-9-]+$/i.test(region)) throw new Error(`AZURE_SPEECH_REGION looks wrong: "${region}"`);
  return `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function curl(configText) {
  return new Promise((resolve) => {
    // The whole request, headers included, goes to curl on stdin (-K -) so the key never
    // appears in the process list.
    const child = execFile('curl', ['-K', '-'], {maxBuffer: 1 << 20}, (err, stdout, stderr) => resolve({err, stdout: String(stdout || ''), stderr: String(stderr || '')}));
    child.stdin.end(configText);
  });
}

const q = (s) => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';

/**
 * Synthesize one SSML document to `outFile`. Retries on 429 and 5xx.
 * The Ocp-Apim-Subscription-Key header is sent only when AZURE_SPEECH_KEY is set; without it
 * the request still goes out, for setups where a proxy injects the key.
 */
export async function synthesize({ssml, outFile, outputFormat}) {
  const url = azureEndpoint();
  const key = process.env.AZURE_SPEECH_KEY;
  const ssmlFile = outFile + '.ssml.tmp';
  const bodyFile = outFile + '.part';
  fs.writeFileSync(ssmlFile, ssml);
  const cfg = [
    `url = ${q(url)}`,
    'request = "POST"',
    'silent',
    'show-error',
    'max-time = 120',
    `header = ${q('Content-Type: application/ssml+xml')}`,
    `header = ${q('X-Microsoft-OutputFormat: ' + outputFormat)}`,
    `header = ${q('User-Agent: ce-video-tts')}`,
    ...(key ? [`header = ${q('Ocp-Apim-Subscription-Key: ' + key)}`] : []),
    `data-binary = ${q('@' + ssmlFile)}`,
    `output = ${q(bodyFile)}`,
    'write-out = "%{http_code} %{content_type}"',
  ].join('\n');
  try {
    for (let attempt = 1; ; attempt++) {
      const {err, stdout, stderr} = await curl(cfg);
      const [code, ctype = ''] = stdout.trim().split(' ');
      const status = Number(code) || 0;
      if (!err && status === 200 && /^audio\//.test(ctype)) {
        fs.renameSync(bodyFile, outFile);
        return;
      }
      const detail = fs.existsSync(bodyFile) ? fs.readFileSync(bodyFile, 'utf8').slice(0, 400).replace(/\s+/g, ' ') : '';
      if ((status === 429 || status >= 500) && attempt < 5) {
        const wait = 1500 * attempt * attempt;
        console.warn(`[tts] HTTP ${status}, retrying in ${(wait / 1000).toFixed(1)} s (attempt ${attempt} of 5)`);
        await sleep(wait);
        continue;
      }
      let hint = '';
      if (status === 401) hint = key ? ' The key was rejected: check AZURE_SPEECH_KEY and that it belongs to region ' + (process.env.AZURE_SPEECH_REGION || '?') + '.' : ' No key header was sent (AZURE_SPEECH_KEY is not set) and nothing on the network path added one.';
      else if (status === 403 || status === 407) hint = ` The network refused the connection to ${new URL(url).host}. That host has to be allowed before the voice step can run.`;
      else if (status === 400) hint = ' Azure rejected the SSML or the voice name. Check voice.config.json and lexicon.json.';
      else if (!status && /response (403|407)/.test(stderr)) hint = ` The network proxy refused the connection to ${new URL(url).host}. That host has to be allowed before the voice step can run.`;
      else if (!status) hint = ` Could not reach ${new URL(url).host}: ${stderr.trim() || (err && err.message) || 'no response'}.`;
      throw new Error(`Azure Speech request failed (HTTP ${status || 'none'}).${hint}${detail ? ' Response: ' + detail : ''}`);
    }
  } finally {
    for (const f of [ssmlFile, bodyFile]) if (fs.existsSync(f)) fs.rmSync(f);
  }
}

/** Clip length in seconds, measured with ffprobe. */
export function probeDuration(file) {
  const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString().trim();
  const d = Number(out);
  if (!Number.isFinite(d) || d <= 0) throw new Error(`ffprobe could not read a duration from ${file}`);
  return d;
}

/** Remove leading and trailing silence so the script's own gaps and pauses set the pacing. */
export function trimSilence(inFile, outFile) {
  const f = 'silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.04:detection=peak,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.08:detection=peak,areverse';
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', inFile, '-af', f, outFile]);
}

export const extFor = (fmt) => (/^riff-/.test(fmt) ? 'wav' : /mp3$/.test(fmt) ? 'mp3' : /opus$/.test(fmt) ? 'ogg' : 'bin');
