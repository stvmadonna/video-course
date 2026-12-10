---
id: 10-maintenance-mops
episode: 10
title: Maintenance and MOPs
track: Ops
courseDay: 10 and 11
next: The 2 AM call
titleCard: 4
endCard: 3.5
gap: 0.2
---

# Episode 10: Maintenance and MOPs

Narration script. Each numbered item is one segment: one or two sentences, read as one voice
clip. The `Visuals` line says what the segment drives on screen. `Pause` adds silence after the
clip, in seconds. Keep the numbering continuous: the composition refers to segments as s01, s02
and so on, and `npm run timings` / `npm run tts` read this file.

Accuracy rules for this episode: MOP formats, risk levels and approval rules are operator
specific, so the document on screen is a generic structure and says so. The UPS switching
sequence is a simplified outline: the manufacturer's sequence and the site's approved MOP set
the real order. Lockout, tagout and the absence-of-voltage test are stated as principles only;
site procedures, equipment labels and qualified-person rules govern. Readings shown in steps
are examples.

## Hook

1. In a well-built site, a lot of outages start the same way: with someone working on the equipment.
   - Visuals: UPS cabinet, closed and running. The shell fades to a cutaway and the unit goes to maintenance bypass: the inside is dark. Callout "Opened for service. This side is exposed."
2. The answer is not to stop the work. It is to make the work boring, and the tool for that is the MOP.
   - Visuals: a document card slides in beside the UPS. Its steps tick one by one.
3. Let's see what maintenance is, then build a MOP and run one.
   - Visuals: the last step ticks; the UPS returns to normal, battery flow back.
   - Pause: 0.4

## Three kinds of work

4. Maintenance comes in three kinds. Preventive work runs on a calendar or on run hours, whether or not anything looks wrong.
   - Visuals: three tiles. First: a calendar with a tick. "Preventive: by calendar or run hours. Filters, oil, the yearly service."
5. Predictive work follows readings: an infrared scan, a vibration trend, a battery block drifting away from its neighbours.
   - Visuals: second tile: a trend line creeping up toward a dashed limit. "Predictive: by measured condition."
6. Corrective work fixes what failed, or what the other two found.
   - Visuals: third tile: a failed unit mark turning to a repaired one. "Corrective: after a failure or a finding."
7. A healthy program does preventive work on time, and turns predictive findings into planned repairs.
   - Visuals: arrows from the first two tiles into the third: "finding, owner, date, repair, re-check".
8. All three put hands on live systems. So all three need a plan.
   - Visuals: banner under the tiles: "Hands on a live system need a written plan."
   - Pause: 0.4

## The MOP

9. MOP stands for method of procedure. It is one job, written step by step: who does what, when, and how to back out.
   - Visuals: a document page draws in: "Method of procedure", title "UPS A: yearly service in maintenance bypass". Tag "Example format".
10. Formats differ from one operator to the next, but a good one has the same bones.
    - Visuals: seven section labels appear down the page: scope, risk, prerequisites, steps, hold points, back-out, sign-off. Note "Every operator has its own format and approval rules."
11. Scope: exactly which equipment, by the name on its label and on the drawing. A wrong name in a switching step is how the wrong breaker gets opened.
    - Visuals: the scope row lights. Beside the page: two near-identical name plates, "UPS A" and "UPS B", one ringed.
12. Risk and prerequisites: what protection the work removes, and what must be true before it starts.
    - Visuals: the risk and prerequisites rows light. Beside the page: "Removed: battery behind side A", "Must be true: side B verified, approvals, a quiet window".
13. Then the steps, the hold points, a plan to back out, and a sign-off at the end.
    - Visuals: the last four rows light in turn.
    - Pause: 0.3
14. Look at one step. "Transfer the UPS to bypass" is an action, and nothing more.
    - Visuals: one step, large, on the left: "Transfer the UPS to bypass." Tag "An action, and nothing more." UPS cutaway on the right, on inverter.
15. A good step adds the expected result: what the display should read, and which alarms should appear.
    - Visuals: the step grows an "Expect" line. On the model the load moves to static bypass; callout on the display "Reads: on bypass".
16. And it names who does it and who checks it. One acts, the other confirms the result, and only then does the next step start.
    - Visuals: "Done by" and "Checked by" boxes fill and the step ticks.
