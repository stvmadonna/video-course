---
id: 12-controls-layers-signals
episode: 12
title: Controls: layers and signals
track: Controls
courseDay: 3 and day 4
next: Modbus and BACnet
titleCard: 4
endCard: 3.5
gap: 0.2
---

# Episode 12: Controls: layers and signals

Narration script. Each numbered item is one segment: one or two sentences, read as one voice
clip. The `Visuals` line says what the segment drives on screen. `Pause` adds silence after the
clip, in seconds. Keep the numbering continuous: the composition refers to segments as s01, s02
and so on, and `npm run timings` / `npm run tts` read this file.

Goes with the controls lessons "The three layers" (course day 3) and "Field devices and signals"
(course day 4). Accuracy rules for this episode: the panel shown is one common arrangement, not
every site's; signal types, control voltage and fail positions are design choices; every number
on screen is an example or a typical value and says so; no maker or product is named.

## Hook

1. Nothing in the plant moves unless a signal tells it to. A valve opens because something measured, and something decided.
   - Visuals: controls panel model, whole view: an air handler section with its panel on the wall. Green readings run from the duct sensor to the panel; blue commands run out to the valve actuator and the fan drive. Callouts "Something measured", "Something decided", "Something moved".
2. So before protocols and loops, start with where signals come from, and how they reach a screen.
   - Visuals: camera pushes in on the panel and its door fades to a cutaway. The network cable leaving the top is labelled "To the screen".
   - Pause: 0.4

## Three layers

3. Every control system in the building has the same shape: three layers.
   - Visuals: layer diagram, three bands drawing in from the bottom: field devices, controllers, supervisory.
4. At the bottom, field devices. Sensors measure, and actuators move things. They decide nothing.
   - Visuals: bottom band lit: temperature sensor, pressure sensor, valve actuator, fan drive. Wires rise from each to the band above.
5. In the middle, controllers: small industrial computers beside the equipment. Each reads its sensors, runs its program, and drives its outputs.
   - Visuals: middle band lit: two controllers. Green readings arrive from below, blue commands go back down.
6. At the top, supervisory systems, where people look: screens, alarms and trends.
   - Visuals: top band lit: BMS and EPMS servers and the operator's screen, joined to the controllers by a network.
7. The BMS, the building management system, watches and commands the mechanical plant. The EPMS, the electrical power monitoring system, mostly watches the power path.
   - Visuals: BMS block ringed, with commands going down as well as readings coming up; then the EPMS block ringed, readings up only.
8. The rule that matters most: control lives low, visibility lives high.
   - Visuals: banner "Control lives low. Visibility lives high." Bracket "control" on the lower two bands, "visibility" on the top band.
9. If the server or the network dies, a well-designed controller keeps running its loop. You lose sight, alarms and remote commands, not control.
   - Visuals: BMS and EPMS model: the network switch fails, the screens go stale, and the readings to the server stop. The sensor still reports to the controller and the controller still commands the valve. Callouts "Screens: values frozen", "Controller: still in control".
   - Pause: 0.3
10. Here is the field layer on a CRAH, a computer room air handler. Sensors in the air, an actuator on the chilled water valve, and fans with speed control.
    - Visuals: CRAH cutaway. Callouts "Air temperature sensors", "Valve actuator", "Fans with speed control".
11. Each one is wired to a point on a controller. There are four kinds of point.
    - Visuals: callout "Controller" on the same cutaway; green and blue lines join the three devices to it.
12. An analog input is a value that varies, coming in: supply air temperature. An analog output is a varying command going out: valve position.
    - Visuals: four point cards; AI and AO light in turn, each with a direction arrow and its example.
13. A binary input is an on or off status coming in: fan running. A binary output is a start or stop command going out.
    - Visuals: BI and BO cards light in turn. Small note "PLC documents say digital: DI and DO".
14. In a controls panel, each point is a pair of terminals on an input or output module.
    - Visuals: controls panel cutaway, close on the inside. Callouts "Controller", "Input and output modules", "Terminal blocks".
15. This is one common arrangement. Many units ship with a controller built in, and some plants use PLCs, programmable logic controllers.
    - Visuals: same shot. Callouts "24 volt transformer" and "Network switch". Note "One common arrangement. The site's drawings are the authority."
    - Pause: 0.4

## The signal

16. How does a temperature travel down a wire? Often as a current: the 4 to 20 mA signal.
    - Visuals: gauge draws in: a current scale from 0 to 22 mA with the 4 to 20 band green. A transmitter, a loop of wire and a controller input above it, with particles going round the loop.
17. The transmitter sets the current in a loop of wire. 4 mA means the bottom of its range, and 20 mA the top.
    - Visuals: the range scale appears under the current scale: an example transmitter, 0 to 100 degrees. The marker moves from 4 to 20 and settles at 12: read-outs "12.0 mA", "50% of span", "50 degrees". Tag "Example".
