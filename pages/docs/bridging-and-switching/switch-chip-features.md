# Switch Chip Features

> Switch chip features of MikroTik devices without a Marvell Prestera switch: which chip each device has, port switching, mirroring, the switch VLAN, host and rule tables, port isolation, CPU flow control, statistics...

# Switch Chip Features

MikroTik devices use several types of switch chips, and each type has a different set of features. This page covers the switch chips of devices without a Marvell Prestera switch.

:::info
Cloud Router Switch (CRS) series devices have advanced switch chips that support a wide range of features. For devices with a Marvell Prestera switch chip (for example, CRS3xx), see [Marvell Prestera switch chip features](./docs/bridging-and-switching/marvell-prestera-switch-chip-features/). For the switch chips of CRS1xx and CRS2xx series devices, see [CRS1xx/CRS2xx series switches](./docs/bridging-and-switching/user-guides/crs1xx-2xx-series-switches-examples/).
:::

| Switch chip | Port switching | Port mirroring | TX limit¹ | RX limit¹ | Host table | VLAN table² | Rule table |
| :-- | :--: | :--: | :--: | :--: | :--: | :--: | :--: |
| 88E6393X | ✓ | ✓ | ✓ | ✓ | up to 16K | up to 4K | up to 256 rules |
| 88E6191X, 88E6190 | ✓ | ✓ | ✓ | ✓ | up to 16K | up to 4K | ✗ |
| MT7621, MT7531, RTL8367 | ✓ | ✓ | ✓ | ✓ | up to 2K | up to 4K | ✗ |
| EN7523 | ✓ | ✓ | ✓ | ✓ | up to 1K | up to 4K | ✗ |
| QCA8337, Atheros8327 | ✓ | ✓ | ✓ | ✓ | up to 2K | up to 4K | up to 92 rules |
| Atheros8316 | ✓ | ✓ | ✓ | ✗ | up to 2K | up to 4K | up to 32 rules |
| Atheros8227 | ✓ | ✓ | ✓ | ✗ | up to 1K | up to 4K | ✗ |
| Atheros7240 | ✓ | ✓ | ✓ | ✗ | up to 2K | 16 | ✗ |
| ICPlus175D | ✓ | ✓ | ✗ | ✗ | up to 2K | ✗ | ✗ |
| IPQ-PPE | ✓ | ✗ | ✗ | ✗ | up to 2K | ✗ | ✗ |
| PIPE 98PX1012 | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| QCA8386 | ✓ | ✓ | ✗ | ✗ | up to 2K | in bridge² | up to 96 rules |

