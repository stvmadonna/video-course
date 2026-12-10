// Episode 13, the Modbus scenes in 2D: a device as a table of registers with a client asking,
// the two ways the request travels, and one register read and decoded, with the three traps.
import React from 'react';
import {Note, TypicalTag} from '../../../src/components/Callout';
import {Backdrop} from '../../../src/components/Cards';
import type {SceneProps} from '../../../src/components/EpisodeShell';
import {Panel, RegisterTable} from '../../../src/components/controls/PointCards';
import {FlowPath} from '../../../src/components/FlowPath';
import {clamp, easeInOut, easeOut, lerp, ramp, window_} from '../../../src/lib/ease';
import {flow, theme, type} from '../../../src/theme';
import {PROTO, READ, READ_ROW, REGS, TRAPS} from '../content';

const mono = '"IBM Plex Mono", "DejaVu Sans Mono", ui-monospace, monospace';

export const Heading: React.FC<{name: string; sub: string; colour: string; show: number}> = ({name, sub, colour, show}) => (
  <div style={{position: 'absolute', left: 80, top: 104, font: `700 ${type.h3}px ${theme.fontHead}`, color: colour, opacity: clamp(show), whiteSpace: 'nowrap'}}>
    {name} <span style={{color: theme.mute, fontWeight: 500, fontSize: type.body}}>· {sub}</span>
  </div>
);

/** A message on its way along a wire: a pill that slides from x0 to x1. */
const Message: React.FC<{x0: number; x1: number; y: number; k: number; text: string; colour: string}> = ({x0, x1, y, k, text, colour}) => {
  if (k <= 0 || k >= 1) return null;
  const x = lerp(x0, x1, easeInOut(k));
  const fade = Math.min(1, k * 8, (1 - k) * 8);
  return <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', padding: '6px 18px 8px', borderRadius: 99, background: colour, color: '#0b1016', font: `700 ${type.label}px ${theme.fontHead}`, whiteSpace: 'nowrap', opacity: fade, boxShadow: '0 6px 20px rgba(0,0,0,.4)'}}>{text}</div>;
};

// ---------- s03 to s05: numbered boxes, a client and a server, and the map ----------
export const ModbusIdea: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const TX = 900;
  const TY = 250;
  const rowY = TY + 92 + READ_ROW * 58 + 29;
  // one request and reply every four seconds while the exchange is being described
  const since = t - (at('s04') + 0.5);
  const frozen = t >= at('s05');
  const c = frozen ? 3.9 : since < 0 ? -1 : since % 4;
  const req = ramp(c, 0, 1.1);
  const rep = ramp(c, 1.5, 2.6);
  const asked = since >= 0 && c >= 1.1;
  const got = since >= 0 && (c >= 2.6 || since >= 4);
  const wireY = rowY;
  const clientShow = ramp(t, at('s04') - 0.1, at('s04') + 0.5);
  return (
    <Backdrop>
      <Heading name="Modbus" sub="a device is a table of numbered boxes" colour={PROTO.modbus} show={ramp(t, 0.1, 0.5)} />
      <div style={{position: 'absolute', left: TX, top: TY - 46, font: `600 ${type.small}px ${theme.fontHead}`, letterSpacing: '0.08em', textTransform: 'uppercase', color: theme.mute, opacity: ramp(t, 0.3, 0.8)}}>Server · the device with the data</div>
      <RegisterTable x={TX} y={TY} w={940} rows={REGS} active={asked ? READ_ROW : null} filled={ramp(t, 0.9, 3.4) * REGS.length} mapShow={ramp(t, at('s05') + 1.6, at('s05') + 2.4)} show={ramp(t, 0.3, 0.8)} />
      {/* the client, and the pair of wires to the server */}
      <div style={{opacity: clientShow}}>
        <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <FlowPath pts={[[520, wireY - 34], [TX, wireY - 34]]} c={PROTO.modbus} t={t} size={7} spacing={40} speed={110} on={since >= 0 && c < 1.1} still={!(since >= 0 && c < 1.1)} />
          <FlowPath pts={[[TX, wireY + 34], [520, wireY + 34]]} c={flow.sig} t={t} size={7} spacing={40} speed={110} on={since >= 0 && c >= 1.5 && c < 2.6} still={!(since >= 0 && c >= 1.5 && c < 2.6)} />
        </svg>
        <Panel x={80} y={TY - 6} w={440} h={300} title="Client · the system that asks" colour={PROTO.modbus}>
          <div style={{margin: '22px 22px 0', padding: '14px 18px 16px', borderRadius: 10, background: theme.scr, border: `1.5px solid ${theme.rule}`}}>
            <div style={{font: `500 24px ${theme.fontBody}`, color: theme.mute}}>Register {READ.address}</div>
            <div style={{marginTop: 4, font: `700 46px/1.1 ${mono}`, color: got ? theme.scrt : theme.dead}}>{got ? READ.raw : '· · · ·'}</div>
          </div>
          <div style={{margin: '14px 22px 0', font: `500 24px/1.25 ${theme.fontBody}`, color: theme.mute}}>Asks one device at a time, by register number.</div>
        </Panel>
        <Message x0={636} x1={TX - 116} y={wireY - 34} k={since >= 0 && !frozen ? req : 0} text={`Register ${READ.address}?`} colour={PROTO.modbus} />
        <Message x0={TX - 70} x1={590} y={wireY + 34} k={since >= 0 && !frozen ? rep : 0} text={String(READ.raw)} colour="#4ade80" />
      </div>
      <Note x={80} y={640} maxWidth={760} tone="b" text="A server never speaks unless it is asked." show={window_(t, at('s04') + 2.4, at('s05') + 0.2)} />
      <Note x={80} y={640} maxWidth={760} tone="warn" text="On the wire: no names, no units, no data types. Only numbers." show={ramp(t, at('s05') + 0.3, at('s05') + 0.9)} />
      <Note x={80} y={742} maxWidth={760} tone="plain" text="Example addresses and values." show={ramp(t, at('s05') + 2.6, at('s05') + 3.2)} />
    </Backdrop>
  );
};

