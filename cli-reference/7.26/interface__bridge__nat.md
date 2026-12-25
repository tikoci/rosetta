# nat

> RouterOS directory reference for /interface/bridge/nat.

-----------

## interface/bridge/nat 
**Type:** Directory

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="all" typ="switch">Shows all rule entries.</ArgTableRow>
<ArgTableRow arg="static" typ="switch">Shows only the statically configured rules.</ArgTableRow>
<ArgTableRow arg="dynamic" typ="switch">Shows only the dynamically created rules.</ArgTableRow>
<ArgTableRow arg="chain" typ="enum" mandatory="1">Bridge firewall chain the rule is placed in. It can be a built-in chain or a user-defined one.</ArgTableRow>
<ArgTableRow arg="action" typ="enum (accept | passthrough | drop | jump | return | log | mark-packet | set-priority | src-nat | dst-nat | redirect | arp-reply) { accept:0, passthrough:1, drop:2, jump:3, return:4, log:5, mark-packet:6, set-priority:11, src-nat:7, dst-nat:8, redirect:9, arp-reply:10 }">
Action to take when the packet is matched by the rule:

- `accept` - accept the packet. No action is taken, the packet is passed through and no more rules are processed in the chain.
- `passthrough` - ignore this rule and go on to the next one. Acts the same way as a disabled rule, except that the packet is counted.
- `drop` - silently drop the packet without sending an ICMP reject message.
- `jump` - jump to the chain specified by the `jump-target` argument.
- `return` - return to the previous chain, from where the jump took place.
- `log` - log the packet.
- `mark-packet` - mark the packet to use the mark later.
- `set-priority` - set the priority specified by `new-priority` on packets sent out through a link that can carry priority, such as a VLAN or WMM-enabled wireless interface.
- `src-nat` - change the source MAC address of a packet. Only valid in the srcnat chain.
- `dst-nat` - change the destination MAC address of a packet. Only valid in the dstnat chain.
- `redirect` - redirect the packet to the bridge itself. Only valid in the dstnat chain.
- `arp-reply` - send a reply to an ARP request with the specified MAC address. Any other packets are ignored by this rule. Only valid in the dstnat chain.

Default: accept.
</ArgTableRow>
<ArgTableRow arg="jump-target" typ="enum ()">The user-defined firewall chain to process the packet when `action=jump` is specified.</ArgTableRow>
<ArgTableRow arg="new-packet-mark" typ="enum ()">The packet mark to set on a matching packet.</ArgTableRow>
<ArgTableRow arg="to-src-mac-address" typ="macAddr">The source MAC address to put in Ethernet frames when `action=src-nat` is selected.</ArgTableRow>
<ArgTableRow arg="to-dst-mac-address" typ="macAddr">The destination MAC address to put in Ethernet frames when `action=dst-nat` is selected.</ArgTableRow>
<ArgTableRow arg="to-arp-reply-mac-address" typ="macAddr">The source MAC address to put in the Ethernet frame and the ARP payload when `action=arp-reply` is selected.</ArgTableRow>
<ArgTableRow arg="new-priority" typ="num">The new priority for a matching packet. This can be the VLAN, WMM or MPLS EXP priority. It can also set an internal priority, see the packet flow article for details.</ArgTableRow>
<ArgTableRow arg="passthrough" typ="bool">If the packet is matched by the rule, increase the counter and go to the next rule. Useful for statistics.</ArgTableRow>
<ArgTableRow arg="in-interface" typ="super { !
, interface: iface_enum
 }">Physical interface (i.e., bridge port) through which the packet is coming in.</ArgTableRow>
<ArgTableRow arg="in-bridge" typ="super { !
, interface: iface_enum
 }">Bridge interface through which the packet is coming in.</ArgTableRow>
<ArgTableRow arg="out-interface" typ="super { !
, interface: iface_enum
 }">Interface that the packet is leaving the bridge through.</ArgTableRow>
<ArgTableRow arg="out-bridge" typ="super { !
, interface: iface_enum
 }">Outgoing bridge interface.</ArgTableRow>
<ArgTableRow arg="in-interface-list" typ="super { !
, interface-list: enum
 }">Set of interfaces defined in interface list. Works the same as `in-interface`.</ArgTableRow>
<ArgTableRow arg="out-interface-list" typ="super { !
, interface-list: enum
 }">Set of interfaces defined in [interface list](./docs/getting-started/configuration-management/list-of-menus-with-sensitive-parameters.md). Works the same as `out-interface`.</ArgTableRow>
<ArgTableRow arg="in-bridge-list" typ="super { !
, interface-list: enum
 }">Set of bridge interfaces defined in interface list. Works the same as `in-bridge`.</ArgTableRow>
