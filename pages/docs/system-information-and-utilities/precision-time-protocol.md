# Precision Time Protocol

> Precision Time Protocol (PTP, IEEE 1588-2008) clock synchronization on RouterOS: supported hardware, profiles (802.1AS, AES67, G.8275.1, SMPTE 2059), ports, hardware timestamping and synchronization monitoring.

# Precision Time Protocol

The Precision Time Protocol (PTP, IEEE 1588-2008, also known as PTPv2) synchronizes clocks across a local network, which matters in telecommunications, broadcast, audio production and industrial automation. MikroTik's implementation features:

- Two-step Ordinary Clock and Boundary Clock; as a slave, RouterOS synchronizes to both one-step and two-step masters without any configuration.
- End-to-End (E2E) Transparent Clock (RouterOS 7.27 or newer), on supported devices (see [supported devices](./docs/system-information-and-utilities/precision-time-protocol/#supported-devices)).
- Hardware timestamping, which brings clock synchronization into the nanosecond range.
- IPv4 and Layer 2 multicast transport modes.
- End-to-End (E2E) and Peer-to-Peer (P2P) delay mechanisms.
- Profiles: 802.1AS (AVB/TSN, per IEEE 802.1AS-2020), AES67 (audio over IP), G.8275.1 (telecom frequency and phase synchronization) and SMPTE 2059 (professional broadcast).

:::info
PTP support is hardware dependent; see [supported devices](./docs/system-information-and-utilities/precision-time-protocol/#supported-devices). Devices not listed there do not have the `/system/ptp` menu at all. The MGMT (management) port is not supported for PTP on any device; "all ports" refers to all data interfaces, excluding the MGMT port.
:::

## Clock roles

A PTP network is built from these clocks:

- **Grandmaster clock (GM)**: the time source of the PTP domain. It is not a separate kind of device: the best master clock algorithm (BMCA, below) elects one clock as grandmaster, and every other clock synchronizes to it.
- **Ordinary clock (OC)**: a clock with a single PTP port. It is either the grandmaster or a slave.
- **Boundary clock (BC)**: a clock with more than one PTP port. One port is a slave towards the grandmaster; the other ports are masters towards downstream clocks. A boundary clock ends the synchronization path from its master and starts a new one towards its slaves.
- **Transparent clock (TC)**: does not synchronize its own clock. It forwards PTP messages and adds the time each message spent inside the device (residence time) to the message, so the downstream clock can remove it (see [transparent clock](./docs/system-information-and-utilities/precision-time-protocol/#transparent-clock)).

RouterOS runs as a two-step ordinary clock or boundary clock, and as an E2E transparent clock on the devices marked in [supported devices](./docs/system-information-and-utilities/precision-time-protocol/#supported-devices).

![PTP clock roles: a grandmaster feeds a boundary clock, which feeds an ordinary clock directly and a second ordinary clock through a transparent clock](./img/precision-time-protocol-clock-roles.svg#gh-light-mode-only)![PTP clock roles: a grandmaster feeds a boundary clock, which feeds an ordinary clock directly and a second ordinary clock through a transparent clock](./img/precision-time-protocol-clock-roles_dark.svg#gh-dark-mode-only)

M and S mark the master and slave port of each link. The ordinary clock behind the transparent clock is a slave of the boundary clock: the transparent clock has no master or slave port of its own, it only forwards and corrects the messages between them.

The grandmaster is elected with the best master clock algorithm (BMCA). With `role=bmca` on a port, the port compares announcement messages from its neighbors and picks a master or slave role. Clocks are compared on these attributes of the grandmaster, in this order, and the lower value wins at the first difference:

1. `priority1`
2. Clock class
3. Clock accuracy
4. Clock variance (`offsetScaledLogVariance`)
5. `priority2`
6. Clock identity (tie-breaker)

`priority1` and `priority2` are the values you set; the other attributes come from the grandmaster clock's quality.

The G.8275.1 profile uses its own election rules (the Alternate BTCA of ITU-T G.8275.1). `priority1` is fixed at 128 and is not compared. Clocks are compared in this order, and the lower value wins at the first difference:

1. Clock class
2. Clock accuracy
3. Clock variance (`offsetScaledLogVariance`)
4. `priority2`
5. Local priority of the receiving port (`localPriority`)
6. Clock identity (tie-breaker)

RouterOS does not offer a `localPriority` setting.

`priority1` and `priority2`, like `domain`, are set in [`/system/ptp`](./docs/cli-reference/system/ptp/). A domain separates independent PTP instances sharing the same network. Instead of letting BMCA decide, you can fix the role of a port, see [static port roles](./docs/system-information-and-utilities/precision-time-protocol/#static-port-roles).

## How PTP synchronizes

A slave synchronizes to its master by exchanging four messages. The master and the slave record, in hardware, the exact time each timed message leaves or arrives: these are the four timestamps t1 to t4. t1 and t4 are read from the master's clock, t2 and t3 from the slave's clock.

1. The master sends a **Sync** message. t1 is the time it left the master.
2. t2 is the time the Sync message arrived at the slave.
3. The master sends a **Follow_Up** message that carries t1 to the slave (two-step mode).
4. The slave sends a **Delay_Req** message. t3 is the time it left the slave.
5. t4 is the time the Delay_Req message arrived at the master. The master returns t4 to the slave in a **Delay_Resp** message.

![PTP message exchange: Sync and Follow_Up from master to slave, Delay_Req from slave to master and Delay_Resp back, with the timestamps t1 to t4 on each clock's time axis and the timestamps the slave knows after each message](./img/precision-time-protocol-message-exchange.svg#gh-light-mode-only)![PTP message exchange: Sync and Follow_Up from master to slave, Delay_Req from slave to master and Delay_Resp back, with the timestamps t1 to t4 on each clock's time axis and the timestamps the slave knows after each message](./img/precision-time-protocol-message-exchange_dark.svg#gh-dark-mode-only)

Time runs downwards on each clock. The arrows slope because every message takes time to cross the link: that time is the path delay PTP measures. Solid arrows are the timed messages; dashed arrows only carry a timestamp to the slave.

The slave computes the mean path delay and its offset from the four timestamps:

```text
mean path delay = ((t2 - t1) + (t4 - t3)) / 2
offset          = (t2 - t1) - mean path delay
```

The slave corrects its clock by the offset. `/system/ptp/monitor` shows the result as `offset` and the measured delay as `slave-port-delay` (see [monitor synchronization](./docs/system-information-and-utilities/precision-time-protocol/#monitor-synchronization)).

:::note
The calculation assumes the delay is the same in both directions. If the two directions differ by d, the slave's time is off by d/2, and PTP cannot see this error.
:::

A transparent clock on the path adds its residence time to the correction field of the Sync (or Follow_Up) and Delay_Req messages, and the slave removes it, so time spent queued inside the switch is not counted as path delay.

### One-step and two-step

A two-step master sends t1 in a separate Follow_Up message, while a one-step master writes t1 into the Sync message itself and sends no Follow_Up. RouterOS sends two-step. As a slave, RouterOS synchronizes to one-step and two-step masters without any configuration.

### Delay mechanisms: E2E and P2P

| Mechanism | Messages | What is measured |
| :-- | :-- | :-- |
| E2E (end-to-end) | `Delay_Req`, `Delay_Resp` | The slave measures the delay of the whole path to its master, as in the diagram above. |
| P2P (peer-to-peer) | `Pdelay_Req`, `Pdelay_Resp`, `Pdelay_Resp_Follow_Up` | Every port measures the delay of its own link to the directly connected neighbor, in both master and slave state. |

In RouterOS, the 802.1AS profile uses P2P and the other profiles E2E (`delay-mode=auto`). The G.8275.1 profile allows E2E only. Every clock on a path must use the same mechanism.

## Configure PTP

Configuration has two steps: create a PTP profile in [`/system/ptp`](./docs/cli-reference/system/ptp/), then assign the ports that participate in it in [`/system/ptp/port`](./docs/cli-reference/system/ptp/port/).

Create a profile instance (this example uses the 802.1AS profile):

```ros
/system/ptp/add name=ptp1 profile=802.1as
```

PTP only syncs when all clocks in the chain run the same profile, so make the profile (and with it the domain, transport and delay mode) match your grandmaster and the rest of the PTP network.

| Profile | `profile=` | Use |
| :-- | :-- | :-- |
| Default | `default` | General-purpose IEEE 1588 synchronization, when no industry profile is required. |
| 802.1AS | `802.1as` | Time-sensitive audio, video and control traffic in Ethernet networks (AVB, TSN). |
| AES67 | `aes67` | Professional audio over IP, including low-latency live sound. |
| G.8275.1 | `g8275.1` | Telecom phase/time and frequency synchronization where every node on the path is a PTP clock (boundary or transparent clock), with no PTP-unaware switches. |
| SMPTE 2059 | `smpte-2059` | Synchronization of audio and video equipment in professional broadcast. |

Choose the profile your grandmaster and the other devices in the PTP network use. The values each profile presets are listed in [technical details](./docs/system-information-and-utilities/precision-time-protocol/#technical-details).

Profile parameters left at `auto` take the values their profile defines (for example 802.1AS sets `priority1=246`, `priority2=248`, transport on layer 2 and P2P delay measurement — the per-profile presets are listed in the CLI reference rows).

`delay-mode` selects how the path delay is measured: `e2e` (end-to-end request-response between the slave and the master) or `p2p` (peer delay measured between neighboring ports). 802.1AS uses P2P delay measurement, the other profiles E2E. See [delay mechanisms](./docs/system-information-and-utilities/precision-time-protocol/#delay-mechanisms-e2e-and-p2p).

Some profiles restrict the values you can set, and RouterOS refuses a change that breaks the restriction:

:::note
With the `g8275.1` profile, `priority1` must be `auto`, `domain` must be 24-43 or `auto`, and transport must be a Layer 2 mode.

With the `802.1as` profile, `delay-mode` and `transport` must be `auto`.

`priority2` is accepted on every profile.
:::

```ros
[admin@MikroTik] > /system/ptp/print
 Flags: I - inactive, X - disabled
 0   name="ptp1" priority1=auto priority2=auto delay-mode=auto transport=auto profile=802.1as domain=auto
```

Then assign the ports of the profile. Here sfp28-12 is connected to the grandmaster clock, while sfp28-1 and sfp28-2 connect to an ordinary clock (slave):

```ros
/system/ptp/port/add interface=sfp28-1 ptp=ptp1
/system/ptp/port/add interface=sfp28-2 ptp=ptp1
/system/ptp/port/add interface=sfp28-12 ptp=ptp1
```

`ptp-mode` in [`/system/ptp`](./docs/cli-reference/system/ptp/) selects between ordinary-clock and transparent-clock behaviour. A port can be disabled and enabled in place with `/system/ptp/port/disable` and `/system/ptp/port/enable`. A disabled port shows the `X` flag in `/system/ptp/port/print`.

### Port intervals

The timing of PTP messages on a port is set with the four interval properties in [`/system/ptp/port`](./docs/cli-reference/system/ptp/port/): [`announce-interval`](./docs/cli-reference/system/ptp/port/#announce-interval), [`sync-interval`](./docs/cli-reference/system/ptp/port/#sync-interval), [`delay-interval`](./docs/cli-reference/system/ptp/port/#delay-interval) and [`pdelay-interval`](./docs/cli-reference/system/ptp/port/#pdelay-interval). Each takes log2 of the interval in seconds, from -6 (1/64 s, 64 messages per second) to 1 (2 s), or `default`, which uses the value the profile defines. Shorter intervals send more messages, which can improve the offset and reduce jitter at the cost of more network traffic.

Default message rates per profile:

| Profile | announce-interval | sync-interval |
| :-- | :-- | :-- |
| default | 1 (one every 2 s) | 0 (one per second) |
| 802.1AS | 0 (one per second) | -3 (8 per second) |
| AES67 | 1 (one every 2 s) | -3 (8 per second) |
| G.8275.1 | -3 (8 per second) | -4 (16 per second) |
| SMPTE 2059 | 0 (one per second) | -3 (8 per second) |

:::warning
RouterOS accepts the full -6 to 1 range on every profile, and the table shows what each profile uses by default. A value the profile's standard does not permit may stop other clocks from synchronizing.
:::

### Static port roles

A static role keeps the master/slave hierarchy fixed. Use it where the clock hierarchy must not change, for example in industrial and automotive networks, and with PTP devices that do not implement BMCA.

| [`role`](./docs/cli-reference/system/ptp/port/#role) | Behaviour |
| :-- | :-- |
| `bmca` (default) | BMCA decides whether the port is master or slave. |
| `master` | The port is always master. It sends Announce, Sync and Follow_Up messages and answers Delay_Req, and stays master even when it receives Announce messages from a better clock. BMCA is not used on that port. |
| `slave` | The port is always slave. It synchronizes to the master on the link, sends Delay_Req and sends no Announce messages, even when its own clock is better than the master's. |

Static roles work with every profile. With `802.1as`, static roles require RouterOS 7.27 or newer. With `802.1as` (P2P delay), both ends of the link exchange Pdelay messages instead of Delay_Req and Delay_Resp, whichever role the port has.

To synchronize RouterOS as a slave to a grandmaster that does not run BMCA, on ether1:

```ros
/system/ptp/add name=ptp1
/system/ptp/port/add ptp=ptp1 interface=ether1 role=slave
```

To make RouterOS the master towards a device that accepts only a fixed master, on ether2:

```ros
/system/ptp/add name=ptp1
/system/ptp/port/add ptp=ptp1 interface=ether2 role=master
```

:::note
With static roles, BMCA does not correct a wrong configuration. Configure one end of each link as master and the other as slave. Two `role=master` ports facing each other both stay master and neither synchronizes.
:::

Static port roles are the external configuration of port state described in IEEE 1588-2019 clause 17.6.

### Transparent clock

:::info
Transparent clock requires RouterOS 7.27 or newer.
:::

A transparent clock does not synchronize its own clock to a master. It forwards PTP messages between its ports and adds the time each message spent inside the device (residence time) to the correction field of the message, so the downstream clock can remove it.

```ros
/interface/bridge/add name=bridge1
/interface/bridge/port/add bridge=bridge1 interface=sfp28-1
/interface/bridge/port/add bridge=bridge1 interface=sfp28-2
/system/ptp/add name=tc1 profile=g8275.1 transport=l2-forwardable \
    domain=24 ptp-mode=transparent-clock
/system/ptp/port/add ptp=tc1 interface=sfp28-1
/system/ptp/port/add ptp=tc1 interface=sfp28-2
```

Both PTP ports of the transparent clock are members of the same bridge.

:::note
On a device without transparent clock support, the commands are accepted, but the PTP instance stays inactive. `/system/ptp/print` shows the instance with the `I` (inactive) flag, and the `about` property shows the reason: `E2E transparent clock is not supported on this device`.
:::

### Multiple PTP domains

One device can run several [`/system/ptp`](./docs/cli-reference/system/ptp/) instances at the same time, each with its own profile and domain, for example to serve two separate PTP networks.

```ros
/system/ptp/add name=telecom profile=g8275.1 domain=24
/system/ptp/add name=media profile=smpte-2059 domain=127
/system/ptp/port/add ptp=telecom interface=sfp28-1
/system/ptp/port/add ptp=telecom interface=sfp28-2
/system/ptp/port/add ptp=media interface=ether1
/system/ptp/port/add ptp=media interface=ether2
```

:::note
A port can belong to one PTP instance only. Adding a port already used by one instance to a second one is accepted, but the second instance stays inactive (`I` flag) and its `about` shows `overlapping interfaces`.
:::

### PTP over bonding

A bonding interface cannot be a PTP port. Add each member port of the bond to [`/system/ptp/port`](./docs/cli-reference/system/ptp/port/) instead.

```ros
/interface/bonding/add name=bond1 mode=802.3ad slaves=sfp28-1,sfp28-2
/system/ptp/add name=ptp1 profile=g8275.1
/system/ptp/port/add ptp=ptp1 interface=sfp28-1
/system/ptp/port/add ptp=ptp1 interface=sfp28-2
```

When a member link goes down, PTP continues on another member port within a few seconds, and returns to the first one after its link is back.

:::note
With `mode=active-backup`, PTP uses only the bond's active member, so it moves to another port only when the bond switches its active member.
:::

### PTP on VLAN ports

When PTP ports are also part of VLANs on your boundary clock device, you must add a bridge interface as an untagged port in the [bridge VLAN table](./docs/bridging-and-switching/user-guides/bridge-vlan-table.md) for every entry that includes a PTP port. Continuing the example with sfp28-1 in VLAN 10 and sfp28-2 in VLAN 20:

```ros
/interface/bridge/add name=bridge1
/interface/bridge/port/add bridge=bridge1 interface=sfp28-1 pvid=10
/interface/bridge/port/add bridge=bridge1 interface=sfp28-2 pvid=20
/interface/bridge/vlan/add bridge=bridge1 vlan-ids=10 \
    untagged=bridge1,sfp28-1
/interface/bridge/vlan/add bridge=bridge1 vlan-ids=20 \
    untagged=bridge1,sfp28-2
```

This is necessary because the bridge interface functions as a bridge port towards the CPU. Therefore, it must be included in the VLAN table along with the PTP ports, so packets can be correctly received from the physical port and forwarded to the CPU through the bridge.

If PTP instead arrives tagged over a trunk port, set the tag directly on the PTP port with `vlan-id` in [`/system/ptp/port`](./docs/cli-reference/system/ptp/port/).

:::note
This applies to the IPv4 and L2-forwardable (01-1B-19-00-00-00) transport modes. The only exception is L2-non-forwardable (01-80-C2-00-00-0E), where the bridge does not have to be included in the bridge VLAN table.

To check the default (auto) transport mode values for each profile, refer to the [`transport`](./docs/cli-reference/system/ptp/) description in the CLI reference.
:::

### PTP with IGMP snooping

When IGMP snooping is enabled on a bridge with PTP ports, RouterOS automatically creates the Multicast Database (MDB) entries for PTP traffic. PTP works directly with the switch ports and does not know the VLAN of a port, so in a VLAN-aware bridge setup set `vlan-id` on each PTP port to tell RouterOS which VLAN the PTP traffic belongs to. Continuing the example above:

```ros
/system/ptp/port/set [find interface=sfp28-1] vlan-id=10
/system/ptp/port/set [find interface=sfp28-2] vlan-id=20
```

## Monitor synchronization

Check whether the ports are up and running first:

```ros
/system/ptp/status/print
```

The `state`, `delay` and `as-capable` columns show where a port is stuck before synchronization settles.

Port states:

| State | Meaning |
| :-- | :-- |
| `listening` | The port waits for announce messages to decide its role. Seen for about 8 s after the configuration is added. |
| `pre-master` | The port is about to become master, seen briefly. |
| `master` | The port sends time to the clock connected to it. |
| `master (gm)` | As `master`, and this device is the grandmaster. |
| `slave` | The port synchronizes to the master. The `delay` column shows the measured path delay, for example `delay=225 ns`. |
| `disabled` | The port has no link. |

A disabled port, or a port of an inactive instance, is not listed in `/system/ptp/status/print`.

The `as-capable` column shows `yes` when this port and the clock at the other end of the link can run IEEE 802.1AS with each other, and a port carries time only while it is `yes`. The `neigh-freq-drift` column shows the measured frequency difference of the clock at the other end of the link against this clock, in ppb.

With `802.1as`, on the middle clock of a chain:

```text
0  interface=sfp28-1 state="slave" delay=0 ns port-nr=1 as-capable=yes
   neigh-freq-drift=9326 ppb

1  interface=sfp28-2 state="master" delay=1 ns port-nr=2 as-capable=yes
   neigh-freq-drift=4499 ppb
```

Then monitor the profile instance (by number or name) with [`/system/ptp/monitor`](./docs/cli-reference/system/ptp/monitor/):

```ros
/system/ptp/monitor ptp1
```

An example of a synchronized clock:

```text
name: ptp1
clock-id: 64:D1:54:FF:FE:EB:AD:C7
priority1: 246
priority2: 248
i-am-gm: no
gm-clock-id: 64:D1:54:FF:FE:EB:AE:C3
gm-priority1: 100
gm-priority2: 248
master-clock-id: 64:D1:54:FF:FE:EB:AE:C3
slave-port: ether1
freq-drift: 2690 ppb
offset: 3 ns
slave-port-delay: 306 ns
```

The values to watch: `i-am-gm`/`gm-clock-id` say who is the grandmaster, the `offset` is the time error against the master clock, `freq-drift` the long-term clock frequency correction, and `slave-port-delay` the measured one-way path delay of the slave port.

An example of a clock synchronized through a boundary clock:

```text
              name: ptp1
          clock-id: D4:01:C3:FF:FE:C1:33:8B
         priority1: 128
         priority2: 200
           i-am-gm: no
       gm-clock-id: D4:01:C3:FF:FE:C1:33:96
      gm-priority1: 128
      gm-priority2: 10
   master-clock-id: D4:01:C3:FF:FE:C1:33:8A
        slave-port: ether2
        freq-drift: 1 ppb
            offset: 2 ns
  slave-port-delay: 72 ns
```

When the clock syncs through a boundary clock, `master-clock-id` is the boundary clock and `gm-clock-id` is still the grandmaster.

## Troubleshoot PTP

Check the PTP instance and its ports in this order:

```ros
/system/ptp/print detail
/system/ptp/port/print detail
/system/ptp/status/print
```

- The instance flags `I` (inactive) and `X` (disabled) show an instance that is not running. `/system/ptp/print detail` shows the reason in the `about` property: `no ports added` when no port in `/system/ptp/port` joins the instance, `ports are not running` when its ports have no link, or `E2E transparent clock is not supported on this device` when a transparent clock instance runs on a device without support.
- On a port, the `X` flag shows a disabled port and the `I` flag an inactive one; the `about` property gives the reason.
- A port that stays in `listening` receives no announce messages from a master: check the cabling, the domain, the transport and the profile.
- Verify that every clock in the chain uses the same profile, domain, transport and delay mode. A mismatch keeps the clocks from synchronizing.
- If PTP runs through a bridge with IGMP snooping or VLANs, see [PTP on VLAN ports](./docs/system-information-and-utilities/precision-time-protocol/#ptp-on-vlan-ports) and [PTP with IGMP snooping](./docs/system-information-and-utilities/precision-time-protocol/#ptp-with-igmp-snooping).

## Supported devices

| Model | PTP ports | Transparent clock |
| :-- | :-- | :-- |
| CCR2116-12G-4S+ | All ports | No |
| CCR2216-1G-12XS-2XQ | All ports | No |
| CRS312-4C+8XG | All ports | No |
| CRS317-1G-16S+ | All ports | No |
| CRS318-16P-2S+ | Gigabit Ethernet ports only | No |
| CRS318-1Fi-15Fr-2S | 100M Ethernet ports only | No |
| CRS320-8P-8B-4S+RM | Gigabit Ethernet ports only | No |
| CRS326-24G-2S+ | Gigabit Ethernet ports only | No |
| CRS326-24S+2Q+ | SFP+ and QSFP+ interfaces | No |
| CRS326-4C+20G+2Q+ | All ports | No |
| CRS328-24P-4S+ | Gigabit Ethernet ports only | No |
| CRS504-4XQ | All ports | No |
| CRS510-8XS-2XQ | All ports | No |
| CRS518-16XS-2XQ | All ports | No |
| CRS520-4XS-16XQ | All ports | No |
| CRS804-4DDQ | QSFP56-DD ports | Yes |
| CRS812-8DS-2DQ-2DDQ | All ports | Yes |
| RDS2216-2XG-4S+4XS-2XQ | All ports | No |

:::info
Devices not listed in this section do not support Precision Time Protocol.
:::

## Technical details

Profiles preset the parameters whose values you left at `auto`:

| Profile | priority1 | priority2 | domain | transport | delay-mode |
| :-- | :-- | :-- | :-- | :-- | :-- |
| default | 128 | 128 | 0 | ipv4 | e2e |
| 802.1AS | 246 | 248 | 0 | l2-non-forwardable | p2p |
| AES67 | 128 | 128 | 0 | ipv4 | e2e |
| G.8275.1 | 128 | 128 | 24 | l2-non-forwardable | e2e |
| SMPTE 2059 | 128 | 128 | 127 | ipv4 | e2e |

- IPv4 transport multicasts PTP primary messages to 224.0.1.129 and peer delay messages to 224.0.0.107.
- L2-forwardable uses the multicast MAC 01-1B-19-00-00-00, which PTP-unaware bridges forward; L2-non-forwardable uses 01-80-C2-00-00-0E, which compliant bridges cannot forward, so PTP communication stays on the local link.
- Domains separate independent PTP instances on one network; allowed ranges differ per profile (0-127 for most profiles, 24-43 for G.8275.1).

For all parameters, see the [`/system/ptp`](./docs/cli-reference/system/ptp/), [`/system/ptp/port`](./docs/cli-reference/system/ptp/port/), [`/system/ptp/status`](./docs/cli-reference/system/ptp/status/) and [`/system/ptp/monitor`](./docs/cli-reference/system/ptp/monitor/) CLI reference pages.