// ---------- s07: the two ways it travels ----------
const Dev: React.FC<{x: number; y: number; label: string; sub?: string; lit?: boolean; colour?: string; w?: number}> = ({x, y, label, sub, lit = false, colour = PROTO.modbus, w = 170}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, padding: '9px 0 11px', borderRadius: 10, textAlign: 'center', background: lit ? 'rgba(28, 39, 51, 0.98)' : theme.panel, border: `${lit ? 3 : 1.5}px solid ${lit ? colour : theme.rule}`, boxSizing: 'border-box'}}>
    <div style={{font: `600 ${type.small}px/1.15 ${theme.fontHead}`, color: theme.ink}}>{label}</div>
    {sub ? <div style={{marginTop: 2, font: `500 22px/1.15 ${theme.fontBody}`, color: lit ? colour : theme.mute}}>{sub}</div> : null}
  </div>
);

export const Carry: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const u = (f: number) => lerp(clock.at('s07'), clock.end('s07'), f);
  const left = ramp(t, u(0.08), u(0.08) + 0.6);
  const right = ramp(t, u(0.55), u(0.55) + 0.6);
  // the client polls address 1, 2, 3 in turn
  const poll = t < u(0.12) ? -1 : Math.floor(((t - u(0.12)) / 1.3) % 3);
  const LX = 80;
  const RX = 990;
  const PW = 850;
  const PY = 190;
  const busY = PY + 200;
  const swY = PY + 196;
  const devX = [LX + 330, LX + 530, LX + 730];
  const swX = RX + PW / 2;
  const netDev = [RX + 150, RX + PW / 2, RX + PW - 150];
  return (
    <Backdrop>
      <Heading name="Modbus" sub="the same request, carried two ways" colour={PROTO.modbus} show={ramp(t, 0.1, 0.5)} />
      <Panel x={LX} y={PY} w={PW} h={470} title="On RS-485 · Modbus RTU" show={left} />
      <div style={{opacity: left}}>
        <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <FlowPath pts={[[LX + 210, busY], [devX[2], busY]]} c={PROTO.modbus} t={t} size={8} spacing={42} speed={130} reveal={ramp(t, u(0.1), u(0.1) + 0.8)} />
          {devX.map((x, i) => (
            <line key={i} x1={x} y1={busY} x2={x} y2={busY + 56} stroke={poll === i ? PROTO.modbus : theme.dead} strokeWidth={poll === i ? 6 : 4} />
          ))}
        </svg>
        <Dev x={LX + 120} y={busY - 40} label="Client" sub="polls in turn" lit />
        {devX.map((x, i) => (
          <Dev key={i} x={x} y={busY + 56} label={['Meter', 'Meter', 'UPS'][i]} sub={`address ${i + 1}`} lit={poll === i} />
        ))}
        <div style={{position: 'absolute', left: LX + 26, top: PY + 388, width: PW - 52, font: `500 ${type.small}px/1.25 ${theme.fontBody}`, color: theme.mute}}>One twisted pair, chained from device to device. Every device has its own address.</div>
      </div>
      <Panel x={RX} y={PY} w={PW} h={470} title="On the network · Modbus TCP" show={right} />
      <div style={{opacity: right}}>
        <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
          <FlowPath pts={[[swX, PY + 128], [swX, swY]]} c={PROTO.modbus} t={t} size={8} spacing={34} speed={110} />
          {netDev.map((x, i) => (
            <FlowPath key={i} pts={[[swX, swY + 52], [x, swY + 116]]} c={PROTO.modbus} t={t} size={7} spacing={38} speed={110} reveal={ramp(t, u(0.6) + i * 0.15, u(0.6) + 0.6 + i * 0.15)} />
          ))}
        </svg>
        <Dev x={swX} y={PY + 70} label="Client" lit />
        <Dev x={swX} y={swY} label="Network switch" w={240} colour={theme.a} />
        {netDev.map((x, i) => (
          <Dev key={i} x={x} y={swY + 116} label={['Meter', 'Generator', 'Gateway'][i]} sub={i === 2 ? 'to an RS-485 chain' : undefined} w={i === 2 ? 250 : 170} />
        ))}
        <div style={{position: 'absolute', left: RX + 26, top: PY + 420, width: PW - 52, font: `500 ${type.small}px/1.25 ${theme.fontBody}`, color: theme.mute}}>The same question and answer, inside a network connection.</div>
      </div>
      <Note x={960} y={700} align="center" maxWidth={1500} tone="plain" text="Example devices. Which carries what is in the site's network drawings." show={ramp(t, u(0.78), u(0.78) + 0.6)} />
    </Backdrop>
  );
};

