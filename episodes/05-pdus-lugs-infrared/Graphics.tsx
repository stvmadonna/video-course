// 2D graphics for episode 5: the three ways to a rack, the two-sided loading rule, the three-bar
// phase comparison, the loop that makes a loose joint hotter, and the small panels around the scan.
import React from 'react';
import {TypicalTag} from '../../src/components/Callout';
import {heatColour} from '../../src/components/power/Infrared';
import {clamp, easeOut, lerp} from '../../src/lib/ease';
import {flow, theme, type} from '../../src/theme';
import {AFTER, BANDS, BLIND, RULE, SEES, WAYS} from './content';

const panel = {borderRadius: 14, background: 'rgba(11, 16, 22, 0.94)', border: `1px solid ${theme.rule}`} as const;

/** Three numbered tiles across the top. `lit` is how many have been reached; `now` is the current one (1-based). */
export const WAYS_BOTTOM = 212;
export const Ways: React.FC<{lit: number; now: number; show: number}> = ({lit, now, show}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 98, height: WAYS_BOTTOM - 98 - 12, display: 'flex', gap: 18, opacity: s, transform: `translateY(${(1 - s) * -10}px)`}}>
      {WAYS.map((w) => {
        const on = lit >= w.n;
        const cur = now === w.n;
        return (
          <div key={w.n} style={{flex: 1, display: 'flex', gap: 16, alignItems: 'center', padding: '10px 20px 12px', ...panel, border: `2px solid ${cur ? theme.a : theme.rule}`, opacity: on ? 1 : 0.45}}>
            <div style={{flex: 'none', width: 48, height: 48, borderRadius: 99, background: cur ? theme.a : on ? theme.mute : theme.dead, color: '#0b1016', font: `700 30px ${theme.fontHead}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{w.n}</div>
            <div>
              <div style={{font: `700 ${type.label}px/1.1 ${theme.fontHead}`, color: theme.ink}}>{w.head}</div>
              <div style={{marginTop: 3, font: `500 ${type.small}px/1.2 ${theme.fontBody}`, color: theme.mute}}>{w.sub}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/**
 * A rack circuit on each side, as a share of its breaker. `load` is what each side carries
 * before; `lost` 0..1 takes side A away and moves its share to B. Past the limit, B trips.
 */
export const FailoverBars: React.FC<{x: number; y: number; w: number; load: number; lost: number; show?: number}> = ({x, y, w, load, lost, show = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const k = easeOut(clamp(lost));
  const a = load * (1 - k);
  const b = load * (1 + k);
  const over = b > RULE.limit + 0.005;
  const barW = w - 56 - 150;
  const row = (name: string, v: number, colour: string, tripped: boolean) => (
    <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 20}}>
      <div style={{flex: 'none', width: 134, font: `700 ${type.label}px/1.1 ${theme.fontHead}`, color: colour}}>{name}</div>
      <div style={{position: 'relative', width: barW, height: 50, borderRadius: 8, background: theme.dead}}>
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.min(1.25, v) * 80}%`, borderRadius: 8, background: tripped ? theme.hot : colour}} />
        <div style={{position: 'absolute', left: 14, top: 0, bottom: 0, display: 'flex', alignItems: 'center', font: `700 ${type.label}px ${theme.fontHead}`, color: '#0b1016'}}>{v < 0.02 ? '' : `${Math.round(v * 100)}%`}</div>
        {v < 0.02 ? <div style={{position: 'absolute', left: 14, top: 0, bottom: 0, display: 'flex', alignItems: 'center', font: `700 ${type.small}px ${theme.fontHead}`, color: theme.mute}}>Lost</div> : null}
      </div>
    </div>
  );
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '18px 28px 22px', opacity: s, transform: `translateY(${(1 - s) * 10}px)`, ...panel}}>
      <div style={{font: `700 ${type.label}px/1.1 ${theme.fontHead}`, color: theme.ink}}>
        One rack, two circuits
        <TypicalTag text="typical rule" />
      </div>
      <div style={{marginTop: 4, font: `500 ${type.small}px/1.2 ${theme.fontBody}`, color: theme.mute}}>Load on each circuit, as a share of its breaker</div>
      <div style={{position: 'relative'}}>
        {row('Side A', a, flow.a, false)}
        {row('Side B', b, flow.b, over && k > 0.9)}
        {/* the 80% line */}
        <div style={{position: 'absolute', left: 150 + barW * RULE.limit * 0.8, top: -28, bottom: -8, width: 0, borderLeft: `3px dashed ${theme.warn}`}} />
        <div style={{position: 'absolute', left: 150 + barW * RULE.limit * 0.8 + 12, top: -28, font: `700 22px/1.1 ${theme.fontHead}`, color: theme.warn, whiteSpace: 'nowrap'}}>80%: continuous limit</div>
      </div>
      <div style={{marginTop: 26, minHeight: 34, font: `700 ${type.label - 2}px/1.15 ${theme.fontHead}`, color: k < 0.5 ? theme.mute : over ? theme.hot : theme.ok}}>{k < 0.5 ? 'Both sides up: the load is shared' : over ? 'Side B is over the limit: its breaker trips' : 'Side B carries it all, with room'}</div>
    </div>
  );
};

