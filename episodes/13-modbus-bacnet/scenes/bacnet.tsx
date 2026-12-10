// Episode 13, the BACnet scenes in 2D: an object and its properties, discovery, the same
// temperature read both ways, and the priority array with an override left behind.
import React from 'react';
import {Note, TypicalTag} from '../../../src/components/Callout';
import {Backdrop} from '../../../src/components/Cards';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {ObjectCard, Panel, RegisterTable} from '../../../src/components/controls/PointCards';
import {PriorityArray, type PrioritySlots, winningSlot} from '../../../src/components/controls/PriorityArray';
import {TrendChart} from '../../../src/components/controls/TrendChart';
import {FlowPath} from '../../../src/components/FlowPath';
import {clamp, easeInOut, easeOut, lerp, ramp, window_} from '../../../src/lib/ease';
import {theme, type} from '../../../src/theme';
import {OBJECT, OBJECT_LIST, OBJECT_PROPS, PROTO, STORY, TEMP_REGS} from '../content';
import {Heading} from './modbus';

// ---------- s13 to s16: objects, properties, discovery ----------
const NetDevice: React.FC<{x: number; y: number; id: number; said: number; kind: string}> = ({x, y, id, said, kind}) => (
  <>
    <div style={{position: 'absolute', left: x - 82, top: y, width: 164, padding: '9px 0 11px', borderRadius: 10, textAlign: 'center', background: theme.panel, border: `${said > 0.5 ? 2.5 : 1.5}px solid ${said > 0.5 ? PROTO.bacnet : theme.rule}`, boxSizing: 'border-box'}}>
      <div style={{font: `600 ${type.small}px/1.15 ${theme.fontHead}`, color: theme.ink}}>{kind}</div>
      <div style={{marginTop: 2, font: `500 22px/1.15 ${theme.fontBody}`, color: theme.mute}}>device {id}</div>
    </div>
    <div style={{position: 'absolute', left: x, top: y - 62, transform: `translate(-50%, ${(1 - said) * 10}px)`, opacity: said, padding: '4px 14px 6px', borderRadius: 99, background: PROTO.bacnet, color: '#0b1016', font: `700 24px ${theme.fontHead}`, whiteSpace: 'nowrap'}}>I-Am {id}</div>
  </>
);

