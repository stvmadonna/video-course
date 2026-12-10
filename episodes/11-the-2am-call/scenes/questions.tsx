// Episode 11, the first questions on the call, in order: safety, the load and the clock, what
// exactly is seen, and the habit of one question at a time. The list docks on the left; each
// question gets a small picture on the right.
import React from 'react';
import {TypicalTag} from '../../../src/components/Callout';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {CHECK_RECT, CheckScene} from '../../../src/components/ops/CheckPanel';
import {clamp, easeOut, ramp} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';
import {QUESTIONS} from '../content';
import {Bubble, LogLine, Spark} from './parts';

const PX = CHECK_RECT.x0 + 30; // 700
const PANEL = 'rgba(13, 19, 26, 0.95)';

const ICONS: Record<string, React.ReactNode> = {
  person: (
    <>
      <circle cx={32} cy={20} r={10} fill="none" stroke="currentColor" strokeWidth={5} />
      <path d="M12 56 c0 -22 40 -22 40 0" fill="none" stroke="currentColor" strokeWidth={5} strokeLinecap="round" />
    </>
  ),
  flame: <path d="M32 6 c4 14 18 18 18 34 a18 18 0 0 1 -36 0 c0 -8 4 -12 8 -16 c2 6 4 8 6 8 c2 -8 0 -16 4 -26 z" fill="none" stroke="currentColor" strokeWidth={5} strokeLinejoin="round" />,
  drop: <path d="M32 6 c8 14 18 22 18 34 a18 18 0 0 1 -36 0 c0 -12 10 -20 18 -34 z" fill="none" stroke="currentColor" strokeWidth={5} strokeLinejoin="round" />,
};

const AskRow: React.FC<{y: number; icon: string; text: string; show: number}> = ({y, icon, text, show}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  return (
    <div style={{position: 'absolute', left: PX, top: y, width: 1080, height: 104, boxSizing: 'border-box', borderRadius: 14, background: PANEL, border: `1.5px solid ${theme.rule}`, display: 'flex', alignItems: 'center', gap: 26, padding: '0 28px', opacity: s, transform: `translateX(${(1 - s) * 18}px)`}}>
      <svg width={64} height={64} viewBox="0 0 64 64" style={{flex: 'none', color: theme.hot}}>
        {ICONS[icon]}
      </svg>
      <span style={{font: `600 ${type.h3 - 6}px/1.1 ${theme.fontHead}`, color: theme.ink}}>{text}</span>
    </div>
  );
};

/** A battery with its charge running down: the clock on a power call. */
const BatteryCard: React.FC<{x: number; y: number; w: number; h: number; k: number; show: number}> = ({x, y, w, h, k, show}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const level = 1 - 0.45 * clamp(k);
  const bw = w - 110;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 14, background: PANEL, border: `1.5px solid ${theme.rule}`, opacity: s, transform: `translateY(${(1 - s) * 10}px)`}}>
      <div style={{position: 'absolute', left: 22, top: 12, font: `600 ${type.label}px ${theme.fontHead}`, color: theme.ink}}>On a power call</div>
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={40} y={150} width={bw} height={120} rx={14} fill="rgba(255,255,255,.05)" stroke={theme.ink} strokeWidth={4} />
        <rect x={40 + bw} y={186} width={18} height={48} rx={5} fill={theme.ink} />
        <rect x={50} y={160} width={(bw - 20) * level} height={100} rx={8} fill="#a78bfa" />
      </svg>
      <div style={{position: 'absolute', left: 22, right: 20, top: 300, font: `700 ${type.body}px/1.15 ${theme.fontHead}`, color: '#b79cff'}}>Battery minutes</div>
      <div style={{position: 'absolute', left: 22, right: 20, top: 348, font: `500 ${type.small}px/1.25 ${theme.fontBody}`, color: theme.mute}}>and they are counting down</div>
    </div>
  );
};

