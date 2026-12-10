---
id: 11-the-2am-call
episode: 11
title: The 2 AM call
track: Ops
courseDay: 12
next: Controls: layers and signals
titleCard: 4
endCard: 3.5
gap: 0.2
---

# Episode 11: The 2 AM call

Narration script. Each numbered item is one segment: one or two sentences, read as one voice
clip. The `Visuals` line says what the segment drives on screen. `Pause` adds silence after the
clip, in seconds. Keep the numbering continuous: the composition refers to segments as s01, s02
and so on, and `npm run timings` / `npm run tts` read this file.

Accuracy rules for this episode: one made-up incident runs through it (a fan fails in one air
handler in an N+1 gallery). Every clock time, temperature and fan speed on screen is an example
and is labelled so. Escalation paths, severity levels and who must be called are operator
specific: the episode shows what an escalation contains and says the rest is set by each
operator. The emergency procedure on screen is a generic structure, tagged "Example format".
Safety is stated as a principle: people first, and the site's emergency procedure governs.

## Hook

1. Two in the morning. The phone rings. A high temperature alarm, in one data hall.
   - Visuals: dark frame, the site model dim behind. A phone card lights: "02:04", "High temperature · Hall 1". The hall is ringed in amber on the model.
2. You cannot fix it from the phone, and you do not have to. What you control is the first five minutes, and they decide how the next five hours go.
   - Visuals: under the phone card a short bar, "the first five minutes", fills; a long bar, "the next five hours", waits behind it.
3. So: what to ask, in what order, and what to write down.
   - Visuals: three chips: "What to ask", "In what order", "What to write down".
   - Pause: 0.4

## The first questions

4. The first question is never about the equipment. Is anyone hurt or in danger? Any smoke, fire, or water near electrical gear?
   - Visuals: question list on the left, "Safety" lit. On the right three chips appear: "Anyone hurt or in danger?", "Smoke or fire?", "Water near electrical gear?".
5. If yes, people come first, and the site's emergency procedure runs before anything else.
   - Visuals: note "People first. The site's emergency procedure runs before anything else."
6. Second: is the load still up, and how long do we have? Here the clock is how fast the air is warming. On a power call, it is battery minutes.
   - Visuals: "Load and the clock" lit. A trend of hall inlet temperature climbing toward a limit line, with its slope marked "rate of rise". Beside it a battery bar draining: "On a power call: battery minutes".
7. Third: what exactly do you see? Ask for readings, not conclusions. "It looks fine" tells you nothing. "The display says fan two fault" is something you can use.
   - Visuals: "What you see" lit. Two speech bubbles: "It looks fine." tagged "a conclusion" and dimmed; "The display says: fan 2 fault." tagged "a reading".
8. One question at a time, and repeat the answer back. A calm voice gets better answers than a fast one.
   - Visuals: the reading bubble is echoed back: "Fan 2 fault. Understood." A small log line: "02:05 written down".
   - Pause: 0.4

## Stabilise first

9. Now the rule that matters most: stabilise before you diagnose.
   - Visuals: the row of air handlers along the hall on the site model. Three chips across the top: "Stabilise", "Diagnose", "Fix". The first is lit.
10. Here, one fan has failed in a computer room air handler, a CRAH. You do not need to know why yet. You need to know the hall is still being cooled.
    - Visuals: cutaway of one CRAH with a failed fan: the middle fan is red and its air stream is gone. Callouts "One fan failed", "Coil and water: normal".
11. And it is. The neighbouring units have sped up, and they are carrying the heat. The spare unit is no longer spare.
    - Visuals: back to the row. CRAH 3 marked failed, the other five marked as needed. Counter "CRAHs": N+1 becomes N. Chip "Neighbours: fan speed 65% to 78%", tagged example.
12. So protect what is left. Planned work that leans on those units stops now, and nobody resets or restarts anything just to see what happens.
    - Visuals: a work card "Planned tonight: filter change, CRAH 5" is stamped "Paused". A second card: "No resets to see what happens."
