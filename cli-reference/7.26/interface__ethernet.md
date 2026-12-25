# ethernet

> Ethernet interfaces: link modes, flow control, SFP settings, PoE out, ARP and loop protect. Guide: Ethernet.

-----------

## interface/ethernet 
**Type:** Directory

Ethernet interfaces: link modes, flow control, SFP settings, PoE out, ARP and loop protect. Guide: [Ethernet](./docs/wired-connections/ethernet.md).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The interface is disabled.</ArgTableRow>
<ArgTableRow arg="R" typ="running">The interface is running. Some interfaces have no running check and are always reported as running.</ArgTableRow>
<ArgTableRow arg="S" typ="slave">The interface is a slave of another interface, for example a port of a [bridge](./docs/bridging-and-switching.md) or [bonding](./docs/high-availability-solutions/bonding.md) interface.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name of the interface.</ArgTableRow>
<ArgTableRow arg="mtu" typ="num">Layer 3 maximum transmission unit. A value above `l2mtu` is lowered to `l2mtu`, so raise `l2mtu` first. Default: `1500`.</ArgTableRow>
<ArgTableRow arg="l2mtu" typ="num">Layer 2 maximum transmission unit: the largest frame without the MAC header, up to `max-l2mtu` in `/interface`. Changing it can reload all interfaces of the device (link down and up), see [MTU in RouterOS](./docs/hardware/mtu-in-routeros.md).</ArgTableRow>
<ArgTableRow arg="mac-address" typ="macAddr">MAC address of the interface. [`reset-mac-address`](./docs/cli-reference/interface/ethernet/reset-mac-address/) sets it back to `orig-mac-address`.</ArgTableRow>
<ArgTableRow arg="orig-mac-address" typ="macAddr">Original MAC address of the interface, set by the manufacturer.</ArgTableRow>
<ArgTableRow arg="disable-running-check" typ="bool" syscap="uefi">Whether to skip link detection. With `no`, the router detects whether the interface is connected to a device in the network. Only on CHR and x86. Default: `yes`, because older network cards do not support the detection.</ArgTableRow>
<ArgTableRow arg="auto-negotiation" typ="bool">Whether the interface agrees on a link mode with the other end from the modes in `advertise`. When disabled (forced mode), the interface uses only the link mode in `speed` and the FEC mode in `fec-mode`: set the same on both ends. How the two ends agree depends on the interface and the cable or module, see [Auto-negotiation and forced link mode](./docs/wired-connections/ethernet.md#auto-negotiation-and-forced-link-mode). Do not disable auto-negotiation on one end only, otherwise the Ethernet interfaces may not work properly. For example, with a forced `100M-baseT-full` on one end, the negotiating end runs in half duplex. Gigabit and NBASE-T twisted-pair links are not supported with auto-negotiation disabled. Default: `yes`.</ArgTableRow>
<ArgTableRow arg="advertise" typ="multi { array-id }">The link modes that the interface offers with auto-negotiation, see [Advertise](./docs/wired-connections/ethernet.md#advertise). More than one link mode is allowed. Advertising link modes faster than the interface supports can result in undefined behavior.</ArgTableRow>
<ArgTableRow arg="tx-flow-control" typ="enum (off | on | auto) { off:0, on:1, auto:2 }">
Whether the port sends pause frames to the other end to stop its transmission for a while. Pause frames are sent only when an output interface of the router is congested and packets cannot be transmitted.
- `off` (default) - The port does not send pause frames.
- `on` - The port sends pause frames.
- `auto` - The same as `on`, except when `auto-negotiation=yes`: then flow control is resolved by taking into account what the other end advertises.

Ignored on a switch port assigned a PFC profile (except the builtin `disabled` profile), see [Priority-based Flow Control (PFC)](./docs/bridging-and-switching/quality-of-service/#priority-based-flow-control-pfc).

Does not work on 1 Gbps Ethernet interfaces of the Marvell-98DX3257 switch chip (for example, the CRS354 series).
</ArgTableRow>
<ArgTableRow arg="rx-flow-control" typ="enum (off | on | auto) { off:0, on:1, auto:2 }">
Whether the port processes received pause frames and suspends its transmission when required.
- `off` (default) - The port ignores pause frames.
- `on` - The port processes pause frames.
- `auto` - The same as `on`, except when `auto-negotiation=yes`: then flow control is resolved by taking into account what the other end advertises.

Ignored on a switch port assigned a PFC profile (except the builtin `disabled` profile), see [Priority-based Flow Control (PFC)](./docs/bridging-and-switching/quality-of-service/#priority-based-flow-control-pfc).

Does not work on 1 Gbps Ethernet interfaces of the Marvell-98DX3257 switch chip (for example, the CRS354 series).
</ArgTableRow>
<ArgTableRow arg="cable-settings" typ="enum (short | standard | default) { short:0, standard:1, default:2 }">Cable length setting. Only for NS DP83815/6 network cards. Default: `default`.</ArgTableRow>
<ArgTableRow arg="mdix-enable" typ="bool">Whether the automatic MDI/MDI-X crossover cable correction is enabled on the port. It can be changed only on some hardware, for example ether1 on RB500; on other hardware it is fixed to `yes`. Default: `yes`.</ArgTableRow>
<ArgTableRow arg="speed" typ="enum (10M-baseT-half | 10M-baseT-full | 100M-baseT-half | 100M-baseT-full | 1G-baseT-half | 1G-baseT-full | 10G-baseT | 2.5G-baseT | 2.5G-baseX | 5G-baseT | 40G-baseCR4 | 40G-baseSR4-LR4 | 25G-baseCR | 25G-baseSR-LR | 50G-baseCR2 | 100G-baseSR4-LR4 | 100G-baseCR4 | 50G-baseSR2-LR2 | 1G-baseX | 10G-baseCR | 10G-baseSR-LR | 50G-baseSR-LR | 50G-baseCR | 100G-baseSR2-LR2 | 100G-baseCR2 | 200G-baseSR4-LR4 | 200G-baseCR4 | 400G-baseSR8-LR8 | 400G-baseCR8 | 100M-baseFX-half | 100M-baseFX-full)">The link mode that the interface uses when `auto-negotiation=no`. Only one link mode is allowed. A link mode faster than the interface supports can result in undefined behavior. The link modes are listed in [Advertise](./docs/wired-connections/ethernet.md#advertise).</ArgTableRow>
<ArgTableRow arg="poe-out" typ="enum (off | auto-on | forced-on | forced-on-a | forced-on-bt) { off:0, auto-on:1, forced-on:2, forced-on-a:3, forced-on-bt:4 }" syscap="poe">
PoE out state of the port, see [PoE-Out](./docs/hardware/poe-out.md). Short-circuit and overload protection is always on, whatever the state.
- `auto-on` (default) - The port checks the resistance of the connected device first and powers it only when the resistance is in the range from 3 kΩ to 26.5 kΩ.
- `forced-on` - Resistance detection is disabled, and power is always provided on pair B (alt).
- `forced-on-a` - The same as `forced-on`, but power is provided on pair A (main). Only on PSEs that support 802.3bt PoE out.
- `forced-on-bt` - The same as `forced-on`, but power is provided on all 4 pairs. Only on PSEs that support 802.3bt PoE out, and only from the CLI: WinBox and WebFig cannot select it.
- `off` - All detection and power are turned off for this port.
</ArgTableRow>
<ArgTableRow arg="poe-voltage" typ="enum (auto | low | high) { auto:0, low:1, high:2 }" syscap="poe">Selects one of the two PoE out voltages. It takes effect only on PSEs with switchable voltage modes, see [PoE-Out](./docs/hardware/poe-out.md). Default: `auto`.</ArgTableRow>
<ArgTableRow arg="poe-priority" typ="num" syscap="poe">Importance of the PoE out port when the total PoE out limit is reached: the port with the lowest priority is powered off first. `0` is the highest priority, `99` the lowest. Of two or more ports with the same priority, the port with the smallest port number has the higher priority. Every 6 seconds the router checks whether a port that was turned off because of its priority can be powered again. Default: `10`.</ArgTableRow>
<ArgTableRow arg="power-cycle-ping-enabled" typ="bool" syscap="poe">Whether to power-cycle the PoE out port when the host at `power-cycle-ping-address` does not respond to ICMP or MAC-Telnet packets. Default: `no`.</ArgTableRow>
<ArgTableRow arg="power-cycle-ping-address" typ="alt { ip: ipAddr
, ipv6: ip6Addr
, mac: macAddr
 }" syscap="poe">Address of the powered device to monitor: IPv4, IPv6 or MAC. For an IP address, the router needs an active route to the device. For a MAC address, the router sends MAC-Telnet ping requests only from this interface. With bridge VLAN filtering or VLAN switching, use an IP address. See [PoE-Out](./docs/hardware/poe-out.md).</ArgTableRow>
<ArgTableRow arg="power-cycle-ping-timeout" typ="time" syscap="poe">When the monitored host does not respond for longer than this time, the PoE out port is switched off for 5 seconds. Range: 0..1h. Default: `5s`.</ArgTableRow>
<ArgTableRow arg="power-cycle-interval" typ="alt { symbolic-names: enum (none) { none:0 }
, time-interval: time
 }" syscap="poe">Power-cycles the PoE out port periodically: the power is switched off for 5 seconds and on again every interval. Not related to `power-cycle-ping-enabled`. Default: `none`.</ArgTableRow>
<ArgTableRow arg="sfp-rate-select" typ="enum (low | high)">Controls the rate select pin of the SFP module. Default: `high`.</ArgTableRow>
<ArgTableRow arg="sfp-ignore-rx-los" typ="bool">Whether to ignore the loss of signal (RX LOS) that the SFP module reports. Default: `no`.</ArgTableRow>
<ArgTableRow arg="combo-mode" typ="enum (auto | copper | sfp) { auto:0, copper:1, sfp:2 }">
Which port of a combo interface is used.
- `auto` (default) - The port that was connected first establishes the link. If this link fails, the other port tries to establish a new link. After a reboot, either port can be running: the one that establishes a link first.
- `copper` - The interface works only through the RJ45 Ethernet port.
- `sfp` - The interface works only through the SFP/SFP+ cage.
</ArgTableRow>
<ArgTableRow arg="fec-mode" typ="enum (off | auto | fec74 | fec91) { off:0, auto:1, fec74:2, fec91:3 }">
Forward error correction (FEC) mode. Use the same mode on both ends, see [FEC](./docs/wired-connections/ethernet.md#fec). A FEC mismatch can result in a link that does not work or even in false link-ups. FEC is recommended, particularly on links between CRS3xx and CRS5xx series switches, because some optical modules rely on the FEC function of the MAC.
- `auto` (default) - The two ends negotiate the FEC mode on DAC links at 25 Gbit/s and faster on CRS8xx switches. Elsewhere, the same as `off`.
- `fec74` - IEEE 802.3 clause 74 FEC (FC-FEC), for 25, 40 and 50 Gbit/s link modes.
- `fec91` - IEEE 802.3 clause 91 FEC (RS-FEC), for 25, 50, 100, 200 and 400 Gbit/s link modes.
- `off` - No FEC.
</ArgTableRow>
<ArgTableRow arg="sfp-shutdown-temperature" typ="num">Module temperature in degrees Celsius at which the interface is temporarily turned off. Default: `95` on SFP, SFP+ and SFP28 interfaces, `80` on QSFP+ and QSFP28 interfaces.</ArgTableRow>
<ArgTableRow arg="passthrough-interface" typ="iface_enum { none:0 }" syscap="pcie_passthrough">Sets an interface in passthrough mode on the CCR2004-1G-2XS-PCIe. By default, the PCIe interface shows up as four virtual Ethernet interfaces: two interfaces are in passthrough mode to the 25G SFP28 cages, and the other two are bridged with the Gigabit Ethernet port for management access.</ArgTableRow>
<ArgTableRow arg="ploam-password" typ="string"></ArgTableRow>
<ArgTableRow arg="loid" typ="string"></ArgTableRow>
<ArgTableRow arg="loid-password" typ="string"></ArgTableRow>
<ArgTableRow arg="vendor-id" typ="string"></ArgTableRow>
<ArgTableRow arg="serial-number" typ="string"></ArgTableRow>
<ArgTableRow arg="equipment-id" typ="string"></ArgTableRow>
<ArgTableRow arg="registration-id" typ="string"></ArgTableRow>
<ArgTableRow arg="sw-version" typ="string"></ArgTableRow>
<ArgTableRow arg="hw-version" typ="string"></ArgTableRow>
<ArgTableRow arg="omcc-version" typ="enum (v1.0 | v1.1 | v1.2 | v1.3 | v1.4 | v1.5 | v1.6 | v1.0-ext | v1.1-ext | v1.2-ext | v1.3-ext | v1.4-ext | v1.5-ext)"></ArgTableRow>
<ArgTableRow arg="arp" typ="enum (disabled | enabled | proxy-arp | reply-only | local-proxy-arp) { disabled:0, enabled:1, proxy-arp:2, reply-only:3, local-proxy-arp:4 }">
Address Resolution Protocol mode.
- `enabled` (default) - The interface uses ARP.
- `disabled` - The interface does not use ARP.
- `local-proxy-arp` - The router performs proxy ARP on the interface and sends replies to the same interface.
- `proxy-arp` - The router performs proxy ARP on the interface and sends replies to other interfaces.
- `reply-only` - The interface replies only to requests from IP and MAC address pairs that are static entries in the [ARP table](./docs/cli-reference/ip/arp.md). No dynamic entries are stored, so a static entry must exist for the communication to work.
</ArgTableRow>
<ArgTableRow arg="arp-timeout" typ="alt { arp-timeout: enum (auto) { auto:0 }
, arp-timeout: time
 }">How long an ARP record is kept in the ARP table after no packets are received from its IP address. `auto` uses `arp-timeout` of `/ip/settings`, which is 30s by default. Default: `auto`.</ArgTableRow>
<ArgTableRow arg="arp-accept" typ="bool">Whether to accept gratuitous ARP (GARP) frames from devices that are not in the ARP table yet. With `no`, they create no new ARP entries; with `yes`, they do. Default: `no`.</ArgTableRow>
<ArgTableRow arg="loop-protect" typ="enum (default | off | on) { default:0, off:1, on:2 }">Enables or disables [loop protect](./docs/bridging-and-switching/user-guides/loop-protect.md) on the interface. `default` works as `off`. Default: `default`.</ArgTableRow>
<ArgTableRow arg="loop-protect-send-interval" typ="time">How often loop protect packets are sent on the interface. Default: `5s`.</ArgTableRow>
<ArgTableRow arg="loop-protect-disable-time" typ="time">How long the interface is disabled when a loop is detected. `0` disables it forever. Default: `5m`.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="default-name" typ="string">Name of the interface set by the manufacturer.</ArgTableRow>
<ArgTableRow arg="switch" typ="enum" syscap="switch">Switch chip that the interface belongs to, for example `switch1`.</ArgTableRow>
<ArgTableRow arg="loop-protect-status" typ="enum (off | on | disabled) { off:1, on:2, disabled:3 }">
Loop protect state of the interface.
- `on` - Loop protect is on: the interface sends and listens for loop protect packets.
- `off` - Loop protect is off.
- `disabled` - Loop protect is on, and the interface has received a loop protect packet and disabled itself to prevent a loop.
</ArgTableRow>
<ArgTableRow arg="driver-rx-byte" typ="multi { counter: num
 }">Total count of bytes received by the device CPU.</ArgTableRow>
<ArgTableRow arg="driver-rx-packet" typ="multi { counter: num
 }">Total count of packets received by the device CPU.</ArgTableRow>
<ArgTableRow arg="driver-tx-byte" typ="multi { counter: num
 }">Total count of bytes transmitted by the device CPU.</ArgTableRow>