export const BacnetObject: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const u = (id: string, f: number) => lerp(at(id), clock.end(id), f);
  // properties arrive as the narration names them
  const shown = 5 * ramp(t, u('s14', 0.3), u('s14', 0.98));
  const listShow = window_(t, at('s13') + 1.6, at('s15') - 0.1, 0.5, 0.3);
  const netShow = ramp(t, at('s15') - 0.1, at('s15') + 0.5);
  const PX = 1000;
  const PW = 840;
  const busY = 480;
  const toolX = PX + 220;
  const devX = [PX + 120, PX + 320, PX + 520, PX + 720];
  const tAsk = at('s15') + 0.7;
  const ripple = ramp(t, tAsk, tAsk + 1.3);
  const tIp = u('s16', 0.12);
  const tMstp = u('s16', 0.5);
  return (
    <Backdrop>
      <Heading name="BACnet" sub="every point is an object that describes itself" colour={PROTO.bacnet} show={ramp(t, 0.1, 0.5)} />
      <ObjectCard x={80} y={196} w={840} kind={OBJECT.kind} code={OBJECT.code} props={OBJECT_PROPS} shown={shown} colour={PROTO.bacnet} show={ramp(t, 0.3, 0.9)} footer="Ask for any property by name. The answer comes with its meaning." />
      {/* what one controller holds */}
      <Panel x={PX} y={196} w={PW} h={420} title="Inside one controller · one object per point" show={listShow}>
        <div style={{margin: '16px 22px 0'}}>
          {OBJECT_LIST.map((o, i) => (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, height: 60, padding: '0 14px', borderRadius: 9, marginBottom: 6, background: i === 0 ? 'rgba(126, 165, 255, 0.14)' : 'transparent', border: `1.5px solid ${i === 0 ? PROTO.bacnet : theme.rule}`, opacity: ramp(t, at('s13') + 1.9 + i * 0.25, at('s13') + 2.3 + i * 0.25)}}>
              <span style={{flex: 'none', width: 92, font: `700 ${type.label}px ${theme.fontHead}`, color: PROTO.bacnet}}>{o[0]}</span>
              <span style={{font: `500 ${type.small}px ${theme.fontBody}`, color: theme.ink}}>{o[1]}</span>
            </div>
          ))}
        </div>
      </Panel>
      {/* discovery, and the two ways it travels */}
      <Panel x={PX} y={196} w={PW} h={530} title="Who is on the network?" show={netShow} />
      <div style={{opacity: netShow}}>
        <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <FlowPath pts={[[PX + 60, busY], [devX[1] + 60, busY]]} c={PROTO.bacnet} t={t} size={7} spacing={40} speed={90} />
          <FlowPath pts={[[devX[1] + 60, busY], [PX + PW - 60, busY]]} c={theme.b} t={t} size={7} spacing={40} speed={60} />
          <line x1={toolX} y1={336} x2={toolX} y2={busY} stroke={theme.dead} strokeWidth={4} />
          {devX.map((x, i) => (
            <line key={i} x1={x} y1={busY} x2={x} y2={busY + 34} stroke={theme.dead} strokeWidth={4} />
          ))}
          {ripple > 0 && ripple < 1 ? <circle cx={toolX} cy={busY} r={20 + ripple * 520} fill="none" stroke={PROTO.bacnet} strokeWidth={5} opacity={1 - ripple} /> : null}
        </svg>
        <div style={{position: 'absolute', left: toolX - 140, top: 280, width: 280, padding: '10px 0 12px', borderRadius: 10, textAlign: 'center', background: 'rgba(28, 39, 51, 0.98)', border: `2.5px solid ${PROTO.bacnet}`, boxSizing: 'border-box', font: `600 ${type.small}px ${theme.fontHead}`, color: theme.ink}}>A technician's tool</div>
        <div style={{position: 'absolute', left: toolX + 164, top: 288, padding: '5px 16px 7px', borderRadius: 99, background: PROTO.bacnet, color: '#0b1016', font: `700 ${type.small}px ${theme.fontHead}`, opacity: window_(t, tAsk - 0.2, at('s16') + 0.3, 0.3, 0.4)}}>Who-Is?</div>
        {devX.map((x, i) => (
          <NetDevice key={i} x={x} y={busY + 34} id={2001 + i} kind={i === 1 ? 'Router' : 'Controller'} said={easeOut(ramp(t, tAsk + 1.0 + i * 0.45, tAsk + 1.4 + i * 0.45)) * (1 - ramp(t, at('s16') + 0.2, at('s16') + 0.6))} />
        ))}
        <div style={{position: 'absolute', left: PX + 40, top: 628, width: 380, opacity: ramp(t, tIp, tIp + 0.5), font: `600 ${type.small}px/1.15 ${theme.fontHead}`, color: PROTO.bacnet}}>
          BACnet/IP <span style={{color: theme.mute, fontWeight: 500}}>· the building network</span>
        </div>
        <div style={{position: 'absolute', left: PX + PW - 440, top: 628, width: 400, textAlign: 'right', opacity: ramp(t, tMstp, tMstp + 0.5), font: `600 ${type.small}px/1.15 ${theme.fontHead}`, color: theme.b}}>
          BACnet MS/TP <span style={{color: theme.mute, fontWeight: 500}}>· an RS-485 trunk</span>
        </div>
        <div style={{position: 'absolute', left: PX + 26, top: 676, width: PW - 52, font: `500 24px/1.25 ${theme.fontBody}`, color: theme.mute, opacity: ramp(t, tMstp + 0.6, tMstp + 1.2)}}>One common arrangement. A newer encrypted option also exists.</div>
      </div>
    </Backdrop>
  );
};

