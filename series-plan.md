# Series plan: Datacenter power and cooling

Fourteen episodes of 3 to 5 minutes, 1920x1080 at 30 fps, captions burned in, one voice, one
dark theme. Each episode goes with one day (or lesson) of the 14-day course and reuses the 3D
explorer's models, so the videos, the explorer and the course show the same equipment.

Status: episode 1 is built (silent animatic). Episodes 2 to 14 are outlines.

## How every episode is put together

Each episode keeps the same seven-part shape as the pilot, so the series feels like one thing
and each script is quick to write:

1. **Hook** (about 15 s). One consequence, shown on the model.
2. **The parts** (60 to 90 s). Cutaways, one callout per sentence.
3. **How it works** (45 to 60 s). Flow particles, or a one-line diagram.
4. **The sequence** (45 to 60 s). A timeline: what happens, in order, when it goes wrong or when it is operated.
5. **What a tech checks** (about 30 s). Checklist panel on the left, model on the right.
6. **One line for the interview** (about 10 s). Quote card.
7. **Recap** (about 35 s). Three questions, a pause to answer each, then the end card.

Script budget: 600 to 750 words. Rules carried over from the pilot: every number on screen is
labelled typical unless it is a definition; timer values and setpoints are site settings; one
operator's design is never shown as universal; no names, no company-specific claims.