/**
 * Three bars side by side, one per phase. `odd` is the one that stands out; `grow` 0..1 draws
 * them in. With `heat`, the bars take the thermal ramp's colours.
 */
export const PhaseBars: React.FC<{x: number; y: number; w: number; h?: number; title: string; tag?: string; names: string[]; values: number[]; unit: string; max: number; odd?: number; grow: number; heat?: number[]; note?: string; noteColour?: string; show?: number}> = ({x, y, w, h = 300, title, tag, names, values, unit, max, odd, grow, heat, note, noteColour = theme.warn, show = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const g = easeOut(clamp(grow));
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '18px 26px 20px', opacity: s, transform: `translateY(${(1 - s) * 10}px)`, ...panel}}>
      <div style={{font: `700 ${type.label}px/1.1 ${theme.fontHead}`, color: theme.ink}}>
        {title}
        {tag ? <TypicalTag text={tag} /> : null}
      </div>
      <div style={{marginTop: 16, height: h, display: 'flex', alignItems: 'flex-end', gap: 26}}>
        {names.map((nm, i) => {
          const isOdd = odd === i;
          const colour = heat ? heatColour(Math.min(heat[i], 0.8)) : isOdd ? theme.warn : theme.a;
          return (
            <div key={nm} style={{flex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center'}}>
              <div style={{font: `700 ${type.body}px/1.1 ${theme.fontHead}`, color: isOdd ? '#fff' : theme.ink, opacity: g}}>
                {values[i]}
                {unit}
              </div>
              <div style={{marginTop: 8, width: '100%', height: `${(values[i] / max) * 78 * g}%`, borderRadius: '8px 8px 0 0', background: colour, border: isOdd ? '3px solid #fff' : '3px solid transparent', boxSizing: 'border-box'}} />
              <div style={{width: '100%', padding: '8px 0 0', borderTop: `3px solid ${theme.rule}`, textAlign: 'center', font: `600 ${type.small}px/1.1 ${theme.fontHead}`, color: theme.mute}}>{nm}</div>
            </div>
          );
        })}
      </div>
      {note ? <div style={{marginTop: 14, font: `700 ${type.label - 2}px/1.15 ${theme.fontHead}`, color: noteColour, opacity: g}}>{note}</div> : null}
    </div>
  );
};

