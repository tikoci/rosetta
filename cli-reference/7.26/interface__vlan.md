# vlan

> VLAN interfaces send and receive IEEE 802.1Q tagged frames (or IEEE 802.1ad frames with use-service-tag=yes) on a parent interface. Each VLAN interface is a separate interface for addresses, routing and the firewall....

-----------

## interface/vlan 
**Type:** Directory

VLAN interfaces send and receive IEEE 802.1Q tagged frames (or IEEE 802.1ad frames with `use-service-tag=yes`) on a parent interface. Each VLAN interface is a separate interface for addresses, routing and the firewall. See [VLAN](./docs/bridging-and-switching/vlan.md) for examples and Q-in-Q.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The interface is disabled.</ArgTableRow>
<ArgTableRow arg="R" typ="running">The interface is running. A VLAN interface runs only while its parent interface runs.</ArgTableRow>
<ArgTableRow arg="H" typ="hw-offloaded">hw-offloaded</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Interface name.</ArgTableRow>
<ArgTableRow arg="mtu" typ="num">Layer 3 maximum transmission unit, from 68 up to the `l2mtu` of the VLAN interface. A larger value fails with `cannot set mtu bigger than l2mtu`. Default: 1500.</ArgTableRow>
<ArgTableRow arg="forced-mac-address" typ="macAddr">Static MAC address for the VLAN interface. When not set, the interface uses the MAC address of its parent interface.</ArgTableRow>
<ArgTableRow arg="vlan-id" typ="num" mandatory="1">VLAN identifier carried in the tag, 1..4094. It must be the same on all devices that belong to the same VLAN. A parent interface cannot have two VLAN interfaces with the same `vlan-id` and tag type (`already have such vlan`), but a customer tag and a service tag (`use-service-tag=yes`) VLAN with the same ID can exist on one parent.</ArgTableRow>
<ArgTableRow arg="interface" typ="iface_enum" mandatory="1">
Parent interface on top of which the VLAN works. A VLAN interface on another VLAN interface adds a second tag (Q-in-Q).

When the parent is a bridge with `vlan-filtering=yes`, RouterOS adds the bridge interface as a tagged member of this VLAN ID with a dynamic `/interface/bridge/vlan` entry with the comment `added by vlan on bridge`, and removes the entry together with the VLAN interface. Use the bridge, not a bridge port, as the parent: a VLAN interface on a bridge port is marked `VLAN interface can not be set on slave interface`, see [Layer2 misconfiguration](./docs/bridging-and-switching/user-guides/layer2-misconfiguration.md#vlan-interface-on-a-slave-interface).
</ArgTableRow>
<ArgTableRow arg="use-service-tag" typ="bool">Use the IEEE 802.1ad service tag (EtherType `0x88a8`) instead of the IEEE 802.1Q customer tag (EtherType `0x8100`). Default: no.</ArgTableRow>
<ArgTableRow arg="mvrp" typ="bool">Specifies whether this VLAN declares its attributes through the Multiple VLAN Registration Protocol (MVRP) as an applicant. Its main use case is a VLAN created on an Ethernet interface (such as a router-on-a-stick setup) that is connected to a bridge with [MVRP](./docs/bridging-and-switching.md#mvrp) enabled: the bridge registers the VLAN on that port and adds a dynamic VLAN entry with the comment `added by mvrp`. Enabling this option on a VLAN interface that is already part of an MVRP-enabled bridge has no effect, as the bridge manages MVRP in that case. It cannot be enabled together with `use-service-tag=yes` (`mvrp is not supported on service vlans`). Default: no.</ArgTableRow>
<ArgTableRow arg="l3-hw-offloading" typ="bool" syscap="crs_prestera">Layer 3 hardware offloading. Enables or disables [L3HW](./docs/bridging-and-switching/l3-hardware-offloading.md) for this VLAN interface, see [Per-VLAN offloading](./docs/bridging-and-switching/l3-hardware-offloading.md#per-vlan-offloading). Only applicable to devices that support L3HW offloading. Default: yes.</ArgTableRow>
<ArgTableRow arg="arp" typ="enum (disabled | enabled | proxy-arp | reply-only | local-proxy-arp) { disabled:0, enabled:1, proxy-arp:2, reply-only:3, local-proxy-arp:4 }">
Address Resolution Protocol mode.

- `enabled` (default) - The interface uses ARP.
- `disabled` - The interface does not use ARP.
- `proxy-arp` - The router answers ARP requests on the interface for addresses on other interfaces.
- `local-proxy-arp` - The router answers ARP requests on the interface for addresses on the same interface.
- `reply-only` - The interface answers only requests that match static ARP entries and adds no dynamic entries.

</ArgTableRow>
<ArgTableRow arg="arp-timeout" typ="alt { arp-timeout: enum (auto) { auto:0 }
, arp-timeout: time
 }">How long an ARP record is kept in the ARP table after no packets are received from that IP address. `auto` uses the `arp-timeout` value from `/ip/settings`, which is 30s by default. Default: `auto`.</ArgTableRow>
<ArgTableRow arg="arp-accept" typ="bool">Whether to accept gratuitous ARP (GARP) frames from devices that are not in the ARP table yet. With `no`, they create no new ARP entries; with `yes`, they do. Default: `no`.</ArgTableRow>
<ArgTableRow arg="loop-protect" typ="enum (default | off | on) { default:0, off:1, on:2 }">Enables or disables [loop protect](./docs/bridging-and-switching/user-guides/loop-protect.md) on the interface. `default` works as `off`. Default: `default`.</ArgTableRow>
<ArgTableRow arg="loop-protect-send-interval" typ="time">How often loop protect packets are sent on the interface. Default: `5s`.</ArgTableRow>
<ArgTableRow arg="loop-protect-disable-time" typ="time">How long the interface is disabled when a loop is detected. `0` disables it forever. Default: `5m`.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="l2mtu" typ="num">Layer 2 MTU of the VLAN interface: the `l2mtu` of the parent interface minus 4 bytes for the VLAN tag. See [MTU in RouterOS](./docs/hardware/mtu-in-routeros.md).</ArgTableRow>
<ArgTableRow arg="mac-address" typ="macAddr">MAC address of the interface: the MAC address of the parent interface, or `forced-mac-address` when it is set.</ArgTableRow>
<ArgTableRow arg="loop-protect-status" typ="enum (off | on | disabled) { off:1, on:2, disabled:3 }">
Loop protect state of the interface.
- `on` - Loop protect is on: the interface sends and listens for loop protect packets.
- `off` - Loop protect is off.
- `disabled` - Loop protect is on, and the interface has received a loop protect packet and disabled itself to prevent a loop.
</ArgTableRow>
</ArgTable>
