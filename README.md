# ce-video

Remotion pipeline for a 14-episode series on datacenter power, cooling and controls. Each
episode is 3 to 5 minutes, 1920x1080 at 30 fps, with burned-in captions and a neural voiceover.
The 3D shots reuse the procedural models from the 3D explorer, driven by frame number.

- Pilot: `episodes/01-utility-to-rack/` ("From the utility to the rack").
- Plan for all 14 episodes: `series-plan.md`.
- Remotion is free for individuals and small teams; check its licence before company use.

## Quick start

```bash
npm install
npm run vendor                              # copy the explorer's models in (once, and when they change)
npm run timings -- 01-utility-to-rack       # script.md -> timings.json (silent animatic timing)
npm run stills  -- 01-utility-to-rack       # key frames -> out/stills/
npm run render  -- 01-utility-to-rack       # -> out/01-utility-to-rack-animatic.mp4
npm run studio                              # Remotion Studio, to scrub a composition
```

Needs Node 20 or newer, `ffmpeg` and `ffprobe` on the PATH, and a Chromium. The scripts look
for one under `/opt/pw-browsers` and otherwise let Remotion download its own; set
`REMOTION_BROWSER_EXECUTABLE=/path/to/chrome` to choose. There is no GPU requirement: WebGL
runs in software (`--gl swangle`, the default here). On a machine with a GPU, `REMOTION_GL=angle`
is much faster.

## What is where

```
episodes/<id>/script.md        narration, one numbered segment per voice clip, with visuals notes
episodes/<id>/timings.json     generated: when every segment starts and ends
episodes/<id>/content.ts       the words and numbers shown on screen, in one place
episodes/<id>/scenes/*.tsx     the scenes
episodes/<id>/Episode.tsx      which scene covers which segments
episodes/<id>/stills.json      the key moments "npm run stills" saves
src/components/                title card, chapter bar, captions, callouts, flows, timeline, cards
src/three/                     3D scene wrapper, shots, camera, site and unit builders
src/explorer/                  the vendored explorer (generated) and its deterministic drivers
src/theme.ts                   the series theme: colours, fonts, type scale
scripts/                       timings, tts, voice-samples, render, stills, vendor-explorer
lexicon.json                   pronunciations (SSML, or plain text for Piper) for the series vocabulary
episodes/<id>/lexicon.json     optional: terms only this episode needs, same format; wins over the series entry
voice.config.json              the voice and provider (azure or piper), in one place
voices/                        Piper voice models (gitignored, downloaded on first use)
public/audio/<id>/             generated voice clips
out/                           renders and stills
```

## Making an episode

1. **Copy the pilot's folder** to `episodes/NN-short-name/` and clear `scenes/`.

2. **Write `script.md`.** Front matter (`id`, `episode`, `title`, `track`, `courseDay`, `next`,
   `titleCard`, `endCard`), then `## Chapter` headings and numbered segments:

   ```markdown
   ## The path

   4. Power arrives from the utility at medium voltage, typically 12 to 35 kilovolts.
      - Visuals: site close-up on the utility pole. Callout "Utility feed".
      - Pause: 0.4
   ```

   **Pacing.** The silence between segments is set once for the series, in `PACING` at the top
   of `scripts/lib/script-parse.mjs`: `gap` (0.5 s) after every segment and `chapterGap` (1.1 s)
   before a new chapter, so there is a breath between sentences and a real pause between
   subjects. Front matter `gap:` or `chapterGap:` overrides it for one episode, and a segment's
   `Pause:` adds to it. Changing a gap needs no new voice clips: run `npm run tts` (clips are
   reused) and render again. The voice's own speed is `rate` in `voice.config.json`.

   One or two sentences per segment: each becomes one voice clip and one or two captions.
   Number them continuously; scenes refer to them as `s01`, `s02` and so on. Aim for 600 to 750
   words (4 to 5 minutes at 150 words a minute).

