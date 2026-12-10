// Episode 10, the three kinds of maintenance as three tiles: preventive (a calendar and an hour
// meter), predictive (a reading creeping toward a limit), corrective (a failed unit put right).
import React from 'react';
import {Note} from '../../../src/components/Callout';
import {Backdrop} from '../../../src/components/Cards';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {Tick} from '../../../src/components/ops/DocCard';
import {clamp, easeOut, lerp, ramp} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';

const TILE_W = 560;
const TILE_H = 452;
const TILE_Y = 140;
const TILE_X = [60, 680, 1300];
const GLYPH_H = 212;

const Tile: React.FC<{i: number; title: string; by: string; eg: string; show: number; open: number; lit: boolean; chip?: {text: string; show: number}; children: React.ReactNode}> = ({i, title, by, eg, show, open, lit, chip, children}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const o = clamp(open);
  return (
    <div style={{position: 'absolute', left: TILE_X[i], top: TILE_Y, width: TILE_W, height: TILE_H, opacity: s, transform: `translateY(${(1 - s) * 14}px)`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 16, background: lit ? 'rgba(24, 34, 45, 0.97)' : 'rgba(15, 21, 28, 0.94)', border: `1.5px solid ${lit ? theme.a : theme.rule}`}} />
      <div style={{position: 'absolute', left: 28, top: 18, font: `700 ${type.h3}px ${theme.fontHead}`, color: o > 0 ? theme.ink : theme.mute}}>{title}</div>
      {chip && chip.show > 0 ? (
        <div style={{position: 'absolute', right: 24, top: 30, padding: '3px 14px 5px', borderRadius: 99, background: theme.ok, color: '#0b1016', font: `700 ${type.small}px ${theme.fontHead}`, opacity: clamp(chip.show)}}>{chip.text}</div>
      ) : null}
      <div style={{position: 'absolute', left: 28, top: 80, font: `600 ${type.label}px ${theme.fontHead}`, color: theme.a, opacity: o}}>{by}</div>
      <svg width={TILE_W} height={GLYPH_H} style={{position: 'absolute', left: 0, top: 130, opacity: o}}>
        {children}
      </svg>
      <div style={{position: 'absolute', left: 28, right: 24, top: 354, font: `500 ${type.small}px/1.25 ${theme.fontBody}`, color: theme.mute, opacity: o}}>{eg}</div>
    </div>
  );
};

/** A month of days with the service day ticked each week, and an hour meter reaching its mark. */
const Calendar: React.FC<{k: number}> = ({k}) => {
  const day = clamp(k) * 28;
  const cw = 44;
  const ch = 40;
  const hours = Math.round(lerp(212, 250, clamp(k)));
  const due = hours >= 250;
  return (
    <g>
      {Array.from({length: 28}, (_, i) => {
        const cx = 30 + (i % 7) * (cw + 6);
        const cy = 8 + Math.floor(i / 7) * (ch + 8);
        const past = i < day;
        const service = i % 7 === 4;
        const tick = service ? clamp(day - i) : 0;
        return (
          <g key={i}>
            <rect x={cx} y={cy} width={cw} height={ch} rx={6} fill={service && tick > 0 ? theme.ok : past ? 'rgba(126, 165, 255, 0.22)' : 'rgba(255,255,255,.04)'} stroke={service ? theme.ok : theme.dead} strokeWidth={service ? 2.5 : 1.5} />
            {tick > 0 ? <path d={`M${cx + 11} ${cy + 21} l8 8 l14 -16`} fill="none" stroke="#0b1016" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={36} strokeDashoffset={36 * (1 - tick)} /> : null}
          </g>
        );
      })}
      <g transform="translate(396 36)">
        <rect x={0} y={0} width={138} height={112} rx={10} fill={theme.scr} stroke={due ? theme.ok : 'rgba(168, 245, 203, 0.35)'} strokeWidth={due ? 3 : 1.5} />
        <text x={69} y={32} textAnchor="middle" fill={theme.scrt} style={{font: `600 22px ${theme.fontHead}`, letterSpacing: '0.06em'}}>
          RUN HOURS
        </text>
        <text x={69} y={78} textAnchor="middle" fill={theme.scrt} style={{font: `700 42px ${theme.fontHead}`}}>
          {String(hours).padStart(4, '0')}
        </text>
        <text x={69} y={103} textAnchor="middle" fill={due ? theme.ok : theme.mute} style={{font: `600 22px ${theme.fontHead}`}}>
          {due ? 'service due' : 'counting'}
        </text>
      </g>
    </g>
  );
};

