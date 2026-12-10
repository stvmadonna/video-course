---
id: 06-chilled-water-chillers
episode: 6
title: Chilled water and chillers
track: Cooling
courseDay: 8
next: Cooling towers
titleCard: 4
endCard: 3.5
gap: 0.2
---

# Episode 6: Chilled water and chillers

Narration script. Each numbered item is one segment: one or two sentences, read as one voice
clip. The `Visuals` line says what the segment drives on screen. `Pause` adds silence after the
clip, in seconds. Keep the numbering continuous: the composition refers to segments as s01, s02
and so on, and `npm run timings` / `npm run tts` read this file.

Accuracy rules for this episode: every temperature and time is typical and says so; setpoints
are site settings; the plant shown is the water-cooled chiller plant layout, one common layout,
and the script names the usual alternatives (air-cooled chillers, outside air and evaporation,
liquid to the chips). Refrigerant pressures are left out on purpose: they depend on the
refrigerant and the machine.

## Hook

1. Every watt a server uses turns into heat. In this kind of plant, that heat leaves the building as warm water.
   - Visuals: whole site with the roof off, water and air flows only. Callout on the racks "Every watt becomes heat", then on the pipes "It leaves as warm water".
2. Three loops carry it out: air in the hall, chilled water in the middle, and condenser water out to the cooling towers.
   - Visuals: same shot. The three loops are named in order. The eight-stop heat path strip draws in under the chapter bar and its stops light.
3. This episode follows the middle loop, and the machine at its centre: the chiller.
   - Visuals: camera moves in on the plant room. Callout "The chiller". Stops 4 and 5 stay lit.
   - Pause: 0.4

## The heat path

4. Follow the heat. Server fans blow it into the hall air, and the hot air is drawn into a CRAH, a computer room air handler.
   - Visuals: site close-up on the racks and the row of CRAHs. Supply air in pale blue, hot air in pale red. Callouts "Servers", "Hot air", "CRAH".
5. There, a coil full of chilled water takes the heat out of the air. The water leaves warmer and flows back to the plant.
   - Visuals: same shot, camera slides to the pipes over the CRAHs. Callouts "Chilled water supply" (blue) and "Return, warmer" (orange).
6. The chiller moves that heat into a second loop, the condenser water. Cooling towers outside give it to the sky.
   - Visuals: camera moves to the plant room and the towers. Callouts "Chiller", "Condenser water", "Cooling towers".
7. This is a water-cooled chiller plant, one common layout. Other sites use air-cooled chillers, outside air and evaporation, or liquid piped straight to the chips.
   - Visuals: wide shot again. Banner "One common layout: a water-cooled chiller plant", with the alternatives listed under it.
   - Pause: 0.4

## The chilled water loop

8. The chilled water loop is closed. The same treated water goes round for years.
   - Visuals: 2D loop diagram draws in: servers, CRAH, chiller, tower, joined by the three loops. Then the air and condenser loops dim and the chilled water loop stays bright.
9. Typical numbers: it leaves the chiller near 58 degrees Fahrenheit and comes back near 70. Real setpoints are site settings.
   - Visuals: temperature labels appear on the two legs: supply 58°F, return 70°F. Legend "Every temperature shown is typical".
10. Pumps drive the loop: usually one lead and one standby.
    - Visuals: pump symbol appears on the supply leg. Callout "Pumps: one lead, one standby".
    - Pause: 0.4

## Inside a chiller

11. Now the chiller. It does not make cold. It moves heat, using a refrigerant that boils and condenses.
    - Visuals: chiller, closed, then the cutaway opens. Callouts "Chilled water in and out" and "Condenser water in and out" on the pipes.
12. In the evaporator, cold liquid refrigerant boils around tubes full of chilled water. Boiling takes heat, and that heat comes out of the water.
    - Visuals: callout "1 · Evaporator". Chilled water flow turns from orange to blue along the shell.
13. The compressor squeezes that vapour. Its pressure and temperature jump.
    - Visuals: callout "2 · Compressor". Impeller spinning.
14. In the condenser, the hot vapour turns back to liquid on tubes full of condenser water, and hands the heat over.
    - Visuals: callout "3 · Condenser". Condenser water flow turns from teal to red.
15. An expansion valve drops the pressure, the liquid turns cold again, and the cycle repeats. The two water loops never mix.
    - Visuals: callout "4 · Expansion valve". Note "The two waters never mix. The refrigerant carries the heat across."
    - Pause: 0.4

## Pumps and free cooling

16. Each pump has a VFD, a variable frequency drive, setting its speed. A pressure sensor out on the loop tells the pumps how hard to work, so flow follows load.
    - Visuals: chilled water pumps, cutaway. Callouts "Lead pump", "Standby pump", "VFD", "Differential pressure sensor".
