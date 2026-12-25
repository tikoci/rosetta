# VLAN

> VLAN interfaces in RouterOS: IEEE 802.1Q tagging on a parent interface, routing between VLANs, /32 point-to-point links over a VLAN, and Q-in-Q with IEEE 802.1Q or IEEE 802.1ad outer tags.

# VLAN

**Standards:** IEEE 802.1Q, IEEE 802.1ad

A Virtual Local Area Network (VLAN) is a Layer 2 method that carries several separate LANs on a single physical interface (Ethernet, wireless and others). A VLAN interface in RouterOS adds a VLAN tag to the frames it sends on its parent interface and receives the frames that carry its VLAN ID. Each VLAN interface is a separate interface for addresses, routing and the firewall, so a router can route between VLANs or have a management address in one VLAN.

RouterOS, like Cisco IOS, Linux and other router systems, can tag these frames and accept and route tagged ones. A VLAN interface works like any other network interface. Tagged frames pass through Ethernet bridges that do not filter VLANs.

To switch VLANs between the ports of a bridge (trunk and access ports), use [bridge VLAN filtering](./docs/bridging-and-switching/#bridge-vlan-filtering) instead of VLAN interfaces on the ports, see [Basic VLAN switching](./docs/bridging-and-switching/user-guides/basic-vlan-switching/).

You can also transport VLANs over wireless links and put several VLAN interfaces on a single wireless interface. VLAN is not a full tunnel protocol: it has no additional fields to carry the MAC addresses of the sender and the recipient. For this reason, the same limitation applies to bridging over VLAN as to bridging plain wireless interfaces: wireless clients can take part in VLANs on wireless interfaces, but a VLAN on a wireless interface in station mode cannot be bridged with another interface.

## 802.1Q

IEEE 802.1Q is the most common VLAN protocol. It is a standard encapsulation that inserts a 4-byte VLAN tag into the Ethernet header.

Each VLAN is a separate broadcast domain and usually a separate subnet. A host in one VLAN cannot reach a host in another VLAN, even when both are connected to the same switch: traffic between VLANs needs a router. RouterOS accepts VLAN IDs from 1 to 4094, and each VLAN ID can be used once per parent interface and tag type, so a parent interface can carry up to 4094 VLAN interfaces of each tag type. The priority field of the VLAN tag can be set and used as well, see [WMM and VLAN priority](./docs/bridging-and-switching/user-guides/wmm-and-vlan-priority/).

When a VLAN extends over more than one switch, the link between the switches becomes a trunk: it carries the traffic of several VLANs, and each frame is tagged with the VLAN it belongs to. A trunk is a point-to-point link that carries tagged frames between switches or between a switch and a router.

:::info
IEEE 802.1Q reserves VLAN IDs 0 and 4095, and RouterOS does not accept them for a VLAN interface. Do not use VLAN ID 1 in generic VLAN setups either: it is the default `pvid` of bridge ports and of the bridge interface.
:::

## Q-in-Q

The original 802.1Q allows only one VLAN tag. Q-in-Q allows two or more. In RouterOS, add a VLAN interface on top of another VLAN interface:

```ros
/interface/vlan
add name=vlan11 vlan-id=11 interface=ether1
add name=vlan11-12 vlan-id=12 interface=vlan11
```

Frames sent through `vlan11-12` carry two IEEE 802.1Q tags: the outer tag with VLAN ID 11 and the inner tag with VLAN ID 12.

For an IEEE 802.1ad outer tag (service tag, EtherType `0x88a8`), set `use-service-tag=yes` on the outer VLAN interface. The inner tag stays an IEEE 802.1Q tag:

```ros
/interface/vlan
add name=svlan11 vlan-id=11 interface=ether1 use-service-tag=yes
add name=svlan11-12 vlan-id=12 interface=svlan11
```

A bridge can add and remove an outer tag on its ports as well, see [VLAN tunnelling](./docs/bridging-and-switching/user-guides/bridge-vlan-table/#vlan-tunnelling-setup) in the bridge VLAN table guide.

## Connect routers in a VLAN

Several routers are connected to the same switch or hub on `ether1`. R2 and R4 use VLAN 2 on `ether1` to reach each other. R1 is on the same wire with the address 10.10.10.2/24 on `ether1` itself, without a VLAN.

On R2:

```ros
/interface/vlan
add name=VLAN2 vlan-id=2 interface=ether1
/ip/address
add address=10.10.10.3/24 interface=VLAN2
```

On R4:

```ros
/interface/vlan
add name=VLAN2 vlan-id=2 interface=ether1
/ip/address
add address=10.10.10.5/24 interface=VLAN2
```

The VLAN interface runs on R2:

```ros
[admin@MikroTik] > /interface/vlan/print
Flags: R - RUNNING
Columns: NAME, MTU, ARP, VLAN-ID, INTERFACE, MAC-ADDRESS
#   NAME    MTU  ARP      VLAN-ID  INTERFACE  MAC-ADDRESS
0 R VLAN2  1500  enabled        2  ether1     F6:D0:BA:63:57:BC
```

R2 and R4 reach each other in VLAN 2. From R2:

```ros
[admin@MikroTik] > /ping 10.10.10.5 count=3
  SEQ HOST                                     SIZE TTL TIME       STATUS
    0 10.10.10.5                                 56  64 788us
    1 10.10.10.5                                 56  64 457us
    2 10.10.10.5                                 56  64 484us
    sent=3 received=3 packet-loss=0% min-rtt=457us avg-rtt=576us
   max-rtt=788us
```

From R4:

```ros
[admin@MikroTik] > /ping 10.10.10.3 count=3
  SEQ HOST                                     SIZE TTL TIME       STATUS
    0 10.10.10.3                                 56  64 411us
    1 10.10.10.3                                 56  64 436us
    2 10.10.10.3                                 56  64 439us
    sent=3 received=3 packet-loss=0% min-rtt=411us avg-rtt=428us
   max-rtt=439us
```

To check that the VLAN is isolated, ping R1 from R4. R1 does not use VLAN 2, so the ping times out:

```ros
[admin@MikroTik] > /ping 10.10.10.2 count=3
  SEQ HOST                                     SIZE TTL TIME       STATUS
    0 10.10.10.2                                                   timeout
    1 10.10.10.2                                                   timeout
    2 10.10.10.2                                                   timeout
    sent=3 received=0 packet-loss=100%
```

## Route between VLANs

A switch works at Layer 2: it forwards frames by their Ethernet header and does not look at the IP header. Hosts in different VLANs therefore need a router as their gateway to reach each other. This routing between VLANs is called inter-VLAN routing.

In this example, a single link between a RouterOS router and a managed switch carries three VLANs, each with its own subnet:

- VLAN 2 - 10.10.20.0/24.
- VLAN 3 - 10.10.30.0/24.
- VLAN 4 - 10.10.40.0/24.

On the switch, make the port toward the router a trunk port that carries VLAN 2, 3 and 4 tagged, and add the ports of each VLAN to it. For a RouterOS switch, see [Basic VLAN switching](./docs/bridging-and-switching/user-guides/basic-vlan-switching/).

On the router, create a VLAN interface for each VLAN on the port toward the switch and add the gateway addresses:

```ros
/interface/vlan
add name=VLAN2 vlan-id=2 interface=ether1
add name=VLAN3 vlan-id=3 interface=ether1
add name=VLAN4 vlan-id=4 interface=ether1
/ip/address
add address=10.10.20.1/24 interface=VLAN2
add address=10.10.30.1/24 interface=VLAN3
add address=10.10.40.1/24 interface=VLAN4
```

Hosts in each VLAN use the router address of their VLAN as the gateway. Without firewall rules, the router routes between all three VLANs.

## Connect routers with /32 addresses over a VLAN

In RouterOS, a point-to-point link can use an address with the network mask /32 and the `network` property set to the address of the peer. This gives the same result as an unnumbered IP address on routers of some other vendors.

RouterA has the network 10.22.0.0/24 on `ether1`, RouterB has 10.23.0.0/24. They are connected over VLAN 10 on `ether2` and use their LAN addresses on the VLAN.

On RouterA:

```ros
/ip/address
add address=10.22.0.1/24 interface=ether1
/interface/vlan
add interface=ether2 vlan-id=10 name=vlan10
/ip/address
add address=10.22.0.1/32 interface=vlan10 network=10.23.0.1
/ip/route
add dst-address=10.23.0.0/24 gateway=10.23.0.1
```

On RouterB:

```ros
/ip/address
add address=10.23.0.1/24 interface=ether1
/interface/vlan
add interface=ether2 vlan-id=10 name=vlan10
/ip/address
add address=10.23.0.1/32 interface=vlan10 network=10.22.0.1
/ip/route
add dst-address=10.22.0.0/24 gateway=10.22.0.1
```

On RouterA, the route to the network of RouterB is active, and RouterB answers on its LAN address:

```ros
[admin@MikroTik] > /ip/route/print where dst-address=10.23.0.0/24
Flags: A - ACTIVE; s - STATIC
Columns: DST-ADDRESS, GATEWAY, ROUTING-TABLE, DISTANCE
#    DST-ADDRESS   GATEWAY    ROUTING-TABLE  DISTANCE
0 As 10.23.0.0/24  10.23.0.1  main                  1
[admin@MikroTik] > /ping 10.23.0.1 src-address=10.22.0.1 count=3
  SEQ HOST                                     SIZE TTL TIME       STATUS
    0 10.23.0.1                                  56  64 454us
    1 10.23.0.1                                  56  64 488us
    2 10.23.0.1                                  56  64 499us
    sent=3 received=3 packet-loss=0% min-rtt=454us avg-rtt=480us
   max-rtt=499us
```

## Layer 2 VLAN switching

Several configuration methods switch VLANs between ports, and each suits a different set of devices: some methods use the built-in switch chip and reach a higher throughput. The [Basic VLAN switching](./docs/bridging-and-switching/user-guides/basic-vlan-switching/) guide shows which configuration to use on each type of device for a basic trunk and access port setup.

The recommended method is [bridge VLAN filtering](./docs/bridging-and-switching/#bridge-vlan-filtering). The [Bridge VLAN table](./docs/bridging-and-switching/user-guides/bridge-vlan-table/) guide explains it in depth. Avoid the [known Layer 2 misconfigurations](./docs/bridging-and-switching/user-guides/layer2-misconfiguration/), such as a VLAN interface on a bridge port.

A VLAN interface on a bridge with `vlan-filtering=yes` (for example, a management VLAN) makes the bridge interface a tagged member of that VLAN: RouterOS adds a dynamic entry with the comment `added by vlan on bridge` to `/interface/bridge/vlan`.

## Technical details

### MTU

The `l2mtu` of a VLAN interface is the `l2mtu` of its parent interface minus 4 bytes for the VLAN tag. The VLAN `mtu` cannot be set higher than that: a larger value fails with `cannot set mtu bigger than l2mtu`.

:::info
Set the MTU of a VLAN interface to 1500 bytes, the same as on Ethernet interfaces. Some Ethernet cards do not support receiving or transmitting full-size Ethernet frames with a VLAN header added (1500 bytes of data, 4 bytes of VLAN header and 14 bytes of Ethernet header). With such cards, use MTU 1496, but this fragments larger packets sent over the interface, and MTU 1496 can cause problems when path MTU discovery does not work between the source and the destination.
:::

## Videos

[VLANs part 1](https://youtube.com/watch?v=US2EU6cgHQU), [VLANs part 2](https://youtube.com/watch?v=YMwOrc0LDP8), [VLANs part 3](https://youtube.com/watch?v=7a_z1jAdIME).

All VLAN interface properties are described in the [CLI reference](./docs/cli-reference/interface/vlan/).
