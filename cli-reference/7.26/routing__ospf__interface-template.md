# interface-template

> The interface template defines common network and interface matches and what parameters to assign to a matched interface.

-----------

## routing/ospf/interface-template 
**Type:** Directory

The interface template defines common network and interface matches and what parameters to assign to a matched interface.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">disabled</ArgTableRow>
<ArgTableRow arg="I" typ="inactive">inactive</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="area" typ="enum" mandatory="1">The OSPF area to which the matching interface will be associated.</ArgTableRow>
<ArgTableRow arg="interfaces" typ="object { interface: iface_enum
 }" unset="1">Matcher. Interfaces to match. Accepts specific interface names or the name of the interface list.</ArgTableRow>
<ArgTableRow arg="instance-id" typ="num">Default: 0.</ArgTableRow>
<ArgTableRow arg="networks" typ="object { network: address (flags=46/)
 }" unset="1">Matcher. The network prefix associated with the area. OSPF will be enabled on all interfaces that have at least one address falling within this range. Note that the network prefix of the address is used for this check (i.e. not the local address). For point-to-point interfaces, this means the address of the remote endpoint.</ArgTableRow>
<ArgTableRow arg="prefix-list" typ="enum" unset="1">Name of the address list containing networks that should be advertised to the v3 interface.</ArgTableRow>
<ArgTableRow arg="type" typ="enum (broadcast | nbma | ptp | ptp-unnumbered | ptmp | ptmp-broadcast)">
The OSPF network type on this interface. If no interface configuration exists, the default network type is `ptp` on PtP interfaces and `broadcast` on all other interfaces.
- `broadcast` - Network type suitable for Ethernet and other multicast capable link layers. Elects designated router.
- `nbma` - Non-Broadcast Multiple Access. Protocol packets are sent to each neighbor's unicast address. Requires manual configuration of neighbors with [`/routing/ospf/static-neighbor`](./docs/cli-reference/routing/ospf/static-neighbor/) entries on both ends. Elects designated router.
- `ptp` - Suitable for networks that consist only of two nodes. Does not elect a designated router.
- `ptmp` - Point-to-Multipoint. Protocol packets are sent to each neighbor's unicast address, so neighbors must be configured with [`/routing/ospf/static-neighbor`](./docs/cli-reference/routing/ospf/static-neighbor/) entries on both ends. Does not elect a designated router. Suitable for wireless networks where `broadcast` mode does not work well enough.
- `ptmp-broadcast` - Point-to-Multipoint that finds neighbors with multicast Hello packets. Does not elect a designated router. The interface state shows `ptp`.
- `ptp-unnumbered` - Works the same as `ptp`, except that the remote neighbor does not have an associated IP address to a specific PTP interface. For example, in case IP unnumbered is used on Cisco devices.
</ArgTableRow>
<ArgTableRow arg="retransmit-interval" typ="time">Time interval after which the lost link state advertisement will be resent. When a router sends a link state advertisement (LSA) to its neighbor, the LSA is kept until the acknowledgment is received. If the acknowledgment was not received in time (see `transmit-delay`), the router will try to retransmit the LSA. Default: 5s.</ArgTableRow>
<ArgTableRow arg="transmit-delay" typ="time">Link-state transmit delay is the estimated time it takes to transmit a link-state update packet on the interface. Default: 1s.</ArgTableRow>
<ArgTableRow arg="hello-interval" typ="time">The interval between **HELLO** packets that the router sends out on this interface. The smaller this interval is, the faster topological changes will be detected, at the cost of more OSPF protocol traffic. This value must be the same for all the routers on a specific network, otherwise, adjacency between them will not form. Default: 10s.</ArgTableRow>
<ArgTableRow arg="dead-interval" typ="time">Specifies the interval after which a neighbor is declared dead. This interval is advertised in hello packets. This value must be the same for all routers on a specific network, otherwise, adjacency between them will not form. Default: 40s.</ArgTableRow>
<ArgTableRow arg="priority" typ="num">Router's priority. Used to determine the designated router (DR) and backup designated router (BDR) on broadcast and NBMA networks. The router with the highest priority value takes precedence. The election is not preemptive: a router with a higher priority that comes up later does not take over from the current DR. Priority value 0 means the router is not eligible to become a designated or backup designated router at all, and the interface state shows `dr-other`. See [neighbour relationship](./docs/user-guides/routing-and-networking-protocols/unicast/ospf/neighbour-relationship/). Default: 128.</ArgTableRow>
<ArgTableRow arg="cost" typ="num">Interface cost expressed as link state metric. The cost applies to traffic leaving this interface only: changing it on one end changes the metric only for routes in that direction. The cost is fixed and is not derived from the link speed. Default: 1.</ArgTableRow>
<ArgTableRow arg="passive" typ="switch">If enabled, the router sends no Hello packets on the matching interfaces and forms no adjacency there, but still advertises the interface prefix. The interface state shows `passive`.</ArgTableRow>
<ArgTableRow arg="auth" typ="enum (simple | md5 | sha1 | sha256 | sha384 | sha512)" unset="1">
Specifies authentication method for OSPF protocol messages.

- `simple` - plain text authentication.
- `md5` - keyed Message Digest 5 authentication.
- `sha*` - HMAC-SHA authentication RFC5709.

If the parameter is unset, then authentication is not used. Both neighbors must use the same authentication type, key and `auth-id`. If only one side uses authentication, the log shows `message has no authentication`.
</ArgTableRow>
<ArgTableRow arg="auth-key" typ="string" unset="1">The authentication key to be used, should match on all the neighbors of the network segment. The print output does not show the key.</ArgTableRow>
<ArgTableRow arg="auth-id" typ="num" unset="1">The key id is used to calculate a message digest (used when MD5 or SHA authentication is enabled). The value must match on all OSPF routers of the network segment. If the `auth-id` differs, no adjacency forms and the log shows `authentication failed from <ip> wrong SA ID`.</ArgTableRow>
<ArgTableRow arg="use-bfd" typ="bool" unset="1">Whether to use BFD for the neighbors on this interface. BFD needs a [`/routing/bfd/configuration`](./docs/cli-reference/routing/bfd/configuration/) entry that allows the interface. Without one, the BFD session stays inactive with the comment `BFD forbidden for interface`. If unset, BFD is not used.</ArgTableRow>
</ArgTable>
