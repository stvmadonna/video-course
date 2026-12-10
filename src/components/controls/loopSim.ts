// A small simulated control loop for the trend charts: a cooling coil whose supply air
// temperature is held by a valve. It is run from time zero every time (and cached), so the
// trend it gives is a pure function of time: frame 900 can be drawn without frame 899.
//
// The numbers are for drawing a recognisable trend, not for sizing anything. Supply air settles
// at free - gain x valve; a load step raises `free`. The controller is the textbook one:
// output = bias + kp x error + ki x (error added up over time) + kd x (rate of change).

export type LoopOpts = {
  /** Proportional gain, % of output per degree of error. */
  kp: number;
  /** Integral gain, % per degree per second. 0 turns the I part off. */
  ki?: number;
  /** Derivative gain, % per degree-per-second. */
  kd?: number;
  /** Seconds to simulate. */
  dur: number;
  /** Setpoint, degrees. */
  sp?: number;
  /** When the load steps up, and by how many degrees it would warm the air with the valve left alone. */
  loadAt?: number;
  loadStep?: number;
  /** Sensor noise, degrees (deterministic). */
  noise?: number;
};
export type LoopRun = {dt: number; n: number; sp: number; sat: number[]; out: number[]; pos: number[]};

const cache = new Map<string, LoopRun>();

export function simLoop(o: LoopOpts): LoopRun {
  const key = JSON.stringify(o);
  const hit = cache.get(key);
  if (hit) return hit;
  const dt = 0.25;
  const n = Math.ceil(o.dur / dt) + 1;
  const sp = o.sp ?? 68;
  const gain = 0.28; // degrees of cooling per % of valve
  const tauP = 14; // the coil and the air, seconds
  const tauA = 5; // the actuator, seconds
  const dead = 4; // transport delay to the sensor, seconds
  const free0 = sp + gain * 50; // so the loop starts settled at 50% valve
  const dN = Math.round(dead / dt);
  const sat: number[] = [];
  const out: number[] = [];
  const pos: number[] = [];
  let T = sp;
  let p = 50;
  let integ = 0;
  let prevE = 0;
  for (let i = 0; i < n; i++) {
    const time = i * dt;
    const free = free0 + (o.loadAt != null && time >= o.loadAt ? o.loadStep ?? 4 : 0);
    const noise = (o.noise ?? 0) * (0.6 * Math.sin(time * 5.3) + 0.4 * Math.sin(time * 11.7 + 1));
    const meas = T + noise;
    const e = meas - sp;
    const de = i ? (e - prevE) / dt : 0;
    prevE = e;
    if (o.ki) integ = Math.max(-50 / o.ki, Math.min(50 / o.ki, integ + e * dt));
    const u = Math.max(0, Math.min(100, 50 + o.kp * e + (o.ki ?? 0) * integ + (o.kd ?? 0) * de));
    p += ((u - p) * dt) / tauA;
    const pDelayed = pos.length >= dN ? pos[pos.length - dN] : 50;
    T += ((free - gain * pDelayed - T) * dt) / tauP;
    sat.push(meas);
    out.push(u);
    pos.push(p);
  }
  const run = {dt, n, sp, sat, out, pos};
  cache.set(key, run);
  return run;
}

/** Value of a simulated series at a time, with straight lines between samples. */
export function sampleAt(arr: number[], dt: number, time: number): number {
  const f = Math.max(0, Math.min(arr.length - 1, time / dt));
  const i = Math.floor(f);
  const j = Math.min(arr.length - 1, i + 1);
  return arr[i] + (arr[j] - arr[i]) * (f - i);
}