<ArgTableRow arg="driver-tx-packet" typ="multi { counter: num
 }">Total count of packets transmitted by the device CPU.</ArgTableRow>
<ArgTableRow arg="rx-bytes" typ="multi { counter: num
 }">Total count of received bytes.</ArgTableRow>
<ArgTableRow arg="rx-packet" typ="multi { counter: num
 }">Total count of received packets.</ArgTableRow>
<ArgTableRow arg="rx-too-short" typ="multi { counter: num
 }">Total count of received frames shorter than the minimum 64 bytes.</ArgTableRow>
<ArgTableRow arg="rx-64" typ="multi { counter: num
 }">Total count of received 64-byte frames.</ArgTableRow>
<ArgTableRow arg="rx-65-127" typ="multi { counter: num
 }">Total count of received 65 to 127 byte frames.</ArgTableRow>
<ArgTableRow arg="rx-128-255" typ="multi { counter: num
 }">Total count of received 128 to 255 byte frames.</ArgTableRow>
<ArgTableRow arg="rx-256-511" typ="multi { counter: num
 }">Total count of received 256 to 511 byte frames.</ArgTableRow>
<ArgTableRow arg="rx-512-1023" typ="multi { counter: num
 }">Total count of received 512 to 1023 byte frames.</ArgTableRow>
