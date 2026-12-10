---
id: 08-crahs-containment
episode: 8
title: CRAHs and containment
track: Cooling
courseDay: 6
next: Redundancy: N, N+1 and 2N
titleCard: 4
endCard: 3.5
gap: 0.2
---

# Episode 8: CRAHs and containment

Narration script. Each numbered item is one segment: one or two sentences, read as one voice
clip. The `Visuals` line says what the segment drives on screen. `Pause` adds silence after the
clip, in seconds. Keep the numbering continuous: the composition refers to segments as s01, s02
and so on, and `npm run timings` / `npm run tts` read this file.

Accuracy rules for this episode: every temperature, speed and time is typical or one example
and says so. The hall shown has room-level CRAHs and a contained hot aisle, one common layout,
and the script names the usual alternatives (raised floor, fan walls, liquid cooling at the
rack; on screen also contained cold aisles, air handlers, in-row and rear-door coolers). The
inlet range is the ASHRAE recommended range, given as a guideline: setpoints and the dew point
limit are site settings. Repair steps are not given: the fan swap is named, not described.

## Hook

1. A server cares about one thing in this room: the temperature of the air at its inlet.
   - Visuals: the data hall model, cool air arriving at the rack fronts. Callout "Server inlet" on a rack front.
2. Everything else in the hall exists to control that one number.
   - Visuals: same shot. The heat path strip draws in with its first three stops lit. Callouts "The cooler", "Hot aisle, closed in" and "Rack inlet sensors".
3. This episode opens up the cooler, a computer room air handler, or CRAH, then follows the air around the hall.
   - Visuals: camera moves toward the CRAH at the end of the room. Callout "CRAH: computer room air handler".
   - Pause: 0.4

## Inside a CRAH

4. Warm air from the hall enters at the top, and passes through filters that keep dust off the coil.
   - Visuals: CRAH, closed, then the cutaway opens. Warm air streaks enter at the top. Callout "1 · Filters".
5. Then it crosses the coil: copper tubes with thin fins, full of chilled water from the plant.
   - Visuals: callout "2 · Chilled water coil". Water dots run through the coil, blue going in and orange coming out.
6. The air gives its heat to the water. A control valve meters how much water flows through the coil.
   - Visuals: callout "3 · Control valve". Water dots leave the coil orange.
7. Fans at the bottom pull the air through, and push it back out to the room, cool.
   - Visuals: callout "4 · Fans". Callouts "Warm air in, typical: about 95°F" and "Cool air out, typical: about 72°F".
8. Sensors watch the return and supply air, and a controller runs the valve and the fans.
   - Visuals: callouts "5 · Air sensors" and "Controller".
9. A CRAH has no compressor: it needs chilled water from a plant. A CRAC, a computer room air conditioner, has its own compressor and refrigerant.
   - Visuals: banner "CRAH: a chilled water coil. CRAC: its own compressor and refrigerant", with other cooler types listed under it.
   - Pause: 0.4

## The air path

10. Now the room. The CRAH blows cool air into the room, and server fans pull it in at the front of each rack.
    - Visuals: the data hall model with its air streaks. Callouts "CRAH" and "Cold aisle".
11. Inside the servers the air picks up heat, typically 20 to 30 degrees, and comes out the back.
    - Visuals: air streaks through the racks turn from blue to orange. Callout "Typical: 20 to 30°F warmer".
12. The backs face each other across a hot aisle, closed in with doors and a roof. That is containment.
    - Visuals: callout "Hot aisle containment", on the glass doors and roof panels.
13. The hot air rises into the ceiling space and returns to the top of the CRAH.
    - Visuals: return air streaks along the ceiling to the CRAH. Callout "Ceiling return".
14. Mixing is the enemy. An open door or a missing blanking panel lets hot air leak back to the server inlets.
    - Visuals: explorer state `door`, then `hot`: the door swings open and hot air spills round to the rack fronts; then a blanking panel is missing and hot air loops forward. Callouts "Door left open", "Missing blanking panel".
15. This is one common layout. Other halls use a raised floor, fan walls, or liquid cooling at the rack.
    - Visuals: banner "One common layout: room coolers and a contained hot aisle", with the alternatives listed under it.
    - Pause: 0.4

## What it controls

16. The CRAH controls two things. The valve holds the supply air temperature: more water through the coil, cooler air.
    - Visuals: loop diagram, air loop and chilled water loop bright. The valve symbol on the chilled water loop opens. Flag on the CRAH "Valve: holds the supply air temperature". Two sliders move together: more water, cooler supply air.
