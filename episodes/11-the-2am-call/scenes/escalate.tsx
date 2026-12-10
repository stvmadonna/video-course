// Episode 11, telling people and writing it up: what an escalation contains, the written
// emergency procedure, and the write-up afterward (timeline, root cause, what changes).
// Who must be called and how fast is operator specific, and the frame says so.
import React from 'react';
import {Note} from '../../../src/components/Callout';
import {Backdrop} from '../../../src/components/Cards';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {DocCard, Tick} from '../../../src/components/ops/DocCard';
import {StepTimeline} from '../../../src/components/ops/StepTimeline';
import {clamp, easeOut, lerp, ramp, window_} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';
import {EOP, ESCALATION, INCIDENT, INCIDENT_BEFORE} from '../content';

const PANEL = 'rgba(13, 19, 26, 0.95)';
const RX = 1000;
const RW = 860;

// ---------- s19 to s21 ----------
export const Escalate: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const at_ = (id: string, k: number) => lerp(at(id), clock.end(id), k);
  const t20 = at('s20');
  const t21 = at('s21');
  const rowAt = [at_('s19', 0.22), at_('s19', 0.34), at_('s19', 0.42), at_('s19', 0.5), at_('s19', 0.7)];
  const shown = rowAt.reduce((n, tt) => n + ramp(t, tt, tt + 0.4), 0);
  let active = -1;
  rowAt.forEach((tt, i) => {
    if (t >= tt) active = i;
  });
  if (t >= t20) active = -1;
  const eopDone = 4 * ramp(t, t21 + 2.6, at_('s21', 0.86));
  const eopActive = t < t21 + 1.6 ? -1 : Math.min(4, Math.floor(eopDone));
  const early = ramp(t, at_('s20', 0.5), at_('s20', 0.62));
  const late = ramp(t, at_('s20', 0.66), at_('s20', 0.8));
  const s20 = window_(t, t20 + 0.4, t21, 0.4, 0.3);
  return (
    <Backdrop>
      <div style={{position: 'absolute', inset: 0, opacity: 1 - 0.5 * ramp(t, t21, t21 + 0.5)}}>
        <DocCard x={60} y={124} w={880} kind="Escalation" title="Hall 1: high temperature" tag="Example" rows={ESCALATION} shown={shown} done={t >= t20 ? 5 : Math.max(0, active)} active={active} size={30} pad={13} show={ramp(t, 0.3, 0.9)} />
        <Note x={60} y={628} maxWidth={880} tone="a" text="Facts and times. No guesses about the cause." show={ramp(t, at_('s19', 0.84), at_('s19', 0.84) + 0.5)} />
      </div>

      {/* s19: the headline beside the card */}
      <div style={{position: 'absolute', left: RX, top: 170, width: RW, opacity: window_(t, 0.6, t20, 0.5, 0.3)}}>
        <div style={{font: `700 ${type.h2}px/1.08 ${theme.fontHead}`, color: theme.ink}}>Escalate early.</div>
        <div style={{font: `700 ${type.h2}px/1.08 ${theme.fontHead}`, color: theme.a, opacity: ramp(t, at_('s19', 0.12), at_('s19', 0.2))}}>With facts.</div>
        <div style={{marginTop: 30, font: `500 ${type.body}px/1.25 ${theme.fontBody}`, color: theme.mute, opacity: ramp(t, at_('s19', 0.7), at_('s19', 0.78))}}>Then give the time of your next update, and keep it.</div>
      </div>

      {/* s20 */}
      <Note x={RX} y={130} maxWidth={RW} text="Who to call, and how fast: set by each operator." show={s20} />
      <div style={{position: 'absolute', left: RX, top: 226, width: RW, height: 330, boxSizing: 'border-box', borderRadius: 14, background: PANEL, border: `1.5px solid ${theme.rule}`, opacity: s20 * ramp(t, at_('s20', 0.4), at_('s20', 0.48))}}>
        <div style={{position: 'absolute', left: 26, top: 18, font: `700 ${type.body}px ${theme.fontHead}`, color: theme.ink}}>The habit is the same everywhere</div>
        <div style={{position: 'absolute', left: 26, top: 92, font: `600 ${type.label}px ${theme.fontHead}`, color: theme.ink, opacity: early}}>Called early, turned out small</div>
        <div style={{position: 'absolute', left: 26, top: 138, width: 110 * early, height: 30, borderRadius: 8, background: theme.ok}} />
        <div style={{position: 'absolute', left: 152, top: 134, font: `600 ${type.small + 2}px ${theme.fontHead}`, color: theme.ok, opacity: early}}>costs little</div>
        <div style={{position: 'absolute', left: 26, top: 204, font: `600 ${type.label}px ${theme.fontHead}`, color: theme.ink, opacity: late}}>Called late</div>
        <div style={{position: 'absolute', left: 26, top: 250, width: 430 * late, height: 30, borderRadius: 8, background: '#ef4444'}} />
        <div style={{position: 'absolute', left: 472, top: 246, font: `600 ${type.small + 2}px ${theme.fontHead}`, color: theme.hot, opacity: ramp(late, 0.8, 1)}}>costs the time you needed</div>
      </div>

      {/* s21 */}
      <DocCard x={RX} y={124} w={RW} kind="Emergency operating procedure" title="Loss of one CRAH" tag="Example format" rows={EOP} done={eopDone} active={eopActive} size={28} pad={8} show={ramp(t, t21 + 0.2, t21 + 0.8)} />
      <div style={{position: 'absolute', left: RX, top: 640, width: RW, font: `500 ${type.label}px/1.25 ${theme.fontBody}`, color: theme.mute, opacity: ramp(t, at_('s21', 0.36), at_('s21', 0.44))}}>Written on a calm day, by people who know the equipment.</div>
      <div style={{position: 'absolute', left: RX, top: 700, width: RW, font: `700 ${type.body + 2}px/1.2 ${theme.fontHead}`, color: theme.warn, opacity: ramp(t, at_('s21', 0.78), at_('s21', 0.86))}}>Improvising comes last.</div>
    </Backdrop>
  );
};

