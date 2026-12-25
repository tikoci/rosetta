# Quality of Service

> Switch chip Quality of Service (QoS) on MikroTik devices with Marvell Prestera switch chips: QoS profiles, DSCP and PCP trust, maps, switch rule marking, Tx queues and scheduling, CPU queues, WRED, ECN, PFC and...

# Quality of Service

This page describes the switch chip **Quality of Service (QoS)** in RouterOS for devices with **[Marvell Prestera switch chips](./docs/bridging-and-switching/marvell-prestera-switch-chip-features.md)**. The switch chip applies it to the packets it forwards between switch ports; packets sent to the CPU use separate queues (see To CPU QoS).

QoS is a set of switch features that prioritize traffic and share the switch resources, so that critical data flows with low latency.

Different applications need different treatment. Voice and video need low latency and little packet loss, while file transfers and other data tolerate more latency and some loss.

The switch identifies the type of each packet and assigns it a priority. It uses the priority to choose the transmit queue, to send higher-priority traffic first, and to set the priority fields in the packet headers.

RouterOS supports these QoS features:

1. **QoS Marking.** QoS profile matching by ingress packet header, then egress header modification according to the assigned QoS profile.
2. **QoS Enforcement.** Avoid or resolve congestion based on the assigned QoS profile and traffic shaping.
3. **QoS Policy.** Assign QoS profiles with ACL rules.
4. Active Queue Management: **WRED** (Weighted Random Early Detection), **ECN** notification and processing, **PFC** (Priority-based Flow Control).
5. Traffic shaping.

## Automatic settings and lossless traffic

Most QoS settings default to `auto`, so RouterOS picks the settings that work best for the setup. Hardware resources are finite, but active queue management with ECN and PFC can prevent packet loss ("lossless" traffic classes) when all connected devices support these features and are configured for them.

:::info
Not all devices support lossless traffic. Check the QoS device support table.
:::

- QoS Settings: `lossless-traffic-class` lists the lossless traffic classes, and `lossless-buffers` reserves queue resources for them. Both can stay `auto`.
- QoS Monitor: shows the shared pool usage for lossy and lossless traffic separately.
- Tx Queue: the queues have no shared pool index; RouterOS selects the shared pool from the traffic type (lossy or lossless).
- QoS Profile: `automap` (on by default) maps the profile's PCP and DSCP values to the profile. RouterOS adds dynamic entries (`D` flag) to `/interface/ethernet/switch/qos/map/ip` and `/interface/ethernet/switch/qos/map/vlan`, so a QoS profile with `dscp=46` applies to packets with DSCP 46 received on trusted ports. A static map entry for the same value replaces the dynamic one.

## QoS terminology

This section defines the key terms and abbreviations used throughout this documentation:

