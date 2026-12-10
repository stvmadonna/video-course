---
id: 07-cooling-towers
episode: 7
title: Cooling towers
track: Cooling
courseDay: 7
next: CRAHs and containment
titleCard: 4
endCard: 3.5
gap: 0.2
---

# Episode 7: Cooling towers

Narration script. Each numbered item is one segment: one or two sentences, read as one voice
clip. The `Visuals` line says what the segment drives on screen. `Pause` adds silence after the
clip, in seconds. Keep the numbering continuous: the composition refers to segments as s01, s02
and so on, and `npm run timings` / `npm run tts` read this file.

Accuracy rules for this episode: every temperature, week and reading is typical or one example
and says so. The tower shown is a crossflow tower, one common design, and the script names the
usual alternatives (counterflow towers, closed circuit coolers, dry coolers, adiabatic systems).
Legionella is a regulated subject: the script states the principle only and says that the site's
water management plan and site procedures govern. No treatment chemical, dose or test interval is
given as a rule.

## Hook

1. Every bit of heat the hall makes ends up here, at the cooling tower. This is where it finally leaves the site.
   - Visuals: whole site seen from the yard, towers in front, water and air flows only. Callout "Where the heat leaves".
2. It leaves mostly by evaporation. A small part of the water turns to vapour, and takes the heat into the sky with it.
   - Visuals: same shot. The eight-stop heat path strip draws in; the last three stops light. Callouts "Condenser water" and "Evaporation".
3. This episode opens up one tower cell, then looks at the water that keeps it healthy.
   - Visuals: camera moves in on one cell. Callout "One cell".
   - Pause: 0.4

## Inside a cell

4. Warm condenser water from the chillers arrives at the top. A hot water basin spreads it through rows of nozzles.
   - Visuals: tower cell, closed, then the cutaway opens. Callout "1 · Hot water basin and nozzles".
5. It falls through the fill: sheets of textured plastic that spread the water into a thin film.
   - Visuals: callout "2 · Fill". Water streaks falling through the fill.
6. A big, slow fan on top pulls outside air in through the louvers and across the falling water.
   - Visuals: callouts "3 · Fan" and "Louvers". Air streaks crossing the fill and rising to the fan.
7. Drift eliminators, rows of zig-zag blades, catch droplets so they do not blow out with the air.
   - Visuals: callout "4 · Drift eliminators".
8. The cooled water collects in the cold water basin, and pumps send it back to the chillers.
   - Visuals: callout "5 · Cold water basin". Outlet flow leaving, in teal.
9. This is a crossflow tower, one common design. Other sites use counterflow towers, closed circuit coolers, dry coolers or adiabatic systems.
   - Visuals: banner "One common design: a crossflow cooling tower", with the alternatives listed under it.
   - Pause: 0.4

## Why evaporation works

10. Evaporation does the work. Turning water into vapour takes a lot of heat, and that heat comes out of the water left behind.
    - Visuals: loop diagram, condenser water loop bright, the others dim. Heat chevrons leave the tower. Callout "Evaporation takes the heat".
11. But there is a limit: the wet-bulb temperature. It is the lowest temperature evaporation can reach in today's air.
    - Visuals: a temperature scale draws in under the diagram. The wet-bulb marker lands, with a hatched zone below it: "A tower cannot cool below this".
12. The approach is how close the tower gets: the water leaving the tower, minus the wet-bulb.
    - Visuals: marker "Water out" lands above the wet-bulb marker. A bracket between them is named "Approach".
13. Typical numbers: water in near 95 degrees Fahrenheit, out near 85, on a day with a wet-bulb of 78. That is an approach of 7 degrees.
    - Visuals: markers take their typical values: in 95°F, out 85°F, wet-bulb 78°F, approach 7°F. Tag "typical".
    - Pause: 0.4

## Water and weather

14. Evaporation leaves the minerals behind, so the water gets more concentrated. Blowdown drains some away, and make-up water replaces what is lost.
    - Visuals: tower cutaway. Callouts "Make-up valve: fresh water in" and "Blowdown valve: minerals out".
15. Cycles of concentration tracks this: how many times more concentrated the tower water is than the make-up water.
    - Visuals: panel "Cycles of concentration = minerals in the tower water ÷ minerals in the make-up water". Note that the target is a site setting.
16. If treatment slips, minerals plate out as scale, on the fill and inside the chiller's tubes.
    - Visuals: explorer state `scale`: crust on the fill, dry streaks. Callout "Scale".
