// Episode 9, the three schemes side by side as a 2D diagram: N, N+1 and 2N. Each panel has the
// units on top, the path they share (or don't) in the middle, and the load at the bottom with a
// meter of how many of the units it needs are being supplied. Plain 2D, so it renders fast.
import React from 'react';
import {Note} from '../../../src/components/Callout';
import {Backdrop} from '../../../src/components/Cards';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {FlowPath} from '../../../src/components/FlowPath';
import {UnitPip, type UnitMark} from '../../../src/components/ops/UnitCounter';
import {clamp, easeOut, lerp, ramp, window_} from '../../../src/lib/ease';
import {flow, theme, type, type FlowKey} from '../../../src/theme';

const PW = 586;
const PH = 600;
const PY = 112;
const PX = [40, 667, 1294];
const NEED = 3;
const FP = {size: 7, spacing: 30, speed: 70};
// panel-local heights
const Y_UNIT = 142;
const Y_HEAD = 300;
const Y_LOAD = 372;
const LOAD_H = 104;

type Tone = 'mute' | 'ok' | 'warn' | 'hot';
const TONE: Record<Tone, string> = {mute: theme.mute, ok: theme.ok, warn: theme.warn, hot: theme.hot};

/** One group of units feeding a header: tiles, a drop from each, and the header bar. */
const Group: React.FC<{x0: number; size: number; gap: number; marks: UnitMark[]; labels?: string[]; c: FlowKey; t: number; dead?: boolean; headBad?: boolean; draw: number}> = ({x0, size, gap, marks, labels, c, t, dead = false, headBad = false, draw}) => {
  const cx = (i: number) => x0 + i * (size + gap) + size / 2;
  const x1 = cx(0);
  const x2 = cx(marks.length - 1);
  return (
    <g opacity={draw}>
      {marks.map((m, i) => (
        <FlowPath key={'f' + i} pts={[[cx(i), Y_UNIT + size], [cx(i), Y_HEAD]]} c={dead || m === 'fail' || m === 'spare' ? 'x' : c} t={t} reveal={draw} {...FP} />
      ))}
      <line x1={x1 - 14} y1={Y_HEAD} x2={x2 + 14} y2={Y_HEAD} stroke={headBad ? '#ef4444' : dead ? theme.dead : theme.ink} strokeWidth={9} strokeLinecap="round" />
      <g opacity={dead ? 0.32 : 1}>
        {marks.map((m, i) => (
          <UnitPip key={i} x={x0 + i * (size + gap)} y={Y_UNIT} size={size} mark={m} label={labels ? labels[i] : m === 'spare' ? '+' : undefined} />
        ))}
      </g>
    </g>
  );
};

/** The load, with a meter: how many of the units it needs are being supplied. */
const Load: React.FC<{x: number; w: number; have: number; draw: number}> = ({x, w, have, draw}) => {
  const ok = have >= NEED;
  const col = ok ? theme.ok : theme.hot;
  const slot = 46;
  return (
    <g opacity={draw}>
      <rect x={x} y={Y_LOAD} width={w} height={LOAD_H} rx={12} fill={theme.panel} stroke={col} strokeWidth={3} />
      <text x={x + 22} y={Y_LOAD + 44} fill={theme.ink} style={{font: `700 ${type.label}px ${theme.fontHead}`}}>
        Load
      </text>
      <text x={x + 22} y={Y_LOAD + 78} fill={theme.mute} style={{font: `500 24px ${theme.fontBody}`}}>
        needs {NEED} units
      </text>
      {Array.from({length: NEED}, (_, i) => (
        <rect key={i} x={x + w - 22 - (NEED - i) * (slot + 8) + 8} y={Y_LOAD + 26} width={slot} height={slot + 6} rx={8} fill={i < have ? col : 'transparent'} stroke={i < have ? col : theme.dead} strokeWidth={3} />
      ))}
    </g>
  );
};

