---
id: 03-ups-and-batteries
episode: 3
title: UPS and batteries
track: Power
courseDay: 2
next: Switchgear, breakers and arc flash
titleCard: 4
endCard: 3.5
gap: 0.2
---

# Episode 3: UPS and batteries

Narration script. Each numbered item is one segment: one or two sentences, read as one voice
clip. The `Visuals` line says what the segment drives on screen. `Pause` adds silence after the
clip, in seconds. Keep the numbering continuous: the composition refers to segments as s01, s02
and so on, and `npm run timings` / `npm run tts` read this file.

Accuracy rules for this episode: runtime, transfer times, component life and test intervals are
typical and say so; the room temperature and every timer are site settings; the battery shown is
a sealed lead-acid string, and the script says lead-acid and lithium differ. The UPS shown is one
double-conversion unit with its own battery cabinets: one common layout.

## Hook

1. A flicker on the utility lasts a fraction of a second. For a server, that is long enough to reboot.
   - Visuals: UPS cabinets, closed, with a wave strip above them: the incoming wave scrolls by with a gap in it. Tags "A flicker: a fraction of a second" and "Long enough to reboot a server".
2. The UPS, the uninterruptible power supply, is the only thing between the two. And it works by never switching.
   - Visuals: a second strip appears, "Out of the UPS": unbroken. A second flicker passes: the input cable goes dead, the output cable turns purple and never stops. Callout "On battery, for a moment".
3. Here is how.
   - Visuals: the camera pushes in on the cabinets.
   - Pause: 0.4

## Double conversion

4. Power comes in as AC. A rectifier turns it into DC.
   - Visuals: the cabinets fade to glass. Callouts "AC in" and "1 Rectifier: AC in, DC out".
5. The DC runs along a bus in the middle of the machine, with capacitors to smooth it.
   - Visuals: callout "2 DC bus and capacitors".
6. Then an inverter builds brand new AC from it, clean and steady, for the load.
   - Visuals: callouts "3 Inverter: DC to fresh AC" and "To the load".
7. AC to DC, and back to AC: that is double conversion. The servers always run from the inverter.
   - Visuals: banner "Double conversion: AC, DC, AC". The three numbered callouts stay.
8. The battery hangs on that DC bus. It is many blocks wired in series, one long string, always on charge.
   - Visuals: camera moves to the battery cabinets. Callouts "Battery string" and "Battery breaker". Tag "About 40 blocks on this example".
9. So when the input dies, nothing has to switch. The battery holds the bus up, and the inverter carries on.
   - Visuals: input flow stops; battery flow reverses and turns purple; output unbroken. Callout "Input lost".
10. Series has a catch. The same current runs through every block, so one weak block limits the whole string, and one open block breaks it.
    - Visuals: one block glows amber. A string strip above: forty blocks in a row, one weak; then one open and the whole strip goes grey.
11. Runtime is short on purpose: typically five to ten minutes at full load. It only has to cover the generator start, with margin for a slow one.
    - Visuals: two bars: "Generator start, about 10 s" and "Battery, 5 to 10 min", both tagged typical.
    - Pause: 0.4

## On battery

12. Watch one outage from inside the UPS. The times are typical.
    - Visuals: discharge timeline under the chapter bar; UPS cutaway below it, normal.
13. The input is lost. The battery is discharging, and a clock is running: generator power has to arrive before it runs out.
    - Visuals: input dead, battery flow purple. A runtime gauge drains slowly. Callout "On battery".
14. About ten seconds on, generator power reaches the input. The rectifier takes the load back gently, so it does not hit the engines all at once.
    - Visuals: input flow returns. Callout "Rectifier ramps in, typically over 10 to 30 s". Timeline lane turns amber.
15. Then it recharges the battery. Until that is done, a second outage has less runtime to draw on.
    - Visuals: battery flow back to charging. The runtime gauge climbs back slowly.
    - Pause: 0.4

## Bypass and faults