// ---------- s17: the same temperature, both ways ----------
export const BothWays: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const u = (f: number) => lerp(clock.at('s17'), clock.end('s17'), f);
  const mb = ramp(t, u(0.14), u(0.14) + 0.5);
  const bn = ramp(t, u(0.52), u(0.52) + 0.5);
  return (
    <Backdrop>
      <div style={{position: 'absolute', left: 80, top: 104, font: `700 ${type.h3}px ${theme.fontHead}`, color: theme.ink, opacity: ramp(t, 0.1, 0.5), display: 'flex', alignItems: 'center'}}>
        The same temperature, read both ways <TypicalTag text="example" />
      </div>
      <Panel x={80} y={190} w={860} h={520} title="Modbus hands you" colour={PROTO.modbus} tag="1" show={ramp(t, 0.2, 0.7)}>
        <div style={{margin: '14px 22px 0', display: 'flex', alignItems: 'baseline', gap: 20, opacity: mb}}>
          <span style={{font: `700 96px/1 "IBM Plex Mono", ui-monospace, monospace`, color: theme.scrt}}>680</span>
          <span style={{font: `500 ${type.small}px/1.2 ${theme.fontBody}`, color: theme.mute}}>and nothing else</span>
        </div>
      </Panel>
      <RegisterTable x={104} y={380} w={812} rows={TEMP_REGS} active={1} mapShow={ramp(t, u(0.3), u(0.3) + 0.6)} show={mb} rowH={56} title="Registers" />
      <Panel x={980} y={190} w={860} h={520} title="BACnet hands you" colour={PROTO.bacnet} tag="2" show={ramp(t, 0.2, 0.7)} />
      <ObjectCard x={1004} y={262} w={812} kind={OBJECT.kind} code={OBJECT.code} props={OBJECT_PROPS} shown={5 * ramp(t, u(0.56), u(0.9))} colour={PROTO.bacnet} show={bn} rowH={60} />
      <Note x={960} y={734} align="center" maxWidth={1300} tone="plain" text="Same sensor, same moment. One needs the map; the other carries its meaning with it." show={ramp(t, u(0.86), u(0.86) + 0.6)} />
    </Backdrop>
  );
};

// ---------- s18 to s24: the priority array, and an override left behind ----------
const Source: React.FC<{y: number; label: string; sub: string; colour: string; show: number}> = ({y, label, sub, colour, show}) => (
  <div style={{position: 'absolute', left: 200, top: y, width: 460, padding: '14px 22px 16px', borderRadius: 12, background: theme.panel, border: `2px solid ${colour}`, boxSizing: 'border-box', opacity: clamp(show), transform: `translateX(${(1 - clamp(show)) * -16}px)`}}>
    <div style={{font: `700 ${type.label + 2}px/1.15 ${theme.fontHead}`, color: theme.ink}}>{label}</div>
    <div style={{marginTop: 3, font: `500 ${type.small}px/1.2 ${theme.fontBody}`, color: colour}}>{sub}</div>
  </div>
);

