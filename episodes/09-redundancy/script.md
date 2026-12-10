---
id: 09-redundancy
episode: 9
title: Redundancy: N, N+1 and 2N
track: Ops
courseDay: 10
next: Maintenance and MOPs
titleCard: 4
endCard: 3.5
gap: 0.2
---

# Episode 9: Redundancy: N, N+1 and 2N

Narration script. Each numbered item is one segment: one or two sentences, read as one voice
clip. The `Visuals` line says what the segment drives on screen. `Pause` adds silence after the
clip, in seconds. Keep the numbering continuous: the composition refers to segments as s01, s02
and so on, and `npm run timings` / `npm run tts` read this file.

Accuracy rules for this episode: the unit counts are this example site's, and say so; "below
half" for a 2N side follows from the definition; the ride-through time is typical. The episode
describes schemes by counting units. It does not say what any named standard or tier certifies,
and it notes that distributed-redundant and block-redundant designs exist.

## Hook

1. N is what the load needs. Everything after the N is what you can lose.
   - Visuals: whole site, roof off. Badges land on the units the load needs (N, blue), then on the spares (+1, green).
2. That is all redundancy is: counting what you need, and counting your spares.
   - Visuals: a unit counter for the generators draws in: needs 1, installed 2, available 2, "N+1".
3. Let's count on an example site, then see how the count goes wrong.
   - Visuals: the counter flips to "one out for service: N", then back.
   - Pause: 0.4

## N, N+1 and 2N

4. Start with the load. Say it needs three cooling units running, so N is three.
   - Visuals: 2D diagram, first of three panels: a load bar that needs three units, three units feeding it.
5. With exactly N, there is no margin. Lose one unit, to a failure or to maintenance, and the hall is short.
   - Visuals: one unit fails. The load bar shows 2 of 3 and turns red.
6. So add one spare. That is N+1: four units installed where three are needed.
   - Visuals: second panel: four units, the fourth outlined green as the spare.
7. Now any one unit can fail, or come out for service, and the load never notices.
   - Visuals: one unit fails; the load bar stays at 3 of 3, green.
8. But that spare shares the pipes, the bus and the controls with the rest. One shared part can still take all four down.
   - Visuals: the shared header under the four units turns red; all four go grey and the load bar empties.
9. 2N goes further: two complete systems, side A and side B, each able to carry the whole load alone.
   - Visuals: third panel: three units on side A (blue) and three on side B (orange), each with its own path to the load.
10. Lose a unit, a pipe, or a whole side, and the other side carries on.
    - Visuals: side A goes dark, path and all. Side B still shows 3 of 3.
11. Real sites mix these, and some share spares across blocks of equipment: distributed redundant and block redundant designs. Formal ratings come from published standards, so describe what you can count.
    - Visuals: all three panels lit. Note "Also: distributed redundant, block redundant". Note "This episode counts units. Ratings and tiers belong to the standards that define them."
    - Pause: 0.4

## On this site

12. Now find them on a site. This is one example layout. Your site's own drawings are the authority.
    - Visuals: whole site again. Tag "One example site. The counts are this example's."
13. Generators first. This load needs one, and there are two: N+1.
    - Visuals: camera on the generator yard. Badges N and +1. Counter "Generators: needs 1, installed 2".
14. The UPS is built twice, on side A and on side B. That is 2N, and it runs all the way to two power supplies in every server.
    - Visuals: camera high over the building: UPS A at one end, side B at the other, blue and orange feeds meeting at the racks. Counter "UPS: 2N".
15. In the plant, one chiller carries the load and a second stands ready: N+1 again.
    - Visuals: camera on the chiller plant. Badges N and +1. Counter "Chillers: needs 1, installed 2".
16. The hall has six CRAHs, computer room air handlers, where five are enough. One spare, shared by the whole room.
    - Visuals: camera along the CRAH gallery. Six badges, five N and one +1. Counter "CRAHs: needs 5, installed 6".
