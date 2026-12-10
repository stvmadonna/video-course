---
id: 05-pdus-lugs-infrared
episode: 5
title: PDUs, lugs and infrared scans
track: Power
courseDay: 9
next: Chilled water and chillers
titleCard: 4
endCard: 3.5
gap: 0.2
---

# Episode 5: PDUs, lugs and infrared scans

Narration script. Each numbered item is one segment: one or two sentences, read as one voice
clip. The `Visuals` line says what the segment drives on screen. `Pause` adds silence after the
clip, in seconds. Keep the numbering continuous: the composition refers to segments as s01, s02
and so on, and `npm run timings` / `npm run tts` read this file.

Accuracy rules for this episode: output voltages differ by site, so the script names none and
the screen shows the two common ones as examples. The forty and eighty percent figures are a
typical rule of thumb and say so. The temperatures in the infrared picture are the explorer's
example and are labelled as one; how big a difference calls for what action comes from the
site's standard, and the script says to ask. The layout shown is one common one: a PDU with a
transformer, an RPP, and busway with tap boxes.

## Hook

1. The last hundred feet of the power path has more connections than all the rest of it. And every connection is a place to get hot.
   - Visuals: whole site, the path lit from the UPS to the racks. Callouts on the PDU, the RPP, the busway and the racks.
2. This is where a thermal camera, and the habit of comparing, earn their keep.
   - Visuals: the camera closes on the PDU and the racks. Tag "Every lug, joint and plug".
3. Follow the power in.
   - Visuals: hold.
   - Pause: 0.4

## To the rack

4. The PDU, the power distribution unit, takes power from the UPS through an input breaker.
   - Visuals: the PDU cabinet opens to a cutaway. Callouts "From the UPS" and "Input breaker".
5. A transformer steps it down to the voltage the servers use. That voltage differs from site to site, so read the nameplate.
   - Visuals: callout "Transformer". Note with the two common outputs, as examples.
6. Output panels split it into many small circuits, each with its own breaker and its own current sensor.
   - Visuals: callouts "Output panel" and "Branch circuit monitoring".
7. From there, there are three common ways to reach a rack. The first is a whip, a flexible cable, straight from a panel.
   - Visuals: three numbered tiles across the top; the first lights. Callout "Whip".
8. The second is a remote power panel, an RPP, set closer to the racks. The third is busway overhead, with a tap box plugged in for each rack.
   - Visuals: the camera pulls back to the PDU, the RPP, the busway and three racks. Callouts "RPP", "Busway" and "Tap box"; tiles two and three light.
9. Every rack gets two feeds, A and B, by two separate paths. Each server has a power supply on each.
   - Visuals: back of a rack. Callouts "Rack PDU A", "Rack PDU B" and "Two power supplies".
10. Lose side A, and the B supplies carry everything. Nothing switches.
    - Visuals: side A goes dark; the B side carries on. Note "Nothing switched".
11. But that only works if B has room. A typical rule of thumb: keep each circuit under forty percent of its breaker, so that doubling it stays under the eighty percent a breaker may carry continuously.
    - Visuals: the rack moves aside for two bars, A and B, each at 40%. A drops to zero and B rises to 80%, at the line.
12. A circuit above that runs fine for months, then trips on the day the other side fails. So does a server with both cords plugged into the same side.
    - Visuals: bars at 55%: B rises past the line and trips. Then the rack with one server dark.
    - Pause: 0.4

## Hot connections

13. Now the connections. Every lug, joint and plug is two pieces of metal pressed together.
    - Visuals: busway and tap boxes, close. Callouts on a tap box and a busway joint.
14. If one works loose, it has more resistance. Current through resistance makes heat, and heat loosens it further.
    - Visuals: one tap box glows. A loop of three words: loose, resistance, heat.
15. Your eyes cannot see that. A thermal camera can, as long as the circuit is carrying load.
    - Visuals: a frame marked "Thermal image, illustration" turns the same picture to false colour: two tap boxes alike, one bright. Note "Typical guidance: 40% load or more".
16. And the reading that matters is not the temperature alone. It is the difference between one phase and its twins, which carry the same current.
    - Visuals: three lugs in thermal colours, then three bars of spot temperature, phase A, B and C: two level, one high. The gap is written under them.
17. How big a difference calls for what action comes from the site's standard. So ask which one they use.
    - Visuals: three bands beside the bars, named but with no numbers: "set by the site's standard".
18. A finding gets a work order, a repair under a planned procedure with the power off, and a second scan under load to prove the fix.
    - Visuals: three steps in a row: work order, planned repair, scan again under load.
    - Pause: 0.4

## Monitoring

19. Between scans, the monitoring watches every circuit. The EPMS, the electrical power monitoring system, sees current, the load on each phase, and breaker positions.
    - Visuals: the monitoring room model: workstation, network, a meter on a breaker. Callouts.
20. It catches phases drifting out of balance, as racks are added one circuit at a time.
    - Visuals: PDU with one phase heavy. Three bars of phase current, one high.
21. What it cannot see is a loose joint. A hot lug carries normal current, right up until it fails.
    - Visuals: switchgear seen from the end, one lug glowing. Callout "Its current: normal". Two columns: sees, cannot see.
22. And monitoring can mislead. A sensor drifts, or a value freezes when the network drops, so check a second source before you trust a number.
    - Visuals: monitoring room: the network switch fails and the screens go amber. Callouts "The last value, frozen" and "A second source".
    - Pause: 0.4

## What a tech checks

23. So what does a technician check? Four things.
    - Visuals: checklist, four lines.
24. Infrared scans under load, with every finding compared against its twins and scanned again after the repair.
    - Visuals: the false-colour tap boxes.
25. Torque marks on bolted joints: a paint line that shows if a bolt has moved.
    - Visuals: a bolt head with a paint line, straight, then broken.
26. Panel schedules against the labels, because a wrong label opens the wrong breaker.
    - Visuals: a tap box flagged and its rack feed dead. Callout "The label said it was a spare".
27. And phase balance and branch loading, from the monitoring reports.
    - Visuals: the PDU with one branch over its share. Callout "PDU display". Note on a typical branch alarm.
    - Pause: 0.4

## The one line

28. One line to keep for an interview.
    - Visuals: quote card, eyebrow only.
29. Compare a connection with its twins on the other phases. The odd one out is the finding.
    - Visuals: quote card. Above it, three lugs in false colour: two alike, one bright.
    - Pause: 0.6

## Recap

30. Three questions. One: why keep each rack circuit under about forty percent of its breaker?
    - Visuals: recap card, question 1 of 3.
    - Pause: 1.6
31. So that when the other side is lost, it doubles and still stays under eighty.
    - Visuals: answer 1 revealed.
32. Two: why does an infrared scan have to be done under load?
    - Visuals: question 2 of 3.
    - Pause: 1.6
33. Because a loose joint only heats when current flows through it.
    - Visuals: answer 2 revealed.
34. Three: what can the monitoring not see?
    - Visuals: question 3 of 3.
    - Pause: 1.6
35. A loose connection. It carries normal current until it fails.
    - Visuals: answer 3 revealed.
    - Pause: 0.5
36. Next time: chilled water and chillers.
    - Visuals: end card. "Next: Chilled water and chillers."
