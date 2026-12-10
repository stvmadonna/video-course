// Shared render settings: which Chromium to use and how it draws WebGL.
import fs from 'node:fs';

/**
 * Chromium for rendering. Order: $REMOTION_BROWSER_EXECUTABLE, a preinstalled headless shell
 * (Playwright layout), else undefined, which lets Remotion download its own headless shell.
 */
export function browserExecutable() {
  const env = process.env.REMOTION_BROWSER_EXECUTABLE;
  if (env) return env;
  const candidates = ['/opt/pw-browsers/chromium_headless_shell'];
  for (const c of candidates) if (fs.existsSync(c)) return c;
  return undefined;
}

/**
 * WebGL backend. Machines without a GPU need software rendering; "swangle" (ANGLE on
 * SwiftShader) is the one that works in current Chromium. Override with $REMOTION_GL or --gl.
 * On a machine with a real GPU, "angle" is much faster.
 */
export function chromiumOptions(gl) {
  return {gl: gl || process.env.REMOTION_GL || 'swangle', enableMultiProcessOnLinux: true};
}

export function parseArgs(argv) {
  const out = {_: []};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq > 0) out[a.slice(2, eq)] = a.slice(eq + 1);
      else if (i + 1 < argv.length && !argv[i + 1].startsWith('--')) out[a.slice(2)] = argv[++i];
      else out[a.slice(2)] = true;
    } else out._.push(a);
  }
  return out;
}
