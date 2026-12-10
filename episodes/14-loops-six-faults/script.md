---
id: 14-loops-six-faults
episode: 14
title: Loops and the six faults
track: Controls
courseDay: 6 and day 10
titleCard: 4
endCard: 6
gap: 0.2
---

# Episode 14: Loops and the six faults

Narration script. Each numbered item is one segment: one or two sentences, read as one voice
clip. The `Visuals` line says what the segment drives on screen. `Pause` adds silence after the
clip, in seconds. Keep the numbering continuous: the composition refers to segments as s01, s02
and so on, and `npm run timings` / `npm run tts` read this file.

Goes with the controls lessons "A control loop, and the CRAH's sequence" (course day 6) and
"Troubleshooting: six patterns" (course day 10). This is the last episode, so there is no `next`
in the front matter: the closing scene ends the series instead of naming a next episode.

Accuracy rules for this episode: the six faults are the course lesson's own "Six fingerprints".
Each one's "what the trend shows" and "confirm it by" text is shown on screen in the lesson's
wording, and the narration follows it. The loop shown (valve holding supply air temperature) is
one common arrangement, and the script says some sites control on return air. Setpoints, the
readings and every percentage on screen are examples and say so. Leaving the derivative part off
is typical, not a rule. The trends are drawn to show a shape, not to size anything. Tests on live
equipment are named as principles; the site's procedure governs. No maker or product is named.

## Hook

1. A control loop does one thing, forever. It measures, it compares, and it corrects.
   - Visuals: CRAH model in cutaway on the left. On the right a ring of three words, Measure, Compare, Correct, with a marker going round it; each word lights as it is spoken.
2. Most controls problems are one of six ways that goes wrong. Each leaves its own fingerprint on a trend.
   - Visuals: the ring gives way to six small trend tiles, numbered one to six, each with a different shape of line.
   - Pause: 0.4

## The loop

3. Here is one loop, on a CRAH, a computer room air handler. A sensor measures the air it supplies to the hall.
   - Visuals: CRAH cutaway, full frame. Strip across the top: Measure, Compare, Decide, Act. Callout on the supply air sensor with an example reading.
4. The controller compares that reading with the setpoint. The difference is called the error.
   - Visuals: a green line runs from the sensor to the controller. Callout on the controller: setpoint, reading and error, as example values. Note that a setpoint is a site setting.
5. It turns the error into an output, from zero to a hundred percent, and the output moves the chilled water valve.
   - Visuals: a blue line runs from the controller to the valve actuator. Callout on the actuator: the output rising.
6. More water through the coil cools the air, the sensor sees it, and round it goes. Some sites control on return air instead.
   - Visuals: callout on the coil. The strip at the top goes round again from Measure. Note: one common arrangement; some sites control the valve on return air.
   - Pause: 0.4

## P, I and D

7. The arithmetic inside is called PID, after its three parts.
   - Visuals: three cards, P, I and D, beside an empty trend chart with a setpoint line: supply air temperature above, output to the valve below.
8. P, proportional, pushes in proportion to the error right now. Alone, it settles a little off target.
   - Visuals: the P card lights. The pen draws a load rising; the temperature settles above the setpoint and stays there.
9. I, integral, adds up the error over time, and keeps pushing until it is gone.
   - Visuals: the I card lights. The pen draws again with I added: the temperature comes back to the setpoint. The first run stays as a faint line.
10. D, derivative, reacts to how fast the error is changing. It amplifies sensor noise, so most heating and cooling loops leave it off.
    - Visuals: the D card lights. The pen draws again with D on a noisy sensor: the output chatters. Tag "typical" on leaving it off.
11. On a trend, a loop that hunts swings up and down and never settles. Too much gain, or a sticking valve.
    - Visuals: three trend charts side by side. The first, "Hunting", draws: temperature and output swing and do not settle.
12. A sluggish loop takes many minutes to come back after a change. Its gains are too low.
    - Visuals: the second chart, "Sluggish", draws: a slow drift back toward the setpoint.
13. A well tuned loop takes one bump and settles. Trend three things together: the setpoint, the measured value and the output.
    - Visuals: the third chart, "Well tuned", draws: one bump, then flat. Note across the bottom: trend the setpoint, the measured value and the output together; tuning is one value at a time, old values written down.
    - Pause: 0.4

## Six fingerprints

14. Now the six faults, and the fingerprint each one leaves.
    - Visuals: heading "Six fingerprints" and the six trend tiles, now named, in a grid.
15. One, a stuck actuator. The command moves. The feedback and the process do not.
    - Visuals: fault tile 1. Window on the controls panel with the valve actuator stuck. Trend: the command climbs; the feedback and the temperature stay flat. Card with the lesson's wording.
16. Confirm it: stroke the valve from zero to a hundred percent and watch it. Check its power, its linkage and its manual release.
    - Visuals: the "Confirm it by" card, in the lesson's wording. Callouts for command and feedback on the model. Note: on a live unit, by the site's procedure.