<ArgTableRow arg="out-bridge-list" typ="super { !
, interface-list: enum
 }">Set of bridge interfaces defined in interface list. Works the same as `out-bridge`.</ArgTableRow>
<ArgTableRow arg="src-mac-address" typ="super { !
, address: macAddr
, [mask] /macAddr
 }">Source MAC address.</ArgTableRow>
<ArgTableRow arg="dst-mac-address" typ="super { !
, address: macAddr
, [mask] /macAddr
 }">Destination MAC address.</ArgTableRow>
<ArgTableRow arg="mac-protocol" typ="super { !
, protocol: alt { protocol-name: enum (length) { length:1 }
, protocol-number: num [ .. 65535]
 }
 }">
Ethernet payload type (MAC-level protocol). To match protocol type for VLAN encapsulated frames (0x8100 or 0x88a8), a vlan-encap property should be used.

- 802.2 - 802.2 Frames (0x0004)
- arp - Address Resolution Protocol (0x0806)
- homeplug-av - HomePlug AV MME (0x88E1)
- ip - Internet Protocol version 4 (0x0800)
- ipv6 - Internet Protocol Version 6 (0x86DD)
- ipx - Internetwork Packet Exchange (0x8137)
- length - Packets with length field (0x0000-0x05DC)
- lldp - Link Layer Discovery Protocol (0x88CC)
- loop-protect - Loop Protect Protocol (0x9003)
- mpls-multicast - MPLS multicast (0x8848)
- mpls-unicast - MPLS unicast (0x8847)
- mvrp - Multiple VLAN Registration protocol (0x88F5)
- packing-compr - Encapsulated packets with compressed IP packing (0x9001)
- packing-simple - Encapsulated packets with simple IP packing (0x9000)
- pppoe - PPPoE Session Stage (0x8864)
- pppoe-discovery - PPPoE Discovery Stage (0x8863)
- rarp - Reverse Address Resolution Protocol (0x8035)
- service-vlan - Provider Bridging (IEEE 802.1ad) & Shortest Path Bridging IEEE 802.1aq (0x88A8)
- vlan - VLAN-tagged frame (IEEE 802.1Q) and Shortest Path Bridging IEEE 802.1aq with NNI compatibility (0x8100)
</ArgTableRow>

<ArgTableRow arg="src-address" typ="super { !
, address: ipAddr
, [netmask] /num [ .. 32]
 }">Source IP address (only if MAC protocol is set to IPv4).</ArgTableRow>
<ArgTableRow arg="dst-address" typ="super { !
, address: ipAddr
, [netmask] /num [ .. 32]
 }">Destination IP address (only if MAC protocol is set to IP).</ArgTableRow>
<ArgTableRow arg="src-address6" typ="super { !
, address: ip6Prefix
 }">Source IPv6 address (only if MAC protocol is set to IPv6).</ArgTableRow>
<ArgTableRow arg="dst-address6" typ="super { !
, address: ip6Prefix
 }">Destination IPv6 address (only if MAC protocol is set to IPv6).</ArgTableRow>
<ArgTableRow arg="src-port" typ="super { !
, min: num [0 .. 65535]
, [max] -num [0 .. 65535]
 }">Source port number or range (only for TCP or UDP protocols).</ArgTableRow>
<ArgTableRow arg="dst-port" typ="super { !
, min: num [0 .. 65535]
, [max] -num [0 .. 65535]
 }">Destination port number or range (only for TCP or UDP protocols).</ArgTableRow>
<ArgTableRow arg="ip-protocol" typ="super { !
, protocol: enum ()
 }">
IP protocol (only if MAC protocol is set to IPv4)

- dccp - Datagram Congestion Control Protocol
- ddp - Datagram Delivery Protocol
- egp - Exterior Gateway Protocol
- encap - Encapsulation Header
- etherip - Ethernet-within-IP Encapsulation
- ggp - Gateway-to-Gateway Protocol
- gre - Generic Routing Encapsulation
- hmp - Host Monitoring Protocol
- icmp - IPv4 Internet Control Message Protocol
- icmpv6 - IPv6 Internet Control Message Protocol
- idpr-cmtp - Inter-Domain Policy Routing Control Message Transport Protocol
- igmp - Internet Group Management Protocol
- ipencap - IP in IP (encapsulation)
- ipip - IP-within-IP Encapsulation Protocol
- ipsec-ah - IPsec Authentication Header
- ipsec-esp - IPsec Encapsulating Security Payload
- ipv6 - Internet Protocol version 6
- ipv6-frag - Fragment Header for IPv6
- ipv6-nonxt - No Next Header for IPv6
- ipv6-opts - Destination Options for IPv6
- ipv6-route - Routing Header for IPv6
- iso-tp4 - ISO Transport Protocol Class 4
- l2tp - Layer Two Tunneling Protocol
- ospf - Open Shortest Path First
- pim - Protocol Independent Multicast
- pup - PARC Universal Packet
- rdp - Reliable Data Protocol
- rspf - Radio Shortest Path First
- rsvp - Reservation Protocol
- sctp - Stream Control Transmission Protocol
- st - Internet Stream Protocol
- tcp - Transmission Control Protocol
- udp - User Datagram Protocol
- udp-lite - Lightweight User Datagram Protocol
- vmtp - Versatile Message Transaction Protocol
- vrrp - Virtual Router Redundancy Protocol
- xns-idp - Xerox Network Systems Internet Datagram Protocol
- xtp - Xpress Transport Protocol
</ArgTableRow>

