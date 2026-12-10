#!/usr/bin/env node
// Render a composition to H.264 MP4 and check it against the file-size cap.
//
//   npm run render -- 01-utility-to-rack                 full episode -> out/<id>[-animatic].mp4
//   npm run render -- 01-utility-to-rack --frames 0-299  a range (also prints seconds per frame)
//   npm run bench                                        speed test on the benchmark composition
//
// A full episode is rendered once to a high-quality master (out/.work/<id>-master.mp4), then
// encoded to fit the size cap: first at a fixed quality (--crf), and if that is over the cap, as a
// two-pass encode at the bitrate that lands just under it. The settings used are written next to
// the video as <name>.encode.json. To re-encode without re-rendering: --encode-only.
//
// Options: --out <file>  --crf <n, default 24>  --cap-mb <n, default 30>  --concurrency <n, default 2>
//          --encode-only  --keep-master  --preset <x264 preset, default slow>  --audio-kbps <n, default 96>
//          --gl <swangle|angle|swiftshader|egl>  --scale <0.5..1, 3D resolution>  --shadow <px|0>
//          --no-aa  --shadow-type <soft|pcf|vsm|basic>  --ibl <all|metal>  --jpeg-quality <n>  --output-scale <n>  (see README)
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {browserExecutable, chromiumOptions, parseArgs} from './lib/browser.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = parseArgs(process.argv.slice(2));
const bench = !!args.bench;
const id = bench ? 'bench' : args._[0];
if (!id) {
  console.error('Usage: npm run render -- <composition-id> [--frames a-b] [--out file] [--crf n]');
  process.exit(1);
}

const quality = {};
if (args.scale) quality.scale = Number(args.scale);
if (args.shadow != null) quality.shadow = Number(args.shadow);
if (args['no-aa']) quality.antialias = false;
if (args['shadow-type']) quality.shadowType = String(args['shadow-type']);
if (args.perf) quality.perf = true;
if (args.ibl) quality.ibl = String(args.ibl);
const inputProps = {quality};
if (args.props) Object.assign(inputProps, JSON.parse(String(args.props)));

const crf = args.crf != null ? Number(args.crf) : 24;
const capMb = args['cap-mb'] != null ? Number(args['cap-mb']) : 30;
// Every tab shares one software-GL process, so more than two tabs makes 3D frames slower, not faster.
const concurrency = args.concurrency != null ? Number(args.concurrency) : Math.max(1, Math.min(os.cpus().length, 2));
const frameRange = args.frames ? String(args.frames).split('-').map(Number) : null;

console.log(`[render] bundling ...`);
const t0 = Date.now();
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
console.log(`[render] bundled in ${((Date.now() - t0) / 1000).toFixed(1)} s`);

const common = {serveUrl, inputProps, browserExecutable: browserExecutable(), chromiumOptions: chromiumOptions(args.gl), logLevel: args.verbose ? 'verbose' : 'info'};
const composition = await selectComposition({...common, id});
const mode = composition.props?.mode === 'voice' ? '' : composition.props?.mode === 'animatic' ? '-animatic' : '';
const outFile = path.resolve(root, args.out || `out/${id}${mode}${frameRange ? `-f${frameRange[0]}-${frameRange[1]}` : ''}.mp4`);
fs.mkdirSync(path.dirname(outFile), {recursive: true});

const total = frameRange ? frameRange[1] - frameRange[0] + 1 : composition.durationInFrames;
// A full episode goes through a master; a range or the benchmark is encoded directly.
const direct = bench || !!frameRange;
const master = direct ? outFile : path.resolve(root, 'out/.work', `${id}-master.mp4`);
fs.mkdirSync(path.dirname(master), {recursive: true});
const animatic = composition.props?.mode === 'animatic';
const ffprobe = (file, entries, stream) => {
  try {
    return execFileSync('ffprobe', ['-v', 'error', ...(stream ? ['-select_streams', stream] : []), '-show_entries', entries, '-of', 'csv=p=0', file]).toString().trim();
  } catch {
    return '';
  }
};
const mb = (file) => fs.statSync(file).size / 1048576;

let spf = 0;
if (!args['encode-only']) {
  console.log(`[render] ${id}: ${composition.width}x${composition.height} @ ${composition.fps} fps, ${total} frames, concurrency ${concurrency}, gl ${common.chromiumOptions.gl}, 3D quality ${JSON.stringify(quality)}`);
  const t1 = Date.now();
  let last = 0;
  await renderMedia({
    ...common,
    composition,
    codec: 'h264',
    // the master is near-lossless and encoded fast, so the encoder doesn't take CPU from the renderer
    crf: direct ? crf : 14,
    x264Preset: direct ? args.preset || 'slow' : 'veryfast',
    pixelFormat: 'yuv420p',
    imageFormat: 'jpeg',
    jpegQuality: args['jpeg-quality'] != null ? Number(args['jpeg-quality']) : 92,
    outputLocation: master,
    concurrency,
    frameRange: frameRange || undefined,
    muted: animatic || bench,
    scale: args['output-scale'] != null ? Number(args['output-scale']) : 1,
    onBrowserLog: (l) => {
      if (l.type === 'error' || args.verbose || /^\[perf\]/.test(l.text)) console.log(`[browser:${l.type}] ${l.text}`);
    },
    onProgress: ({renderedFrames, encodedFrames, stitchStage}) => {
      const now = Date.now();
      if (now - last < 30000 && renderedFrames < total) return;
      last = now;
      const el = (now - t1) / 1000;
      const f = renderedFrames ? el / renderedFrames : 0;
      console.log(`[render] ${renderedFrames}/${total} rendered, ${encodedFrames} encoded (${stitchStage}); ${el.toFixed(0)} s elapsed, ${f.toFixed(3)} s/frame, about ${((f * (total - renderedFrames)) / 60).toFixed(1)} min left`);
    },
  });
  const secs = (Date.now() - t1) / 1000;
  spf = secs / total;
  console.log(`[render] ${total} frames in ${(secs / 60).toFixed(1)} min = ${spf.toFixed(3)} s/frame wall clock (concurrency ${concurrency})`);
} else if (!fs.existsSync(master)) {
  console.error(`[render] --encode-only needs ${path.relative(root, master)}; render once without it (and with --keep-master).`);
  process.exit(1);
}