<ArgTableRow arg="rx-1024-1518" typ="multi { counter: num
 }">Total count of received 1024 to 1518 byte frames.</ArgTableRow>
<ArgTableRow arg="rx-1519-max" typ="multi { counter: num
 }">Total count of received frames of 1519 bytes or larger.</ArgTableRow>
<ArgTableRow arg="rx-too-long" typ="multi { counter: num
 }">Total count of received frames that were larger than the maximum frame size supported by the network device, see `max-l2mtu` in `/interface`.</ArgTableRow>
<ArgTableRow arg="rx-broadcast" typ="multi { counter: num
 }">Total count of received broadcast frames.</ArgTableRow>
<ArgTableRow arg="rx-pause" typ="multi { counter: num
 }">Total count of received pause frames.</ArgTableRow>
<ArgTableRow arg="rx-multicast" typ="multi { counter: num
 }">Total count of received multicast frames.</ArgTableRow>
<ArgTableRow arg="rx-fcs-error" typ="multi { counter: num
 }">Total count of received frames with an incorrect checksum.</ArgTableRow>
<ArgTableRow arg="rx-align-error" typ="multi { counter: num
 }">Total count of received align error events: frames whose bits are not aligned along octet boundaries.</ArgTableRow>
<ArgTableRow arg="rx-fragment" typ="multi { counter: num
 }">Total count of received fragmented frames (not related to IP fragmentation).</ArgTableRow>
