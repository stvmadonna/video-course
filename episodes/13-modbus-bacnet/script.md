---
id: 13-modbus-bacnet
episode: 13
title: Modbus and BACnet
track: Controls
courseDay: 5 and day 7
next: Loops and the six faults
titleCard: 4
endCard: 3.5
gap: 0.2
---

# Episode 13: Modbus and BACnet

Narration script. Each numbered item is one segment: one or two sentences, read as one voice
clip. The `Visuals` line says what the segment drives on screen. `Pause` adds silence after the
clip, in seconds. Keep the numbering continuous: the composition refers to segments as s01, s02
and so on, and `npm run timings` / `npm run tts` read this file.

Goes with the controls lessons "Modbus: numbered boxes of numbers" (course day 5) and "BACnet:
objects, properties and the priority array" (course day 7). Accuracy rules for this episode:
Modbus on the power side and BACnet on the mechanical side is a typical split, not a rule; the
register addresses, raw numbers, scale factors and command values on screen are examples and say
so; the slot a control program writes at is a site and maker choice; the five named priority
slots are the standard's own; no maker or product is named.

## Hook

1. Two languages carry most of what a datacenter's controls say to each other.
   - Visuals: BMS room model: operator screens, the server rack, a controller panel and a breaker cabinet with a power meter. Green readings run from the meter and the controller to the server and on to the screens.
2. One is numbered boxes of numbers. The other is named objects that describe themselves. They are Modbus and BACnet.
   - Visuals: callout on the power meter "Modbus: numbered boxes", callout on the controller "BACnet: named objects". Note "A typical split: Modbus on the power side, BACnet on the mechanical side. Not a rule."
   - Pause: 0.4

## Modbus

3. Modbus is the older and simpler one. A device is a table of numbered boxes called registers, and each holds one whole number.
   - Visuals: register table draws in, row by row: an address and a raw number in each row.
4. The client asks for a register by its number. The server, the device with the data, sends back what is in it.
   - Visuals: a client box and a server box beside the table. A request "register 100?" travels across; the reply "4803" travels back. Label "A server never speaks unless asked".
5. That is all. No name, no unit. What the number means is written in a document from the manufacturer, called the register map.
   - Visuals: the register map slides in beside the table, like a sheet of paper: one line of meaning for each row.
6. You meet it mostly on the power side: meters, power distribution units, battery systems and generators. That split is typical, not a rule.
   - Visuals: power distribution unit model. Callout "Display and meters" on the door; the cutaway opens and the branch circuit monitoring strips in the panel beside it are called out. Tag "Typical".
7. It travels two ways: on RS-485, a twisted pair chained from device to device, or over the ordinary network, as Modbus TCP.
   - Visuals: two small diagrams. Left: one client polling a chain of three devices, addresses 1, 2 and 3, one at a time. Right: a network switch with a client and devices on it. A gateway box joins the two.
8. Now read one. The client asks for the register at address 100, and the meter answers 4803.
   - Visuals: the register table again with the row at address 100 ringed. Read-out "Raw number: 4803".
9. The map says voltage, in tenths of a volt. So 4803 means 480.3 volts. Miss the scale and you are wrong by ten times.
   - Visuals: decode strip: raw 4803, times 0.1, equals 480.3 V. Tag "Example". Then without the scale: "4803 V", crossed out.
10. Three classic traps. First, the address. The map may call this register 40101, while on the wire it is address 100. A tool that counts the other way reads the neighbour.
    - Visuals: trap card 1. The map's number 40101 beside the wire's address 100; the ring slips one row to the neighbour and the decoded value turns red.
11. Second, a big value takes two registers, and the standard does not say which comes first. Read them backwards and you get nonsense, or a believable wrong number.
    - Visuals: trap card 2. Two registers joined as one energy total; swapped, the total becomes nonsense.
12. Third, the sign. Read a negative number the wrong way, and minus five degrees becomes six and a half thousand.
    - Visuals: trap card 3. Raw 65486 read as signed, minus 5.0 degrees; read as unsigned, 6548.6 degrees, in red.
    - Pause: 0.4

## BACnet

13. BACnet, the standard language of building automation, works the other way round. Every point is an object that describes itself.
    - Visuals: an object card draws in: "Analog Input 1", empty rows waiting.
14. Ask an analog input for its properties and it answers with a name, a present value, its units, and whether that value can be trusted.
    - Visuals: the properties fill in one at a time: object name, present value, units, status flags, reliability.