/** A reading sampled over time, creeping up toward a dashed limit. Pure: no randomness. */
const Trend: React.FC<{k: number}> = ({k}) => {
  const x0 = 40;
  const x1 = 520;
  const y0 = 186;
  const limitY = 38;
  const n = 48;
  const upTo = clamp(k) * (n - 1);
  const val = (i: number) => {
    const u = i / (n - 1);
    const creep = Math.pow(u, 2.6) * 108;
    const wobble = Math.sin(i * 1.9) * 5 + Math.sin(i * 0.63 + 1) * 4;
    return y0 - 30 - creep - wobble;
  };
  const pts: string[] = [];
  for (let i = 0; i <= Math.floor(upTo); i++) pts.push(`${lerp(x0, x1, i / (n - 1))},${val(i)}`);
  const iFind = 38;
  const found = clamp(upTo - iFind);
  const fx = lerp(x0, x1, iFind / (n - 1));
  const fy = val(iFind);
  return (
    <g>
      <line x1={x0} y1={y0} x2={x1} y2={y0} stroke={theme.dead} strokeWidth={3} />
      <line x1={x0} y1={12} x2={x0} y2={y0} stroke={theme.dead} strokeWidth={3} />
      <line x1={x0} y1={limitY} x2={x1} y2={limitY} stroke={theme.hot} strokeWidth={3} strokeDasharray="12 9" />
      <text x={x1} y={limitY - 10} textAnchor="end" fill={theme.hot} style={{font: `600 22px ${theme.fontHead}`}}>
        limit
      </text>
      {pts.length > 1 ? <polyline points={pts.join(' ')} fill="none" stroke={theme.warn} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /> : null}
      {found > 0 ? (
        <g opacity={found}>
          <circle cx={fx} cy={fy} r={16} fill="none" stroke="#fff" strokeWidth={4} />
          <text x={fx - 24} y={fy + 8} textAnchor="end" fill="#fff" style={{font: `700 ${type.small}px ${theme.fontHead}`}}>
            finding
          </text>
        </g>
      ) : null}
    </g>
  );
};

/** A unit mark: failed on the left, repaired on the right. */
const Repair: React.FC<{k: number}> = ({k}) => {
  const fixed = clamp((k - 0.5) / 0.3);
  const arrow = clamp((k - 0.25) / 0.3);
  const unit = (x: number, c: string, label: string, op: number, mark: React.ReactNode) => (
    <g opacity={op}>
      <rect x={x} y={26} width={132} height={132} rx={16} fill={c} opacity={0.2} />
      <rect x={x} y={26} width={132} height={132} rx={16} fill="none" stroke={c} strokeWidth={5} />
      {mark}
      <text x={x + 66} y={192} textAnchor="middle" fill={c} style={{font: `600 ${type.small}px ${theme.fontHead}`}}>
        {label}
      </text>
    </g>
  );
  return (
    <g>
      {unit(74, '#ef4444', 'failed', 1, <path d="M112 64 l56 56 M168 64 l-56 56" stroke="#ef4444" strokeWidth={9} strokeLinecap="round" />)}
      <g opacity={arrow}>
        <line x1={232} y1={92} x2={232 + 78 * arrow} y2={92} stroke={theme.ink} strokeWidth={6} strokeLinecap="round" />
        <path d={`M${232 + 78 * arrow} 78 l18 14 l-18 14 z`} fill={theme.ink} />
      </g>
      {unit(354, theme.ok, 'repaired', fixed, <path d="M388 94 l22 22 l44 -50" fill="none" stroke={theme.ok} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={100} strokeDashoffset={100 * (1 - fixed)} />)}
    </g>
  );
};