17. Two, a drifted sensor. The loop looks perfect: the reading sits on setpoint. But the hall disagrees, and the valve sits somewhere unusual.
    - Visuals: fault tile 2. Controls panel with the drifted sensor. Trend: the reading flat on the setpoint, a reference line walking away from it, the valve creeping open.
18. Confirm it with a calibrated reference beside the sensor.
    - Visuals: the "Confirm it by" card. Callouts: the screen's value and the reference's value, as examples.
19. Three, communication loss. Every point from one controller goes perfectly flat at the same moment. Other controllers keep moving.
    - Visuals: fault tile 3. Controls panel with its network link lost. Trend: three lines from one controller go flat together; another controller's lines keep moving.
20. Confirm it by the last update time, the controller's heartbeat, the network path and power to the panel.
    - Visuals: the "Confirm it by" card. Callout: the controller is probably still in control.
21. Four, an override left in the priority array. The program's output and the command disagree. The feedback follows the command.
    - Visuals: fault tile 4. A priority array with slot 8 holding a value above the program's slot. Trend: the program asks for more; the command and the feedback stay where the override put them.
22. Confirm it by reading the priority array.
    - Visuals: the "Confirm it by" card. Slot 8 is ringed.
23. Five, a Hand-Off-Auto switch left in Hand. Speed command and speed feedback disagree, and the feedback is a fixed value. The loop quietly compensates.
    - Visuals: fault tile 5. BMS room model, at the pump starter with its switch in Hand. Trend: the speed command wanders down; the speed feedback is a ruler-straight line; the temperature still looks fine.
24. Confirm it at the drive's keypad or the switch position, on site.
    - Visuals: the "Confirm it by" card. Callout on the switch. Note: back to Auto, by procedure.
25. Six, bad scaling. The reading is wrong by a factor from the moment of a change. The raw signal is healthy.
    - Visuals: fault tile 6. A 4 to 20 milliamp gauge with a healthy current. Trend: the reading doubles at the moment of a change; the raw signal does not move.
26. Confirm it by comparing the raw signal, and the range printed on the transmitter, with the range set on the input.
    - Visuals: the "Confirm it by" card. The gauge shows the same current against two ranges: the transmitter's and the one set on the input.
27. Notice how many of these the loop hides. A loop will do whatever it takes to make its own sensor read setpoint.
    - Visuals: all six tiles together again. Line across the bottom: the loop will control to a wrong sensor and report that all is well.
    - Pause: 0.4

## What a tech checks

28. So work in a fixed order. First, is it real? Find a second source: a neighbouring sensor, the unit's own display, or a person with a meter.
    - Visuals: a strip of four questions across the top. Step card 1, and the fault it catches: communication loss.
29. Second, is it the sensor? Put a calibrated reference beside it, and check the raw signal against its range.
    - Visuals: step card 2, and the faults it catches: drifted sensor and bad scaling.
30. Third, is it the output? Compare command with feedback: what was asked for, and what happened.
    - Visuals: step card 3, and the faults it catches: stuck actuator and left in Hand.
31. Last, is it the logic? Read the priority array, and ask what changed. Any test on live equipment follows the site's procedure.
    - Visuals: step card 4, and the fault it catches: an override left behind. Note: tests on live equipment follow the site's procedure.
    - Pause: 0.4

## The one line

32. One line to keep for an interview.
    - Visuals: three numbered tiles, Sensor, Actuator, Logic, and the quote card's heading.
33. Prove the sensor, then the actuator, then the logic. In that order.
    - Visuals: the line appears on the quote card; the three tiles light in turn.
    - Pause: 0.5

## Recap

34. Three questions. On a trend, how do you tell a loop that hunts from one that is sluggish?
    - Visuals: recap card, question 1, with a countdown while the viewer answers.
    - Pause: 1.6
35. Hunting swings and never settles. Sluggish takes many minutes to come back.
    - Visuals: answer 1.
36. The command moves, but the feedback and the process do not. Which fault is it?
    - Visuals: question 2, with a countdown.
    - Pause: 1.6
37. A stuck actuator. Stroke the valve and watch it.
    - Visuals: answer 2.
38. The reading sits on setpoint, but the hall disagrees. What do you suspect?
    - Visuals: question 3, with a countdown.
    - Pause: 1.6
39. A drifted sensor. Check it with a calibrated reference beside it.
    - Visuals: answer 3.
40. That was the last episode. Fourteen episodes, from the utility line to the control loop.
    - Visuals: series closing card. The fourteen episode titles in four columns, Power, Cooling, Operations and Controls, lighting in order.
41. Power, cooling, operations and controls. The one lines and the recap questions are your revision set.
    - Visuals: the four column headings light in turn. This episode's one line, and "End of the series". The card holds to the end.
