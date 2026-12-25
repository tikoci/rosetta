# Spanning Tree Protocol

> How the Spanning Tree Protocol (STP, RSTP and MSTP) works on RouterOS bridges: root bridge and root port election, port roles and states, path costs and priorities, MSTP regions and instances, with monitoring...

# Spanning Tree Protocol

The Spanning Tree Protocol (STP) keeps a Layer 2 network with redundant links free of loops. Bridges connected in a ring, or two bridges cross-connected with more than one cable, form loops that flood the network with copies of the same frames. STP solves this by electing one root bridge. All bridges in the same Layer 2 domain exchange Bridge Protocol Data Units (BPDUs) with information about their path to the root bridge, and each bridge then decides which of its ports to use to reach it. Ports that would create a loop stop forwarding, and all bridges can still reach each other. IEEE 802.1D (STP and RSTP) and IEEE 802.1Q (MSTP) describe the protocols in detail.

A RouterOS bridge runs RSTP by default. The bridge `protocol-mode` setting selects `stp`, `rstp`, `mstp` or `none`. The [bridge overview](./docs/bridging-and-switching/#spanning-tree-protocol) explains how to select the mode, and [per-port STP settings](./docs/bridging-and-switching/#per-port-stp) shows edge ports, BPDU guard and root guard.

Set each bridge's priority, port priorities and port path costs yourself. The default values are fine for a network of one or two bridges, but in a larger network STP can elect an unwanted root bridge or root ports, and the network can become unreachable when a bridge fails.

:::info
RouterOS bridges do not run PVST or its variants. They treat PVST BPDUs (destination MAC address `01:00:0C:CC:CC:CD`) as ordinary multicast frames, which pass through the bridge forwarding logic and can be tagged or untagged.
:::

## Check the STP status

Monitor a bridge to see the root bridge, the root port and the timers in use:

```ros
[admin@MikroTik] > /interface/bridge/monitor bridge1 once
                  state: enabled
    current-mac-address: 9A:1E:38:CE:B9:74
              bridge-id: 0x8000.9A:1E:38:CE:B9:74
            root-bridge: no
         root-bridge-id: 0x8000.3E:48:C1:4E:89:92
         root-path-cost: 20000
              root-port: ether6
             port-count: 3
  designated-port-count: 0
       topology-changes: 1
   last-topology-change: 6m17s
                max-age: 20s
             hello-time: 2s
          forward-delay: 15s
           fast-forward: no
```

The `root-bridge-id` and `bridge-id` values consist of the bridge priority and the bridge MAC address. A root bridge has no root port: it shows `root-port: none` and all its ports are designated ports.

Monitor a bridge port to see its role and state:

```ros
[admin@MikroTik] > /interface/bridge/port/monitor [find interface=ether6] once
               interface: ether6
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
    designated-bridge-id: 0x8000.3E:48:C1:4E:89:92
         designated-cost: 0
      designated-port-id: 0x80.1
  designated-message-age: 0s
      designated-max-age: 20s
              tx-rx-bpdu: 3/189
     discard-transitions: 0
     forward-transitions: 1
                tx-rx-tc: 2/2
        topology-changes: 1
    last-topology-change: 6m17s
              host-moves: 0
```

The `designated-bridge-id` is the bridge on the other end of the link, the bridge that sends BPDUs to this port. It equals the root bridge only when the port connects directly to the root bridge. The other ports of the same bridge, which STP blocks, show the `alternate-port` role:

```ros
[admin@MikroTik] > /interface/bridge/port/monitor [find interface=ether7] once
                      ;;; blocked by stp
               interface: ether7
                  status: in-bridge
                 port-id: 0x80.2
                    role: alternate-port
               edge-port: no
     edge-port-discovery: yes
     point-to-point-port: yes
            external-fdb: no
            sending-rstp: yes
                learning: no
              forwarding: no
        actual-path-cost: 20000
          root-path-cost: 20000
    designated-bridge-id: 0x8000.3E:48:C1:4E:89:92
         designated-cost: 0
      designated-port-id: 0x80.2
  designated-message-age: 0s
      designated-max-age: 20s
              tx-rx-bpdu: 5/188
     discard-transitions: 1
     forward-transitions: 1
                tx-rx-tc: 0/2
        topology-changes: 0
              host-moves: 0
```

A port that spanning tree blocks has the comment `blocked by stp` in `/interface` and in `/interface/bridge/port`. The comment is not shown when the link is down:

```ros
[admin@MikroTik] > /interface/bridge/port/print
Columns: INTERFACE, BRIDGE, HW, HORIZON, TRUSTED, TRUSTED-RA, TRUSTED-DHCPV6,
         TRUSTED-ARP, TRUSTED-IPSG, FAST-LEAVE, BPDU-GUARD, EDGE,
         POINT-TO-POINT, PVID
# INTERFACE  BRIDGE   HW   HORI  TR  TR  TR  TR  TR  FA  BP  EDGE  POIN  P
0 ether6     bridge1  yes  none  no  no  no  no  no  no  no  auto  auto  1
;;; blocked by stp
1 ether7     bridge1  yes  none  no  no  no  no  no  no  no  auto  auto  1
;;; blocked by stp
2 ether8     bridge1  yes  none  no  no  no  no  no  no  no  auto  auto  1
```

:::warning
A bridge that uses 802.1Q as its VLAN EtherType (`ether-type=0x8100`, the default) sends BPDUs to `01:80:C2:00:00:00`, which STP, RSTP and MSTP use. A bridge with `vlan-filtering=yes` and `ether-type=0x88a8` (802.1ad) sends BPDUs to `01:80:C2:00:00:08`, and the two kinds of bridges do not understand each other's BPDUs. (R/M)STP does not work when bridges in the same Layer 2 network use different VLAN protocols.
:::

## STP and RSTP

STP and Rapid STP (RSTP) are both in wide use, but most networks have moved to RSTP. STP can take up to 50 seconds to converge (to learn a topology change and forward traffic again). RSTP converges in a few seconds or less. Use RSTP instead of STP: it is faster and it is backward compatible with STP. One reason RSTP is faster is that it has fewer port states. STP port states:

- **Forwarding** - The port forwards traffic, learns MAC addresses and receives BPDUs.
- **Listening** - The port does not forward traffic and does not learn MAC addresses, but receives BPDUs.
- **Learning** - The port does not forward traffic, but learns MAC addresses.
- **Blocking** - The port is blocked because it causes a loop, but it receives BPDUs.
- **Disabled** - The port is disabled or inactive.

RSTP replaces the disabled, listening and blocking states with one state, **Discarding**. The port monitor shows the state in the `learning` and `forwarding` fields:

- **Forwarding** - The port forwards traffic, learns MAC addresses and receives BPDUs (`forwarding: yes`).
- **Learning** - The port does not forward traffic, but learns MAC addresses (`learning: yes`).
- **Discarding** - The port does not forward traffic and does not learn MAC addresses, but receives BPDUs (`forwarding: no`).

STP describes ports mainly by their state. The spanning tree algorithm decides whether a port forwards or blocks traffic from the root bridge, root ports and designated ports, but STP does not give a blocked port a role: it treats all blocked ports the same, without marking them as backups. RSTP assigns an explicit role to each port and represents backup paths with the alternate and backup roles. RSTP port roles:

- **Root port** - The port with the best (lowest cost) path to the root bridge. Each bridge, except the root bridge, has one root port.
- **Designated port** - The port that forwards traffic away from the root bridge, towards downstream devices.
- **Alternate port** - A port towards the root bridge that does not forward traffic. It provides a backup path to the root bridge if the root port fails.
- **Backup port** - A port away from the root bridge that does not forward traffic. It is a backup for a designated port on the same segment.
- **Disabled port** - A disabled or inactive port.

Neighbouring bridges see each other through BPDUs: designated ports send BPDUs to root ports. The root bridge advertises the spanning tree timers in its BPDUs, and other bridges use the Hello time, Max Age and Forward Delay learned from the root bridge, not their own configured values. Configure `hello-time` (1 to 10 seconds, default 2 seconds), `max-message-age` and `forward-delay` on the bridge that should be the root. When a port receives no BPDU for three times the Hello time (6 seconds with the 2-second Hello time), the bridge considers the link down and the topology converges again. In some setups you can reduce the STP convergence time by lowering `forward-delay`, which sets how long a port stays in the listening and learning states.

An edge port is a port that does not receive BPDUs. It skips the listening and learning states and goes straight to forwarding, which other vendors call PortFast. The default `edge=auto` detects edge ports automatically: a port that receives no BPDUs becomes an edge port. Set `edge=yes` manually only on ports that never have other bridges behind them, usually access ports.

The bridge port `point-to-point` setting tells STP whether the port connects to a single other bridge over a point-to-point link, which speeds up convergence after a failure. With `point-to-point=yes`, the port skips the check that waits for BPDUs from other devices on the link. With `no`, the bridge expects BPDUs from more than one device on the link. Set it to `no` only when another device can sit between the two bridges on the link, such as an Ethernet hub or a wireless medium. With `auto`, a full-duplex Ethernet link is treated as point-to-point. The setting has no effect when `protocol-mode` is `none`.

### Default values

A new bridge and a new bridge port get these STP values:

- Bridge priority: 32768 (`0x8000`).
- Port priority: `0x80`.
- Port path cost: based on the interface speed (see the following table).
- BPDU message age increment: 1.
- Hello time (`hello-time`): 2 seconds, configurable from 1 to 10 seconds.
- Max message age (`max-message-age`): 20 seconds.
- Forward delay (`forward-delay`): 15 seconds.

The bridge setting `port-cost-mode` (`long` by default, or `short`) selects the automatic `path-cost` and `internal-path-cost` values for bridge ports, based on the interface speed. It does not change ports with a manually set `path-cost` or `internal-path-cost`. Path costs for some data rates (intermediate rates are calculated proportionally):

| Data rate | Long | Short |
| :-- | --: | --: |
| 10 Mbps | 2,000,000 | 100 |
| 100 Mbps | 200,000 | 19 |
| 1 Gbps | 20,000 | 4 |
| 10 Gbps | 2,000 | 2 |
| 25 Gbps | 800 | 1 |
| 40 Gbps | 500 | 1 |
| 50 Gbps | 400 | 1 |
| 100 Gbps | 200 | 1 |

A bonded interface gets the highest `path-cost` of its member ports; the total speed of the bond does not change it. Virtual interfaces (VLAN, EoIP, VXLAN) and wifi, wireless and 60 GHz interfaces get a `path-cost` of 20,000 in long mode and 10 in short mode. Dynamically bridged interfaces (wifi, wireless, PPP, VPLS) also default to 20,000 in long mode and 10 in short mode, but the service that adds them to the bridge can set another value, for example the CAPsMAN `datapath.bridge-cost` setting.

The age of a BPDU grows by one for each bridge it passes, because RouterOS uses 1 as the message age increment. A BPDU can therefore pass as many bridges as `max-message-age` allows, 20 by default. The bridge after the 20th discards the BPDU and becomes a root bridge itself. With `max-message-age=20`, it is hard to predict which ports become designated ports on the 21st bridge, which can stop traffic from being forwarded correctly.

:::warning
If you use bridge filter rules, allow packets with the destination MAC address `01:80:C2:00:00:00`. These packets carry the BPDUs that STP needs.
:::

### Election process

To configure STP correctly, know how the bridges elect the root bridge and root ports, and which parameters they compare in which order. The root bridge is the bridge with:

1. The lowest bridge priority.
2. The lowest bridge MAC address.

Each other bridge elects its root port by comparing, in this order:

1. The root path cost (lowest).
2. The bridge identifier (lowest).
3. The bridge port ID (lowest).

The bridge first compares the root path cost seen on each of its ports. If two or more ports have the same root path cost, it compares the bridge identifier of the upstream bridge on each port, and the port connected to the lowest bridge identifier becomes the root port. If two or more ports see the same bridge identifier, it compares the bridge port ID of the upstream bridge.

The parameters in the election:

- Root path cost: the root bridge has a root path cost of 0. For any other bridge, it is the sum of the port path costs on the lowest-cost path to the root bridge. Set the local port path cost with `path-cost` in `/interface/bridge/port`.
- Bridge identifier: the bridge priority and the bridge MAC address. Set the priority with `priority` in `/interface/bridge`.
- Bridge port ID: the bridge port priority and a unique port number. The bridge assigns the number when you add the port, and you cannot change it. WinBox shows the port ID in the **Port ID** column of the bridge port list, and `/interface/bridge/port/monitor` shows it as `port-id`. Set the port priority with `priority` in `/interface/bridge/port`.

Apply path cost and priority to the correct ports:

- **Path cost** affects ports that face towards the root bridge. Path cost on a root bridge port has no effect.
- **Port priority** affects ports that face away from the root bridge.
- **Bridge identifier** does not affect the bridge's own root port election. It affects the root port election of downstream bridges.

:::warning Bridge priority compatibility
Use only bridge priorities in steps of 4096, as IEEE 802.1Q requires: `0, 4096, 8192, 12288, 16384, 20480, 24576, 28672, 32768, 36864, 40960, 45056, 49152, 53248, 57344, 61440`. RouterOS accepts any bridge priority from 0 to 65535, but it ignores the 12 lowest bits in every protocol mode and marks the bridge with the comment `bridge priority 12 lowest bits are ignored`. Two bridges set to `0x1400` and `0x1800` both use `0x1000`, so their MAC addresses decide which one becomes the root bridge. Hexadecimal notation makes valid values easy to write: 0 is `0x0000`, 4096 is `0x1000`, 8192 is `0x2000` and so on up to `0xF000`.
:::

### Root path cost example

![Four bridges in a ring: SW1 with bridge priority 0x1000 is connected to SW2 and SW3, and SW2 and SW3 are both connected to SW4. Each port is labelled with its path cost, and the SW2 to SW4 link is blocked.](./img/spanning-tree-protocol-01.webp)

This example shows how the root path cost works. SW1 becomes the root bridge because it has the lowest priority, `0x1000`. Each other bridge calculates its path cost to the root bridge: the path cost configured on its own port plus the root path cost that the neighbouring bridge advertises.

- **SW1**: as the root bridge, it advertises a root path cost of 0 to its neighbours, even though its ports have a path cost of 10.
- **SW2**: `ether1` has a root path cost of 0 + 25 = **25**. The path through `ether2` costs 10 + 10 + 10 + 0 = **30**.
- **SW3**: `ether2` has a root path cost of 0 + 10 = **10**. The path through `ether4` costs 10 + 5 + 25 + 0 = **40**.
- **SW4**: `ether1` has a root path cost of 0 + 25 + 5 = **30**. The path through `ether4` costs 10 + 10 + 0 = **20**.

The port with the lowest root path cost becomes the root port. Every bridge in the STP topology needs a path to the root bridge. When each bridge has found its best path, STP blocks the redundant path, here the link between SW2 and SW4.

:::warning
You can configure path cost on the root bridge, but it only takes effect when the bridge loses its root status.
:::

### STP example

![Four bridges: SW1 (priority 0x1000) has two links each to SW2 (0x2000) and SW3 (0x3000), and both connect to SW4 (0x4000). ServerA connects to SW1 ether5 and ServerB to SW4 ether3. SW1 port priorities and SW4 path costs are labelled.](./img/spanning-tree-protocol-02.webp)

This example gives Layer 2 redundancy between ServerA and ServerB. A port that connects to a device that is not a bridge and does not run (R)STP is an edge port: here, the ports to ServerA and ServerB. SW1 is the root bridge, SW2 and SW3 each have two links to it, and SW4 connects to both SW2 and SW3.

Configuration of SW1:

```ros
/interface/bridge
add name=bridge priority=0x1000
/interface/bridge/port
add bridge=bridge interface=ether1 priority=0x60
add bridge=bridge interface=ether2 priority=0x50
add bridge=bridge interface=ether3 priority=0x40
add bridge=bridge interface=ether4 priority=0x30
add bridge=bridge interface=ether5
```

Configuration of SW2:

```ros
/interface/bridge
add name=bridge priority=0x2000
/interface/bridge/port
add bridge=bridge interface=ether1
add bridge=bridge interface=ether2
add bridge=bridge interface=ether3
```

Configuration of SW3:

```ros
/interface/bridge
add name=bridge priority=0x3000
/interface/bridge/port
add bridge=bridge interface=ether1
add bridge=bridge interface=ether2
add bridge=bridge interface=ether3
```

Configuration of SW4:

```ros
/interface/bridge
add name=bridge priority=0x4000
/interface/bridge/port
add bridge=bridge interface=ether1
add bridge=bridge interface=ether2 path-cost=40000
add bridge=bridge interface=ether3
```

SW1 is the root bridge because it has the lowest bridge priority. SW2 and SW3 connect to the root bridge through `ether1` and `ether2`, and to SW4 through `ether3`. Both links of SW2 to SW1 have the same root path cost and the same upstream bridge, so the upstream port priority decides: SW1 `ether2` (`0x50`) wins over `ether1` (`0x60`), and SW2 elects `ether2` as its root port. SW3 elects `ether2` in the same way, because SW1 `ether4` has the lower priority (`0x30`). On SW4, a gigabit port has a path cost of 20,000 by default, so `path-cost=40000` makes the path through `ether2` more expensive and SW4 elects `ether1` as its root port.

When all bridges work, traffic from ServerA flows through SW1 `ether2`, SW2 and SW4 to ServerB. If SW1 fails, SW2 becomes the root bridge, because it has the next lowest priority. The port roles on each bridge:

- **Root port** - SW2 `ether2`, SW3 `ether2`, SW4 `ether1`.
- **Alternate port** - SW2 `ether1`, SW3 `ether1`, SW4 `ether2`.
- **Designated port** - SW1 `ether1`, `ether2`, `ether3`, `ether4` and `ether5`, SW2 `ether3`, SW3 `ether3`, SW4 `ether3`.

## Multiple Spanning Tree Protocol

The Multiple Spanning Tree Protocol (MSTP) keeps the topology free of loops across multiple VLANs. It also provides Layer 2 redundancy and can balance load per VLAN, because different VLANs can take different paths. MSTP works much like (R)STP, and most (R)STP concepts apply to it. Understand (R)STP before you use MSTP, and take the differences in the following sections into account when you design an MSTP network.

With (R)STP, the bridge sends BPDUs on all its ports to find loops, and it stops ports from forwarding when they cause a loop. A loop that exists only inside one VLAN can stay undetected. Some STP variants run one STP instance per VLAN (PVST), which costs a lot of CPU time. Others run a single instance for all VLANs (Common Spanning Tree, CST), which cannot balance load per VLAN or VLAN group. MSTP solves both problems with MST instances (MSTIs). Each MSTI covers a group of VLANs (the VLAN mapping) and can have its own root bridge and its own path. Group several VLANs into one instance to reduce the CPU time spent on each topology change.

:::danger
With MSTP, the bridge priority in `/interface/bridge` is the bridge priority for the Common and Internal Spanning Tree (CIST). IEEE 802.1Q requires bridge priorities in steps of 4096, and RouterOS ignores the 12 lowest bits of the bridge priority, as with STP and RSTP. An MST instance priority in `/interface/bridge/msti` accepts only values in steps of 4096 (`0x0000`, `0x1000`, `0x2000` ... `0xF000`), and RouterOS rejects other values.
:::

### MSTP regions

MSTP works in groups of bridges called regions. Each region has a regional root bridge, and the regions elect one root bridge between them. Inside a region, MSTP uses the Internal Spanning Tree (IST) to build the topology. Between regions, it uses the Common Spanning Tree (CST). MSTP combines the two into the Common and Internal Spanning Tree (CIST), which holds the topology inside a region and between regions. To the CST, a whole region looks like one virtual bridge, which is why MSTP scales well in large networks.

Bridges are in the same region only when their region configuration matches. BPDUs do not carry the VLAN mappings, which can be large: they carry a computed hash, which the bridge monitor shows as `mst-config-digest`. If a bridge receives a BPDU with a different configuration on a port, MSTP treats that port as a boundary port to another region. These parameters must match for MSTP to consider a BPDU to be from the same region:

- Region name (`region-name`).
- Region revision (`region-revision`).
- VLAN mappings to MST instance IDs (the computed hash).

You can build an MSTP network without regions, but to balance load per VLAN group, a bridge must receive BPDUs from a directly connected bridge with the same region parameters. By default the region name is empty and the region revision is 0. These are valid values, but they must match on all bridges of a region. The bridges of a region must be connected so that they can exchange BPDUs without leaving the region. For example, if a bridge with different region parameters sits between two bridges with the same region parameters, the network has three MSTP regions.

![Nine bridges in three MSTP regions of three bridges each, R1_SW1 to R3_SW3. Dashed lines mark the region borders, where the links between regions end on boundary ports.](./img/spanning-tree-protocol-03.webp)

Running all bridges in one MSTP region costs CPU time. PVST(+) creates a spanning tree instance for every VLAN ID in the network, although a network has only a few possible paths. This creates overhead and unnecessary CPU load, does not scale well, and can overload switches with less powerful CPUs. MSTP divides the network into regions: the bridges in a region exchange and process information about the VLANs of that region, and a single spanning tree instance in the background keeps the topology between regions. This approach is more efficient and scales better, so use regions in larger networks to reduce the CPU load.

In a region, you define MST instances to balance load per VLAN group and to elect the regional root bridge for each group. Each region also has a predefined instance, usually called **MSTI0**, the default MST instance. Some parameters apply only to MSTI0. When traffic passes an MSTP bridge, MSTP looks for an MST instance whose VLAN mapping contains the VLAN ID. A VLAN ID that no instance maps falls under MSTI0. RouterOS shows MSTI0 as a dynamic entry with identifier 0 in `/interface/bridge/msti`, with all VLAN IDs that no other instance maps.

:::warning
MSTP requires VLAN filtering on the bridge: RouterOS refuses `protocol-mode=mstp` on a bridge with `vlan-filtering=no`. Make sure that all required VLAN IDs are in `/interface/bridge/vlan`, otherwise the bridge does not forward the traffic, and it can look as if MSTP is misconfigured when the cause is the VLAN filtering configuration.
:::

### MSTP election process

The MSTP election has two parts: inside a region and between regions. An MSTP network always has a regional root bridge (the root bridge inside a region) and a CIST root bridge (the root bridge between regions). You need the regional root bridge to set up load balancing for VLAN groups inside a region. The CIST root decides which ports are alternate or backup ports (inactive) and which are root ports (active).

:::warning
Between regions, MSTP has no load balancing per VLAN group and no separate root port election: it blocks ports between regions in the same way as (R)STP. If the CIST blocks a port inside a region to prevent a loop between regions, the IST can still use that port to balance load per VLAN group inside the region.
:::

Parameters that elect the regional root bridge and the root ports inside a region:

- `priority` in [`/interface/bridge/msti`](./docs/cli-reference/interface/bridge/msti/): the MST instance priority, which elects the regional root bridge of the instance.
- `internal-path-cost` in [`/interface/bridge/port`](./docs/cli-reference/interface/bridge/port/): the path cost to the regional root bridge for MSTI0, used on root ports inside the region.
- `priority` in [`/interface/bridge/port/mst-override`](./docs/cli-reference/interface/bridge/port/mst-override/): the port priority for one MST instance, used on ports of the regional root bridge.
- `internal-path-cost` in `/interface/bridge/port/mst-override`: the port path cost for one MST instance, used on ports of other bridges in the region.

Parameters that elect the CIST root bridge and the CIST root ports:

- `priority` in [`/interface/bridge`](./docs/cli-reference/interface/bridge/): the CIST bridge priority, which elects the CIST root bridge.
- `priority` in `/interface/bridge/port`: the CIST port priority, used on the CIST root bridge.
- `path-cost` in `/interface/bridge/port`: the CIST port path cost, used on other bridges.

MSTP compares these parameters in the same order as (R)STP; see the (R)STP election process.

### MST instances

The `/interface/bridge/msti` menu groups VLAN IDs into MST instances, so that each VLAN group inside an MSTP region can have its own regional root bridge. An instance identifier is a number from 1 to 31, and a VLAN ID can belong to only one instance. The `vlan-mapping` setting accepts VLAN ranges and comma-separated values, for example `vlan-mapping=100-115,120`.

The regional root bridge ID of an instance shows the instance priority with the instance identifier added: the regional root of MSTI 2 with priority `0x1000` shows as `0x1002`.

### MST override

The `/interface/bridge/port/mst-override` menu sets the port priority and path cost per MST instance, which selects the path of each VLAN group inside an MSTP region. You can add an entry only when the bridge runs MSTP. RouterOS adds a dynamic entry for each bridge port and MST instance, and your own entry replaces the dynamic one for that port and instance:

- `internal-path-cost` - Path cost of the port for the instance. Set it on ports that face towards the regional root bridge. A lower path cost is preferred.
- `priority` - Port priority for the instance, from `0x00` to `0xF0` in steps of `0x10` (default `0x80`). Set it on ports of the regional root bridge, which face away from it. A lower priority is preferred.

### Check the MSTP status

Monitor the bridge to see the CIST root bridge and the regional root bridge of MSTI0. The monitor also shows `mst-config-digest`, the computed hash of the MST instance identifiers and VLAN mappings. Compare it between bridges to check that they are in the same MSTP region. The following outputs are from a bridge with three ports to another bridge in the same region. MSTI 1 maps VLAN 10, MSTI 2 maps VLAN 20, the other bridge is the CIST root and the regional root of MSTI 2, and an MST override gives `ether7` an internal path cost of 10000 for MSTI 2:

```ros
[admin@MikroTik] > /interface/bridge/monitor bridge1 once
                    state: enabled
      current-mac-address: 9A:1E:38:CE:B9:74
                bridge-id: 0x8000.9A:1E:38:CE:B9:74
              root-bridge: no
           root-bridge-id: 0x8000.3E:48:C1:4E:89:92
  regional-root-bridge-id: 0x8000.3E:48:C1:4E:89:92
           root-path-cost: 0
                root-port: ether6
               port-count: 3
    designated-port-count: 0
         topology-changes: 3
     last-topology-change: 12s
                  max-age: 20s
               hello-time: 2s
            forward-delay: 15s
        mst-config-digest: 9357ebb7a8d74dd5fef4f2bab50531aa
             fast-forward: no
```

Inside a region, `root-path-cost` shows the external path cost to the CIST root, which is 0 when the CIST root is in the same region. The MST instances and their VLAN mappings, with the dynamic MSTI0 entry:

```ros
[admin@MikroTik] > /interface/bridge/msti/print
Flags: D - DYNAMIC
Columns: BRIDGE, IDENTIFIER, PRIORITY, VLAN-MAPPING
#   BRIDGE   IDENTIFIER  PRIORITY  VLAN-MAPPING
0 D bridge1           0  0x8000    1-9
                                   11-19
                                   21-4094
1   bridge1           1  0x1000    10
2   bridge1           2  0x8000    20
```

Monitor an MST instance to see its regional root bridge and the root port of the instance:

```ros
[admin@MikroTik] > /interface/bridge/msti/monitor [find identifier=2] once
                    state: enabled
               identifier: 2
      current-mac-address: 9A:1E:38:CE:B9:74
                bridge-id: 0x8000.9A:1E:38:CE:B9:74
              root-bridge: no
  regional-root-bridge-id: 0x1002.3E:48:C1:4E:89:92
           root-path-cost: 0
                root-port: ether7
               port-count: 3
    designated-port-count: 0
         topology-changes: 1
     last-topology-change: 12s
```

The MST override entries, dynamic and configured:

```ros
[admin@MikroTik] > /interface/bridge/port/mst-override/print
Flags: D - DYNAMIC
Columns: INTERFACE, IDENTIFIER, INTERNAL-PATH-COST
#   INTERFACE  IDENTIFIER  INTERNAL-PATH-COST
0 D ether8              1
1 D ether7              1
2 D ether6              1
3 D ether8              2
4 D ether6              2
5   ether7              2               10000
```

Monitor an MST override entry to see the port role for one MST instance, which shows whether you configured root ports and alternate or backup ports as intended. For MSTI 2, `ether7` is the root port because of its lower internal path cost, and `ether6` is an alternate port:

```ros
[admin@MikroTik] > /interface/bridge/port/mst-override/monitor [find interface=ether7 identifier=2] once
                       port: ether7
                     status: in-bridge
                 identifier: 2
                    port-id: 0x80.2
                       role: root-port
                   learning: yes
                 forwarding: yes
    internal-root-path-cost: 10000
       designated-bridge-id: 0x1002.3E:48:C1:4E:89:92
   designated-internal-cost: 0
         designated-port-id: 0x80.2
  designated-remaining-hops: 20
                 tx-rx-bpdu: 11/9
        discard-transitions: 0
        forward-transitions: 1
                   tx-rx-tc: 2/2
           topology-changes: 1
       last-topology-change: 12s
```

```ros
[admin@MikroTik] > /interface/bridge/port/mst-override/monitor [find interface=ether6 identifier=2] once
                       port: ether6
                     status: in-bridge
                 identifier: 2
                    port-id: 0x80.1
                       role: alternate-port
                   learning: no
                 forwarding: no
    internal-root-path-cost: 20000
       designated-bridge-id: 0x1002.3E:48:C1:4E:89:92
   designated-internal-cost: 0
         designated-port-id: 0x80.1
  designated-remaining-hops: 20
                 tx-rx-bpdu: 11/10
        discard-transitions: 0
        forward-transitions: 0
                   tx-rx-tc: 0/4
           topology-changes: 0
```

### MSTP example

![Nine bridges in three regions: R1_1, R1_2, R1_3 (region 1), R2_1, R2_2, R2_3 (region 2) and R3_1, R3_2, R3_3 (region 3), with labelled ports ether1 to ether4. Green arrows show the path of VLAN 10 and 20, blue arrows the path of VLAN 30 and 40.](./img/spanning-tree-protocol-04.webp)

This example forwards VLAN 10 and 20 over one path and VLAN 30 and 40 over another path, and sends all other VLAN IDs over one of those paths. It uses MST instances and port path costs in a network of three regions, as the diagram shows.

Each device is named after its region (Rx) and a device number (_x). In a larger network the many links and devices can make MSTP confusing to configure; you can use [The Dude](./docs/management-tools/dude/) to design and monitor the topology.

Start by creating a bridge and adding the ports. Create it as an (R)STP bridge without VLAN filtering, so that you do not lose access to the device during the configuration.

On **R1_1**, **R1_3**, **R2_1**, **R2_3**, **R3_1** and **R3_3**:

```ros
/interface/bridge
add name=bridge protocol-mode=rstp vlan-filtering=no
/interface/bridge/port
add bridge=bridge interface=ether1
add bridge=bridge interface=ether2
add bridge=bridge interface=ether3
add bridge=bridge interface=ether4
```

On **R1_2**, **R2_2** and **R3_2**:

```ros
/interface/bridge
add name=bridge protocol-mode=rstp vlan-filtering=no
/interface/bridge/port
add bridge=bridge interface=ether1
add bridge=bridge interface=ether2
```

Add the required VLAN IDs to the bridge VLAN table. In this example, each device receives tagged traffic that it balances per VLAN group. On **R1_1**, **R1_3**, **R2_1**, **R2_3**, **R3_1** and **R3_3**:

```ros
/interface/bridge/vlan
add bridge=bridge tagged=ether1,ether2,ether3,ether4 \
    vlan-ids=10,20,30,40
```

On **R1_2**, **R2_2** and **R3_2**:

```ros
/interface/bridge/vlan
add bridge=bridge tagged=ether1,ether2 vlan-ids=10,20,30,40
```

:::warning
Add all required VLAN IDs and ports to the bridge VLAN table. Otherwise the device does not forward all the required VLANs, and you can lose access to it.
:::

Set the same region name for all bridges that belong to one MSTP region. The region revision is optional, but it must match as well. If all bridges had the same region name, they would all be in one MSTP region. This example splits the bridges into three regions of three bridges, to balance load per VLAN group and to show how regions scale. On **R1_1**, **R1_2** and **R1_3**:

```ros
/interface/bridge
set bridge region-name=R1 region-revision=1
```

On the devices of region 2 and region 3, use `region-name=R2` and `region-name=R3`.

Decide which device is the regional root for each VLAN group. In this example, the first device (_1) of each region is the regional root for VLAN 10 and 20, and the third device (_3) is the regional root for VLAN 30 and 40. Create an MST instance for each VLAN group and give it a priority. The MST instance identifier matters only inside a region; other regions can use other identifiers and map them to other VLAN groups.

On **R1_1**, **R2_1** and **R3_1**:

```ros
/interface/bridge/msti
add bridge=bridge identifier=1 priority=0x1000 vlan-mapping=10,20
add bridge=bridge identifier=2 priority=0x3000 vlan-mapping=30,40
```

On **R1_3**, **R2_3** and **R3_3**:

```ros
/interface/bridge/msti
add bridge=bridge identifier=1 priority=0x3000 vlan-mapping=10,20
add bridge=bridge identifier=2 priority=0x1000 vlan-mapping=30,40
```

On **R1_2**, **R2_2** and **R3_2**:

```ros
/interface/bridge/msti
add bridge=bridge identifier=1 priority=0x2000 vlan-mapping=10,20
add bridge=bridge identifier=2 priority=0x2000 vlan-mapping=30,40
```

Enable MSTP and VLAN filtering on **all** devices. MST override entries need a bridge that runs MSTP, so enable it before the next step:

```ros
/interface/bridge
set bridge protocol-mode=mstp vlan-filtering=yes
```

Add an MST override entry for each port and MST instance whose path should differ. For an MST instance to take another path, make the port path cost or priority on that path higher. It does not matter whether you increase or decrease the values, only that in the end one path costs more than the other.

On **R1_1**, **R2_1** and **R3_1**:

```ros
/interface/bridge/port/mst-override
add identifier=2 interface=ether1 internal-path-cost=5
add identifier=2 interface=ether2 internal-path-cost=15
```

On **R1_2**, **R2_2** and **R3_2**:

```ros
/interface/bridge/port/mst-override
add identifier=1 interface=ether1 internal-path-cost=5
add identifier=2 interface=ether2 internal-path-cost=9
```

On **R1_3**, **R2_3** and **R3_3**:

```ros
/interface/bridge/port/mst-override
add identifier=1 interface=ether1 internal-path-cost=9
add identifier=1 interface=ether2 internal-path-cost=5
```

For VLAN 10 and 20 (MSTI 1, regional root on the first device), the third device chooses between `ether1` and `ether2`. The path through `ether1` costs 9 + 5 = 14, the direct path through `ether2` costs 5, so `ether2` becomes the root port of MSTI 1 on the third device and `ether1` an alternate port. For VLAN 30 and 40 (MSTI 2, regional root on the third device), the path through `ether1` of the first device costs 5 + 9 = 14 and the direct path through `ether2` costs 15, so `ether1` becomes the root port of MSTI 2 on the first device.

Next, configure the root ports for MSTI0, which carries all VLANs that no MST instance maps, here all VLANs except 10, 20, 30 and 40. MSTI0 uses the bridge port `internal-path-cost`. This value matters only inside an MSTP region and has no effect outside it. In this example, VLANs without an instance take the same path as VLAN 30 and 40: on the third device, make the direct path to the first device more expensive than the path through the second device. With the default path cost of 20,000 for a gigabit port, the path through the second device costs 40,000.

On **R1_3**, **R2_3** and **R3_3**:

```ros
/interface/bridge/port
set [find where interface=ether2] internal-path-cost=50000
```

The MSTP regions are now configured. Check them before you configure the CIST: on the third device, `/interface/bridge/msti/monitor [find identifier=1]` shows `root-port: ether2`, and on the first device, `/interface/bridge/msti/monitor [find identifier=2]` shows `root-port: ether1`. `/interface/bridge/port/mst-override/monitor` shows the role of each port per MST instance.

Then configure the CIST, which elects the CIST root bridge and the CIST root ports. In this example, the first device of the first region is the CIST root bridge, and the other bridges get higher priorities in case of a failure:

| Device | Bridge priority |
| :-- | :-- |
| R1_1 | `0x1000` |
| R1_2 | `0x2000` |
| R1_3 | `0x3000` |
| R2_1 | `0x4000` |
| R2_2 | `0x5000` |
| R2_3 | `0x6000` |
| R3_1 | `0x7000` |
| R3_2 | `0x8000` |
| R3_3 | `0x9000` |

On **R1_1**, and on the other devices with the priority from the table:

```ros
/interface/bridge
set bridge priority=0x1000
```

Elect a root port on each bridge. In this example, the root port is the port closest to **R1_1** with the fewest hops. From here, root ports are elected in the same way as in (R)STP.

On **R3_3**:

```ros
/interface/bridge/port
set [find where interface=ether2] path-cost=30
set [find where interface=ether3] path-cost=40
set [find where interface=ether4] path-cost=20
```

On **R1_3** and **R2_3**:

```ros
/interface/bridge/port
set [find where interface=ether2] path-cost=20
set [find where interface=ether3] path-cost=30
```

On **R1_2**:

```ros
/interface/bridge/port
set [find where interface=ether1] path-cost=30
```

`/interface/bridge/monitor bridge` on every device now shows `root-bridge-id` with priority `0x1000` and the MAC address of R1_1.

All bridge, port, MST instance and MST override properties are described in the [`/interface/bridge`](./docs/cli-reference/interface/bridge/) CLI reference.
