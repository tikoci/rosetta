# USB features

> USB features of RouterBOARD devices in RouterOS: USB power reset to restart a 3G/LTE modem remotely (with bus selection on boards with several USB buses), USB port type routing between the USB Type-A port and a...

# USB features

The `/system/routerboard/usb` menu holds the USB features of RouterBOARD devices: USB power reset, and on some boards the USB port type and the USB port mode. The settings appear only on boards that have the matching hardware; on a hAP ac³ or a CCR2116, for example, `/system/routerboard/usb/print` shows no settings, and only the power reset command is available.

## Restart a USB device with a power reset

USB power reset turns off the power of the USB port for a specified time. Use it to restart a 3G/LTE modem when there is no physical access to it. For example, turn off the USB port power for 10 seconds:

```ros
/system/routerboard/usb/power-reset duration=10s
```

The command prints nothing. The default `duration` is 3 seconds.

### Boards with several USB buses

RouterBOARD devices with several USB buses also need the bus for a USB power reset. The `bus` value is a number from 0 to 3:

```ros
/system/routerboard/usb/power-reset bus=2 duration=10s
```

:::warning
**RB953GS**: The miniPCIe slot closer to the Ethernet ports is the one that shares the USB lines with the USB port and has a configurable USB port type; its USB bus number is 1. Depending on the USB port type, the power reset is done on the USB port or on that miniPCIe slot. The other miniPCIe slot, closer to the SFP slots, has an independent bus, 2.
:::

:::warning
**RB922UAG**: The USB port has an independent bus, 1. The miniPCIe slot has an independent bus, 2.
:::

:::warning
**CCR1072-1G-8S+**: The micro USB port has an independent bus, 0. The USB Type-A port has an independent bus, 1.
:::

## Choose the USB port type

Boards with switchable USB port routing have shared USB lines, which can be routed to the external USB Type-A port or to a mini-PCIe slot. For more details, see the board block diagram in the documents section of the board specification page.

Select the routing with `type`:

```ros
[admin@MikroTik] > /system/routerboard/usb/set type=
USB-type-A     auto     mini-PCIe 
```

- `auto` (default) - During RouterOS startup, check whether a USB device is present in the mini-PCIe slot. If present, use the device in the mini-PCIe slot; if not, use the external USB Type-A port.
- `USB-type-A` - Use the USB devices connected to the USB Type-A connector.
- `mini-PCIe` - Route the USB lines to the mini-PCIe slot.

## Force USB host mode

The RB2011 series, the CRS1xx series and mAP have a micro USB port that works in host mode when a USB device is attached through a USB OTG cable. Some vendor cables need forced host mode (`usb-mode=force-host`) before the connected device is recognized.

:::warning
On RB2011 and CRS1xx series boards, USB devices may not work the first time they are plugged in. In such cases a power cycle (not a reboot) is required.
:::

## RouterBOARD USB port limitations

Some RouterBOARD devices have notable USB port limitations:

- RB mAP 2n - Does not support USB power reset.
- RB750UP - Does not support USB power reset.
- RB751U-2HnD - Does not support USB power reset.
- RB751G-2HnD - Does not support USB power reset.
- RB411U - Does not support USB power reset.
- RB411UAHR - Does not support USB power reset and USB powering ([USB power injector](https://mikrotik.com/product/5VUSB) required).
- RB433UAH - Does not support USB power reset.
- RB435G - Does not support USB power reset.
- RB493G - Does not support USB power reset and USB powering ([USB power injector](https://mikrotik.com/product/5VUSB) required).

:::warning
RouterOS does not support memory slots from USB modems.
:::

All USB settings are described in the CLI reference: [`/system/routerboard/usb`](./docs/cli-reference/system/routerboard/usb/) and [`power-reset`](./docs/cli-reference/system/routerboard/usb/power-reset/).