1. On the RTL8367, 88E6393X, 88E6191X, 88E6190, MT7621, MT7531 and EN7523 switch chips, set the TX and RX rate limits with the [`egress-rate`](./docs/cli-reference/interface/ethernet/switch/port/#egress-rate) and [`ingress-rate`](./docs/cli-reference/interface/ethernet/switch/port/#ingress-rate) properties in `/interface/ethernet/switch/port`. On the QCA8337, Atheros8327, Atheros8316, Atheros8227 and Atheros7240 switch chips, set them with the `bandwidth` property in `/interface/ethernet`, see the [Ethernet manual](./docs/wired-connections/ethernet/).
2. On the 88E6393X, 88E6191X, 88E6190, MT7621, MT7531, EN7523, RTL8367 and QCA8386 switch chips, the VLAN table is configured through [bridge VLAN filtering with hardware offloading](./docs/bridging-and-switching/#bridge-vlan-filtering) in `/interface/bridge`. Other switch chips with a VLAN table use `/interface/ethernet/switch/vlan`, see [VLAN table](./docs/bridging-and-switching/switch-chip-features/#vlan-table).

| RouterBoard | Switch-chip description |
| :-- | :-- |
| **MA53UG+HbeH (hAP be³ Media)** | QCA8386 (ether2-ether5) |
| **C52iG-5HaxD2HaxD-TC (hAP ax²), C53UiG+5HPaxD2HPaxD (hAP ax³), Chateau ax series** | IPQ-PPE (ether1-ether5) |
| **cAPGi-5HaxD2HaxD (cAP ax)** | IPQ-PPE (ether1-ether2) |
| **L009 series** | 88E6190 (ether2-ether8, sfp1) |
| **RB5009 series** | 88E6393X (ether1-ether8, sfp-sfpplus1) |
| **CCR2004-16G-2S+** | 88E6191X (ether1-ether8); 88E6191X (ether9-ether16); |
| **RB4011iGS+** | RTL8367 (ether1-ether5); RTL8367 (ether6-ether10); |
| **RB1100AHx4** | RTL8367 (ether1-ether5); RTL8367 (ether6-ether10); RTL8367 (ether11-ether13) |
| **L41G-2axD (hAP ax lite)** | MT7531 (ether1-ether4) |
| **RB750Gr3 (hEX), RB760iGS (hEX S)** | MT7621 (ether1-ether5) |
| **E50UG (hEX Refresh)** | EN7523 (ether2-ether5) |
| **RBM33G** | MT7621 (ether1-ether3) |
| **RB3011 series** | QCA8337 (ether1-ether5); QCA8337 (ether6-ether10) |
| **RB OmniTik ac series** | QCA8337 (ether1-ether5) |
| **RBwsAP-5Hac2nD (wsAP ac lite)** | Atheros8227 (ether1-ether3) |
| **RB941-2nD (hAP lite)** | Atheros8227 (ether1-ether4) |
| **RB951Ui-2nD (hAP); RB952Ui-5ac2nD (hAP ac lite); RB750r2 (hEX lite); RB750UPr2 (hEX PoE lite); RB750P-PBr2 (PowerBox); RB750P r2; RBOmniTikU-5HnDr2 (OmniTIK 5); RBOmniTikUPA-5HnDr2 (OmniTIK 5 PoE)** | Atheros8227 (ether1-ether5) |
| **RB750Gr2 (hEX); RB962UiGS-5HacT2HnT (hAP ac); RB960PGS (hEX PoE); RB960PGS-PB (PowerBox Pro)** | QCA8337 (ether1-ether5) |
| **RB953GS** | Atheros8327 (ether1-ether3+sfp1) |
| **RB850Gx2** | Atheros8327 (ether1-ether5) with ether1 optional |
| **RB2011 series** | Atheros8327 (ether1-ether5+sfp1); Atheros8227 (ether6-ether10) |
| **RB750GL; RB751G-2HnD; RB951G-2HnD; RBD52G-5HacD2HnD (hAP ac²), RBD53iG-5HacD2HnD (hAP ac³), RBD53GR-5HacD2HnD&R11e-LTE6 (hAP ac³ LTE6 kit), RBD53G-5HacD2HnD-TC&EG12-EA (Chateau LTE12)** | Atheros8327 (ether1-ether5) |
| **RBcAPGi-5acD2nD (cAP ac), RBwAPGR-5HacD2HnD (wAP R ac and wAP ac LTE series), RBwAPG-5HacD2HnD (wAP ac), RBD25G-5HPacQD2HPnD (Audience), RBD25GR-5HPacQD2HPnD&R11e-LTE6 (Audience LTE6 kit),** | Atheros8327 (ether1-ether2) |
| **RBD22UGS-5HPacD2HnD (mANTBox 52 15s)** | Atheros8327 (ether1-sfp1) |
| **RB1100AH** | Atheros8327 (ether1-ether5); Atheros8327 (ether6-ether10) |
| **RB1100AHx2** | Atheros8327 (ether1-ether5); Atheros8327 (ether6-ether10) |
| **CCR1009-8G-1S-1S+; CCR1009-8G-1S** | Atheros8327 (ether1-ether4) |
| **RB493G** | Atheros8316 (ether1+ether6-ether9); Atheros8316 (ether2-ether5) |
| **RB435G** | Atheros8316 (ether1-ether3) with ether1 optional |
| **RB450G** | Atheros8316 (ether1-ether5) with ether1 optional |
| **RB450Gx4** | Atheros8327 (ether1-ether5) |
| **RB433GL** | Atheros8327 (ether1-ether3) |
| **RB750G** | Atheros8316 (ether1-ether5) |
| **RB1200** | Atheros8316 (ether1-ether5) |
| **RB1100** | Atheros8316 (ether1-ether5); Atheros8316 (ether6-ether10) |
| **DISC Lite5** | Atheros8227 (ether1) |
| **RBmAP2nD** | Atheros8227 (ether1-ether2) |
| **RBmAP2n** | Atheros7240 (ether1-ether2) |
| **RB750** | Atheros7240 (ether2-ether5) |
| **RB750UP** | Atheros7240 (ether2-ether5) |
| **RB751U-2HnD** | Atheros7240 (ether2-ether5) |
| **RB951-2n** | Atheros7240 (ether2-ether5) |
| **RB951Ui-2HnD** | Atheros8227 (ether1-ether5) |
| **RB433 series** | ICPlus175D (ether2-ether3); older models had ICPlus175C |
| **RB450** | ICPlus175D (ether2-ether5); older models had ICPlus175C |
| **RB493 series** | ICPlus178C (ether2-ether9) |
| **RB816** | ICPlus178C (ether1-ether16) |

The switch configuration is in the `/interface/ethernet/switch` menu. It lists all switch chips of the device and holds the submenus for ports, rules, VLANs, hosts and port isolation:

```ros
[admin@MikroTik] > /interface/ethernet/switch/print 
Flags: I - invalid 
 #   NAME         TYPE             MIRROR-SOURCE       MIRROR-TARGET       SWITCH-ALL-PORTS
 0   switch1      Atheros-8327     none                none               
 1   switch2      Atheros-8227     none                none               
```

The available settings depend on the switch chip type. All properties are described in the CLI reference: [`/interface/ethernet/switch`](./docs/cli-reference/interface/ethernet/switch/), [`port`](./docs/cli-reference/interface/ethernet/switch/port/), [`vlan`](./docs/cli-reference/interface/ethernet/switch/vlan/), [`host`](./docs/cli-reference/interface/ethernet/switch/host/), [`rule`](./docs/cli-reference/interface/ethernet/switch/rule/) and [`port-isolation`](./docs/cli-reference/interface/ethernet/switch/port-isolation/).

## Features

### Port switching

:::warning
Port switching is configured with a bridge that has hardware offloading. To set it up, see [Bridge hardware offloading](./docs/bridging-and-switching/#bridge-hardware-offloading).
:::

#### Switch all ports

On RB450G, RB435G and RB850Gx2 devices, ether1 can be removed from or added to the switch group with the [`switch-all-ports`](./docs/cli-reference/interface/ethernet/switch/#switch-all-ports) property in `/interface/ethernet/switch`. By default, ether1 is part of the switch group. When it is removed, ether1 works as a stand-alone Ethernet port: it gets more throughput to other ports in bridged and routed mode, but cannot be switched.

![WinBox switch window with the switch-all-ports setting](./img/switch-chip-features-01.webp)

### Port mirroring

Port mirroring lets the switch copy all traffic that goes in and out of one port ([`mirror-source`](./docs/cli-reference/interface/ethernet/switch/#mirror-source)) and send the copies out of another port ([`mirror-target`](./docs/cli-reference/interface/ethernet/switch/#mirror-target)). Use it to set up a "tap" device that receives all traffic of a specific port. The `mirror-source` and `mirror-target` ports have to belong to the same switch chip; the `/interface/ethernet` menu shows which port belongs to which switch. Set `mirror-target=cpu` to send the mirrored packets to the CPU port of the switch chip. Port mirroring works independently of the switch groups.

Other sources of mirrored packets are the `mirror` action of [switch rules](./docs/bridging-and-switching/switch-chip-features/#rule-table) and of [static host entries](./docs/bridging-and-switching/switch-chip-features/#host-table): both send a copy of the matched packets to `mirror-target`. On the 88E6393X switch chip, a rule can send the copies to several ports with [`mirror-ports`](./docs/cli-reference/interface/ethernet/switch/rule/#mirror-ports).

The 88E6393X, 88E6191X and 88E6190 switch chips mirror per port: set [`mirror-ingress`](./docs/cli-reference/interface/ethernet/switch/port/#mirror-ingress) and [`mirror-egress`](./docs/cli-reference/interface/ethernet/switch/port/#mirror-egress) on the source ports, and select the targets with `mirror-ingress-target` in `/interface/ethernet/switch/port` and `mirror-egress-target` in `/interface/ethernet/switch`.

Mirror ingress and egress traffic of ether2 to ether3:

```ros
/interface/ethernet/switch
set switch1 mirror-source=ether2 mirror-target=ether3
```

:::danger
On a device with two or more switch chips, do not set `mirror-target=cpu` on both switch chips while their `mirror-source` Ethernet ports are in the same bridge. This creates a loop, which can make the device inaccessible.
:::

### Port settings

On switch chips with a [VLAN table](./docs/bridging-and-switching/switch-chip-features/#vlan-table) in `/interface/ethernet/switch/vlan`, the `/interface/ethernet/switch/port` menu has the VLAN switching and filtering settings of each port. Check the switch chip table at the top of this page to see whether your device has a VLAN table.

- [`vlan-mode`](./docs/cli-reference/interface/ethernet/switch/port/#vlan-mode) selects how ingress traffic is checked against the VLAN table: `disabled`, `fallback`, `check` or `secure`.
- [`vlan-header`](./docs/cli-reference/interface/ethernet/switch/port/#vlan-header) selects what happens to the VLAN tag of egress traffic: `leave-as-is` for hybrid ports, `always-strip` for access ports, `add-if-missing` for trunk ports.
- [`default-vlan-id`](./docs/cli-reference/interface/ethernet/switch/port/#default-vlan-id) sets the VLAN ID that is added to untagged ingress traffic.

:::danger
Ingress traffic is traffic that is sent **in** a port, the **ingress port**. Egress traffic is traffic that is sent **out** of a port, the **egress port**. To set up VLAN filtering properly, tell the two apart: some properties apply only to ingress traffic, others only to egress traffic.
:::

:::warning
On **QCA8337** and **Atheros8327** switch chips, use the default `vlan-header=leave-as-is`. The switch chip determines which ports are access ports from the `default-vlan-id` property. Use `default-vlan-id` only on access and hybrid ports, to select the VLAN of their untagged ingress traffic.
:::

### VLAN table

The VLAN table holds forwarding rules for packets with a specific 802.1Q tag. These rules have a higher priority than the switch groups configured with [bridge hardware offloading](./docs/bridging-and-switching/#bridge-hardware-offloading). Each entry maps a VLAN ID to a group of one or more ports, and packets with that VLAN tag leave the switch chip only through those ports. The [`vlan-mode`](./docs/cli-reference/interface/ethernet/switch/port/#vlan-mode) property of each switch port controls how the switch applies the table.

VLAN ID based forwarding uses the MAC addresses that are learned dynamically or added manually in the host table. The QCA8337 and Atheros8327 switch chips also support independent VLAN learning (IVL), which learns MAC addresses per VLAN ID, so the same MAC address can be used in several VLANs. Select IVL or shared VLAN learning per entry with [`independent-learning`](./docs/cli-reference/interface/ethernet/switch/vlan/#independent-learning).

Packets without a VLAN tag are handled as if they had a VLAN tag with the `default-vlan-id` of the port. With `vlan-mode=check` or `vlan-mode=secure`, add a VLAN table entry with the same VLAN ID as `default-vlan-id` to forward packets without a VLAN tag.

The [`/interface/ethernet/switch/vlan`](./docs/cli-reference/interface/ethernet/switch/vlan/) menu describes the properties of the entries.

:::warning
Devices with **MT7621**, **MT7531**, **EN7523**, **RTL8367**, **88E6393X**, **88E6191X**, **88E6190** and **QCA8386** switch chips support [hardware-offloaded VLAN filtering](./docs/bridging-and-switching/#bridge-vlan-filtering). VLAN-related configuration in the `/interface/ethernet/switch` menu is not available on them.
:::

#### VLAN forwarding

Use `vlan-mode`, `vlan-header` and the VLAN table together to configure VLAN tagging, untagging and filtering. Each combination gives a different result. The tables below show what an egress port sends out when an ingress port receives certain traffic, for each `vlan-mode`.

Legend:

- **L** - `vlan-header` is set to `leave-as-is`
- **S** - `vlan-header` is set to `always-strip`
- **A** - `vlan-header` is set to `add-if-missing`
- **U** - Untagged traffic is sent out
- **T** - Tagged traffic is sent out, the tag was already present on the ingress port
- **TA** - Tagged traffic is sent out, the tag was added on the ingress port
- **DI** - Traffic is dropped on the ingress port because of the mode selected in `vlan-mode`
- **DE** - Traffic is dropped on the egress port because the egress port was not found in the VLAN table
- **VID match** - The VLAN ID from the VLAN tag of ingress traffic is present in the VLAN table
- **Port match** - The ingress port is present in the VLAN table for the VLAN ID

|  |  |  |  |  |  |  |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| *VLAN Mode = disabled* | Egress port is not present in VLAN Table |  |  | Egress port is present in VLAN Table |  |  |
|  | L | S | A | L | S | A |
| Untagged traffic | U | U | TA | U | U | TA |
| Tagged traffic; no VID match | T | U | T |  |  |  |
| Tagged traffic; VID match; no Port match | T | U | T | T | U | T |
| Tagged traffic; VID match; Port match | T | U | T | T | U | T |

|  |  |  |  |  |  |  |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| *VLAN Mode = fallback* | Egress port is not present in VLAN Table |  |  | Egress port is present in VLAN Table |  |  |
|  | L | S | A | L | S | A |
| Untagged traffic | U | U | TA | U | U | TA |
| Tagged traffic; no VID match | T | U | T |  |  |  |
| Tagged traffic; VID match; no Port match | DE | DE | DE | T | U | T |
| Tagged traffic; VID match; Port match | DE | DE | DE | T | U | T |

|  |  |  |  |  |  |  |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| *VLAN Mode = check* | Egress port is not present in VLAN Table |  |  | Egress port is present in VLAN Table |  |  |
|  | L | S | A | L | S | A |
| Untagged traffic |  |  |  |  |  |  |
| Tagged traffic; no VID match | DI | DI | DI |  |  |  |
| Tagged traffic; VID match; no Port match | DE | DE | DE | T | U | T |
| Tagged traffic; VID match; Port match | DE | DE | DE | T | U | T |

|  |  |  |  |  |  |  |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| *VLAN Mode = secure* | Egress port is not present in VLAN Table |  |  | Egress port is present in VLAN Table |  |  |
|  | L | S | A | L | S | A |
| Untagged traffic |  |  |  |  |  |  |
| Tagged traffic; no VID match | DI | DI | DI |  |  |  |
| Tagged traffic; VID match; no Port match | DI | DI | DI | DI | DI | DI |
| Tagged traffic; VID match; Port match | DE | DE | DE | T | U | T |

:::warning
The tables above are meant for advanced configurations and to double-check your understanding of how each VLAN-related property affects packets.
:::

### Host table

The host table is the internal MAC address to port mapping of the switch chip. It holds dynamic and static entries.

The switch chip adds dynamic entries itself. This is called learning: when the switch chip receives a packet on a port, it adds the source MAC address of the packet and the port to the host table. When a packet with that destination MAC address arrives, the switch knows which port to forward it to. If the destination MAC address is not in the host table (unknown unicast traffic), the switch forwards the packet to all ports in the group. Dynamic entries time out after about 5 minutes. Learning works only on ports that are part of a switch group, so there are no dynamic entries until port switching is set up.

Static entries take over dynamic entries with the same MAC address. Because port switching is configured with a hardware-offloaded bridge, a static entry created in one table (the bridge host table or the switch host table) appears as a dynamic entry in the other. A static entry in the switch host table (`/interface/ethernet/switch/host`) can also copy, redirect, drop or mirror matching frames, see [`/interface/ethernet/switch/host`](./docs/cli-reference/interface/ethernet/switch/host/).

:::warning
Every switch chip can store a limited number of MAC addresses, see the host table size in the switch chip table at the top of this page. Switch chips handle a full host table in different ways, and the behavior cannot be configured:

- QCA8337 and Atheros8327 remove older entries to make room for newer MAC addresses.
- Atheros8316, Atheros8227, Atheros7240, ICPlus175D and RTL8367 ignore new MAC addresses and remove entries only after they time out.
- MT7621, MT7531 and EN7523 combine the two: they renew a limited number of entries and keep the rest until they time out.

:::

:::warning
On Atheros8316, Atheros8227 and Atheros7240 switch chips, the switch CPU port always takes part in host learning when at least one hardware-offloaded bridge port of the switch group is active. The switch CPU port then learns MAC addresses from interfaces without hardware offloading. This can cause packet loss when one bridge holds ports with and without hardware offloading. Packet loss can also happen when the same MAC address is used twice in the switch group, even if the hosts are in different logical networks. Use hardware offloading only when all bridge ports can use it, or disable it on all switch ports when one or more bridge ports cannot use it.
:::

:::note
The **QCA8337** and **Atheros8327** switch chips add the reserved multicast MAC addresses (01:80:C2:00:00:0x) to the host table automatically when a hardware-offloaded bridge has `forward-reserved-addresses=no` and `protocol-mode` set to `stp` or `rstp`. 802.1Q compatible bridges do not forward these addresses, and they are essential for R/STP to work. Because the host table has limited space, the switch adds these MAC addresses for VLAN 1 only.
:::

:::info
To make sure packets to these destination MAC addresses are handled correctly:

- Set switch ports to default VLAN 1 (`default-vlan-id=auto` or `default-vlan-id=1`).
- If VLAN 1 is configured in the VLAN table, it must use independent VLAN learning (`independent-learning=yes`).

:::

### Rule table

The rule table filters, forwards and tags packets at wire speed, based on fields of the L2, L3 and L4 protocol headers. The `/interface/ethernet/switch/rule` menu holds an ordered list of rules, like `/ip/firewall/filter`: the switch checks the rules for each packet until one matches. If several rules can match, only the first one acts. A rule without action parameters accepts the packet.

Each rule has conditions and actions:

- Conditions match the ingress ports, MAC addresses, MAC protocol, VLAN ID and priority, IPv4 or IPv6 addresses, IP protocol, ports, DSCP and the IPv6 flow label and traffic class.
- Actions copy the packet to the CPU (`copy-to-cpu`), redirect it to the CPU (`redirect-to-cpu`), mirror it (`mirror`), send it to other ports or drop it (`new-dst-ports`), change its VLAN ID or priority (`new-vlan-id`, `new-vlan-priority`) or limit its rate (`rate`).

Some conditions and actions are available only on certain switch chips. The [`/interface/ethernet/switch/rule`](./docs/cli-reference/interface/ethernet/switch/rule/) menu lists every property and the switch chips that support it.

:::warning
IPv4 and IPv6 specific conditions cannot be used in the same rule.
:::

:::warning
The rule table is processed entirely in the switch chip, so the number of rules is limited. Depending on the conditions the rules use (MAC layer, IP layer, IPv6, L4 layer), the number of active rules varies from 8 to 32 on the Atheros8316 switch chip, from 8 to 92 on the Atheros8327 and QCA8337 switch chips and from 42 to 256 on the 88E6393X switch chip. After changing the rule set, run `/interface/ethernet/switch/rule/print` and check that no rules at the end of the list are invalid. Invalid rules did not fit into the switch chip.
:::

### Port isolation

Port isolation divides a network into parts, for example to make sure that certain devices cannot reach other devices. It works by limiting the switch ports that a port can forward to, with the [`forwarding-override`](./docs/cli-reference/interface/ethernet/switch/port-isolation/#forwarding-override) property in `/interface/ethernet/switch/port-isolation`. Separate several ports with commas. Port isolation works only between ports of the same switch chip, and all switch chips support it.

:::info
(R/M)STP works properly only in private VLAN setups. It does not work properly with several isolated switch groups, because the switch groups might not receive BPDUs and then fail to detect network loops.
:::

:::warning
The `forwarding-override` property affects ingress traffic only. Switch ports without `forwarding-override` can send packets to all switch ports.
:::

:::warning
Switch chips with a VLAN table (**QCA8337**, **Atheros8327**, **Atheros8316**, **Atheros8227** and **Atheros7240**) can override the port isolation configuration when VLAN lookup is enabled on the switch port (`vlan-mode` set to `fallback`, `check` or `secure`). To isolate ports in the same VLAN as well, add a switch rule with the `new-dst-ports` property. Devices without switch rule support cannot work around this limitation.
:::

#### Private VLAN

In some setups, all traffic must go to an uplink port while all other ports are isolated from each other. This is called a **private VLAN** configuration. The **switch** forwards all Ethernet frames directly to the uplink port, and the **router** filters unwanted packets and limits access between the devices behind the switch ports.

![Private VLAN: a switch forwards the traffic of each isolated port to the uplink port, which connects to a router](./img/switch-chip-features-02.webp)

First, switch all required ports:

```ros
/interface/bridge
add name=bridge1
/interface/bridge/port
add interface=sfp1 bridge=bridge1 hw=yes
add interface=ether1 bridge=bridge1 hw=yes
add interface=ether2 bridge=bridge1 hw=yes
add interface=ether3 bridge=bridge1 hw=yes
```

:::warning
By default, the bridge interface has `protocol-mode` set to `rstp`. On some devices, this disables hardware offloading, because their switch chip does not support it. See the supported features in [Bridge hardware offloading](./docs/bridging-and-switching/#bridge-hardware-offloading).
:::

Then override the egress port of each switch port that must be isolated (all ports except the uplink port):

```ros
/interface/ethernet/switch/port-isolation
set ether1 forwarding-override=sfp1
set ether2 forwarding-override=sfp1
set ether3 forwarding-override=sfp1
```

:::warning
A switch chip can have several uplink ports. To use them, list the interfaces in `forwarding-override`, separated by commas.
:::

Instead of listing switch ports, `forwarding-override` can refer to interface lists. Ports from all named interface lists are combined with the explicitly listed ports, and the resulting set is shown in the read-only `current-forwarding-override` property. Interface lists only add ports, excluding a port from the resolved set is not possible.

#### Isolated switch groups

In some setups, a group of devices must be isolated from other groups, for example to run several networks on one switch. With port isolation, switch ports can communicate only through a set of switch ports. In this example, devices on **ether1-ether3** can communicate only with devices on **ether1-ether3**, and devices on **ether4-ether5** only with devices on **ether4-ether5**. **ether1-ether3** cannot communicate with **ether4-ether5**.

:::warning
Port isolation is only available between ports that are members of the same switch.
:::

![Isolated switch groups: ports of group A and ports of group B on one switch cannot reach each other](./img/switch-chip-features-03.webp)

First, switch all ports:

```ros
/interface/bridge
add name=bridge1
/interface/bridge/port
add bridge=bridge1 interface=ether1 hw=yes
add bridge=bridge1 interface=ether2 hw=yes
add bridge=bridge1 interface=ether3 hw=yes
add bridge=bridge1 interface=ether4 hw=yes
add bridge=bridge1 interface=ether5 hw=yes
```

:::warning
By default, the bridge interface has `protocol-mode` set to `rstp`. On some devices, this disables hardware offloading, because their switch chip does not support it. See the supported features in [Bridge hardware offloading](./docs/bridging-and-switching/#bridge-hardware-offloading).
:::

Then set `forwarding-override` on each port to the other ports of its isolated switch group (without the port itself). Create the isolated switch group for the **A** devices:

```ros
/interface/ethernet/switch/port-isolation
set ether1 forwarding-override=ether2,ether3
set ether2 forwarding-override=ether1,ether3
set ether3 forwarding-override=ether1,ether2
```

Create the isolated switch group for the **B** devices:

```ros
/interface/ethernet/switch/port-isolation
set ether4 forwarding-override=ether5
set ether5 forwarding-override=ether4
```

### CPU flow control

Every switch chip has a special port called **switchX-cpu**, the CPU port of the switch chip. It forwards traffic from the switch chip to the CPU and is required for management traffic and routing features. By default, the switch chip makes sure that the CPU port is not congested: when the link capacity is exceeded, it sends out pause frames. This feature is called **CPU flow control**. Without it, packets that are crucial for routing or management can be dropped.

On devices with the QCA8337, Atheros8227, Atheros8327, Atheros7240, Atheros8316, 88E6191X and 88E6393X switch chips, CPU flow control can be disabled with the [`cpu-flow-control`](./docs/cli-reference/interface/ethernet/switch/#cpu-flow-control) property. Other switch chips always use it. To disable CPU flow control:

```ros
/interface/ethernet/switch/set switch1 cpu-flow-control=no
```

On switch chips with hardware QoS support, traffic sent toward the CPU also gets priority treatment inside the switch: high-priority control packets (for example, BPDUs) are served by the CPU high-priority queue before regular traffic, so a data packet storm toward the CPU cannot block them. For details, see [To CPU QoS](./docs/bridging-and-switching/quality-of-service/#to-cpu-qos).

### Statistics

Some switch chips report statistics. Use them to see how many packets the switch chip sends to the CPU, and to monitor CPU flow control. An example of switch chip statistics:

```ros
[admin@MikroTik] > /interface/ethernet/switch/print stats

                      name:      switch1
            driver-rx-byte:  221 369 701
          driver-rx-packet:    1 802 975
            driver-tx-byte:   42 621 969
          driver-tx-packet:      310 485
                  rx-bytes:  414 588 529
                 rx-packet:    2 851 236
              rx-too-short:            0
               rx-too-long:            0
              rx-broadcast:    1 040 309
                  rx-pause:            0
              rx-multicast:      486 321
              rx-fcs-error:            0
            rx-align-error:            0
               rx-fragment:            0
                rx-control:            0
             rx-unknown-op:            0
           rx-length-error:            0
             rx-code-error:            0
          rx-carrier-error:            0
                 rx-jabber:            0
                   rx-drop:            0
                  tx-bytes:   44 071 621
                 tx-packet:      312 597
              tx-too-short:            0
               tx-too-long:        8 397
              tx-broadcast:        2 518
                  tx-pause:        2 112
              tx-multicast:        7 142
    tx-excessive-collision:            0
     tx-multiple-collision:            0
       tx-single-collision:            0
     tx-excessive-deferred:            0
               tx-deferred:            0
         tx-late-collision:            0
        tx-total-collision:            0
                   tx-drop:            0
                 tx-jabber:            0
              tx-fcs-error:            0
                tx-control:        2 112
               tx-fragment:            0
                  tx-rx-64:        6 646
              tx-rx-65-127:    1 509 891
             tx-rx-128-255:    1 458 299
             tx-rx-256-511:      178 975
            tx-rx-512-1023:          953
           tx-rx-1024-1518:          672
            tx-rx-1519-max:            0
```

On some devices, several CPU cores connect to the switch chip through separate data lanes. These devices report which data lane carried a packet between the CPU port and the switch chip: each counter has one line per data lane, the first line for the first data lane, the second line for the second data lane, and so on. An example of switch chip statistics on a device with several data lanes between the CPU and the switch chip:

```ros
[admin@MikroTik] > /interface/ethernet/switch/print stats
                  name:      switch1
        driver-rx-byte:  226 411 248
                                   0
      driver-rx-packet:    1 854 971
                                   0
        driver-tx-byte:   45 988 067
                                   0
      driver-tx-packet:      345 282
                                   0
              rx-bytes:  233 636 763
                                   0
             rx-packet:    1 855 018
                                   0
          rx-too-short:            0
                                   0
           rx-too-long:            0
                                   0
              rx-pause:            0
                                   0
          rx-fcs-error:            0
                                   0
           rx-overflow:            0
                                   0
              tx-bytes:   47 433 203
                                   0
             tx-packet:      345 282
                                   0
    tx-total-collision:            0
                                   0
```

## Setup examples

:::info
When using `vlan-mode=secure`, add all needed interfaces to the VLAN table. For routing functions on the same device to work through ports with `vlan-mode=secure`, allow access to the CPU from those ports by adding the switchX-cpu interface to the VLAN table. See the examples in [Management access configuration](./docs/bridging-and-switching/switch-chip-features/#management-access-configuration).
:::

:::note
The switch chip and the CPU can work together in a switch-router setup, where the device is a switch and a router at the same time. See the configuration example in [Inter-VLAN routing](./docs/bridging-and-switching/switch-chip-features/#inter-vlan-routing).
:::

:::warning
Allowing access to the CPU from a port gives that port access to the router or switch itself, which is not always wanted. When access to the CPU is allowed from a certain VLAN ID and port, secure the device with firewall filter rules that allow only certain services.
:::

:::warning
Devices with **MT7621**, **MT7531**, **EN7523**, **RTL8367**, **88E6393X**, **88E6191X**, **88E6190** and **QCA8386** switch chips support [hardware-offloaded VLAN filtering](./docs/bridging-and-switching/#bridge-vlan-filtering). VLAN-related configuration in the `/interface/ethernet/switch` menu is not available on them.
:::

:::warning
For VLAN-related conditions and actions of switch rules to work on the **88E6393X** switch chip, enable `vlan-filtering` on the bridge interface and make sure that hardware offloading is enabled on the ports. Otherwise, these parameters have no effect.
:::

### VLAN example 1 (trunk and access ports)

Devices with Atheros switch chips can be used for 802.1Q trunking. The **QCA8337**, **Atheros8316**, **Atheros8327**, **Atheros8227** and **Atheros7240** switch chips support it. In this example, **ether3**, **ether4** and **ether5** are access ports, and **ether2** is a trunk port. The VLAN IDs of the access ports are: ether3 - 200, ether4 - 300, ether5 - 400.

![Trunk and access ports: ether2 carries VLANs 200, 300 and 400 tagged, ether3, ether4 and ether5 carry one VLAN each untagged](./img/switch-chip-features-04.webp)

Switch the required ports together:

```ros
/interface/bridge
add name=bridge1
/interface/bridge/port
add bridge=bridge1 interface=ether2 hw=yes
add bridge=bridge1 interface=ether3 hw=yes
add bridge=bridge1 interface=ether4 hw=yes
add bridge=bridge1 interface=ether5 hw=yes
```

:::warning
By default, the bridge interface has `protocol-mode` set to `rstp`. On some devices, this disables hardware offloading, because their switch chip does not support it. See the supported features in [Bridge hardware offloading](./docs/bridging-and-switching/#bridge-hardware-offloading).
:::

Add VLAN table entries to allow frames with specific VLAN IDs between ports:

```ros
/interface/ethernet/switch/vlan
add ports=ether2,ether3 switch=switch1 vlan-id=200
add ports=ether2,ether4 switch=switch1 vlan-id=300
add ports=ether2,ether5 switch=switch1 vlan-id=400
```

Set `vlan-mode` and `vlan-header` on each port, and `default-vlan-id` on each access port:

```ros
/interface/ethernet/switch/port
set ether2 vlan-mode=secure vlan-header=add-if-missing
set ether3 vlan-mode=secure vlan-header=always-strip default-vlan-id=200
set ether4 vlan-mode=secure vlan-header=always-strip default-vlan-id=300
set ether5 vlan-mode=secure vlan-header=always-strip default-vlan-id=400
```

- `vlan-mode=secure` makes the switch use the VLAN table strictly.
- `vlan-header=always-strip` on access ports removes the VLAN header from frames that leave the switch chip.
- `vlan-header=add-if-missing` on the trunk port adds a VLAN header to untagged frames.
- `default-vlan-id` selects the VLAN ID that is added to untagged ingress traffic of the access port.

:::warning
On **QCA8337** and **Atheros8327** switch chips, use the default `vlan-header=leave-as-is`. The switch chip determines which ports are access ports from the `default-vlan-id` property. Use `default-vlan-id` only on access and hybrid ports, to select the VLAN of their untagged ingress traffic.
:::

### VLAN example 2 (trunk and hybrid ports)

Hybrid ports forward both tagged and untagged traffic. Only some Gigabit switch chips support this configuration (**QCA8337**, **Atheros8327**).

![Trunk and hybrid ports: ether2 carries VLANs 200, 300 and 400 tagged, ether3, ether4 and ether5 carry one VLAN untagged and the others tagged](./img/switch-chip-features-05.webp)

Switch the required ports together:

```ros
/interface/bridge
add name=bridge1
/interface/bridge/port
add bridge=bridge1 interface=ether2 hw=yes
add bridge=bridge1 interface=ether3 hw=yes
add bridge=bridge1 interface=ether4 hw=yes
add bridge=bridge1 interface=ether5 hw=yes
```

:::warning
By default, the bridge interface has `protocol-mode` set to `rstp`. On some devices, this disables hardware offloading, because their switch chip does not support it. See the supported features in [Bridge hardware offloading](./docs/bridging-and-switching/#bridge-hardware-offloading).
:::

Add VLAN table entries to allow frames with specific VLAN IDs between ports:

```ros
/interface/ethernet/switch/vlan
add ports=ether2,ether3,ether4,ether5 switch=switch1 vlan-id=200
add ports=ether2,ether3,ether4,ether5 switch=switch1 vlan-id=300
add ports=ether2,ether3,ether4,ether5 switch=switch1 vlan-id=400
```

Set `vlan-mode` on all ports, and `default-vlan-id` on the hybrid ports:

```ros
/interface/ethernet/switch/port
set ether2 vlan-mode=secure vlan-header=leave-as-is
set ether3 vlan-mode=secure vlan-header=leave-as-is default-vlan-id=200
set ether4 vlan-mode=secure vlan-header=leave-as-is default-vlan-id=300
set ether5 vlan-mode=secure vlan-header=leave-as-is default-vlan-id=400
```

- `vlan-mode=secure` makes the switch use the VLAN table strictly.
- `default-vlan-id` selects the VLAN of untagged ingress traffic on the port.
- With `vlan-mode=secure`, the QCA8337 and Atheros8327 switch chips ignore the `vlan-header` option of the switch port. The VLAN table entries handle all egress tagging and untagging, and all ports work as with `vlan-header=leave-as-is`: frames that come in tagged go out tagged, and only frames of the `default-vlan-id` VLAN go out untagged.

### Management access configuration

The examples below show several ways to reach the device itself. Each of them needs switched ports. Switch the ports:

```ros
/interface/bridge
add name=bridge1
/interface/bridge/port
add interface=ether1 bridge=bridge1 hw=yes
add interface=ether2 bridge=bridge1 hw=yes
```

:::warning
By default, the bridge interface has `protocol-mode` set to `rstp`. On some devices, this disables hardware offloading, because their switch chip does not support it. See the supported features in [Bridge hardware offloading](./docs/bridging-and-switching/#bridge-hardware-offloading).
:::

In these examples, **ether1** is the trunk port and **ether2** is the access port:

```ros
/interface/ethernet/switch/port
set ether1 vlan-header=add-if-missing
set ether2 default-vlan-id=100 vlan-header=always-strip
/interface/ethernet/switch/vlan
add ports=ether1,ether2,switch1-cpu switch=switch1 vlan-id=100
```

#### Tagged

To make the device accessible only from a certain VLAN, create a VLAN interface on the bridge interface and add an IP address to it:

```ros
/interface/vlan
add name=MGMT vlan-id=99 interface=bridge1
/ip/address
add address=192.168.99.1/24 interface=MGMT
```

Specify the interfaces from which the device can be accessed:

```ros
/interface/ethernet/switch/vlan
add ports=ether1,switch1-cpu switch=switch1 vlan-id=99
```

:::warning
Add only trunk ports to this VLAN table entry. Tagged access to the CPU through an access port is not possible, because the access port tags all ingress traffic with its `default-vlan-id`.
:::

When the VLAN table is configured, enable `vlan-mode=secure` to limit access to the CPU:

```ros
/interface/ethernet/switch/port
set ether1 vlan-header=add-if-missing vlan-mode=secure
set ether2 default-vlan-id=100 vlan-header=always-strip vlan-mode=secure
set switch1-cpu vlan-header=leave-as-is vlan-mode=secure
```

#### Untagged

To make the device accessible from the access port, create a VLAN interface with the same VLAN ID as `default-vlan-id`, for example VLAN 100, and add an IP address to it:

```ros
/interface/vlan
add name=VLAN100 vlan-id=100 interface=bridge1
/ip/address
add address=192.168.100.1/24 interface=VLAN100
```

Specify the access (untagged) ports that can access the CPU:

```ros
/interface/ethernet/switch/vlan
add ports=ether1,ether2,switch1-cpu switch=switch1 vlan-id=100
```

:::danger
An access (untagged) port usually comes together with a trunk (tagged) port. For untagged access to the CPU, you have to specify both the access port and the trunk port, which gives the trunk port access to the CPU as well. This is not always wanted, and you might need a firewall in addition to VLAN filtering.
:::

When the VLAN table is configured, enable `vlan-mode=secure` to limit access to the CPU:

```ros
/interface/ethernet/switch/port
set ether1 vlan-header=add-if-missing vlan-mode=secure
set ether2 default-vlan-id=100 vlan-header=always-strip vlan-mode=secure
set switch1-cpu vlan-header=leave-as-is vlan-mode=secure
```

:::warning
To set up the management port with untagged traffic on a device with the **Atheros7240** switch chip, set `vlan-header=add-if-missing` on the CPU port.
:::

#### Untagged from tagged port

The device can also be accessed with untagged traffic from the trunk (tagged) port. To do so, add an IP address to the bridge interface:

```ros
/ip/address
add address=10.0.0.1/24 interface=bridge1
```

Specify the ports that can access the CPU. Use the VLAN ID that the switch CPU port and the trunk ports have in `default-vlan-id`. By default, it is 0 or 1.

```ros
/interface/ethernet/switch/vlan
add ports=ether1,switch1-cpu switch=switch1 vlan-id=1
```

When the VLAN table is configured, enable `vlan-mode=secure` to limit access to the CPU:

```ros
/interface/ethernet/switch/port
set ether1 default-vlan-id=1 vlan-header=add-if-missing vlan-mode=secure
set switch1-cpu default-vlan-id=1 vlan-header=leave-as-is \
    vlan-mode=secure
```

:::warning
This configuration is not possible on devices with the **Atheros8316** and **Atheros7240** switch chips. On devices with the **QCA8337** and **Atheros8327** switch chips, any other `default-vlan-id` works, as long as it is the same on the switch CPU port and the trunk ports. On devices with the **Atheros8227** switch chip, only `default-vlan-id=0` works, and the trunk port must use `vlan-header=leave-as-is`.
:::

### Inter-VLAN routing

Many MikroTik devices have a built-in switch chip that greatly improves throughput when configured properly. A device with a switch chip can be a router and a switch at the same time, so a single device can replace several devices in your network.

![Switch-router: one device switches ports and routes between VLAN 10 and VLAN 20](./img/switch-chip-features-06.webp)

For this setup to work, switch all required ports together:

```ros
/interface/bridge
add name=bridge1
/interface/bridge/port
add bridge=bridge1 interface=ether2 hw=yes
add bridge=bridge1 interface=ether3 hw=yes
```

Create a VLAN interface for each VLAN ID and add an IP address to it:

```ros
/interface/vlan
add interface=bridge1 name=VLAN10 vlan-id=10
add interface=bridge1 name=VLAN20 vlan-id=20
/ip/address
add address=192.168.10.1/24 interface=VLAN10
add address=192.168.20.1/24 interface=VLAN20
```

Set up a DHCP server for each VLAN:

```ros
/ip/pool
add name=POOL10 ranges=192.168.10.100-192.168.10.200
add name=POOL20 ranges=192.168.20.100-192.168.20.200
/ip/dhcp-server
add address-pool=POOL10 disabled=no interface=VLAN10 name=DHCP10
add address-pool=POOL20 disabled=no interface=VLAN20 name=DHCP20
/ip/dhcp-server/network
add address=192.168.10.0/24 dns-server=8.8.8.8 gateway=192.168.10.1
add address=192.168.20.0/24 dns-server=8.8.8.8 gateway=192.168.20.1
```

Enable NAT on the device:

```ros
/ip/firewall/nat
add action=masquerade chain=srcnat out-interface=ether1
```

Add each port to the VLAN table, and allow these ports to access the CPU so that DHCP and routing work:

```ros
/interface/ethernet/switch/vlan
add independent-learning=yes ports=ether2,switch1-cpu switch=switch1 \
    vlan-id=10
add independent-learning=yes ports=ether3,switch1-cpu switch=switch1 \
    vlan-id=20
```

Make each port an access port, and enable secure VLAN mode on each port and on the switch1-cpu port:

```ros
/interface/ethernet/switch/port
set ether2 default-vlan-id=10 vlan-header=always-strip vlan-mode=secure
set ether3 default-vlan-id=20 vlan-header=always-strip vlan-mode=secure
set switch1-cpu vlan-mode=secure
```

:::warning
On **QCA8337** and **Atheros8327** switch chips, use the default `vlan-header=leave-as-is`. The switch chip determines which ports are access ports from the `default-vlan-id` property. Use `default-vlan-id` only on access and hybrid ports, to select the VLAN of their untagged ingress traffic.
:::

As soon as the VLAN interfaces have IP addresses, the device routes between the VLANs. If your device has a switch rule table, you can limit routing between the VLANs in hardware while the DHCP server and other router services keep working. With the rules below, VLANs work as isolated port groups:

```ros
/interface/ethernet/switch/rule
add dst-address=192.168.20.0/24 new-dst-ports="" ports=ether2 \
    switch=switch1
add dst-address=192.168.10.0/24 new-dst-ports="" ports=ether3 \
    switch=switch1
```

## See also

- [Basic VLAN switching](./docs/bridging-and-switching/user-guides/basic-vlan-switching/)
- [Bridge hardware offloading](./docs/bridging-and-switching/#bridge-hardware-offloading)
- [Spanning Tree Protocol](./docs/bridging-and-switching/user-guides/spanning-tree-protocol/)
- [DHCP snooping and DHCP option 82](./docs/bridging-and-switching/#dhcp-snooping-and-dhcp-option-82)
- [MTU in RouterOS](./docs/hardware/mtu-in-routeros/)
- [Layer 2 misconfiguration](./docs/bridging-and-switching/user-guides/layer2-misconfiguration/)
