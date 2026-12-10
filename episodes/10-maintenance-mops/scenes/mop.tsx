// Episode 10, what a MOP is and what it is made of: the page on the left with its seven
// sections, and on the right one small picture for whatever the narration is on.
import React from 'react';
import {Note, TypicalTag} from '../../../src/components/Callout';
import {Backdrop} from '../../../src/components/Cards';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {DocCard, StepDot, Tick} from '../../../src/components/ops/DocCard';
import {clamp, easeOut, lerp, ramp, window_} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';
import {MOP_KIND, MOP_TAG, MOP_TITLE, PARTS} from '../content';

const RX = 1040; // left edge of the right-hand column
const RW = 820;

const Panel: React.FC<{y: number; h: number; show: number; edge?: string; children: React.ReactNode; x?: number; w?: number}> = ({y, h, show, edge = theme.rule, children, x = RX, w = RW}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 14, background: 'rgba(13, 19, 26, 0.95)', border: `1.5px solid ${edge}`, opacity: s, transform: `translateY(${(1 - s) * 12}px)`}}>{children}</div>
  );
};

/** An equipment name plate: engraved-label look, with a ring when it is the one the step means. */
const Plate: React.FC<{x: number; y: number; name: string; ring: number; dim: number; show: number}> = ({x, y, name, ring, dim, show}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const r = clamp(ring);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 360, height: 150, opacity: s * (1 - 0.55 * clamp(dim))}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 10, background: 'linear-gradient(#e9edf1, #c3cad2)', border: '3px solid #8893a0', boxShadow: '0 8px 22px rgba(0,0,0,.5)'}} />
      {[
        [14, 14],
        [334, 14],
        [14, 124],
        [334, 124],
      ].map(([sx, sy], i) => (
        <div key={i} style={{position: 'absolute', left: sx, top: sy, width: 12, height: 12, borderRadius: 99, background: '#737d89', boxShadow: 'inset 0 1px 2px rgba(0,0,0,.6)'}} />
      ))}
      <div style={{position: 'absolute', left: 0, right: 0, top: 24, textAlign: 'center', font: `800 ${type.h2}px/1.1 ${theme.fontHead}`, color: '#10161d', letterSpacing: '0.03em'}}>{name}</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 104, textAlign: 'center', font: `600 ${type.small}px ${theme.fontHead}`, color: '#3a4450', letterSpacing: '0.1em'}}>INPUT BREAKER</div>
      {r > 0 ? <div style={{position: 'absolute', inset: -14, borderRadius: 20, border: `6px solid ${theme.ok}`, opacity: r, transform: `scale(${1.12 - 0.12 * easeOut(r)})`}} /> : null}
    </div>
  );
};

const MiniTile: React.FC<{x: number; y: number; title: string; sub: string; lit: boolean; show: number; children: React.ReactNode}> = ({x, y, title, sub, lit, show, children}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 398, height: 246, boxSizing: 'border-box', borderRadius: 14, background: lit ? 'rgba(28, 39, 51, 0.97)' : 'rgba(13, 19, 26, 0.95)', border: `1.5px solid ${lit ? theme.a : theme.rule}`, opacity: s * (lit ? 1 : 0.78), transform: `translateY(${(1 - s) * 10}px)`}}>
      <div style={{position: 'absolute', left: 22, top: 14, font: `700 ${type.body}px ${theme.fontHead}`, color: theme.ink}}>{title}</div>
      <div style={{position: 'absolute', left: 22, right: 18, top: 66, height: 96, display: 'flex', alignItems: 'center', gap: 12}}>{children}</div>
      <div style={{position: 'absolute', left: 22, right: 18, top: 170, font: `500 ${type.small}px/1.2 ${theme.fontBody}`, color: theme.mute}}>{sub}</div>
    </div>
  );
};