17. So one site can be 2N on power and N+1 on cooling. Always ask about each system separately.
    - Visuals: wide site. Four small counters side by side: generators N+1, UPS 2N, chillers N+1, CRAHs N+1.
    - Pause: 0.4

## The catch

18. Here is the catch. Redundancy is a count, and maintenance changes the count.
    - Visuals: chiller plant with a timeline under the chapter bar: normal, chiller 2 out, chiller 1 trips, riding on stored water.
19. Normal running: two chillers, one needed. The plant is at N+1.
    - Visuals: timeline at "Normal". Counter: available 2, "N+1".
20. Chiller 2 comes out for its yearly service. Nothing is wrong, but the plant is now at N.
    - Visuals: chiller 2 badge turns amber, "out for service". Counter: available 1, "N". Timeline lane turns amber.
21. Then chiller 1 trips. With the spare already apart, nothing is left to start.
    - Visuals: chiller 1 badge turns red. Water and air flows stop. Counter: available 0, "Below N". Lane turns red.
22. The hall lives on the cold water stored in its pipes and tank, typically for minutes, while the temperature climbs.
    - Visuals: callout on the buffer tank "Stored cold water: typically minutes". Callout on the hall "Inlet air warming".
23. N+1 covers one unit out, for maintenance or for a failure. Not both at once.
    - Visuals: note "N+1 during maintenance is N."
    - Pause: 0.3
24. The second catch is load. In 2N, each side must be able to carry both halves.
    - Visuals: rack from the rear, side A blue and side B orange. Two load bars: each side at 42 percent of its rating (example).
25. So each side normally runs below half of its rating. Lose side A, and side B doubles, and holds.
    - Visuals: side A goes dark on the rack. Bar A drops to zero, bar B rises to 84 percent, green.
26. Let the load creep past half on each side, and the same failure overloads the survivor. The redundancy was only on the drawing.
    - Visuals: second pair of bars: 60 percent each, then side B at 120 percent, red, "overload".
27. And every server needs one cord on each side, or it goes down with its side.
    - Visuals: camera closes on the two power supplies of one server. Callouts "Cord to A", "Cord to B".
    - Pause: 0.4

## What a tech checks

28. So before any unit comes out of service, a technician answers four questions.
    - Visuals: four tiles: what the load needs, what is available, what is left during the work, what the next failure does.
29. One: what does the load need right now? That is N today, not on the day the site was built.
    - Visuals: checklist on the left, chiller on the right, running.
30. Two: what is really available? A unit in alarm, or one left out of automatic, does not count.
    - Visuals: generators: one has failed to start and only the other is on the bus.
31. Three: what will the site be at while this unit is out?
    - Visuals: UPS on maintenance bypass: the wraparound path carries the load, the UPS is dark inside.
32. Four: what would the next failure do, and how fast can this unit go back?
    - Visuals: rack with side A lost: every server on its B supply alone.
    - Pause: 0.4

## The one line

33. One line to keep for an interview.
    - Visuals: three chips: N+1 now, N during the work, N+1 when restored.
34. Before you take a unit out, say what the site is at now, and what it will be at when you are done.
    - Visuals: quote card under the chips.
    - Pause: 0.6

## Recap

35. Three questions. One: what does N stand for?
    - Visuals: recap card, question 1 of 3.
    - Pause: 1.6
36. The number of units the load needs, with no spare.
    - Visuals: answer 1 revealed.
37. Two: a plant built N+1 has one unit out for service. What is it at now?
    - Visuals: question 2 of 3.
    - Pause: 1.6
38. N. One more failure, and it cannot carry the load.
    - Visuals: answer 2 revealed.
39. Three: in a 2N design, how heavily can each side be loaded?
    - Visuals: question 3 of 3.
    - Pause: 1.6
40. Below half of its rating, so one side can carry everything.
    - Visuals: answer 3 revealed.
    - Pause: 0.5
41. Next time: maintenance and MOPs, and how risky work is made boring.
    - Visuals: end card. "Next: Maintenance and MOPs."