<ArgTableRow arg="packet-mark" typ="super { !
, mark: enum
 }">Match packets with a certain packet mark.</ArgTableRow>
<ArgTableRow arg="packet-type" typ="super { !
, type: enum (host | broadcast | multicast | other-host) { host:0, broadcast:1, multicast:2, other-host:3 }
 }">
MAC frame type:

- broadcast - broadcast MAC packet
- host - packet is destined to the bridge itself
- multicast - multicast MAC packet
- other-host - packet is destined to some other unicast address, not to the bridge itself
</ArgTableRow>

<ArgTableRow arg="limit" typ="super { count: num
, [time] [ /time]
, [burst] ,num
 }">
Matches packets up to a limited rate. A rule using this matcher will match until this limit is reached.

- count - maximum average packet rate, measured in packets per second (pps), unless followed by Time option
- time - specifies the time interval over which the packet rate is measured
- burst - number of packets to match in a burst
</ArgTableRow>

<ArgTableRow arg="802.3-sap" typ="super { !
, sap: num [ .. 0xff]
 }">DSAP (Destination Service Access Point) and SSAP (Source Service Access Point) are 2 one-byte fields, which identify the network protocol entities which use the link-layer service. These bytes are always equal. Two hexadecimal digits may be specified here to match an SAP byte.</ArgTableRow>
<ArgTableRow arg="802.3-type" typ="super { !
, type: num [ .. 0xffff]
 }">Ethernet protocol type, placed after the IEEE 802.2 frame header. Works only if 802.3-sap is 0xAA (SNAP - Sub-Network Attachment Point header). For example, AppleTalk can be indicated by the SAP code of 0xAA followed by a SNAP type code of 0x809B.</ArgTableRow>
<ArgTableRow arg="arp-opcode" typ="super { !
, opcode: alt { common-opcode: enum (request | reply | request-reverse | reply-reverse | drarp-request | drarp-reply | drarp-error | inarp-request | inarp-reply | arp-nak) { request:1, reply:2, request-reverse:3, reply-reverse:4, drarp-request:5, drarp-reply:6, drarp-error:7, inarp-request:8, inarp-reply:9, arp-nak:10 }
, opcode-number: num [ .. 65535]
 }
 }">
ARP opcode (packet type)

- arp-nak - negative ARP reply (rarely used, mostly in ATM networks)
- drarp-error - Dynamic RARP error code, saying that an IP address for the given MAC address can not be allocated
- drarp-reply - Dynamic RARP reply, with a temporary IP address assignment for a host
- drarp-request - Dynamic RARP request to assign a temporary IP address for the given MAC address
- inarp-reply - InverseARP Reply
- inarp-request - InverseARP Request
- reply - standard ARP reply with a MAC address
- reply-reverse - reverse ARP (RARP) reply with an IP address assigned
- request - standard ARP request to a known IP address to find out unknown MAC address
- request-reverse - reverse ARP (RARP) request to a known MAC address to find out the unknown IP address (intended to be used by hosts to find out their own IP address, similarly to DHCP service)
</ArgTableRow>

<ArgTableRow arg="arp-hardware-type" typ="super { !
, type: num [ .. 0xffff]
 }">ARP hardware type. This is normally Ethernet (Type 1).</ArgTableRow>
<ArgTableRow arg="arp-packet-type" typ="super { !
, type: num [ .. 0xffff]
 }">ARP Packet Type.</ArgTableRow>
<ArgTableRow arg="arp-src-address" typ="super { !
, address: ipAddr
, [netmask] /num [ .. 32]
 }">ARP source IP address.</ArgTableRow>
<ArgTableRow arg="arp-dst-address" typ="super { !
, address: ipAddr
, [netmask] /num [ .. 32]
 }">ARP destination IP address.</ArgTableRow>
<ArgTableRow arg="arp-src-mac-address" typ="super { !
, address: macAddr
, [mask] /macAddr
 }">ARP source MAC address.</ArgTableRow>