16. There are two ways around the inverter. The first is the static bypass: an electronic switch that puts the load straight on the source, in a few thousandths of a second.
    - Visuals: three-path one-line across the top. UPS cutaway below. Static bypass path lights yellow; callout on the static switch. Tag "About 4 ms is typical".
17. The UPS goes there by itself when the inverter cannot carry the load. It is silent, and the servers do not notice.
    - Visuals: inverter path dark, bypass path flowing. Callout "No moving parts".
18. The second is the maintenance bypass: manual breakers around the whole UPS, so it can be shut down and worked on.
    - Visuals: maintenance bypass path lights; everything inside the UPS goes dark. Callout on the maintenance bypass cabinet.
19. On either one, the load is on raw source power, and the battery is not protecting it.
    - Visuals: whole site, side A drawn yellow from the UPS to the racks, side B normal. Callouts "Side A: no battery behind it" and "Side B: still protected".
20. So the first questions never change. Is the other side healthy, and can it carry everything alone?
    - Visuals: side B's path pulses. Note "Planned work on the other side stops until this one is repaired."
21. Most faults end on static bypass. An inverter fault goes there at once.
    - Visuals: fault list on the left. UPS cutaway: inverter glows red, load on bypass.
22. Capacitors on the DC bus dry out with age.
    - Visuals: capacitor bank glows amber, a wisp of smoke; load on bypass.
23. Fans wear out too, and filters clog. Capacitors and fans are both replaced on a schedule, before they fail.
    - Visuals: two roof fans stopped, heat sinks glowing. Note "Typical life: 5 to 7 years".
24. Overload: the inverter can run above its rating only briefly, then it transfers too.
    - Visuals: output flow red and fast, output breaker glowing. Note "Typical: 125% for 10 minutes".
25. The battery has its own failure, thermal runaway: a block heats, draws more charging current, and heats more. Lead-acid and lithium fail in different ways, so follow the site's plan for its chemistry.
    - Visuals: four blocks glowing red, smoke. Note "Lead-acid shown. Lithium has its own management system and fire plan."
    - Pause: 0.4

## What a tech checks

26. So what does a technician check? Five things.
    - Visuals: checklist, five lines.
27. Readings on every block, trended, because the string's total voltage can hide one bad block.
    - Visuals: battery cabinets, one block amber.
28. Battery room temperature, because heat shortens battery life fast.
    - Visuals: battery cabinets. Note "Typical for lead-acid: held near 77°F".
29. The alarms and the event log, for transfers nobody noticed.
    - Visuals: the display on the closed cabinet door.
30. The age of the capacitors and fans, against the manufacturer's schedule.
    - Visuals: capacitor bank and roof fans.
31. And a planned transfer to bypass and back, under a written procedure, to prove both paths work.
    - Visuals: load moves to static bypass, then back to the inverter.
    - Pause: 0.4

## The one line

32. One line to keep for an interview.
    - Visuals: the three-path one-line, on the inverter.
33. On double conversion there is nothing to switch. On bypass there is nothing protecting the load.
    - Visuals: quote card. The one-line goes from the inverter path to the bypass path; the battery is left out of the path.
    - Pause: 0.6

## Recap

34. Three questions. One: in normal running, what feeds the load?
    - Visuals: recap card, question 1 of 3.
    - Pause: 1.6
35. The inverter, always.
    - Visuals: answer 1 revealed.
36. Two: the display says load on static bypass. What has that side lost?
    - Visuals: question 2 of 3.
    - Pause: 1.6
37. Its battery protection. It is on raw source power.
    - Visuals: answer 2 revealed.
38. Three: why is the string's total voltage not enough to trust a battery?
    - Visuals: question 3 of 3.
    - Pause: 1.6
39. Because one weak or open block can hide inside a normal total.
    - Visuals: answer 3 revealed.
    - Pause: 0.5
40. Next time: switchgear, breakers and arc flash.
    - Visuals: end card. "Next: Switchgear, breakers and arc flash."