18. Current is the same all the way round a loop, so long cables and electrical noise barely change it.
    - Visuals: the loop of wire stretches longer; the read-outs do not change. Note "Same current everywhere in the loop".
19. And why start at 4, not zero? So that zero can only mean a fault: a broken wire or a dead transmitter.
    - Visuals: the wire breaks; the marker falls into the red zone below 4. Read-outs turn red: "0.0 mA", "Fault". Note "Below about 3.6 mA: fault (typical threshold)".
20. That is called a live zero. The other common signal, zero to ten volts, cannot tell zero percent from a wire that fell off.
    - Visuals: label "Live zero" on the gap between 0 and 4. A second, small scale "0 to 10 V": its zero marked "0%, or a broken wire?".
21. The controller scales the current onto the sensor's range. Set that range wrong, and a healthy signal becomes a wrong number.
    - Visuals: wire mended, marker back at 12 mA. The range under it changes to 0 to 150: the controller now shows 75 degrees for the same current. Note "Signal healthy. Number wrong."
    - Pause: 0.4

## The journey

22. Now follow one reading from the duct to the screen. Four hops, and each can go wrong.
    - Visuals: controls panel model with a four-stop strip under the chapter bar: sensor, wire and terminal, controller and input, network to the screen. A badge rides the green reading along its path.
23. Hop one, the sensor. If it drifts, every hop after it faithfully carries the wrong number.
    - Visuals: sensor glows amber (state drift). Small trend: the screen's reading sits on setpoint while a handheld meter beside the sensor reads lower. Example values.
24. Hop two, the wire and its terminal. A loose terminal makes the reading jump or drop out, and the valve hunts.
    - Visuals: camera moves to the terminal blocks; one terminal flags and its wire flickers red (state loose). Trend: the reading drops out and comes back.
25. Hop three, the controller and its input. If the panel's small transformer or its fuse fails, every point goes offline at once.
    - Visuals: callout on the input modules "Range and sensor type are set here". Then the transformer fails (state xfmr): controller and modules go dark, all flows stop. Callout "Valve goes to its fail position: a design choice".
26. Hop four, the network to the server and the screen. Lose it and the values on screen freeze, while the controller carries on.
    - Visuals: back to normal, then the network switch fails (state comms): the flows on the network cable stop, the sensor and valve flows keep running. Trend: the screen's line goes perfectly flat.
    - Pause: 0.4

## What a tech checks

27. So what does a controls technician check? The same path, one point at a time.
    - Visuals: four tiles: device against screen, command against feedback, terminals, the points list.
28. The reading at the device against the screen, with a calibrated meter beside the sensor.
    - Visuals: panel model, the duct sensor amber. Read-outs "Screen 68" and "Meter 64", marked as example values.
29. Command against feedback: what the controller asked for, and what the valve actually did.
    - Visuals: valve actuator glows (state stuck): the command flow races, the feedback flow is red. Read-outs "Command 100%", "Feedback 35%".
30. Terminals tight, and labelled to match the wiring diagram. Inside a live panel, site procedures and qualified-person rules govern.
    - Visuals: close on the terminal blocks. Note "Work inside a panel: site procedure and qualified people only."
31. And the points list: every point, its type, its range and where it lands. Ask for it first.
    - Visuals: a points list table: name, type, range, terminal. Rows tick as they are checked.
    - Pause: 0.4

## The one line

32. One line to keep for an interview.
    - Visuals: the four-hop strip returns, all four stops lit.
33. When a screen and a meter disagree, walk the signal one hop at a time.
    - Visuals: quote card. A marker walks the strip from the screen back to the sensor.
    - Pause: 0.6

## Recap

34. Three questions. One: the BMS server goes down. What happens to the cooling?
    - Visuals: recap card, question 1 of 3.
    - Pause: 1.6
35. It should keep running. Control lives in the controllers. You lose sight, alarms and remote commands.
    - Visuals: answer 1 revealed.
36. Two: why does 4 to 20 mA start at 4?
    - Visuals: question 2 of 3.
    - Pause: 1.6
37. So that zero can only mean a fault: a broken wire or a dead transmitter.
    - Visuals: answer 2 revealed.
38. Three: the command says 100 percent and the feedback says 35. What does that tell you?
    - Visuals: question 3 of 3.
    - Pause: 1.6
39. The valve did not obey. Look at the actuator before the program.
    - Visuals: answer 3 revealed.
    - Pause: 0.5
40. Next time: Modbus and BACnet, the two languages that carry these points to the screen.
    - Visuals: end card. "Next: Modbus and BACnet."