17. A hold point is a planned stop. Work waits there until a stated condition is checked and signed, usually just before redundancy is removed.
    - Visuals: an amber hold-point bar drops in above the step: "Hold point: side B verified, with readings."
    - Pause: 0.4

## A MOP in motion

18. Now run one: a UPS goes into maintenance bypass for its yearly service, and comes back.
    - Visuals: timeline under the chapter bar with a lane "What stands behind side A's load". The procedure page on the left, the UPS cutaway on the right.
19. This is a simplified outline. The real switching order comes from the manufacturer and the site's approved MOP.
    - Visuals: note "Simplified outline. The manufacturer and the site's MOP set the real order."
20. First, a hold point. Is the other side healthy, and can it carry everything alone? Readings, not opinions.
    - Visuals: the hold row lights and ticks: "Side B: on inverter, 42% load, no alarms". Tag "example readings".
21. Then the load moves to static bypass. The display should say so, and the output should hold steady.
    - Visuals: model on static bypass (yellow path through the static switch). Step 1 ticks. The lane turns yellow: "Raw source: no battery behind side A".
22. The maintenance bypass breaker closes around the UPS, and the UPS is opened and isolated. From here, this side has no battery behind it.
    - Visuals: model on maintenance bypass: the wraparound path carries the load, the UPS is dark inside. Steps 2 and 3 tick.
23. Before hands go in, the isolation is locked and tagged, and a qualified person tests that it is dead. The site's own procedure governs every part of that.
    - Visuals: cut to the switchgear with the feeder racked out and tagged. Callouts "Racked out", "Lock and tag". Note "Principles only. Site procedures, labels and qualified-person rules govern."
24. The work is done, and the steps run in reverse. Returning to normal is often the riskiest part, so it gets its own steps and its own hold point.
    - Visuals: back to the UPS. Step 5 ticks, the second hold row lights, then the model returns to static bypass.
25. Back on the inverter, battery behind the load, alarms clear. Then the MOP is signed off.
    - Visuals: model normal: rectifier, battery and inverter flows. Last steps tick. The lane turns purple again. A "Signed off" stamp lands on the page.
    - Pause: 0.4

## Reviewing a MOP

26. Before any of that, someone reviews the MOP. Four things to look for.
    - Visuals: four tiles: single point of failure, missing verification, vague steps, no stop condition.
27. One: a single point of failure during the work. What protects the load while this unit is out?
    - Visuals: checklist on the left. Transfer switch in bypass on the right: "Bypassed: no automatic transfer".
28. Two: missing verification. Every step needs an expected result and a second person.
    - Visuals: UPS on static bypass, close on the display. "Expected: on bypass. Confirmed by a second person."
29. Three: vague steps. "Verify the other side is healthy" means nothing without readings.
    - Visuals: the vague line struck through; under it the same check as five readings.
30. Four: no stop condition. Who can stop the work, and what is the back-out from each point?
    - Visuals: a row of steps with back-out arrows, a marked point of no return with a hold point before it.
    - Pause: 0.3
31. Two cousins of the MOP. An SOP, a standard operating procedure, covers routine tasks.
    - Visuals: three cards: MOP (one planned job), SOP (routine tasks), EOP. SOP lights.
32. An EOP, an emergency operating procedure, says what to do, in order, when something fails.
    - Visuals: EOP card lights. Note "Names and formats vary by operator."
    - Pause: 0.4

## The one line

33. One line to keep for an interview.
    - Visuals: one step with an empty "Expect" line, ringed.
34. If a step has no expected result, it is not a step. It is a hope.
    - Visuals: quote card.
    - Pause: 0.6

## Recap

35. Three questions. One: what are the three kinds of maintenance?
    - Visuals: recap card, question 1 of 3.
    - Pause: 1.6
36. Preventive, by calendar or run hours. Predictive, from readings. Corrective, after a failure or a finding.
    - Visuals: answer 1 revealed.
37. Two: what does every step in a MOP need?
    - Visuals: question 2 of 3.
    - Pause: 1.6
38. An expected result, and someone who verifies it.
    - Visuals: answer 2 revealed.
39. Three: what is a hold point?
    - Visuals: question 3 of 3.
    - Pause: 1.6
40. A planned stop, until a stated condition is checked and signed.
    - Visuals: answer 3 revealed.
    - Pause: 0.5
41. Next time: the 2 AM call, and the first five minutes of an incident.
    - Visuals: end card. "Next: The 2 AM call."