3. **`npm run timings -- <id>`** writes `timings.json` from the word counts (mode `animatic`).
   It prints the running time and the chapter starts. `--wpm 160` changes the pace.

4. **Write the scenes.** A scene is a React component that receives a clock:

   ```tsx
   export const Ups: React.FC<SceneProps> = ({clock}) => {
     const t = clock.t;                       // seconds since the scene began
     const tBatt = clock.at('s10') + 0.3;     // when segment s10's narration starts
     ...
   };
   ```

   Never hard-code a time. Place every beat from `clock.at(id)`, `clock.end(id)` or
   `clock.through(id)`, so that when the real voice replaces the estimate, everything moves
   with it.

5. **List the scenes in `Episode.tsx`** (`{id, first: 's09', component: Ups}`): a scene runs from
   its first segment to the next scene's first segment. Export `Episode` and `timings` from
   it, as the pilot does: `src/Root.tsx` picks up every `episodes/<id>/Episode.tsx` by itself.

6. **Look before rendering.** `npm run stills -- <id> --at s05+3,s12+6` saves single frames in
   about 3 seconds each. Check for labels on top of each other, text under the captions, and
   models that are too small. `npm run typecheck` catches a renamed segment or prop.

7. **Voice, then render** (below).

### Components

| Component | File | Use |
|-----------|------|-----|
| `EpisodeShell` | `components/EpisodeShell.tsx` | Title card, scenes from timings, chapter bar, captions, voice clips, animatic tag |
| `TitleCard`, `EndCard`, `RecapQuiz`, `QuoteCard` | `components/Cards.tsx` | Full-frame cards |
| `ChapterBar` | `components/ChapterBar.tsx` | Chapters along the top, current one named and filling |
| `Captions` | `components/Captions.tsx` | Burned-in captions: the narration, split into two-line chunks |
| `Callout`, `Note`, `TypicalTag` | `components/Callout.tsx` | Label on a leader line; kept clear of the captions and screen edges automatically |
| `Badge` | `components/Badge.tsx` | Numbered marker on a point |
| `FlowPath` | `components/FlowPath.tsx` | Flow particles along a 2D path, in the explorer's flow colours |
| `PathStrip`, `Timeline` | `components/Sequence.tsx` | Stops along a path; events in order with a "what carries the load" lane |
| `Block`, `Source`, `Breaker`, `TransferSym`, `Bus` | `components/OneLine.tsx` | One-line diagram symbols (SVG) |
| `Scene3D` | `three/Scene3D.tsx` | Draws a 3D shot and hands overlays a projector from 3D points to pixels |
| `unitShot`, `siteShot`, `driveUnit`, `frameKey` | `three/shots.ts` | One piece of equipment, or the whole site, as a shot |

A 3D shot of one model, with a cutaway, a named state and a label pinned to a part:

```tsx
const shot = unitShot('ups', (s, t) => {
  driveUnit(s, t, {cut: sweep(t, 0.4, 1.5), states: t > 6 ? ['batt'] : []});
  poseCamera(s.camera, [frameKey(s, 0, {zoom: 1.2})], t);
});
return (
  <Scene3D shot={shot} t={clock.t}>
    {(api) => {
      const p = api.project(partCentre(api.state.gl.X, api.state.m, 'Rectifier'));
      return <Callout x={p.x} y={p.y} dx={-300} dy={200} title="Rectifier" sub="AC in, DC out" tone="a" show={ramp(clock.t, 2, 2.6)} />;
    }}
  </Scene3D>
);
```

`frameKey` fits the model (or a `box` inside it) into the part of the frame that the path strip
and the captions leave clear. Two keys, the later one with `move`, make a camera move. Model ids
and their named states are listed at the top of `series-plan.md`.

### Rules that keep renders repeatable

Remotion renders frames out of order, in several browser tabs. So:

- A shot's pose function must be a pure function of time. No state carried between frames.
- No `Math.random()` and no `Date.now()` or `performance.now()` in anything drawn. For noise,
  use `rng(seed)` from `src/lib/ease.ts`.
