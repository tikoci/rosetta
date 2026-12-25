# Marvell Prestera switch chip features

> MikroTik devices with a Marvell Prestera switch chip: Layer 2 and Layer 3 hardware offloading, VLANs, bonding, port isolation, mirroring, traffic shaping, storm control, switch rules (ACL), port security and SwOS...

# Marvell Prestera switch chip features

Some MikroTik devices use high-performance, feature-rich Marvell Prestera Ethernet switch chips. These devices fit many Ethernet applications: unmanaged switch, Layer 2 managed switch, carrier switch, inter-VLAN router and wired unified packet processor.

:::warning
This page applies only to MikroTik devices with a Marvell Prestera switch chip, not to [CRS1xx/CRS2xx series switches](./docs/bridging-and-switching/user-guides/crs1xx-2xx-series-switches-examples/).
:::

## Features

<WideTable>

| Features | Description |
| :-- | :-- |
| **Forwarding** | Configurable ports for switching or routingFull non-blocking wire-speed switchingLarge Unicast FDB for Layer 2 unicast forwardingForwarding Databases work based on IVLJumbo frame supportIGMP/MLD Snooping supportDHCP Snooping support with custom Option 82 (Circuit ID, Remote ID)DHCPv6 Snooping support with custom Option 18 (Interface ID) and Option 37 (Remote ID)RA Guard support |
| **Routing** | Layer 3 Hardware Offloading:IPv4, IPv6 Unicast RoutingSupported on Ethernet, Bridge, Bonding, and VLAN interfacesECMPBlackholesOffloaded Fasttrack connections <sup>1</sup>Offloaded NAT for Fasttrack connections <sup>1</sup>Hardware-offloaded VRF <sup>1</sup>VRRP <sup>1</sup>Multiple MTU profiles**Important:** 1. Applies only to [certain switch models](./docs/bridging-and-switching/l3-hardware-offloading/#l3hw-device-support)  |
| **Spanning Tree Protocol** | STPRSTPMSTPEdge port, BPDU Guard, Root Guard |
| **Mirroring** | Various types of mirroring:Port based mirroringVLAN based mirroringMAC based mirroringRemote Switch Port Analyzer (RSPAN) |
| **VLAN** | Fully compatible with IEEE802.1Q and IEEE802.1ad VLAN4k active VLANsFlexible VLAN assignment:Port based VLANProtocol based VLANMAC based VLANVLAN filteringIngress VLAN translationMultiple VLAN Registration protocol (MVRP) |
| **Bonding** | Supports 802.3ad (LACP), balance-xor and active-backup modesUp to 8 member ports per bonding interfaceHardware automatic failover and load balancingMLAG |
| **Quality of Service (QoS)** | Eight output queues per portDSCP and 802.1p PCP mappingPort based Layer2 and Layer3 trust settingsPort and Queue based egress rate limiterPolicy based QoS with ACL rulesStrict Priority (SP) and Shaped Deficit Weighted Round Robin (SDWRR) queuingEnhanced Transmission Selection (ETS) schedulingWeighted Random Early Detection (WRED) <sup>1</sup>Explicit Congestion Notification (ECN) <sup>1</sup>Priority-based Flow Control (PFC) <sup>1</sup>Resource allocation control (queue, shared-pool and multicast based) with extensive monitoring capabilitiesCompatible with Dante environmentsCompatible with RDMA over Converged Ethernet (RoCE) environment <sup>1</sup>Ingress traffic limiting (port based or with ACL rules)Traffic storm control**Important:** 1. Applies only to [certain switch models](./docs/bridging-and-switching/quality-of-service/#qos-device-support)  |
| **Port isolation** | Applicable for Private VLAN implementation |
| **Access Control List** | Ingress ACL tablesClassification based on ports, L2, L3, L4 protocol header fieldsACL actions include filtering, forwarding and modifying of the protocol header fields |
| **PTP** | Two-step Ordinary Clock and Boundary Clock.Hardware timestamping, ensuring clock synchronization in the nanosecond(ns) range.IPv4 and Layer 2 (L2) multicast transport modes.End-to-End (E2E) and Peer-to-Peer (P2P) delay mechanisms.IEEE 1588-2008 (PTPv2).Profile Support for:802.1AS: Timing and synchronization for Audio Video Bridging (AVB) and Time-Sensitive Networking (TSN).AES67: High-performance audio-over-IP interoperability.G.8275.1: Frequency and phase synchronization in PTP-aware networks.SMPTE: Audio/video synchronization in professional broadcast environments.**Important:** PTP support is hardware-dependent, see the list of [supported devices](./docs/system-information-and-utilities/precision-time-protocol/#supported-devices)  |

:::info
For L3 hardware offloading feature support and hardware limits, see [L3HW device support](./docs/bridging-and-switching/l3-hardware-offloading/#l3hw-device-support).
:::

:::note
For QoS hardware offloading feature support and hardware limits, see the [Quality of Service (QoS)](./docs/bridging-and-switching/quality-of-service/) manual.
:::

</WideTable>

## Models

The table shows the main differences between the Cloud Router Switch models and CCR routers with a Marvell Prestera switch chip.

<WideTable>

|  |  |  |  |  |  |  |  |  |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| **Model** | **Switch Chip** | **CPU** | **Size of RAM** | **Ethernet** | **[PoE out](./docs/hardware/poe-out/)** | **ACL rules** | **Unicast FDB entries** | **Jumbo Frame (Bytes)** |
| **CRS318-1Fi-15Fr-2S-OUT (netPower 15FR)** | Marvell-98DX224S | ARM 2-core 800MHz | 256 MB | 16x 10/100M Ethernet  2x 1G SFP | 1x passive | 128 | up to 16K | 10218 |
| **CRS318-16P-2S+OUT (netPower 16P)** | Marvell-98DX226S | ARM 2-core 800MHz | 256 MB | 16x 10/100/1000M Ethernet  2x 10G SFP+ | 16x 802.3af/at | 128 | up to 16K | 10218 |
| **CRS310-1G-5S-4S+ (netFiber 9/IN)** | Marvell-98DX226S | ARM 2-core 800MHz | 256 MB | 1x 10/100/1000M Ethernet  5x 1G SFP  4x 10G SFP+ |  | 128 | up to 16K | 10218 |
| **CRS310-8G+2S+IN** | Marvell-98DX226S | ARM 2-core 800MHz | 256 MB | 8x 2.5G Ethernet  2x 10G SFP+ |  | 128 | up to 16K | 10218 |
| **CRS320-8P-8B-4S+RM** | Marvell-98DX226S | ARM 2-core 800MHz | 256 MB | 16x 10/100/1000M Ethernet  4x 10G SFP+ | 8x 802.3af/at  8x 802.3bt | 128 | up to 16K | 10218 |
| **CRS304-4XG-IN** | Marvell-98DX2528 | ARM64 2-core 1200MHz | 512 MB | 4x 1/2.5/5/10G Ethernet |  | 128 | up to 16K | 10218 |
| **CRS326-24G-2S+ (RM/IN)** | Marvell-98DX3236 | ARM 2-core 800MHz | 512 MB | 24x 10/100/1000M Ethernet  2x 10G SFP+ |  | 128 | up to 16K | 10218 |
| **CRS328-24P-4S+RM** | Marvell-98DX3236 | ARM 1-core 800MHz | 512 MB | 24x 10/100/1000M Ethernet  4x 10G SFP+ | 24x 802.3af/at | 128 | up to 16K | 10218 |
| **CRS328-4C-20S-4S+RM** | Marvell-98DX3236 | ARM 2-core 800MHz | 512 MB | 20x 1G SFP  4x 1G combo  4x 10G SFP+ |  | 128 | up to 16K | 10218 |
| **CRS305-1G-4S+IN** | Marvell-98DX3236 | ARM 2-core 800MHz | 512 MB | 1x 10/100/1000M Ethernet  4x 10G SFP+ |  | 128 | up to 16K | 10218 |
| **CRS305-1G-4S+OUT (FiberBox Plus)** | Marvell-98DX226S | ARM 2-core 800MHz | 256 MB | 1x 10/100/1000M Ethernet  4x 10G SFP+ |  | 128 | up to 16K | 10218 |
| **CRS309-1G-8S+IN** | Marvell-98DX8208 | ARM 2-core 800MHz | 512 MB | 1x 10/100/1000M Ethernet  8x 10G SFP+ |  | 1024 | up to 32K | 10218 |
| **CRS317-1G-16S+RM** | Marvell-98DX8216 | ARM 2-core 800MHz | 1 GB | 1x 10/100/1000M Ethernet  16x 10G SFP+ |  | 1024 | up to 128K | 10218 |
| **CRS312-4C+8XG-RM** | Marvell-98DX8212 | MIPSBE 1-core 650MHz | 64 MB | 4x 10G combo  8x 1/2.5/5/10G Ethernet |  | 512 | up to 32K | 10218 |
| **CRS326-24S+2Q+RM** | Marvell-98DX8332 | MIPSBE 1-core 650MHz | 128 MB | 24x 10G SFP+  2x 40G QSFP+ |  | 256 | up to 32K | 10218 |
| **CRS326-4C+20G+2Q+RM** | Marvell-98DX8332 | MIPSBE 1-core 650MHz | 128 MB | 4x 2.5G Ethernet/10G SFP+ combo  20x 2.5G Ethernet  2x 40G QSFP+ |  | 256 | up to 32K | 10218 |
| **CRS354-48G-4S+2Q+RM** | Marvell-98DX3257 | MIPSBE 1-core 650MHz | 128 MB | 48x 10/100/1000M Ethernet  4x 10G SFP+  2x 40G QSFP+ |  | 170 | up to 32K | 10218 |
| **CRS354-48P-4S+2Q+RM** | Marvell-98DX3257 | MIPSBE 1-core 650MHz | 128 MB | 48x 10/100/1000M Ethernet  4x 10G SFP+  2x 40G QSFP+ | 48x 802.3af/at | 170 | up to 32K | 10218 |
| **CRS418-8P-8G-2S+RM**  **CRS418-8P-8G-2S+5axQ2axQ-RM** | Marvell-98DX226S | ARM64 4-core 2208MHz | 1 GB | 16x 10/100/1000M Ethernet  2x 10G SFP+ | 8x 802.3af/at | 128 | up to 16K | 10218 |
| **CRS504-4XQ (IN/OUT)** | Marvell-98DX4310 | MIPSBE 1-core 650MHz | 64 MB | 4x 100G QSFP28 |  | 1024 | up to 128K | 10218 |
| **CRS510-8XS-2XQ-IN** | Marvell-98DX4310 | MIPSBE 1-core 650MHz | 128 MB | 8x 25G SFP28  2x 100G QSFP28 |  | 1024 | up to 128K | 10218 |
| **CRS518-16XS-2XQ-RM** | Marvell-98DX8525 | MIPSBE 1-core 650MHz | 64 MB | 16x 25G SFP28  2x 100G QSFP28 |  | 1024 | up to 128K | 10218 |
| **CRS520-4XS-16XQ-RM** | Marvell-98CX8410 | ARM64 4-core 2000MHz | 4 GB | 4x 25G SFP28  16x 100G QSFP28 |  | 682 | up to 256K | 9570 |
| **CRS812-8DS-2DQ-2DDQ-RM** | Marvell-98DX7335 | ARM64 4-core 2000MHz | 4 GB | 8x 50G SFP56  2x 200G QSFP56  2x 400G QSFP56-DD |  | 1365 | up to 128K | 9570 |
| **CRS804-4DDQ-hRM** | Marvell-98DX7335 | ARM64 4-core 2000MHz | 4 GB | 4x 400G QSFP56-DD |  | 1365 | up to 128K | 9570 |
| **CCR2116-12G-4S+** | Marvell-98DX3255 | ARM64 16-core 2000MHz | 16 GB | 12x 10/100/1000M Ethernet  4x 10G SFP+ |  | 512 | up to 32K | 9570 |
| **CCR2216-1G-12XS-2XQ** | Marvell-98DX8525 | ARM64 16-core 2000MHz | 16 GB | 12x 25G SFP28  2x 100G QSFP28 |  | 1024 | up to 128K | 9570 |
| **RDS2216-2XG-4S+4XS-2XQ** | Marvell-98DX4310 | ARM64 16-core 2000MHz | 32 GB | 2x 1/2.5/5/10G Ethernet  4x 10G SFP+  4x 25G SFP28  2x 100G QSFP28 |  | 1024 | up to 128K | 9570 |

</WideTable>

## Abbreviations

- FDB - Forwarding Database.
- MDB - Multicast Database.
- SVL - Shared VLAN Learning.
- IVL - Independent VLAN Learning.
- PVID - Port VLAN ID.
- ACL - Access Control List.
- CVID - Customer VLAN ID.
- SVID - Service VLAN ID.

## Port switching

To set up port switching, see [Bridge hardware offloading](./docs/bridging-and-switching/#bridge-hardware-offloading).

:::danger
Only one bridge can have hardware offloading. Use the `hw=yes/no` parameter of the bridge ports to select which bridge uses hardware offloading. Ports of other bridges are forwarded by the CPU.
:::

:::warning
Bridge STP, RSTP and MSTP, IGMP snooping, DHCP snooping and VLAN filtering settings do not affect hardware offloading. Bonding interfaces are also hardware offloaded, see [Bonding](./docs/bridging-and-switching/marvell-prestera-switch-chip-features/#bonding).
:::

## VLAN

A bridge provides VLAN-aware Layer 2 forwarding and VLAN tag changes within the bridge. With these features, the bridge works more like a traditional Ethernet switch, and it avoids the spanning tree compatibility issues of setups where tunnel-like VLAN interfaces are bridged. Bridge VLAN filtering is highly recommended to comply with the STP (802.1D) and RSTP (802.1w) standards, and it is required for MSTP (802.1s) support in RouterOS.

### VLAN filtering

The architecture and the configuration steps are described in [Bridge VLAN filtering](./docs/bridging-and-switching/#bridge-vlan-filtering).

#### Supported VLAN implementations

The switch chip can offload several VLAN assignment methods:

- **Port-based VLAN:** See the step-by-step configuration in [Bridge VLAN filtering](./docs/bridging-and-switching/#bridge-vlan-filtering).
- **Protocol-based VLAN:** Switch rules assign a VLAN ID by network protocol.
- **MAC-based VLAN:** Switch rules assign a VLAN ID by source MAC address.

### MAC-based VLAN configuration

:::warning Hardware and forwarding restrictions

- **Rule capacity:** This feature uses the switch rule table. See the [Models](./docs/bridging-and-switching/marvell-prestera-switch-chip-features/#models) table for the number of rules your device supports.
- **CPU forwarding limitation:** MAC-based VLANs apply only to traffic switched between hardware ports. If a packet is routed or forwarded to the CPU, the `pvid` of the bridge port is used instead of the `new-vlan-id` of the switch rule.
- **DHCP conflict:** MAC-based VLAN matching does not work for DHCP packets when `dhcp-snooping=yes` is enabled on the bridge.

:::

#### MAC-based VLAN example

Enable switching on the ports by creating a bridge with hardware offloading:

```ros
/interface/bridge
add name=bridge1 vlan-filtering=yes
/interface/bridge/port
add bridge=bridge1 interface=ether2 hw=yes
add bridge=bridge1 interface=ether7 hw=yes
```

Add the VLANs to the bridge VLAN table and specify the ports:

```ros
/interface/bridge/vlan
add bridge=bridge1 tagged=ether2 untagged=ether7 vlan-ids=200,300,400
```

Add switch rules that assign the VLAN ID by source MAC address:

```ros
/interface/ethernet/switch/rule
add switch=switch1 ports=ether7 \
    src-mac-address=A4:12:6D:77:94:43/FF:FF:FF:FF:FF:FF new-vlan-id=200
add switch=switch1 ports=ether7 \
    src-mac-address=84:37:62:DF:04:20/FF:FF:FF:FF:FF:FF new-vlan-id=300
add switch=switch1 ports=ether7 \
    src-mac-address=E4:16:34:A1:CD:18/FF:FF:FF:FF:FF:FF new-vlan-id=400
```

Frames from these MAC addresses that enter ether7 untagged leave ether2 tagged with the VLAN ID of the matching rule.

#### Protocol-based VLAN

:::warning

- Protocol-based VLANs use the switch rule table. See the [Models](./docs/bridging-and-switching/marvell-prestera-switch-chip-features/#models) table for the number of rules each device supports.
- Protocol-based VLANs work properly only between switch ports, not between switch ports and the CPU. When a packet is forwarded to the CPU, the `pvid` of the bridge port is always used instead of the `new-vlan-id` of the switch rule.
- Protocol-based VLANs do not work for DHCP packets when DHCP snooping is enabled.

:::

Enable switching on the ports by creating a bridge with hardware offloading:

```ros
/interface/bridge
add name=bridge1 vlan-filtering=yes
/interface/bridge/port
add bridge=bridge1 interface=ether2 hw=yes
add bridge=bridge1 interface=ether6 hw=yes
add bridge=bridge1 interface=ether7 hw=yes
add bridge=bridge1 interface=ether8 hw=yes
```

Add the VLANs to the bridge VLAN table and specify the ports:

```ros
/interface/bridge/vlan
add bridge=bridge1 tagged=ether2 untagged=ether6 vlan-ids=200
add bridge=bridge1 tagged=ether2 untagged=ether7 vlan-ids=300
add bridge=bridge1 tagged=ether2 untagged=ether8 vlan-ids=400
```

Add switch rules that assign the VLAN ID by MAC protocol:

```ros
/interface/ethernet/switch/rule
add mac-protocol=ip new-vlan-id=200 ports=ether6 switch=switch1
add mac-protocol=ipx new-vlan-id=300 ports=ether7 switch=switch1
add mac-protocol=0x80F3 new-vlan-id=400 ports=ether8 switch=switch1
```

#### VLAN tunneling (Q-in-Q)

A provider bridge (IEEE 802.1ad), tag stacking VLAN filtering and hardware offloading can be used at the same time. The configuration is described in [Q-in-Q](./docs/bridging-and-switching/vlan/#q-in-q).

:::danger
Devices with the Marvell-98DX3257 switch chip (for example, the CRS354 series) do not support VLAN filtering of the other VLAN types (`0x88a8` and `0x9100`) on 1 Gbps Ethernet interfaces.
:::

### Ingress VLAN translation

Switch rules on an ingress port can translate a VLAN ID to a different VLAN ID. This example uses two rules, one for each direction, to allow communication both ways.

Create a bridge and add the ports to it with hardware offloading:

```ros
/interface/bridge
add name=bridge1 vlan-filtering=no
/interface/bridge/port
add interface=ether1 bridge=bridge1 hw=yes
add interface=ether2 bridge=bridge1 hw=yes
```

Add switch rules that translate the VLAN ID in each direction:

```ros
/interface/ethernet/switch/rule
add new-dst-ports=ether2 new-vlan-id=20 ports=ether1 switch=switch1 \
    vlan-id=10
add new-dst-ports=ether1 new-vlan-id=10 ports=ether2 switch=switch1 \
    vlan-id=20
```

Add both VLAN IDs to the bridge VLAN table:

```ros
/interface/bridge/vlan
add bridge=bridge1 tagged=ether1 vlan-ids=10
add bridge=bridge1 tagged=ether2 vlan-ids=20
```

Enable bridge VLAN filtering:

```ros
/interface/bridge/set bridge1 vlan-filtering=yes
```

VLAN 10 frames from ether1 now leave ether2 as VLAN 20 frames, and VLAN 20 frames from ether2 leave ether1 as VLAN 10 frames.

:::warning
Communication both ways works only between two switch ports. Translating a VLAN ID between more ports can cause traffic flooding or wrong forwarding between ports of the same VLAN.

**Caution:** With `vlan-filtering` enabled, the bridge filters traffic to the CPU. Before you enable VLAN filtering, set up a [management port](./docs/bridging-and-switching/#management-access-configuration).
:::

## (R/M)STP

MikroTik devices with a Marvell Prestera switch chip run STP, RSTP and MSTP in hardware. For details, see the [Spanning Tree Protocol](./docs/bridging-and-switching/user-guides/spanning-tree-protocol/) manual, and for the configuration and monitoring options, the [Bridging and Switching](./docs/bridging-and-switching/) page.

## Bonding

MikroTik devices with a Marvell Prestera switch chip support hardware offloading of bonding interfaces. Only the `802.3ad` (LACP), `balance-xor` (static LAG) and `active-backup` bonding modes are hardware offloaded; other bonding modes use the CPU. For more about bonding interfaces, see [Bonding](./docs/high-availability-solutions/bonding/).

To create a hardware-offloaded bonding interface, create a bonding interface with a supported bonding mode:

```ros
/interface/bonding
add mode=802.3ad name=bond1 slaves=ether1,ether2
```

Add the bonding interface to a bridge together with other interfaces:

```ros
/interface/bridge
add name=bridge
/interface/bridge/port
add bridge=bridge interface=bond1 hw=yes
add bridge=bridge interface=ether3 hw=yes
add bridge=bridge interface=ether4 hw=yes
```

:::warning
Do not add interfaces that are already in a bond to a bridge. RouterOS accepts such a bridge port, but keeps it inactive.
:::

Make sure that the bonding interface is hardware offloaded by checking the "H" flag:

```text
/interface/bridge/port/print 
Flags: X - disabled, I - inactive, D - dynamic, H - hw-offload 
 #     INTERFACE                                 BRIDGE                                 HW
 0   H bond1                                     bridge                                 yes
 1   H ether3                                    bridge                                 yes
 2   H ether4                                    bridge                                 yes
```

:::warning
With hardware-offloaded bonding interfaces, the switch chip always uses Layer2+Layer3+Layer4 as the transmit hash policy. Changing the transmit hash policy has no effect.
:::

### Configuration example - VLANs with bonds

This example configures several switches with bonding interfaces and port-based VLANs. It includes a DHCP server, inter-VLAN routing, a management IP address and invalid VLAN filtering.

The network uses two CRS326-24G-2S+, one CRS317-1G-16S+ and one CCR1072-1G-8S+.

![Three switches and a router connected with bonds: SwitchA and SwitchC each connect to SwitchB with a two-port bond, SwitchB connects to the router with a four-port bond](./img/marvell-prestera-switch-chip-features-01.webp)

SwitchA and SwitchC tag all traffic from ether1-ether8 with VLAN ID 10, from ether9-ether16 with VLAN ID 20 and from ether17-ether24 with VLAN ID 30. Management is possible only with tagged VLAN 99 traffic from ether1 on SwitchA or SwitchC. All devices can also be reached from the router with tagged VLAN 99 traffic. The SFP+ ports are VLAN trunk ports and are bonded into LAG interfaces.

#### Configure bonding

Bonding interfaces are used when more bandwidth is needed. A link aggregation group also provides automatic hardware failover and load balancing between switches. With two 10 Gbps interfaces in a bond, the theoretical bandwidth limit is 20 Gbps. Make sure that all bonded interfaces link at the same speed.

:::info
With a hardware-offloaded bridge, the switch chip aggregates the traffic without using the CPU.
:::

To create a 20 Gbps bonding interface from sfp-sfpplus1 and sfp-sfpplus2 between SwitchA and SwitchB, and between SwitchC and SwitchB, use these commands on **SwitchA** and **SwitchC**:

```ros
/interface/bonding
add mode=802.3ad name=bond_1-2 slaves=sfp-sfpplus1,sfp-sfpplus2
```

To create a 40 Gbps bonding interface between SwitchB and the router, and the 20 Gbps bonding interfaces to SwitchA and SwitchC, use these commands on **SwitchB**:

```ros
/interface/bonding
add mode=802.3ad name=bond_1-2 slaves=sfp-sfpplus1,sfp-sfpplus2
add mode=802.3ad name=bond_3-4 slaves=sfp-sfpplus3,sfp-sfpplus4
add mode=802.3ad name=bond_5-6-7-8 \
    slaves=sfp-sfpplus5,sfp-sfpplus6,sfp-sfpplus7,sfp-sfpplus8
```

The router uses a software bonding interface. Use these commands on the **Router**:

```ros
/interface/bonding
add mode=802.3ad name=bond_1-2-3-4 \
    slaves=sfp-sfpplus1,sfp-sfpplus2,sfp-sfpplus3,sfp-sfpplus4
```

:::info
Bonding does not create an interface with a higher link speed. It creates a virtual interface that load balances traffic over several interfaces. For details, see [LAG interfaces and load balancing](./docs/bridging-and-switching/user-guides/layer2-misconfiguration/#lag-interfaces-and-load-balancing).
:::

#### Configure port switching

All used ports of each switch must be switched together. For bonding, add the bonding interface as a bridge port, not the individual bonded ports. Use these commands on **SwitchA** and **SwitchC**:

```ros
/interface/bridge
add name=bridge vlan-filtering=no
/interface/bridge/port
add bridge=bridge interface=ether1 pvid=10
add bridge=bridge interface=ether2 pvid=10
add bridge=bridge interface=ether3 pvid=10
add bridge=bridge interface=ether4 pvid=10
add bridge=bridge interface=ether5 pvid=10
add bridge=bridge interface=ether6 pvid=10
add bridge=bridge interface=ether7 pvid=10
add bridge=bridge interface=ether8 pvid=10
add bridge=bridge interface=ether9 pvid=20
add bridge=bridge interface=ether10 pvid=20
add bridge=bridge interface=ether11 pvid=20
add bridge=bridge interface=ether12 pvid=20
add bridge=bridge interface=ether13 pvid=20
add bridge=bridge interface=ether14 pvid=20
add bridge=bridge interface=ether15 pvid=20
add bridge=bridge interface=ether16 pvid=20
add bridge=bridge interface=ether17 pvid=30
add bridge=bridge interface=ether18 pvid=30
add bridge=bridge interface=ether19 pvid=30
add bridge=bridge interface=ether20 pvid=30
add bridge=bridge interface=ether21 pvid=30
add bridge=bridge interface=ether22 pvid=30
add bridge=bridge interface=ether23 pvid=30
add bridge=bridge interface=ether24 pvid=30
add bridge=bridge interface=bond_1-2
```

Add all bonding interfaces of SwitchB to a single bridge. Use these commands on **SwitchB**:

```ros
/interface/bridge
add name=bridge vlan-filtering=no
/interface/bridge/port
add bridge=bridge interface=bond_1-2
add bridge=bridge interface=bond_3-4
add bridge=bridge interface=bond_5-6-7-8
```

#### Configure management IP

Create a management interface with an IP address to keep access to the switch. It also keeps the switches reachable for upgrades, because invalid VLAN filtering blocks other traffic to the switch.

Create a routable VLAN interface on **SwitchA**, **SwitchB** and **SwitchC**:

```ros
/interface/vlan
add interface=bridge name=MGMT vlan-id=99
```

On the router, create the routable VLAN interface on the bonding interface. Use these commands on the **Router**:

```ros
/interface/vlan
add interface=bond_1-2-3-4 name=MGMT vlan-id=99
```

The example uses these addresses:

| Device | Address |
| :-- | :-- |
| Router | 192.168.99.1 |
| SwitchA | 192.168.99.2 |
| SwitchB | 192.168.99.3 |
| SwitchC | 192.168.99.4 |

Add an IP address on the VLAN interface of each switch (replace X with the number of the switch):

```ros
/ip/address
add address=192.168.99.X/24 interface=MGMT
```

Add the default gateway and a DNS server on the switches:

```ros
/ip/route
add gateway=192.168.99.1
/ip/dns
set servers=192.168.99.1
```

Add the IP address on the **Router**:

```ros
/ip/address
add address=192.168.99.1/24 interface=MGMT
```

#### Configure invalid VLAN filtering

Most ports on SwitchA and SwitchC are access ports, so set all ports to accept only untagged packets. Use these commands on **SwitchA** and **SwitchC**:

```ros
/interface/bridge/port
set [ find ] frame-types=admit-only-untagged-and-priority-tagged
```

ether1 and the bonding interfaces on SwitchA and SwitchC are exceptions: management access is needed from them, so they must forward tagged traffic. Use these commands on **SwitchA** and **SwitchC**:

```ros
/interface/bridge/port
set [find where interface=ether1] frame-types=admit-all
set [find where interface=bond_1-2] frame-types=admit-only-vlan-tagged
```

SwitchB forwards only tagged packets. Use these commands on **SwitchB**:

```ros
/interface/bridge/port
set [ find ] frame-types=admit-only-vlan-tagged
```

Optionally, set `frame-types=admit-only-vlan-tagged` on the bridge interface to disable the default untagged VLAN 1 (`pvid=1`). Management uses the tagged VLAN on the bridge, so the bridge does not need to accept untagged traffic. Use these commands on **SwitchA**, **SwitchB** and **SwitchC**:

```ros
/interface/bridge/set [find name=bridge] \
    frame-types=admit-only-vlan-tagged
```

Set up the bridge VLAN table. This network allows VLAN 10 on ether1-ether8, VLAN 20 on ether9-ether16, VLAN 30 on ether17-ether24 and VLANs 10, 20, 30 and 99 on bond\_1-2, and VLAN 99 on ether1 of SwitchA and SwitchC. Use these commands on **SwitchA** and **SwitchC**:

```ros
/interface/bridge/vlan
add bridge=bridge tagged=bond_1-2 vlan-ids=10
add bridge=bridge tagged=bond_1-2 vlan-ids=20
add bridge=bridge tagged=bond_1-2 vlan-ids=30
add bridge=bridge tagged=bridge,bond_1-2,ether1 vlan-ids=99
```

:::warning
Bridge ports with `frame-types` set to `admit-all` or `admit-only-untagged-and-priority-tagged` are added automatically as untagged ports of their `pvid` VLAN.
:::

Set up the bridge VLAN table on SwitchB as well. Use these commands on **SwitchB**:

```ros
/interface/bridge/vlan
add bridge=bridge tagged=bond_1-2,bond_3-4,bond_5-6-7-8 \
    vlan-ids=10,20,30
add bridge=bridge tagged=bond_1-2,bond_3-4,bond_5-6-7-8,bridge \
    vlan-ids=99
```

When everything is configured, enable VLAN filtering. Use these commands on **SwitchA**, **SwitchB** and **SwitchC**:

```ros
/interface/bridge
set bridge vlan-filtering=yes
```

:::danger
Double-check that the port-based VLANs are set up properly. If you make a mistake, you can lose access to the switch, and you can regain it only by resetting the configuration or with the serial console.
:::

:::note
VLAN filtering is described in detail in [Bridge VLAN filtering](./docs/bridging-and-switching/#bridge-vlan-filtering).
:::

#### Configure inter-VLAN routing

For inter-VLAN routing, create a VLAN interface for each customer VLAN ID on the router and add an IP address to it. Create the VLAN interfaces on the bonding interface created earlier.

Use these commands on the **Router**:

```ros
/interface/vlan
add interface=bond_1-2-3-4 name=VLAN10 vlan-id=10
add interface=bond_1-2-3-4 name=VLAN20 vlan-id=20
add interface=bond_1-2-3-4 name=VLAN30 vlan-id=30
/ip/address
add address=192.168.10.1/24 interface=VLAN10
add address=192.168.20.1/24 interface=VLAN20
add address=192.168.30.1/24 interface=VLAN30
```

:::info
The DHCP server setup needs these commands. If you need a DHCP server on a single router but no inter-VLAN routing, block communication between the subnets with [firewall filter](./docs/firewall-and-quality-of-service/firewall/filter/) rules.
:::

:::note
Supported devices can route traffic with L3 hardware offloading. For details, see [L3 Hardware Offloading](./docs/bridging-and-switching/l3-hardware-offloading/).
:::

#### Configure DHCP server

For a DHCP server in each VLAN, set up a server on each of the VLAN interfaces created earlier. Preferably, give each VLAN ID its own subnet and its own IP pool. The DNS server can be the router's IP address in the VLAN or a global DNS server, but the address must be reachable.

To set up the DHCP servers, use these commands on the **Router**:

```ros
/ip/pool
add name=VLAN10_POOL ranges=192.168.10.100-192.168.10.200
add name=VLAN20_POOL ranges=192.168.20.100-192.168.20.200
add name=VLAN30_POOL ranges=192.168.30.100-192.168.30.200
/ip/dhcp-server
add address-pool=VLAN10_POOL disabled=no interface=VLAN10 \
    name=VLAN10_DHCP
add address-pool=VLAN20_POOL disabled=no interface=VLAN20 \
    name=VLAN20_DHCP
add address-pool=VLAN30_POOL disabled=no interface=VLAN30 \
    name=VLAN30_DHCP
/ip/dhcp-server/network
add address=192.168.10.0/24 dns-server=192.168.10.1 gateway=192.168.10.1
add address=192.168.20.0/24 dns-server=192.168.20.1 gateway=192.168.20.1
add address=192.168.30.0/24 dns-server=192.168.30.1 gateway=192.168.30.1
```

If the router's DNS server is used, allow remote requests and make sure that DNS servers are configured on the router. Use these commands on the **Router**:

```ros
/ip/dns
set allow-remote-requests=yes servers=8.8.8.8
```

:::danger
With `allow-remote-requests=yes`, protect the local DNS server from the outside with a firewall. A DNS server that anyone on the Internet can reach can be used for DDoS attacks.
:::

Create NAT. With sfp-sfpplus8 as the WAN port, use these commands on the **Router**:

```ros
/ip/firewall/nat
add action=masquerade chain=srcnat out-interface=sfp-sfpplus8
```

#### Configure jumbo frames

Jumbo frames can increase the total throughput of this setup. They reduce the packet overhead by increasing the Maximum Transmission Unit (MTU). A device that does not support jumbo frames does not benefit from a larger MTU. Usually not the whole network supports jumbo frames, but traffic between devices that support them still benefits, as long as all switches in the path support them too.

In this case, jumbo frames help if the clients behind SwitchA and SwitchC support them. Before you enable jumbo frames, find the MAX-L2MTU:

```ros
[admin@SwitchA] > interface print 
Flags: R - RUNNING
Columns: NAME, TYPE, ACTUAL-MTU, L2MTU, MAX-L2MTU, MAC-ADDRESS
 #   NAME           TYPE   ACTUAL-MTU  L2MTU  MAX-L2MTU  MAC-ADDRESS      
 1 R sfp-sfpplus1   ether        1500   1584      10218  64:D1:54:FF:E3:7F

```

:::info
For more about MTU, see the [MTU in RouterOS](./docs/hardware/mtu-in-routeros/) manual.
:::

When you know the MAX-L2MTU, choose the MTU size for the traffic of your network, and use this command on **SwitchA**, **SwitchB** and **SwitchC**:

```ros
/interface/ethernet
set [ find ] l2mtu=10218 mtu=10218
```

:::info
Change the MTU on your client devices too. Otherwise, the settings above have no effect.
:::

## Multi-chassis Link Aggregation Group

MLAG (Multi-chassis Link Aggregation Group) lets you configure LACP bonds on two separate devices, while the client device works as if it were connected to a single device. This provides physical redundancy in case a switch fails. MikroTik devices with a Marvell Prestera switch chip support hardware-offloaded MLAG. For details, see [Multi-chassis Link Aggregation Group](./docs/high-availability-solutions/multi-chassis-link-aggregation-group/).

## L3 hardware offloading

Layer 3 hardware offloading (also known as IP switching or hardware routing) offloads some router features to the switch chip. Routing then reaches wire speed, which is not possible with the CPU.

The offloaded features depend on the switch chip. For details, see [L3 Hardware Offloading](./docs/bridging-and-switching/l3-hardware-offloading/).

## Port isolation

Port isolation can be used for a private VLAN setup. See the example in [Port isolation](./docs/bridging-and-switching/switch-chip-features/#port-isolation). Hardware-offloaded bonding interfaces are not listed in the `/interface/ethernet/switch/port-isolation` menu, but you can configure port isolation on each member port of the bond.

On a Marvell Prestera switch chip, an empty `forwarding-override` (`forwarding-override=""`) forwards the ingress traffic of the port to no other port. To remove the isolation from a port, use `unset`:

```ros
/interface/ethernet/switch/port-isolation
unset ether2 forwarding-override
```

:::warning
Port isolation can be used with a VLAN filtering bridge, and ports that are members of the same VLAN can be isolated. Isolation works per port; per-VLAN isolation is not possible.
:::

## IGMP/MLD snooping

MikroTik devices with a Marvell Prestera switch chip support IGMP/MLD snooping in hardware. For details, see [IGMP/MLD snooping](./docs/bridging-and-switching/user-guides/bridge-igmp-mld-snooping/).

## DHCP snooping and DHCP option 82

MikroTik devices with a Marvell Prestera switch chip support DHCP snooping with custom option 82 (Circuit ID, Remote ID) in hardware. The switch creates a dynamic switch rule with the comment `DHCP Snooping` that redirects the DHCP packets to the CPU for processing. For details, see [DHCP snooping and DHCP option 82](./docs/bridging-and-switching/#dhcp-snooping-and-dhcp-option-82).

:::info
DHCP snooping is supported with hardware-offloaded bonding interfaces.
:::

## DHCPv6 snooping and DHCP option 18, option 37

MikroTik devices with a Marvell Prestera switch chip support DHCPv6 snooping with custom option 18 (Interface ID) and option 37 (Remote ID) in hardware. The switch creates a dynamic switch rule that redirects the DHCPv6 packets to the CPU for processing. For details, see [DHCPv6 snooping / DHCPv6 Shield](./docs/bridging-and-switching/#dhcpv6-snooping--dhcpv6-shield).

## RA Guard

MikroTik devices with a Marvell Prestera switch chip support RA Guard in hardware. The switch creates a dynamic switch rule that redirects the relevant IPv6 packets to the CPU for processing. For details, see [RA Guard](./docs/bridging-and-switching/#ra-guard).

## Mirroring

Mirroring makes the switch duplicate the traffic that passes through it and send the copies to another port, the `mirror-target`. Use it to set up a tap device, so that a separate device can analyze the network traffic. For simple mirroring, select source ports with [`mirror-ingress`](./docs/cli-reference/interface/ethernet/switch/port/#mirror-ingress) and [`mirror-egress`](./docs/cli-reference/interface/ethernet/switch/port/#mirror-egress) in `/interface/ethernet/switch/port`. For advanced mirroring by other criteria, use the [`mirror`](./docs/cli-reference/interface/ethernet/switch/rule/#mirror) action of switch rules.

The `mirror-target` port must be on the same switch chip. The block diagram of the device and the `/interface/ethernet` menu show which interfaces belong to which switch chip. The `mirror-target` port does not have to be in the hardware-offloaded bridge of the source ports: it can be a standalone interface (not a bridge port), or a bridge port. When `mirror-target` is a bridge port, data and mirrored traffic can travel in the same LAN. In that case, consider RSPAN (Remote Switch Port Analyzer), which puts the mirrored traffic into a separate VLAN before it is sent over the network.

Set `mirror-target` to `cpu` to send the copies to the CPU port of the switch chip.

The mirroring properties are described in the CLI reference: [`mirror-target`](./docs/cli-reference/interface/ethernet/switch/#mirror-target), [`rspan`](./docs/cli-reference/interface/ethernet/switch/#rspan), [`rspan-ingress-vlan-id`](./docs/cli-reference/interface/ethernet/switch/#rspan-ingress-vlan-id) and [`rspan-egress-vlan-id`](./docs/cli-reference/interface/ethernet/switch/#rspan-egress-vlan-id) in `/interface/ethernet/switch`, `mirror-ingress` and `mirror-egress` in `/interface/ethernet/switch/port`, and `mirror` in `/interface/ethernet/switch/rule`.

### Mirroring examples

#### Port-based mirroring

Several source ports can be mirrored, and for each port you can choose whether to mirror incoming traffic, outgoing traffic or both. In this example, incoming and outgoing traffic of **ether2** is copied and sent to **ether3** for monitoring or analysis.

```ros
/interface/ethernet/switch/port
set ether2 mirror-egress=yes mirror-ingress=yes
/interface/ethernet/switch
set switch1 mirror-target=ether3
```

#### VLAN-based mirroring

Switch rules can mirror packets from several interfaces, selected with the `ports` setting. They can also match more detailed criteria, such as the VLAN ID, MAC or IP address, or TCP or UDP port. Only **ingress** packets are mirrored to the `mirror-target` interface. This example mirrors incoming VLAN 11 traffic of **ether1** and sends the copies to **ether3**. A switch rule with a `vlan-id` condition needs [bridge VLAN filtering](./docs/bridging-and-switching/#bridge-vlan-filtering) enabled.

```ros
/interface/bridge
set bridge1 vlan-filtering=yes
/interface/ethernet/switch
set switch1 mirror-target=ether3
/interface/ethernet/switch/rule
add mirror=yes ports=ether1 switch=switch1 vlan-id=11
```

#### MAC-based mirroring

This example mirrors incoming traffic of **ether1** with 64:D1:54:D9:27:E6 as the destination or source MAC address, and sends the copies to **ether3**.

```ros
/interface/ethernet/switch
set switch1 mirror-target=ether3
/interface/ethernet/switch/rule
add mirror=yes ports=ether1 switch=switch1 \
    dst-mac-address=64:D1:54:D9:27:E6/FF:FF:FF:FF:FF:FF
add mirror=yes ports=ether1 switch=switch1 \
    src-mac-address=64:D1:54:D9:27:E6/FF:FF:FF:FF:FF:FF
```

#### IP-based mirroring

This example mirrors incoming traffic of **ether1** with a destination or source IP address in 192.168.88.0/24, and sends the copies to **ether3**.

```ros
/interface/ethernet/switch
set switch1 mirror-target=ether3
/interface/ethernet/switch/rule
add mirror=yes ports=ether1 switch=switch1 src-address=192.168.88.0/24
add mirror=yes ports=ether1 switch=switch1 dst-address=192.168.88.0/24
```

For all parameters that can match packets, see [Switch rules (ACL)](./docs/bridging-and-switching/marvell-prestera-switch-chip-features/#switch-rules-acl).

#### Remote Switch Port Analyzer

This example mirrors incoming and outgoing traffic of **ether2**. The copies are put into 802.1Q VLAN 999 and sent out of **ether3**. If the original traffic already has a VLAN tag, RSPAN adds another VLAN tag as the outer tag, so the mirrored traffic has two tags. If the `mirror-target` port is in a VLAN filtering bridge, it does not have to be a tagged member of the VLAN in `/interface/bridge/vlan` for RSPAN.

```ros
/interface/ethernet/switch/port
set ether2 mirror-egress=yes mirror-ingress=yes
/interface/ethernet/switch
set switch1 mirror-target=ether3 rspan=yes rspan-egress-vlan-id=999 \
    rspan-ingress-vlan-id=999
```

## Traffic shaping

Switch rules can limit ingress traffic that matches certain parameters, and ingress and egress traffic can be limited per port. Ingress traffic is limited by a policer, egress traffic by a shaper. The ingress policer drops received traffic that exceeds the limit. This can affect the TCP congestion control of the end hosts, and the achieved bandwidth can be lower than the limit. The egress shaper queues packets that exceed the limit instead of dropping them. It also drops packets when the output queue is full, but it uses the set throughput better. The port settings are [`ingress-rate`](./docs/cli-reference/interface/ethernet/switch/port/#ingress-rate) and [`egress-rate`](./docs/cli-reference/interface/ethernet/switch/port/#egress-rate), the rule setting is [`rate`](./docs/cli-reference/interface/ethernet/switch/rule/#rate).

### Port-based traffic policer and shaper

```ros
/interface/ethernet/switch/port
set ether1 ingress-rate=10M egress-rate=5M
```

### MAC-based traffic policer

```ros
/interface/ethernet/switch/rule
add ports=ether1 switch=switch1 \
    src-mac-address=64:D1:54:D9:27:E6/FF:FF:FF:FF:FF:FF rate=10M
```

### VLAN-based traffic policer

```ros
/interface/bridge
set bridge1 vlan-filtering=yes
/interface/ethernet/switch/rule
add ports=ether1 switch=switch1 vlan-id=11 rate=10M
```

:::danger
With `vlan-filtering` enabled, the bridge filters traffic to the CPU. Before you enable VLAN filtering, set up a [management port](./docs/bridging-and-switching/#management-access-configuration).
:::

### Protocol-based traffic policer

```ros
/interface/ethernet/switch/rule
add ports=ether1 switch=switch1 mac-protocol=ipx rate=10M
```

For all parameters that can match packets, see [Switch rules (ACL)](./docs/bridging-and-switching/marvell-prestera-switch-chip-features/#switch-rules-acl).

:::warning
QoS with switch rules uses the switch rule table. See the [Models](./docs/bridging-and-switching/marvell-prestera-switch-chip-features/#models) table for the number of rules each device supports.
:::

:::danger
Because of hardware limitations, the `egress-rate` and `storm-rate` settings do not work correctly on 10 Gbps switch ports that are linked at 10 Mbps, 100 Mbps, 1 Gbps, 2.5 Gbps or 5 Gbps. This applies to the 98DX224S, 98DX226S, 98DX2528 and 98DX3236 switch chips.
:::

## Traffic storm control

A traffic storm happens when certain frames are flooded on the network continuously. Storm control is usually configured on non-uplink ports, to limit incoming storm traffic on those ports. This protects the whole switch and its ports from the effects of traffic storms.

For example, if a network loop is created and no loop avoidance mechanism is used (such as the [Spanning Tree Protocol](./docs/bridging-and-switching/user-guides/spanning-tree-protocol/)), broadcast or multicast frames can quickly overwhelm the network, degrade its performance or even break it completely. MikroTik devices with a Marvell Prestera switch chip can limit broadcast, unknown multicast and unknown unicast traffic. Unicast traffic is unknown when the switch has no host entry for the destination MAC address. Multicast traffic is unknown when the switch has no multicast group entry in `/interface/bridge/mdb`. Apply storm control settings to ingress ports; the traffic leaving the switch is then limited.

![A traffic storm: broadcast frames flood all ports of a switch](./img/marvell-prestera-switch-chip-features-02.webp)

Storm control is set per port in `/interface/ethernet/switch/port`:

- [`storm-rate`](./docs/cli-reference/interface/ethernet/switch/port/#storm-rate) sets the limit as a percentage of the link speed (default `100`).
- [`limit-broadcasts`](./docs/cli-reference/interface/ethernet/switch/port/#limit-broadcasts) (default `yes`), [`limit-unknown-multicasts`](./docs/cli-reference/interface/ethernet/switch/port/#limit-unknown-multicasts) (default `no`) and [`limit-unknown-unicasts`](./docs/cli-reference/interface/ethernet/switch/port/#limit-unknown-unicasts) (default `no`) select the traffic types that the limit applies to.

:::warning
The storm control parameter is a percentage (%) of the link speed. With a 1 Gbps link, `storm-rate=10` forwards only 100 Mbps of broadcast, unknown multicast and unknown unicast traffic.
:::

:::danger
Devices with the 98DX224S, 98DX226S, 98DX2528 and 98DX3236 switch chips cannot tell unknown multicast traffic from other multicast traffic. For example, the CRS326-24G-2S+ limits all multicast traffic when `limit-unknown-multicasts` and `storm-rate` are used. Other devices, for example the CRS317-1G-16S+, limit with `limit-unknown-multicasts` only unknown multicast traffic (addresses that are not in `/interface/bridge/mdb`).
:::

For example, to limit broadcast and unknown unicast traffic on ether1 (1 Gbps) to 1% (10 Mbps):

```ros
/interface/ethernet/switch/port
set ether1 storm-rate=1 limit-broadcasts=yes limit-unknown-unicasts=yes
```

:::warning
Because of hardware limitations, the `egress-rate` and `storm-rate` settings do not work correctly on 10 Gbps switch ports that are linked at 10 Mbps, 100 Mbps, 1 Gbps, 2.5 Gbps or 5 Gbps. This applies to the 98DX224S, 98DX226S, 98DX2528 and 98DX3236 switch chips.
:::

## MPLS hardware offloading

:::warning
MPLS hardware offloading is not available: RouterOS does not offload MPLS functions to the switch chip.
:::

## Switch rules (ACL)

An access control list holds ingress and egress policy engines. It is an advanced tool for wire-speed packet filtering, forwarding and modification, based on conditions on Layer 2, Layer 3 and Layer 4 protocol header fields. See the [Models](./docs/bridging-and-switching/marvell-prestera-switch-chip-features/#models) table for the number of rules each device supports. All rule properties are described in [`/interface/ethernet/switch/rule`](./docs/cli-reference/interface/ethernet/switch/rule/).

The switch checks the rules for each received packet until one matches. If several rules can match, only the first one acts. A rule without action parameters accepts the packet.

Features such as IGMP snooping, DHCP snooping, RoMON, PTP or loop-protect can create dynamic switch rules. Each dynamic rule has a `comment` that names the feature that created it, so you can tell them apart in the rule table. Dynamic rules that redirect or copy traffic to the CPU use the CPU high-priority queue. Take these rules into account when you add new rules: use the `place-before` property when you create a rule, or the `move` command to change the rule order.

:::warning
L3 and L4 conditions do not require `mac-protocol` to be set to an IP version. However, set `mac-protocol=ip` or `mac-protocol=ipv6` when you filter IP packets.
:::

:::danger
When switch rules are changed (added, removed, disabled, enabled or moved), the existing switch rules are inactive for a short time. Some packets can leak through during the change.
:::

### Action parameters

- copy-to-cpu
- redirect-to-cpu
- cpu-high-priority
- mirror
- new-dst-ports (can be used to drop packets)
- new-vlan-id
- new-vlan-priority (legacy, use new-qos-profile instead)
- new-vrf
- new-qos-profile
- keep-qos-fields
- rate

### Layer 2 condition parameters

- dst-mac-address
- mac-protocol
- src-mac-address
- vlan-id
- vlan-header
- vlan-priority

### Layer 3 condition parameters

- dscp
- protocol
- IPv4 conditions:
  - dst-address
  - src-address
- IPv6 conditions:
  - dst-address6
  - flow-label
  - src-address6
  - traffic-class

### Layer 4 condition parameters

- dst-port
- src-port

:::warning
For VLAN-related conditions and actions to work, enable `vlan-filtering` on the bridge interface and make sure that hardware offloading is enabled on the ports. Otherwise, these parameters have no effect.
:::

:::warning
When the `ether-type` of the bridge interface is `0x8100`, VLAN-related switch rules (including `vlan-id` and `new-vlan-id`) apply to frames with a regular (customer) VLAN tag (TPID 0x8100). When `ether-type` is `0x88a8`, switch rules apply to frames with an 802.1ad service tag (TPID 0x88a8).
:::

### Rule counters

Each switch rule counts the packets and bytes it has matched. Use the counters to check whether a rule works as expected and how much traffic it handles.

For example, two rules on ether2: the first drops ICMP packets to 192.168.99.3, the second only counts the other ICMP packets:

```ros
/interface/ethernet/switch/rule
add switch=switch1 ports=ether2 mac-protocol=ip protocol=icmp \
    dst-address=192.168.99.3/32 new-dst-ports="" \
    comment="drop ICMP to 192.168.99.3"
add switch=switch1 ports=ether2 mac-protocol=ip protocol=icmp \
    comment="count other ICMP"
```

The default `print` command does not show the counters. To show them, use `print stats` in `/interface/ethernet/switch/rule`:

```ros
[admin@MikroTik] > /interface/ethernet/switch/rule/print stats
Columns: SWITCH, COPY-TO-CPU, REDIRECT-TO-CPU, BYTES, PACKETS
# SWITCH   COPY-TO-CPU  REDIRECT-TO-CPU  BYTES  PACKETS
;;; drop ICMP to 192.168.99.3
0 switch1  no           no                 222        3
;;; count other ICMP
1 switch1  no           no                 370        5
```

Here, the first rule dropped 3 packets (222 bytes), and the second rule counted 5 packets (370 bytes).

Use the `reset-counters` command to clear the counters of selected rules:

```ros
[admin@MikroTik] > /interface/ethernet/switch/rule/reset-counters [find comment="count other ICMP"]
[admin@MikroTik] > /interface/ethernet/switch/rule/print stats
Columns: SWITCH, COPY-TO-CPU, REDIRECT-TO-CPU, BYTES, PACKETS
# SWITCH   COPY-TO-CPU  REDIRECT-TO-CPU  BYTES  PACKETS
;;; drop ICMP to 192.168.99.3
0 switch1  no           no                 222        3
;;; count other ICMP
1 switch1  no           no                   0        0
```

To clear the counters of all rules at once, use `reset-counters [find]`.

WinBox shows the same counters in the **Statistics** tab of a rule window, together with byte and packet rate graphs. The **Reset Counters** and **Reset All Counters** commands are in the rule window. Switches that do not count switch rule traffic do not show the counters or the reset commands.

## Port security

A switch port can be limited to certain MAC addresses. For example, to allow only the 64:D1:54:81:EF:8E MAC address on **ether1**, start by switching several ports together. In this example, 64:D1:54:81:EF:8E is behind **ether1**.

Create switch rules that allow the MAC address and drop all other traffic received on **ether1** (ingress traffic):

```ros
/interface/ethernet/switch/rule
add ports=ether1 src-mac-address=64:D1:54:81:EF:8E/FF:FF:FF:FF:FF:FF \
    switch=switch1
add new-dst-ports="" ports=ether1 switch=switch1
```

Egress traffic can still carry information that must not reach devices with unknown MAC addresses. With the ports switched, disable MAC learning and unknown unicast flooding on **ether1**:

```ros
/interface/bridge
add name=bridge1
/interface/bridge/port
add bridge=bridge1 interface=ether1 hw=yes learn=no \
    unknown-unicast-flood=no
add bridge=bridge1 interface=ether2 hw=yes
```

With MAC learning disabled, add a static host entry for 64:D1:54:81:EF:8E (egress traffic):

```ros
/interface/bridge/host
add bridge=bridge1 interface=ether1 mac-address=64:D1:54:81:EF:8E
```

Only the allowed device can now send traffic through ether1.

:::warning
Broadcast and multicast traffic is still sent out of **ether1**. To prevent it, use the `broadcast-flood` and `unknown-multicast-flood` parameters. Some solutions, such as streaming protocols and DHCP, can depend on these settings.
:::

## Dual boot

Dual boot lets you choose the operating system of a CRS3xx series switch: RouterOS or SwOS. Change the operating system with:

- The command line (`/system/routerboard/settings/set boot-os=swos`)
- WinBox
- WebFig
- The serial console

For more about SwOS, see the [SwOS manual](./docs/bridging-and-switching/swos/).

:::warning
To check whether a model can boot SwOS, see [Dual boot operation](./docs/bridging-and-switching/swos/crs3/#dual-boot-operation) in the SwOS manual and the "Operating System" line in the specifications on the product page.
:::

## Configuring SwOS using RouterOS

From RouterOS, you can load, save and reset the SwOS configuration of CRS3xx series switches, upgrade SwOS and set its IP address:

- Save the configuration with `/system/swos/save-config`.

:::warning
The configuration is saved on the same device as the `swos.config` file. Download the file from the device, because the file is removed after a reboot.
:::

- Load the configuration with `/system/swos/load-config`.
- Change the password with `/system/swos/password`.
- Reset the configuration with `/system/swos/reset-config`.
- Upgrade SwOS from RouterOS with `/system/swos/upgrade`.

:::warning
The upgrade command installs the latest available SwOS primary backup version. Make sure that the device has Internet access for the upgrade to work. When the device boots into SwOS, its version number includes the letter "p", which marks a primary backup version. You can then install the latest SwOS secondary main version from the SwOS "Upgrade" menu.
:::

:::warning
Device mode restricts switching between SwOS and RouterOS on dual-boot devices. To allow it, enable the `routerboard` feature with `/system/device-mode/update routerboard=yes`, and confirm the change with physical access to the device (a button press or a power cycle). See [Device mode](./docs/system-information-and-utilities/device-mode/).
:::

The SwOS settings (address acquisition mode, static IP address, identity and the `allow-from` access limits) are in `/system/swos`. They are described in [`/system/swos`](./docs/cli-reference/system/swos/).

## See also

- [Basic VLAN switching](./docs/bridging-and-switching/user-guides/basic-vlan-switching/)
- [Bridge hardware offloading](./docs/bridging-and-switching/#bridge-hardware-offloading)
- [L3 Hardware Offloading](./docs/bridging-and-switching/l3-hardware-offloading/)
- [Quality of Service](./docs/bridging-and-switching/quality-of-service/)
- [Spanning Tree Protocol](./docs/bridging-and-switching/user-guides/spanning-tree-protocol/)
- [MTU in RouterOS](./docs/hardware/mtu-in-routeros/)
- [Layer 2 misconfiguration](./docs/bridging-and-switching/user-guides/layer2-misconfiguration/)
- [Bridge VLAN table](./docs/bridging-and-switching/user-guides/bridge-vlan-table/)
- [Bridge IGMP/MLD snooping](./docs/bridging-and-switching/user-guides/bridge-igmp-mld-snooping/)
- [Multi-chassis Link Aggregation Group](./docs/high-availability-solutions/multi-chassis-link-aggregation-group/)