Model ids below are the explorer's (`buildUnit(gl, id)`): `mv tx lv gen ats ups pdu rack ch chw
crah hall ct hx mon ctl`, plus the whole-site view (`siteShot`). State names in `code` are the
explorer's own named states, applied with `driveUnit(s, t, {states: [...]})`.

## The episodes

| # | Title | Track | Course | Main models |
|---|-------|-------|--------|-------------|
| 1 | From the utility to the rack | Power | Day 1 | site, tx, lv, ups, pdu, rack, ats, gen |
| 2 | The generator | Power | Day 3 (and day 4) | gen, ats, site |
| 3 | UPS and batteries | Power | Day 2 | ups, site |
| 4 | Switchgear, breakers and arc flash | Power | Day 5 | lv, mv, tx |
| 5 | PDUs, lugs and infrared scans | Power | Day 9 | pdu, rack, lv, mon |
| 6 | Chilled water and chillers | Cooling | Day 8 | ch, chw, hx, site |
| 7 | Cooling towers | Cooling | Day 7 | ct, hx, ch, site |
| 8 | CRAHs and containment | Cooling | Day 6 | crah, hall, site |
| 9 | Redundancy: N, N+1 and 2N | Ops | Day 10 | site, ups, gen, ch, rack |
| 10 | Maintenance and MOPs | Ops | Days 10 and 11 | ups, lv, ats |
| 11 | The 2 AM call | Ops | Day 12 | site, crah, ch, mon |
| 12 | Controls: layers and signals | Controls | Controls lessons "layers", "signals" | ctl, mon, crah |
| 13 | Modbus and BACnet | Controls | Controls lessons "modbus", "bacnet" | ctl, mon, pdu |
| 14 | Loops and the six faults | Controls | Controls lessons "pid", "faults" | crah, ctl, chw |

Days 13 and 14 of the course are mock interviews. No episode is tied to them; the recap cards
and the "one line" cards of all fourteen episodes are the revision set for those two days.

---

### 1. From the utility to the rack (Power, day 1) · built

- **Beats:** hook (utility fails, servers never notice) · the ten stops from utility feed to
  server power supplies · the transfer point, two common layouts · the outage on a timeline ·
  four checks (generator runs, transfer exercise, battery tests, infrared scans) · the line
  "everything downstream of the transfer point gets generator backup, and the UPS covers the gap".
- **Models:** site (with an added distribution switchboard), `tx`, `lv` (`lug`), `ups` (`batt`,
  `cell`), `pdu`, `rack` (`aloss`), `ats` (`sense`, `xfer`, `gen`), `gen` (`par`).
- **Files:** `episodes/01-utility-to-rack/`.

### 2. The generator (Power, day 3, with the transfer from day 4)

- **Hook:** ten seconds. That is roughly all the time a generator gets, and four things have
  to go right inside it.
- **Beats:**
  1. What it is: a diesel engine turning an alternator, in a weather enclosure.
  2. The parts on a cutaway: engine, alternator, radiator and fan, starting batteries and
     charger, block heater, fuel system and day tank, exhaust, controller, generator breaker.
  3. Why it is always warm and charged: block heater and battery charger run all year.
  4. The start, on a timeline: start signal, crank, fire, reach speed and voltage, breaker
     closes, transfer. Several generators: first one on the bus, the rest synchronise, then
     share load (`first`, `sync`, `par`).
  5. What stops it: no start (`nostart`), won't synchronise (`nosync`), fuel (`fuel`),
     overheating (`hot`), reverse power (`revp`).
  6. What a tech checks: battery and charger, block heater, fuel level and quality, coolant,
     monthly run under load, yearly load bank test.
  7. One line: "A generator that starts is not proven. A generator that carries load is."
- **Models:** `gen` (all states above), `ats` (`start`, `sense`), site for the wide shots.
- **New components:** none. The start sequence reuses `Timeline`; the synchronising beat needs
  a small 2D "two sine waves lining up" graphic (new, simple SVG).
- **Careful with:** start times and NFPA 110 figures are typical or code minimums, not every
  site's practice. Paralleling is one design; many sites have one generator per transfer switch.

### 3. UPS and batteries (Power, day 2)

- **Hook:** the UPS is the only thing between a flicker and a reboot, and it works by never
  switching.
- **Beats:**
  1. Double conversion: rectifier, DC bus, inverter. The load always runs from the inverter.
  2. The battery string on the DC bus; why one weak block limits the string (`cell`).
  3. Runtime: minutes, sized to cover the generator start with margin. Typical values only.
  4. Static bypass and maintenance bypass: what each is for, and what the load loses on
     bypass (`sbyp`, `mbyp`).
  5. A discharge on a timeline: input lost, on battery, generator power arrives, recharge.
  6. What goes wrong: thermal runaway (`runaway`), capacitors (`caps`), fans (`fan`),
     inverter fault to bypass (`inv`), overload (`ovl`).
  7. What a tech checks: block readings, room temperature, alarms and event log, capacitor
     and fan age, a planned transfer to bypass and back.
  8. One line: "On double conversion there is nothing to switch. On bypass there is nothing
     protecting the load."
- **Models:** `ups` (all states above), site with the explorer's "UPS fault to bypass" scenario.
- **Careful with:** battery chemistry (VRLA and lithium differ on runtime, life and failure
  modes); runtime and test intervals are typical.

### 4. Switchgear, breakers and arc flash (Power, day 5)

- **Hook:** a breaker is the one device on site designed to interrupt a fault. What that takes
  is why switchgear is built the way it is.
- **Beats:**
  1. A lineup on a cutaway: main breaker, horizontal bus, vertical bus, feeder breakers,
     cable lugs at the back, meters.
  2. Inside a breaker: contacts, arc chutes, trip unit, current sensors.
  3. Racking a breaker out (`rack`): connected, test, disconnected.
  4. Selective coordination: the nearest breaker upstream of a fault should trip, not the main
     (`notrip`, `nuis`).
  5. Arc flash (`arc`): what it is, why distance, time and energy matter, what the label on
     the gear tells you.
  6. Safe work in order, on a timeline: plan, de-energise, lock out and tag out, test for
     absence of voltage, then work.
  7. What a tech checks: infrared scans (`lug`), breaker maintenance records, trip settings
     against the coordination study, labels current.
  8. One line: "Test before touch. A breaker that says open has not proved the bus is dead."
- **Models:** `lv` (all states above), `mv` (`relay`, `stuck`), `tx` (`fault`) for where the
  fault energy comes from.
- **New components:** an arc-flash boundary graphic (2D, concentric distances) and a
  lockout/tagout step list (reuses the checklist panel).
- **Careful with:** this is safety content. State principles, not procedures; say that site
  procedures, the arc-flash label and qualified-person rules govern. No PPE category numbers
  presented as universal.

### 5. PDUs, lugs and infrared scans (Power, day 9)

- **Hook:** the last hundred feet of the power path has the most connections, and every one is
  a place to get hot.
- **Beats:**
  1. PDU on a cutaway: input breaker, transformer, output panels, branch monitoring.
  2. Three ways to the rack: PDU panels and whips, an RPP, busway and tap boxes.
  3. A and B to every rack; each side loaded so the other can carry it alone (the 40% and
     80% rule of thumb, labelled typical) (`ovl`, `imb`, rack `aloss`, `same`).
  4. Why connections heat: loose means resistance, resistance means heat (`tap`, `hot`, lv `lug`).
  5. An infrared scan, shown as a temperature picture of three phases with one hot.
  6. Branch circuit monitoring: what the EPMS sees and what it cannot.
  7. What a tech checks: scans under load, torque marks, panel schedules against labels
     (`label`), phase balance.
  8. One line: "Compare a connection with its twins on the other phases. The odd one out is
     the finding."
- **Models:** `pdu`, `rack`, `lv` (`lug`), `mon`; the explorer's "Hot lug on an infrared scan"
  scenario.
- **New components:** a false-colour "infrared view" material for the 3D shot (swap materials
  for a temperature ramp); a three-bar phase comparison.
- **Careful with:** output voltages differ by site (415/240 V and 208/120 V both common);
  temperature thresholds for action are site and standard specific.

### 6. Chilled water and chillers (Cooling, day 8)

- **Hook:** every watt a server uses becomes heat, and it leaves the building as warm water.
- **Beats:**
  1. The heat path in one shot of the site: server, air, CRAH coil, chilled water, chiller,
     condenser water, tower, sky.
  2. The chilled water loop: pumps, supply and return, typical temperatures (labelled typical).
  3. Inside a chiller on a cutaway: evaporator, compressor, condenser, expansion valve. Heat
     moves from one water loop to the other.
  4. Pumps and VFDs: flow follows load (`vfd`, `cav`).
  5. Free cooling through a plate heat exchanger when the weather allows (`part`, `summer`).
  6. A chiller trip on a timeline: trip, standby starts, loop temperature rises then recovers
     (`head`, `lowevap`, `surge`, `oil`).
  7. What a tech checks: approach temperatures, pump vibration and seals (`seal`, `bearing`),
     differential pressure, standby rotation.
  8. One line: "Chillers don't make cold. They move heat, and the tower gets rid of it."
- **Models:** `ch`, `chw`, `hx`, site with cooling flows; the explorer's "Chiller trip" scenario.
- **New components:** a temperature-labelled loop diagram (2D, built on `FlowPath` with colour
  by temperature); otherwise none.
- **Careful with:** air-cooled chillers, direct evaporative and liquid-to-chip sites exist; say
  this is the water-cooled chiller plant layout. Setpoints are site settings.

### 7. Cooling towers (Cooling, day 7)

- **Hook:** the tower is where the building's heat finally leaves, mostly by evaporating water.
- **Beats:**
  1. A cell on a cutaway: fan, fill, basin, drift eliminators, make-up, blowdown.
  2. Evaporation does the work: why wet-bulb temperature sets the limit.
  3. The condenser water loop between chiller and tower.
  4. Water treatment: scale, biological growth, cycles of concentration (`scale`, `bio`).
  5. Winter: freezing and basin heaters (`freeze`); summer: capacity margin.
  6. A fouling tower on a timeline: approach creeps up, chiller head pressure follows, trip
     (chiller `head`).
  7. What a tech checks: basin level and make-up (`makeup`), fan and gearbox (`fan`), water
     chemistry log, fill condition, Legionella controls.
  8. One line: "Watch the approach. A tower that is slowly losing shows it there first."
- **Models:** `ct`, `hx`, `ch`, site; the explorer's "Cooling tower fouling" scenario.
- **Careful with:** Legionella control is a regulated subject: say that a site water management
  plan governs. Dry coolers and adiabatic systems replace towers at many sites.

### 8. CRAHs and containment (Cooling, day 6)

- **Hook:** a server only cares about the air at its inlet. Everything in the hall exists to
  control that one number.
- **Beats:**
  1. CRAH on a cutaway: filters, coil, fans, control valve, sensors. CRAH against CRAC, in
     one sentence each.
  2. The air path in the hall: cold aisle, through the servers, hot aisle, back to the CRAH.
  3. Containment: why mixing is the enemy; blanking panels and doors (`door`, `hot`).
  4. What the CRAH controls: supply temperature with the valve, pressure or flow with the fans.
  5. A CRAH fan failure on a timeline: flow drops, neighbours speed up, inlet temperatures
     hold or don't (`fan`, `restart`).
  6. What goes wrong: clogged filters (`filter`), stuck valve (`valve`), bad sensor
     (`sensor`), leaks (`leak`), humidity (`humid`), pressure (`dp`).
  7. What a tech checks: filter differential pressure, valve stroke, sensor calibration, leak
     detection, containment gaps.
  8. One line: "Measure at the server inlet. That is the only temperature the load feels."
- **Models:** `crah`, `hall`, site; the explorer's "CRAH fan failure" scenario.
- **New components:** air flow uses the explorer's air-type flow particles (already supported).
- **Careful with:** raised floor and slab halls, fan walls, rear-door and liquid cooling all
  differ; inlet temperature ranges are typical (ASHRAE recommended range), setpoints are site
  settings.

### 9. Redundancy: N, N+1 and 2N (Ops, day 10)

- **Hook:** N is what the load needs. Everything after the N is what you can lose.
- **Beats:**
  1. N: count the units the load needs. Shown by lighting units on the site model.
  2. N+1: one spare, shared. Lose any one unit and nothing changes.
  3. 2N: two complete paths, A and B. Lose a whole path.
  4. Where each shows up on this site: UPS, generators, chillers, CRAHs, and A and B at the
     rack.
  5. The catch on a timeline: N+1 during maintenance is N. Take the spare out, then lose a unit.
  6. The other catch: redundancy only works if each side is loaded so the other can carry it.
  7. What a tech checks before taking anything out of service: what redundancy is left, and
     what the next failure would do.
  8. One line: "Before you take a unit out, say what the site is at now, and what it will be
     at when you are done."
- **Models:** site (states on whole systems), `ups`, `gen` (`par`), `ch`, `rack` (`aloss`).
- **New components:** a "unit counter" overlay (N needed, installed, available), a 2D diagram
  of the three schemes side by side.
- **Careful with:** tier and rating language. Describe the schemes; don't claim what a named
  standard certifies, and note distributed-redundant and block-redundant designs exist.

### 10. Maintenance and MOPs (Ops, days 10 and 11)

- **Hook:** most outages in a well-built site start with someone working on it. The MOP is
  how that work is made boring.
- **Beats:**
  1. The kinds of maintenance: preventive on a calendar, predictive from readings, corrective.
  2. What a MOP is: one job, written step by step, with who, when, and how to back out.
  3. The parts of a good one on a document mock-up: scope, risk, prerequisites, steps with
     expected readings, hold points, back-out, sign-off.
  4. A MOP in motion on a timeline: UPS to maintenance bypass and back (`sbyp`, `mbyp`), each
     step with its expected reading.
  5. Reviewing a MOP: what a reviewer looks for (single points of failure during the work,
     missing verification, vague steps, no stop condition).
  6. SOP and EOP in one sentence each, against the MOP.
  7. One line: "If a step has no expected result, it is not a step. It is a hope."
- **Models:** `ups` (`sbyp`, `mbyp`), `lv` (`rack`), `ats` (`byp`).
- **New components:** a document card (a page with numbered steps that tick as the model moves).
- **Careful with:** MOP formats and approval rules are operator specific. Show a generic
  structure and say so.

### 11. The 2 AM call (Ops, day 12)

- **Hook:** the phone rings. A high-temperature alarm in one hall. The first five minutes
  decide how the next five hours go.
- **Beats:**
  1. The first questions: what is alarming, is the load at risk, is anyone in danger.
  2. Stabilise before diagnosing: on the model, a CRAH down and its neighbours carrying it.
  3. Read the system in order, on a timeline: alarms, trends, then walk it. Don't trust one sensor.
  4. Escalate early, with facts: what, where, since when, what has been done.
  5. The EOP: follow the written emergency procedure; improvising comes last.
  6. After: timeline of events, root cause, what changes. Blameless, specific, dated.
  7. One line: "Stabilise, then diagnose, then fix. And write down the time at each step."
- **Models:** site with the explorer's scenarios (CRAH fan failure, chiller trip), `crah`
  (`fan`), `ch` (`head`), `mon` (`sensor`, `comms`).
- **New components:** an "alarm list" panel and a trend sparkline (2D), an incident timeline
  (reuses `Timeline`).
- **Careful with:** escalation paths and severity levels are operator specific. Keep it to
  principles.

### 12. Controls: layers and signals (Controls lessons "layers" and "signals")

- **Hook:** nothing in the plant moves unless a signal tells it to. Start with where signals
  come from.
- **Beats:**
  1. Three layers: field devices, controllers, supervisory (BMS and EPMS).
  2. Field layer on the CRAH cutaway: sensors and actuators, each wired to a controller point.
  3. Four kinds of point: analog in, analog out, digital in, digital out, one example each.
  4. A 4 to 20 mA signal: why it starts at 4, and what 0 mA tells you.
  5. A signal's journey on a timeline: sensor, controller, network, screen. Where it can go
     wrong at each hop (`loose`, `drift`, `comms`).
  6. What a controls tech checks: the reading at the device against the screen, point by point.
  7. One line: "When a screen and a meter disagree, walk the signal one hop at a time."
- **Models:** `ctl` (`comms`, `xfmr`, `loose`, `stuck`, `drift`), `mon`, `crah`.
- **New components:** a layered block diagram (2D, three bands with signal particles between
  them) and a 4 to 20 mA gauge.
- **Careful with:** vendor names and product specifics: none.

### 13. Modbus and BACnet (Controls lessons "modbus" and "bacnet")

- **Hook:** two protocols carry most of what a datacenter's controls say to each other. One
  is numbered boxes. The other is named objects.
- **Beats:**
  1. Modbus: a device is a table of numbered registers; a client asks, a server answers.
  2. Reading a register: address, raw number, scale factor, unit. The classic off-by-one and
     byte-order traps.
  3. Where Modbus lives: power meters, PDUs, UPS, generators (RS-485 and TCP).
  4. BACnet: objects with properties; present value, status flags, reliability.
  5. The priority array: who is commanding this output right now, and how an operator
     override sits above the program.
  6. The same temperature read both ways, side by side.
  7. What a controls tech checks: the register map or the object list against the device,
     overrides left in place, communication loss alarms.
  8. One line: "Modbus tells you a number. BACnet tells you what the number is. Check the
     map either way."
- **Models:** `ctl`, `mon` (`comms`, `hand`), `pdu` (meter).
- **New components:** a register table and an object/property card (2D), a 16-slot priority
  array graphic.
- **Careful with:** the lexicon already covers BACnet, Modbus, MS/TP, RS-485; test their
  pronunciation in the voice samples before recording.

### 14. Loops and the six faults (Controls lessons "pid" and "faults")

- **Hook:** a control loop does one thing forever: measure, compare, correct. Most controls
  problems are one of six ways that goes wrong.
- **Beats:**
  1. The loop on the CRAH: sensor, setpoint, controller, valve, coil, back to the sensor.
  2. P, I and D in one plain sentence each, with a moving trend line.
  3. A loop that hunts, one that is sluggish, one that is right: three trends.
  4. The six fingerprints from the course lesson, one tile each, each with its trend: stuck
     actuator (`stuck`, `valve`), drifted sensor (`drift`, `sensor`), comms loss (`comms`),
     override left in the priority array, Hand-Off-Auto left in Hand (`hand`), bad scaling.
  5. Troubleshooting order on a timeline: is it real, is it the sensor, is it the output, is
     it the logic.
  6. One line: "Prove the sensor, then the actuator, then the logic. In that order."
- **Models:** `crah` (`sensor`, `valve`), `ctl` (`stuck`, `drift`, `comms`), `mon` (`hand`),
  `chw` (`vfd`).
- **New components:** a live trend chart (2D line drawn from a function of time, so it stays
  deterministic).
- **Careful with:** the six are the course lesson's own ("Six fingerprints"); keep its wording
  and its confirm-it-by step for each when scripting.

## Production order and reuse

- Episodes 2 to 5 need almost no new components: the pilot's set covers them.
- Episodes 6 to 8 need the temperature-coloured loop diagram once; all three reuse it.
- Episodes 9 to 11 are mostly 2D with site-model inserts, so they render fastest.
- Episodes 12 to 14 need three small 2D components (layer diagram, register/object cards,
  trend chart) that all three share.

Per episode, expect: script and review, `npm run timings`, scenes, stills review, `npm run
tts`, render. Render time at the pilot's settings is about 0.2 to 0.4 seconds per frame for 3D
scenes, so 30 to 60 minutes for a five-minute episode.
