# Bridging and Switching

> The RouterOS bridge joins Ethernet-like interfaces into one Layer 2 network. This page covers bridge and port setup, spanning tree, the host and multicast tables, hardware offloading, VLAN filtering, Fast Forward,...

# Bridging and Switching

![Station A on LAN 1 and Station B on LAN 2, joined by a bridge device whose bridge connects MAC 1 and MAC 2 below the IP layer](./img/index-01.webp)

A MAC bridge connects Ethernet-like networks (Ethernet, Ethernet over IP, IEEE 802.11 in `ap-bridge` or `bridge` mode, WDS, VLAN) into one network. Hosts on separate LANs then work as if they were attached to a single LAN. With EoIP, you can also bridge geographically distributed networks when any kind of IP connection exists between them. A bridge is transparent: it does not appear in a traceroute, and no utility can tell whether a host is on one LAN or on another bridged LAN. Latency and data rate between hosts can still differ, depending on how the LANs are connected.

Complex topologies can contain network loops, intentionally or not. Without special treatment, a loop multiplies packets like an avalanche and stops the network from working. Spanning tree protocols (STP, RSTP and MSTP) let bridges communicate with each other and negotiate a loop-free topology. Alternative connections that would form a loop are put on standby, so another connection can take over when the main connection fails. The bridges exchange configuration messages, Bridge Protocol Data Units (BPDUs), periodically, so every bridge learns about changes in the topology. The protocol selects a root bridge, which is responsible for network reconfiguration, such as blocking and opening ports on other bridges. The root bridge is the bridge with the lowest bridge ID.

## Bridge interface setup