- **QoS** - Quality of Service, a collection of features that allows network administrators to prioritize traffic and allocate network resources.
- **ACL** - Access Control List, a set of switch rules used to filter network traffic based on specified criteria.
- **AQM** - Active Queue Management, a congestion control mechanism that manages traffic flow by dropping or marking packets before queue overflow occurs.
- **DSCP** - Differentiated Services Code Point, a 6-bit field in the IP header used to prioritize network traffic.
- **ECN** - Explicit Congestion Notification, a mechanism that allows routers to signal congestion to endpoint devices without dropping packets.
- **ETS** - Enhanced Transmission Selection, a traffic scheduling method that uses weighted round-robin to allocate bandwidth among the queues of a group.
- **PCP** - Priority Code Point, a 3-bit field in the VLAN header used to prioritize traffic within a VLAN.
- **PFC** - Priority-based Flow Control (IEEE 802.1Qbb), a flow control mechanism that pauses traffic on specific priority queues to prevent packet loss.
- **RoCE** - RDMA over Converged Ethernet, a protocol that enables remote direct memory access over Ethernet networks.
- **WRED** - Weighted Random Early Detection, a congestion avoidance mechanism that randomly drops packets as a queue approaches capacity.
- **/in/eth/sw/** - A CLI shortcut for `/interface/ethernet/switch/`.

## QoS enhancements in new generation Marvell Prestera switch chips

MikroTik devices with new generation Marvell Prestera switch chips (for example, the CRS8xx series, which runs the [switch-marvell package](./docs/getting-started/installation-and-upgrade/packages.md#extra-packages)) offer a new approach to QoS enforcement. Previous models required making a tradeoff between guaranteed and shared Tx queue buffers. By increasing the shared buffer percentage, the device can absorb larger traffic bursts, but at the same time, one congested port can occupy all shared buffers, limiting the QoS capabilities of other ports. Using the new generation switch chips enables the best of both worlds by introducing **Dynamic Buffers**. A switch chip dynamically adjusts port and queue buffer limits based on the current congestion level. If there is no congestion within the device, a single port can absorb a large burst of traffic, preventing packet loss. When the Tx queue size increases across multiple ports, the device reduces per-port and per-queue limits, enforcing fair use of shared resources while ensuring enough buffers for non-congested queues to continue forwarding traffic. The entire process is automated, requiring zero configuration from the user.

Another improvement in the new generation Marvell Prestera switch chips is eliminating the shortage of enqueued packet descriptors for storing control data. The previous generation devices had Packet Cap and Use stats. When a device received a burst of small packets, it could start tail-dropping packets due to hitting Packet Cap, even though it had enough queue buffers to store the payload. The new generation devices ensure there is always enough memory to store control data, leaving the Dynamic Buffer size as the only limiting factor. For this reason, the new generation devices have no Packet Cap/Use stats.

New generation devices require QoS HW Offloading to be enabled at all times (**qos-hw-offloading=yes**). RouterOS ignores user requests to disable it while keeping the field for backward compatibility.

## QoS device support

<WideTable>

| Switch Chip | Models | QoS Profiles | QoS Maps | Tx Managers | WRED | ECN | PFC | Lossless Buffers | Dynamic Buffers | Port/Queue Usage Stats |
| :-- | :-- | --: | --: | --: | :-- | :-- | :-- | :-- | :-- | :-- |
| **98DX3236** | CRS305-1G-4S+IN  CRS326-24G-2S+ (RM/IN)  CRS328-24P-4S+RM  CRS328-4C-20S-4S+RM | 128 | 1 | 8 |  |  |  |  |  | Current values |
| **98DX226S** | CRS305-1G-4S+OUT (FiberBox Plus)  CRS310-1G-5S-4S+ (netFiber 9/IN)  CRS310-8G+2S+IN  CRS318-16P-2S+OUT (netPower 16P)  CRS320-8P-8B-4S+RM  CRS418-8P-8G-2S+RM  CRS418-8P-8G-2S+5axQ2axQ-RM | 128 | 1 | 8 |  |  |  |  |  | Current values |
| **98DX224S** | CRS318-1Fi-15Fr-2S-OUT (netPower 15FR) | 128 | 1 | 8 |  |  |  |  |  | Current values |
| **98DX2528** | CRS304-4XG-IN | 128 | 1 | 8 |  |  |  |  |  | Current values |
| **98DX8525** | CCR2216-1G-12XS-2XQ  CRS518-16XS-2XQ-RM | 1024 | 12 | 15 | ✔ | ✔ | ✔ | ✔ |  | Max fill <sup>1</sup> |
| **98DX4310** | CRS504-4XQ (IN/OUT)  CRS510-8XS-2XQ-IN  RDS2216-2XG-4S+4XS-2XQ | 1024 | 12 | 15 | ✔ | ✔ | ✔ | ✔ |  | Max fill <sup>1</sup> |
| **98DX8208** | CRS309-1G-8S+IN | 1024 | 12 | 15 | ✔ | ✔ | ✔ | ✔ |  | Current values <sup>2</sup> |
| **98DX8212** | CRS312-4C+8XG-RM | 1024 | 12 | 15 | ✔ | ✔ | ✔ | ✔ |  | Current values <sup>2</sup> |
| **98DX8216** | CRS317-1G-16S+RM | 1024 | 12 | 15 | ✔ | ✔ | ✔ | ✔ |  | Current values <sup>2</sup> |
| **98DX8332** | CRS326-24S+2Q+RM  CRS326-4C+20G+2Q+RM | 1024 | 12 | 15 | ✔ | ✔ | ✔ | ✔ |  | Current values <sup>2</sup> |
| **98DX3257** | CRS354-48G-4S+2Q+RM  CRS354-48P-4S+2Q+RM | 1024 | 12 | 15 | ✔ | ✔ | ✔ | ✔ |  | Current values <sup>2</sup> |
| **98DX3255** | CCR2116-12G-4S+ | 1024 | 12 | 15 | ✔ | ✔ | ✔ | ✔ |  | Current values <sup>2</sup> |
| **98CX8410** | CRS520-4XS-16XQ-RM | 1024 | 12 | 15 | ✔ | ✔ | ✔ | ✔ |  | Unavailable <sup>3</sup> |
| **98DX7335** | CRS812-8DS-2DQ-2DDQ-RM  CRS804-4DDQ-hRM | 1024 | 12 | 15 | ✔ | ✔ | ✔ | ✔ | ✔ | Current values + Max fill |

</WideTable>

<sup>**1**</sup> The device gathers max queue fill statistics instead of displaying the current usage values. Use the `reset-counters` command to clear those stats.  
<sup>**2**</sup> Due to hardware limitations, some switch chip models may experience temporary traffic flow disruption while reading or polling QoS port/queue usage data.  
<sup>**3**</sup> Usage data for individual queues on a port is unavailable; only the aggregate total usage for the entire physical port can be accessed.

## Applications and usage examples

### Basic configuration example

This example configures one QoS level for VoIP (IP telephony) on top of the standard best-effort class. It uses a CRS326-24G-2S+ with this setup:

- All ports are bridged and use [VLAN filtering](./docs/bridging-and-switching.md#bridge-vlan-filtering).
- `sfp-sfpplus2` is a VLAN trunk to another switch.
- `ether2` to `ether9` connect IP phones.
- `ether10` to `ether24` connect other hosts.

First, define a QoS profile. The profile sets the traffic class (the transmit queue) and the DSCP and PCP values for forwarded packets on egress:

```ros
/interface/ethernet/switch/qos/profile
add dscp=46 name=voip pcp=5 traffic-class=5
```

Next, assign the `voip` profile to the IP phone ports. The profile applies to the packets received on these ports. All other Ethernet ports use the `default` profile (`dscp=0`, `pcp=0`):

```ros
/interface/ethernet/switch/qos/port
set ether2,ether3,ether4,ether5,ether6,ether7,ether8,ether9 profile=voip
```

The trunk port receives both types of traffic. To tell them apart, trust the DSCP and PCP fields of the received packets:

```ros
/interface/ethernet/switch/qos/port
set sfp-sfpplus2 trust-l3=trust trust-l2=trust
```

The `voip` profile maps DSCP 46 and PCP 5 to itself (`automap=yes`, the default), so trusted ports need no map entries. The maps show the dynamic entries:

```ros
[admin@MikroTik] > /interface/ethernet/switch/qos/map/ip/print
Flags: D - DYNAMIC; H - HW-OFFLOADED
Columns: MAP, DSCP, PROFILE
#    MAP      DSCP  PROFILE
0 DH default    46  voip   
[admin@MikroTik] > /interface/ethernet/switch/qos/map/vlan/print
Flags: D - DYNAMIC; H - HW-OFFLOADED
Columns: MAP, PCP, DEI-ONLY, PROFILE
#    MAP      PCP  DEI-ONLY  PROFILE
0 DH default    5  no        voip   
```

To map other values to the profile, or to use a profile with `automap=no`, add static map entries:

```ros
/interface/ethernet/switch/qos/map/ip
add dscp=46 profile=voip

/interface/ethernet/switch/qos/map/vlan
add pcp=5 profile=voip
```

Check the port QoS settings:

```ros
[admin@MikroTik] > /interface/ethernet/switch/qos/port/print
Flags: R - RUNNING
Columns: NAME, SWITCH, PROFILE, MAP, TRUST-L2, TRUST-L3, TX-MANAGER
 #   NAME          SWITCH   PROFILE  MAP      TRUST-L2  TRUST-L3  TX-MANAGER
 0 R ether1        switch1  default  default  ignore    ignore    default   
 1 R ether2        switch1  voip     default  ignore    ignore    default   
 2 R ether3        switch1  voip     default  ignore    ignore    default   
 3   ether4        switch1  voip     default  ignore    ignore    default   
 4   ether5        switch1  voip     default  ignore    ignore    default   
 5   ether6        switch1  voip     default  ignore    ignore    default   
 6   ether7        switch1  voip     default  ignore    ignore    default   
 7   ether8        switch1  voip     default  ignore    ignore    default   
 8   ether9        switch1  voip     default  ignore    ignore    default   
 9   ether10       switch1  default  default  ignore    ignore    default   
10   ether11       switch1  default  default  ignore    ignore    default   
11   ether12       switch1  default  default  ignore    ignore    default   
12   ether13       switch1  default  default  ignore    ignore    default   
13   ether14       switch1  default  default  ignore    ignore    default   
14   ether15       switch1  default  default  ignore    ignore    default   
15   ether16       switch1  default  default  ignore    ignore    default   
16   ether17       switch1  default  default  ignore    ignore    default   
17   ether18       switch1  default  default  ignore    ignore    default   
18   ether19       switch1  default  default  ignore    ignore    default   
19   ether20       switch1  default  default  ignore    ignore    default   
20   ether21       switch1  default  default  ignore    ignore    default   
21   ether22       switch1  default  default  ignore    ignore    default   
22   ether23       switch1  default  default  ignore    ignore    default   
23   ether24       switch1  default  default  ignore    ignore    default   
24 R sfp-sfpplus1  switch1  default  default  ignore    ignore    default   
25 R sfp-sfpplus2  switch1  default  default  trust     trust     default   
26 R switch1-cpu   switch1  default  default  keep      keep      default   
```

With this configuration, packets received on `ether2` to `ether9` are marked with PCP 5 and DSCP 46, and packets received on `ether10` to `ether24` with PCP 0 and DSCP 0. Packets received on `sfp-sfpplus2` with PCP 5 keep PCP 5 and get DSCP 46, while all other packets are marked with PCP 0 and DSCP 0.

## Dante

All QoS-capable MikroTik devices are compatible with Dante audio networking.

Dante hardware uses the following DSCP/Diffserv priority values for traffic prioritization:

| Dante Priority | Usage | DSCP Label | DSCP Value |
| :-- | :-- | :-- | --: |
| High | Time-critical PTP events | CS7 | 56 |
| Medium | Audio, PTP | EF | 46 |
| None | Other traffic | BE | 0 |

This example assumes the switch is using its default configuration, which includes a default bridge interface with all Ethernet interfaces added as bridge ports. Any of these interfaces can be used for Dante.

First, create QoS profiles for the Dante traffic classes. The built-in `default` profile corresponds to Dante's None priority.

```ros
/interface/ethernet/switch/qos/profile
add name=dante-ptp dscp=56 pcp=7 traffic-class=7
add name=dante-audio dscp=46 pcp=5 traffic-class=5
```

The profiles map DSCP 56 and 46 to themselves (`automap`), so no `/interface/ethernet/switch/qos/map/ip` entries are needed.

Configure the hardware queue to enforce QoS on Dante traffic:

```ros
/interface/ethernet/switch/qos/tx-manager/queue
set [find where traffic-class=7] schedule=strict-priority
set [find where traffic-class=5] schedule=strict-priority
```

Dante's High and Medium priority traffic is scheduled in strict priority order. The device transmits time-critical PTP packets until queue7 is empty, then audio (queue5). Other traffic is transmitted only when the PTP and audio queues are empty.

Then trust the DSCP field of received IP packets on all ports, and keep the DSCP value in forwarded packets:

```ros
/interface/ethernet/switch/qos/port
set [find] trust-l3=keep
```

When Dante runs in multicast mode, enable [IGMP snooping](./docs/bridging-and-switching/user-guides/bridge-igmp-mld-snooping.md) on the bridge. The switch then sends the multicast traffic only to the ports with subscribed devices instead of flooding it. Also enable an IGMP querier (unless another device in the LAN already is one), set the query interval, and turn on fast leave:

```ros
/interface/bridge
set [find name=bridge] igmp-snooping=yes multicast-querier=yes \
    query-interval=60s

/interface/bridge/port
set [find] fast-leave=yes
```

## RDMA over Converged Ethernet (RoCE)

RoCE enables direct memory access to remote storage systems over Ethernet networks without involving the host CPU. This significantly reduces latency and CPU overhead, making RoCE ideal for high-performance computing and data center environments. RoCE also allows a converged network where various services (such as data storage, networking, and multimedia) run over a single Ethernet infrastructure, simplifying network management and reducing the cost and complexity of maintaining separate networks.

RoCE achieves this through the use of **ECN** and **PFC** mechanisms. These features help prevent network congestion and packet loss, ensuring reliable, lossless communication. See the QoS device support table for compatible switches. Any switch that has ECN and PFC as supported is compatible with RoCE. While the switch can support a RoCE environment, the end hosts must also be compatible with the RoCE protocol and equipped with RDMA-capable network interface cards (NICs).

There are two main versions of RoCE. RoCEv1 operates as an Ethernet link layer protocol and uses Ethertype 0x8915. RoCEv2 works over standard IP networks, using UDP destination port number 4791. ECN bits in the IP header are marked to signal network congestion, and a Congestion Notification Packet (CNP) is used to acknowledge congestion to the sender. For traffic prioritization, DSCP 26 is used for RoCEv2 traffic, while DSCP 48 is used for CNPs.

The following example configures lossless RoCEv2 with PFC and ECN on four 100 Gbit/s ports. It assumes that the switch has its default configuration, with a bridge that has all Ethernet interfaces as bridge ports.

The hosts take part in the configuration. Each host marks its RoCEv2 packets with DSCP 26 and as ECN-capable, trusts the DSCP value of received packets, and runs PFC on priority 3. Without the marking, the packets stay in the default traffic class, and PFC does not protect them. For a host configuration with NVIDIA ConnectX adapters, see [NVIDIA DGX Spark clusters](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/).

First, create the profiles. Non-RoCE traffic stays in the existing `default` profile with traffic class 1, RoCEv2 goes to traffic class 3, and CNP to traffic class 6. The switch maps the DSCP values to these profiles by itself.

```routeros
/interface/ethernet/switch/qos/profile
add dscp=26 name=roce traffic-class=3
add dscp=48 name=cnp traffic-class=6
```

The default queue schedule needs no changes (see Traffic prioritization). Traffic class 3 is in the high-priority group, ahead of traffic class 1 in the low-priority group, so the switch sends RoCEv2 packets first. Traffic class 6 has strict priority, so CNPs reach the senders without waiting behind data.

On a converged network, traffic in the default class, such as user traffic, waits while RoCEv2 traffic fills a link. To give it an equal share instead, put traffic class 1 in the high-priority group with the same weight as traffic class 3 (ETS). When both classes have packets waiting, the switch then sends one packet from each in turn. Either class can still use the whole link while the other one is idle.

```routeros
/interface/ethernet/switch/qos/tx-manager/queue
set [find traffic-class=1] schedule=high-priority-group weight=1
set [find traffic-class=3] schedule=high-priority-group weight=1
```

:::tip
Although using `schedule=low-priority-group` allows you to create separate ETS scheduling and bandwidth allocation for a different set of traffic-classes, it is not recommended to use this setting together with `lldp-dcbx=yes`. The reason is that the ETS Configuration/Recommendation TLVs are designed to handle a single bandwidth allocation across traffic classes, thus `schedule=high-priority-group` should be used instead.
:::

Create a PFC profile for traffic class 3 with a pause threshold of 10% and a resume threshold of 5%.

```routeros
/interface/ethernet/switch/qos/priority-flow-control
add name=pfc-tc3 rx=yes traffic-class=3 tx=yes \
    pause-threshold=10% resume-threshold=5%
```

With these thresholds, the switch pauses a port when the packets it received fill 10% of the lossless buffer pool, and lets the port send again 5% below that. The switch pauses only the ports that send to a congested port, as long as the whole lossless buffer pool stays below its global limit. At that limit, it pauses all ports with a PFC profile at the same time (global XOFF). On switch chips without Dynamic Buffers, keep the pause threshold at 25% or less, so that the pool stays below the limit (see Priority-based flow control (PFC)).

Turn on ECN marking for traffic class 3. When the queue grows, the switch marks RoCEv2 packets, the receiving host answers with CNPs, and the senders slow down before the switch has to pause them. The queues stay short, and the switch sends fewer pause frames. The switch marks packets with its WRED mechanism, where WRED would drop them, so `wred-threshold=high` makes it start to mark as early as the configuration allows. In this configuration, the threshold applies only to ECN marking: no queue drops packets with WRED.

```routeros
/interface/ethernet/switch/qos/tx-manager/queue
set [find traffic-class=3] ecn=yes
/interface/ethernet/switch/qos/settings
set wred-threshold=high
```

ECN does not replace PFC: without PFC, the switch and the hosts drop packets under congestion. A queue with `ecn=yes` is lossless only for ECN-capable packets (see Explicit congestion notification (ECN)).

Set Layer3 trust mode (`trust-l3=keep`) on the switch ports of the RoCEv2 hosts and assign the PFC profile. The example uses 100 Gbit/s QSFP28 ports. Change the port names to match your interfaces.

```routeros
/interface/ethernet/switch/qos/port
set qsfp28-1-1 pfc=pfc-tc3 trust-l3=keep
set qsfp28-2-1 pfc=pfc-tc3 trust-l3=keep
set qsfp28-3-1 pfc=pfc-tc3 trust-l3=keep
set qsfp28-4-1 pfc=pfc-tc3 trust-l3=keep
```

PFC receive needs the egress rate of queue 3 to calculate the pause time. The switch takes it from the link speed: `egress-rate-queue3-actual` in `/interface/ethernet/switch/qos/port/print detail` shows the rate in use.

The switch shares its QoS settings and capabilities with neighboring devices over LLDP with the Data Center Bridging Capability Exchange Protocol (DCBX), which is on by default (`lldp-dcbx=yes`). Hosts without a DCBX agent ignore these announcements: configure their QoS by hand. If DCBX was turned off, turn it on again:

```routeros
/ip/neighbor/discovery-settings
set lldp-dcbx=yes
```

Set the L2MTU for jumbo frames, and an MTU of 9000 on the hosts. RDMA then sends the same data in fewer, larger packets. A change of `l2mtu` restarts the link for a few seconds.

```routeros
/interface/ethernet
set [find switch=switch1] l2mtu=9500
```

To check the configuration, print the QoS settings of the ports. A `;;;` comment line under a port names a setting that the port is missing.

```routeros
/interface/ethernet/switch/qos/port/print
```

PFC and ECN act only under congestion, for example when two hosts send to a third host at the full link rate. Reset the counters, run such a transfer, and read the counters:

```routeros
/interface/ethernet/reset-counters [find name~"qsfp28-.-1"]
/interface/ethernet/print stats where name~"qsfp28-.-1"
```

On a working configuration, `tx-pause` grows on the ports of the sending hosts, and `tx-drop-queue3-packet` and `rx-fcs-error` stay at 0 on all ports. With ECN, the senders slow down first, so the switch sends far fewer pause frames than with PFC alone. The receiving host counts the ECN-marked packets and the CNPs it sends.

For complete switch and host configurations for a cluster of NVIDIA DGX Spark units, with and without PFC, see [NVIDIA DGX Spark clusters](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/).

## QoS marking

### Map ranges

A map entry can list several PCP or DSCP values and ranges, so related values share one entry instead of one entry per value.

In this example, PCP values 0 and 2 use the `default` QoS profile, values 1 and 3-4 use the `streaming` profile, value 5 uses the `voip` profile, and values 6-7 use the `control` profile. The three profiles must exist:

```ros
/interface/ethernet/switch/qos/map/vlan
add pcp=1,3-4 profile=streaming
add pcp=5 profile=voip
add pcp=6-7 profile=control
```

```ros
[admin@MikroTik] > /interface/ethernet/switch/qos/map/vlan/print
Flags: H - HW-OFFLOADED
Columns: MAP, PCP, DEI-ONLY, PROFILE
#   MAP      PCP  DEI-ONLY  PROFILE  
0 H default  1    no        streaming
             3-4                     
1 H default  5    no        voip     
2 H default  6-7  no        control  
```

On the 98DX3236 switch chip, which supports only the built-in `default` map, a user-defined map is accepted but stays inactive (`I` flag).

### Port, profile, and map relation

Each switch port has Layer 2 and Layer 3 trust settings (`trust-l2`, `trust-l3`) that decide how received packets are classified into QoS profiles and which PCP and DSCP values forwarded packets carry. The default for both is `ignore`. The tables list all combinations:

| **qos-trust-l2** | **qos-trust-l3** | Behavior |
| :-- | :-- | :-- |
| **ignore** | **ignore** | The port is considered untrusted. Both headers are ignored, and the port's **profile** is forced to all ingress packets. This is the default setting. |
| **ignore** | **trust** | Trust the Layer 3 header. Use the DSCP field from the IP header of ingress packets for QoS profile lookup (see `/in/eth/sw/qos/map/ip`). If the lookup fails (no QoS profiles are mapped to the given DSCP value), the **default** QoS profile is used (not the switch port's QoS profile). The switch port's **profile** field is used only for non-IP traffic. |
| **ignore** | **keep** | Trust the Layer 3 header. Use the DSCP field from the IP header of ingress packets for QoS profile lookup (see `/in/eth/sw/qos/map/ip`). If the lookup fails, the **default** QoS profile is used. The switch port's **profile** field is used only for non-IP traffic. If the forwarded/routed packet is VLAN-tagged, its PCP value is set from the selected QoS profile. However, the original DSCP value of the packet is kept intact. |
| **trust** | **ignore** | Trust the Layer 2 header, but ignore L3. If an ingress packet is VLAN-tagged, use the PCP field from the VLAN header for QoS profile lookup (see `/in/eth/sw/qos/map/vlan`). If the lookup fails (no QoS profiles are mapped to the given PCP value), the **default** QoS profile is used. The switch port's **profile** field is used only for untagged traffic. |
| **trust** | **trust** | Trust both headers, but Layer 3 has higher precedence. In the case of an IP packet, use the DSCP field for QoS profile lookup (see `/in/eth/sw/qos/map/ip`). If the DSCP-to-QoS lookup fails, use the **default** profile. If the packet is not an IP packet but is VLAN-tagged, use the PCP field from the VLAN header for QoS profile lookup (see `/in/eth/sw/qos/map/vlan`).  If the VLAN-to-QoS lookup fails, use the **default** QoS profile. Non-IP untagged packets use the switch port's **profile**. |
| **trust** | **keep** | The same as **trust+trust**, but the original DSCP value is preserved in forwarded/routed packets. |
| **keep** | **ignore** | Trust the Layer 2 header but ignore L3. If an ingress packet is VLAN-tagged, use the PCP field from the VLAN header for QoS profile lookup (see `/in/eth/sw/qos/map/vlan`). If the lookup fails (no QoS profiles are mapped to the given PCP value), the **default** QoS profile is used. The switch port's **profile** field is used only for untagged traffic. If the packet is VLAN-tagged on both ingress and egress, the original PCP value is kept. |
| **keep** | **trust** | Trust both headers, but Layer 3 has higher precedence. In the case of an IP packet, use the DSCP field for QoS profile lookup (see `/in/eth/sw/qos/map/ip`). If the DSCP-to-QoS lookup fails, use the **default** profile. If the packet is not an IP packet but is VLAN-tagged, use the PCP field from the VLAN header for QoS profile lookup (see `/in/eth/sw/qos/map/vlan`).  If the VLAN-to-QoS lookup fails, use the **default** QoS profile. Non-IP untagged packets use the switch port's **profile**. If the packet is VLAN-tagged on both ingress and egress, the original PCP value is kept. The DSCP value in forwarded/routed packets is set from the selected QoS profile. |
| **keep** | **keep** | Trust both headers, but Layer 3 has higher precedence. In the case of an IP packet, use the DSCP field for QoS profile lookup (see `/in/eth/sw/qos/map/ip`). If the DSCP-to-QoS lookup fails, use the **default** profile. If the packet is not an IP packet but is VLAN-tagged, use the PCP field from the VLAN header for QoS profile lookup (see `/in/eth/sw/qos/map/vlan`).  If the VLAN-to-QoS lookup fails, use the **default** QoS profile. Non-IP untagged packets use the switch port's **profile**. Keep the original PCP of VLAN-tagged packets and the original DSCP of IP packets. |

<WideTable>

| **Port settings** |  | The selected QoS profile and the source for PCP / DSCP field values in forwarded/routed packets |  |  |  |  |  |  |  |  |  |  |  |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| **qos-trust-l2** | **qos-trust-l3** | VLAN-Tagged IP |  |  | Untagged IP |  |  | VLAN-Tagged Non-IP |  |  | Untagged Non-IP |  |  |
|  |  | QoS Profile | PCP | DSCP | QoS Profile | PCP <sup>1</sup> | DSCP | QoS Profile | PCP | DSCP | QoS Profile | PCP <sup>1</sup> | DSCP |
| ignore | ignore | profile | profile | profile | profile | profile | profile | profile | profile | - | profile | profile | - |
| ignore | trust | map/ip | map/ip | map/ip | map/ip | map/ip | map/ip | profile | profile | - | profile | profile | - |
| ignore | keep | `/map/ip` | `/map/ip` | original | `/map/ip` | `/map/ip` | original | profile | profile | - | profile | profile | - |
| trust | ignore | map/vlan | map/vlan | map/vlan | profile | profile | profile | map/vlan | map/vlan | - | profile | profile | - |
| trust | trust | `/map/ip` | `/map/ip` | `/map/ip` | `/map/ip` | `/map/ip` | `/map/ip` | `/map/vlan` | `/map/vlan` | - | profile | profile | - |
| trust | keep | `/map/ip` | `/map/ip` | original | `/map/ip` | `/map/ip` | original | `/map/vlan` | `/map/vlan` | - | profile | profile | - |
| keep | ignore | map/vlan | original | map/vlan | profile | profile | profile | map/vlan | original | - | profile | profile | - |
| keep | trust | map/ip | original | map/ip | map/ip | profile | map/ip | map/vlan | original | - | profile | profile | - |
| keep | keep | map/ip | original | original | map/ip | profile | original | map/vlan | original | - | profile | profile | - |

</WideTable>

<sup>**1**</sup> Applies only when ingress traffic is untagged, but the egress interface requires the frames to be VLAN-tagged.

### QoS marking with switch rules (ACL)

Switch rules (ACL) can assign QoS profiles with `new-qos-profile`. This method allows flexible traffic classification based on various packet attributes.

The following example assigns a QoS profile based on the source MAC address:

```ros
/interface/ethernet/switch/rule
add switch=switch1 ports=ether1,ether2 new-qos-profile=streaming \
    src-mac-address=00:01:02:00:00:00/FF:FF:FF:00:00:00
add switch=switch1 ports=ether1,ether2 new-qos-profile=voip \
    src-mac-address=04:05:06:00:00:00/FF:FF:FF:00:00:00
```

## QoS enforcement

### Hardware queues

Each switch port has eight hardware transmission (Tx) queues (queue0 through queue7). Each queue corresponds to a traffic class (tc0 through tc7) defined by a [QoS profile](./docs/cli-reference/interface/ethernet/switch/qos/profile.md). When a packet enters the switch, it receives a QoS profile assignment, which determines the traffic class and consequently selects the appropriate egress queue for transmission.

Hardware queues have variable sizes configured by the [Transmission Manager](./docs/cli-reference/interface/ethernet/switch/qos/tx-manager.md). Additionally, multiple ports and queues can share resources with each other through a mechanism called *Shared Buffers*. For example, a device with 25 ports has buffer memory sufficient to queue 1200 packets total. If resources are split equally, each port receives 48 exclusive buffers with a maximum of 6 packets per queue (48 divided by 8), which is typically insufficient to absorb even a short traffic burst. However, allocating 50% of buffers for sharing leaves each port with 24 exclusive buffers (3 per queue), while simultaneously allowing a single queue to grow up to 603 buffers (3 exclusive plus 600 shared).

RouterOS enables enabling or disabling the shared pool for each queue individually. This capability helps prevent low-priority traffic from consuming all available hardware memory. Additionally, port buffer limits can restrict a single low-speed port from occupying the entire shared pool. For more details, see [QoS Settings](./docs/cli-reference/interface/ethernet/switch/qos/settings.md) and [Transmission Manager](./docs/cli-reference/interface/ethernet/switch/qos/tx-manager.md).

Switch chips with a lossless pool divide the shared buffers into a lossy and a lossless pool. A traffic class uses the lossless pool when PFC is enabled for it or `lossless-traffic-class` lists it, and the lossy pool otherwise. With `lossless-buffers=auto`, the shared buffers are split evenly between the two pools, so the lossless pool holds half of the memory set by `shared-buffers`. Set `lossless-buffers` explicitly to change the share, for example `lossless-buffers=100%` to give the whole shared pool to lossless traffic. The QoS Monitor shows only the pools that an active traffic class is assigned to.

:::info
The default best-effort traffic class (PCP=0, DSCP=0) is traffic class 1, while the lowest priority traffic (PCP=1) uses traffic class 0.
:::

### To CPU QoS

Prestera switch chips use a separate set of transmit queues for frames destined to the CPU (the control plane). This is independent of the port QoS queues used for forwarded traffic. The switch assigns every trapped packet a CPU code and maps high-priority codes to `queue1`. Every CPU lane has one `queue0` and one `queue1`, and each packet leaves through one of them:

- `queue0` carries regular data traffic sent to the CPU.
- `queue1` is the high-priority queue and is served first.

The separation keeps the control plane responsive when data traffic saturates the CPU. A data packet storm toward the CPU fills `queue0` and can be dropped there, while control traffic in `queue1` continues to be delivered. On boards with several CPU lanes, for example CCR2116 and CRS520, each lane has its own queue pair and RouterOS distributes traffic between the lanes. The TO_CPU counters on these boards report one value per lane.

:::note
TO_CPU traffic uses only two priorities. `queue1` is the highest, unlike the eight port queues where `queue7` is the highest. The port QoS profile, DSCP, and PCP marking of an ingress packet do not affect which TO_CPU queue the packet uses.
:::

#### Default high-priority traffic

The switch assigns the high-priority CPU queue to control traffic trapped by these traffic types:

- Spanning tree BPDUs and other reserved multicast control frames in the `01:80:C2:00:00:0x` range, including LACP, 802.1X, MVRP, LLDP, and MLAG.
- IPv6 ICMP and neighbor discovery.
- ARP broadcast and ARP replies addressed to the router.
- Traffic matched by a switch rule with `cpu-high-priority=yes`.

:::note
Reserved multicast frames are sent to the CPU and prioritized only when the bridge setting `forward-reserved-addresses` is `no`, which is the default. With `forward-reserved-addresses=yes` the bridge forwards these frames instead, so they do not use the high-priority CPU queue. For the full list of reserved addresses and the protocols that use them, see [bridge settings](./docs/bridging-and-switching/#bridge-settings).
:::

RouterOS also creates dynamic ACL rules with `cpu-high-priority=yes` for features that inspect packets in the control plane:

- [IGMP and MLD snooping](./docs/bridging-and-switching/user-guides/bridge-igmp-mld-snooping/).
- [DHCP and DHCPv6 snooping](./docs/bridging-and-switching/#dhcp-snooping-and-dhcp-option-82).
- [ARP inspection](./docs/bridging-and-switching/#arp-inspection-and-ip-source-guard).
- [RA guard](./docs/bridging-and-switching/#ra-guard).
- [Loop protect](./docs/bridging-and-switching/user-guides/loop-protect/).
- [RoMON](./docs/management-tools/romon/).
- [PTP](./docs/system-information-and-utilities/precision-time-protocol/).

All other packets sent to the CPU use `queue0`.

#### View TO_CPU counters

The `switch-cpu` port reports per-queue counters in the [QoS port statistics](./docs/cli-reference/interface/ethernet/switch/qos/port.md):

```ros
/interface/ethernet/switch/qos/port/print stats where name=switch1-cpu
```

The fields to monitor are:

- `tx-queue0-packet` and `tx-queue0-byte` - regular traffic delivered to the CPU.
- `tx-queue1-packet` and `tx-queue1-byte` - high-priority traffic delivered to the CPU.
- `tx-drop-queue0-packet` and `tx-drop-queue1-packet` - packets dropped in the corresponding queue.

Queue0 counters growing while queue1 counters stay flat mean that data traffic is reaching the CPU without high-priority traffic. Queue0 drops under load are expected because the CPU cannot process every packet. Queue1 should keep delivering control traffic.

On boards with several CPU lanes, the same field prints one value per lane. To monitor the changes live, use:

```ros
/interface/ethernet/switch/qos/port/print stats interval=1s \
    proplist=name,tx-queue0-packet,tx-queue1-packet where name~"cpu"
```

#### Prioritize management access with ACL rules

A Layer 2 loop or a broadcast storm can saturate the CPU with data traffic and make the switch unreachable. Prioritize the management traffic so you can still log in, find the cause, and stop the loop. The following rules put SSH and WinBox traffic received on `ether1` into the high-priority CPU queue:

```ros
/interface/ethernet/switch/rule
add switch=switch1 ports=ether1 protocol=tcp dst-port=22 \
    redirect-to-cpu=yes cpu-high-priority=yes
add switch=switch1 ports=ether1 protocol=tcp dst-port=8291 \
    redirect-to-cpu=yes cpu-high-priority=yes
```

Replace `ether1` with the port where management traffic enters the switch. Use `copy-to-cpu=yes` instead of `redirect-to-cpu=yes` when the packet must also be forwarded to its destination.

The same rule structure prioritizes dynamic routing protocol traffic, such as OSPF or BGP. `cpu-high-priority=yes` requires `redirect-to-cpu=yes` or `copy-to-cpu=yes` in the same rule; otherwise RouterOS rejects the rule with `failure: cpu-high-priority requires copy-to-cpu=yes or redirect-to-cpu=yes`.

The packets that a rule sends to the high-priority queue count in `tx-queue1-packet` of the CPU port, and the rule's own counters are in `/interface/ethernet/switch/rule/print stats`.

## Hardware resources

The switch chip has limited hardware resources (memory). Two main hardware resources are relevant to QoS operations:

- **Packet descriptor** - Contains packet control information such as the target port, header modifications, and other metadata.
- **Data buffer** - Memory chunk that stores the actual packet payload. Buffer size varies depending on the switch chip model; typically 256 bytes.

One packet descriptor may use multiple buffers (depending on the payload size), and buffers may be shared by multiple descriptors in cases of multicast or broadcast traffic. If the hardware does not have enough free descriptors or buffers, the packet gets dropped (tail-drop).

Hardware resources can be limited per destination type (multicast/unicast), per port, and per TX queue. When any of these limits are reached, no additional packets can be enqueued for transmission, and subsequent packets get dropped.

Packets dropped because the multicast limit is reached are counted by the `multicast-packet-drop` field in [QoS Monitor](./docs/cli-reference/interface/ethernet/switch/qos/monitor.md).

RouterOS abstracts low-level hardware details, allowing resource limits to be configured either in terms of packets or as a percentage of the total amount. RouterOS automatically calculates the required hardware descriptor and buffer count based on the user-specified packet limit and port's MTU. Additionally, RouterOS includes preconfigured hardware resources, eliminating the need for manual configuration in common QoS scenarios.

:::danger
Modifying any hardware resource allocation parameter at runtime causes a temporary device halt during which no packets can be enqueued or transmitted. Temporary packet loss is expected while the device is forwarding traffic.
:::

## Resource saving (previous generation devices)

:::info
This section applies only to devices that do **not** support **Dynamic Buffers**.
:::

Because hardware resources cannot be reallocated at runtime, RouterOS cannot automatically release queue buffers reserved for inactive ports. These buffers remain unused. However, if you know that a specific port will never be used (for example, it stays physically disconnected), you can manually free the corresponding queue resources by assigning the built-in "offline" tx-manager with minimum resources:

```ros
/interface/ethernet/switch/qos/port
set sfp-sfpplus1 tx-manager=offline
set sfp-sfpplus2 tx-manager=offline
```

:::danger
Do not configure the "offline" tx-manager on the **switch-cpu** port.
:::
:::warning
When configuring the `tx-manager` setting for a QSFP+ or QSFP28 interface, you must apply the same configuration to all four sub-interfaces of that port. For example, if interface qsfp28-1-1 is active and linked at 100Gbps, while sub-interfaces (qsfp28-1-2, qsfp28-1-3, qsfp28-1-4) show a non-running flag, **do not assign the "offline" tx-manager to those non-running sub-interfaces**. Doing so will affect the 100Gbps link as well. However, if none of the four sub-interfaces are running, it is safe to assign the "offline" tx-manager setting.

The four sub-interfaces share one hardware port, so the port `usage` values are the same for all of them. The port `stats` counters are kept per sub-interface.
:::

## Traffic prioritization

The hardware supports two types of traffic transmission prioritization:

- **Strict Priority** - traffic from higher queues is always transmitted first.
- **Enhanced Transmission Selection (ETS)** - multiple queues participate in packet transmission scheduling at the same time using weighted round-robin.

**Strict Priority** queuing is straightforward. If the highest priority queue (Q7) has packets, those are transmitted first. When Q7 is empty, packets from Q6 get transmitted, and so on. The packets from the lowest priority queue (Q0) are transmitted only if all other queues are empty.

The downside of strict prioritization is increased latency in lower queues while "overprioritizing" higher queues. Suppose the acceptable latency of TC5 is 20ms, TC3 - 50ms. Traffic appearing in Q5 gets immediately transmitted due to the strict priority of the queue, adding extra latency to every packet in the lower queues (Q4..Q0). A packet burst in Q5 (for example, the start of a voice call) may temporarily "paralyze" Q3, increasing TC3 latencies over the acceptable 50ms (or even causing packet drops due to a full queue) while TC5 packets get transmitted at &lt;1ms (way below the 20ms limit). Transmitting some TC3 packets in between costs TC5 a little latency and keeps both classes within their limits. That is what **ETS** is for.

**Enhanced Transmission Selection (ETS)** schedules traffic for transmission from multiple queues (group members) in a weighted round-robin manner. A queue's weight sets the number of packets transmitted from the queue in each round. For example, if Q2, Q1, and Q0 are the group members with weights 3, 2 and 1, the scheduler transmits 3 packets from Q2, 2 from Q1, and 1 from Q0. The actual transmission order in each round of the above example is "Q2, Q1, Q0, Q2, Q1, Q2" - for even fairer scheduling.

There are two hardware groups: `low-priority-group` and `high-priority-group`. There is a strict priority ordering between the two groups: the low-priority-group transmits only when *all* queues in the high-priority-group are empty. All queues can also use only one group.

The default (built-in) RouterOS queue setup is: Q3-Q5 share the bandwidth within the high-priority group, where packets are transmitted while Q6 and Q7 are empty. Q0-Q2 are the members of the low-priority-group, where packets are transmitted while Q3-Q7 are empty.

```ros
[admin@MikroTik] > /interface/ethernet/switch/qos/tx-manager/queue/print
Flags: I - INACTIVE, H - HW-OFFLOADED
Columns: TX-MANAGER, TRAFFIC-CLASS, SCHEDULE, WEIGHT, QUEUE-BUFFERS, USE-SHARED-BUFFERS
#   TX-MANAGER  TRAFFIC-CLASS  SCHEDULE             WEIGHT  QUEUE-BUFFERS  USE-SHARED-BUFFERS
0 I default                 0  low-priority-group        1  auto           no                
1 H default                 1  low-priority-group        2  auto           yes               
2 I default                 2  low-priority-group        3  auto           yes               
3 I default                 3  high-priority-group       3  auto           yes               
4 I default                 4  high-priority-group       4  auto           yes               
5 I default                 5  high-priority-group       5  auto           yes               
6 I default                 6  strict-priority              auto           yes               
7 I default                 7  strict-priority              auto           yes               
```

On a CRS326-24G-2S+, a queue is inactive (`I`) while no QoS profile uses its traffic class, so with only the `default` profile, only queue 1 is active.

:::tip
It is recommended that all group members are adjacent to each other.
:::

## Active queue management (AQM)

### Weighted random early detection (WRED)

WRED is a congestion control mechanism that operates on a per-queue basis. It signals congestion events to end-point devices by dropping packets before queue overflow occurs. WRED relies on rate throttling mechanisms in end-points that respond to packet loss, such as TCP/IP.

WRED uses a randomized packet drop algorithm to anticipate congestion events and respond to them by throttling traffic rates before congestion actually happens. The randomness property of WRED prevents throughput collapse caused by global synchronization of TCP flows.

WRED can be enabled or disabled per queue in each Tx Manager. Disable WRED for lossless traffic classes. There is also no reason to enable WRED on high-speed ports where congestion should not occur in the first place.

The behavior is controlled by the WRED threshold (`wred-threshold` in [`/interface/ethernet/switch/qos/settings`](./docs/cli-reference/interface/ethernet/switch/qos/settings/)): a margin below the queue's full shared buffer limit (cap). How the switch applies it depends on the switch chip.

On switch chips without Dynamic Buffers, enabling WRED on a queue lowers its shared cap by the margin, so that enough buffers remain for the other queues. The `queueX-shared-packet-cap` and `queueX-shared-byte-cap` values in `/interface/ethernet/switch/qos/port/print usage` show the lowered cap. Random packet drops begin when queue usage exceeds it:

- `queueX-packet-use > queueX-shared-packet-cap`, or
- `queueX-byte-use > queueX-shared-byte-cap`.

The more the usage exceeds the lowered cap, the higher the packet drop chance becomes, reaching 100% at the lowered cap plus `wred-packet-cap` or `wred-byte-cap` (in `/interface/ethernet/switch/qos/monitor`).

On switch chips with Dynamic Buffers, the switch chip adjusts the queue limits by itself, and the WRED threshold sets the relative queue fill level at which random drops begin.

RouterOS selects the size of the margin from the queue or shared pool capacities. The `wred-threshold` setting chooses between three sizes: `low`, `medium` (default) and `high`. A higher threshold is a larger margin, so drops begin sooner. In some configurations, two or all three settings start drops at the same point:

- On switch chips without Dynamic Buffers, a shared cap cannot go below a minimum value. When the `medium` margin already reaches it, `high` lowers the cap no further, so both start at the same point. Larger `shared-buffers` or `lossless-buffers` values in the QoS settings raise the caps, and the settings then differ again.
- On switch chips with Dynamic Buffers, the switch chip supports only a few fill levels. At low PFC pause thresholds, all `wred-threshold` values can map to the same fill level.

:::danger
WRED requires the respective Tx queue to use shared buffers (**use-shared-buffers=yes**).
:::

Choosing a WRED threshold value involves a tradeoff between congestion anticipation and burst absorption. Setting a higher WRED threshold may lead to earlier traffic rate throttling and, therefore, resolve congestion. However, a high threshold causes packet drops in limited traffic bursts that could be absorbed by the queue buffers and transmitted losslessly if WRED didn't activate.

For example, initiating a remote database connection usually starts with heavier traffic (a "packet burst") during the initialization phase, then the traffic rate drops to a "reasonable" level. Any packet drop during the initialization phase results in a slower database connection due to the need for retransmission. Therefore, lowering the WRED threshold or entirely disabling WRED on such traffic is recommended. The opposite case is video streaming, where early congestion detection helps select a comfortable streaming rate without losing too much bandwidth on retransmission or sacrificing quality level.

:::info
Use Switch Rules (ACL) or other QoS Marking techniques to differentiate traffic and place packets into queues with the desired WRED settings.
:::

The following script applies WRED only to TCP/IP traffic by redirecting it to queue2. UDP and other packets remain in queue1 since their end-points typically cannot respond to early drops. Queue1 and queue2 are scheduled equally without prioritizing one queue over another:

```ros
/interface/ethernet/switch/qos/profile
add name=tcp-wred traffic-class=2 pcp=0 dscp=0

# move TCP traffic to queue2
/interface/ethernet/switch/rule
add switch=switch1 ports=ether1,ether2,ether3,ether4 protocol=tcp \
    new-qos-profile=tcp-wred

# set the same scheduling priority (weight) between queue1 and queue2
# apply WRED only to queue2 - TCP traffic
/interface/ethernet/switch/qos/tx-manager/queue
set [find where traffic-class=1] schedule=low-priority-group weight=2 \
    use-shared-buffers=yes wred=no
set [find where traffic-class=2] schedule=low-priority-group weight=2 \
    use-shared-buffers=yes wred=yes
```

## Explicit congestion notification (ECN)

Certain switch chip models support hardware-level ECN marking for IP packets, compliant with RFC 3168. The switch chip marks packets with its WRED mechanism: instead of dropping packets during congestion, it marks them with the CE (Congestion Experienced, binary 11) flag in the ECN field. Only ECN-capable IP packets can receive this mark—those with the ECN field value set to ECT(1) or ECT(0) (binary 01 or 10). Non-ECN-capable transport packets (ECN=00) are never marked. If a packet already carries the CE mark (ECN=11), it retains this designation regardless of whether the device experiences congestion.

Enable ECN marking by setting **ecn=yes** on the desired [Tx Manager Queue](./docs/cli-reference/interface/ethernet/switch/qos/tx-manager.md).

:::danger
The ECN marking mechanism requires the respective Tx queue to use shared buffers (**use-shared-buffers=yes**).
:::

A packet receives the CE mark when **all** of the following conditions are met:

1. The packet is IPv4 or IPv6.
2. The ECN field value in the IP header is either ECT(1) or ECT(0).
3. The egress port's Tx Queue has **ecn=yes** enabled and uses shared buffers (**use-shared-buffers=yes**).
4. Queue usage exceeds the shared buffer capacity: `queueX-packet-use > queueX-shared-packet-cap` or `queueX-byte-use > queueX-shared-byte-cap`. On switch chips with Dynamic Buffers, the queue reaches the fill level that `wred-threshold` sets.

ECN marking uses the WRED threshold as WRED drops do (see Weighted random early detection (WRED)), also on queues with `wred=no`. On switch chips without Dynamic Buffers, enabling ECN on a queue lowers its shared cap by the margin, and the chance of a mark grows with the queue usage above the lowered cap. A higher `wred-threshold` starts the marking sooner, so the senders slow down earlier, except in the configurations where the settings start marking at the same point. ECN marking does not need WRED drops on the queue.

:::danger
ECN prevents drops of ECN-capable packets, so queue usage may exceed WRED thresholds if the traffic sender does not respond to congestion notification in time.
:::

ECN marking protects only ECN-capable packets. When a queue has **ecn=yes**, the switch treats its non-ECT traffic (ECN=00) as lossy, also when the queue belongs to a lossless traffic class. These packets are dropped under congestion before the switch pauses the senders with PFC. Set **ecn=yes** on a queue only when its senders mark their packets as ECT(0) or ECT(1). A queue that carries both, for example RDMA traffic marked by the hosts and unmarked bulk TCP, is lossless only for the marked packets.

## Priority-based flow control (PFC)

Priority-based Flow Control (PFC) enables lossless operation for up to eight traffic classes, ensuring that congestion in one traffic class does not pause traffic in other classes. This allows loss-sensitive traffic types to coexist with loss-tolerant traffic types on the same network.

PFC-capable switch chips comply with IEEE 802.1Qbb PFC standard, meaning they can generate and respond to PFC frames. When congestion occurs on an egress port, the source port transmits a PFC frame for the affected traffic class. The generated PFC frames use timer value 0xFFFF for pause (XOFF) and 0x0 for resume (XON), with the appropriate bit set in the priority enable vector. On the receiving end, the PFC frame pauses the specific priority queues on the destination port for the duration specified in the PFC frame.

In RouterOS, PFC configuration is organized into profiles. Each port can be assigned to a specific PFC profile, which defines the traffic classes to enable PFC on, the pause threshold for sending XOFF frames, the resume threshold for sending XON frames, and whether the assigned ports should transmit and/or receive PFC frames.

A port assigned a PFC profile (except the builtin `disabled` profile) uses PFC instead of IEEE 802.3x flow control, so the `tx-flow-control` and `rx-flow-control` settings of [`/interface/ethernet`](./docs/wired-connections/ethernet.md) do not apply. The `disabled` profile leaves the 802.3x flow control settings in effect.

On switches running the [switch-marvell package](./docs/getting-started/installation-and-upgrade/packages.md#extra-packages), use PFC instead of IEEE 802.3x flow control even when only one traffic class is used and all traffic goes through one queue. Use IEEE 802.3x flow control only as a backward-compatibility option when the device on the other end does not support PFC.

When congestion occurs on an egress port, PFC is triggered on the ingress port. Shared buffers must be used to associate the amount of ingress traffic with the packets waiting in Tx queues. For each PFC-enabled traffic class, set **use-shared-buffers=yes** on the corresponding Tx queue.

:::info
RouterOS implements a 1:1 mapping between traffic classes and Tx queues. Packets with traffic class 0 are enqueued in queue0, TC1 in queue1, and so on up to TC7 in queue7. Therefore, the terms "traffic class" and "Tx queue" are used interchangeably throughout this documentation.
:::

When selecting pause and resume thresholds, account for the delay in transmitting and processing PFC frames. For example, device A experiences congestion at time T, sends a PFC pause frame to device B, and B processes the frame and stops transmitting at time T+D. During the delta time D, device B continues sending traffic, and device A needs free buffers to absorb it. A pause threshold of 100% leaves none, and packets drop, which is unacceptable for lossless traffic classes. The resume threshold is the distance below the pause threshold at which a paused port can send again. A resume threshold equal to the pause threshold lets the port send again only when its packets have left the buffer, so the congested port idles during the delta time D, reducing throughput.

Each pause threshold applies to one ingress port. The switch also limits the fill level of the whole lossless buffer pool. When the pool reaches this global limit, the switch pauses all ports with a PFC profile at the same time (global XOFF), including ports that send nothing to the congested port. The global XOFF is a last resort against packet drops. Choose thresholds that keep the pool below the global limit, so that the switch pauses only the ports that send to a congested port:

- On switch chips without **Dynamic Buffers** (see the QoS device support table), the per-port limits do not scale with the number of congested ports, so RouterOS sets a conservative global limit to prevent buffer overflow. Keep each pause threshold below 50% of the pool, preferably at 25% or less.
- On switch chips with **Dynamic Buffers**, the per-port limits shrink as more ports congest, and the global XOFF triggers only at a much higher pool fill level.
- The buffer use of ports that congest at the same time adds up. For example, two ports with a 50% pause threshold that hold 40% of the pool each stay below their own threshold, but together they fill 80% of the pool and trigger the global XOFF. Lower the thresholds when several such ports can congest at the same time.

The default thresholds, `auto`, are chosen to work in most configurations. Thresholds and ECN tuned for one kind of traffic work better for that traffic: for RDMA between NVIDIA DGX Spark units, see [NVIDIA DGX Spark clusters](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/).

PFC receive needs the egress rate of all associated queues to calculate the pause time. For a PFC-enabled traffic class without a set rate, the switch uses the link speed. The derived rate is in `egress-rate-queueX-actual` (replace X with the queue number) in `/interface/ethernet/switch/qos/port/print detail`, and the field appears once a PFC profile enables the traffic class. That rate is not stored in the configuration, so it does not appear in `export`. A rate set with `egress-rate-queueX` overrides the link speed and is the rate PFC receive uses. For example, PFC on traffic class 3 on two 10 Gbit/s ports works with no rate set:

```routeros
/interface/ethernet/switch/qos/priority-flow-control
add name=pfctc3 traffic-class=3 rx=yes
/interface/ethernet/switch/qos/port
set sfp-sfpplus1,sfp-sfpplus2 pfc=pfctc3
```