<ArgTableRow arg="rx-overflow" typ="multi { counter: num
 }">Total count of received overflowed frames, which can be caused when device resources are insufficient to receive a frame.</ArgTableRow>
<ArgTableRow arg="rx-control" typ="multi { counter: num
 }">Total count of received control or pause frames.</ArgTableRow>
<ArgTableRow arg="rx-unknown-op" typ="multi { counter: num
 }">Total count of received frames with an unknown Ethernet protocol.</ArgTableRow>
<ArgTableRow arg="rx-length-error" typ="multi { counter: num
 }">Total count of received frames with a frame length error.</ArgTableRow>
<ArgTableRow arg="rx-code-error" typ="multi { counter: num
 }">Total count of received frames with a code error.</ArgTableRow>
<ArgTableRow arg="rx-carrier-error" typ="multi { counter: num
 }">Total count of received frames with a carrier sense error.</ArgTableRow>
<ArgTableRow arg="rx-jabber" typ="multi { counter: num
 }">Total count of received jabber frames: frames transmitted longer than the maximum frame length.</ArgTableRow>
<ArgTableRow arg="rx-drop" typ="multi { counter: num
 }">Total count of received packets that were dropped.</ArgTableRow>
<ArgTableRow arg="rx-ip-header-checksum-error" typ="multi { counter: num
 }">Total count of received frames with an IP header checksum error.</ArgTableRow>