- Drive explorer models only through `driveUnit`, `seekModel`, `seekFlow`, `applyStates` and
  `setCutaway`. They put a model in the state it has at an absolute time, where the explorer
  itself steps forward by a time delta.
- Fonts are bundled from `@fontsource` and the render waits for them; don't load anything from
  the network.

### The explorer models

`npm run vendor` concatenates the explorer's sources, unchanged, into
`src/explorer/explorer.gen.js` (set `EXPLORER_SRC` if the explorer is not at `../ce-work/dcx`).
Nothing is written to the explorer's folder. Re-run it when the models change.

Three things are adjusted at run time, in this project only: flow particles are denser and finer
in single-model shots (`FLOW` in `src/three/unit.ts`); the speckled concrete texture is drawn
flat, because at video size it reads as dotted lines; and the whole-site view gains a
distribution switchboard after the transfer switch (`src/three/site.ts`), to match the layout
the series teaches.

## Voice

The voice step makes one clip per segment, with Azure Speech (REST API) or Piper (local), measures
each clip with `ffprobe` and rewrites `timings.json` from the real lengths (mode `voice`). The
composition then plays the clips and moves every beat to match.

- **Provider:** `"provider"` in `voice.config.json`, `"azure"` (the default when it is missing) or
  `"piper"`. Both write 48 kHz mono WAV clips, so the composition does not care which made them.
- **Piper** runs in the render container (`piper` is installed there) and needs no key. Its settings
  are the `"piper"` block: `voice` (a model name such as `en_US-ryan-high`), `sampleVoices`,
  `lengthScale` (above 1 is slower), `sentenceSilence`. Models live in `voices/` (gitignored); a
  missing one is downloaded from the rhasspy/piper-voices repository on Hugging Face on first use.
  Piper reads plain text, so `lexicon.json` is applied as text: aliases and spelled letters as
  written, an `ipa` term as its `say` text (or as Piper phonemes `[[ ... ]]`). A capital A that
  is a letter ("A T S", "side A and") becomes "Eh", because Piper reads a bare "A" as "uh".
  `--dry-run` writes that text to `out/piper-text/<id>/`; `npm run voice-samples` writes MP3s;
  `--list` shows the installed models.

```bash
export AZURE_SPEECH_REGION=eastus     # your Speech resource's region
export AZURE_SPEECH_KEY=...           # your key. Leave unset if a network proxy adds the key header for you.

npm run voice-samples                 # three voices reading the same passage -> out/voice-samples/
npm run voice-samples -- --list       # the en-US voices your region offers
npm run tts -- 01-utility-to-rack --dry-run   # writes the SSML to out/ssml/, sends nothing
npm run tts -- 01-utility-to-rack     # -> public/audio/<id>/sNN.wav and timings.json
npm run render -- 01-utility-to-rack  # -> out/01-utility-to-rack.mp4, with voice
```

- **Voice:** one value, `voice` in `voice.config.json` (Azure, default `en-US-AndrewNeural`;
  Piper: `piper.voice`). `rate` and `pitch` (Azure) are there too. Pick by ear from `npm run voice-samples`, then set it once for the
  series.
- **Pronunciation:** `lexicon.json`. Each term is spoken through an SSML `<sub alias>`, an IPA
  `<phoneme>`, or spelled out (for Piper: the alias, the `say` text, or the letters). It covers
  BACnet, Modbus, CRAH, CRAC, ATS, UPS, PDU, RPP, VFD, kVA, N+1, 2N and the rest of the series
  vocabulary. Add a term once and every episode gets it. A term only one episode needs can go
  in `episodes/<id>/lexicon.json` (same format); it wins over the series entry for that episode.
- **Re-runs are cheap:** a segment is re-synthesized only if its text, the provider, the voice,
  the Piper settings or the lexicon changed. `--only s05,s12` redoes named segments; `--force`
  redoes all.
