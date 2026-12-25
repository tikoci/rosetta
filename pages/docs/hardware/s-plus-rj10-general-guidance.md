# S+RJ10 general guidance

> S+RJ10 is a MikroTik 6-speed RJ45 SFP+ module offering 10 Gbps speeds over copper cables, with guidance on its use in MikroTik devices, including recommended placement to prevent overheating when used alongside...

# S+RJ10 general guidance

## Summary

[MikroTik S+RJ10](https://mikrotik.com/product/s_rj10) is a 6-speed RJ45 SFP+ module based on a Marvell 88X3310P transceiver. It offers speeds up to 10 Gbps over twisted-pair copper cables. All current MikroTik devices with an SFP+ cage support the S+RJ10 module. This page gives guidelines for S+RJ10 use in MikroTik devices with passive and active cooling.

## General guidance

### Product specification

The average power consumption of the transceiver is 2.7 W (10GBASE-T, 30 m link). This is high compared with the [S+85DLC03D](https://mikrotik.com/product/Splus85DLC03D) optical module, which has a maximum power consumption of 0.8 W. The operating temperature is 0 to +70 °C, but the transceiver itself can heat up to 90 °C.

### S+RJ10 positioning in devices

Because of the high operating temperatures, you should keep an optical transceiver or an unused SFP+ interface between S+RJ10 transceivers. For the distances the transceivers support, see the [comparison table](./docs/wired-connections/mikrotik-wired-interface-compatibility.md#srj10).

S+RJ10 transceivers heat up more than other transceivers. Side by side, they can overheat, especially in devices with 4 linear SFP cages. Place an S+RJ10 in every second interface, with an optical transceiver or an empty port between them.

![Front of a switch with 16 SFP+ ports, S+RJ10 modules in every second port of the first eight](./img/s-plus-rj10-general-guidance-01.webp)

Devices with separated SFP+ cages, for example the CRS309-1G-8S+, are no exception: do not put S+RJ10 transceivers next to each other there either. Use an S+RJ10 in every second interface to avoid transceiver overheating, which can cause unpredictable behavior.

![Recommended placement: S+RJ10 modules in every second SFP+ port of a CRS309-1G-8S+](./img/s-plus-rj10-general-guidance-02.webp)

*Recommended S+RJ10 placement*

![Placement to avoid: four S+RJ10 modules side by side in adjacent SFP+ cages](./img/s-plus-rj10-general-guidance-03.webp)

*Placement to avoid: transceivers side by side*

Devices with 4-block or 8-block SFP+ cages are no exception either. Use one S+RJ10 transceiver per 4xSFP+ cage block, and do not place them side by side. Keep at least one vertical row empty (without S+RJ10) after the port with an S+RJ10 transceiver.

![Switch with two rows of SFP cages, S+RJ10 modules in ports 2, 3, 12 and 15, none directly beside or above another](./img/s-plus-rj10-general-guidance-04.webp)

*Recommended S+RJ10 placement*

![Switch with two rows of SFP cages, S+RJ10 modules in ports 2 and 3 and in ports 9 and 10, one directly above another](./img/s-plus-rj10-general-guidance-05.webp)

*Placement to avoid: transceivers side by side*

## Use S+RJ10 side by side or in passively cooled devices

Sometimes the recommended layout is not possible. When two or more S+RJ10 transceivers are plugged in next to one another, or the modules are used in passively cooled devices, you must provide additional cooling. Increase the airflow around the device or lower the ambient temperature to keep the transceiver temperature within the recommended range.