<ArgTableRow arg="rx-tcp-checksum-error" typ="multi { counter: num
 }">Total count of received frames with a TCP header checksum error.</ArgTableRow>
<ArgTableRow arg="rx-udp-checksum-error" typ="multi { counter: num
 }">Total count of received frames with a UDP header checksum error.</ArgTableRow>
<ArgTableRow arg="tx-bytes" typ="multi { counter: num
 }">Total count of transmitted bytes.</ArgTableRow>
<ArgTableRow arg="tx-packet" typ="multi { counter: num
 }">Total count of transmitted packets.</ArgTableRow>
<ArgTableRow arg="tx-too-short" typ="multi { counter: num
 }">Total count of transmitted frames shorter than the minimum 64 bytes.</ArgTableRow>
<ArgTableRow arg="tx-64" typ="multi { counter: num
 }">Total count of transmitted 64-byte frames.</ArgTableRow>
<ArgTableRow arg="tx-65-127" typ="multi { counter: num
 }">Total count of transmitted 65 to 127 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-128-255" typ="multi { counter: num
 }">Total count of transmitted 128 to 255 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-256-511" typ="multi { counter: num
 }">Total count of transmitted 256 to 511 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-512-1023" typ="multi { counter: num
 }">Total count of transmitted 512 to 1023 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-1024-1518" typ="multi { counter: num
 }">Total count of transmitted 1024 to 1518 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-1519-max" typ="multi { counter: num
 }">Total count of transmitted frames of 1519 bytes or larger.</ArgTableRow>
