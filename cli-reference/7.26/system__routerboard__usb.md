# usb

> USB settings of RouterBOARD devices. The settings appear only on boards with the matching hardware (switchable USB routing, a micro USB port); on other boards print shows nothing. See USB features.

-----------

## system/routerboard/usb 
**Conditions:** !i386, !i386, !powerpc
**Type:** Settings Directory

USB settings of RouterBOARD devices. The settings appear only on boards with the matching hardware (switchable USB routing, a micro USB port); on other boards `print` shows nothing. See [USB features](./docs/hardware/usb-features.md).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="type" typ="enum (USB-type-A | mini-PCIe | auto)">
Routing of the shared USB lines on boards with switchable USB port routing:
- `auto` (default) - During RouterOS startup, check whether a USB device is present in the mini-PCIe slot. If present, use the device in the mini-PCIe slot; if not, use the external USB Type-A port.
- `USB-type-A` - Use the USB devices connected to the USB Type-A connector.
- `mini-PCIe` - Route the USB lines to the mini-PCIe slot.
</ArgTableRow>
<ArgTableRow arg="usb-mode" typ="enum (automatic | force-host) { automatic:0, force-host:1 }">
Mode of the micro USB port (RB2011 series, CRS1xx series, mAP):
- `automatic` (default) - The port works in host mode when a USB device is attached through a USB OTG cable.
- `force-host` - Force host mode, which some vendor cables need before the connected device is recognized.
</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="auto-type" typ="enum (USB-type-A | mini-PCIe)"></ArgTableRow>
<ArgTableRow arg="bootstrap" typ="enum (host-mode | device-mode) { host-mode:0, device-mode:1 }"></ArgTableRow>
</ArgTable>
