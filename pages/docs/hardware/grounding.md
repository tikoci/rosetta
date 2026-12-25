# Grounding

> Grounding requirements for MikroTik RouterOS devices emphasize proper installation of shielded cables, lightning arresters, and reliable grounding infrastructure using 2.5-4 mm² Cu wire with corrosion-resistant...

# Grounding

Ground the shielded cable installation infrastructure (towers and masts), the antennas and the router itself properly. Install lightning arresters on all external antenna cables, near the antennas or on the antennas themselves, to prevent equipment damage and human injury. A lightning arrester is not effective if it is not properly grounded.

Use 2.5-4 mm² Cu (AWG 11–13) wire with corrosion-resistant connectors for grounding. Make sure the grounding infrastructure you use is fully functional, not merely decorative, as it is in some installations:

1. For shielded connectors, use shielded cables, because they provide better immunity.
2. Connect the grounding wire to the RouterBOARD grounding wire attachment point, if the device has one. Connect this wire to the base of the tower, and make sure the connection meets grounding standards. Connect the antenna grounding wire near the RouterBOARD outdoor case. You can join it with the same grounding wire the RouterBOARD uses.

## Shielded and unshielded RJ45 ports

### Device with shielded ports

![hEX router whose Ethernet ports have metal shields](./img/grounding-01.webp)

### Device with unshielded ports

![hEX lite router whose Ethernet ports have no metal shields](./img/grounding-02.webp)

### PoE injector with shielded connectors

![Gigabit PoE injector with shielded RJ45 connectors](./img/grounding-03.webp)

## RouterBOARD grounding wire attachment points

![LtAP with the grounding screw marked by a red circle on the mounting flange](./img/grounding-04.webp)

![Board inside an outdoor case with the grounding screw marked by a red circle](./img/grounding-05.webp)

![Grounding screw with a wing nut and a serrated washer](./img/grounding-06.webp)

:::info
Do not power a MikroTik device from Power Sourcing Equipment (PSE) whose positive terminal is connected to Protective Earth (PE). It can cause a short circuit and harm you and your device.
:::