const PanelFrame: React.FC<{i: number; name: string; sub: string; show: number; lit: number; verdict: string; tone: Tone}> = ({i, name, sub, show, lit, verdict, tone}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  return (
    <div style={{position: 'absolute', left: PX[i], top: PY, width: PW, height: PH, borderRadius: 16, background: 'rgba(14, 20, 27, 0.72)', border: `1.5px solid ${lit > 0.5 ? theme.a : theme.rule}`, opacity: s * (0.5 + 0.5 * lit), transform: `translateY(${(1 - s) * 12}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '18px 24px 0'}}>
        <span style={{flex: 'none', padding: '0 18px 4px', borderRadius: 10, background: theme.a, color: '#0b1016', font: `700 ${type.h3}px/1.2 ${theme.fontHead}`}}>{name}</span>
        <span style={{font: `600 ${type.label}px/1.15 ${theme.fontHead}`, color: theme.ink}}>{sub}</span>
      </div>
      <div style={{position: 'absolute', left: 24, right: 24, top: Y_LOAD + LOAD_H + 22, font: `600 ${type.label}px/1.22 ${theme.fontHead}`, color: TONE[tone], textAlign: 'center', textWrap: 'balance'}}>{verdict}</div>
    </div>
  );
};

// ---------- s04 to s11 ----------
export const Counting: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const u = (id: string, f: number) => lerp(at(id), clock.end(id), f);
  // N
  const tFailN = u('s05', 0.3);
  // N+1
  const tFail1 = u('s07', 0.22);
  const tShared = u('s08', 0.5);
  const tSharedEnd = at('s09') - 0.1;
  // 2N
  const tSideA = u('s10', 0.45);
  const all = t >= at('s11');

  const drawN = ramp(t, 0.3, 1.3);
  const draw1 = ramp(t, at('s06') + 0.1, at('s06') + 1.1);
  const draw2 = ramp(t, at('s09') + 0.1, at('s09') + 1.1);
  const litN = all ? 1 : 1 - ramp(t, at('s06') - 0.1, at('s06') + 0.3);
  const lit1 = all ? 1 : window_(t, at('s06') - 0.1, at('s09') + 0.3, 0.3, 0.4);
  const lit2 = 1;

  const nFailed = t >= tFailN;
  const oneFailed = t >= tFail1;
  const shared = t >= tShared && t < tSharedEnd;
  const aLost = t >= tSideA;

  const marksN: UnitMark[] = nFailed ? ['need', 'need', 'fail'] : ['need', 'need', 'need'];
  const marks1: UnitMark[] = oneFailed ? ['need', 'fail', 'need', 'need'] : ['need', 'need', 'need', 'spare'];
  const cxLoad = PW / 2;
  const loadW = 400;
  return (
    <Backdrop>
      <PanelFrame i={0} name="N" sub="Exactly enough" show={ramp(t, 0.1, 0.6)} lit={litN} verdict={nFailed ? 'One unit lost: the load is short.' : 'No margin at all.'} tone={nFailed ? 'hot' : 'mute'} />
      <PanelFrame i={1} name="N+1" sub="One spare, shared" show={ramp(t, at('s06') - 0.1, at('s06') + 0.4)} lit={lit1} verdict={shared ? 'One shared part lost: all four are down.' : t >= tSharedEnd && t >= tShared ? 'Covers any one unit. Not a shared part.' : oneFailed ? 'One unit lost: no change for the load.' : 'Four installed, three needed.'} tone={shared ? 'hot' : t >= tShared ? 'warn' : oneFailed ? 'ok' : 'mute'} />
      <PanelFrame i={2} name="2N" sub="Two complete systems" show={ramp(t, at('s09') - 0.1, at('s09') + 0.4)} lit={lit2} verdict={aLost ? 'Side A lost: side B carries everything.' : 'Each side can carry it all, alone.'} tone={aLost ? 'ok' : 'mute'} />
      <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <g transform={`translate(${PX[0]} ${PY})`} opacity={0.5 + 0.5 * litN}>
          <Group x0={143} size={84} gap={24} marks={marksN} c="a" t={t} draw={drawN} />
          <FlowPath pts={[[cxLoad, Y_HEAD], [cxLoad, Y_LOAD]]} c="a" t={t} reveal={drawN} {...FP} />
          <Load x={cxLoad - loadW / 2} w={loadW} have={nFailed ? 2 : 3} draw={drawN} />
        </g>
        <g transform={`translate(${PX[1]} ${PY})`} opacity={0.5 + 0.5 * lit1}>
          <Group x0={89} size={84} gap={24} marks={marks1} c="a" t={t} dead={shared} headBad={shared} draw={draw1} />
          <FlowPath pts={[[cxLoad, Y_HEAD], [cxLoad, Y_LOAD]]} c={shared ? 'x' : 'a'} t={t} reveal={draw1} {...FP} />
          <Load x={cxLoad - loadW / 2} w={loadW} have={shared ? 0 : 3} draw={draw1} />
        </g>
        <g transform={`translate(${PX[2]} ${PY})`}>
          <Group x0={40} size={68} gap={12} marks={['a', 'a', 'a']} c="a" t={t} dead={aLost} headBad={aLost} draw={draw2} />
          <Group x0={318} size={68} gap={12} marks={['b', 'b', 'b']} c="b" t={t} draw={draw2} />
          <FlowPath pts={[[154, Y_HEAD], [154, Y_LOAD]]} c={aLost ? 'x' : 'a'} t={t} reveal={draw2} {...FP} />
          <FlowPath pts={[[432, Y_HEAD], [432, Y_LOAD]]} c="b" t={t} reveal={draw2} {...FP} />
          <Load x={cxLoad - loadW / 2} w={loadW} have={3} draw={draw2} />
          <text x={154} y={Y_UNIT - 16} textAnchor="middle" fill={aLost ? theme.hot : flow.a} opacity={draw2} style={{font: `700 ${type.small}px ${theme.fontHead}`}}>
            {aLost ? 'Side A: lost' : 'Side A'}
          </text>
          <text x={432} y={Y_UNIT - 16} textAnchor="middle" fill={flow.b} opacity={draw2} style={{font: `700 ${type.small}px ${theme.fontHead}`}}>
            Side B
          </text>
        </g>
      </svg>
      <div style={{position: 'absolute', left: PX[1], width: PW, top: PY + Y_HEAD + 16, textAlign: 'center', opacity: window_(t, at('s08') + 0.3, tSharedEnd, 0.4, 0.3)}}>
        <span style={{padding: '2px 12px 4px', borderRadius: 6, background: '#10171e', font: `500 24px ${theme.fontBody}`, color: theme.hot}}>shared pipes, bus and controls</span>
      </div>
      <Note x={40} y={730} maxWidth={900} tone="plain" text="Also built: distributed redundant and block redundant designs, which share spares across blocks of equipment." show={ramp(t, at('s11') + 0.6, at('s11') + 1.1)} />
      <Note x={1880} y={730} align="right" maxWidth={900} text="Ratings and tier labels belong to the standards that define them. This episode only counts units." show={ramp(t, u('s11', 0.55), u('s11', 0.55) + 0.5)} />
    </Backdrop>
  );
};