13. Then look at the clock again. Is the temperature holding, or still climbing? Holding means you have time to think.
    - Visuals: the inlet temperature trend levels off below the limit line. Tag "holding". Log line "02:06 stable".
    - Pause: 0.4

## Read it in order

14. Now diagnose, and read the system in order. Three steps, and one warning.
    - Visuals: four tiles: alarms by time, trends, walk it, and the warning, do not trust one sensor.
15. First, the alarms, sorted by time. The earliest one is usually nearest the cause. The rest are consequences.
    - Visuals: checklist on the left. On the right an alarm list in time order: the fan fault first, then low airflow, then the neighbours' fan speed, then the hall temperature. The first row is ringed.
16. Second, the trends. If the chilled water supply is flat, the plant is fine and this is one unit. If it is climbing too, look upstream, at the chillers.
    - Visuals: two trends: chilled water supply, flat; hall inlet, up then level. Then the other case: the supply trend climbs and a chiller cutaway shows a high pressure trip.
17. Third, walk it. Someone goes to the unit and reads its own display. If the unit and the control room screen disagree, that is a finding in itself.
    - Visuals: the CRAH with the failed fan, close on its controller. Two readouts side by side: "On the unit: fan 2 fault", "On the screen: CRAH 3 airflow low". Tag "same story".
18. And the warning: do not trust one sensor. Check it against its neighbours, or against a handheld meter. And a screen where nothing moves may just have lost its link.
    - Visuals: the monitoring model: one sensor reads wrong and is flagged amber. Then the network link fails and the screens go stale. Callouts "One sensor disagrees", "Nothing moving: check the link".
    - Pause: 0.4

## Escalate and write it up

19. Escalate early, and with facts. What happened, where, since when, and what has been done. Then say when your next update will be, and keep that time.
    - Visuals: an escalation card fills line by line: what, where, since, done, next update. Tag "example".
20. Who to call, and how fast, is set by each operator. The habit is the same everywhere: an early call that turns out small costs little.
    - Visuals: note "Who to call, and how fast: set by each operator." Two bars: "called early" short, "called late" long.
21. For the fix, follow the EOP, the emergency operating procedure. It was written on a calm day by people who know the equipment. Improvising comes last.
    - Visuals: a procedure page, "Emergency operating procedure: loss of one CRAH", tagged "Example format". Its steps tick in order.
22. Afterward, write it up: the timeline, the root cause, and what will change. If you wrote the times down as you went, the timeline is already done.
    - Visuals: an incident timeline with clock times across the top: fan fault, call, stable, walked, escalated, fan replaced. The lane shows the CRAH count going from N+1 to N and back.
23. Keep it blameless, specific and dated. "Technician error" is not a root cause. Ask why the system allowed it, and give every fix an owner and a date.
    - Visuals: three chips: blameless, specific, dated. "Technician error" struck through, replaced by "Why did the system allow it?". A follow-up line with an owner and a date.
    - Pause: 0.4

## The one line

24. One line to keep for an interview.
    - Visuals: three chips, "Stabilise", "Diagnose", "Fix", each with a clock time under it.
25. Stabilise, then diagnose, then fix. And write down the time at each step.
    - Visuals: quote card.
    - Pause: 0.6

## Recap

26. Three questions. One: what is the first question on any incident call?
    - Visuals: recap card, question 1 of 3.
    - Pause: 1.6
27. Is anyone hurt or in danger?
    - Visuals: answer 1 revealed.
28. Two: a unit has failed and the hall is warm. What comes before finding the cause?
    - Visuals: question 2 of 3.
    - Pause: 1.6
29. Stabilise. Confirm the remaining units are carrying the load, and stop any work that leans on them.
    - Visuals: answer 2 revealed.
30. Three: what goes into an escalation?
    - Visuals: question 3 of 3.
    - Pause: 1.6
31. What happened, where, since when, what has been done, and the time of the next update.
    - Visuals: answer 3 revealed.
    - Pause: 0.5
32. Next time: controls, in layers, and the signals between them.
    - Visuals: end card. "Next: Controls: layers and signals."
