---
id: 02-the-generator
episode: 2
title: The generator
track: Power
courseDay: 3
next: UPS and batteries
titleCard: 4
endCard: 3.5
gap: 0.2
---

# Episode 2: The generator

Narration script. Each numbered item is one segment: one or two sentences, read as one voice
clip. The `Visuals` line says what the segment drives on screen. `Pause` adds silence after the
clip, in seconds. Keep the numbering continuous: the composition refers to segments as s01, s02
and so on, and `npm run timings` / `npm run tts` read this file.

Accuracy rules for this episode: start times are typical, and the ten-second figure is a common
code class, not every site's number; test intervals are typical or code minimums and the site's
own schedule governs; paralleling is one design, and many sites have one generator for each
transfer switch. Goes with course day 3, with the transfer from day 4.

## Hook

1. Ten seconds. That is roughly all the time a standby generator gets, from standing still to carrying the building.
   - Visuals: whole site, utility lost (grey), UPS and racks on battery (purple). Camera on the generator yard. A ten-second ring counts round. Tag "About 10 s is typical".
2. Four things have to go right inside those ten seconds. If one of them fails, the UPS batteries are all that is left.
   - Visuals: four tiles land in order under the ring: start signal answered, batteries crank, engine fires, speed and voltage.
3. So let's open one up.
   - Visuals: camera pushes in on the generator enclosures.
   - Pause: 0.4

## The parts

4. A generator set is two machines on one shaft. A diesel engine makes rotation, and an alternator turns that rotation into electricity.
   - Visuals: generator cutaway, enclosure fading to glass. Callouts "Diesel engine" and "Alternator".
5. Engine speed sets the frequency. The strength of the alternator's spinning magnet sets the voltage.
   - Visuals: two notes: "Speed sets frequency, held by the governor" and "Magnet strength sets voltage, held by the voltage regulator". Tag "Typical: 1,800 rpm for 60 Hz".
6. Everything else keeps those two running. A radiator and fan carry the engine's heat away, and the exhaust leaves through a silencer on the roof.
   - Visuals: camera moves to the radiator end. Callouts "Radiator and fan", "Exhaust silencer".
7. Fuel comes from a small day tank at the engine, refilled by a pump from the site's bulk tank.
   - Visuals: callouts "Fuel filter" and "Day tank". Note "Bulk tank, transfer pump, day tank, engine".
8. A controller starts, protects and stops the engine. It answers a start signal only when it is left in Auto.
   - Visuals: camera moves to the alternator end. Callout "Controller: Auto".
9. Beside it, the generator breaker connects the alternator to the site.
   - Visuals: callout "Generator breaker".
10. Two small parts matter more than their size: the starting batteries with their charger, and the block heater.
    - Visuals: close-up low on the engine. Callouts "Starting batteries and charger", "Block heater".
11. The charger keeps the batteries full and the heater keeps the coolant warm, all year. That is why the engine can fire and take load within seconds.
    - Visuals: both parts glow. Note "Standing by: batteries charged, coolant warm, controller in Auto".
    - Pause: 0.4

## The start

12. Now the start, on a clock. These times are typical, and the real ones are site settings.
    - Visuals: start timeline under the chapter bar. Site with the utility dead. Tag "Typical times. Site settings differ."
13. Utility fails. At the transfer point, the controls wait a moment, then close a contact: two wires that tell the generator to start.
    - Visuals: transfer switch cutaway, utility flow stopped. Green start signal runs out of the engine start contact.
14. The controller is in Auto, so it engages the starter, and the batteries crank the engine.
    - Visuals: generator cutaway, low on the engine. The fan turns slowly. Callouts "Controller in Auto", "Batteries cranking".
15. Fuel flows and the engine fires. It runs up to speed, and the alternator builds to full voltage and frequency.
    - Visuals: fuel, air and exhaust flows start; the fan runs up; amber power leaves the alternator.
16. The transfer controls check that both are in range, and only then move the load across.
    - Visuals: transfer switch cutaway. The contact arms swing from utility to generator.
