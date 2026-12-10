---
id: 04-switchgear-breakers-arc-flash
episode: 4
title: Switchgear, breakers and arc flash
track: Power
courseDay: 5
next: PDUs, lugs and infrared scans
titleCard: 4
endCard: 3.5
gap: 0.2
---

# Episode 4: Switchgear, breakers and arc flash

Narration script. Each numbered item is one segment: one or two sentences, read as one voice
clip. The `Visuals` line says what the segment drives on screen. `Pause` adds silence after the
clip, in seconds. Keep the numbering continuous: the composition refers to segments as s01, s02
and so on, and `npm run timings` / `npm run tts` read this file.

Accuracy rules for this episode: this is safety content. It states principles, not procedures,
and says that the site's procedures, the arc flash label on the equipment and its qualified
person rules govern. No protective equipment category, distance or energy figure is given as
universal: every such number comes from the site's study and is printed on the label. The
fault current shown is the explorer's example and is labelled as one. The lineup shown is one
common layout: draw-out breakers in a low voltage switchgear lineup.

## Hook

1. A short circuit can push tens of thousands of amps through a cable. One device on site is built to interrupt that: the circuit breaker.
   - Visuals: whole site, power path lit from the utility to the low voltage switchgear. Callout on the switchgear. Tag "Tens of thousands of amps is typical".
2. What it takes to do that safely is why switchgear is built the way it is.
   - Visuals: the camera closes on the switchgear lineup.
3. Start with the lineup.
   - Visuals: hold on the lineup.
   - Pause: 0.4

## The lineup

4. Low voltage switchgear is the building's distribution hub. Power comes in through one big main breaker.
   - Visuals: switchgear cutaway. Callouts "Main breaker" and "From the transformer".
5. It spreads along a horizontal bus, copper bars running the length of the lineup, and drops down a vertical bus in each section.
   - Visuals: callouts "Horizontal bus" and "Vertical bus".
6. Each feeder breaker takes power off that bus for one load, and the cables leave from bolted lugs at the back.
   - Visuals: callout "Feeder breakers, one per load". The camera moves round to the back. Callout "Cable lugs".
7. Inside each breaker, current sensors feed a trip unit: a small relay that decides when to open.
   - Visuals: close on one feeder breaker. Callouts "Trip unit" and "Current sensors".
8. When its contacts part, an arc forms between them. Arc chutes, stacks of metal plates, split the arc and cool it until it goes out.
   - Visuals: callout "Arc chutes" on top of the breaker.
9. A feeder breaker can also be racked out: cranked back on its rails until it lets go of the bus. Connected, test, then disconnected.
   - Visuals: the door swings open and the breaker rolls out. A three-position strip steps through Connected, Test, Disconnected.
   - Pause: 0.4

## Faults

10. A breaker trips for three reasons. An overload trips it slowly. A short circuit trips it at once. A ground fault is current leaking to grounded metal.
    - Visuals: three rows land one at a time: Overload, Short circuit, Ground fault, each with how fast.
11. Which breaker trips matters just as much. The one nearest the fault should open, so only that load goes dark. That is selective coordination.
    - Visuals: one-line on the left: main, bus, three feeders. A fault on one feeder; that feeder's breaker opens; the others stay lit. Lineup on the right.
12. If that breaker fails to trip, the main opens instead, and the whole bus goes dark.
    - Visuals: the feeder breaker glows red and stays closed; the main trips; every feeder goes dead, on the model and the one-line.
13. And settings that are too tight trip a healthy feeder on a harmless surge. So every setting comes from a coordination study.
    - Visuals: one feeder breaker tripped and amber, no fault behind it. Note "Settings checked against the study, on both sides".
14. The worst fault is an arc flash: current jumping through the air. Extreme heat, a pressure blast and molten metal, in a fraction of a second.
    - Visuals: arcing fault on the bus in the cutaway: flash, smoke, main tripped.
15. Three things set how bad it is. First, how much fault current the source can deliver.
    - Visuals: transformer cutaway. Callout "Sets the available fault current". Tag "About 52 kA on this example".
16. Second, how long it lasts before a breaker or a relay clears it. A slow breaker means a longer arc.
    - Visuals: medium voltage switchgear, relay tripped and breaker open. Callouts "Protective relay" and "Breaker".
17. Third, how close you are, because the energy falls off quickly with distance.
    - Visuals: boundary graphic: the gear at the left, energy fading with distance, a working distance and the arc flash boundary.
18. The label on the gear gives the energy at a working distance, and the arc flash boundary. It comes from the site's study, and it assumes the breakers are maintained.
    - Visuals: a sample label beside the boundary graphic, its fields pointing at the two distances. Note "Every number is from the site's study".
    - Pause: 0.4

## Safe work

19. So the safest way to work on switchgear is with it dead. The principle is the same everywhere, and the order matters.
    - Visuals: five-step list, centred.
20. Plan the job, and find every source that can feed it.
    - Visuals: lineup, front. Callouts on the main breaker and the tie breaker: two ways in.
21. De-energize: open the breaker, and rack it out where the gear allows.
    - Visuals: the feeder door opens and the breaker rolls out.
22. Lock out and tag out, so it cannot be closed while anyone is working.
    - Visuals: close on the cubicle: lock and tag. Callout "Each worker's own lock".
23. Then test for absence of voltage, with a meter proven on a live source before and after.
    - Visuals: three-step strip: prove the meter, test the circuit, prove the meter again.
24. Only then, work. Your site's procedures, the label on the gear and its qualified person rules govern every step.
    - Visuals: all five steps ticked. Note "Principles only. The site's written procedure is the authority."
    - Pause: 0.4

## What a tech checks

25. So what does a technician check? Four things.
    - Visuals: checklist, four lines.
26. Infrared scans under load, looking for one lug running hotter than its twins.
    - Visuals: back of the lineup, one lug glowing.
27. Breaker maintenance records: when each one was last operated and trip tested.
    - Visuals: breaker faces along the lineup.
28. Trip settings on each breaker, against the coordination study.
    - Visuals: close on one trip unit.
29. And arc flash labels that are current, because a label is only as good as the study behind it.
    - Visuals: the arc flash label on the lineup's door.
    - Pause: 0.4

## The one line

30. One line to keep for an interview.
    - Visuals: quote card, eyebrow only.
31. Test before touch. A breaker that says open has not proved the bus is dead.
    - Visuals: quote card. Above it, a breaker flag reading Open beside a meter reading zero: only the second one is proof.
    - Pause: 0.6

## Recap

32. Three questions. One: a fault on one feeder. Which breaker should trip?
    - Visuals: recap card, question 1 of 3.
    - Pause: 1.6
33. The one nearest the fault, and only that one.
    - Visuals: answer 1 revealed.
34. Two: what three things set how bad an arc flash is?
    - Visuals: question 2 of 3.
    - Pause: 1.6
35. The fault current, the time to clear it, and the distance.
    - Visuals: answer 2 revealed.
36. Three: a breaker is open, locked and tagged. What is still missing before anyone touches the bus?
    - Visuals: question 3 of 3.
    - Pause: 1.6
37. A test for absence of voltage, with a proven meter.
    - Visuals: answer 3 revealed.
    - Pause: 0.5
38. Next time: PDUs, lugs and infrared scans.
    - Visuals: end card. "Next: PDUs, lugs and infrared scans."