const CHAIN = ['Finding', 'Owner', 'Date', 'Repair', 'Re-check'];

// ---------- s04 to s08 ----------
export const Kinds: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const seg = (id: string, a: number, b: number) => ramp(t, lerp(at(id), clock.end(id), a), lerp(at(id), clock.end(id), b));
  const t5 = at('s05');
  const t6 = at('s06');
  const t7 = at('s07');
  const t8 = at('s08');
  const cur = t < t5 ? 0 : t < t6 ? 1 : t < t7 ? 2 : 3;
  const chainY = 676;
  const cw = 196;
  const gap = 56;
  const cx0 = (1920 - (CHAIN.length * cw + (CHAIN.length - 1) * gap)) / 2;
  return (
    <Backdrop>
      <Tile i={0} title="Preventive" by="By calendar or run hours" eg="Filters, oil, the yearly service. Done whether or not anything looks wrong." show={ramp(t, 0.4, 0.9)} open={ramp(t, 1.6, 2.1)} lit={cur === 0 || cur === 3} chip={{text: 'on time', show: seg('s07', 0.1, 0.22)}}>
        <Calendar k={seg('s04', 0.3, 1.0)} />
      </Tile>
      <Tile i={1} title="Predictive" by="By measured condition" eg="An infrared scan, a vibration trend, one battery block drifting from the rest." show={ramp(t, 0.6, 1.1)} open={ramp(t, t5 - 0.1, t5 + 0.4)} lit={cur === 1 || cur === 3}>
        <Trend k={seg('s05', 0.08, 0.92)} />
      </Tile>
      <Tile i={2} title="Corrective" by="After a failure or a finding" eg="Fixes what failed, or what the other two found." show={ramp(t, 0.8, 1.3)} open={ramp(t, t6 - 0.1, t6 + 0.4)} lit={cur === 2 || cur === 3}>
        <Repair k={seg('s06', 0.0, 1.0)} />
      </Tile>
      {/* a finding goes from the predictive tile into a planned repair */}
      <div style={{position: 'absolute', left: TILE_X[1] + TILE_W, top: TILE_Y + 200, width: 60, textAlign: 'center', font: `700 ${type.h3}px/1 ${theme.fontHead}`, color: theme.warn, opacity: seg('s07', 0.4, 0.52)}}>→</div>
      <div style={{position: 'absolute', left: 0, width: 1920, top: chainY - 46, textAlign: 'center', font: `600 ${type.small}px ${theme.fontHead}`, color: theme.mute, opacity: seg('s07', 0.42, 0.54)}}>A finding becomes a planned repair</div>
      {CHAIN.map((c, i) => {
        const s = easeOut(seg('s07', 0.46 + i * 0.09, 0.56 + i * 0.09));
        const x = cx0 + i * (cw + gap);
        const last = i === CHAIN.length - 1;
        return (
          <React.Fragment key={c}>
            <div style={{position: 'absolute', left: x, top: chainY, width: cw, height: 60, boxSizing: 'border-box', borderRadius: 12, background: 'rgba(15, 21, 28, 0.96)', border: `2px solid ${i === 0 ? theme.warn : last ? theme.ok : theme.rule}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, font: `600 ${type.label}px ${theme.fontHead}`, color: i === 0 ? theme.warn : last ? theme.ok : theme.ink, opacity: s, transform: `translateY(${(1 - s) * 8}px)`}}>
              {c}
              {last ? <Tick size={28} k={seg('s07', 0.9, 1.0)} colour={theme.ok} /> : null}
            </div>
            {i > 0 ? <div style={{position: 'absolute', left: x - gap, top: chainY + 8, width: gap, textAlign: 'center', font: `700 ${type.body}px/1.2 ${theme.fontHead}`, color: theme.mute, opacity: s}}>→</div> : null}
          </React.Fragment>
        );
      })}
      <Note x={960} y={790} align="center" maxWidth={1100} tone="a" text="Hands on a live system need a written plan." show={ramp(t, t8 + 1.6, t8 + 2.2)} />
    </Backdrop>
  );
};
