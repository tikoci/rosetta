# rule

> The switch rule table (ACL): an ordered list of rules that the switch chip checks for each received packet until one matches. Only the first matching rule acts on a packet, and a rule without action parameters...

-----------

## interface/ethernet/switch/rule 
**Syscap:** rbswitch
**Type:** Directory

The switch rule table (ACL): an ordered list of rules that the switch chip checks for each received packet until one matches. Only the first matching rule acts on a packet, and a rule without action parameters accepts the packet. The number of rules and the available parameters depend on the switch chip, see [Switch chip features](./docs/bridging-and-switching/switch-chip-features/) and [Marvell Prestera switch chip features](./docs/bridging-and-switching/marvell-prestera-switch-chip-features/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">Disabled: the rule is not used.</ArgTableRow>
<ArgTableRow arg="I" typ="invalid">Invalid: the rule did not fit into the switch chip and is not used. Rules with more conditions take more space in the hardware.</ArgTableRow>
<ArgTableRow arg="D" typ="dynamic">Dynamic: the rule was created by a feature such as DHCP snooping. Its comment names the feature.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="switch" typ="enum" mandatory="1">Matching the switch group on which the rule will apply.</ArgTableRow>
<ArgTableRow arg="ports" typ="multi { array-id, port: enum
 }" syscap="!crs_prestera">Matching switch interfaces where the rule will apply to incoming traffic. Multiple ports and [hardware-offloaded bonding](./docs/bridging-and-switching/marvell-prestera-switch-chip-features/#bonding) interfaces can be selected. The `switch1-cpu` port cannot be selected. If `ports` is left empty, the rule applies to all switch interfaces.</ArgTableRow>
<ArgTableRow arg="src-mac-address" typ="super { address: macAddr
, [mask] /macAddr
 }">Matching source MAC address and mask.</ArgTableRow>
<ArgTableRow arg="dst-mac-address" typ="super { address: macAddr
, [mask] /macAddr
 }">Matching destination MAC address and mask.</ArgTableRow>
<ArgTableRow arg="mac-protocol" typ="alt { protocol-name: enum ()
, protocol-number: num [ .. 65535]
 }">Matching a particular MAC protocol specified by protocol name or number (skips VLAN tags if any). Values: `802.2`, `arp`, `capsman`, `dot1x`, `homeplug-av`, `ip`, `ipv6`, `ipx`, `lacp`, `lldp`, `loop-protect`, `macsec`, `mpls-multicast`, `mpls-unicast`, `mvrp`, `packing-compr`, `packing-simple`, `pppoe`, `pppoe-discovery`, `rarp`, `romon`, `service-vlan`, `vlan`, or a number `0..65535` (`0x0000-0xffff`).</ArgTableRow>
<ArgTableRow arg="vlan-header" typ="enum (not-present | present)">Matching VLAN header, whether the VLAN header is present or not. Only on Marvell Prestera, Atheros8316, Atheros8327, QCA8337 and 88E6393X switch chips. On Marvell Prestera and 88E6393X switch chips, it requires `vlan-filtering=yes` on the bridge.</ArgTableRow>
<ArgTableRow arg="vlan-id" typ="num">Matching VLAN ID. Only on Marvell Prestera, Atheros8316, Atheros8327, QCA8337 and 88E6393X switch chips. On Marvell Prestera and 88E6393X switch chips, it requires `vlan-filtering=yes` on the bridge. Range: `0..4095`.</ArgTableRow>
<ArgTableRow arg="vlan-priority" typ="num">Matching VLAN priority (priority code point). Range: `0..7`.</ArgTableRow>
<ArgTableRow arg="src-address" typ="super { address: ipAddr
, [mask] /alt { bitmask: ipAddr
, netmask: num [ .. 32]
 }
 }">Matching source IPv4 address and mask. If `mac-protocol=arp` is specified, matches the source IP in ARP packets. Without `mac-protocol`, matches only IPv4 packets.</ArgTableRow>
<ArgTableRow arg="dst-address" typ="super { address: ipAddr
, [mask] /alt { bitmask: ipAddr
, netmask: num [ .. 32]
 }
 }">Matching destination IPv4 address and mask. If `mac-protocol=arp` is specified, matches the destination IP in ARP packets. Without `mac-protocol`, matches only IPv4 packets.</ArgTableRow>
<ArgTableRow arg="protocol" typ="alt { protocol-name: enum ()
, protocol-number: num [ .. 255]
 }">Matching a particular IP protocol specified by protocol name or number. Only applies to IPv4 packets if `mac-protocol` is not specified. To match certain IPv6 protocols, use the `mac-protocol=ipv6` setting. Values: `dccp`, `ddp`, `egp`, `encap`, `etherip`, `ggp`, `gre`, `hmp`, `icmp`, `icmpv6`, `idpr-cmtp`, `igmp`, `ipencap`, `ipip`, `ipsec-ah`, `ipsec-esp`, `ipv6`, `ipv6-frag`, `ipv6-nonxt`, `ipv6-opts`, `ipv6-route`, `iso-tp4`, `l2tp`, `ospf`, `pim`, `pup`, `rdp`, `rspf`, `rsvp`, `sctp`, `st`, `tcp`, `udp`, `udp-lite`, `vmtp`, `vrrp`, `xns-idp`, `xtp`, or a number `0..255`.</ArgTableRow>
