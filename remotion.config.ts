// Settings for the Remotion CLI and Studio ("npm run studio"). The npm render scripts in scripts/
// set the same things through the Node API, so both routes behave alike.
import {Config} from '@remotion/cli/config';
import fs from 'node:fs';

Config.setVideoImageFormat('jpeg');
Config.setPixelFormat('yuv420p');
Config.setCodec('h264');
Config.setCrf(23);
// Software WebGL for machines without a GPU. Use "angle" where there is one.
Config.setChromiumOpenGlRenderer((process.env.REMOTION_GL as 'swangle') || 'swangle');
const shell = process.env.REMOTION_BROWSER_EXECUTABLE || '/opt/pw-browsers/chromium_headless_shell';
if (fs.existsSync(shell)) Config.setBrowserExecutable(shell);