- **Network:** the host is `<region>.tts.speech.microsoft.com`. It must be allowed through any
  proxy. The key is sent in the `Ocp-Apim-Subscription-Key` header and never appears on a
  command line or in a log. With no key set, the request is sent without that header.
- **Back to silent:** `npm run timings -- <id>` rewrites `timings.json` in animatic mode.

After the voice exists, look at the stills again: real clips run a little longer or shorter
than the estimate, and a caption may wrap differently.

## Rendering

```bash
npm run render -- <id>                      # full episode, fitted to the size cap
npm run render -- <id> --frames 1500-1799   # a range, encoded directly; prints seconds per frame
npm run render -- <id> --encode-only        # re-encode the kept master without re-rendering
npm run bench                               # speed test on a fixed 3D shot
```

Measured on 4 CPU cores with software WebGL: about 0.23 seconds a frame for a single-model
shot, 0.36 for the whole site with every flow running, and 0.04 for 2D scenes. The pilot (8,844
frames) renders in roughly half an hour to forty minutes. Two browser tabs is the fastest
setting on this kind of machine (`--concurrency 2`, the default): all tabs share one software
GL process, so more tabs make 3D frames slower.

Start a full render in the background (or under `nohup`), so a closed terminal doesn't end it.

### Quality dials for 3D

Defaults are in `src/three/quality.ts`; each can be set per render.

| Option | Default | Effect |
|--------|---------|--------|
| `--ibl metal` / `all` | `metal` | Environment reflections on metal and glass only, or on everything. `all` is the explorer's look and about twice the cost per frame |
| `--shadow-type basic` / `pcf` / `soft` | `basic` | Shadow filtering. `soft` adds about 30% |
| `--shadow 2048` | `2048` | Shadow map size; `0` turns shadows off |
| `--scale 1` | `1` | 3D resolution as a fraction of the frame. `0.75` is the first thing to try if a render must be faster |
| `--no-aa` | off | Turn off antialiasing (about 0.1 s a frame, visibly rougher) |

Shadows are redrawn only when something that casts one moves, so a held shot with moving flow
particles costs one pass, not two.

### Keeping the file under the cap

`npm run render` does this on its own:

1. Renders a near-lossless master (H.264, CRF 14, preset veryfast) to `out/.work/`.
2. Encodes it at constant quality: H.264, `--crf 24`, preset `slow`, tune `animation`,
   `yuv420p`, a keyframe every 8 seconds, `+faststart`.
3. If that is over `--cap-mb` (default 30), encodes again in two passes at the bitrate that
   lands about 5% under the cap, after setting aside 96 kbit/s for mono AAC voice.
4. Writes what it used to `out/<name>.encode.json`, and exits with an error if the file is
   still over the cap.

For a five-minute episode, 30 MB is about 800 kbit/s in total. What decides whether an episode
fits at good quality is how much of the frame changes:

- Hold the camera and let the flows move. Make camera moves short (1.5 to 2 seconds).
- Use the dark backdrop for 2D scenes; flat areas cost almost nothing.
- Keep flow particles to the conductors that matter in the shot (`show` in `poseSite`,
  `flowScale` for close-ups).
- If it still doesn't fit: lower `--audio-kbps` to 64, then raise `--cap-mb` if the place it is
  going allows, then cut running time. Dropping to 1280x720 (`--output-scale 0.667`) is the last
  resort; captions stay readable but 3D detail goes.

## Theme

One theme for the series, in `src/theme.ts`: the explorer's dark palette, Barlow for headings
and labels, IBM Plex Sans for captions and body text, and the explorer's flow colours (blue
utility or side A, orange side B, amber generator, purple battery, green control signal, grey
dead). Nothing on screen is set smaller than 22 px, and labels are 26 px or more. To change the
look of the whole series, change this file.

## Checks before publishing an episode

- Every number on screen is labelled typical, or is a definition.
- Timer values and setpoints are described as site settings.
- Nothing presents one operator's design as how every site is built.
- No names, no company-specific claims.
- Stills reviewed after the voice step; file under the cap (`out/<name>.encode.json`).