<ArgTableRow arg="arp-dst-mac-address" typ="super { !
, address: macAddr
, [mask] /macAddr
 }">ARP destination MAC address.</ArgTableRow>
<ArgTableRow arg="arp-gratuitous" typ="super { gratuitous: bool
 }">Matches ARP gratuitous packets.</ArgTableRow>
<ArgTableRow arg="vlan-id" typ="super { !
, type: num [ .. 4095]
 }">Matches the VLAN identifier field.</ArgTableRow>
<ArgTableRow arg="vlan-priority" typ="super { !
, type: num [ .. 7]
 }">Matches the VLAN priority (priority code point)</ArgTableRow>
<ArgTableRow arg="vlan-encap" typ="super { !
, protocol: alt { protocol-name: enum (length) { length:1 }
, protocol-number: num [ .. 65535]
 }
 }">Matches the MAC protocol type encapsulated in the VLAN frame.</ArgTableRow>
<ArgTableRow arg="stp-type" typ="super { !
, type: alt { type-name: enum (config | tcn) { config:0, tcn:0x80 }
, type-number: num [ .. 255]
 }
 }">
The BPDU type:

- config - configuration BPDU
- tcn - topology change notification
</ArgTableRow>

<ArgTableRow arg="stp-flags" typ="super { !
, type: alt { type-name: enum (topology-change | topology-change-ack) { topology-change:1, topology-change-ack:0x80 }
, type-number: num [ .. 255]
 }
 }">
The BPDU (Bridge Protocol Data Unit) flags. Bridges exchange configuration messages named BPDU periodically for preventing loops

- topology-change - topology change flag is set when a bridge detects port state change, to force all other bridges to drop their host tables and recalculate network topology
- topology-change-ack - topology change acknowledgment flag is sent in replies to the notification packets
</ArgTableRow>

<ArgTableRow arg="stp-root-priority" typ="super { !
, min: num [0 .. 65535]
, [max] -num [0 .. 65535]
 }">Root bridge priority.</ArgTableRow>
<ArgTableRow arg="stp-root-address" typ="super { !
, address: macAddr
, [mask] /macAddr
 }">Root bridge MAC address.</ArgTableRow>
<ArgTableRow arg="stp-root-cost" typ="super { !
, min: num [0 .. 65535]
, [max] -num [0 .. 65535]
 }">Root bridge cost.</ArgTableRow>
<ArgTableRow arg="stp-sender-priority" typ="super { !
, min: num [0 .. 65535]
, [max] -num [0 .. 65535]
 }">STP sender priority.</ArgTableRow>
<ArgTableRow arg="stp-sender-address" typ="super { !
, address: macAddr
, [mask] /macAddr
 }">STP message sender MAC address.</ArgTableRow>
<ArgTableRow arg="stp-port" typ="super { !
, min: num [0 .. 65535]
, [max] -num [0 .. 65535]
 }">STP port identifier.</ArgTableRow>
<ArgTableRow arg="stp-msg-age" typ="super { !
, min: num [0 .. 65535]
, [max] -num [0 .. 65535]
 }">STP message age.</ArgTableRow>
<ArgTableRow arg="stp-max-age" typ="super { !
, min: num [0 .. 65535]
, [max] -num [0 .. 65535]
 }">Maximal STP message age.</ArgTableRow>
<ArgTableRow arg="stp-hello-time" typ="super { !
, min: num [0 .. 65535]
, [max] -num [0 .. 65535]
 }">STP hello packets time.</ArgTableRow>
<ArgTableRow arg="stp-forward-delay" typ="super { !
, min: num [0 .. 65535]
, [max] -num [0 .. 65535]
 }">Forward delay timer.</ArgTableRow>
<ArgTableRow arg="ingress-priority" typ="super { !
, priority: num [0 .. 63]
 }">Matches the priority of an ingress packet. Priority may be derived from VLAN, WMM, DSCP or MPLS EXP bit. [read more](./docs/bridging-and-switching/user-guides/wmm-and-vlan-priority.md)</ArgTableRow>
<ArgTableRow arg="tls-host" typ="super { !
, tls-host: string
 }">Allows matching https traffic based on TLS SNI hostname. Accepts [GLOB syntax](https://en.wikipedia.org/wiki/Glob_(programming)) for wildcard matching. Note that the matcher will not be able to match the hostname if the TLS handshake frame is fragmented into multiple TCP segments (packets).</ArgTableRow>
<ArgTableRow arg="log" typ="bool">Adds a message to the system log with the in-interface, out-interface, src-mac, dst-mac, eth-protocol, ip-protocol, src-ip:port to dst-ip:port and length of the packet.</ArgTableRow>
<ArgTableRow arg="log-prefix" typ="string">The prefix printed before the logging information.</ArgTableRow>
</ArgTable>