export const Priority: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const u = (id: string, f: number) => lerp(at(id), clock.end(id), f);
  const intro = 1 - ramp(t, at('s19') - 0.4, at('s19'));
  const main = ramp(t, at('s19'), at('s19') + 0.5);
  // the moments of the story
  const tProg = u('s20', 0.3);
  const tOver = u('s21', 0.32);
  const tTyped = u('s22', 0.3);
  const tLater = u('s23', 0.3);
  const tRel = u('s24', 0.38);
  const slots: PrioritySlots = {};
  if (t >= tProg) slots[STORY.programSlot] = {value: `${t >= tLater ? STORY.later : STORY.program}%`, by: 'Control program', colour: PROTO.bacnet, k: ramp(t, tProg, tProg + 0.4)};
  if (t >= tOver) slots[STORY.operatorSlot] = {value: `${t >= tTyped ? STORY.typed : STORY.override}%`, by: t >= tTyped ? 'Operator · typed 60, never released' : 'Operator · override for a test', colour: theme.warn, k: Math.min(ramp(t, tOver, tOver + 0.4), 1 - ramp(t, tRel, tRel + 0.5))};
  const win = winningSlot(slots);
  // the command the valve gets, eased between the values the winning slot holds
  let cmd = 0;
  if (t >= tProg) cmd = STORY.program * easeInOut(ramp(t, tProg, tProg + 0.6));
  if (t >= tOver) cmd = lerp(STORY.program, STORY.override, easeInOut(ramp(t, tOver + 0.2, tOver + 1.0)));
  if (t >= tTyped) cmd = lerp(STORY.override, STORY.typed, easeInOut(ramp(t, tTyped + 0.1, tTyped + 0.9)));
  if (t >= tRel) cmd = lerp(STORY.typed, STORY.later, easeInOut(ramp(t, tRel + 0.3, tRel + 1.5)));
  // the trend runs 0 to 100 across the story, one stretch per segment
  const marks = [tProg, tOver, tTyped, tLater, tRel, clock.end('s24') + 0.4];
  const stops = [4, 22, 42, 62, 82, 100];
  let now = 0;
  for (let i = 0; i < marks.length - 1; i++) if (t >= marks[i]) now = lerp(stops[i], stops[i + 1], ramp(t, marks[i], marks[i + 1]));
  const prog = (x: number) => (x < stops[3] ? STORY.program : lerp(STORY.program, STORY.later, easeInOut(clamp((x - stops[3]) / 6))));
  const valve = (x: number) => {
    if (x < stops[1]) return STORY.program;
    if (x < stops[2]) return lerp(STORY.program, STORY.override, easeInOut(clamp((x - stops[1]) / 3)));
    if (x < stops[4]) return lerp(STORY.override, STORY.typed, easeInOut(clamp((x - stops[2]) / 3)));
    return lerp(STORY.typed, STORY.later, easeInOut(clamp((x - stops[4] - 1) / 5)));
  };
  const steps: Array<[number, string, 'a' | 'warn' | 'hot' | 'ok']> = [
    [tProg, 'The program writes at slot 16: 60%.', 'a'],
    [tOver, 'An override for a test lands in slot 8: 100%.', 'warn'],
    [tTyped, 'Typed 60 instead of releasing. Looks right; slot 8 is still held.', 'warn'],
    [tLater, 'Hours later the program asks for 85%. The valve stays at 60%.', 'hot'],
    [tRel, 'Relinquish: slot 8 empties and the program is back in control.', 'ok'],
  ];
  const RX = 900;
  const RW = 940;
  const stuck = t >= tLater && t < tRel;
  return (
    <Backdrop>
      {/* s18: three things that may all want the same valve */}
      <div style={{opacity: intro}}>
        <div style={{position: 'absolute', left: 80, top: 104, font: `700 ${type.h3}px ${theme.fontHead}`, color: theme.ink, opacity: ramp(t, 0.1, 0.5)}}>
          One valve <span style={{color: theme.mute, fontWeight: 500, fontSize: type.body}}>· several things that may want to command it</span>
        </div>
        <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          {[290, 470, 650].map((y, i) => (
            <FlowPath key={i} pts={[[660, y], [1000, y], [1180, 470], [1380, 470]]} c={[PROTO.bacnet, theme.warn, theme.hot][i]} t={t} size={8} spacing={44} speed={130} reveal={ramp(t, clock.at('s18') + 2.2 + i * 0.7, clock.at('s18') + 3.0 + i * 0.7)} />
          ))}
        </svg>
        <Source y={244} label="The control program" sub="holds the supply air on setpoint" colour={PROTO.bacnet} show={ramp(t, at('s18') + 2.0, at('s18') + 2.5)} />
        <Source y={424} label="An operator" sub="overrides it for a test" colour={theme.warn} show={ramp(t, at('s18') + 2.7, at('s18') + 3.2)} />
        <Source y={604} label="A safety system" sub="must be able to beat them both" colour={theme.hot} show={ramp(t, at('s18') + 3.4, at('s18') + 3.9)} />
        <div style={{position: 'absolute', left: 1380, top: 400, width: 440, padding: '20px 24px 22px', borderRadius: 14, background: theme.panel, border: `2px solid ${theme.rule}`, boxSizing: 'border-box', opacity: ramp(t, 0.4, 0.9)}}>
          <div style={{font: `700 ${type.h3 - 8}px/1.1 ${theme.fontHead}`, color: theme.ink}}>Chilled water valve</div>
          <div style={{marginTop: 6, font: `500 ${type.small}px/1.2 ${theme.fontBody}`, color: theme.mute}}>one command at a time</div>
        </div>
        <div style={{position: 'absolute', left: 1380, top: 600, font: `700 ${type.h3}px ${theme.fontHead}`, color: theme.warn, opacity: ramp(t, at('s18') + 4.4, at('s18') + 4.9)}}>Who wins?</div>
      </div>
      {/* s19 onwards: the array on the left, the output and its trend on the right */}
      <div style={{opacity: main}}>
        <PriorityArray x={80} y={100} w={760} slots={slots} relinquishDefault="set per point" title="Priority array" drawn={ramp(t, at('s19') + 0.2, at('s19') + 2.6)} ring={t >= tTyped && t < tRel ? STORY.operatorSlot : null} />
        <div style={{position: 'absolute', left: RX, top: 110, width: RW, height: 178, boxSizing: 'border-box', padding: '14px 24px 0', borderRadius: 14, background: 'rgba(11, 16, 22, 0.95)', border: `2px solid ${stuck ? theme.hot : theme.rule}`}}>
          <div style={{display: 'flex', alignItems: 'center', font: `600 ${type.small}px ${theme.fontHead}`, letterSpacing: '0.06em', textTransform: 'uppercase', color: theme.mute}}>
            Analog Output 1 · chilled water valve command <TypicalTag text="example" />
          </div>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 26, marginTop: 4}}>
            <span style={{font: `700 84px/1.05 ${theme.fontHead}`, color: win ? '#fff' : theme.dead, minWidth: 210}}>{win ? `${Math.round(cmd)}%` : '0%'}</span>
            <span style={{font: `600 ${type.label}px/1.2 ${theme.fontHead}`, color: win === STORY.operatorSlot ? theme.warn : win ? PROTO.bacnet : theme.mute}}>{win === STORY.operatorSlot ? 'In control: slot 8, the operator' : win ? 'In control: slot 16, the program' : 'Nothing written yet'}</span>
          </div>
          <div style={{position: 'absolute', left: 24, right: 24, bottom: 16, height: 12, borderRadius: 99, background: theme.dead}}>
            <div style={{width: `${clamp(cmd / 100) * 100}%`, height: '100%', borderRadius: 99, background: win === STORY.operatorSlot ? theme.warn : PROTO.bacnet}} />
          </div>
        </div>
        {steps.map(([a, text, tone], i) => (
          <Note key={i} x={RX} y={306} maxWidth={RW} tone={tone} text={text} show={window_(t, a, i + 1 < steps.length ? steps[i + 1][0] : clock.dur + 1, 0.35, 0.25)} />
        ))}
        <Note x={RX} y={306} maxWidth={RW} tone="plain" text="Slots 1, 2, 5, 6 and 8 are named by the standard. The rest are for sites to assign." show={window_(t, at('s19') + 2.4, tProg, 0.4, 0.25)} />
        <TrendChart
          x={RX}
          y={390}
          w={RW}
          h={420}
          from={0}
          to={100}
          now={now}
          show={ramp(t, tProg - 0.2, tProg + 0.4)}
          title="The valve command, and what the program is asking for"
          panes={[{min: 40, max: 110, ticks: [60, 85, 100], unit: '%'}]}
          series={[
            {label: 'Program asks for', colour: PROTO.bacnet, fn: prog, dash: '12 9', width: 4},
            {label: 'Valve command', colour: '#4ade80', fn: valve, width: 5},
          ]}
          marks={[
            {at: stops[1], label: 'override', colour: theme.warn},
            {at: stops[2], label: 'typed 60', colour: theme.warn},
            {at: stops[3], label: 'hours later', colour: theme.mute},
            {at: stops[4], label: 'relinquish', colour: theme.ok, row: 1},
          ]}
        />
      </div>
    </Backdrop>
  );
};
