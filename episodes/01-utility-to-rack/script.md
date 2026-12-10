---
id: 01-utility-to-rack
episode: 1
title: From the utility to the rack
track: Power
courseDay: 1
next: The generator
titleCard: 4
endCard: 3.5
gap: 0.2
---

# Episode 1: From the utility to the rack

Narration script. Each numbered item is one segment: one or two sentences, read as one voice
clip. The `Visuals` line says what the segment drives on screen. `Pause` adds silence after the
clip, in seconds. Keep the numbering continuous: the composition refers to segments as s01, s02
and so on, and `npm run timings` / `npm run tts` read this file.

Accuracy rules for this episode: every number is typical and says so; timer values are site
settings; the layout shown is one common layout, not every site's design.

## Hook

1. When the utility fails, the office lights may blink. The servers never notice.
   - Visuals: whole site with the roof off, everything on utility (blue). On "fails" the utility conductors go grey; the racks keep both feeds.
2. That isn't luck. It's a chain of equipment between the power company and the rack, and every link has one job.
   - Visuals: camera drifts along the site from the utility pole towards the racks. The ten-stop path strip draws in under the chapter bar.
3. Let's walk it, then cut the power and watch.
   - Visuals: site back to normal; the ten stops light in order.
   - Pause: 0.4

## The path

4. Power arrives from the utility at medium voltage, typically 12 to 35 kilovolts.
   - Visuals: site close-up on the utility pole, riser and medium-voltage switchgear. Callout "Utility feed, typically 12 to 35 kV".
5. A transformer steps it down, typically to 480 volts. Less voltage means far more current, so everything downstream is built heavy.
   - Visuals: transformer cutaway. Thin flow in on the high-voltage side, thick flow out on the low-voltage side. Callouts for the two windings.
6. First stop inside is the service switchgear. Its main breaker can cut the building off from the utility; its feeders split the power up.
   - Visuals: low-voltage switchgear cutaway. Callouts "Main breaker", "Bus", "Feeder breakers".
7. Next is the transfer point, where the generators join and the building chooses between utility power and its own.
   - Visuals: site, electrical room: service switchgear and transfer switch, with the generators and paralleling gear behind. Generator conductors shown idle (grey).
8. After it, distribution switchgear, or a switchboard, shares the power out again: to the UPS and to the cooling plant.
   - Visuals: same room, camera moves along to the distribution switchboard. Flows leave it to the UPS and to the plant.
9. The UPS, the uninterruptible power supply, has three parts. A rectifier turns incoming AC into DC.
   - Visuals: UPS cutaway. Callout "Rectifier: AC to DC".
10. Batteries sit on that DC bus, always charged. An inverter builds fresh AC for the load.
    - Visuals: callouts "Batteries" then "Inverter". Flow runs rectifier, DC bus, inverter.
11. The servers always run from the inverter, so when the input dies there is nothing to switch.
    - Visuals: input flow stops; battery flow reverses and turns purple; output flow never breaks.
12. Next is a PDU, a power distribution unit. Its transformer steps the voltage down for the racks.
    - Visuals: PDU cutaway. Callouts "Transformer" and "Output panels". Small tag "Some sites have no PDU transformer".
13. Branch circuits leave from breaker panels in the PDU, from a remote power panel, an RPP, or from tap boxes on a busway.
    - Visuals: same model, camera moves to the RPP, then the busway and tap boxes over the racks.
14. Each rack has two rack PDUs, the tall strips at the back: one from side A, one from side B.
    - Visuals: rack from the rear. A in blue, B in orange.
15. Every server has two power supplies, one on each. Lose a whole side, and the other carries on alone.
    - Visuals: side A goes dark; side B flow speeds up; servers stay lit.
    - Pause: 0.4

## The transfer point

16. Back to the transfer point. Sites build it in different ways.
    - Visuals: 2D one-line diagram of the path, transfer point ringed.
17. Most have switchgear on both sides of it.
    - Visuals: layout A draws in; the switchgear either side of the transfer point is highlighted.
18. Upstream, service switchgear feeds an automatic transfer switch, an ATS. Downstream, the ATS feeds distribution switchgear.
    - Visuals: layout A labels appear in order: service switchgear, ATS, distribution switchgear, generator into the ATS.