17. If the lead pump's drive trips, the standby should start within seconds.
    - Visuals: explorer state `vfd`: drive 1 shows a fault, pump 1 stops, pump 2 runs. Callouts change to match.
18. When it is cold enough outside, the plant can rest the compressors. This is free cooling.
    - Visuals: loop diagram again. The chiller between the two water loops becomes a plate heat exchanger; tower water runs colder than the chilled water. Flag "Compressors resting".
19. Tower water and chilled water pass on opposite sides of thin steel plates. Heat crosses the plates, and the two waters never touch.
    - Visuals: plate heat exchanger, cutaway. Callouts "Tower water" and "Chilled water", then "Plates".
20. On a mild day the exchanger takes part of the heat and a chiller finishes the job. On a hot day it is valved off.
    - Visuals: explorer state `part`, tag "Mild day: partial free cooling"; then state `summer`, flows stop, tag "Hot day: valved off, chillers do all the work".
    - Pause: 0.4

## A chiller trip

21. Now a failure: the running chiller trips. The times shown are one example.
    - Visuals: timeline under the chapter bar. Chiller cutaway, running normally. Tag "One example. Times are typical."
22. A safety cutout stops the compressor. Here it is high condenser pressure. Low evaporator temperature, surge and low oil pressure are others.
    - Visuals: explorer state `head` (condenser tubes glow, panel red), then `lowevap`, `surge` and `oil` in turn, each named by a callout.
23. The pumps keep running, so water still circulates. But nothing is taking the heat out of it.
    - Visuals: site, plant room close-up. Callouts "Chiller 1: tripped", "Pumps: still running". Trend panel: chilled water supply starts to climb.
24. The building management system, the BMS, calls the standby chiller. It needs minutes to prove flow and step through its start.
    - Visuals: callout "Chiller 2: starting". Timeline "30 s, standby called".
25. Until then the hall lives on the cold water already in the pipes and the buffer tank. That is thermal ride-through.
    - Visuals: callout "Buffer tank: stored cold water". Timeline lane "Stored cold water". Trend still climbing.
26. The standby loads up, and the supply temperature peaks and comes back down. Now the site has no spare chiller.
    - Visuals: callout "Chiller 2: running, no spare left". Trend peaks and falls back.
27. And nobody resets the tripped chiller until the cause is known. If the cause is shared, the standby is next.
    - Visuals: callout "Chiller 1: no reset until the cause is known". Timeline "Find the cause".
    - Pause: 0.4

## What a tech checks

28. So what does a technician check? Four things.
    - Visuals: four tiles: approach temperatures, pumps, differential pressure and valves, rotation.
29. Approach temperatures on each chiller, logged daily. A gap that widens over weeks means fouled tubes.
    - Visuals: chiller cutaway. Callouts "Evaporator approach" and "Condenser approach". Note with the definition.
30. Pump vibration, bearings and seals. A growl, a hot bearing or a drip are early signs.
    - Visuals: pump close-up, explorer states `bearing` and `seal`. Callouts "Hot bearing", "Seal drip".
31. Differential pressure on the loop against its setpoint, and every valve back in position after maintenance.
    - Visuals: pumps; callout on the differential pressure sensor, then explorer state `valve`: one isolation valve left shut.
32. And rotation: lead and standby swap on a schedule, so the standby is proven before it is needed.
    - Visuals: both pumps. Callouts "Lead this time" and "Standby, proven by rotation". Note "Typical: monthly".
    - Pause: 0.4

## The one line

33. One line to keep for an interview.
    - Visuals: the loop diagram returns, small, above the quote card.
34. Chillers don't make cold. They move heat, and the tower gets rid of it.
    - Visuals: quote card. On "move heat" the chiller is ringed; on "the tower" the tower is ringed.
    - Pause: 0.6

## Recap

35. Three questions. One: what happens to the refrigerant in the evaporator?
    - Visuals: recap card, question 1 of 3.
    - Pause: 1.6
36. It boils, and takes heat out of the chilled water.
    - Visuals: answer 1 revealed.
37. Two: a chiller trips. What keeps the hall cool for the next few minutes?
    - Visuals: question 2 of 3.
    - Pause: 1.6
38. The cold water already in the loop, as long as the pumps and fans keep running.
    - Visuals: answer 2 revealed.
39. Three: what is free cooling?
    - Visuals: question 3 of 3.
    - Pause: 1.6
40. Cold tower water cools the chilled water through a plate heat exchanger, and the compressors rest.
    - Visuals: answer 3 revealed.
    - Pause: 0.5
41. Next time: cooling towers, where the heat finally leaves.
    - Visuals: end card. "Next: Cooling towers."