<ArgTableRow arg="tx-too-long" typ="multi { counter: num
 }">Total count of transmitted frames that were larger than the maximum frame size.</ArgTableRow>
<ArgTableRow arg="tx-broadcast" typ="multi { counter: num
 }">Total count of transmitted broadcast frames.</ArgTableRow>
<ArgTableRow arg="tx-pause" typ="multi { counter: num
 }">Total count of transmitted pause frames.</ArgTableRow>
<ArgTableRow arg="tx-multicast" typ="multi { counter: num
 }">Total count of transmitted multicast frames.</ArgTableRow>
<ArgTableRow arg="tx-underrun" typ="multi { counter: num
 }">Total count of underrun frames, which can be caused when device resources are insufficient to transmit a frame.</ArgTableRow>
<ArgTableRow arg="tx-collision" typ="multi { counter: num
 }">Total count of transmitted frames that made collisions.</ArgTableRow>
<ArgTableRow arg="tx-excessive-collision" typ="multi { counter: num
 }">Total count of transmitted frames that made multiple collisions and were never transmitted successfully.</ArgTableRow>
<ArgTableRow arg="tx-multiple-collision" typ="multi { counter: num
 }">Total count of transmitted frames that made more than one collision and were then transmitted successfully.</ArgTableRow>
<ArgTableRow arg="tx-single-collision" typ="multi { counter: num
 }">Total count of transmitted frames that made only a single collision and were then transmitted successfully.</ArgTableRow>
<ArgTableRow arg="tx-excessive-deferred" typ="multi { counter: num
 }">Total count of transmitted frames that were deferred for an excessive period of time because the medium was busy.</ArgTableRow>
<ArgTableRow arg="tx-deferred" typ="multi { counter: num
 }">Total count of transmitted frames that were delayed on their first transmit attempt because the medium was busy.</ArgTableRow>
<ArgTableRow arg="tx-late-collision" typ="multi { counter: num
 }">Total count of transmitted frames that made a collision after being already halfway transmitted.</ArgTableRow>
<ArgTableRow arg="tx-total-collision" typ="multi { counter: num
 }">Total count of collisions.</ArgTableRow>