/** Loose, resistance, heat, and round again. `n` 0..3 is how many words have landed; `spin` turns the arrow. */
export const HeatLoop: React.FC<{x: number; y: number; n: number; show?: number}> = ({x, y, n, show = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const words = [
    {t: 'Loose', c: theme.warn},
    {t: 'More resistance', c: '#ff9157'},
    {t: 'More heat', c: theme.hot},
  ];
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 500, boxSizing: 'border-box', padding: '18px 26px 22px', opacity: s, ...panel}}>
      <div style={{font: `700 ${type.small}px/1.1 ${theme.fontHead}`, letterSpacing: '0.08em', textTransform: 'uppercase', color: theme.mute}}>Why a joint runs away</div>
      {words.map((w, i) => {
        const k = easeOut(clamp(n - i));
        return (
          <div key={w.t} style={{opacity: k, transform: `translateX(${(1 - k) * -12}px)`}}>
            {i ? (
              <svg width={40} height={30} style={{display: 'block', margin: '4px 0 4px 18px'}}>
                <path d="M20 2 V22 M10 14 L20 26 L30 14" fill="none" stroke={theme.mute} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <div style={{height: 12}} />
            )}
            <div style={{display: 'inline-block', padding: '8px 20px 10px', borderRadius: 10, border: `2px solid ${w.c}`, font: `700 ${type.body}px/1.1 ${theme.fontHead}`, color: w.c}}>{w.t}</div>
          </div>
        );
      })}
      <div style={{marginTop: 14, font: `600 ${type.small}px/1.2 ${theme.fontBody}`, color: theme.ink, opacity: easeOut(clamp(n - 3))}}>And heat loosens it further.</div>
    </div>
  );
};

/** Severity bands, named but with no numbers: those belong to the site's standard. */
export const Bands: React.FC<{x: number; y: number; w: number; show: number}> = ({x, y, w, show}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const cols = [theme.warn, '#ff9157', theme.hot];
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '16px 24px 20px', opacity: s, transform: `translateY(${(1 - s) * 10}px)`, ...panel}}>
      <div style={{font: `700 ${type.label}px/1.1 ${theme.fontHead}`, color: theme.ink}}>How big a difference, what action</div>
      <div style={{marginTop: 14, display: 'flex', gap: 10}}>
        {BANDS.map((b, i) => (
          <div key={b} style={{flex: 1, padding: '12px 10px 14px', borderRadius: 10, background: cols[i], color: '#0b1016', textAlign: 'center', font: `700 ${type.small + 2}px/1.1 ${theme.fontHead}`}}>{b}</div>
        ))}
      </div>
      <div style={{marginTop: 12, display: 'flex', justifyContent: 'space-between', font: `600 22px/1.1 ${theme.fontHead}`, color: theme.mute}}>
        <span>smaller difference</span>
        <span>larger difference</span>
      </div>
      <div style={{marginTop: 12, font: `600 ${type.small}px/1.25 ${theme.fontBody}`, color: theme.warn}}>The numbers are set by the site's standard. Ask which one they use.</div>
    </div>
  );
};

