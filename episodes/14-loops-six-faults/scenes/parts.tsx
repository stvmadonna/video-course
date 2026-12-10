// Episode 14, small pieces several scenes share: the scene heading, and the six fingerprints
// as small trend tiles (the hook, the fault overview and the troubleshooting order all show them).
import React from 'react';
import {TrendChart} from '../../../src/components/controls/TrendChart';
import {clamp} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';
import {FAULT_AXIS, FAULTS} from '../content';

export const Heading: React.FC<{name: string; sub?: string; colour?: string; show: number; y?: number}> = ({name, sub, colour = theme.ink, show, y = 104}) => (
  <div style={{position: 'absolute', left: 80, top: y, font: `700 ${type.h3}px ${theme.fontHead}`, color: colour, opacity: clamp(show), whiteSpace: 'nowrap'}}>
    {name}
    {sub ? <span style={{color: theme.mute, fontWeight: 500, fontSize: type.body}}> · {sub}</span> : null}
  </div>
);

/** One fault's fingerprint as a small tile. `pen` is 0..1: how much of the trend is drawn. */
export const MiniTrend: React.FC<{i: number; x: number; y: number; w: number; h: number; show?: number; named?: boolean; pen?: number; accent?: string}> = ({i, x, y, w, h, show = 1, named = true, pen = 1, accent}) => {
  const f = FAULTS[i];
  return <TrendChart x={x} y={y} w={w} h={h} {...FAULT_AXIS} now={FAULT_AXIS.to * clamp(pen)} panes={f.trend.panes} series={f.trend.series} marks={(f.trend.marks || []).map((m) => ({...m, label: undefined}))} title={named ? `${i + 1} · ${f.short}` : String(i + 1)} legend={false} compact show={show} accent={accent} />;
};

/** The six tiles in a grid. `show` and `pen` are per tile. */
export const FaultGrid: React.FC<{x: number; y: number; w: number; h: number; cols: number; gap?: number; named?: boolean; show: (i: number) => number; pen?: (i: number) => number; accent?: (i: number) => string | undefined}> = ({x, y, w, h, cols, gap = 20, named = true, show, pen, accent}) => {
  const rows = Math.ceil(FAULTS.length / cols);
  const tw = (w - gap * (cols - 1)) / cols;
  const th = (h - gap * (rows - 1)) / rows;
  return (
    <>
      {FAULTS.map((_, i) => (
        <MiniTrend key={i} i={i} x={x + (i % cols) * (tw + gap)} y={y + Math.floor(i / cols) * (th + gap)} w={tw} h={th} named={named} show={show(i)} pen={pen ? pen(i) : 1} accent={accent ? accent(i) : undefined} />
      ))}
    </>
  );
};