if (direct) {
  const dur = Number(ffprobe(master, 'format=duration')) || 0;
  console.log(`[render] done: ${path.relative(root, outFile)}, ${mb(outFile).toFixed(2)} MB${dur ? `, ${dur.toFixed(2)} s, average ${((mb(outFile) * 8388.608) / dur).toFixed(0)} kbit/s` : ''}`);
  for (const mins of [4, 4.5, 5]) console.log(`[render] estimate for a ${mins}-minute episode (${mins * 60 * composition.fps} frames): ${((spf * mins * 60 * composition.fps) / 60).toFixed(0)} min`);
  process.exit(0);
}

// ---------- encode the master to fit the cap ----------
const dur = Number(ffprobe(master, 'format=duration'));
const hasAudio = !!ffprobe(master, 'stream=codec_name', 'a');
const audioKbps = hasAudio ? Number(args['audio-kbps'] || 96) : 0;
const audioArgs = hasAudio ? ['-c:a', 'aac', '-b:a', `${audioKbps}k`, '-ac', '1'] : ['-an'];
const preset = String(args.preset || 'slow');
const x264 = ['-c:v', 'libx264', '-preset', preset, '-tune', 'animation', '-pix_fmt', 'yuv420p', '-g', '240', '-movflags', '+faststart'];
const ff = (a) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', master, ...a], {stdio: ['ignore', 'inherit', 'inherit']});
const capBytes = capMb * 1048576;
let settings;
const t2 = Date.now();
console.log(`[render] encoding at crf ${crf} (x264 ${preset}, tune animation) ...`);
ff([...x264, '-crf', String(crf), ...audioArgs, outFile]);
if (fs.statSync(outFile).size <= capBytes * 0.985) {
  settings = {method: 'constant quality', crf};
} else {
  // two-pass at the bitrate that lands about 5% under the cap
  const first = mb(outFile);
  const videoKbps = Math.floor((capBytes * 0.95 * 8) / dur / 1000 - audioKbps - 6);
  console.log(`[render] crf ${crf} gives ${first.toFixed(1)} MB, over the ${capMb} MB cap; two-pass at ${videoKbps} kbit/s video ...`);
  const rate = ['-b:v', `${videoKbps}k`, '-maxrate', `${Math.round(videoKbps * 2.5)}k`, '-bufsize', `${Math.round(videoKbps * 5)}k`];
  const log = path.join(path.dirname(master), `${id}-2pass`);
  ff([...x264, ...rate, '-pass', '1', '-passlogfile', log, '-an', '-f', 'null', '/dev/null']);
  ff([...x264, ...rate, '-pass', '2', '-passlogfile', log, ...audioArgs, outFile]);
  for (const f of fs.readdirSync(path.dirname(master))) if (f.startsWith(`${id}-2pass`)) fs.rmSync(path.join(path.dirname(master), f));
  settings = {method: 'two-pass average bitrate', videoKbps, maxrateKbps: Math.round(videoKbps * 2.5), crfTriedFirst: crf, crfSizeMb: Number(first.toFixed(2))};
}
const size = fs.statSync(outFile).size;
const outDur = Number(ffprobe(outFile, 'format=duration'));
const record = {
  file: path.relative(root, outFile),
  sizeMb: Number((size / 1048576).toFixed(2)),
  capMb,
  durationSeconds: Number(outDur.toFixed(2)),
  averageKbps: Math.round((size * 8) / outDur / 1000),
  video: {codec: 'H.264 (libx264)', preset, tune: 'animation', pixelFormat: 'yuv420p', keyframeInterval: 240, ...settings},
  audio: hasAudio ? {codec: 'AAC', kbps: audioKbps, channels: 1} : 'none (animatic)',
  master: {crf: 14, preset: 'veryfast', sizeMb: Number(mb(master).toFixed(1))},
  resolution: `${composition.width}x${composition.height}`,
  fps: composition.fps,
  frames: composition.durationInFrames,
  renderSecondsPerFrame: spf ? Number(spf.toFixed(3)) : undefined,
  quality3d: quality,
};
fs.writeFileSync(outFile.replace(/\.mp4$/, '.encode.json'), JSON.stringify(record, null, 2) + '\n');
console.log(`[render] encoded in ${((Date.now() - t2) / 60000).toFixed(1)} min`);
console.log(`[render] done: ${record.file}: ${record.sizeMb} MB (cap ${capMb}), ${record.durationSeconds} s, average ${record.averageKbps} kbit/s, ${JSON.stringify(settings)}`);
if (!args['keep-master'] && !args['encode-only']) fs.rmSync(master);
if (size > capBytes) {
  console.error(`[render] STILL OVER THE ${capMb} MB CAP. See README "Keeping the file under the cap".`);
  process.exitCode = 2;
}