<ArgTableRow arg="tx-pause-honored" typ="multi { counter: num
 }"></ArgTableRow>
<ArgTableRow arg="tx-drop" typ="multi { counter: num
 }">Total count of transmitted frames that were dropped because the output queue was full.</ArgTableRow>
<ArgTableRow arg="tx-jabber" typ="multi { counter: num
 }"></ArgTableRow>
<ArgTableRow arg="tx-fcs-error" typ="multi { counter: num
 }">Total count of transmitted frames with an incorrect checksum.</ArgTableRow>
<ArgTableRow arg="tx-control" typ="multi { counter: num
 }">Total count of transmitted control or pause frames.</ArgTableRow>
<ArgTableRow arg="tx-fragment" typ="multi { counter: num
 }">Total count of transmitted fragmented frames (not related to IP fragmentation).</ArgTableRow>
<ArgTableRow arg="tx-carrier-sense-error" typ="multi { counter: num
 }">Total count of transmitted frames with a carrier sense error.</ArgTableRow>
<ArgTableRow arg="tx-rx-64" typ="multi { counter: num
 }">Total count of transmitted and received 64-byte frames.</ArgTableRow>
<ArgTableRow arg="tx-rx-65-127" typ="multi { counter: num
 }">Total count of transmitted and received 65 to 127 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-rx-128-255" typ="multi { counter: num
 }">Total count of transmitted and received 128 to 255 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-rx-256-511" typ="multi { counter: num
 }">Total count of transmitted and received 256 to 511 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-rx-512-1023" typ="multi { counter: num
 }">Total count of transmitted and received 512 to 1023 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-rx-1024-1518" typ="multi { counter: num
 }">Total count of transmitted and received 1024 to 1518 byte frames.</ArgTableRow>
<ArgTableRow arg="tx-rx-1519-max" typ="multi { counter: num
 }">Total count of transmitted and received frames of 1519 bytes or larger.</ArgTableRow>
<ArgTableRow arg="tx-queue-custom0-drop-packet" typ="multi { counter: num
 }">Count of dropped packets, selected with `queue-custom-drop-counter0-includes` of the [switch port](./docs/cli-reference/interface/ethernet/switch/port/).</ArgTableRow>
<ArgTableRow arg="tx-queue-custom0-drop-byte" typ="multi { counter: num
 }">Count of dropped bytes, selected with `queue-custom-drop-counter0-includes` of the [switch port](./docs/cli-reference/interface/ethernet/switch/port/).</ArgTableRow>
<ArgTableRow arg="tx-queue-custom1-drop-packet" typ="multi { counter: num
 }">Count of dropped packets, selected with `queue-custom-drop-counter1-includes` of the [switch port](./docs/cli-reference/interface/ethernet/switch/port/).</ArgTableRow>
<ArgTableRow arg="tx-queue-custom1-drop-byte" typ="multi { counter: num
 }">Count of dropped bytes, selected with `queue-custom-drop-counter1-includes` of the [switch port](./docs/cli-reference/interface/ethernet/switch/port/).</ArgTableRow>
<ArgTableRow arg="policy-drop-packet" typ="multi { counter: num
 }">Count of dropped packets, selected with `policy-drop-counter-includes` of the [switch port](./docs/cli-reference/interface/ethernet/switch/port/).</ArgTableRow>
<ArgTableRow arg="custom-drop-packet" typ="multi { counter: num
 }"></ArgTableRow>
<ArgTableRow arg="current-learned" typ="multi { counter: num
 }"></ArgTableRow>
<ArgTableRow arg="not-learned" typ="multi { counter: num
 }"></ArgTableRow>
<ArgTableRow arg="rx-unicast" typ="multi { counter: num
 }">Total count of received unicast frames.</ArgTableRow>
<ArgTableRow arg="tx-unicast" typ="multi { counter: num
 }">Total count of transmitted unicast frames.</ArgTableRow>