/** What happens to a finding: three steps in a row. `n` is how many have landed. */
export const AfterFinding: React.FC<{x: number; y: number; w: number; n: number; show: number}> = ({x, y, w, n, show}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, display: 'flex', alignItems: 'stretch', gap: 14, opacity: s}}>
      {AFTER.map((a, i) => {
        const k = easeOut(clamp(n - i));
        return (
          <div key={a} style={{flex: 1, display: 'flex', gap: 14, alignItems: 'center', padding: '16px 20px 18px', opacity: 0.3 + 0.7 * k, ...panel, border: `2px solid ${k > 0.5 ? (i === 2 ? theme.ok : theme.a) : theme.rule}`}}>
            <div style={{flex: 'none', width: 44, height: 44, borderRadius: 99, background: k > 0.5 ? (i === 2 ? theme.ok : theme.a) : theme.dead, color: '#0b1016', font: `700 28px ${theme.fontHead}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
            <div style={{font: `700 ${type.label}px/1.12 ${theme.fontHead}`, color: theme.ink}}>{a}</div>
          </div>
        );
      })}
    </div>
  );
};

/** What the monitoring sees, and what it cannot. `blind` 0..1 brings in the second column. */
export const SeesTable: React.FC<{x: number; y: number; w: number; sees: number; blind: number; show?: number}> = ({x, y, w, sees, blind, show = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const col = (head: string, items: string[], colour: string, k: number, mark: 'tick' | 'cross') => (
    <div style={{opacity: 0.25 + 0.75 * easeOut(clamp(k))}}>
      <div style={{font: `700 ${type.label}px/1.1 ${theme.fontHead}`, color: colour}}>{head}</div>
      {items.map((it) => (
        <div key={it} style={{marginTop: 12, display: 'flex', gap: 12, alignItems: 'flex-start'}}>
          <svg width={28} height={28} viewBox="0 0 28 28" style={{flex: 'none', marginTop: 3}}>
            {mark === 'tick' ? <path d="M5 15 L12 22 L23 7" fill="none" stroke={colour} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /> : <path d="M6 6 L22 22 M22 6 L6 22" fill="none" stroke={colour} strokeWidth={4} strokeLinecap="round" />}
          </svg>
          <div style={{font: `500 ${type.small + 2}px/1.25 ${theme.fontBody}`, color: theme.ink}}>{it}</div>
        </div>
      ))}
    </div>
  );
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '20px 26px 24px', opacity: s, transform: `translateY(${(1 - s) * 10}px)`, ...panel}}>
      {col('The monitoring sees', SEES, theme.ok, sees, 'tick')}
      <div style={{height: 22}} />
      {col('It cannot see', BLIND, theme.hot, blind, 'cross')}
    </div>
  );
};

/** A bolted joint with a paint line across the bolt and the bar. `moved` 0..1 turns the bolt, breaking the line. */
export const TorqueMark: React.FC<{x: number; y: number; w: number; moved: number; show?: number}> = ({x, y, w, moved, show = 1}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const m = easeOut(clamp(moved));
  const tile = (cx: number, turn: number, label: string, colour: string, k: number) => {
    const r = 96;
    const hex = Array.from({length: 6}, (_, i) => `${cx + Math.cos((i * 60 + 30 + turn) * (Math.PI / 180)) * r},${190 + Math.sin((i * 60 + 30 + turn) * (Math.PI / 180)) * r}`).join(' ');
    return (
      <g opacity={k}>
        <rect x={cx - 190} y={110} width={380} height={160} rx={10} fill="#b5723c" />
        <rect x={cx - 190} y={110} width={380} height={160} rx={10} fill="none" stroke="#7a4a22" strokeWidth={4} />
        {/* the paint line on the bar, either side of the bolt */}
        <rect x={cx - 190} y={182} width={86} height={16} fill="#ffe14a" />
        <rect x={cx + 104} y={182} width={86} height={16} fill="#ffe14a" />
        <polygon points={hex} fill="#c9cfd4" stroke="#6f7880" strokeWidth={5} />
        <circle cx={cx} cy={190} r={46} fill="#aab2b8" stroke="#6f7880" strokeWidth={4} />
        {/* the paint line on the bolt head turns with the bolt */}
        <g transform={`rotate(${turn} ${cx} 190)`}>
          <rect x={cx - 100} y={182} width={200} height={16} fill="#ffe14a" />
        </g>
        <text x={cx} y={330} textAnchor="middle" fill={colour} style={{font: `700 ${type.label}px ${theme.fontHead}`}}>
          {label}
        </text>
      </g>
    );
  };
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: 380, opacity: s, ...panel}}>
      <div style={{position: 'absolute', left: 26, top: 18, font: `700 ${type.label}px/1.1 ${theme.fontHead}`, color: theme.ink}}>Torque mark</div>
      <svg width={w} height={380} style={{position: 'absolute', left: 0, top: 0}}>
        {tile(w * 0.27, 0, 'Line unbroken: it has not moved', theme.ok, 1)}
        {tile(w * 0.73, lerp(0, 24, m), 'Line broken: the bolt has turned', theme.hot, 0.25 + 0.75 * m)}
      </svg>
    </div>
  );
};