17. About ten seconds, start to finish. All that time, the UPS batteries were carrying the servers.
    - Visuals: site wide, generators running, everything downstream of the transfer point amber.
18. Big sites run several generators onto one shared bus. That takes one more step.
    - Visuals: both generators and the paralleling switchgear. Callout "Generator bus".
19. The first one up to speed closes onto a dead bus. There is nothing to match yet.
    - Visuals: generator 1 breaker closes; the bus goes amber. Wave panel: one wave, flat bus.
20. Every generator after it must match the bus first: the same voltage, the same frequency, and the waves in step. That is synchronizing.
    - Visuals: wave panel: the incoming wave slides along the bus wave and lines up. The synchroscope needle slows to twelve o'clock.
21. Only then does its breaker close, and the generators share the load. Many sites skip all this, with one generator for each transfer switch.
    - Visuals: both generators on the bus, sharing. Banner "Paralleling is one design. Many sites pair one generator with each transfer switch."
    - Pause: 0.4

## What stops it

22. Five things stop a generator. First, it never starts. Weak starting batteries are the usual reason, or a controller left in Off.
    - Visuals: five tiles down the left. Generator 2 dark, its batteries glowing amber, alarm beacon.
23. Second, it runs but will not synchronize. Its breaker stays open, so a healthy engine adds nothing.
    - Visuals: paralleling switchgear close-up: needle spinning, sync-check relay red, breaker open.
24. Third, fuel. Dirty diesel plugs the filters, or the day tank stops refilling, and the engine starves hours into a run.
    - Visuals: generator 2's fuel filter glows; its fuel and exhaust flows stop.
25. Fourth, heat. A clogged radiator only shows under real load, after the temperature has had time to climb.
    - Visuals: generator 1's radiator glows red, steam. Tag "Short, light test runs never get hot enough to show it."
26. Fifth, reverse power. An engine that stops making power gets spun by the others like a motor, so a relay trips it off the bus.
    - Visuals: generator 2's power flow reverses and turns red; the reverse power relay glows.
    - Pause: 0.4

## What a tech checks

27. So what does a technician check? Five things, most of them on a walk-down.
    - Visuals: checklist, five lines.
28. Starting batteries and their charger, because that is where most failed starts begin.
    - Visuals: generator cutaway, batteries and charger.
29. Block heater warm, and fuel and coolant at level.
    - Visuals: block heater, fuel filter and radiator callouts.
30. A monthly run under real load, started from the transfer point, with the readings compared against last month's.
    - Visuals: generator running under load. Note "Typical code minimum: monthly, 30 minutes, at 30% of nameplate or more".
31. A yearly load bank test where those runs are too light, held long enough for temperatures to level off.
    - Visuals: both generators at load, exhaust and air flows. Note "A load bank is a bank of resistors: artificial load".
32. And last, before leaving the yard: the controller, back in Auto.
    - Visuals: controller close-up. Callout "Auto".
    - Pause: 0.4

## The one line

33. One line to keep for an interview.
    - Visuals: quote card, eyebrow only.
34. A generator that starts is not proven. A generator that carries load is.
    - Visuals: quote card. Two bars: "Starts" (hollow) and "Carries load" (filled amber).
    - Pause: 0.6

## Recap

35. Three questions. One: what is the most common reason a standby generator fails to start?
    - Visuals: recap card, question 1 of 3.
    - Pause: 1.6
36. Weak or dead starting batteries.
    - Visuals: answer 1 revealed.
37. Two: what must match before a second generator closes onto a live bus?
    - Visuals: question 2 of 3.
    - Pause: 1.6
38. Voltage, frequency and timing.
    - Visuals: answer 2 revealed.
39. Three: why run it under load, and not just start it?
    - Visuals: question 3 of 3.
    - Pause: 1.6
40. Because fuel, cooling and load sharing only show their faults under load.
    - Visuals: answer 3 revealed.
    - Pause: 0.5
41. Next time: the UPS and its batteries, and why it never has to switch.
    - Visuals: end card. "Next: UPS and batteries."