17. The target is the server inlet. A widely used guideline, from ASHRAE, recommends about 64 to 81 degrees there.
    - Visuals: an inlet temperature scale under the diagram: the recommended band 64.4 to 80.6°F, with a marker "Rack inlet" inside it.
18. The fans hold the airflow. In many halls their speed follows the small pressure difference between the cold and hot sides.
    - Visuals: the data hall model. Callout "Pressure sensor: fan speed follows it".
19. The setpoints are site settings. So is the dew point limit that keeps cold pipes and coils dry.
    - Visuals: callout "Humidity sensor: reports dew point". Note "Setpoints and limits are site settings."
    - Pause: 0.4

## When things fail

20. Now a failure: one of the three fans in a CRAH stops. The times and numbers here are one example.
    - Visuals: timeline, "0 s: a fan fails". CRAH, explorer state `fan`: the middle fan stops and glows, its damper shuts. Trend panels: nearest rack inlet, and fan speed.
21. That unit loses about a third of its airflow. Within seconds the controls speed up the other fans to cover.
    - Visuals: timeline, "10 s: the room compensates". Callouts "Fan 2: stopped" and "Fans 1 and 3: faster". Fan speed trend rises.
22. A few minutes later the racks nearest the unit read a few degrees warmer. The rest of the hall holds.
    - Visuals: timeline, "3 min: a local warm-up". The data hall model. Callout "Nearest racks: 3 to 5°F warmer", marked typical. Inlet trend rises, staying under the limit line.
23. Nothing is in danger, but the spare capacity is now in use until a technician swaps the fan.
    - Visuals: timeline, "10 min: tech on site", then "45 min: fan swapped". CRAH again, three fans running. Lane under the timeline: spare airflow, in hand, then in use, then restored.
24. Other failures are quieter. A valve stuck shut blows hot air into the cold aisle, which is worse than a unit that is off.
    - Visuals: CRAH, explorer state `valve`: water stops, the air leaves as hot as it came in. Callouts "Valve: stuck shut" and "Supply air as warm as return air".
25. A drifting sensor makes a unit under-cool while it reports that all is well. Independent rack sensors catch it.
    - Visuals: explorer state `sensor`. Callout "Supply sensor: reads low" and "Rack sensors disagree".
26. And after a power blip, every unit should restart by itself. One that waits for a person leaves the hall warming.
    - Visuals: explorer state `restart`: all three fans stopped. Callout "Standby: waiting for a manual restart".
    - Pause: 0.4

## What a tech checks

27. So what does a technician check? Five things.
    - Visuals: five tiles: filter pressure drop, valve stroke, sensor calibration, leak detection, containment.
28. Filter pressure drop. Filters are changed when the drop reaches its limit, not by the calendar alone.
    - Visuals: CRAH, explorer state `filter`. Callouts "Filter pressure switch" and "Filters: loaded with dust".
29. The valve: stroked fully open and fully shut, with the supply air following the command.
    - Visuals: close on the control valve and its actuator. Callout "Valve and actuator".
30. The sensors: compared against a calibrated meter, and against the rack inlet sensors.
    - Visuals: explorer state `sensor`. Callouts "Supply air sensor" and "Return air sensor".
31. Leak detection under the unit and along the pipes, tested.
    - Visuals: explorer state `leak`. Callouts "Leak detector" and "Drain pan".
32. And containment: doors closed, panels in place, and a blanking panel in every empty slot.
    - Visuals: the data hall model. Callouts "Doors closed", "Blanking panels in".
    - Pause: 0.4

## The one line

33. One line to keep for an interview.
    - Visuals: the inlet temperature scale, small and without numbers, above the quote card.
34. Measure at the server inlet. That is the only temperature the load feels.
    - Visuals: quote card.
    - Pause: 0.6

## Recap

35. Three questions. One: what is the difference between a CRAH and a CRAC?
    - Visuals: recap card, question 1 of 3.
    - Pause: 1.6
36. A CRAH uses chilled water from a plant. A CRAC has its own compressor and refrigerant.
    - Visuals: answer 1 revealed.
37. Two: a containment door is left open. What happens at the server inlets nearby?
    - Visuals: question 2 of 3.
    - Pause: 1.6
38. Hot air leaks back and mixes with the supply, so those inlets get warmer.
    - Visuals: answer 2 revealed.
39. Three: supply air is as warm as return air, but the screen shows the valve fully open. Why?
    - Visuals: question 3 of 3.
    - Pause: 1.6
40. The valve is stuck shut, or its actuator has failed. No water is flowing through the coil.
    - Visuals: answer 3 revealed.
    - Pause: 0.5
41. Next time: redundancy. What N, N plus one and two N really mean.
    - Visuals: end card naming episode 9.