const Card: React.FC<{i: number; title: string; line: string; show: number; lit?: boolean; children?: React.ReactNode}> = ({i, title, line, show, lit = false, children}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 60 + i * 620, top: 336, width: 560, height: 268, boxSizing: 'border-box', borderRadius: 14, background: lit ? 'rgba(24, 34, 45, 0.97)' : PANEL, border: `1.5px solid ${lit ? theme.a : theme.rule}`, opacity: s, transform: `translateY(${(1 - s) * 12}px)`}}>
      <div style={{position: 'absolute', left: 24, top: 14, font: `700 ${type.body + 2}px ${theme.fontHead}`, color: theme.ink}}>{title}</div>
      <div style={{position: 'absolute', left: 24, right: 20, top: 70, font: `500 ${type.small + 2}px/1.25 ${theme.fontBody}`, color: theme.mute}}>{line}</div>
      <div style={{position: 'absolute', left: 24, right: 20, top: 156}}>{children}</div>
    </div>
  );
};

const HABITS = ['Blameless', 'Specific', 'Dated'];

// ---------- s22 to s23 ----------
export const After: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at_ = (id: string, k: number) => lerp(clock.at(id), clock.end(id), k);
  const t23 = clock.at('s23');
  const now = -1 + 6 * ramp(t, at_('s22', 0.12), at_('s22', 0.72)) + 0.9 * ramp(t, at_('s22', 0.72), at_('s22', 0.86));
  const logged = ramp(t, at_('s22', 0.66), at_('s22', 0.76));
  const strike = ramp(t, at_('s23', 0.36), at_('s23', 0.44));
  const why = ramp(t, at_('s23', 0.56), at_('s23', 0.64));
  const fix = ramp(t, at_('s23', 0.8), at_('s23', 0.88));
  return (
    <Backdrop>
      <StepTimeline events={INCIDENT} now={now} before={INCIDENT_BEFORE} y={104} laneLabel="Air handler count" note="Example times" show={ramp(t, 0.3, 0.9)} />
      <Card i={0} title="Timeline" line="The key events, with their times." show={ramp(t, at_('s22', 0.2), at_('s22', 0.27))} lit={t < t23 && logged > 0}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, font: `600 ${type.label}px/1.2 ${theme.fontHead}`, color: theme.ok, opacity: logged}}>
          <Tick size={38} k={logged} colour={theme.ok} weight={4.5} />
          Already written, if you logged as you went
        </div>
      </Card>
      <Card i={1} title="Root cause" line="What failed, and why the system allowed it." show={ramp(t, at_('s22', 0.32), at_('s22', 0.39))} lit={t >= t23 && fix <= 0 && strike > 0}>
        <div style={{position: 'relative', display: 'inline-block', font: `600 ${type.label}px/1.2 ${theme.fontHead}`, color: strike >= 1 ? theme.mute : theme.ink, opacity: ramp(t, at_('s23', 0.3), at_('s23', 0.35))}}>
          "Technician error"
          <span style={{position: 'absolute', left: -4, top: '56%', height: 4, borderRadius: 2, width: `calc(${strike * 100}% + ${8 * strike}px)`, background: theme.hot}} />
        </div>
        <div style={{marginTop: 10, font: `700 ${type.label}px/1.2 ${theme.fontHead}`, color: theme.ok, opacity: why}}>Why did the system allow it?</div>
      </Card>
      <Card i={2} title="What changes" line="Every fix gets an owner and a date." show={ramp(t, at_('s22', 0.42), at_('s22', 0.49))} lit={fix > 0}>
        <div style={{opacity: fix, font: `600 ${type.small + 2}px/1.3 ${theme.fontHead}`, color: theme.scrt}}>
          <div>Check the other fans of the same age</div>
          <div style={{color: theme.ink}}>Owner: named · Due: dated</div>
        </div>
      </Card>
      <div style={{position: 'absolute', left: 60, top: 640, display: 'flex', alignItems: 'center', gap: 20}}>
        <span style={{font: `600 ${type.label}px ${theme.fontHead}`, color: theme.mute, opacity: ramp(t, t23 + 0.2, t23 + 0.6)}}>Keep it</span>
        {HABITS.map((h, i) => {
          const s = easeOut(ramp(t, at_('s23', 0.05 + i * 0.08), at_('s23', 0.11 + i * 0.08)));
          return (
            <span key={h} style={{padding: '6px 24px 10px', borderRadius: 12, background: PANEL, border: `2px solid ${theme.a}`, font: `700 ${type.body}px ${theme.fontHead}`, color: theme.ink, opacity: s, transform: `translateY(${(1 - s) * 10}px)`}}>{h}</span>
          );
        })}
      </div>
    </Backdrop>
  );
};