To combine several networks into one bridge, create a bridge interface and add the interfaces as its ports. By default, the bridge selects its MAC address automatically from its ports. To avoid unwanted MAC address changes, disable [`auto-mac`](./docs/cli-reference/interface/bridge/#auto-mac) and set the MAC address with [`admin-mac`](./docs/cli-reference/interface/bridge/#admin-mac).

:::warning

Changing certain properties restarts the bridge spanning tree. Non-edge ports can then be blocked until the topology is recalculated, and packets are dropped in the meantime. Take this into account on production networks. Such properties include [`vlan-filtering`](./docs/cli-reference/interface/bridge/#vlan-filtering), [`protocol-mode`](./docs/cli-reference/interface/bridge/#protocol-mode), [`igmp-snooping`](./docs/cli-reference/interface/bridge/#igmp-snooping), [`fast-forward`](./docs/cli-reference/interface/bridge/#fast-forward) and others.

:::

### Create a bridge

Create a bridge that switches four ports as one Layer 2 network segment:

```ros
/interface/bridge
add name=bridge1
/interface/bridge/port
add bridge=bridge1 interface=ether2
add bridge=bridge1 interface=ether3
add bridge=bridge1 interface=ether4
add bridge=bridge1 interface=ether5
```

Print the bridge to check its settings:

```ros
[admin@MikroTik] > /interface/bridge/print
Flags: R - RUNNING
0 R name="bridge1" mtu=auto actual-mtu=1500 l2mtu=65535 arp=enabled
    arp-timeout=auto mac-address=06:43:1A:D3:AC:7F protocol-mode=rstp
    fast-forward=yes igmp-snooping=no auto-mac=yes ageing-time=5m
    priority=0x8000 max-message-age=20s forward-delay=15s transmit-hold-count=6
    vlan-filtering=no dhcp-snooping=no dhcpv6-snooping=no ra-guard=no
    port-cost-mode=long max-learned-entries=auto mlag-peer-port=none
    mlag-priority=128 mlag-heartbeat=5s mlag-init-delay=1m
    mlag-lacp-fallback=no
```

### Monitor the bridge

The [`monitor`](./docs/cli-reference/interface/bridge/monitor/) command shows the current state of a bridge interface. In this output, another bridge with a lower bridge ID is the root bridge, and ether2 is the root port:

```ros
[admin@MikroTik] > /interface/bridge/monitor bridge1 once
                  state: enabled
    current-mac-address: 06:43:1A:D3:AC:7F
              bridge-id: 0x8000.06:43:1A:D3:AC:7F
            root-bridge: no
         root-bridge-id: 0x1000.92:30:51:D4:54:EC
         root-path-cost: 20000
              root-port: ether2
             port-count: 4
  designated-port-count: 0
       topology-changes: 2
   last-topology-change: 39s
                max-age: 20s
             hello-time: 2s
          forward-delay: 15s
           fast-forward: no
```

## Spanning Tree Protocol

RouterOS bridge interfaces run a spanning tree protocol to keep the topology loop-free and redundant. A network with only two bridges gains little from STP, but in larger networks a properly configured STP is crucial: with the default STP values, a single bridge failure can leave the whole network unreachable. For a loop-free and redundant topology, set the bridge priorities, port path costs and port priorities.

:::warning
The bridge priority accepts any value between 0 and 65535, but the IEEE 802.1W standard requires it in steps of 4096. When a different value is configured, RouterOS stores it as entered but ignores the 12 lowest bits, so the priority actually advertised is rounded down to the nearest multiple of 4096. For example, `1234` is advertised as `0` and `65535` as `0xF000`. To avoid incompatible or misleading values, use only 0 (`0x0000`), 4096 (`0x1000`), 8192 (`0x2000`) … 61440 (`0xF000`).
:::

RouterOS supports STP, RSTP and MSTP, and the bridge [`protocol-mode`](./docs/cli-reference/interface/bridge/#protocol-mode) property selects the variant. Some devices run these protocols with hardware offloading; see Bridge hardware offloading for which ones. STP is outdated and slow. RSTP, which is backward compatible with STP, has replaced it in almost all network topologies. For topologies that depend on VLANs, use MSTP: it is VLAN-aware and can balance the load per VLAN group. An STP network needs careful design; the [Spanning Tree Protocol](./docs/bridging-and-switching/user-guides/spanning-tree-protocol/) page has detailed case studies.

:::info
The RouterOS bridge does not work with PVST and its variants. The bridge treats PVST BPDUs (destination MAC address 01:00:0C:CC:CC:CD) as ordinary multicast packets: they pass the bridge forwarding logic and can be tagged or untagged.

By the IEEE 802.1ad standard, BPDUs from bridges that comply with IEEE 802.1Q are not compatible with IEEE 802.1ad bridges. Use the same bridge VLAN protocol on all bridges in one Layer 2 domain, otherwise STP, RSTP and MSTP do not work properly.
:::

### Per-port STP

You can limit the STP functions on one or more ports. The following sections show the typical cases.

:::warning
Be careful when changing the default STP, RSTP or MSTP behaviour. Make sure you understand how STP and BPDUs work: a misconfigured spanning tree can cause unexpected behaviour.
:::

#### Create edge ports and enable BPDU guard

Edge ports connect to end devices that do not take part in STP, such as workstations or routers. With [`edge=yes`](./docs/cli-reference/interface/bridge/port/#edge), the port skips the STP listening and learning states and goes directly to the forwarding state. To protect the network from an unauthorized bridge or switch on an edge port, also enable [`bpdu-guard`](./docs/cli-reference/interface/bridge/port/#bpdu-guard):

```ros
/interface/bridge
add name=bridge1
/interface/bridge/port
add bridge=bridge1 interface=ether2 edge=yes bpdu-guard=yes
add bridge=bridge1 interface=ether3
```

When the protected port receives a BPDU, the bridge disables the port and logs:

```text
2026-12-18 09:03:24 bridge,stp,warning bpdu-guard disabling ether2 due to received bpdu
```

The port stays inactive until you enable it again. The bridge port table shows the `I` (inactive) flag and a comment that names BPDU guard as the reason:

```ros
[admin@MikroTik] > /interface/bridge/port/print
Flags: I - INACTIVE
Columns: INTERFACE, BRIDGE, HW, HORIZON, TRUSTED, TRUSTED-RA, TRUSTED-DHCPV6, TRUSTED-ARP, TRUSTED-IPSG, FAST-LEAVE, BPDU-GUARD, EDGE, POINT-TO-POINT, PVID, FRAME-TYPES
#   INTERFACE  BRIDGE   HW   HORIZON  TRUSTED  TRUSTED-RA  TRUSTED-DHCPV6  TRUSTED-ARP  TRUSTED-IPSG  FAST-LEAVE  BPDU-GUARD  EDGE  POINT-TO-POINT  PVID  FRAME-TYPES
;;; BPDU guard changed port role to disabled due to received BPDU frame, manual bridge port re-enable is required
0 I ether2     bridge1  yes  none     no       no          no              no           no            no          yes         yes   auto               1  admit-all
1   ether3     bridge1  yes  none     no       no          no              no           no            no          no          auto  auto               1  admit-all
```

First remove the unauthorized bridge or the other source of BPDUs. Then disable and enable the port. The inactive flag and the BPDU guard comment are cleared:

```ros
[admin@MikroTik] > /interface/bridge/port/disable [find interface=ether2]
[admin@MikroTik] > /interface/bridge/port/enable [find interface=ether2]
[admin@MikroTik] > /interface/bridge/port/print
Columns: INTERFACE, BRIDGE, HW, HORIZON, TRUSTED, TRUSTED-RA, TRUSTED-DHCPV6, TRUSTED-ARP, TRUSTED-IPSG, FAST-LEAVE, BPDU-GUARD, EDGE, POINT-TO-POINT, PVID, FRAME-TYPES
# INTERFACE  BRIDGE   HW   HORIZON  TRUSTED  TRUSTED-RA  TRUSTED-DHCPV6  TRUSTED-ARP  TRUSTED-IPSG  FAST-LEAVE  BPDU-GUARD  EDGE  POINT-TO-POINT  PVID  FRAME-TYPES
0 ether2     bridge1  yes  none     no       no          no              no           no            no          yes         yes   auto               1  admit-all
1 ether3     bridge1  yes  none     no       no          no              no           no            no          no          auto  auto               1  admit-all
```

#### Enable root guard

Root guard keeps a port from becoming the root port, so bridges connected to that port cannot take over the active spanning tree. In this example, ether2 has [`restricted-role=yes`](./docs/cli-reference/interface/bridge/port/#restricted-role). The port cannot become the root port for the CIST or any MSTI, whatever its spanning tree priority vector. While it receives superior BPDUs, the port is an alternate port in the discarding state. It goes to the forwarding state on its own when it no longer receives a superior root path. Use this setting on ports where external bridges must not change the active spanning tree.

```ros
/interface/bridge
add name=bridge1
/interface/bridge/port
add bridge=bridge1 interface=ether2 restricted-role=yes
add bridge=bridge1 interface=ether3
```

In this output, the neighbouring bridge with a better bridge ID is connected to both ports. ether2 stays an alternate port and ether3 becomes the root port:

```ros
[admin@MikroTik] > /interface/bridge/port/monitor [find] once
                      ;;; blocked by stp
               interface: ether2                   ether3
                  status: in-bridge                in-bridge
                 port-id: 0x80.1                   0x80.2
                    role: alternate-port           root-port
               edge-port: no                       no
     edge-port-discovery: yes                      yes
     point-to-point-port: yes                      yes
            external-fdb: no                       no
            sending-rstp: yes                      yes
                learning: no                       yes
              forwarding: no                       yes
        actual-path-cost: 20000                    20000
          root-path-cost: 20000                    20000
    designated-bridge-id: 0x1000.4E:B9:2B:25:D3:F0 0x1000.4E:B9:2B:25:D3:F0
         designated-cost: 0                        0
      designated-port-id: 0x80.1                   0x80.2
  designated-message-age: 0s                       0s
      designated-max-age: 20s                      20s
              tx-rx-bpdu: 2/19                     3/18
     discard-transitions: 0                        0
     forward-transitions: 0                        1
                tx-rx-tc: 0/2                      2/2
        topology-changes: 0                        1
    last-topology-change:                          35s
              host-moves: 0                        0
```

## Bridge settings

The [`/interface/bridge/settings`](./docs/cli-reference/interface/bridge/settings/) menu holds settings for all bridge interfaces and the global bridge counters.

:::warning
To apply Simple Queues or global Queue Trees to traffic that a bridge forwards, enable the [`use-ip-firewall`](./docs/cli-reference/interface/bridge/settings/#use-ip-firewall) property. Without it, bridged traffic never reaches the postrouting chain, where Simple Queues and global Queue Trees work. For VLAN or PPPoE traffic in a bridge, also enable [`use-ip-firewall-for-vlan`](./docs/cli-reference/interface/bridge/settings/#use-ip-firewall-for-vlan) or [`use-ip-firewall-for-pppoe`](./docs/cli-reference/interface/bridge/settings/#use-ip-firewall-for-pppoe).
:::

## Port settings

The [`/interface/bridge/port`](./docs/cli-reference/interface/bridge/port/) menu adds interfaces to a bridge. Each entry sets the [`interface`](./docs/cli-reference/interface/bridge/port/#interface) and the [`bridge`](./docs/cli-reference/interface/bridge/port/#bridge), and optionally the port settings such as [`pvid`](./docs/cli-reference/interface/bridge/port/#pvid), [`priority`](./docs/cli-reference/interface/bridge/port/#priority) and [`path-cost`](./docs/cli-reference/interface/bridge/port/#path-cost).

:::info
RouterOS handles at most 1024 bridged interfaces per bridge. This limit is fixed and cannot be changed. Adding more interfaces as bridge ports can lead to unpredictable behaviour.
:::

### Add ports to a bridge

Add ether2 and ether3 to an existing bridge1. Devices connected to either port then communicate as if they were on the same LAN:

```ros
/interface/bridge/port
add bridge=bridge1 interface=ether2
add bridge=bridge1 interface=ether3
```

Print the bridge port table to check the result:

```ros
[admin@MikroTik] > /interface/bridge/port/print proplist=interface,bridge,hw,pvid,priority,horizon
Columns: INTERFACE, BRIDGE, HW, PVID, PRIORITY, HORIZON
# INTERFACE  BRIDGE   HW   PVID  PRIORITY  HORIZON
0 ether2     bridge1  yes     1  0x80      none
1 ether3     bridge1  yes     1  0x80      none
```

Both ports are in bridge1 with the default port VLAN ID (`pvid=1`) and the default STP port priority `0x80`. On a device with a switch chip, the `H` flag shows that the switch chip forwards the traffic of the port (see Bridge hardware offloading).

### Interface lists

You can add an interface list as a bridge port. The bridge then adds each member of the list as a dynamic port:

```ros
/interface/list
add name=LAN1
add name=LAN2
/interface/list/member
add interface=ether2 list=LAN1
add interface=ether3 list=LAN1
add interface=ether4 list=LAN2
add interface=ether5 list=LAN2
/interface/bridge/port
add bridge=bridge1 interface=LAN1
add bridge=bridge1 interface=LAN2
```

The members of the lists appear as dynamic (`D`) port entries after their list:

```ros
[admin@MikroTik] > /interface/bridge/port/print proplist=interface,bridge,hw,pvid,priority,horizon
Flags: D - DYNAMIC
Columns: INTERFACE, BRIDGE, HW, PVID, PRIORITY, HORIZON
#   INTERFACE  BRIDGE   HW   PVID  PRIORITY  HORIZON
0   LAN1       bridge1  yes     1  0x80      none
1 D ether3     bridge1  yes     1  0x80      none
2 D ether2     bridge1  yes     1  0x80      none
3   LAN2       bridge1  yes     1  0x80      none
4 D ether4     bridge1  yes     1  0x80      none
5 D ether5     bridge1  yes     1  0x80      none
```

The `move` command changes the order of the interface lists. The second argument is the entry before which the first one is placed. Move LAN2 before LAN1:

```ros
[admin@MikroTik] > /interface/bridge/port/move [find interface=LAN2] [find interface=LAN1]
[admin@MikroTik] > /interface/bridge/port/print proplist=interface,bridge,hw,pvid,priority,horizon
Flags: D - DYNAMIC
Columns: INTERFACE, BRIDGE, HW, PVID, PRIORITY, HORIZON
#   INTERFACE  BRIDGE   HW   PVID  PRIORITY  HORIZON
0   LAN2       bridge1  yes     1  0x80      none
1 D ether4     bridge1  yes     1  0x80      none
2 D ether5     bridge1  yes     1  0x80      none
3   LAN1       bridge1  yes     1  0x80      none
4 D ether3     bridge1  yes     1  0x80      none
5 D ether2     bridge1  yes     1  0x80      none
```

:::warning
The second argument of `move` is the entry before which the selected entry is placed. Moving an interface list before the list that already follows it has no effect.
:::

### Interface lists in VLAN table

Interface lists can be used in the [`tagged`](./docs/cli-reference/interface/bridge/vlan/#tagged) and [`untagged`](./docs/cli-reference/interface/bridge/vlan/#untagged) properties of the bridge VLAN table. To change the VLAN membership of ports, change the interface list members instead of each bridge VLAN entry.

When the [`tagged`](./docs/cli-reference/interface/bridge/vlan/#tagged) and [`untagged`](./docs/cli-reference/interface/bridge/vlan/#untagged) lists of an entry have members in common, the [`untagged`](./docs/cli-reference/interface/bridge/vlan/#untagged) list takes priority. The [`current-tagged`](./docs/cli-reference/interface/bridge/vlan/#current-tagged) and [`current-untagged`](./docs/cli-reference/interface/bridge/vlan/#current-untagged) properties in the `print` output show the resulting ports.

In the following example, ether2 and ether3 are access ports in VLAN 10, ether4 is an access port in VLAN 20, and sfp-sfpplus1 is a trunk port for both VLANs:

```ros
/interface/list
add name=vlan10_untagged
add name=vlan20_untagged
add name=vlan_tagged
/interface/list/member
add interface=ether2 list=vlan10_untagged
add interface=ether3 list=vlan10_untagged
add interface=ether4 list=vlan20_untagged
add interface=sfp-sfpplus1 list=vlan_tagged
/interface/bridge
add frame-types=admit-only-vlan-tagged name=bridge1 vlan-filtering=yes
/interface/bridge/port
add bridge=bridge1 frame-types=admit-only-untagged-and-priority-tagged \
    interface=vlan10_untagged pvid=10
add bridge=bridge1 frame-types=admit-only-untagged-and-priority-tagged \
    interface=vlan20_untagged pvid=20
add bridge=bridge1 frame-types=admit-only-vlan-tagged \
    interface=vlan_tagged
/interface/bridge/vlan
add bridge=bridge1 tagged=vlan_tagged vlan-ids=10
add bridge=bridge1 tagged=vlan_tagged vlan-ids=20
```

Check the bridge ports and the VLAN table:

```ros
[admin@MikroTik] > /interface/bridge/port/print proplist=interface,bridge,hw,pvid,priority,horizon
Flags: D - DYNAMIC
Columns: INTERFACE, BRIDGE, HW, PVID, PRIORITY, HORIZON
#   INTERFACE        BRIDGE   HW   PVID  PRIORITY  HORIZON
0   vlan10_untagged  bridge1  yes    10  0x80      none
1 D ether3           bridge1  yes    10  0x80      none
2 D ether2           bridge1  yes    10  0x80      none
3   vlan20_untagged  bridge1  yes    20  0x80      none
4 D ether4           bridge1  yes    20  0x80      none
5   vlan_tagged      bridge1  yes     1  0x80      none
6 D sfp-sfpplus1     bridge1  yes     1  0x80      none
[admin@MikroTik] > /interface/bridge/vlan/print
Flags: D - DYNAMIC
Columns: BRIDGE, VLAN-IDS, CURRENT-TAGGED, CURRENT-UNTAGGED
#   BRIDGE   VLAN-IDS  CURRENT-TAGGED  CURRENT-UNTAGGED
;;; added by pvid
0 D bridge1        10                  ether3
                                       ether2
;;; added by pvid
1 D bridge1        20                  ether4
2   bridge1        10  sfp-sfpplus1
3   bridge1        20  sfp-sfpplus1
```

To add an access port to VLAN 20 and a second trunk port, add the interfaces to the lists. The bridge port and VLAN tables follow without changes in those menus:

```ros
/interface/list/member
add list=vlan20_untagged interface=ether5
add list=vlan_tagged interface=sfp-sfpplus2
```

```ros
[admin@MikroTik] > /interface/bridge/port/print proplist=interface,bridge,hw,pvid,priority,horizon
Flags: D - DYNAMIC
Columns: INTERFACE, BRIDGE, HW, PVID, PRIORITY, HORIZON
#   INTERFACE        BRIDGE   HW   PVID  PRIORITY  HORIZON
0   vlan10_untagged  bridge1  yes    10  0x80      none
1 D ether3           bridge1  yes    10  0x80      none
2 D ether2           bridge1  yes    10  0x80      none
3   vlan20_untagged  bridge1  yes    20  0x80      none
4 D ether4           bridge1  yes    20  0x80      none
5 D ether5           bridge1  yes    20  0x80      none
6   vlan_tagged      bridge1  yes     1  0x80      none
7 D sfp-sfpplus1     bridge1  yes     1  0x80      none
8 D sfp-sfpplus2     bridge1  yes     1  0x80      none
[admin@MikroTik] > /interface/bridge/vlan/print
Flags: D - DYNAMIC
Columns: BRIDGE, VLAN-IDS, CURRENT-TAGGED, CURRENT-UNTAGGED
#   BRIDGE   VLAN-IDS  CURRENT-TAGGED  CURRENT-UNTAGGED
;;; added by pvid
0 D bridge1        10                  ether3
                                       ether2
;;; added by pvid
1 D bridge1        20                  ether4
                                       ether5
2   bridge1        10  sfp-sfpplus1
                       sfp-sfpplus2
3   bridge1        20  sfp-sfpplus1
                       sfp-sfpplus2
```

### Bridge port monitoring

The bridge port [`monitor`](./docs/cli-reference/interface/bridge/port/monitor/) command shows the [`status`](./docs/cli-reference/interface/bridge/port/monitor/#status), [`role`](./docs/cli-reference/interface/bridge/port/monitor/#role), [`edge-port`](./docs/cli-reference/interface/bridge/port/monitor/#edge-port), [`forwarding`](./docs/cli-reference/interface/bridge/port/monitor/#forwarding), [`actual-path-cost`](./docs/cli-reference/interface/bridge/port/monitor/#actual-path-cost), [`topology-changes`](./docs/cli-reference/interface/bridge/port/monitor/#topology-changes) and other values of a port. In this output, ether2 is the root port of bridge1:

```ros
[admin@MikroTik] > /interface/bridge/port/monitor [find interface=ether2] once
               interface: ether2
                  status: in-bridge
                 port-id: 0x80.1
                    role: root-port
               edge-port: no
     edge-port-discovery: yes
     point-to-point-port: yes
            external-fdb: no
            sending-rstp: yes
                learning: yes
              forwarding: yes
        actual-path-cost: 20000
          root-path-cost: 20000
    designated-bridge-id: 0x1000.92:30:51:D4:54:EC
         designated-cost: 0
      designated-port-id: 0x80.1
  designated-message-age: 0s
      designated-max-age: 20s
              tx-rx-bpdu: 5/21
     discard-transitions: 0
     forward-transitions: 1
                tx-rx-tc: 2/2
        topology-changes: 1
    last-topology-change: 39s
              host-moves: 0
```

## Hosts table

The hosts table lists the MAC addresses learned on a bridge interface. Each entry shows the [`mac-address`](./docs/cli-reference/interface/bridge/host/#mac-address), the [`vid`](./docs/cli-reference/interface/bridge/host/#vid), the [`on-interface`](./docs/cli-reference/interface/bridge/host/#on-interface) where the address was learned and the [`bridge`](./docs/cli-reference/interface/bridge/host/#bridge) it belongs to, together with flags. The table is in the [`/interface/bridge/host`](./docs/cli-reference/interface/bridge/host/) menu.

### Print the hosts table

Print the hosts table:

```ros
[admin@MikroTik] > /interface/bridge/host/print
Flags: D - DYNAMIC; L - LOCAL
Columns: MAC-ADDRESS, ON-INTERFACE, BRIDGE
#    MAC-ADDRESS        ON-INTERFACE  BRIDGE
0 DL 06:43:1A:D3:AC:7F  ether2        bridge1
1 DL 52:D6:FF:4C:07:1A  ether4        bridge1
2 D  92:30:51:D4:54:EC  ether2        bridge1
3 DL CE:04:92:9B:B2:3B  ether3        bridge1
4 DL F2:FB:78:39:70:B2  ether5        bridge1
```

The flags and columns mean:

- `D`: The MAC address was learned dynamically.
- `L`: A local MAC address, of the bridge itself or of one of its ports.
- `E`: The MAC address was learned from an external table, such as the switch chip or a wireless registration table.
- `VID`: The VLAN ID of the entry. The column is shown when the bridge has VLAN filtering enabled.
- `ON-INTERFACE`: The bridge port where the host was learned.
- `BRIDGE`: The bridge the host belongs to.

### Static entries

You can add static MAC address entries to the hosts table. Use them to direct the traffic for a MAC address through a specific port, or to secure the network: disable dynamic MAC learning on a port and rely only on the static entries.

A static entry sets the [`mac-address`](./docs/cli-reference/interface/bridge/host/#mac-address), the [`interface`](./docs/cli-reference/interface/bridge/host/#interface) it is pinned to and, with VLAN filtering, the [`vid`](./docs/cli-reference/interface/bridge/host/#vid) it applies to.

To forward all traffic for MAC address 4C:5E:0C:4D:12:43 only through ether2:

```ros
/interface/bridge/host
add bridge=bridge1 interface=ether2 mac-address=4C:5E:0C:4D:12:43
```

```ros
[admin@MikroTik] > /interface/bridge/host/print where !dynamic
Columns: MAC-ADDRESS, ON-INTERFACE, BRIDGE
# MAC-ADDRESS        ON-INTERFACE  BRIDGE
5 4C:5E:0C:4D:12:43  ether2        bridge1
```

## Multicast table

The multicast table, or Multicast Database (MDB), in [`/interface/bridge/mdb`](./docs/cli-reference/interface/bridge/mdb/) lists the multicast groups and their member ports that the bridge learned with IGMP/MLD snooping. With snooping enabled on a bridge, the bridge listens to the IGMP and MLD messages and forwards each multicast stream only to the ports with interested receivers, instead of flooding it to all ports.

Packets for the link-local multicast groups 224.0.0.0/24 and ff02::1 are an exception: the bridge always floods them to all ports and VLANs, because network protocols depend on them.

The [IGMP/MLD snooping](./docs/bridging-and-switching/user-guides/bridge-igmp-mld-snooping/) page shows how to configure snooping, print the multicast table and create static MDB entries.

## Bridge hardware offloading

If a device has a built-in switch chip, you can switch several ports together in hardware. A bridge is a software function that uses CPU resources. Bridge hardware offloading uses the built-in switch chip to forward packets at wire speed, so a correctly configured device reaches a higher throughput.

![RouterBOARD with ether1-ether5 connected to the switch logic, and routing, bridging, firewall and QoS in the CPU above it](./img/index-02.webp)

A packet received by one of the ports always passes through the switch logic first. The switch logic decides to which ports the packet goes, usually based on the destination MAC address. RouterOS does not see hardware-forwarded packets, only the statistics show that a packet passed, because the switch chip processed the packet and it never reached the CPU.

Packets can be forwarded to the CPU through the switch CPU port for management access, routing, firewall rules or traffic control. This needs configuration specific to your device and use case. Check the manual page for your device:

- [Marvell Prestera switch chip features](./docs/bridging-and-switching/marvell-prestera-switch-chip-features/)
- [CRS1xx/2xx series switches](./docs/bridging-and-switching/user-guides/crs1xx-2xx-series-switches-examples/)
- [Non-CRS series switches](./docs/bridging-and-switching/switch-chip-features/)

:::danger
Certain bridge and Ethernet port properties are directly related to switch chip settings. Changing such a property can trigger a **switch chip reset**, which temporarily disables all Ethernet ports. Take this into account whenever you change properties in production environments. Such properties include DHCP Snooping, IGMP Snooping, VLAN filtering, L2MTU, Flow Control and others. Which settings trigger a switch chip reset depends on the device model.
:::

:::warning
[CRS1xx/2xx series switches](./docs/bridging-and-switching/user-guides/crs1xx-2xx-series-switches-examples/#multiple-switch-groups) support several hardware offloaded bridges per switch chip. All other devices support only one. Use the [`hw`](./docs/cli-reference/interface/bridge/port/#hw) setting in `/interface/bridge/port` to select which bridge uses hardware offloading.
:::

The following tables list, for each switch chip type, which bridge features work with hardware offloading (✓) and which disable it (✗).

### MikroTik devices with Marvell Prestera switch

For example: CRS3xx, CRS4xx, CRS5xx, CRS8xx, CCR2116, CCR2216, RDS2216. See [Marvell Prestera switch chip features](./docs/bridging-and-switching/marvell-prestera-switch-chip-features/).

| Feature | HW Offload |
| :-- | :--: |
| STP/RSTP | ✓ |
| MSTP | ✓ |
| VLAN Filtering | ✓ |
| IGMP Snooping | ✓ |
| DHCP Snooping | ✓ |
| ARP Inspection | ✓ |
| IP Source Guard | ✓ |
| DHCPv6 Snooping | ✓ |
| RA Guard | ✓ |
| Bonding¹ | ✓ |
| MLAG | ✓ |
| Horizon | ✗ |

¹ Only `mode=802.3ad` (LACP), `mode=balance-xor` (static LAG) and `mode=active-backup` bonding interfaces are hardware offloaded. Other modes do not support hardware offloading. The switch always uses Layer2+Layer3+Layer4 as the transmit hash policy, and changing the transmit hash policy has no effect.

### 88E6393X, 88E6191X, 88E6190

For example: RB5009 series, L009 series, CCR2004-16G-2S+. See [Switch Chip Features](./docs/bridging-and-switching/switch-chip-features/).

| Feature | HW Offload |
| :-- | :--: |
| STP/RSTP | ✓ |
| MSTP | ✓ |
| VLAN Filtering¹ | ✓ |
| IGMP Snooping² | ✓ |
| DHCP Snooping² | ✓ |
| ARP Inspection | ✗ |
| IP Source Guard | ✗ |
| Bonding³ | ✓ |
| DHCPv6 Snooping | ✗ |
| RA Guard | ✗ |
| MLAG | ✗ |
| Horizon | ✗ |

¹ Does not support `ether-type=0x88a8` or `ether-type=0x9100` (only the default `ether-type=0x8100` is supported), and does not support `tag-stacking=yes`. Using these settings disables hardware offloading.  
² No QinQ support: only the first VLAN tag is parsed. Double-tagged DHCP or IGMP packets can be processed incorrectly.  
³ Only `mode=802.3ad` (LACP), `mode=balance-xor` (static LAG) and `mode=active-backup` bonding interfaces are hardware offloaded. Other modes do not support hardware offloading. Limited to the Layer2 transmit hash, and changing the transmit hash policy has no effect.

### MT7621, MT7531, EN7523, RTL8367

For example: hEX S, hAP ax lite, hEX Refresh, RBM33G, RB4011, RB1100AHx4. See [Switch Chip Features](./docs/bridging-and-switching/switch-chip-features/).

| Feature | HW Offload |
| :-- | :--: |
| STP/RSTP | ✓ |
| MSTP | ✓ |
| VLAN Filtering¹ | ✓ |
| IGMP Snooping | ✗ |
| DHCP Snooping | ✗ |
| ARP Inspection | ✗ |
| IP Source Guard | ✗ |
| DHCPv6 Snooping | ✗ |
| RA Guard | ✗ |
| Bonding | ✗ |
| MLAG | ✗ |
| Horizon | ✗ |

¹ Does not support `ether-type=0x88a8` or `ether-type=0x9100` (only the default `ether-type=0x8100` is supported), and does not support `tag-stacking=yes`. Using these settings disables hardware offloading.

### CRS1xx/CRS2xx series

For example: CRS105, CRS106, CRS109, CRS112, CRS125, CRS210, CRS212, CRS226. See [CRS1xx/2xx series switches](./docs/bridging-and-switching/user-guides/crs1xx-2xx-series-switches-examples/).

| Feature | HW Offload |
| :-- | :--: |
| STP/RSTP | ✓ |
| IGMP Snooping¹ | ✓ |
| DHCP Snooping¹ | ✓ |
| ARP Inspection | ✗ |
| IP Source Guard | ✗ |
| MSTP | ✗ |
| VLAN Filtering | ✗ |
| DHCPv6 Snooping | ✗ |
| RA Guard | ✗ |
| Bonding | ✗ |
| MLAG | ✗ |
| Horizon | ✗ |

¹ The feature does not work properly in VLAN switching setups.

### QCA8337, Atheros8327, Atheros8316

For example: RB3011, RB1100AHx2, RB850Gx2, cAP ac, wAP ac, Audience, mANTBox, CCR1009. See [Switch Chip Features](./docs/bridging-and-switching/switch-chip-features/).

| Feature | HW Offload |
| :-- | :--: |
| STP/RSTP | ✓ |
| DHCP Snooping¹ | ✓ |
| ARP Inspection | ✗ |
| IP Source Guard | ✗ |
| MSTP | ✗ |
| VLAN Filtering | ✗ |
| IGMP Snooping | ✗ |
| DHCPv6 Snooping | ✗ |
| RA Guard | ✗ |
| Bonding | ✗ |
| MLAG | ✗ |
| Horizon | ✗ |

¹ The feature does not work properly in VLAN switching setups.

### Atheros8227, Atheros7240

For example: hAP lite, hEX lite, PowerBox, wsAP ac lite, RBmAP2nD. See [Switch Chip Features](./docs/bridging-and-switching/switch-chip-features/).

| Feature | HW Offload |
| :-- | :--: |
| STP/RSTP | ✓ |
| MSTP | ✗ |
| VLAN Filtering | ✗ |
| IGMP Snooping | ✗ |
| DHCP Snooping | ✗ |
| ARP Inspection | ✗ |
| IP Source Guard | ✗ |
| DHCPv6 Snooping | ✗ |
| RA Guard | ✗ |
| Bonding | ✗ |
| MLAG | ✗ |
| Horizon | ✗ |

### IPQ-PPE, PIPE 98PX1012

For example: hAP ax series, cAP ax, Chateau ax series, CCR2004-1G-12S+2XS. See [Switch Chip Features](./docs/bridging-and-switching/switch-chip-features/).

| Feature | HW Offload |
| :-- | :--: |
| STP/RSTP | ✗ |
| MSTP | ✗ |
| VLAN Filtering | ✗ |
| IGMP Snooping | ✗ |
| DHCP Snooping | ✗ |
| ARP Inspection | ✗ |
| IP Source Guard | ✗ |
| DHCPv6 Snooping | ✗ |
| RA Guard | ✗ |
| Bonding | ✗ |
| MLAG | ✗ |
| Horizon | ✗ |

:::danger
On **IPQ-PPE**, `protocol-mode=none` enables a hardware offloaded bridge and can cause issues.  
Use a bridge without hardware offloading: keep the default `protocol-mode=rstp`, or set `hw=no` in `/interface/bridge/port`.
:::

### QCA8386

For example: hAP be³ Media. See [Switch Chip Features](./docs/bridging-and-switching/switch-chip-features/).

| Feature | HW Offload |
| :-- | :--: |
| STP/RSTP | ✓ |
| MSTP | ✗ |
| VLAN Filtering | ✓ |
| IGMP Snooping | ✓ |
| DHCP Snooping | ✓ |
| ARP Inspection | ✗ |
| IP Source Guard | ✗ |
| DHCPv6 Snooping | ✗ |
| RA Guard | ✗ |
| Bonding¹ | ✓ |
| MLAG | ✗ |
| Horizon | ✗ |

¹ Only `mode=802.3ad` (LACP), `mode=balance-xor` (static LAG) and `mode=active-backup` bonding interfaces are hardware offloaded. `mode=balance-rr` disables hardware offloading.

### Switch ports with hardware offloading

Create a bridge and add the Ethernet ports. Bridge ports use `hw=yes` by default, so the switch chip forwards the traffic between them:

```ros
/interface/bridge
add name=bridge1
/interface/bridge/port
add bridge=bridge1 interface=ether2
add bridge=bridge1 interface=ether3
add bridge=bridge1 interface=ether4
add bridge=bridge1 interface=ether5
```

The `H` flag in the bridge port table shows that hardware offloading is active:

```ros
[admin@MikroTik] /interface/bridge/port/print
Flags: H - HW-OFFLOAD
Columns: INTERFACE, BRIDGE, HW, HORIZON, TRUSTED, TRUSTED-RA, TRUSTED-DHCPV6, FAST-LEAVE, BPDU-GUARD, EDGE, POINT-TO-POINT, PVID, FRAME-TYPES
#   INTERFACE  BRIDGE   HW   HORIZON  TRUSTED  TRUSTED-RA  TRUSTED-DHCPV6  FAST-LEAVE  BPDU-GUARD  EDGE  POINT-TO-POINT  PVID  FRAME-TYPES
0 H ether2     bridge1  yes  none     no       no          no              no          no          auto  auto               1  admit-all
1 H ether3     bridge1  yes  none     no       no          no              no          no          auto  auto               1  admit-all
2 H ether4     bridge1  yes  none     no       no          no              no          no          auto  auto               1  admit-all
3 H ether5     bridge1  yes  none     no       no          no              no          no          auto  auto               1  admit-all
```

## Bridge VLAN filtering

Bridge VLAN filtering makes Layer 2 forwarding VLAN-aware and lets the bridge change VLAN tags. The bridge then works more like a traditional Ethernet switch, and it avoids the spanning tree compatibility problems of bridged VLAN interfaces. Bridge VLAN filtering is highly recommended for compliance with STP (IEEE 802.1D) and RSTP (IEEE 802.1W), and it is required for MSTP (IEEE 802.1s) in RouterOS.

The main VLAN setting is [`vlan-filtering`](./docs/cli-reference/interface/bridge/#vlan-filtering), which turns VLAN awareness and VLAN tag processing on or off for the whole bridge. With `vlan-filtering=no`, the bridge ignores VLAN tags, works in shared VLAN learning (SVL) mode and cannot change the VLAN tags of packets. With `vlan-filtering=yes`, all bridge VLAN functions are active and the bridge works in independent VLAN learning (IVL) mode. Besides joining ports for Layer 2 forwarding, the bridge is an interface itself, so it also has a port VLAN ID ([`pvid`](./docs/cli-reference/interface/bridge/#pvid)).

:::warning
MikroTik devices with a Marvell Prestera switch and the RTL8367, 88E6393X, 88E6191X, 88E6190, MT7621, MT7531, EN7523 and QCA8386 switch chips can use bridge VLAN filtering and hardware offloading at the same time. Other devices cannot use the built-in switch chip when bridge VLAN filtering is enabled. Configure these devices by the method described on the [Basic VLAN switching](./docs/bridging-and-switching/user-guides/basic-vlan-switching/) page. A wrong configuration method can cause throughput problems in your network.
:::

### Bridge VLAN table

The bridge VLAN table sets the port membership of each VLAN and the VLAN tag action for egress traffic. Ports listed as [`tagged`](./docs/cli-reference/interface/bridge/vlan/#tagged) send frames with the VLAN tag, ports listed as [`untagged`](./docs/cli-reference/interface/bridge/vlan/#untagged) remove the VLAN tag before sending. The bridge adds ports with [`frame-types`](./docs/cli-reference/interface/bridge/port/#frame-types) set to `admit-all` or `admit-only-untagged-and-priority-tagged` as untagged ports of their `pvid` VLAN on its own.

:::danger
The [`vlan-ids`](./docs/cli-reference/interface/bridge/vlan/#vlan-ids) parameter can hold a set or range of VLANs, but use that only for tagged ports. When an entry for access ports lists several VLANs, tagged packets can leave through the wrong access port as untagged packets, whatever the PVID value.
:::

:::warning
With bridge VLAN filtering, add all required interfaces to the bridge VLAN table.

For routing functions on the same device to work through ports with bridge VLAN filtering, allow access to the bridge interface (this includes the switch CPU port when the VLAN filtering is hardware offloaded). Do this manually by adding the bridge interface itself to the VLAN table as a tagged port. When you add a VLAN interface on a bridge with VLAN filtering, RouterOS does this on its own: a dynamic entry with the comment "added by vlan on bridge" appears in `/interface/bridge/vlan`. The inter-VLAN routing and management access sections have more examples.

A dynamic tagged entry with the comment "added by switch-cpu" is added when the same VLAN ID spans several switch chips or is used on both hardware and software ports.
:::

:::danger
Allowing access to the CPU permits access from a specific port to the router or switch itself, which is not always desirable. When you allow CPU access from a VLAN ID and port, secure the device with firewall filter rules that allow access only to the required services.
:::

:::warning
A badly configured bridge VLAN filtering can cause security issues. Make sure you understand how the [bridge VLAN table](./docs/bridging-and-switching/user-guides/bridge-vlan-table/) works before you put the device into a production network.
:::

### Bridge port settings

Each bridge port has VLAN settings that control the untagged VLAN membership, tagging and untagging, and filtering by the presence of a VLAN tag: [`frame-types`](./docs/cli-reference/interface/bridge/port/#frame-types), [`ingress-filtering`](./docs/cli-reference/interface/bridge/port/#ingress-filtering), [`pvid`](./docs/cli-reference/interface/bridge/port/#pvid) and [`tag-stacking`](./docs/cli-reference/interface/bridge/port/#tag-stacking). The [bridge port CLI reference](./docs/cli-reference/interface/bridge/port/) describes them.

### Bridge host table

With VLAN filtering enabled, the bridge host table also shows the VLAN ID of each learned MAC address, because the bridge learns addresses per VLAN (independent VLAN learning). In this output, ether3 has `pvid=300` and ether4 has `pvid=400`:

```ros
[admin@MikroTik] > /interface/bridge/host/print where !local
Flags: D - DYNAMIC
Columns: MAC-ADDRESS, VID, ON-INTERFACE, BRIDGE
#   MAC-ADDRESS        VID  ON-INTERFACE  BRIDGE
0 D 12:66:33:38:AE:DF  300  ether3        bridge1
1 D EE:CD:8B:07:B3:EE  400  ether4        bridge1
```

### VLAN example: trunk and access ports

This example sets up one trunk port and three access ports. The trunk port (ether2) carries tagged VLAN traffic to another switch or a router. The access ports (ether6, ether7 and ether8) connect end devices and carry untagged traffic.

![Switch with trunk port ether2 carrying VLAN 200, 300 and 400 tagged, and access ports ether6, ether7 and ether8 untagged in VLAN 200, 300 and 400](./img/index-03.webp)

#### Step 1: Create the bridge interface

Create a bridge with [`vlan-filtering`](./docs/cli-reference/interface/bridge/#vlan-filtering) disabled. VLAN filtering restricts traffic as soon as it is enabled, so enabling it before the configuration is complete can lock you out of the device. The Management access configuration section shows how to keep access to the device.

```ros
/interface/bridge
add name=bridge1 vlan-filtering=no
```

#### Step 2: Add bridge ports and configure PVID

Add the interfaces to the bridge and set the port VLAN ID (`pvid`) on the access ports. The `pvid` is the VLAN that untagged traffic entering the port is assigned to. The [`frame-types`](./docs/cli-reference/interface/bridge/port/#frame-types) setting controls which traffic each port accepts: tagged only, untagged only, or both.

```ros
/interface/bridge/port
add bridge=bridge1 interface=ether2 frame-types=admit-only-vlan-tagged
add bridge=bridge1 interface=ether6 pvid=200 \
    frame-types=admit-only-untagged-and-priority-tagged
add bridge=bridge1 interface=ether7 pvid=300 \
    frame-types=admit-only-untagged-and-priority-tagged
add bridge=bridge1 interface=ether8 pvid=400 \
    frame-types=admit-only-untagged-and-priority-tagged
```

#### Step 3: Create bridge VLAN table entries

Create the bridge VLAN table entries. The trunk port (ether2) is a tagged member, so it sends and receives frames with VLAN tags. The bridge adds the access ports as untagged members of their `pvid` VLAN on its own, so each entry lists only the tagged port.

```ros
/interface/bridge/vlan
add bridge=bridge1 tagged=ether2 vlan-ids=200
add bridge=bridge1 tagged=ether2 vlan-ids=300
add bridge=bridge1 tagged=ether2 vlan-ids=400
```

#### Step 4: Enable VLAN filtering

When all VLAN settings are in place, enable VLAN filtering on the bridge:

```ros
/interface/bridge/set bridge1 vlan-filtering=yes
```

#### Step 5: (Optional) Reject untagged traffic

Optionally, set the bridge interface to accept only tagged traffic. This stops the default untagged VLAN 1 (`pvid=1`) of the bridge interface from being used.

```ros
/interface/bridge/set bridge1 frame-types=admit-only-vlan-tagged
```

### VLAN example - trunk and hybrid ports

![Switch with trunk port ether2 carrying VLAN 200, 300 and 400 tagged, and hybrid ports ether6, ether7 and ether8, each untagged in one VLAN and tagged in the other two](./img/index-04.webp)

Create a bridge with [`vlan-filtering`](./docs/cli-reference/interface/bridge/#vlan-filtering) disabled, so you do not lose access to the router before the VLANs are configured. For management access to the bridge, see the Management access configuration section.

```ros
/interface/bridge
add name=bridge1 vlan-filtering=no
```

Add the bridge ports. Set `pvid` on the hybrid ports to assign their untagged traffic to the intended VLAN, and set [`frame-types`](./docs/cli-reference/interface/bridge/port/#frame-types) so that ether2 accepts only tagged packets:

```ros
/interface/bridge/port
add bridge=bridge1 interface=ether2 frame-types=admit-only-vlan-tagged
add bridge=bridge1 interface=ether6 pvid=200
add bridge=bridge1 interface=ether7 pvid=300
add bridge=bridge1 interface=ether8 pvid=400
```

Add the bridge VLAN entries with their tagged ports. ether6, ether7 and ether8 also tag the egress traffic of the other two VLANs, which makes them hybrid ports. The bridge adds ports with `frame-types=admit-all` as untagged ports of their `pvid` VLAN on its own.

```ros
/interface/bridge/vlan
add bridge=bridge1 tagged=ether2,ether7,ether8 vlan-ids=200
add bridge=bridge1 tagged=ether2,ether6,ether8 vlan-ids=300
add bridge=bridge1 tagged=ether2,ether6,ether7 vlan-ids=400
```

When the VLAN configuration is complete, enable bridge VLAN filtering:

```ros
/interface/bridge/set bridge1 vlan-filtering=yes
```

Optionally, set `frame-types=admit-only-vlan-tagged` on the bridge interface to disable its default untagged VLAN 1 (`pvid=1`):

```ros
/interface/bridge/set bridge1 frame-types=admit-only-vlan-tagged
```

:::danger
You do not have to add the access ports as untagged ports: the bridge adds them as untagged ports of their `pvid` VLAN on its own, so you can list only the trunk port as a tagged port. All ports with the same `pvid` are added as untagged ports in a single entry. The bridge itself is a port and has a `pvid` too, so the bridge interface is also added as an untagged port for the ports with the same `pvid`. To avoid this, set a different `pvid` on all ports (the trunk port and the bridge itself included), or set `frame-types=admit-only-vlan-tagged`.
:::

### VLAN example - InterVLAN routing by bridge

![Switch with access ports ether6, ether7 and ether8 untagged in VLAN 200, 300 and 400, and bridge1 tagged in all three VLANs with the addresses 20.0.0.1/24, 30.0.0.1/24 and 40.0.0.1/24](./img/index-05.webp)

Create a bridge with [`vlan-filtering`](./docs/cli-reference/interface/bridge/#vlan-filtering) disabled, so you do not lose access to the router before the VLANs are configured. For management access to the bridge, see the Management access configuration section.

```ros
/interface/bridge
add name=bridge1 vlan-filtering=no
```

Add the bridge ports and set `pvid` on the access ports to assign their untagged traffic to the intended VLAN. Set [`frame-types`](./docs/cli-reference/interface/bridge/port/#frame-types) so that they accept only untagged packets:

```ros
/interface/bridge/port
add bridge=bridge1 interface=ether6 pvid=200 \
    frame-types=admit-only-untagged-and-priority-tagged
add bridge=bridge1 interface=ether7 pvid=300 \
    frame-types=admit-only-untagged-and-priority-tagged
add bridge=bridge1 interface=ether8 pvid=400 \
    frame-types=admit-only-untagged-and-priority-tagged
```

Add the bridge VLAN entries with their tagged ports. Here the bridge1 interface is the VLAN trunk that passes the traffic on for routing between the VLANs. The bridge adds ports with `frame-types=admit-only-untagged-and-priority-tagged` as untagged ports of their `pvid` VLAN on its own.

```ros
/interface/bridge/vlan
add bridge=bridge1 tagged=bridge1 vlan-ids=200
add bridge=bridge1 tagged=bridge1 vlan-ids=300
add bridge=bridge1 tagged=bridge1 vlan-ids=400
```

Create VLAN interfaces on bridge1 to handle the tagged VLAN traffic at the routing level, and give them IP addresses to route between the VLANs:

```ros
/interface/vlan
add interface=bridge1 name=VLAN200 vlan-id=200
add interface=bridge1 name=VLAN300 vlan-id=300
add interface=bridge1 name=VLAN400 vlan-id=400
/ip/address
add address=20.0.0.1/24 interface=VLAN200
add address=30.0.0.1/24 interface=VLAN300
add address=40.0.0.1/24 interface=VLAN400
```

When the VLAN configuration is complete, enable bridge VLAN filtering:

```ros
/interface/bridge/set bridge1 vlan-filtering=yes
```

Optionally, set `frame-types=admit-only-vlan-tagged` on the bridge interface to disable its default untagged VLAN 1 (`pvid=1`):

```ros
/interface/bridge/set bridge1 frame-types=admit-only-vlan-tagged
```

Certain devices can route this traffic with Layer 3 hardware offloading. See [L3 Hardware Offloading](./docs/bridging-and-switching/l3-hardware-offloading/).

### Management access configuration

You can set up management access on a device with bridge VLAN filtering in several ways. The following sections show the most common ones. Start with a bridge without VLAN filtering:

```ros
/interface/bridge
add name=bridge1 vlan-filtering=no
```

#### Untagged access without VLAN filtering

When VLAN filtering is disabled on the bridge and you need management access with untagged traffic, add an IP address to the bridge interface itself. The bridge does not handle VLAN tags, so untagged traffic from any bridge port reaches the IP address of the bridge interface without other configuration.

```ros
/ip/address
add address=192.168.99.1/24 interface=bridge1
```

This is the simplest way to reach the router or switch when VLAN filtering is not part of the network design.

#### Tagged access without VLAN filtering

Use this method to manage the router or switch through tagged VLAN traffic without enabling bridge VLAN filtering. A VLAN interface on top of the bridge handles the tagged management traffic, so you reach the device through a specific VLAN ID and keep the bridge configuration simple.

Create a VLAN interface on the bridge with the management VLAN ID and give it an IP address. The router is then reachable through the tagged VLAN, and the bridge keeps its default state, without VLAN filtering. The VLAN interface is a logical sub-interface and takes the MAC address of the bridge interface.

```ros
/interface/vlan
add interface=bridge1 name=MGMT vlan-id=99
/ip/address
add address=192.168.99.1/24 interface=MGMT
```

The device is now reachable at 192.168.99.1 through any bridge port that carries VLAN 99 tagged traffic.

#### Tagged access with VLAN filtering

When VLAN filtering is enabled on the bridge and you need management access with tagged traffic, a few more steps are needed. This method reaches the router or switch with a specific VLAN ID (VLAN 99 in this example) as tagged traffic on selected ports.

First, create a VLAN interface on top of the bridge and give it an IP address. The VLAN interface handles the tagged management traffic:

```ros
/interface/vlan
add interface=bridge1 name=MGMT vlan-id=99
/ip/address
add address=192.168.99.1/24 interface=MGMT
```

Then add an entry to the bridge VLAN table that allows the tagged traffic on the ports used for management. For access from ether3, ether4 and sfp-sfpplus1 with VLAN 99 tagged traffic, list the bridge1 interface itself as a tagged port too. The bridge interface must be tagged, so that the VLAN interface can communicate with the switch CPU:

```ros
/interface/bridge/vlan
add bridge=bridge1 tagged=bridge1,ether3,ether4,sfp-sfpplus1 vlan-ids=99
```

When the VLAN table is configured, enable VLAN filtering on the bridge:

```ros
/interface/bridge/set bridge1 vlan-filtering=yes
```

The device is now reachable with tagged VLAN 99 traffic, and VLAN filtering still protects the other VLANs. The bridge interface is a tagged member of VLAN 99, so the VLAN interface and the switch CPU can communicate for routing and management.

#### Untagged access with VLAN filtering

When bridge VLAN filtering is enabled and you need to reach the device with untagged traffic, the management VLAN interface must use the same VLAN ID as the `pvid` of the untagged ports. Untagged traffic from these access ports then reaches the management interface of the router.

First, create a VLAN interface on the bridge and give it an IP address, as in the previous example. The VLAN interface handles the management traffic:

```ros
/interface/vlan
add interface=bridge1 name=MGMT vlan-id=99
/ip/address
add address=192.168.99.1/24 interface=MGMT
```

For untagged ports ether2 and ether3 to reach the VLAN 99 management interface, set their `pvid` to the management VLAN ID. Also add the bridge interface itself as a tagged member of the VLAN, so the router can handle the tagged management traffic. You can add more tagged ports for your topology, as in the previous examples:

```ros
/interface/bridge/port
set [find interface=ether2] pvid=99
set [find interface=ether3] pvid=99
/interface/bridge/vlan
add bridge=bridge1 tagged=bridge1 untagged=ether2,ether3 vlan-ids=99
```

When the VLAN table is configured, enable VLAN filtering on the bridge. All VLAN functions become active and the bridge starts to filter traffic by your VLAN settings:

```ros
/interface/bridge/set bridge1 vlan-filtering=yes
```

#### Change the untagged VLAN of the bridge interface

With VLAN filtering, the `pvid` setting of the bridge changes the untagged VLAN ID of the bridge interface. Routable VLAN interfaces with tagged traffic on the bridge are a more flexible option, and the recommended one.

First, add an IP address to the bridge interface:

```ros
/ip/address
add address=192.168.99.1/24 interface=bridge1
```

In this example, untagged bridge1 traffic must reach the untagged ports ether2 and ether3 and the tagged port sfp-sfpplus1 in VLAN 99. Set the same `pvid` on bridge1, ether2 and ether3, and add sfp-sfpplus1 as a tagged member:

```ros
/interface/bridge
set [find name=bridge1] pvid=99
/interface/bridge/port
set [find interface=ether2] pvid=99
set [find interface=ether3] pvid=99
/interface/bridge/vlan
add bridge=bridge1 tagged=sfp-sfpplus1 untagged=bridge1,ether2,ether3 \
    vlan-ids=99
```

Then enable VLAN filtering:

```ros
/interface/bridge/set bridge1 vlan-filtering=yes
```

:::warning
If you do not need to reach the router or switch through an IP address, skip the IP address steps: Layer 2 access, such as MAC Telnet, works either way.
:::

### VLAN tunneling (QinQ)

The RouterOS bridge complies with IEEE 802.1ad and can filter VLAN IDs by the Service VLAN ID (EtherType 0x88a8) instead of the Customer VLAN ID (EtherType 0x8100). The same principles and setup examples as for IEEE 802.1Q VLAN filtering apply. The following topology is a typical **provider bridge**:

![SW1 and SW2 connected on ether3 with SVID 200 and SVID 300, R1 and R3 on ether1 in SVID 200, R2 and R4 on ether2 in SVID 300](./img/index-06.webp)

R1, R2, R3 and R4 can send any 802.1Q (CVID) tagged traffic, but SW1 and SW2 must isolate the routers from each other: R1 communicates only with R3, and R2 only with R4. To do so, tag all ingress traffic with an SVID and allow these VLANs only on certain ports. Start by enabling the 802.1ad service tag 0x88a8 on the bridge. Use these commands on SW1 and SW2:

```ros
/interface/bridge
add name=bridge1 vlan-filtering=no ether-type=0x88a8
```

In this setup, ether1 and ether2 are access (untagged) ports. Use the `pvid` parameter to tag all ingress traffic on each port. Use these commands on SW1 and SW2:

```ros
/interface/bridge/port
add interface=ether1 bridge=bridge1 pvid=200
add interface=ether2 bridge=bridge1 pvid=300
add interface=ether3 bridge=bridge1
```

Specify the tagged and untagged ports in the bridge VLAN table. Use these commands on SW1 and SW2:

```ros
/interface/bridge/vlan
add bridge=bridge1 tagged=ether3 untagged=ether1 vlan-ids=200
add bridge=bridge1 tagged=ether3 untagged=ether2 vlan-ids=300
```

When the bridge VLAN table is configured, enable bridge VLAN filtering. Use this command on SW1 and SW2:

```ros
/interface/bridge/set bridge1 vlan-filtering=yes
```

:::danger
With VLAN filtering enabled, the bridge filters out traffic destined to the CPU. Set up a management port before you enable VLAN filtering.

If you use EtherType 0x88a8 (service tag) and also need a VLAN interface for the service VLAN, set the `use-service-tag` parameter on the VLAN interface as well.
:::

:::danger
With `ether-type=0x8100`, the bridge checks whether the outer VLAN tag of a packet uses EtherType `0x8100`. A packet whose outer tag has a different EtherType is treated as untagged. RouterOS checks only the outer tag of a packet, so it cannot filter 802.1Q packets when the 802.1ad protocol is used.
:::

:::danger
Only MikroTik devices with a Marvell Prestera switch can offload VLAN filtering with the service tag (EtherType `0x88a8`) to hardware.

Devices with the Marvell-98DX3257 switch chip (for example the CRS354 series) do not support VLAN filtering on 1 Gbps Ethernet interfaces for the other VLAN types (`0x88a8` and `0x9100`).
:::

### Tag stacking

The bridge can add a new VLAN tag in front of any VLAN tags a packet already has. Use this for CVID stacking, where a CVID (0x8100) tag is added in front of an existing CVID tag. The setup is very similar to the provider bridge setup, and it uses the same topology, but with several CVID tags:

![SW1 and SW2 connected on ether3 with CVID 200 and CVID 300, R1 and R3 on ether1 in CVID 200, R2 and R4 on ether2 in CVID 300](./img/index-07.webp)

R1, R2, R3 and R4 can send any VLAN tagged traffic, 802.1ad, 802.1Q or any other type, but SW1 and SW2 must isolate the routers from each other: R1 communicates only with R3, and R2 only with R4. To do so, tag all ingress traffic with a new CVID tag and allow these VLANs only on certain ports. Start by selecting the EtherType. Use these commands on SW1 and SW2:

```ros
/interface/bridge
add name=bridge1 vlan-filtering=no ether-type=0x8100
```

In this setup, ether1 and ether2 ignore the VLAN tags a packet already has and add a new VLAN tag. Use the `pvid` parameter to tag all ingress traffic on each port, and enable `tag-stacking` on these ports. Use these commands on SW1 and SW2:

```ros
/interface/bridge/port
add interface=ether1 bridge=bridge1 pvid=200 tag-stacking=yes
add interface=ether2 bridge=bridge1 pvid=300 tag-stacking=yes
add interface=ether3 bridge=bridge1
```

Specify the tagged and untagged ports in the bridge VLAN table. Only the VLAN ID of the outer tag is needed. Use these commands on SW1 and SW2:

```ros
/interface/bridge/vlan
add bridge=bridge1 tagged=ether3 untagged=ether1 vlan-ids=200
add bridge=bridge1 tagged=ether3 untagged=ether2 vlan-ids=300
```

When the bridge VLAN table is configured, enable bridge VLAN filtering. The `pvid` parameter has an effect only with VLAN filtering enabled. Use this command on SW1 and SW2:

```ros
/interface/bridge/set bridge1 vlan-filtering=yes
```

:::danger
With VLAN filtering enabled, the bridge filters out traffic destined to the CPU. Set up a management port before you enable VLAN filtering.
:::

### MVRP

The Multiple VLAN Registration Protocol (MVRP) is based on the Multiple Registration Protocol (MRP). It registers attributes, VLAN IDs in the case of MVRP, with the other members of a bridged LAN.

An MRP application makes or withdraws declarations of attributes, and these declarations register or deregister the attributes with the other MRP participants.

MRP has two parts:

- Applicant: Sends declarations and withdrawals. Configure it per port with [`mvrp-applicant-state`](./docs/cli-reference/interface/bridge/port/#mvrp-applicant-state) and per VLAN with [`mvrp-forbidden`](./docs/cli-reference/interface/bridge/vlan/#mvrp-forbidden).
- Registrar: Registers incoming declarations. Configure it per port with [`mvrp-registrar-state`](./docs/cli-reference/interface/bridge/port/#mvrp-registrar-state) and per VLAN with [`mvrp-forbidden`](./docs/cli-reference/interface/bridge/vlan/#mvrp-forbidden).

**Registration propagation:** A registration received on a bridge port makes that port a dynamic tagged member of the VLAN. The bridge also declares the registered attributes on all its active (forwarding) ports.

**Declaration:** With MVRP, the configured VLANs are declared on each port, but a port becomes a member of those VLANs only when it receives a declaration from the LAN (the registrar registers the VLAN). Seen from an end station, a single declaration is registered on each upstream port across the whole LAN. When another end station declares the same attribute, a path of registrations is made between the two (or more) end stations, as the following picture shows.

MVRP propagates VLAN information through the bridged network and configures VLANs only on the ports that need them. This avoids unnecessary flooding.

MVRP is active only on forwarding ports. With MSTP, declarations and registrations are made only when the port is forwarding in the MSTI that the VLAN is mapped to.

Point-to-point ports speed up registration and withdrawal. Setting `point-to-point=yes` by hand can help on non-Ethernet interfaces.

![MVRP declarations (D) and registrations (R) between endpoints A to D and bridges X and Y](./img/index-08.webp)

#### Property reference

Enable MVRP with the bridge [`mvrp`](./docs/cli-reference/interface/bridge/#mvrp) setting. The [`mvrp-applicant-state`](./docs/cli-reference/interface/bridge/port/#mvrp-applicant-state) and [`mvrp-registrar-state`](./docs/cli-reference/interface/bridge/port/#mvrp-registrar-state) port properties control the applicant and registrar of each port. The [bridge port monitor CLI reference](./docs/cli-reference/interface/bridge/port/monitor/) describes the MVRP monitoring values, and the [`/interface/bridge/vlan/mvrp`](./docs/cli-reference/interface/bridge/vlan/mvrp/) menu shows the MVRP state of each port and VLAN.

In this example, two switches are connected through sfp-sfpplus1. The first switch has VLANs 10, 20 and 21 configured on the link:

```ros
/interface/bridge
add name=bridge1 vlan-filtering=yes mvrp=yes
/interface/bridge/port
add bridge=bridge1 interface=sfp-sfpplus1
/interface/bridge/vlan
add bridge=bridge1 tagged=sfp-sfpplus1 vlan-ids=10,20-21
```

The second switch has the same configuration with VLANs 10 and 30-33. On the first switch, the `monitor` command shows the declared and registered VLAN IDs of the port:

```ros
[admin@MikroTik] > /interface/bridge/port/monitor [find interface=sfp-sfpplus1] once
               interface: sfp-sfpplus1
                  status: in-bridge
                 port-id: 0x80.1
                    role: root-port
               edge-port: no
     edge-port-discovery: yes
     point-to-point-port: yes
            external-fdb: no
            sending-rstp: yes
                learning: yes
              forwarding: yes
        actual-path-cost: 20000
          root-path-cost: 20000
    designated-bridge-id: 0x8000.B2:A1:BF:DF:B7:C4
         designated-cost: 0
      designated-port-id: 0x80.1
  designated-message-age: 0s
      designated-max-age: 20s
              tx-rx-bpdu: 4/24
     discard-transitions: 0
     forward-transitions: 1
                tx-rx-tc: 2/2
        topology-changes: 1
    last-topology-change: 46s
              host-moves: 0
       declared-vlan-ids: 1
                          10
                          20-21
     registered-vlan-ids: 1
                          10
                          20-21
                          30-33
```

All ports that are members of static VLANs, or of dynamic untagged VLANs created by the port `pvid` setting, are "fixed": the registrar ignores all MRP messages and stays registered (IN) for those VLANs. In this output, VLAN 1 (the `pvid`), 10 and 20-21 are fixed.

When a VLAN is neither configured nor created by the port `pvid` setting, a registration received on a bridge port makes that port a dynamic tagged member of the VLAN. In this example, the bridge adds sfp-sfpplus1 as a tagged member of VLANs 30-33, which only the second switch has configured. The [`mvrp-forbidden`](./docs/cli-reference/interface/bridge/vlan/#mvrp-forbidden) setting lists the ports that must not register a VLAN ID.

The applicants declare static and dynamic VLANs, unless the port `mvrp-applicant-state` or the VLAN `mvrp-forbidden` setting stops it.

```ros
[admin@MikroTik] > /interface/bridge/vlan/mvrp/print where vlan-id=10
Columns: BRIDGE, PORT, VLAN-ID, REGISTRAR-STATE, APPLICANT-STATE, LAST-EVENT
#  BRIDGE   PORT          VLAN-ID  REGISTRAR-STATE  APPLICANT-STATE  LAST-EVENT
0  bridge1  sfp-sfpplus1       10  IN               Quiet Active     JoinIn
1  bridge1  bridge1            10  MT               Quiet Active     JoinEmpty
[admin@MikroTik] > /interface/bridge/vlan/print
Flags: D - DYNAMIC
Columns: BRIDGE, VLAN-IDS, CURRENT-TAGGED, CURRENT-UNTAGGED
#   BRIDGE   VLAN-IDS  CURRENT-TAGGED  CURRENT-UNTAGGED
;;; added by pvid
0 D bridge1  1                         bridge1
                                       sfp-sfpplus1
1   bridge1  10        sfp-sfpplus1
             20-21
;;; added by mvrp
2 D bridge1  30-33     sfp-sfpplus1
```

## Fast Forward

Fast Forward forwards packets faster under special conditions. With Fast Forward enabled, the bridge skips several bridge checks, MAC learning included. Fast Forward is active only when all of these conditions are met:

- The bridge has `fast-forward` set to `yes`.
- The bridge has only two running ports.
- Both bridge ports support [Fast Path](./docs/firewall-and-quality-of-service/packet-flow-in-routeros/#fast-path), and Fast Path is active on the ports and globally on the bridge.
- Bridge hardware offloading is disabled.
- Bridge VLAN filtering is disabled.
- Bridge DHCP snooping is disabled.
- `unknown-multicast-flood` is set to `yes`.
- `unknown-unicast-flood` is set to `yes`.
- `broadcast-flood` is set to `yes`.
- The MAC address of the bridge is the MAC address of one of the bridge ports.
- `horizon` is set to `none` on both ports.

:::warning
Fast Forward disables MAC learning by design, to forward packets faster. MAC learning keeps traffic from flooding several interfaces, but it is not needed when a packet can leave through only one interface.
:::

:::danger
Fast Forward is disabled when hardware offloading is enabled. Active hardware offloading uses the built-in switch chip, if the device has one, and reaches full wire speed. Fast Forward forwards packets with the CPU. Compared by throughput: hardware offloading > Fast Forward > Fast Path > slow path.
:::

The `bridge-fast-forward-packets` and `bridge-fast-forward-bytes` counters in `/interface/bridge/settings/print` show how many packets and bytes Fast Forward processed.

:::warning
When Fast Path processes the packets, Fast Forward is not active. The packet counters show whether Fast Forward is active.
:::

The `fast-forward` value of the bridge `monitor` command shows whether Fast Forward is active:

```ros
[admin@MikroTik] > /interface/bridge/monitor bridge1 once
                  state: enabled
    current-mac-address: 06:43:1A:D3:AC:7F
              bridge-id: 0x8000.06:43:1A:D3:AC:7F
            root-bridge: yes
         root-bridge-id: 0x8000.06:43:1A:D3:AC:7F
         root-path-cost: 0
              root-port: none
             port-count: 2
  designated-port-count: 2
       topology-changes: 0
                max-age: 20s
             hello-time: 2s
          forward-delay: 15s
           fast-forward: yes
```

:::danger
Enabling or disabling `fast-forward` temporarily disables all bridge ports for the setting to take effect. Take this into account whenever you change this property in production environments, because all packets can be dropped for a short time.
:::

## IGMP/MLD Snooping

The bridge supports IGMP/MLD snooping. Snooping controls multicast streams and stops them from flooding ports that do not need them. The settings are in the bridge menu, and snooping works independently on each bridge interface. The software implementation works on all RouterOS devices. MikroTik devices with a Marvell Prestera switch and the 88E6393X, 88E6191X and 88E6190 switch chips also support IGMP/MLD snooping with hardware offloading. See the [IGMP/MLD snooping](./docs/bridging-and-switching/user-guides/bridge-igmp-mld-snooping/) page.

## DHCP snooping and DHCP option 82

The bridge supports DHCP snooping and DHCP option 82. DHCP snooping is a Layer 2 security feature that stops unauthorized DHCP servers from giving malicious information to users. You mark which bridge ports are trusted (a known DHCP server is behind them, and DHCP messages are forwarded) and which are untrusted (usually access ports, where received DHCP server messages are dropped). Option 82 is additional information (the agent circuit ID and the agent remote ID) that a device with DHCP snooping adds, so the DHCP server can identify the device itself and the DHCP clients.

By default, DHCP snooping applies to all VLANs of the bridge. When [`vlan-filtering`](./docs/cli-reference/interface/bridge/#vlan-filtering) is enabled, the [`dhcp-snooping-vlan-ids`](./docs/cli-reference/interface/bridge/#dhcp-snooping-vlan-ids) property limits it to the listed VLAN IDs. DHCP messages in other VLANs are forwarded without snooping, including DHCP server messages received on untrusted ports.

![DHCP snooping: SW1 and SW2 add option 82 and forward the DHCP Offer from the server on trusted ports, SW2 drops the Offer of a rogue DHCP server on untrusted ether3](./img/index-09.webp)

In this example, SW1 and SW2 are switches with DHCP snooping and option 82. Both carry the client traffic in VLAN 10.

Create a bridge with VLAN filtering and add the interfaces.

On SW1:

- ether1 is an untagged access port for DHCP clients.
- ether2 is the trusted tagged uplink to SW2.

```ros
/interface/bridge
add name=bridge vlan-filtering=yes
/interface/bridge/port
add bridge=bridge interface=ether1 pvid=10
add bridge=bridge interface=ether2 trusted=yes
/interface/bridge/vlan
add bridge=bridge tagged=ether2 vlan-ids=10
```

On SW2:

- ether1 is the trusted tagged uplink from SW1.
- ether2 is the trusted tagged port to the DHCP server.
- ether3 is an untagged access port with an unauthorized (rogue) DHCP server. Leave it untrusted.

```ros
/interface/bridge
add name=bridge vlan-filtering=yes
/interface/bridge/port
add bridge=bridge interface=ether1 trusted=yes
add bridge=bridge interface=ether2 trusted=yes
add bridge=bridge interface=ether3 pvid=10
/interface/bridge/vlan
add bridge=bridge tagged=ether1,ether2 vlan-ids=10
```

:::info
The [`dhcp-snooping-option82-policy`](./docs/cli-reference/interface/bridge/#dhcp-snooping-option82-policy) setting decides what happens to DHCP messages that already contain option 82. On untrusted ports, the default `drop` policy discards them, `keep` forwards them with the original option, and `replace` overwrites the option with the values of `dhcp-agent-circuit-id` and `dhcp-agent-remote-id`. Messages received on trusted ports are always forwarded unchanged.
:::

Then enable DHCP snooping. By default it applies to all VLANs, and in this example `dhcp-snooping-vlan-ids` limits it to VLAN 10. The option 82 values in [`dhcp-agent-circuit-id`](./docs/cli-reference/interface/bridge/#dhcp-agent-circuit-id) and [`dhcp-agent-remote-id`](./docs/cli-reference/interface/bridge/#dhcp-agent-remote-id) can use the variables `BRIDGEMAC`, `HOSTNAME`, `INTERFACE` and `VID`. If your DHCP server does not support option 82, you can leave these two settings out. Use this command on SW1 and SW2:

```ros
/interface/bridge
set [find where name="bridge"] dhcp-snooping=yes \
    dhcp-snooping-vlan-ids=10 \
    dhcp-agent-circuit-id="interface: \$(INTERFACE), vlan: \$(VID)" \
    dhcp-agent-remote-id="ip: 192.168.88.1, identity: \$(HOSTNAME), mac: \$(BRIDGEMAC)"
```

Both devices now inspect the DHCP messages received on bridge ports. SW1 adds and removes DHCP option 82. SW2 keeps the discovery messages away from rogue DHCP servers and drops the malicious DHCP server messages from ether3.

:::info
DHCP snooping is supported with hardware offloading on bonding interfaces.
:::

### DHCP snooping binding table

The DHCP snooping binding table is a runtime table of the bridge. It stores the DHCP leases that DHCP servers on trusted ports give out. Each entry holds the client MAC address, the assigned IP address, the lease expiration time, the VLAN ID and the port where the client was seen. The bridge uses this table for security. When a frame arrives on an untrusted port, the bridge checks that its source MAC and IP address pair matches a stored binding before forwarding the packet. This blocks traffic from rogue DHCP servers and spoofed hosts, prevents address theft, and is the base for IP Source Guard and ARP inspection.

The DHCPv4 snooping binding table is built into the `/interface/bridge/host` table, and the bridge takes the DHCP information from the DHCP messages that pass it. The bridge keeps the binding table only when `arp-inspection` or `ip-source-guard` is enabled. With `dhcp-snooping` alone, the bridge still drops DHCP server messages received on untrusted ports, but it creates no `dhcpv4-*` entries.

:::danger
The bridge clears the DHCP snooping binding table whenever the bridge interface configuration changes, including when you enable `arp-inspection` or `ip-source-guard`. IPv4 and ARP traffic on untrusted ports is then interrupted until the clients get or renew their DHCP leases. To fill the binding table faster, disable and enable the untrusted Ethernet interfaces, or reboot the switch.
:::

The [`dhcpv4-status`](./docs/cli-reference/interface/bridge/host/#dhcpv4-status) column shows the state of the DHCP client: `searching`, `requesting`, `bound`, `renewing`, `rebinding`, `expired` or `relay-agent`. The `relay-agent` state appears only when a DHCP request comes from a DHCP client behind a relay agent.

The `dhcpv4-ip` column shows the IP address the DHCP server assigned, and `dhcpv4-server-id` shows the server ID. `dhcpv4-expires-after` shows the time left until the current lease from the DHCP server ends.

With VLAN filtering enabled on the bridge, a host is identified by the pair of its MAC address and VLAN ID, not by its MAC address alone.

The active DHCP binding table entries in WinBox:

![FDB with DHCP binding table in Winbox](./img/dhcpv4-snooping-binding-table-winbox.png)

The same entries in the console:

```ros
[admin@MikroTik] > /interface/bridge/host/print where dhcpv4-status
Flags: D - DYNAMIC
Columns: MAC-ADDRESS, ON-INTERFACE, BRIDGE, DHCPV4-IP, DHCPV4-SERVER-ID, DHCPV4-STATUS, DHCPV4-EXPIRES-AFTER
#   MAC-ADDRESS        ON-INTERFACE  BRIDGE   DHCPV4-IP       DHCPV4-SERVER-ID  DHCPV4-STATUS  DHCPV4-EXPIRES-AFTER
0 D 92:30:51:D4:54:EC  ether2        bridge1  192.168.99.110  192.168.99.3      bound          9m35s
```

### ARP inspection and IP Source Guard

ARP inspection and IP Source Guard are Layer 2 security features that use the DHCP snooping binding table against address spoofing. ARP inspection checks ARP packets against the binding table and drops the ones that do not match. IP Source Guard checks the source IP address of IPv4 packets and drops the ones without a binding entry for the ingress port. On trusted ports, all ARP packets and IP traffic are forwarded without checks.

First, enable DHCP snooping on the bridge and mark the port to your DHCP server as trusted:

```ros
/interface/bridge/set [find name="bridge1"] dhcp-snooping=yes
/interface/bridge/port/set [find interface=ether1] trusted=yes
```

Enable ARP inspection and mark the trusted ARP ports:

```ros
/interface/bridge/set [find name="bridge1"] arp-inspection=yes
/interface/bridge/port/set [find interface=ether1] trusted-arp=yes
```

Enable IP Source Guard:

```ros
/interface/bridge/set [find name="bridge1"] ip-source-guard=yes
```

To exempt a single access port from IP Source Guard and still reject DHCP server messages received on it, set [`trusted-ipsg`](./docs/cli-reference/interface/bridge/port/#trusted-ipsg) instead of `trusted`. ARP inspection still applies to the port unless `trusted-arp` is set too:

```ros
/interface/bridge/port/set [find interface=ether5] trusted-ipsg=yes
```

:::warning
IP Source Guard blocks the RouterOS MAC access features on untrusted ports. When you enable it, MAC Telnet, MAC WinBox and MAC ping through the bridge stop working, because their packets carry the source address `0.0.0.0` and do not match a DHCP snooping binding entry.
:::

Print the bridge host table to check that the bridge learns the DHCP bindings:

```ros
/interface/bridge/host/print where dhcpv4-status
```

On Marvell Prestera switch chips, the bridge applies these features with switch rules. Check the dynamic rules in `/interface/ethernet/switch/rule`:

```ros
[admin@MikroTik] > /interface/ethernet/switch/rule/print
Flags: D - DYNAMIC
0 D ;;; DHCP Snooping
    switch=switch1 mac-protocol=ip protocol=udp src-port=67-68 dst-port=67-68 copy-to-cpu=no redirect-to-cpu=yes mirror=no

1 D ;;; ARP Inspection
    switch=switch1 ports=ether2,ether3,ether4 mac-protocol=arp copy-to-cpu=no redirect-to-cpu=yes mirror=no

2 D ;;; IPSG (Pass Untrusted)
    switch=switch1 ports=ether2 src-mac-address=D6:3F:38:20:8D:2B/FF:FF:FF:FF:FF:FF mac-protocol=ip src-address=192.168.88.8/255.255.255.255 copy-to-cpu=no redirect-to-cpu=no mirror=no

3 D ;;; IPSG (Pass Untrusted)
    switch=switch1 ports=ether3 src-mac-address=6C:3B:6B:EB:76:AA/FF:FF:FF:FF:FF:FF mac-protocol=ip src-address=192.168.88.9/255.255.255.255 copy-to-cpu=no redirect-to-cpu=no mirror=no

4 D ;;; IPSG (Drop Untrusted)
    switch=switch1 ports=ether2,ether3,ether4 mac-protocol=ip copy-to-cpu=no redirect-to-cpu=no mirror=no new-dst-ports=""
```

The bridge logs the dropped packets with the `bridge` and `warning` topics:

```ros
[admin@MikroTik] > /log/print where message~"dropped"
 2026-12-18 09:26:00 bridge,warning ether2: dropped IP packet on untrusted port - MAC/IP does not match binding table entry (IP=192.168.99.55, MAC=92:30:51:d4:54:ec)
 2026-12-18 09:26:12 bridge,warning ether2: dropped ARP packet on untrusted port - unknown MAC/IP combination (src IP=192.168.99.55, MAC=92:30:51:d4:54:ec)
 2026-12-18 09:26:18 bridge,warning ether2: dropped ARP packet on untrusted port - unknown MAC/IP combination (src IP=192.168.99.55, MAC=92:30:51:d4:54:ec)
```

## DHCPv6 snooping / DHCPv6 Shield

DHCPv6 snooping is a Layer 2 security feature that stops unauthorized DHCPv6 servers from giving malicious information to users. You mark which bridge ports are trusted (the known DHCPv6 server is behind them, and DHCPv6 messages are forwarded) and which are untrusted (usually access ports, where received DHCPv6 server messages are dropped). Dropping server messages on untrusted ports implements DHCPv6-Shield. Enable it with the bridge [`dhcpv6-snooping`](./docs/cli-reference/interface/bridge/#dhcpv6-snooping) setting and mark trusted ports with [`trusted-dhcpv6`](./docs/cli-reference/interface/bridge/port/#trusted-dhcpv6).

DHCPv6 option 18 (Interface-Id) and option 37 (Remote-Id) are additional information that a device with DHCPv6 snooping adds, so the DHCPv6 server can identify the device itself and the DHCPv6 clients. Set them with [`dhcpv6-agent-circuit-id`](./docs/cli-reference/interface/bridge/#dhcpv6-agent-circuit-id) and [`dhcpv6-agent-remote-id`](./docs/cli-reference/interface/bridge/#dhcpv6-agent-remote-id).

These options give IPv6 a more granular and flexible DHCPv6 relay agent process. They serve the same purpose as option 82 in IPv4: option 18 is the circuit ID (the port and VLAN of the client), and option 37 is the remote ID (the relay agent or switch itself).

- Option 18: Identifies the interface (port) on which the message of the client was received. The server then knows where the request came from and can apply the correct policy.
- Option 37: Identifies the relay agent (the switch or router) itself. It contains a unique identifier, such as a DHCP Unique Identifier (DUID), and tells the server which device in the network is talking to it.

## RA Guard

RA guard discards IPv6 packets with router advertisement (RA) messages that arrive on bridge ports you have not marked as trusted. It protects the network from rogue RA attacks and from accidental misconfiguration. With RA guard enabled ([`ra-guard`](./docs/cli-reference/interface/bridge/#ra-guard)), each bridge port is either trusted or untrusted for RAs ([`trusted-ra`](./docs/cli-reference/interface/bridge/port/#trusted-ra)). By default, all bridge ports are untrusted.

In this example, the gateway router is connected to ether1 of an access switch, and hosts are connected to ether2-ether4. Only ether1 is trusted. If a rogue router or an attacker on ether4 sends RAs, the switch drops them, and the hosts keep the gateway router as their IPv6 gateway:

```mermaid
graph TB
    gw["Gateway routersends the valid RAs"] ---|"ether1, trusted-ra=yesRAs are forwarded"| sw["Access switchbridge1 with ra-guard=yes"]
    sw ---|"ether2, untrusted"| h1["Host PC 1"]
    sw ---|"ether3, untrusted"| h2["Host PC 2"]
    sw ---|"ether4, untrustedRAs are dropped"| rogue["Rogue routersends RAs"]
```

Enable RA guard on the bridge and mark the uplink port to the gateway router as trusted:

```ros
/interface/bridge/add name=bridge1 ra-guard=yes
/interface/bridge/port/add bridge=bridge1 interface=ether1 \
    trusted-ra=yes
/interface/bridge/port/add bridge=bridge1 interface=ether2
/interface/bridge/port/add bridge=bridge1 interface=ether3
/interface/bridge/port/add bridge=bridge1 interface=ether4
```

### Why RA guard is needed

In IPv6, devices configure themselves with ICMPv6 messages.

Routers send Router Advertisements (ICMPv6 type 134) to tell the hosts: "I am the gateway, and this is your network prefix."

If someone connects a consumer router (such as a home Wi-Fi router) to an access port by accident, or an attacker starts a rogue RA tool there, that device starts to send RAs.

The other hosts on the network then configure their IPv6 addresses from the rogue device and use it as their default gateway. The result is a man-in-the-middle attack or a complete denial of service.

### Trusted and untrusted ports

RA guard works on the same principle as DHCP snooping in IPv4. It creates a security boundary in the Layer 2 switch network by putting each switch port into one of two roles:

- Trusted ports: Connect to legitimate, authorized IPv6 routers. These ports can send RA packets.
- Untrusted ports: Connect to end hosts. RA packets from these ports are blocked.

### Packet parsing process

On ports that are not RA trusted, the RA guard parser walks the IPv6 extension header chain until it reaches a header that is not an extension header. These rules decide what happens to the packet:

- Transport layer header: When the parser finds a valid transport layer header, such as TCP, UDP, ESP, RSVP or an encapsulated IPv4 or IPv6 header, parsing stops and the packet is forwarded (subject to the usual bridge checks).
- Drop conditions: The packet is discarded when any of these is true:
  1. It contains no transport layer header.
  2. The last extension header in the chain does not have NO\_NEXT\_HEADER (59) in its Next Header field.
  3. It is an ICMPv6 message of type 134.
- Fragments: These rules apply only to the first fragment of a fragmented IPv6 packet. The bridge forwards the later fragments whatever they contain, because they do not carry the protocol headers needed to identify an RA.

## Bridge firewall

The bridge firewall filters packets and so manages the data flow to, from and through the bridge.

The [packet flow diagram](./docs/firewall-and-quality-of-service/packet-flow-in-routeros/) shows how the router processes packets. Traffic between bridge ports passes only the bridge firewall, not the IP/IPv6 firewall. To filter it with `/ip/firewall/filter` rules too, set `use-ip-firewall=yes` in `/interface/bridge/settings` (see Bridge settings). Packets that the switch chip forwards in hardware never reach the CPU, so neither firewall sees them (see Bridge hardware offloading).

The bridge firewall has two tables:

- **filter**: The bridge packet filter, with three built-in chains:
  - **input**: Filters packets destined to the bridge, including packets that are routed, because they are also addressed to the bridge MAC address.
  - **output**: Filters packets that come from the bridge, including packets that were routed.
  - **forward**: Filters packets bridged between ports of the same bridge. This chain does not apply to packets routed through the router.
- **nat**: Bridge network address translation changes the source or destination MAC address of packets that pass the bridge. It has two built-in chains:
  - **srcnat**: Hides a host or a network behind a different MAC address. This chain applies to packets that leave the router through a bridged interface.
  - **dstnat**: Redirects packets to other destinations.

The bridge firewall (filter and NAT) can set packet marks. These are the same packet marks as in `/ip/firewall/mangle`, so packet marks set by the bridge firewall work in the IP firewall, and the other way round.

Some matchers are valid only for certain packets:

- STP matchers are valid only when the destination MAC address is `01:80:C2:00:00:00/FF:FF:FF:FF:FF:FF` (the bridge group address) and STP is enabled.
- ARP matchers are valid only when `mac-protocol` is `arp` or `rarp`.
- VLAN matchers are valid only for the `0x8100` and `0x88a8` Ethernet protocols.
- IP and IPv6 matchers are valid only when `mac-protocol` is `ip` or `ipv6`.
- 802.3 matchers are checked only when the frame complies with the IEEE 802.2 and IEEE 802.3 standards. They are ignored for other packets.

### Bridge packet filter

The [bridge filter](./docs/cli-reference/interface/bridge/filter/) menu holds the bridge filter rules, their matchers and actions.

### Bridge NAT

The [bridge NAT](./docs/cli-reference/interface/bridge/nat/) menu holds the bridge NAT rules, their matchers and actions.

## See also

- [CRS1xx/2xx series switches](./docs/bridging-and-switching/user-guides/crs1xx-2xx-series-switches-examples/)
- [Marvell Prestera switch chip features](./docs/bridging-and-switching/marvell-prestera-switch-chip-features/)
- [Switch chip features](./docs/bridging-and-switching/switch-chip-features/)
- [MTU on RouterBOARD](./docs/hardware/mtu-in-routeros/)
- [Layer2 misconfiguration](./docs/bridging-and-switching/user-guides/layer2-misconfiguration/)
- [Bridge VLAN Table](./docs/bridging-and-switching/user-guides/bridge-vlan-table/)
