#!/usr/bin/env node
// Save PNG stills of chosen frames, for checking how a shot reads before a long render.
//
//   npm run stills -- 01-utility-to-rack                      the episode's own key moments (stills.json)
//   npm run stills -- 01-utility-to-rack --frames 120,900     specific frames
//   npm run stills -- 01-utility-to-rack --at s05,s12+1.5     segment starts (plus seconds), from timings.json
//
// Options: --dir <folder, default out/stills>  --prefix <name>  --scale/--shadow/--no-aa as for render
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {browserExecutable, chromiumOptions, parseArgs} from './lib/browser.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = parseArgs(process.argv.slice(2));
const id = args._[0];
if (!id) {
  console.error('Usage: npm run stills -- <composition-id> [--frames 10,20] [--at s03,s10+2]');
  process.exit(1);
}
const quality = {};
if (args.scale) quality.scale = Number(args.scale);
if (args.shadow != null) quality.shadow = Number(args.shadow);
if (args['no-aa']) quality.antialias = false;
if (args['shadow-type']) quality.shadowType = String(args['shadow-type']);
if (args.ibl) quality.ibl = String(args.ibl);
const inputProps = {quality};
if (args.props) Object.assign(inputProps, JSON.parse(String(args.props)));

const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
// one browser for every still: starting Chromium costs more than drawing a frame
const puppeteerInstance = await openBrowser('chrome', {browserExecutable: browserExecutable(), chromiumOptions: chromiumOptions(args.gl)});
const common = {serveUrl, inputProps, browserExecutable: browserExecutable(), chromiumOptions: chromiumOptions(args.gl), puppeteerInstance};
const composition = await selectComposition({...common, id});

// Which frames: explicit list, segment references, or the episode's stills.json
let shots = [];
const epDir = path.join(root, 'episodes', id);
const timingsFile = path.join(epDir, 'timings.json');
const timings = fs.existsSync(timingsFile) ? JSON.parse(fs.readFileSync(timingsFile, 'utf8')) : null;
const atToFrame = (ref) => {
  const m = /^([a-z]+\d*)(?:\+([\d.]+))?$/i.exec(ref.trim());
  if (!m || !timings) throw new Error(`Can't resolve "${ref}" (need episodes/${id}/timings.json)`);
  const seg = timings.segments.find((s) => s.id === m[1]);
  if (!seg) throw new Error(`No segment ${m[1]} in timings.json`);
  return Math.round((seg.start + Number(m[2] || 0)) * composition.fps);
};
if (args.frames != null) shots = String(args.frames).split(',').map((f) => ({frame: Number(f), name: `f${String(f).padStart(5, '0')}`}));
else if (args.at) shots = String(args.at).split(',').map((r) => ({frame: atToFrame(r), name: r.replace('+', '_')}));
else {
  const f = path.join(epDir, 'stills.json');
  if (!fs.existsSync(f)) throw new Error(`No --frames/--at given and ${path.relative(root, f)} doesn't exist`);
  shots = JSON.parse(fs.readFileSync(f, 'utf8')).map((s, i) => ({frame: atToFrame(s.at), name: `${String(i + 1).padStart(2, '0')}-${s.name}`}));
}

const dir = path.resolve(root, args.dir || 'out/stills');
fs.mkdirSync(dir, {recursive: true});
for (const s of shots) {
  const frame = Math.max(0, Math.min(composition.durationInFrames - 1, s.frame));
  const output = path.join(dir, `${args.prefix ? args.prefix + '-' : ''}${s.name}.png`);
  const t0 = Date.now();
  await renderStill({...common, composition, frame, output, imageFormat: 'png'});
  console.log(`[stills] frame ${frame} -> ${path.relative(root, output)} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
}
await puppeteerInstance.close({silent: true});