19. The ATS is one cabinet with one moving part: contacts that rest on the utility or on the generator.
    - Visuals: ATS cutaway. The contact arms swing from the utility contacts to the generator contacts.
20. Big sites often have no separate ATS. Inside the switchgear, a utility breaker opens and a generator breaker closes, under an automatic controller.
    - Visuals: layout B beside layout A: utility breaker and generator breaker on one bus, controller above. Breakers swap.
21. This is one common layout, not every site's design. The site's one-line diagram is the authority.
    - Visuals: both layouts side by side. Banner "One common layout. Check the one-line."
    - Pause: 0.4

## The outage

22. Now cut the utility and watch the clock. These times are typical; real ones are site settings.
    - Visuals: site with the outage timeline under the chapter bar. Tag "Typical times. Site settings differ."
23. At zero, the utility is gone. The UPS carries the load instantly from its batteries: no transfer, no gap.
    - Visuals: upstream conductors grey. UPS to racks turns purple (battery). Timeline: "0 s, UPS on battery".
24. The controller waits a moment to confirm it's a real outage, not a flicker, then sends the generators a start signal.
    - Visuals: timeline "Confirm delay, typically 1 to 3 s". Green signal runs from the transfer switch to the generators.
25. The engines crank, fire, and reach speed and voltage in roughly ten seconds.
    - Visuals: camera on the generator yard. Exhaust starts; generator conductors turn amber up to the transfer switch. Timeline "about 10 s".
26. Then the transfer happens, and everything downstream of it is on generator power.
    - Visuals: transfer switch output turns amber, then the distribution switchboard and the plant feed.
27. The UPS returns to its rectifier and recharges the batteries. Cooling, which was not on the UPS here, restarts.
    - Visuals: UPS to racks turns amber; chilled water and air flows start moving again. Timeline "Batteries recharge".
28. When the utility returns, nothing moves yet. A retransfer timer runs first, typically several minutes, to prove the utility is stable.
    - Visuals: utility conductors blue again as far as the transfer switch. Timeline "Retransfer timer, typically 5 to 30 min".
29. Only then does the load go back. The generators run unloaded a few minutes to cool down, then stop.
    - Visuals: everything back to blue. Generator exhaust stops. Timeline "Cooldown, typically about 5 min", then "Standby".
    - Pause: 0.4

## What a tech checks

30. So what does a technician check? Four things keep that sequence honest.
    - Visuals: four tiles: generator run, transfer exercise, UPS and battery tests, infrared scans.
31. Generator runs under real load, because an engine that only idles proves little.
    - Visuals: generator cutaway running: fan, fuel, air and exhaust flows, power out to the bus.
32. Transfer switch exercises, started from the switch itself, so the start signal and the transfer are proven together.
    - Visuals: ATS cutaway: start signal out, arms move to generator.
33. UPS and battery tests, because a string is only as strong as its weakest block.
    - Visuals: UPS cutaway on battery; one block glows amber.
34. And infrared scans of lugs and breakers under load, to catch a loose connection while it's only warm.
    - Visuals: switchgear cutaway; one feeder lug glows hot. Tag "A scan needs load, typically about 40% or more".
    - Pause: 0.4

## The one line

35. One line to keep for an interview.
    - Visuals: the path strip returns, transfer point marked.
36. Everything downstream of the transfer point gets generator backup, and the UPS covers the gap.
    - Visuals: quote card. Everything after the transfer point shaded amber; the UPS bracketed "covers the gap".
    - Pause: 0.6

## Recap

37. Three questions. One: what carries the servers in the first seconds of an outage?
    - Visuals: recap card, question 1 of 3.
    - Pause: 1.6
38. The UPS, from its batteries.
    - Visuals: answer 1 revealed.
39. Two: where do the generators join the path?
    - Visuals: question 2 of 3.
    - Pause: 1.6
40. At the transfer point: an ATS, or a pair of breakers in the switchgear.
    - Visuals: answer 2 revealed.
41. Three: why wait before going back to the utility?
    - Visuals: question 3 of 3.
    - Pause: 1.6
42. To be sure it is stable, so one outage does not become two.
    - Visuals: answer 3 revealed.
    - Pause: 0.5
43. Next time: the generator, and what must go right in those ten seconds.
    - Visuals: end card. "Next: The generator."