<ArgTableRow arg="rx-error-events" typ="multi { counter: num
 }">Total count of received frames with the active error event.</ArgTableRow>
<ArgTableRow arg="tx-rx-1024-max" typ="multi { counter: num
 }">Total count of transmitted and received frames of 1024 bytes or larger.</ArgTableRow>
<ArgTableRow arg="rx-1024-max" typ="multi { counter: num
 }">Total count of received frames of 1024 bytes or larger.</ArgTableRow>
<ArgTableRow arg="tx-1024-max" typ="multi { counter: num
 }">Total count of transmitted frames of 1024 bytes or larger.</ArgTableRow>
<ArgTableRow arg="rs-fec-codewords" typ="multi { counter: num
 }"></ArgTableRow>
<ArgTableRow arg="rs-fec-corrected" typ="multi { counter: num
 }">Total count of RS-FEC corrected codewords. Only with `fec91`.</ArgTableRow>
<ArgTableRow arg="rs-fec-uncorrected" typ="multi { counter: num
 }">Total count of RS-FEC uncorrected codewords. Only with `fec91`.</ArgTableRow>
<ArgTableRow arg="rs-fec-symbol-error" typ="multi { counter: num
 }">Total count of RS-FEC symbol errors. Only with `fec91`.</ArgTableRow>
<ArgTableRow arg="fc-fec-rx-block" typ="multi { counter: num
 }">Total count of FC-FEC received blocks. Only with `fec74`.</ArgTableRow>
<ArgTableRow arg="fc-fec-block-corrected" typ="multi { counter: num
 }">Total count of FC-FEC corrected blocks. Only with `fec74`.</ArgTableRow>
<ArgTableRow arg="fc-fec-block-uncorrected" typ="multi { counter: num
 }">Total count of FC-FEC uncorrected blocks. Only with `fec74`.</ArgTableRow>
<ArgTableRow arg="tx-queue0-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 0.</ArgTableRow>
<ArgTableRow arg="tx-queue0-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 0.</ArgTableRow>
<ArgTableRow arg="tx-queue1-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 1.</ArgTableRow>
<ArgTableRow arg="tx-queue1-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 1.</ArgTableRow>
<ArgTableRow arg="tx-queue2-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 2.</ArgTableRow>
<ArgTableRow arg="tx-queue2-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 2.</ArgTableRow>
<ArgTableRow arg="tx-queue3-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 3.</ArgTableRow>
<ArgTableRow arg="tx-queue3-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 3.</ArgTableRow>
<ArgTableRow arg="tx-queue4-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 4.</ArgTableRow>
<ArgTableRow arg="tx-queue4-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 4.</ArgTableRow>
<ArgTableRow arg="tx-queue5-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 5.</ArgTableRow>
<ArgTableRow arg="tx-queue5-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 5.</ArgTableRow>
<ArgTableRow arg="tx-queue6-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 6.</ArgTableRow>
<ArgTableRow arg="tx-queue6-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 6.</ArgTableRow>
<ArgTableRow arg="tx-queue7-packet" typ="multi { counter: num
 }">Total count of frames transmitted on queue 7.</ArgTableRow>
<ArgTableRow arg="tx-queue7-byte" typ="multi { counter: num
 }">Total count of bytes transmitted on queue 7.</ArgTableRow>
<ArgTableRow arg="tx-drop-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmission.</ArgTableRow>
<ArgTableRow arg="tx-drop-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmission.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue0-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 0.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue0-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 0.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue1-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 1.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue1-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 1.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue2-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 2.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue2-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 2.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue3-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 3.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue3-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 3.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue4-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 4.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue4-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 4.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue5-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 5.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue5-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 5.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue6-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 6.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue6-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 6.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue7-packet" typ="multi { counter: num
 }">Total count of packets dropped on transmit queue 7.</ArgTableRow>
<ArgTableRow arg="tx-drop-queue7-byte" typ="multi { counter: num
 }">Total count of bytes dropped on transmit queue 7.</ArgTableRow>
</ArgTable>