// ---------- s09 to s13 ----------
export const MopParts: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const end = clock.end;
  const at_ = (id: string, k: number) => lerp(at(id), end(id), k);
  const t10 = at('s10');
  const t11 = at('s11');
  const t12 = at('s12');
  const t13 = at('s13');
  const tPrereq = at_('s12', 0.5);
  const turns = [at_('s13', 0.06), at_('s13', 0.3), at_('s13', 0.52), at_('s13', 0.76)];
  let active = -1;
  if (t >= t11) active = 0;
  if (t >= t12) active = 1;
  if (t >= tPrereq) active = 2;
  turns.forEach((tt, i) => {
    if (t >= tt) active = 3 + i;
  });
  const shown = 7 * ramp(t, t10 + 0.4, t10 + 3.6);
  // s09: what the letters stand for, and what the page answers
  const s09 = window_(t, 0.9, t10 - 0.1);
  const ANSWERS = [
    {text: 'Who does what', k: 0.52},
    {text: 'When', k: 0.68},
    {text: 'How to back out', k: 0.8},
  ];
  // s11: the right name
  const s11 = window_(t, t11 + 0.3, t12 - 0.1);
  const ring = ramp(t, at_('s11', 0.3), at_('s11', 0.42));
  const SAME = ['Label', 'Drawing', 'Step'];
  // s12
  const s12a = window_(t, t12 + 0.3, t13 - 0.1);
  const s12b = window_(t, tPrereq, t13 - 0.1);
  const MUST = ['Side B verified', 'Approvals in place', 'A quiet window'];
  // s13
  const s13 = ramp(t, t13 + 0.1, t13 + 0.5);
  return (
    <Backdrop>
      <DocCard x={70} y={124} w={910} kind={MOP_KIND} title={MOP_TITLE} tag={MOP_TAG} rows={PARTS} shown={shown} done={Math.max(0, active)} active={active} size={30} pad={13} show={ramp(t, 0.3, 0.9)} />

      {/* s09 */}
      <div style={{position: 'absolute', left: RX, top: 128, width: RW, opacity: s09}}>
        <div style={{font: `800 ${type.h1}px/1 ${theme.fontHead}`, color: theme.ink, letterSpacing: '0.04em'}}>MOP</div>
        <div style={{marginTop: 6, font: `600 ${type.h3}px/1.1 ${theme.fontHead}`, color: theme.a}}>Method of procedure</div>
        <div style={{marginTop: 22, font: `500 ${type.body}px/1.2 ${theme.fontBody}`, color: theme.ink, opacity: ramp(t, at_('s09', 0.3), at_('s09', 0.4))}}>One job, written step by step.</div>
        <div style={{marginTop: 26, display: 'flex', flexDirection: 'column', gap: 14}}>
          {ANSWERS.map((a) => {
            const k = easeOut(ramp(t, at_('s09', a.k), at_('s09', a.k + 0.08)));
            return (
              <div key={a.text} style={{display: 'flex', alignItems: 'center', gap: 16, opacity: k, transform: `translateX(${(1 - k) * 16}px)`}}>
                <div style={{width: 44, height: 44, borderRadius: 99, background: theme.ok, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <Tick size={32} k={k} />
                </div>
                <span style={{font: `600 ${type.h3 - 6}px ${theme.fontHead}`, color: theme.ink}}>{a.text}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* s10 */}
      <div style={{position: 'absolute', left: RX, top: 250, width: RW, opacity: window_(t, t10 + 0.5, t11 - 0.1)}}>
        <div style={{font: `700 ${type.h2}px/1.08 ${theme.fontHead}`, color: theme.ink}}>Formats differ.</div>
        <div style={{font: `700 ${type.h2}px/1.08 ${theme.fontHead}`, color: theme.a, opacity: ramp(t, at_('s10', 0.5), at_('s10', 0.62))}}>The bones are the same.</div>
      </div>
      <Note x={RX} y={470} maxWidth={RW} text="Every operator has its own format and approval rules." show={window_(t, t10 + 1.4, t11 - 0.1)} />

      {/* s11 */}
      <div style={{position: 'absolute', left: RX, top: 132, width: RW, font: `600 ${type.body}px/1.2 ${theme.fontHead}`, color: theme.ink, opacity: s11}}>Which one does the step mean?</div>
      <Plate x={RX + 20} y={228} name="UPS A" ring={ring} dim={0} show={s11} />
      <Plate x={RX + 440} y={228} name="UPS B" ring={0} dim={ring} show={s11} />
      <div style={{position: 'absolute', left: RX, top: 452, width: RW, display: 'flex', alignItems: 'center', gap: 16, opacity: s11 * ramp(t, at_('s11', 0.46), at_('s11', 0.56))}}>
        {SAME.map((w, i) => (
          <React.Fragment key={w}>
            {i > 0 ? <span style={{font: `700 ${type.h3}px/1 ${theme.fontHead}`, color: theme.ok}}>=</span> : null}
            <span style={{padding: '6px 22px 9px', borderRadius: 10, border: `2px solid ${theme.rule}`, background: 'rgba(13, 19, 26, 0.95)', font: `600 ${type.body}px ${theme.fontHead}`, color: theme.ink}}>{w}</span>
          </React.Fragment>
        ))}
      </div>
      <div style={{position: 'absolute', left: RX, top: 540, width: RW, font: `500 ${type.label}px/1.25 ${theme.fontBody}`, color: theme.mute, opacity: s11 * ramp(t, at_('s11', 0.5), at_('s11', 0.6))}}>The same name in all three, checked at the equipment.</div>
      <Note x={RX} y={650} maxWidth={RW} tone="hot" text="A wrong name in a switching step opens the wrong breaker." show={window_(t, at_('s11', 0.62), t12 - 0.1)} />

      {/* s12 */}
      <Panel y={132} h={190} show={s12a} edge={theme.warn}>
        <div style={{position: 'absolute', left: 26, top: 18, font: `700 ${type.body}px ${theme.fontHead}`, color: theme.warn}}>
          Risk: what the work removes
          <TypicalTag text="example" />
        </div>
        <div style={{position: 'absolute', left: 26, top: 84, font: `600 ${type.h3 - 4}px/1.15 ${theme.fontHead}`, color: theme.ink}}>The battery behind side A</div>
        <div style={{position: 'absolute', left: 26, top: 140, font: `500 ${type.small}px ${theme.fontBody}`, color: theme.mute}}>Side B becomes the only protected path.</div>
      </Panel>
      <Panel y={350} h={316} show={s12b} edge={theme.a}>
        <div style={{position: 'absolute', left: 26, top: 18, font: `700 ${type.body}px ${theme.fontHead}`, color: theme.a}}>
          Prerequisites: must be true first
          <TypicalTag text="example" />
        </div>
        <div style={{position: 'absolute', left: 26, top: 92, display: 'flex', flexDirection: 'column', gap: 16}}>
          {MUST.map((m, i) => {
            const k = ramp(t, tPrereq + 0.5 + i * 0.7, tPrereq + 0.9 + i * 0.7);
            return (
              <div key={m} style={{display: 'flex', alignItems: 'center', gap: 16, opacity: 0.35 + 0.65 * k}}>
                <div style={{width: 42, height: 42, boxSizing: 'border-box', borderRadius: 8, border: `3px solid ${k > 0 ? theme.ok : theme.dead}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <Tick size={30} k={k} colour={theme.ok} />
                </div>
                <span style={{font: `600 ${type.body}px ${theme.fontHead}`, color: theme.ink}}>{m}</span>
              </div>
            );
          })}
        </div>
      </Panel>

      {/* s13 */}
      <MiniTile x={RX} y={132} title="Steps" sub="An action, and the result to expect" lit={active === 3} show={s13}>
        {[1, 2, 3].map((n) => (
          <StepDot key={n} n={n} done={active > 3 ? 1 : 0} active={active === 3} size={56} />
        ))}
      </MiniTile>
      <MiniTile x={RX + 422} y={132} title="Hold points" sub="Stop. Check. Sign. Then go on." lit={active === 4} show={s13 * ramp(t, turns[1] - 0.2, turns[1] + 0.2)}>
        <div style={{padding: '8px 22px 10px', borderRadius: 9, background: theme.warn, color: '#0b1016', font: `800 ${type.body}px ${theme.fontHead}`, letterSpacing: '0.08em'}}>HOLD</div>
      </MiniTile>
      <MiniTile x={RX} y={402} title="Back-out" sub="The way back, written before it is needed" lit={active === 5} show={s13 * ramp(t, turns[2] - 0.2, turns[2] + 0.2)}>
        <svg width={220} height={96}>
          <path d="M24 20 H150 a25 25 0 0 1 0 50 H56" fill="none" stroke={theme.ink} strokeWidth={8} strokeLinecap="round" />
          <path d="M56 54 l-28 16 l28 16 z" fill={theme.ink} />
        </svg>
      </MiniTile>
      <MiniTile x={RX + 422} y={402} title="Sign-off" sub="Restored, verified, closed" lit={active === 6} show={s13 * ramp(t, turns[3] - 0.2, turns[3] + 0.2)}>
        <div style={{padding: '4px 18px 6px', borderRadius: 10, border: `4px solid ${theme.ok}`, color: theme.ok, font: `800 ${type.body}px ${theme.fontHead}`, letterSpacing: '0.08em', textTransform: 'uppercase', transform: 'rotate(-5deg)'}}>Signed off</div>
      </MiniTile>
    </Backdrop>
  );
};
