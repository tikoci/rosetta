# Basic VLAN switching

> Basic VLAN switching in RouterOS: one trunk port, two access ports and a management VLAN, configured with bridge VLAN filtering or with the switch chip menus, depending on the device.

# Basic VLAN switching

Many MikroTik devices have a built-in switch chip that switches VLANs in hardware, at wire speed, when the configuration uses the method that the switch chip supports. The method differs between models. This guide shows, for each type of device, how to configure a basic setup: one trunk port, two access ports, and management access to the device from the trunk port, with the configuration that gives the best performance on that hardware.

![A router on the trunk port ether1 of the switch with VLAN 20, 30 and 99, and two devices on the access ports ether2 (VLAN 20) and ether3 (VLAN 30)](./img/basic-vlan-switching-01.webp)

In all examples, **ether1** is the trunk port with VLAN 20, VLAN 30 and the management VLAN 99 tagged, **ether2** is the access port for VLAN 20, **ether3** is the access port for VLAN 30, and the device has the management address 192.168.99.1 in VLAN 99.

After the last command of an example, the device accepts management connections only in VLAN 99 through the trunk port.

:::warning
You can lose access to the device. Make sure that the router on the trunk port has VLAN 99, or connect through the serial port. Use [Safe Mode](./docs/getting-started/configuration-management/#work-safely-with-safe-mode) while you make the changes.
:::

## MikroTik devices with Marvell Prestera switch and RTL8367, 88E6393X, 88E6191X, 88E6190, MT7621, MT7531, EN7523 and QCA8386 switch chips

```ros
/interface/bridge
add name=bridge1 frame-types=admit-only-vlan-tagged
/interface/bridge/port
add bridge=bridge1 interface=ether1 frame-types=admit-only-vlan-tagged
add bridge=bridge1 interface=ether2 pvid=20 \
    frame-types=admit-only-untagged-and-priority-tagged
add bridge=bridge1 interface=ether3 pvid=30 \
    frame-types=admit-only-untagged-and-priority-tagged
/interface/bridge/vlan
add bridge=bridge1 tagged=ether1 vlan-ids=20
add bridge=bridge1 tagged=ether1 vlan-ids=30
add bridge=bridge1 tagged=ether1,bridge1 vlan-ids=99
/interface/vlan
add interface=bridge1 vlan-id=99 name=MGMT
/ip/address
add address=192.168.99.1/24 interface=MGMT
/interface/bridge
set bridge1 vlan-filtering=yes
```

The access ports do not need a static VLAN entry: RouterOS adds each of them as an untagged port of its `pvid` VLAN with a dynamic entry (comment `added by pvid`). The trunk port and the bridge admit only tagged frames, so untagged traffic from the trunk port cannot reach the device.

More detailed examples are in [Bridge VLAN Filtering](./docs/bridging-and-switching/#bridge-vlan-filtering) and the [Bridge VLAN table](./docs/bridging-and-switching/user-guides/bridge-vlan-table/) guide.

:::info
The RTL8367, 88E6393X, 88E6191X, 88E6190, MT7621, MT7531, EN7523 and QCA8386 switch chips support hardware-offloaded VLAN filtering.
:::

:::warning
Bridge ports with `frame-types` set to `admit-all` or `admit-only-untagged-and-priority-tagged` are added automatically as untagged ports for their `pvid` VLAN.
:::

## CRS1xx/CRS2xx series switches

```ros
/interface/bridge
add name=bridge1
/interface/bridge/port
add bridge=bridge1 interface=ether1
add bridge=bridge1 interface=ether2
add bridge=bridge1 interface=ether3
/interface/ethernet/switch/ingress-vlan-translation
add ports=ether2 customer-vid=0 new-customer-vid=20
add ports=ether3 customer-vid=0 new-customer-vid=30
/interface/ethernet/switch/egress-vlan-tag
add tagged-ports=ether1 vlan-id=20
add tagged-ports=ether1 vlan-id=30
add tagged-ports=ether1,switch1-cpu vlan-id=99
/interface/ethernet/switch/vlan
add ports=ether1,ether2 vlan-id=20
add ports=ether1,ether3 vlan-id=30
add ports=ether1,switch1-cpu vlan-id=99
/interface/vlan
add interface=bridge1 vlan-id=99 name=MGMT
/ip/address
add address=192.168.99.1/24 interface=MGMT
/interface/ethernet/switch
set \
    drop-if-invalid-or-src-port-not-member-of-vlan-on-ports=ether1,ether2,ether3
```

More detailed examples are in the [VLAN section of the CRS1xx/2xx series switch examples](./docs/bridging-and-switching/user-guides/crs1xx-2xx-series-switches-examples/#vlan).

## Other devices with a built-in switch chip

```ros
/interface/bridge
add name=bridge1
/interface/bridge/port
add bridge=bridge1 interface=ether1
add bridge=bridge1 interface=ether2
add bridge=bridge1 interface=ether3
/interface/ethernet/switch/vlan
add ports=ether1,ether2 switch=switch1 vlan-id=20
add ports=ether1,ether3 switch=switch1 vlan-id=30
add ports=ether1,switch1-cpu switch=switch1 vlan-id=99
/interface/vlan
add interface=bridge1 vlan-id=99 name=MGMT
/ip/address
add address=192.168.99.1/24 interface=MGMT
/interface/ethernet/switch/port
set ether1 vlan-mode=secure vlan-header=add-if-missing
set ether2 vlan-mode=secure vlan-header=always-strip default-vlan-id=20
set ether3 vlan-mode=secure vlan-header=always-strip default-vlan-id=30
set switch1-cpu vlan-header=leave-as-is vlan-mode=secure
```

More detailed examples are in the [Switch Chip Features setup examples](./docs/bridging-and-switching/switch-chip-features/#setup-examples).

:::info Applicability and scope
This configuration is meant for RouterBOARD series devices (RB4xx, RB9xx, RB2011, RB3011, hAP, hEX, cAP and others).

Not all devices with a switch chip support VLAN switching in hardware. A device that has `VLAN table` support can use the built-in switch chip. Check the capabilities of your chip with `/interface/ethernet/switch/print` or in the [compatibility table](./docs/bridging-and-switching/switch-chip-features/).
:::

:::warning Hardware limitations and configuration rules

- **Several switch chips:** On devices with several switch chips (for example, RB2011, RB3011 and RB1100), VLAN traffic is switched in hardware only between ports of the *same* chip. When a bridge has ports on different chips, VLANs are not filtered in hardware. To bypass this, either connect a physical cable between the chips, or use bridge VLAN filtering (which disables hardware offloading).
- **QCA8337 and Atheros8327 chips:** With `vlan-mode=secure`, these chips ignore `vlan-header`, so the example works on them, and you can leave `vlan-header` out. The switch chip uses the `default-vlan-id` property (set it only on access and hybrid ports) to assign untagged ingress traffic to a VLAN.
- **RSTP conflict:** By default, bridge interfaces use `protocol-mode=rstp`. On some devices, this disables hardware offloading. See the [Bridge Hardware Offloading](./docs/bridging-and-switching/#bridge-hardware-offloading) section for the supported features.
:::

## Other devices without a built-in switch chip

Without a switch chip, the CPU filters VLANs. There are several ways to configure it, but use bridge VLAN filtering:

```ros
/interface/bridge
add name=bridge1 frame-types=admit-only-vlan-tagged
/interface/bridge/port
add bridge=bridge1 interface=ether1 frame-types=admit-only-vlan-tagged
add bridge=bridge1 interface=ether2 pvid=20 \
    frame-types=admit-only-untagged-and-priority-tagged
add bridge=bridge1 interface=ether3 pvid=30 \
    frame-types=admit-only-untagged-and-priority-tagged
/interface/bridge/vlan
add bridge=bridge1 tagged=ether1 vlan-ids=20
add bridge=bridge1 tagged=ether1 vlan-ids=30
add bridge=bridge1 tagged=ether1,bridge1 vlan-ids=99
/interface/vlan
add interface=bridge1 vlan-id=99 name=MGMT
/ip/address
add address=192.168.99.1/24 interface=MGMT
/interface/bridge
set bridge1 vlan-filtering=yes
```

With this configuration, the device on **ether2** reaches the router on the trunk port in VLAN 20, the device on **ether3** in VLAN 30, and the router reaches the management address 192.168.99.1 in VLAN 99. The devices on **ether2** and **ether3** cannot reach each other at Layer 2, even with addresses from the same subnet.

More detailed examples are in [Bridge VLAN Filtering](./docs/bridging-and-switching/#bridge-vlan-filtering).