// ---------- s04 to s08 ----------
export const Questions: React.FC<SceneProps> = ({clock}) => {
  const len = (id: string) => clock.end(id) - clock.at(id);
  const t5 = clock.at('s05') - clock.at('s04');
  const d4 = len('s04');
  const d6 = len('s06');
  const d7 = len('s07');
  return (
    <CheckScene
      clock={clock}
      title="The first questions"
      items={QUESTIONS}
      picture={(cur, local) =>
        cur === 0 ? (
          <>
            <div style={{position: 'absolute', left: PX, top: 132, font: `600 ${type.label}px ${theme.fontHead}`, letterSpacing: '0.08em', textTransform: 'uppercase', color: theme.mute, opacity: ramp(local, 0.4, 0.9)}}>Before anything about the equipment</div>
            <AskRow y={196} icon="person" text="Is anyone hurt or in danger?" show={ramp(local, d4 * 0.36, d4 * 0.36 + 0.4)} />
            <AskRow y={318} icon="flame" text="Any smoke or fire?" show={ramp(local, d4 * 0.62, d4 * 0.62 + 0.4)} />
            <AskRow y={440} icon="drop" text="Any water near electrical gear?" show={ramp(local, d4 * 0.78, d4 * 0.78 + 0.4)} />
            <div style={{position: 'absolute', left: PX, top: 584, width: 1080, boxSizing: 'border-box', padding: '16px 28px 20px', borderRadius: 14, background: 'rgba(239, 68, 68, 0.13)', border: '2.5px solid #ef4444', opacity: ramp(local, t5 + 0.3, t5 + 0.8)}}>
              <div style={{font: `700 ${type.h3 - 4}px/1.1 ${theme.fontHead}`, color: theme.hot}}>If yes: people first.</div>
              <div style={{marginTop: 8, font: `500 ${type.label}px/1.25 ${theme.fontBody}`, color: theme.ink}}>The site's emergency procedure runs before anything else.</div>
            </div>
          </>
        ) : cur === 1 ? (
          <>
            <Spark x={PX} y={140} w={670} h={430} title="Hall 1 inlet temperature" value={(u) => 0.22 + 0.5 * u} k={ramp(local, d6 * 0.22, d6 * 0.6)} limit={{at: 0.9, label: 'site limit'}} tag={{text: 'rising', colour: theme.warn, show: ramp(local, d6 * 0.4, d6 * 0.46)}} show={ramp(local, 0.3, 0.8)} />
            <BatteryCard x={PX + 700} y={140} w={410} h={430} k={ramp(local, d6 * 0.72, d6 * 1.0)} show={ramp(local, d6 * 0.68, d6 * 0.68 + 0.5)} />
            <div style={{position: 'absolute', left: PX, top: 606, width: 1110, font: `600 ${type.body}px/1.2 ${theme.fontHead}`, color: theme.ink, opacity: ramp(local, d6 * 0.36, d6 * 0.42)}}>
              How fast is it moving? <span style={{color: theme.warn}}>That is your clock.</span>
            </div>
            <div style={{position: 'absolute', left: PX, top: 662, width: 1110, font: `500 ${type.label}px/1.25 ${theme.fontBody}`, color: theme.mute, opacity: ramp(local, d6 * 0.44, d6 * 0.5)}}>It sets the pace of everything after.</div>
          </>
        ) : cur === 2 ? (
          <>
            <Bubble x={PX} y={132} w={600} side="left" who="You" text="What exactly do you see?" show={ramp(local, 0.5, 1.0)} />
            <Bubble x={PX + 400} y={312} w={700} side="right" who="On site" text="It looks fine." tone={local > d7 * 0.68 ? 'dim' : 'plain'} tag="A conclusion. It tells you nothing." show={ramp(local, d7 * 0.46, d7 * 0.46 + 0.4)} />
            <Bubble x={PX + 400} y={534} w={700} side="right" who="On site" text="The display says: fan 2 fault." tone="ok" tag="A reading. You can use it." show={ramp(local, d7 * 0.7, d7 * 0.7 + 0.4)} />
          </>
        ) : (
          <>
            <Bubble x={PX} y={132} w={620} side="left" who="You" text="What does the display say?" show={ramp(local, 0.4, 0.9)} />
            <Bubble x={PX + 520} y={292} w={580} side="right" who="On site" text="Fan 2 fault." tone="ok" show={ramp(local, 1.6, 2.1)} />
            <Bubble x={PX} y={452} w={700} side="left" who="You, repeating it back" text="Fan 2 fault. Understood." show={ramp(local, 3.2, 3.7)} />
            <div style={{position: 'absolute', left: PX, top: 668, display: 'flex', alignItems: 'center', opacity: ramp(local, 4.8, 5.3)}}>
              <LogLine text="02:05  CRAH 3 display reads fan 2 fault" show={ramp(local, 4.8, 5.3)} />
              <TypicalTag text="example" />
            </div>
          </>
        )
      }
    />
  );
};
