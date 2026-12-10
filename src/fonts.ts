// Fonts are bundled from npm (@fontsource), never fetched from a CDN at render time.
import '@fontsource/barlow/500.css';
import '@fontsource/barlow/600.css';
import '@fontsource/barlow/700.css';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import {continueRender, delayRender} from 'remotion';

const FACES = ['500 32px Barlow', '600 32px Barlow', '700 32px Barlow', '400 32px "IBM Plex Sans"', '500 32px "IBM Plex Sans"', '600 32px "IBM Plex Sans"'];

let started = false;
// Hold the first frame until every face is ready, so no frame is drawn in a fallback font.
export function loadFonts() {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('Loading bundled fonts');
  Promise.all(FACES.map((f) => document.fonts.load(f)))
    .then(() => document.fonts.ready)
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error('Font load failed', err);
      continueRender(handle);
    });
}