15. A tool can even ask the whole network who is there, and every device answers.
    - Visuals: a row of devices on a network line. A "Who-Is?" ripple goes out from a laptop; each device answers "I-Am" with its number.
16. It travels over the ordinary network, or on RS-485 between small controllers, where it is called MS/TP.
    - Visuals: two labels under the devices: "BACnet/IP: on the network" and "BACnet MS/TP: RS-485 between small controllers". Small note "A newer encrypted option also exists".
17. Here is the same temperature both ways. Modbus hands you 680 and leaves the meaning to the map. BACnet hands you 68 degrees, supply air temperature, no fault.
    - Visuals: side by side. Left: one register row, raw 680, and the map line it needs. Right: the object card with name, value, units and reliability. Tag "Example".
    - Pause: 0.4

## The priority array

18. One more idea. Several things may want to command the same valve: the program, an operator, a safety system.
    - Visuals: a valve at the right; three sources at the left, each with an arrow toward it: program, operator, safety system.
19. So every commandable point has sixteen slots. The lowest number that holds a value wins.
    - Visuals: the priority array draws in, sixteen rows, with the standard's names on slots 1, 2, 5, 6 and 8.
20. Here the control program writes at slot sixteen, a typical choice, and asks for 60 percent.
    - Visuals: slot 16 fills: "Control program, 60%". It wins; the valve read-out shows 60%. Tag "Typical" on the slot number, "Example" on the values.
21. For a test, an operator overrides the valve to 100 percent. That lands in slot eight, the manual operator slot, and it wins.
    - Visuals: slot 8 fills: "Operator, 100%". The "wins" marker jumps to slot 8; the valve read-out goes to 100%.
22. Test over, the operator types in 60 instead of releasing. The screen looks right, but slot eight still holds a value.
    - Visuals: slot 8 changes to 60%. Valve read-out 60%, a green tick "Looks right". Slot 8 ringed amber: "Still held".
23. Hours later the load rises and the program asks for 85. The valve does not move.
    - Visuals: a trend beside the array: the program's request climbs to 85% while the valve command stays flat at 60%. Slot 16 shows 85%, greyed; slot 8 still wins.
24. The fix is to relinquish: release the slot, so it empties and the program is back in control.
    - Visuals: slot 8 empties. The "wins" marker drops to slot 16; on the trend the valve command rises to meet the request.
    - Pause: 0.4

## What a tech checks

25. So what does a controls technician check?
    - Visuals: four tiles: map against device, overrides, hand switches, communication loss.
26. The map or the object list against the device itself. Compare the screen with the device's own display until they agree.
    - Visuals: power distribution unit model, door closed. Callouts "On the device: 480.3 V" at its display and "On the screen: 480.3 V". Example values.
27. Overrides left in place. Read the whole priority array, and release only by the site's procedure.
    - Visuals: a small priority array with slot 8 held and ringed. Note "Releasing an override: by site procedure."
28. A switch left in Hand at the equipment. It beats every command on the network, and it may not show on the screen.
    - Visuals: BMS room model, close on the pump starter: its Hand-Off-Auto switch turns to Hand and glows amber (state hand). The command flow to it stops.
29. And communication loss. A value that never changes may be a dead link, or a gateway repeating its last good number. Make sure it alarms.
    - Visuals: same room, the network switch fails (state comms): the flows to the server stop and the screens go stale. Callout "Does this raise an alarm?".
    - Pause: 0.4

## The one line

30. One line to keep for an interview.
    - Visuals: a register row and an object card, side by side, small.
31. Modbus tells you a number. BACnet tells you what the number is. Check the map either way.
    - Visuals: quote card.
    - Pause: 0.6

## Recap

32. Three questions. One: a new meter answers, but the number on the screen is nonsense. Where do you look?
    - Visuals: recap card, question 1 of 3.
    - Pause: 1.6
33. At the decoding. Check the register map: the address, the scale, the sign, and which register comes first.
    - Visuals: answer 1 revealed.
34. Two: in a priority array, which slot wins?
    - Visuals: question 2 of 3.
    - Pause: 1.6
35. The lowest number that holds a value. An operator at eight beats a program at sixteen.
    - Visuals: answer 2 revealed.
36. Three: an operator typed in the right value instead of releasing an override. What goes wrong?
    - Visuals: question 3 of 3.
    - Pause: 1.6
37. The slot stays occupied, so the program is locked out. Relinquish it instead.
    - Visuals: answer 3 revealed.
    - Pause: 0.5
38. Next time, the last episode: loops and the six faults.
    - Visuals: end card. "Next: Loops and the six faults."