17. Warm, open water also grows bacteria, including Legionella, a health hazard. The site's water management plan governs testing, treatment and cleaning.
    - Visuals: explorer state `bio`. Callout "Bacteria growth". Note "Legionella is a regulated subject. The site's water management plan governs."
18. In winter the risk is ice, so basin heaters keep an idle basin from freezing.
    - Visuals: explorer state `freeze`: ice on the louvers. Callouts "Ice on the louvers" and "Basin heater".
19. In summer the risk is margin. On a hot, humid day the wet-bulb is high, and the tower has the least to give.
    - Visuals: the temperature scale again, without numbers. The wet-bulb marker slides up and pushes the water leaving the tower up with it. Note on telling weather from a tower problem.
    - Pause: 0.4

## A fouling tower

20. Here is a slow failure, over six weeks. The times and numbers are one example.
    - Visuals: timeline under the chapter bar. Tower cutaway, healthy. Trend panel: approach and water to the chillers, flat.
21. Week one: water treatment slips. Nothing alarms, and the minerals start to concentrate.
    - Visuals: callouts "Chemical feed: stopped" and "Blowdown valve: stuck shut". Conductivity reading climbs.
22. By week four scale has formed, and the approach has widened from 7 degrees to 10.
    - Visuals: explorer state `scale`. Trend: approach steps up. Callout "Scale on the fill, plugged nozzles".
23. By week six the chiller is working harder. Its condenser pressure is up, and still no alarm has sounded.
    - Visuals: chiller cutaway, explorer state `head`: condenser tubes glow. Callout "Condenser pressure: high".
24. Then the first hot, humid afternoon. The tower cannot shed the heat, and chiller one trips on high condenser pressure.
    - Visuals: site, plant room. Callout "Chiller 1: tripped". Trend: water to the chillers peaks.
25. The standby starts on the same warm water, and trips on the same cutout. A spare does not protect against a shared cause.
    - Visuals: callouts "Chiller 2: tripped too" and "Same warm tower water". Timeline "+5 min".
    - Pause: 0.4

## What a tech checks

26. So what does a technician check? Five things.
    - Visuals: five tiles: basin level, fan and gearbox, chemistry log, fill, Legionella controls.
27. Basin level and make-up water. A basin can empty in well under an hour, and then the pumps lose suction.
    - Visuals: tower, explorer state `makeup`: basin low. Callouts "Make-up valve" and "Basin level: low".
28. The fan and its gearbox: oil level, noise and vibration.
    - Visuals: top of the tower, explorer state `fan`. Callouts "Gearbox" and "Vibration switch".
29. The water chemistry log, and the approach trend beside it.
    - Visuals: two small trend panels: conductivity and approach, both creeping up over six weeks. Note "Typical. Judge the trend."
30. The fill, the nozzles and the drift eliminators: clean, wet all over, and undamaged.
    - Visuals: tower cutaway. Callouts on the three parts.
31. And the Legionella controls that the water management plan calls for. Site procedures govern that work.
    - Visuals: explorer state `bio`. Note "Principle only. The water management plan and site procedures govern this work."
    - Pause: 0.4

## The one line

32. One line to keep for an interview.
    - Visuals: the temperature scale returns, small, above the quote card.
33. Watch the approach. A tower that is slowly losing shows it there first.
    - Visuals: quote card. On the scale the approach bracket widens, slowly.
    - Pause: 0.6

## Recap

34. Three questions. One: what is the lowest temperature a tower can cool water toward?
    - Visuals: recap card, question 1 of 3.
    - Pause: 1.6
35. The outdoor wet-bulb temperature. The approach is the gap that remains.
    - Visuals: answer 1 revealed.
36. Two: why does a tower need blowdown and make-up water?
    - Visuals: question 2 of 3.
    - Pause: 1.6
37. Evaporation leaves minerals behind. Blowdown drains them away, and make-up replaces the water.
    - Visuals: answer 2 revealed.
38. Three: on a hot day both chillers trip, one after the other. Why did the spare not help?
    - Visuals: question 3 of 3.
    - Pause: 1.6
39. They shared a cause: the same warm tower water.
    - Visuals: answer 3 revealed.
    - Pause: 0.5
40. Next time: CRAHs and containment, the air side of the hall.
    - Visuals: end card naming episode 8.