// ---------- s08 to s12: read one register, then the three traps ----------
const TrapCard: React.FC<{y: number; n: number; title: string; good: string[]; bad: string[]; show: number; active: boolean}> = ({y, n, title, good, bad, show, active}) => {
  const s = easeOut(clamp(show));
  if (s <= 0) return null;
  const line = (items: string[], colour: string, mark: string) => (
    <div style={{display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 6, font: `500 ${type.small}px/1.2 ${theme.fontBody}`, color: theme.ink, whiteSpace: 'nowrap'}}>
      <span style={{flex: 'none', width: 26, font: `700 ${type.small}px ${theme.fontHead}`, color: colour}}>{mark}</span>
      <span style={{color: theme.mute}}>{items[0]}</span>
      <span style={{font: `700 ${type.small + 2}px ${theme.fontHead}`, color: colour}}>{items[1]}</span>
    </div>
  );
  return (
    <div style={{position: 'absolute', left: 1080, top: y, width: 760, height: 172, boxSizing: 'border-box', padding: '12px 22px 0', borderRadius: 14, background: active ? 'rgba(28, 39, 51, 0.97)' : 'rgba(17, 24, 32, 0.9)', border: `${active ? 2.5 : 1.5}px solid ${active ? theme.warn : theme.rule}`, opacity: s * (active ? 1 : 0.72), transform: `translateY(${(1 - s) * 14}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, font: `700 ${type.label + 2}px ${theme.fontHead}`, color: theme.ink}}>
        <span style={{flex: 'none', width: 44, height: 44, borderRadius: 99, background: theme.warn, color: '#0b1016', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', font: `700 26px ${theme.fontHead}`}}>{n}</span>
        {title}
      </div>
      {line(good, '#4ade80', '✓')}
      {line(bad, theme.hot, '✗')}
    </div>
  );
};

export const Reading: React.FC<SceneProps> = ({clock}) => {
  const t = clock.t;
  const at = clock.at;
  const u = (id: string, f: number) => lerp(at(id), clock.end(id), f);
  const traps = t >= at('s10') - 0.2;
  let cur = -1;
  TRAPS.forEach((tr, i) => {
    if (t >= at(tr.seg)) cur = i;
  });
  // the ring: on the register being read, then on the rows each trap is about. For the first
  // trap it starts on the right row and slips to the neighbour.
  const slip = easeInOut(ramp(t, u('s10', 0.72), u('s10', 0.72) + 0.5));
  const row = cur < 0 ? READ_ROW : cur === 0 ? READ_ROW + slip : TRAPS[cur].row;
  const span = cur < 0 ? 1 : TRAPS[cur].span;
  const ringOn = t >= at('s08') + 1.2;
  const dec = 1 - ramp(t, at('s10') - 0.5, at('s10') - 0.1);
  const step = (a: number) => easeOut(ramp(t, a, a + 0.45));
  const tScale = u('s09', 0.08);
  const tVal = u('s09', 0.36);
  const tMiss = u('s09', 0.72);
  const big = (text: string, colour: string, k: number, strike = false) => (
    <div style={{opacity: k, transform: `translateY(${(1 - k) * 12}px)`, font: `700 84px/1 ${mono}`, color: colour, textDecoration: strike ? 'line-through' : 'none', textDecorationThickness: 6}}>{text}</div>
  );
  return (
    <Backdrop>
      <Heading name="Modbus" sub={traps ? 'three classic traps' : 'reading one register'} colour={PROTO.modbus} show={ramp(t, 0.1, 0.5)} />
      <RegisterTable x={80} y={196} w={940} rows={REGS} active={ringOn ? row : null} activeSpan={span} mapShow={1} show={ramp(t, 0.2, 0.7)} accent={cur === 0 && slip > 0.5 ? theme.hot : theme.warn} />
      {/* the decode, top to bottom: raw number, scale, value */}
      <div style={{position: 'absolute', left: 1080, top: 196, width: 760, opacity: dec}}>
        <div style={{font: `600 ${type.small}px ${theme.fontHead}`, letterSpacing: '0.08em', textTransform: 'uppercase', color: theme.mute, opacity: step(at('s08') + 1.4)}}>The device answers</div>
        <div style={{marginTop: 8}}>{big(String(READ.raw), theme.scrt, step(at('s08') + 1.6))}</div>
        <div style={{marginTop: 26, font: `600 ${type.small}px ${theme.fontHead}`, letterSpacing: '0.08em', textTransform: 'uppercase', color: theme.mute, opacity: step(tScale)}}>The map says · voltage, in tenths of a volt</div>
        <div style={{marginTop: 8, font: `700 60px/1 ${mono}`, color: theme.warn, opacity: step(tScale)}}>{READ.scale}</div>
        <div style={{marginTop: 26, display: 'flex', alignItems: 'center', font: `600 ${type.small}px ${theme.fontHead}`, letterSpacing: '0.08em', textTransform: 'uppercase', color: theme.mute, opacity: step(tVal)}}>
          So the value is <TypicalTag text="example" />
        </div>
        <div style={{marginTop: 8}}>{big(READ.value, '#fff', step(tVal))}</div>
        <div style={{marginTop: 30, display: 'flex', alignItems: 'baseline', gap: 22, opacity: step(tMiss)}}>
          <span style={{font: `600 ${type.label}px ${theme.fontHead}`, color: theme.hot}}>Miss the scale:</span>
          <span style={{font: `700 54px/1 ${mono}`, color: theme.hot, textDecoration: 'line-through', textDecorationThickness: 5}}>{READ.wrong}</span>
        </div>
      </div>
      {TRAPS.map((tr, i) => (
        <TrapCard key={i} y={196 + i * 186} n={i + 1} title={tr.title} good={tr.good} bad={tr.bad} show={ramp(t, at(tr.seg) - 0.1, at(tr.seg) + 0.4)} active={cur === i} />
      ))}
      <Note x={80} y={672} maxWidth={940} tone="plain" text="An example device. The real addresses and scales are in its register map." show={ramp(t, at('s08') + 2.2, at('s08') + 2.8)} />
    </Backdrop>
  );
};