<ArgTableRow arg="src-port" typ="range">Matching source protocol port number (applies to IPv4 and IPv6 packets if `mac-protocol` is not specified).</ArgTableRow>
<ArgTableRow arg="dst-port" typ="range">Matching destination protocol port number or range (applies to IPv4 and IPv6 packets if `mac-protocol` is not specified).</ArgTableRow>
<ArgTableRow arg="dscp" typ="num">Matching the DSCP field of the packet (only applies to IPv4 packets). Range: `0..63`.</ArgTableRow>
<ArgTableRow arg="src-address6" typ="super { address: ip6Addr
, [mask] /alt { bitmask: ip6Addr
, netmask: num
 }
 }">Matching source IPv6 address and mask.</ArgTableRow>
<ArgTableRow arg="dst-address6" typ="super { address: ip6Addr
, [mask] /alt { bitmask: ip6Addr
, netmask: num
 }
 }">Matching destination IPv6 address and mask.</ArgTableRow>
<ArgTableRow arg="traffic-class" typ="num">Matching IPv6 traffic class. Range: `0..255`.</ArgTableRow>
<ArgTableRow arg="flow-label" typ="num">Matching IPv6 flow label. Range: `0..1048575`.</ArgTableRow>
<ArgTableRow arg="copy-to-cpu" typ="bool">Clones the matching packet and sends it to the CPU. Default: `no`.</ArgTableRow>
<ArgTableRow arg="redirect-to-cpu" typ="bool">Changes the destination port of a matching packet to the switch CPU. Default: `no`.</ArgTableRow>
<ArgTableRow arg="cpu-high-priority" typ="bool" syscap="crs_prestera">Sends the matching packets to the CPU high-priority queue (`queue1`). Requires `copy-to-cpu=yes` or `redirect-to-cpu=yes` in the same rule. Dynamic rules of DHCP snooping use it. See [To CPU QoS](./docs/bridging-and-switching/quality-of-service/#to-cpu-qos). Default: `no`.</ArgTableRow>
<ArgTableRow arg="mirror" typ="bool" syscap="switch-mirror-prestera">Clones the matching packet and sends it to the `mirror-target` port. Default: `no`.</ArgTableRow>
<ArgTableRow arg="new-dst-ports" typ="multi { array-id, port: alt { port: enum
, bond: iface_enum
 }
 }">
Changes the destination port of the matching packet.
- Empty value (`new-dst-ports=""`) - Drop the packet.
- Port or [hardware-offloaded bonding](./docs/bridging-and-switching/marvell-prestera-switch-chip-features/#bonding) interface - Send the packet to that port. Marvell Prestera switch chips support a single port or bond. Other switch chips accept several ports, including the switch CPU port.
- `all` - Let the packet pass to the egress processing without dropping it.

When the parameter is not used, the packet is accepted as is.
</ArgTableRow>
<ArgTableRow arg="mirror-ports" typ="multi { array-id, port: enum
 }" syscap="switch-mv88e6xxx">Selects multiple mirroring target ports, only available on the **88E6393X** switch chip. Matched packets in the ACL rule will be copied and sent to selected ports.</ArgTableRow>
<ArgTableRow arg="new-qos-profile" typ="enum" syscap="crs_prestera">The name of the QoS profile to assign to the matched packets. To send traffic to the CPU high-priority queue, use `cpu-high-priority=yes` instead. See [To CPU QoS](./docs/bridging-and-switching/quality-of-service.md#to-cpu-qos).</ArgTableRow>
<ArgTableRow arg="keep-qos-fields" typ="bool" syscap="crs_prestera">Should the original values of QoS fields (PCP, DSCP) be kept (`yes`), or replaced with the ones from the assigned QoS profile (`no`)? Relevant only if `new-qos-profile` is set.</ArgTableRow>
<ArgTableRow arg="new-vlan-id" typ="num">Changes the VLAN ID to the specified value, or adds a VLAN tag if the packet has none. Only on Marvell Prestera, Atheros8316 and 88E6393X switch chips. On Marvell Prestera and 88E6393X switch chips, it requires `vlan-filtering=yes` on the bridge. Range: `0..4095`.</ArgTableRow>
<ArgTableRow arg="new-vlan-priority" typ="num">Changes the VLAN priority (priority code point). On Marvell Prestera switch chips it requires `vlan-filtering=yes` and is a legacy option, use `new-qos-profile` instead. Also available on the Atheros8327, QCA8337 and Atheros8316 switch chips. Range: `0..7`.</ArgTableRow>
<ArgTableRow arg="new-vrf" typ="enum" syscap="crs_prestera">Assigns ingress traffic to a specified VRF. Requires [hardware-offloaded VRF](./docs/bridging-and-switching/l3-hardware-offloading.md#l3hw-feature-support) support on the switch chip. On VRF-unaware switches (98DX3xxx and 98DX2xxx series), setting `new-vrf` to anything other than `main` will be treated as `redirect-to-cpu=yes`.</ArgTableRow>
<ArgTableRow arg="rate" typ="num">Sets ingress traffic limitation (bits per second) for matched traffic. On the Atheros8327 and QCA8337 switch chips, only the first 32 rule slots can use it. Range: `0..4294967295`.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="packets" typ="num" syscap="crs_prestera">The number of packets matched by the rule. Shown with `print stats`, cleared with `reset-counters`.</ArgTableRow>
<ArgTableRow arg="bytes" typ="num" syscap="crs_prestera">The number of bytes matched by the rule. Shown with `print stats`, cleared with `reset-counters`.</ArgTableRow>
<ArgTableRow arg="internal-priority" typ="num"></ArgTableRow>
</ArgTable>
